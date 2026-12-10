/**
 * The desk's data: her requests (each with its conversation), her notes, her saved programs, and the session epoch.
 *
 * Pure logic over a small key-value `Store` with the shape of Durable Object storage, so the Durable Object passes
 * `ctx.storage` straight in and the tests pass a Map. Everything that arrives from outside (the parsed JSON bodies)
 * is checked here, once, against LIMITS in src/desk/types.ts.
 *
 * Read-modify-write is safe without locks because only the Durable Object runs this: it handles one event at a
 * time and storage awaits do not let another event in between. Keep each operation to one `dispatch` call.
 */
import { LANG_CODES, isLang, type Lang } from '../src/i18n/langs';
import {
  LIMITS,
  STATUSES,
  isOpen,
  type DeskRequest,
  type DeskState,
  type ErrorCode,
  type Note,
  type NoteSummary,
  type SavedProgram,
  type Status,
} from '../src/desk/types';

/* ───────────── storage ───────────── */

/** The part of DurableObjectStorage the desk uses. */
export interface Store {
  get<T = unknown>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  /** True when the key existed. */
  delete(key: string): Promise<boolean>;
  list<T = unknown>(options: { prefix: string }): Promise<Map<string, T>>;
}

/**
 * A Store in memory, for tests. Values are cloned on the way in and out, as Durable Object storage does, so a
 * test cannot pass by mutating an object the store still holds.
 */
export function memoryStore(data = new Map<string, unknown>()): Store & { data: Map<string, unknown> } {
  return {
    data,
    get: async <T,>(key: string) => (data.has(key) ? (structuredClone(data.get(key)) as T) : undefined),
    put: async <T,>(key: string, value: T) => void data.set(key, structuredClone(value)),
    delete: async (key: string) => data.delete(key),
    list: async <T,>({ prefix }: { prefix: string }) =>
      new Map(
        [...data.keys()]
          .filter((k) => k.startsWith(prefix))
          .sort()
          .map((k) => [k, structuredClone(data.get(k)) as T]),
      ),
  };
}

const PREFIX = { request: 'req:', note: 'note:', program: 'prog:' } as const;
type Kind = keyof typeof PREFIX;
const EPOCH_KEY = 'epoch';

/* ───────────── ids ───────────── */

const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';
/** An id as this desk makes them: 12 base32 characters (60 random bits). Routes refuse anything else. */
export const ID_RE = /^[a-z2-7]{12}$/;

/** 12 random base32 characters. 256 is a multiple of 32, so `& 31` keeps every character equally likely. */
export function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => BASE32[b & 31]).join('');
}

/* ───────────── results ───────────── */

export type Failure = { ok: false; error: ErrorCode; note?: Note };
export type Result<T> = { ok: true; value: T } | Failure;
const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const no = (error: ErrorCode, note?: Note): Failure => (note ? { ok: false, error, note } : { ok: false, error });

/** What a delete answers. */
export type Done = { ok: true };
/** A request as the agent's inbox shows it: with its note, if the note still exists. */
export type InboxItem = DeskRequest & { note?: Note };

/* ───────────── checking what comes in ───────────── */

type Fields = Record<string, unknown>;
const isFields = (v: unknown): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);
/** JSON from a page may say `null` for "not given"; both mean absent here. */
const given = (v: unknown) => v !== undefined && v !== null;

/** A trimmed string of at most `max` characters (and not empty when `required`), or null. */
function line(v: unknown, max: number, required: boolean): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > max || (required && !t) ? null : t;
}

/** A page of this site, in one of its languages: '/fa/tests/lachman-test/'. No query, fragment or spaces. */
const ABOUT_PATH = new RegExp(`^/(${LANG_CODES.join('|')})/[^\\s?#]*$`);
const PROGRAM_CODE = /^[A-Za-z0-9_-]+$/;

type NewRequest = { text: string; lang: Lang; about?: { path: string; title: string }; noteId?: string };

