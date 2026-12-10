/**
 * The desk's HTTP API: /api/desk/* for her (Google sign-in, session cookie) and /api/agent/* for Claude (bearer
 * token). Everything is JSON. `deps` holds what touches the outside world, so the tests can pass fakes.
 *
 * Status codes:
 *   400 bad-request      malformed JSON, a missing or invalid field, a field over its limit
 *   401 signed-out       no session, or a forged, expired or revoked one (both cookies are cleared)
 *   401 google-refused   Google did not vouch for the sign-in credential
 *   403 not-allowed      the address is not in DESK_EMAILS (at sign-in: no cookie; later: both cookies cleared)
 *   403 forbidden        a write without this site's Origin; the agent without the right token
 *   404 not-found        no such route, request, note or program (the whole agent area when it has no token)
 *   405 bad-request      a known path with the wrong method (with `Allow`)
 *   409 conflict         the request is closed for that, or the note changed since `base` (with `note`)
 *   409 full             the desk keeps no more of that (LIMITS)
 *   413 bad-request      a body over MAX_BODY bytes
 *   503 not-configured   SESSION_SECRET (or, at sign-in, GOOGLE_CLIENT_ID) is not set
 *   503 unavailable      anything that threw (worker/index.ts): the page says so and keeps what she typed
 * Answers never repeat what was sent, and never carry a secret.
 */
import type { ErrorCode, Note } from '../src/desk/types';
import {
  RENEW_AFTER_MS,
  SESSION_COOKIE,
  agentToken,
  allowed,
  bearerMatches,
  cleanPerson,
  clearCookies,
  fromThisSite,
  hintCookie,
  meOf,
  openSession,
  readCookie,
  sessionCookie,
  sessionSecret,
  signSession,
  type Person,
  type Secrets,
  type Session,
} from './auth';
import { ID_RE, type DeskOp, type DeskRunner, type Failure } from './desk-data';

export type Deps = {
  /** The desk's Durable Object (one for the whole site). */
  desk(): DeskRunner;
  /** Google's word on a sign-in credential: the person, or null. */
  verifyGoogle(credential: string): Promise<Person | null>;
  now(): number;
};

/** The largest body read, in bytes: a note at its limit (LIMITS.noteBody characters of Persian) fits. */
export const MAX_BODY = 256 * 1024;

/** Headers on every API answer: no MIME sniffing, no referrer, never framed, nothing executable, never cached. */
export const API_HEADERS: Readonly<Record<string, string>> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'cache-control': 'no-store',
};

const STATUS: Record<ErrorCode, number> = {
  'bad-request': 400,
  'signed-out': 401,
  'google-refused': 401,
  'not-allowed': 403,
  forbidden: 403,
  'not-found': 404,
  conflict: 409,
  full: 409,
  'not-configured': 503,
  unavailable: 503,
};

function json(body: unknown, status = 200, cookies: readonly string[] = [], extra: Record<string, string> = {}): Response {
  const headers = new Headers({ ...API_HEADERS, ...extra, 'content-type': 'application/json; charset=utf-8' });
  for (const c of cookies) headers.append('set-cookie', c);
  return new Response(JSON.stringify(body), { status, headers });
}

const fail = (error: ErrorCode, status = STATUS[error], cookies: readonly string[] = []) => json({ error }, status, cookies);

/** A refusal from the desk. A session found dead there (revoked) takes both cookies with it. */
function refuse(f: Failure): Response {
  const body: { error: ErrorCode; note?: Note } = f.note ? { error: f.error, note: f.note } : { error: f.error };
  return json(body, STATUS[f.error], f.error === 'signed-out' ? clearCookies() : []);
}

/* ───────────── routing ───────────── */

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Handler<C> = (c: C, id: string) => Promise<Response>;
type Route<C> = { path: RegExp; methods: Partial<Record<Method, Handler<C>>> };

/** The handler for the path and method, a 405 (known path, other method) or a 404. */
function route<C>(routes: readonly Route<C>[], path: string, method: string): { handler: Handler<C>; id: string } | Response {
  for (const r of routes) {
    const m = r.path.exec(path);
    if (!m) continue;
    const handler = r.methods[method as Method];
    if (!handler) return json({ error: 'bad-request' satisfies ErrorCode }, 405, [], { allow: Object.keys(r.methods).join(', ') });
    return { handler, id: m[1] ?? '' };
  }
  return fail('not-found');
}

const ID = ID_RE.source.slice(1, -1);
const at = (p: string) => new RegExp(`^${p.replace(':id', `(${ID})`)}$`);

