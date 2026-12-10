// The desk's data layer (worker/desk-data.ts) over an in-memory store, with a clock the tests move by hand.
import { beforeEach, describe, expect, it } from 'vitest';
import { LIMITS, type DeskRequest, type Note, type SavedProgram } from '../src/desk/types';
import { DeskData, ID_RE, dispatch, memoryStore, newId, summary, type Result } from '../worker/desk-data';

let t = 0;
let store: ReturnType<typeof memoryStore>;
let desk: DeskData;

beforeEach(() => {
  t = Date.UTC(2026, 11, 1, 9);
  store = memoryStore();
  desk = new DeskData(store, () => t);
});

/** The value of a successful result (the test fails if it is a refusal). */
function value<T>(r: Result<T>): T {
  if (!r.ok) throw new Error(`expected success, got ${r.error}`);
  return r.value;
}
const errorOf = (r: Result<unknown>) => (r.ok ? 'ok' : r.error);

const ask = async (text = 'Please add the Thessaly test', extra: Record<string, unknown> = {}) =>
  value(await desk.createRequest({ text, lang: 'fa', ...extra }));

describe('ids', () => {
  it('are 12 base32 characters and do not repeat', () => {
    const ids = new Set(Array.from({ length: 2000 }, newId));
    expect(ids.size).toBe(2000);
    for (const id of ids) expect(id).toMatch(ID_RE);
  });
});

describe('requests', () => {
  it('start as sent, with her text as the first message, read by her', async () => {
    const r = await ask('  Lachman: add the instrumented version  ');
    expect(r).toEqual({
      id: r.id,
      created: t,
      updated: t,
      status: 'sent',
      lang: 'fa',
      messages: [{ by: 'her', at: t, text: 'Lachman: add the instrumented version' }],
      readAt: t,
    });
    expect(store.data.get(`req:${r.id}`)).toEqual(r);
  });

  it('keep the page and the note they are about', async () => {
    const n = value(await desk.createNote({ title: 'ACL', body: 'grafts' }));
    const about = { path: '/fa/tests/lachman-test/', title: 'تست لاکمن' };
    const r = await ask('this one', { about, noteId: n.id });
    expect(r.about).toEqual(about);
    expect(r.noteId).toBe(n.id);
  });

  it('treat null about and noteId as absent', async () => {
    const r = await ask('x', { about: null, noteId: null });
    expect('about' in r || 'noteId' in r).toBe(false);
  });

  it('refuse bad input', async () => {
    const bad = [
      undefined,
      null,
      'text',
      [],
      { lang: 'fa' },
      { text: '   ', lang: 'fa' },
      { text: 'x', lang: 'de' },
      { text: 'x' },
      { text: 42, lang: 'fa' },
      { text: 'x'.repeat(LIMITS.text + 1), lang: 'fa' },
      { text: 'x', lang: 'fa', about: { path: '/de/x/', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: 'https://evil.example/fa/', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: '/fa/tests/?q=1', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: '/fa/tests/#top', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: '/fa/a b/', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: '/fa', title: 't' } },
      { text: 'x', lang: 'fa', about: { path: `/fa/${'a'.repeat(LIMITS.aboutPath)}`, title: 't' } },
      { text: 'x', lang: 'fa', about: { path: '/fa/', title: 't'.repeat(LIMITS.title + 1) } },
      { text: 'x', lang: 'fa', about: { path: '/fa/' } },
      { text: 'x', lang: 'fa', about: '/fa/' },
      { text: 'x', lang: 'fa', noteId: 7 },
    ];
    for (const input of bad) expect(errorOf(await desk.createRequest(input)), JSON.stringify(input)).toBe('bad-request');
    expect(store.data.size).toBe(0);
  });

  it('take text up to the limit exactly', async () => {
    expect((await ask('x'.repeat(LIMITS.text))).messages[0].text).toHaveLength(LIMITS.text);
  });

  it('must name a note that exists', async () => {
    expect(errorOf(await desk.createRequest({ text: 'x', lang: 'en', noteId: 'aaaaaaaaaaaa' }))).toBe('not-found');
    expect(errorOf(await desk.createRequest({ text: 'x', lang: 'en', noteId: '../epoch' }))).toBe('not-found');
  });

  it('stop at LIMITS.requests', async () => {
    for (let i = 0; i < LIMITS.requests; i++) store.data.set(`req:${String(i).padStart(12, 'a')}`, {});
    expect(errorOf(await desk.createRequest({ text: 'one more', lang: 'fa' }))).toBe('full');
  });
});