function parseNewRequest(v: unknown): NewRequest | null {
  if (!isFields(v)) return null;
  const text = line(v.text, LIMITS.text, true);
  if (text === null || typeof v.lang !== 'string' || !isLang(v.lang)) return null;
  const out: NewRequest = { text, lang: v.lang };
  if (given(v.about)) {
    const a = v.about;
    if (!isFields(a) || typeof a.path !== 'string' || a.path.length > LIMITS.aboutPath || !ABOUT_PATH.test(a.path)) return null;
    const title = line(a.title, LIMITS.title, false);
    if (title === null) return null;
    out.about = { path: a.path, title };
  }
  if (given(v.noteId)) {
    if (typeof v.noteId !== 'string') return null;
    out.noteId = v.noteId;
  }
  return out;
}

type NoteFields = { title: string; body: string; pinned: boolean };

/** A note's fields. `pinned` may be left out when creating (false); a change must say it, and `base`. */
function parseNote(v: unknown, change: boolean): (NoteFields & { base?: number }) | null {
  if (!isFields(v)) return null;
  const title = line(v.title, LIMITS.title, false);
  if (title === null || typeof v.body !== 'string' || v.body.length > LIMITS.noteBody) return null;
  if (change ? typeof v.pinned !== 'boolean' : given(v.pinned) && typeof v.pinned !== 'boolean') return null;
  const note = { title, body: v.body, pinned: v.pinned === true };
  if (!change) return note;
  return typeof v.base === 'number' && Number.isFinite(v.base) ? { ...note, base: v.base } : null;
}

function parseProgram(v: unknown): Omit<SavedProgram, 'id' | 'saved'> | null {
  if (!isFields(v)) return null;
  const title = line(v.title, LIMITS.title, false);
  const { code, count, lang } = v;
  if (title === null || typeof code !== 'string' || code.length > LIMITS.programCode || !PROGRAM_CODE.test(code)) return null;
  if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > LIMITS.programItems) return null;
  if (typeof lang !== 'string' || !isLang(lang)) return null;
  return { title, code, count, lang };
}

/** The text of one message, or null. */
const messageText = (v: unknown) => (isFields(v) ? line(v.text, LIMITS.text, true) : null);

const isStatus = (v: unknown): v is Status => typeof v === 'string' && (STATUSES as readonly string[]).includes(v);

/* ───────────── order ───────────── */

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
/** Newest activity first (DeskState.requests). */
const newestActivity = (a: DeskRequest, b: DeskRequest) => b.updated - a.updated || b.created - a.created || byId(a, b);
/** The agent works through the inbox in the order she asked. */
const oldestFirst = (a: DeskRequest, b: DeskRequest) => a.created - b.created || byId(a, b);
/** Pinned first, then most recently changed (DeskState.notes). */
const notesOrder = (a: NoteSummary, b: NoteSummary) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated || byId(a, b);
/** Most recently saved first (DeskState.programs). */
const programsOrder = (a: SavedProgram, b: SavedProgram) => b.saved - a.saved || byId(a, b);

/** The list's view of a note: the body becomes its first LIMITS.excerpt characters, whitespace collapsed. */
export function summary(n: Note): NoteSummary {
  const flat = n.body.replace(/\s+/g, ' ').trim();
  // Count code points, not UTF-16 units, so the cut never splits an emoji in half.
  const excerpt = Array.from(flat.slice(0, LIMITS.excerpt * 2)).slice(0, LIMITS.excerpt).join('');
  return { id: n.id, created: n.created, updated: n.updated, title: n.title, pinned: n.pinned, excerpt };
}

/* ───────────── the desk ───────────── */

export class DeskData {
  private readonly store: Store;
  private readonly now: () => number;

  constructor(store: Store, now: () => number = Date.now) {
    this.store = store;
    this.now = now;
  }

  /* session epoch: «sign out everywhere» raises it, and every cookie made under a lower one is dead */

  /** The current session epoch; 0 until first raised. */
  async epoch(): Promise<number> {
    const v = await this.store.get<unknown>(EPOCH_KEY);
    return typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : 0;
  }

  /** Retire every session made so far. Returns the new epoch. */
  async revoke(): Promise<number> {
    const next = (await this.epoch()) + 1;
    await this.store.put(EPOCH_KEY, next);
    return next;
  }