export async function handle(request: Request, env: Secrets, deps: Deps): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith('/api/desk/')) return deskArea(request, env, deps, pathname);
  if (pathname.startsWith('/api/agent/')) return agentArea(request, env, deps, pathname);
  return fail('not-found');
}

/* ───────────── reading bodies ───────────── */

type Body = Record<string, unknown>;

/** The body as a JSON object, or the answer to give: 413 over MAX_BODY (stops reading there), else 400. */
async function readJson(request: Request): Promise<Body | Response> {
  if (Number(request.headers.get('content-length')) > MAX_BODY) return fail('bad-request', 413);
  const bytes = await readCapped(request, MAX_BODY);
  if (!bytes) return fail('bad-request', 413);
  try {
    const v: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) return v as Body;
  } catch {
    // not UTF-8 or not JSON: answered below
  }
  return fail('bad-request');
}

async function readCapped(request: Request, cap: number): Promise<Uint8Array | null> {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.byteLength;
  }
  return out;
}

/* ───────────── her desk: /api/desk/* ───────────── */

type DeskCtx = { request: Request; env: Secrets; deps: Deps; secret: string };

async function deskArea(request: Request, env: Secrets, deps: Deps, path: string): Promise<Response> {
  const found = route(DESK_ROUTES, path, request.method);
  if (found instanceof Response) return found;
  const secret = sessionSecret(env);
  if (!secret) return fail('not-configured');
  // A page on another site can make her browser send a form POST, but never with this site's Origin.
  if (request.method !== 'GET' && !fromThisSite(request)) return fail('forbidden');
  return found.handler({ request, env, deps, secret }, found.id);
}

/** Her session from the cookie, or the answer to a dead one. The allowlist is asked every time, not only at sign-in. */
async function her(c: DeskCtx): Promise<Session | Response> {
  const raw = readCookie(c.request, SESSION_COOKIE);
  const s = raw ? await openSession(raw, c.secret, c.deps.now()) : null;
  if (!s) return fail('signed-out', 401, clearCookies());
  if (!allowed(s.email, c.env.DESK_EMAILS)) return fail('not-allowed', 403, clearCookies());
  return s;
}

/** A fresh cookie (and hint) for a live session older than RENEW_AFTER_MS, so daily use keeps her signed in. */
async function renewal(c: DeskCtx, s: Session): Promise<string[]> {
  const now = c.deps.now();
  if (now - s.iat <= RENEW_AFTER_MS) return [];
  return [sessionCookie(await signSession({ ...s, iat: now }, c.secret)), hintCookie()];
}

/**
 * A route of hers that is one desk operation: check the session, read the body if the route takes one, run the
 * operation under the session's epoch, answer with what the desk returns.
 */
function op(build: (id: string, body: Body) => DeskOp, opts: { body?: boolean; status?: number } = {}): Handler<DeskCtx> {
  return async (c, id) => {
    const s = await her(c);
    if (s instanceof Response) return s;
    let body: Body = {};
    if (opts.body) {
      const b = await readJson(c.request);
      if (b instanceof Response) return b;
      body = b;
    }
    const r = await c.deps.desk().run({ ...build(id, body), ep: s.ep });
    return r.ok ? json(r.value, opts.status ?? 200) : refuse(r);
  };
}

async function signIn(c: DeskCtx): Promise<Response> {
  if (!c.env.GOOGLE_CLIENT_ID?.trim()) return fail('not-configured');
  const body = await readJson(c.request);
  if (body instanceof Response) return body;
  const { credential } = body;
  if (typeof credential !== 'string' || !credential || credential.length > 4096) return fail('bad-request');
  const found = await c.deps.verifyGoogle(credential);
  if (!found) return fail('google-refused');
  const person = cleanPerson(found);
  if (!allowed(person.email, c.env.DESK_EMAILS)) return fail('not-allowed');
  const epoch = await c.deps.desk().run({ op: 'epoch' });
  if (!epoch.ok) return refuse(epoch);
  const session: Session = { ...person, iat: c.deps.now(), ep: epoch.value };
  return json(meOf(person), 200, [sessionCookie(await signSession(session, c.secret)), hintCookie()]);
}

async function currentSession(c: DeskCtx): Promise<Response> {
  const s = await her(c);
  if (s instanceof Response) return s;
  // Asking the desk under the session's epoch is how a revoked cookie is found out.
  const r = await c.deps.desk().run({ op: 'epoch', ep: s.ep });
  return r.ok ? json(meOf(s), 200, await renewal(c, s)) : refuse(r);
}