describe('her messages and the status', () => {
  const setStatus = async (r: DeskRequest, status: DeskRequest['status']) => {
    store.data.set(`req:${r.id}`, { ...r, status });
  };

  it('move question and done back to sent, and leave sent, seen and working', async () => {
    const r = await ask();
    const cases = [
      ['question', 'sent'],
      ['done', 'sent'],
      ['sent', 'sent'],
      ['seen', 'seen'],
      ['working', 'working'],
    ] as const;
    for (const [from, to] of cases) {
      await setStatus(r, from);
      t += 1000;
      const after = value(await desk.addMessage(r.id, { text: `from ${from}` }));
      expect(after.status, from).toBe(to);
      expect(after.updated).toBe(t);
      expect(after.readAt).toBe(t);
      expect(after.messages.at(-1)).toEqual({ by: 'her', at: t, text: `from ${from}` });
    }
  });

  it('are refused on a withdrawn request, an unknown one, and without text', async () => {
    const r = await ask();
    expect(errorOf(await desk.addMessage(r.id, { text: '' }))).toBe('bad-request');
    expect(errorOf(await desk.addMessage(r.id, {}))).toBe('bad-request');
    expect(errorOf(await desk.addMessage('bbbbbbbbbbbb', { text: 'x' }))).toBe('not-found');
    value(await desk.withdraw(r.id));
    expect(errorOf(await desk.addMessage(r.id, { text: 'x' }))).toBe('conflict');
  });

  it('stop at LIMITS.messagesPerRequest', async () => {
    const r = await ask();
    for (let i = 1; i < LIMITS.messagesPerRequest; i++) value(await desk.addMessage(r.id, { text: `m${i}` }));
    expect(errorOf(await desk.addMessage(r.id, { text: 'one more' }))).toBe('full');
    expect(errorOf(await desk.agentUpdate(r.id, { text: 'one more' }))).toBe('full');
    // a status change alone still works
    expect(value(await desk.agentUpdate(r.id, { status: 'working' })).status).toBe('working');
  });
});

describe('read and withdraw', () => {
  it('reading moves readAt but not updated', async () => {
    const r = await ask();
    t += 5000;
    const read = value(await desk.markRead(r.id));
    expect(read.readAt).toBe(t);
    expect(read.updated).toBe(r.updated);
    expect(errorOf(await desk.markRead('cccccccccccc'))).toBe('not-found');
  });

  it('withdraws only an open request', async () => {
    for (const status of ['sent', 'seen', 'working', 'question'] as const) {
      const r = await ask();
      store.data.set(`req:${r.id}`, { ...r, status });
      t += 1;
      const w = value(await desk.withdraw(r.id));
      expect(w.status).toBe('withdrawn');
      expect(w.updated).toBe(t);
      expect(errorOf(await desk.withdraw(r.id))).toBe('conflict');
    }
    const done = await ask();
    store.data.set(`req:${done.id}`, { ...done, status: 'done' });
    expect(errorOf(await desk.withdraw(done.id))).toBe('conflict');
    expect(errorOf(await desk.withdraw('dddddddddddd'))).toBe('not-found');
  });
});