  /** Everything the desk page shows, in DeskState's order (without `me`, which the Worker knows). */
  async lists(): Promise<Omit<DeskState, 'me'>> {
    const [requests, notes, programs] = await Promise.all([
      this.all<DeskRequest>('request'),
      this.all<Note>('note'),
      this.all<SavedProgram>('program'),
    ]);
    return {
      requests: requests.sort(newestActivity),
      notes: notes.map(summary).sort(notesOrder),
      programs: programs.sort(programsOrder),
    };
  }

  /* requests */

  /** Her new request: status `sent`, her text as the first message, read by her now. */
  async createRequest(input: unknown): Promise<Result<DeskRequest>> {
    const v = parseNewRequest(input);
    if (!v) return no('bad-request');
    if (v.noteId !== undefined && !(await this.getNote(v.noteId))) return no('not-found');
    if ((await this.count('request')) >= LIMITS.requests) return no('full');
    const at = this.now();
    const r: DeskRequest = {
      id: await this.freshId('request'),
      created: at,
      updated: at,
      status: 'sent',
      lang: v.lang,
      ...(v.about ? { about: v.about } : {}),
      ...(v.noteId ? { noteId: v.noteId } : {}),
      messages: [{ by: 'her', at, text: v.text }],
      readAt: at,
    };
    await this.store.put(key('request', r.id), r);
    return ok(r);
  }

  /**
   * Her message on a request. A `question` she answers or a `done` she comes back to is hers to wait on again,
   * so it returns to `sent`; `sent`, `seen` and `working` stay as they are. A withdrawn request is closed.
   */
  async addMessage(id: string, input: unknown): Promise<Result<DeskRequest>> {
    const text = messageText(input);
    if (text === null) return no('bad-request');
    const r = await this.getRequest(id);
    if (!r) return no('not-found');
    if (r.status === 'withdrawn') return no('conflict');
    if (r.messages.length >= LIMITS.messagesPerRequest) return no('full');
    const at = this.now();
    r.messages.push({ by: 'her', at, text });
    if (r.status === 'question' || r.status === 'done') r.status = 'sent';
    r.updated = at;
    // She is writing in it, so she has seen everything up to now.
    r.readAt = at;
    await this.store.put(key('request', id), r);
    return ok(r);
  }

  /** She opened the request: every message so far is read. Not an activity, so `updated` stays. */
  async markRead(id: string): Promise<Result<DeskRequest>> {
    const r = await this.getRequest(id);
    if (!r) return no('not-found');
    r.readAt = this.now();
    await this.store.put(key('request', id), r);
    return ok(r);
  }

  /** She takes a request back. Only an open one: a done or withdrawn request has nothing left to stop. */
  async withdraw(id: string): Promise<Result<DeskRequest>> {
    const r = await this.getRequest(id);
    if (!r) return no('not-found');
    if (!isOpen(r.status)) return no('conflict');
    r.status = 'withdrawn';
    r.updated = this.now();
    await this.store.put(key('request', id), r);
    return ok(r);
  }

  /**
   * The agent answers: a message by "ai" and/or a new status (at least one). The agent may not withdraw (that is
   * hers), and a withdrawn request is closed to it. `updated` moves only when something changed.
   */
  async agentUpdate(id: string, input: unknown): Promise<Result<DeskRequest>> {
    if (!isFields(input)) return no('bad-request');
    const hasStatus = given(input.status);
    const hasText = given(input.text);
    if (!hasStatus && !hasText) return no('bad-request');
    if (hasStatus && (!isStatus(input.status) || input.status === 'withdrawn')) return no('bad-request');
    const text = hasText ? line(input.text, LIMITS.text, true) : undefined;
    if (text === null) return no('bad-request');
    const r = await this.getRequest(id);
    if (!r) return no('not-found');
    if (r.status === 'withdrawn') return no('conflict');
    if (text !== undefined && r.messages.length >= LIMITS.messagesPerRequest) return no('full');
    const at = this.now();
    const status = hasStatus ? (input.status as Status) : r.status;
    if (text === undefined && status === r.status) return ok(r);
    if (text !== undefined) r.messages.push({ by: 'ai', at, text });
    r.status = status;
    r.updated = at;
    await this.store.put(key('request', id), r);
    return ok(r);
  }