/** Sign out on this browser. Works with any session or none: it only clears cookies. */
async function signOut(): Promise<Response> {
  return json({ ok: true }, 200, clearCookies());
}

/** Sign out everywhere: raise the epoch, which kills every cookie made so far, this one included. */
async function revoke(c: DeskCtx): Promise<Response> {
  const s = await her(c);
  if (s instanceof Response) return s;
  const r = await c.deps.desk().run({ op: 'revoke', ep: s.ep });
  return r.ok ? json({ ok: true }, 200, clearCookies()) : refuse(r);
}

async function state(c: DeskCtx): Promise<Response> {
  const s = await her(c);
  if (s instanceof Response) return s;
  const r = await c.deps.desk().run({ op: 'lists', ep: s.ep });
  return r.ok ? json({ me: meOf(s), ...r.value }, 200, await renewal(c, s)) : refuse(r);
}

const DESK_ROUTES: readonly Route<DeskCtx>[] = [
  { path: at('/api/desk/session'), methods: { GET: currentSession, POST: signIn, DELETE: signOut } },
  { path: at('/api/desk/session/revoke'), methods: { POST: revoke } },
  { path: at('/api/desk/state'), methods: { GET: state } },
  {
    path: at('/api/desk/requests'),
    methods: { POST: op((_, input) => ({ op: 'request.create', input }), { body: true, status: 201 }) },
  },
  {
    path: at('/api/desk/requests/:id/messages'),
    methods: { POST: op((id, input) => ({ op: 'request.message', id, input }), { body: true }) },
  },
  { path: at('/api/desk/requests/:id/read'), methods: { POST: op((id) => ({ op: 'request.read', id })) } },
  { path: at('/api/desk/requests/:id/withdraw'), methods: { POST: op((id) => ({ op: 'request.withdraw', id })) } },
  { path: at('/api/desk/notes'), methods: { POST: op((_, input) => ({ op: 'note.create', input }), { body: true, status: 201 }) } },
  {
    path: at('/api/desk/notes/:id'),
    methods: {
      GET: op((id) => ({ op: 'note.get', id })),
      PUT: op((id, input) => ({ op: 'note.update', id, input }), { body: true }),
      DELETE: op((id) => ({ op: 'note.delete', id })),
    },
  },
  {
    path: at('/api/desk/programs'),
    methods: { POST: op((_, input) => ({ op: 'program.save', input }), { body: true, status: 201 }) },
  },
  { path: at('/api/desk/programs/:id'), methods: { DELETE: op((id) => ({ op: 'program.delete', id })) } },
];

/* ───────────── the agent: /api/agent/* ───────────── */

type AgentCtx = { request: Request; deps: Deps };

async function agentArea(request: Request, env: Secrets, deps: Deps, path: string): Promise<Response> {
  const token = agentToken(env);
  // Without a usable token the area does not exist: nothing to probe.
  if (!token) return fail('not-found');
  // Cookies are ignored here, and so is Origin: only the token counts, and a browser cannot add it cross-site.
  if (!(await bearerMatches(request, token))) return fail('forbidden');
  const found = route(AGENT_ROUTES, path, request.method);
  if (found instanceof Response) return found;
  return found.handler({ request, deps }, found.id);
}

/** An agent route that is one desk operation (no session epoch: the token is the agent's whole identity). */
function agentOp(build: (id: string, body: Body) => DeskOp, opts: { body?: boolean } = {}): Handler<AgentCtx> {
  return async (c, id) => {
    let body: Body = {};
    if (opts.body) {
      const b = await readJson(c.request);
      if (b instanceof Response) return b;
      body = b;
    }
    const r = await c.deps.desk().run(build(id, body));
    return r.ok ? json(r.value) : refuse(r);
  };
}

const AGENT_ROUTES: readonly Route<AgentCtx>[] = [
  { path: at('/api/agent/inbox'), methods: { GET: agentOp(() => ({ op: 'agent.inbox' })) } },
  { path: at('/api/agent/requests'), methods: { GET: agentOp(() => ({ op: 'agent.requests' })) } },
  { path: at('/api/agent/requests/:id'), methods: { POST: agentOp((id, input) => ({ op: 'agent.update', id, input }), { body: true }) } },
  { path: at('/api/agent/notes'), methods: { GET: agentOp(() => ({ op: 'agent.notes' })) } },
  { path: at('/api/agent/notes/:id'), methods: { GET: agentOp((id) => ({ op: 'note.get', id })) } },
];