describe('the agent', () => {
  it('answers with a message and a status', async () => {
    const r = await ask();
    t += 60_000;
    const a = value(await desk.agentUpdate(r.id, { status: 'question', text: ' Which side? ' }));
    expect(a.status).toBe('question');
    expect(a.messages.at(-1)).toEqual({ by: 'ai', at: t, text: 'Which side?' });
    expect(a.updated).toBe(t);
    expect(a.readAt).toBe(r.readAt);
  });

  it('may set a status alone or write alone', async () => {
    const r = await ask();
    t += 1;
    expect(value(await desk.agentUpdate(r.id, { status: 'seen' })).messages).toHaveLength(1);
    t += 1;
    const w = value(await desk.agentUpdate(r.id, { text: 'On it' }));
    expect(w.status).toBe('seen');
    expect(w.messages).toHaveLength(2);
  });

  it('changes nothing, not even updated, when the status is the same and there is no text', async () => {
    const r = await ask();
    t += 1000;
    expect(value(await desk.agentUpdate(r.id, { status: 'sent' })).updated).toBe(r.updated);
  });

  it('refuses empty updates, unknown statuses, withdrawing, and withdrawn requests', async () => {
    const r = await ask();
    for (const input of [{}, { status: null, text: null }, { status: 'lost' }, { status: 'withdrawn' }, { text: '  ' }, { text: 'x'.repeat(LIMITS.text + 1) }, 'done'])
      expect(errorOf(await desk.agentUpdate(r.id, input)), JSON.stringify(input)).toBe('bad-request');
    expect(errorOf(await desk.agentUpdate('eeeeeeeeeeee', { status: 'done' }))).toBe('not-found');
    value(await desk.withdraw(r.id));
    expect(errorOf(await desk.agentUpdate(r.id, { status: 'working' }))).toBe('conflict');
  });

  it('sees open requests oldest first, with their notes while the notes exist', async () => {
    const n = value(await desk.createNote({ title: 'Plan', body: 'knee' }));
    const first = await ask('first', { noteId: n.id });
    t += 1;
    await ask('second');
    t += 1;
    const finished = await ask('finished');
    t += 1;
    const withdrawn = await ask('withdrawn');
    t += 1;
    value(await desk.agentUpdate(finished.id, { status: 'done' }));
    t += 1;
    value(await desk.withdraw(withdrawn.id));
    t += 1;
    // activity on the first one does not move it in the inbox
    value(await desk.addMessage(first.id, { text: 'more' }));

    const inbox = (await desk.inbox()).requests;
    expect(inbox.map((r) => r.messages[0].text)).toEqual(['first', 'second']);
    expect(inbox[0].note).toEqual(n);
    expect('note' in inbox[1]).toBe(false);

    value(await desk.deleteNote(n.id));
    const after = (await desk.inbox()).requests;
    expect('note' in after[0]).toBe(false);
    expect(after[0].noteId).toBe(n.id);

    expect((await desk.allRequests()).requests.map((r) => r.messages[0].text)).toEqual(['first', 'withdrawn', 'finished', 'second']);
  });
});