  /** The agent's work: open requests, oldest first, each with its note when the note still exists. */
  async inbox(): Promise<{ requests: InboxItem[] }> {
    const open = (await this.all<DeskRequest>('request')).filter((r) => isOpen(r.status)).sort(oldestFirst);
    const requests = await Promise.all(
      open.map(async (r): Promise<InboxItem> => {
        const note = r.noteId ? await this.getNote(r.noteId) : undefined;
        return note ? { ...r, note } : r;
      }),
    );
    return { requests };
  }

  /** Every request, newest activity first (the same order as the desk page). */
  async allRequests(): Promise<{ requests: DeskRequest[] }> {
    return { requests: (await this.all<DeskRequest>('request')).sort(newestActivity) };
  }

  /* notes */

  async note(id: string): Promise<Result<Note>> {
    const n = await this.getNote(id);
    return n ? ok(n) : no('not-found');
  }

  async noteSummaries(): Promise<{ notes: NoteSummary[] }> {
    return { notes: (await this.all<Note>('note')).map(summary).sort(notesOrder) };
  }

  async createNote(input: unknown): Promise<Result<Note>> {
    const v = parseNote(input, false);
    if (!v) return no('bad-request');
    if ((await this.count('note')) >= LIMITS.notes) return no('full');
    const at = this.now();
    const n: Note = { id: await this.freshId('note'), created: at, updated: at, title: v.title, body: v.body, pinned: v.pinned };
    await this.store.put(key('note', n.id), n);
    return ok(n);
  }

  /**
   * Save a note over the version the page started from (`base` = that version's `updated`). If it changed since
   * (another tab, another device), refuse with the current note so the page can show both.
   */
  async updateNote(id: string, input: unknown): Promise<Result<Note>> {
    const v = parseNote(input, true);
    if (!v) return no('bad-request');
    const stored = await this.getNote(id);
    if (!stored) return no('not-found');
    if (stored.updated !== v.base) return no('conflict', stored);
    // `updated` is the note's version: it must move even when two saves land in the same millisecond.
    const n: Note = { ...stored, title: v.title, body: v.body, pinned: v.pinned, updated: Math.max(this.now(), stored.updated + 1) };
    await this.store.put(key('note', id), n);
    return ok(n);
  }

  /** Requests that refer to the note keep their noteId; the page shows "note deleted". */
  async deleteNote(id: string): Promise<Result<Done>> {
    return (await this.store.delete(key('note', id))) ? ok({ ok: true }) : no('not-found');
  }

  /* programs */

  async saveProgram(input: unknown): Promise<Result<SavedProgram>> {
    const v = parseProgram(input);
    if (!v) return no('bad-request');
    if ((await this.count('program')) >= LIMITS.programs) return no('full');
    const p: SavedProgram = { id: await this.freshId('program'), saved: this.now(), ...v };
    await this.store.put(key('program', p.id), p);
    return ok(p);
  }

  async deleteProgram(id: string): Promise<Result<Done>> {
    return (await this.store.delete(key('program', id))) ? ok({ ok: true }) : no('not-found');
  }

  /* helpers */

  private getRequest(id: string): Promise<DeskRequest | undefined> {
    return ID_RE.test(id) ? this.store.get<DeskRequest>(key('request', id)) : Promise.resolve(undefined);
  }

  private getNote(id: string): Promise<Note | undefined> {
    return ID_RE.test(id) ? this.store.get<Note>(key('note', id)) : Promise.resolve(undefined);
  }

  private async all<T>(kind: Kind): Promise<T[]> {
    return [...(await this.store.list<T>({ prefix: PREFIX[kind] })).values()];
  }

  private async count(kind: Kind): Promise<number> {
    return (await this.store.list({ prefix: PREFIX[kind] })).size;
  }

  /** A new id not yet used for this kind (a clash at 60 bits is next to impossible, but costs one read to rule out). */
  private async freshId(kind: Kind): Promise<string> {
    for (;;) {
      const id = newId();
      if ((await this.store.get(key(kind, id))) === undefined) return id;
    }
  }
}

const key = (kind: Kind, id: string) => PREFIX[kind] + id;

/* ───────────── operations: what the Worker asks the Durable Object ───────────── */

/**
 * One desk operation. `input` is the request's parsed JSON body, checked by DeskData. Her operations also carry
 * the session's epoch (`DeskCall.ep`); the agent's do not.
 */
export type DeskOp =
  | { op: 'epoch' }
  | { op: 'revoke' }
  | { op: 'lists' }
  | { op: 'request.create'; input: unknown }
  | { op: 'request.message'; id: string; input: unknown }
  | { op: 'request.read'; id: string }
  | { op: 'request.withdraw'; id: string }
  | { op: 'note.get'; id: string }
  | { op: 'note.create'; input: unknown }
  | { op: 'note.update'; id: string; input: unknown }
  | { op: 'note.delete'; id: string }
  | { op: 'program.save'; input: unknown }
  | { op: 'program.delete'; id: string }
  | { op: 'agent.inbox' }
  | { op: 'agent.requests' }
  | { op: 'agent.update'; id: string; input: unknown }
  | { op: 'agent.notes' };

/**
 * An operation as sent. With `ep` (her session's epoch) the operation runs only if that session is still alive,
 * checked in the same turn as the operation itself: a «sign out everywhere» can never slip in between.
 */
export type DeskCall<O extends DeskOp = DeskOp> = O & { ep?: number };

/** What each operation answers when it succeeds. */
type Answers = {
  epoch: number;
  revoke: number;
  lists: Omit<DeskState, 'me'>;
  'request.create': DeskRequest;
  'request.message': DeskRequest;
  'request.read': DeskRequest;
  'request.withdraw': DeskRequest;
  'note.get': Note;
  'note.create': Note;
  'note.update': Note;
  'note.delete': Done;
  'program.save': SavedProgram;
  'program.delete': Done;
  'agent.inbox': { requests: InboxItem[] };
  'agent.requests': { requests: DeskRequest[] };
  'agent.update': DeskRequest;
  'agent.notes': { notes: NoteSummary[] };
};
export type AnswerOf<O extends DeskOp> = Answers[O['op']];

/** The Durable Object's face as the Worker sees it (and the tests' stand-in). */
export interface DeskRunner {
  run<O extends DeskOp>(call: DeskCall<O>): Promise<Result<AnswerOf<O>>>;
}

type Handlers = { [K in DeskOp['op']]: (d: DeskData, op: Extract<DeskOp, { op: K }>) => Promise<Result<Answers[K]>> };

const HANDLERS: Handlers = {
  epoch: async (d) => ok(await d.epoch()),
  revoke: async (d) => ok(await d.revoke()),
  lists: async (d) => ok(await d.lists()),
  'request.create': (d, o) => d.createRequest(o.input),
  'request.message': (d, o) => d.addMessage(o.id, o.input),
  'request.read': (d, o) => d.markRead(o.id),
  'request.withdraw': (d, o) => d.withdraw(o.id),
  'note.get': (d, o) => d.note(o.id),
  'note.create': (d, o) => d.createNote(o.input),
  'note.update': (d, o) => d.updateNote(o.id, o.input),
  'note.delete': (d, o) => d.deleteNote(o.id),
  'program.save': (d, o) => d.saveProgram(o.input),
  'program.delete': (d, o) => d.deleteProgram(o.id),
  'agent.inbox': async (d) => ok(await d.inbox()),
  'agent.requests': async (d) => ok(await d.allRequests()),
  'agent.update': (d, o) => d.agentUpdate(o.id, o.input),
  'agent.notes': async (d) => ok(await d.noteSummaries()),
};

/** Run one operation: the epoch check (for her calls), then the operation, as one uninterrupted turn. */
export async function dispatch<O extends DeskOp>(data: DeskData, call: DeskCall<O>): Promise<Result<AnswerOf<O>>> {
  if (call.ep !== undefined && !(typeof call.ep === 'number' && call.ep >= (await data.epoch()))) return no('signed-out');
  // Only the Worker calls this, but an RPC argument is still data from elsewhere: refuse an unknown name.
  if (!Object.hasOwn(HANDLERS, call.op)) return no('bad-request');
  // Each entry of HANDLERS is checked against its own operation above; TypeScript cannot follow the generic here.
  const handler = HANDLERS[call.op as DeskOp['op']] as unknown as (d: DeskData, op: DeskOp) => Promise<Result<AnswerOf<O>>>;
  return handler(data, call);
}