describe('notes', () => {
  it('are created, read, changed against their version, and deleted', async () => {
    const n = value(await desk.createNote({ title: ' Shoulder ', body: 'line one\nline two' }));
    expect(n).toEqual({ id: n.id, created: t, updated: t, title: 'Shoulder', body: 'line one\nline two', pinned: false });
    expect(value(await desk.note(n.id))).toEqual(n);

    t += 1000;
    const changed = value(await desk.updateNote(n.id, { title: 'Shoulder', body: 'new', pinned: true, base: n.updated }));
    expect(changed).toEqual({ ...n, body: 'new', pinned: true, updated: t });

    // a second tab still holding the first version is refused, and shown the current note
    const stale = await desk.updateNote(n.id, { title: 'x', body: 'old tab', pinned: false, base: n.updated });
    expect(stale).toEqual({ ok: false, error: 'conflict', note: changed });

    expect(value(await desk.deleteNote(n.id))).toEqual({ ok: true });
    expect(errorOf(await desk.note(n.id))).toBe('not-found');
    expect(errorOf(await desk.deleteNote(n.id))).toBe('not-found');
    expect(errorOf(await desk.updateNote(n.id, { title: '', body: '', pinned: false, base: changed.updated }))).toBe('not-found');
  });

  it('get a new version even when two saves land in the same millisecond', async () => {
    const n = value(await desk.createNote({ title: 'a', body: '' }));
    const one = value(await desk.updateNote(n.id, { title: 'b', body: '', pinned: false, base: n.updated }));
    expect(one.updated).toBe(n.updated + 1);
    expect(errorOf(await desk.updateNote(n.id, { title: 'c', body: '', pinned: false, base: n.updated }))).toBe('conflict');
  });

  it('may be empty, and refuse bad fields', async () => {
    expect(value(await desk.createNote({ title: '', body: '' })).pinned).toBe(false);
    expect(value(await desk.createNote({ title: '', body: '', pinned: true })).pinned).toBe(true);
    const bad = [
      {},
      { title: 'x' },
      { body: 'x' },
      { title: 1, body: '' },
      { title: 't'.repeat(LIMITS.title + 1), body: '' },
      { title: '', body: 'b'.repeat(LIMITS.noteBody + 1) },
      { title: '', body: '', pinned: 'yes' },
    ];
    for (const input of bad) expect(errorOf(await desk.createNote(input)), JSON.stringify(input)).toBe('bad-request');
    expect(value(await desk.createNote({ title: '', body: 'b'.repeat(LIMITS.noteBody) })).body).toHaveLength(LIMITS.noteBody);

    const n = value(await desk.createNote({ title: 'x', body: '' }));
    for (const input of [{ title: 'x', body: '', base: n.updated }, { title: 'x', body: '', pinned: false }, { title: 'x', body: '', pinned: false, base: '1' }])
      expect(errorOf(await desk.updateNote(n.id, input)), JSON.stringify(input)).toBe('bad-request');
  });

  it('stop at LIMITS.notes', async () => {
    for (let i = 0; i < LIMITS.notes; i++) store.data.set(`note:${String(i).padStart(12, 'a')}`, {});
    expect(errorOf(await desk.createNote({ title: '', body: '' }))).toBe('full');
  });

  it('are listed with an excerpt: whitespace collapsed, cut to LIMITS.excerpt characters', () => {
    const note: Note = { id: 'aaaaaaaaaaaa', created: 1, updated: 2, title: 't', pinned: false, body: `\n\n  Line   one\n\tline two  ${'é'.repeat(300)}` };
    const s = summary(note);
    expect(s).not.toHaveProperty('body');
    expect(s.excerpt.startsWith('Line one line two é')).toBe(true);
    expect([...s.excerpt]).toHaveLength(LIMITS.excerpt);
    // an emoji (two UTF-16 units) is never cut in half
    expect([...summary({ ...note, body: '🦴'.repeat(200) }).excerpt]).toEqual(Array(LIMITS.excerpt).fill('🦴'));
  });
});

describe('programs', () => {
  const program = { title: 'Knee, week 1', code: 'WzEsImZhIiwiIiwiIixbXV0', count: 3, lang: 'tr' };

  it('are saved and deleted', async () => {
    const p = value(await desk.saveProgram(program));
    expect(p).toEqual({ id: p.id, saved: t, ...program });
    expect(value(await desk.deleteProgram(p.id))).toEqual({ ok: true });
    expect(errorOf(await desk.deleteProgram(p.id))).toBe('not-found');
  });

  it('refuse bad fields', async () => {
    const bad = [
      { ...program, code: 'has space' },
      { ...program, code: '' },
      { ...program, code: 'a'.repeat(LIMITS.programCode + 1) },
      { ...program, count: 0 },
      { ...program, count: LIMITS.programItems + 1 },
      { ...program, count: 1.5 },
      { ...program, count: '3' },
      { ...program, lang: 'ar' },
      { ...program, title: 't'.repeat(LIMITS.title + 1) },
      { ...program, title: undefined },
    ];
    for (const input of bad) expect(errorOf(await desk.saveProgram(input)), JSON.stringify(input)).toBe('bad-request');
    expect(value(await desk.saveProgram({ ...program, count: LIMITS.programItems, code: 'a'.repeat(LIMITS.programCode) })).count).toBe(LIMITS.programItems);
  });

  it('stop at LIMITS.programs', async () => {
    for (let i = 0; i < LIMITS.programs; i++) value(await desk.saveProgram(program));
    expect(errorOf(await desk.saveProgram(program))).toBe('full');
  });
});

describe('the desk in one answer', () => {
  it('orders requests by activity, notes pinned first then by change, programs by saving', async () => {
    const a = await ask('a');
    t += 10;
    const b = await ask('b');
    t += 10;
    value(await desk.addMessage(a.id, { text: 'bump' }));

    const n1 = value(await desk.createNote({ title: 'n1', body: '' }));
    t += 10;
    const n2 = value(await desk.createNote({ title: 'n2', body: '' }));
    t += 10;
    value(await desk.updateNote(n1.id, { title: 'n1', body: 'changed', pinned: false, base: n1.updated }));
    t += 10;
    const n3 = value(await desk.createNote({ title: 'n3', body: '', pinned: true }));

    const p1 = value(await desk.saveProgram({ title: 'p1', code: 'A', count: 1, lang: 'fa' }));
    t += 10;
    const p2 = value(await desk.saveProgram({ title: 'p2', code: 'B', count: 1, lang: 'en' }));

    const lists = await desk.lists();
    expect(lists.requests.map((r) => r.id)).toEqual([a.id, b.id]);
    expect(lists.notes.map((n) => n.id)).toEqual([n3.id, n1.id, n2.id]);
    expect(lists.programs.map((p: SavedProgram) => p.id)).toEqual([p2.id, p1.id]);
    expect(lists.notes[1]).toEqual({ id: n1.id, created: n1.created, updated: n1.updated + 20, title: 'n1', pinned: false, excerpt: 'changed' });
  });

  it('is empty at first', async () => {
    expect(await desk.lists()).toEqual({ requests: [], notes: [], programs: [] });
  });
});

describe('session epoch and dispatch', () => {
  it('starts at 0 and rises with each revoke', async () => {
    expect(await desk.epoch()).toBe(0);
    expect(await desk.revoke()).toBe(1);
    expect(await desk.revoke()).toBe(2);
    expect(await desk.epoch()).toBe(2);
  });

  it('runs her operations only under a live epoch', async () => {
    await desk.revoke();
    expect(await dispatch(desk, { op: 'lists', ep: 0 })).toEqual({ ok: false, error: 'signed-out' });
    expect(await dispatch(desk, { op: 'request.create', input: { text: 'x', lang: 'fa' }, ep: 0 })).toEqual({ ok: false, error: 'signed-out' });
    expect(store.data.size).toBe(1); // only the epoch
    expect(value(await dispatch(desk, { op: 'lists', ep: 1 }))).toEqual({ requests: [], notes: [], programs: [] });
    // the agent's operations carry no epoch
    expect(value(await dispatch(desk, { op: 'agent.notes' }))).toEqual({ notes: [] });
  });

  it('routes every operation to the desk', async () => {
    const r = value(await dispatch(desk, { op: 'request.create', input: { text: 'x', lang: 'en' }, ep: 0 }));
    expect(value(await dispatch(desk, { op: 'agent.update', id: r.id, input: { status: 'working' } })).status).toBe('working');
    expect(value(await dispatch(desk, { op: 'agent.inbox' })).requests).toHaveLength(1);
    expect(errorOf(await dispatch(desk, { op: 'nope' } as never))).toBe('bad-request');
    expect(errorOf(await dispatch(desk, { op: 'toString' } as never))).toBe('bad-request');
  });
});

describe('memory store', () => {
  it('hands out copies, as Durable Object storage does', async () => {
    const r = await ask();
    const got = (await store.get<DeskRequest>(`req:${r.id}`))!;
    got.status = 'done';
    expect((await store.get<DeskRequest>(`req:${r.id}`))!.status).toBe('sent');
  });
});
