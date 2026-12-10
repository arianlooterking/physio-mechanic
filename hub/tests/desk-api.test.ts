// The desk's HTTP API (worker/api.ts), called with Request objects. The desk object is a real DeskData over an
// in-memory store (arguments and answers structured-cloned, as RPC does); Google and the clock are fakes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { GOOGLE_CLIENT_ID } from '../src/desk/config';
import { LIMITS, type DeskRequest, type DeskState, type Note, type SavedProgram } from '../src/desk/types';
import { handle, MAX_BODY, type Deps } from '../worker/api';
import { normaliseEmail, signSession, type Person, type Secrets, type Session } from '../worker/auth';
import { DeskData, dispatch, memoryStore, type DeskRunner } from '../worker/desk-data';

const ORIGIN = 'https://desk.example';
const SECRET = 'test-session-secret-'.padEnd(48, 's');
const TOKEN = 'test-agent-token-'.padEnd(40, 't');
const DAY = 86_400_000;

/** Made-up people. Only the first is on the list (as she would write it in the secret). */
const PEOPLE: Record<string, Person> = {
  her: { sub: '101', email: 'Dr.Example@gmail.com', name: 'Dr Example', picture: 'https://lh3.googleusercontent.com/a/x' },
  'her-other-spelling': { sub: '101', email: 'd.r.example+desk@GoogleMail.com', name: 'Dr Example' },
  colleague: { sub: '202', email: 'Colleague@Example.com', name: 'Colleague' },
  'colleague-plus': { sub: '203', email: 'colleague+x@example.com', name: 'Not her' },
  'colleague-dots': { sub: '204', email: 'col.league@example.com', name: 'Not her' },
  stranger: { sub: '303', email: 'someone.else@gmail.com', name: 'Stranger' },
};
const DESK_EMAILS = ' dr.example@gmail.com , colleague@example.com';

let t: number;
let store: ReturnType<typeof memoryStore>;
let env: Secrets;
let deps: Deps;

beforeEach(() => {
  t = Date.UTC(2026, 11, 1, 9);
  store = memoryStore();
  env = { GOOGLE_CLIENT_ID: 'client.apps.googleusercontent.com', SESSION_SECRET: SECRET, DESK_EMAILS, AGENT_TOKEN: TOKEN };
  const now = () => t;
  const runner: DeskRunner = {
    run: async (call) => structuredClone(await dispatch(new DeskData(store, now), structuredClone(call))),
  };
  deps = { desk: () => runner, verifyGoogle: async (credential) => PEOPLE[credential] ?? null, now };
});

type Send = { body?: unknown; raw?: BodyInit; cookie?: string; origin?: string | null; headers?: Record<string, string> };

/** A request from her browser on this site (Origin set unless `origin: null`). */
function call(method: string, path: string, o: Send = {}): Promise<Response> {
  const headers = new Headers(o.headers);
  if (o.origin !== null) headers.set('origin', o.origin ?? ORIGIN);
  if (o.cookie) headers.set('cookie', o.cookie);
  const body = o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body));
  if (body !== undefined) headers.set('content-type', 'application/json');
  return handle(new Request(ORIGIN + path, { method, headers, body }), env, deps);
}

/** A request from the agent: bearer token, no cookie, no Origin. */
const agent = (method: string, path: string, body?: unknown, token = TOKEN) =>
  call(method, path, { body, origin: null, headers: { authorization: `Bearer ${token}` } });

const cookiesOf = (r: Response) => r.headers.getSetCookie();
/** The `name=value` part of each Set-Cookie, as the browser would send it back. */
const jar = (r: Response) => cookiesOf(r).map((c) => c.split(';')[0]).join('; ');

async function signIn(credential = 'her'): Promise<string> {
  const r = await call('POST', '/api/desk/session', { body: { credential } });
  expect(r.status).toBe(200);
  return jar(r);
}

/** A cookie signed with the test secret, for sessions the sign-in route would not make. */
async function cookieFor(s: Partial<Session> = {}, secret = SECRET): Promise<string> {
  const session: Session = { sub: '101', email: 'dr.example@gmail.com', name: 'Dr Example', iat: t, ep: 0, ...s };
  return `desk_s=${await signSession(session, secret)}`;
}

/** Both cookies cleared, as after sign-out or a dead session. */
function expectCleared(r: Response) {
  const set = cookiesOf(r);
  expect(set).toHaveLength(2);
  expect(set.find((c) => c.startsWith('desk_s='))).toMatch(/^desk_s=; Path=\/api\/desk\/; HttpOnly; Secure; SameSite=Strict; Max-Age=0$/);
  expect(set.find((c) => c.startsWith('desk='))).toMatch(/^desk=; Path=\/; Secure; SameSite=Lax; Max-Age=0$/);
}

const body = async <T,>(r: Response) => (await r.json()) as T;

describe('sign-in', () => {
  it('lets her in with a session cookie and a hint cookie', async () => {
    const r = await call('POST', '/api/desk/session', { body: { credential: 'her' } });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ email: 'Dr.Example@gmail.com', name: 'Dr Example', picture: 'https://lh3.googleusercontent.com/a/x' });
    const [session, hint] = cookiesOf(r);
    expect(session).toMatch(/^desk_s=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+; Path=\/api\/desk\/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000$/);
    expect(hint).toBe('desk=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000');
    expect(hint).not.toMatch(/HttpOnly/i);
  });

  it('compares addresses trimmed and in lower case, and Gmail without dots, +tags or googlemail', async () => {
    expect((await call('POST', '/api/desk/session', { body: { credential: 'her-other-spelling' } })).status).toBe(200);
    expect((await call('POST', '/api/desk/session', { body: { credential: 'colleague' } })).status).toBe(200);
    // outside Gmail, dots and +tags are part of the address
    expect((await call('POST', '/api/desk/session', { body: { credential: 'colleague-plus' } })).status).toBe(403);
    expect((await call('POST', '/api/desk/session', { body: { credential: 'colleague-dots' } })).status).toBe(403);
    expect(normaliseEmail(' D.R.Example+x@googlemail.com ')).toBe('drexample@gmail.com');
    expect(normaliseEmail('A.B+c@Example.com')).toBe('a.b+c@example.com');
  });

  it('refuses an address not on the list, and sets no cookie', async () => {
    const r = await call('POST', '/api/desk/session', { body: { credential: 'stranger' } });
    expect(r.status).toBe(403);
    expect(await r.json()).toEqual({ error: 'not-allowed' });
    expect(cookiesOf(r)).toEqual([]);
  });

  it('lets no one in when DESK_EMAILS is empty or missing', async () => {
    for (const list of ['', ' , ', undefined]) {
      env.DESK_EMAILS = list;
      expect((await call('POST', '/api/desk/session', { body: { credential: 'her' } })).status).toBe(403);
    }
  });

  it('answers google-refused when Google does not vouch, and sets no cookie', async () => {
    const r = await call('POST', '/api/desk/session', { body: { credential: 'forged' } });
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ error: 'google-refused' });
    expect(cookiesOf(r)).toEqual([]);
  });

  it('needs a credential in a JSON body', async () => {
    for (const o of [{ body: {} }, { body: { credential: 7 } }, { body: { credential: '' } }, { body: { credential: 'x'.repeat(4097) } }, { raw: 'credential=her' }, { raw: '[]' }, { body: null }]) {
      const r = await call('POST', '/api/desk/session', o);
      expect(r.status, JSON.stringify(o)).toBe(400);
      expect(await r.json()).toEqual({ error: 'bad-request' });
    }
  });

  it('answers not-configured without GOOGLE_CLIENT_ID', async () => {
    env.GOOGLE_CLIENT_ID = '';
    const r = await call('POST', '/api/desk/session', { body: { credential: 'her' } });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ error: 'not-configured' });
  });
});

describe('configuration', () => {
  it('the whole desk answers 503 not-configured without a SESSION_SECRET of 32 characters', async () => {
    for (const secret of [undefined, '', 'x'.repeat(31)]) {
      env.SESSION_SECRET = secret;
      for (const [method, path] of [['GET', '/api/desk/session'], ['POST', '/api/desk/session'], ['GET', '/api/desk/state']]) {
        const r = await call(method, path, { body: method === 'POST' ? { credential: 'her' } : undefined });
        expect(r.status).toBe(503);
        expect(await r.json()).toEqual({ error: 'not-configured' });
      }
    }
  });

  it('wrangler.jsonc gives the Worker the same Google client as the page (src/desk/config.ts)', () => {
    const text = readFileSync(join(__dirname, '..', 'wrangler.jsonc'), 'utf8');
    // JSONC: drop comments, but not // inside strings
    const config = JSON.parse(text.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, s: string | undefined) => s ?? ''));
    expect(config.vars.GOOGLE_CLIENT_ID).toBe(GOOGLE_CLIENT_ID);
    expect(GOOGLE_CLIENT_ID).toMatch(/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/);
    expect(config.main).toBe('./worker/index.ts');
    expect(config.assets.run_worker_first).toEqual(['/api/*']);
    expect(config.durable_objects.bindings).toEqual([{ name: 'DESK', class_name: 'Desk' }]);
    expect(config.migrations).toEqual([{ tag: 'v1', new_sqlite_classes: ['Desk'] }]);
    // secrets stay out of the public repository
    expect(Object.keys(config.vars)).toEqual(['GOOGLE_CLIENT_ID']);
  });
});

describe('the session', () => {
  it('is read back as Me', async () => {
    const cookie = await signIn();
    const r = await call('GET', '/api/desk/session', { cookie });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ email: 'Dr.Example@gmail.com', name: 'Dr Example', picture: 'https://lh3.googleusercontent.com/a/x' });
    expect(cookiesOf(r)).toEqual([]); // fresh: no renewal
  });

  it('is signed-out without a cookie, and both cookies are cleared', async () => {
    const r = await call('GET', '/api/desk/session', { cookie: 'desk=1' });
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ error: 'signed-out' });
    expectCleared(r);
  });

  it('refuses a tampered cookie, one signed with another secret, an expired one and one from the future', async () => {
    const good = await cookieFor();
    const [payload, sig] = good.slice('desk_s='.length).split('.');
    const forgedPayload = Buffer.from(JSON.stringify({ sub: '1', email: 'stranger@example.com', name: 'x', iat: t, ep: 0 })).toString('base64url');
    const dead = [
      `desk_s=${forgedPayload}.${sig}`,
      `desk_s=${payload}.${sig.slice(0, -2)}AA`,
      `desk_s=${payload}`,
      `desk_s=${payload}.${sig}.${sig}`,
      await cookieFor({}, 'another-secret-'.padEnd(40, 'x')),
      await cookieFor({ iat: t - 31 * DAY }),
      await cookieFor({ iat: t + 5 * 60_000 }),
      'desk_s=not base64!',
    ];
    for (const cookie of dead) {
      const r = await call('GET', '/api/desk/state', { cookie });
      expect(r.status, cookie).toBe(401);
      expectCleared(r);
    }
    expect((await call('GET', '/api/desk/state', { cookie: good })).status).toBe(200);
    expect((await call('GET', '/api/desk/state', { cookie: await cookieFor({ iat: t - 29 * DAY }) })).status).toBe(200);
  });

  it('is renewed on GET session and state once older than 7 days, and not before', async () => {
    for (const path of ['/api/desk/session', '/api/desk/state']) {
      expect(cookiesOf(await call('GET', path, { cookie: await cookieFor({ iat: t - 6 * DAY }) }))).toEqual([]);
      const r = await call('GET', path, { cookie: await cookieFor({ iat: t - 8 * DAY }) });
      expect(r.status).toBe(200);
      const [session, hint] = cookiesOf(r);
      expect(session).toMatch(/^desk_s=.+; Path=\/api\/desk\/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000$/);
      expect(hint).toBe('desk=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000');
      // the new cookie lives 30 days from now
      t += 29 * DAY;
      expect((await call('GET', '/api/desk/session', { cookie: session.split(';')[0] })).status).toBe(200);
      t -= 29 * DAY;
    }
  });

  it('dies everywhere on revoke, and she can sign in again', async () => {
    const phone = await signIn();
    const laptop = await signIn();
    const r = await call('POST', '/api/desk/session/revoke', { cookie: laptop });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expectCleared(r);
    for (const cookie of [phone, laptop]) {
      const dead = await call('GET', '/api/desk/state', { cookie });
      expect(dead.status).toBe(401);
      expect(await dead.json()).toEqual({ error: 'signed-out' });
      expectCleared(dead);
      expect((await call('GET', '/api/desk/session', { cookie })).status).toBe(401);
      expect((await call('POST', '/api/desk/requests', { cookie, body: { text: 'x', lang: 'fa' } })).status).toBe(401);
    }
    expect(store.data.size).toBe(1); // nothing written but the epoch
    const again = await signIn();
    expect((await call('GET', '/api/desk/state', { cookie: again })).status).toBe(200);
  });

  it('is locked out at once when her address leaves DESK_EMAILS', async () => {
    const cookie = await signIn();
    env.DESK_EMAILS = 'colleague@example.com';
    const r = await call('GET', '/api/desk/state', { cookie });
    expect(r.status).toBe(403);
    expect(await r.json()).toEqual({ error: 'not-allowed' });
    expectCleared(r);
    expect((await call('POST', '/api/desk/notes', { cookie, body: { title: '', body: '' } })).status).toBe(403);
  });

  it('signs out on DELETE, with or without a session', async () => {
    const cookie = await signIn();
    for (const o of [{ cookie }, {}]) {
      const r = await call('DELETE', '/api/desk/session', o);
      expect(r.status).toBe(200);
      expect(await r.json()).toEqual({ ok: true });
      expectCleared(r);
    }
  });
});

describe('the Origin rule', () => {
  it('refuses every write under /api/desk/ without this site’s Origin', async () => {
    const cookie = await signIn();
    const writes: [string, string, unknown][] = [
      ['POST', '/api/desk/session', { credential: 'her' }],
      ['DELETE', '/api/desk/session', undefined],
      ['POST', '/api/desk/session/revoke', undefined],
      ['POST', '/api/desk/requests', { text: 'x', lang: 'fa' }],
      ['POST', '/api/desk/notes', { title: '', body: '' }],
      ['POST', '/api/desk/programs', { title: '', code: 'A', count: 1, lang: 'fa' }],
      ['DELETE', '/api/desk/notes/aaaaaaaaaaaa', undefined],
    ];
    for (const [method, path, b] of writes) {
      for (const origin of [null, 'https://evil.example', 'http://desk.example', 'null']) {
        const r = await call(method, path, { cookie, body: b, origin });
        expect(r.status, `${method} ${path} from ${origin}`).toBe(403);
        expect(await r.json()).toEqual({ error: 'forbidden' });
        expect(cookiesOf(r)).toEqual([]);
      }
    }
    expect(store.data.size).toBe(0);
  });

  it('lets reads through without Origin (a same-origin GET may not send it)', async () => {
    const cookie = await signIn();
    expect((await call('GET', '/api/desk/state', { cookie, origin: null })).status).toBe(200);
  });
});

describe('the desk', () => {
  let cookie: string;
  beforeEach(async () => {
    cookie = await signIn();
  });
  const her = (method: string, path: string, b?: unknown) => call(method, path, { cookie, body: b });

  it('answers JSON with the API headers, never cached', async () => {
    const r = await her('GET', '/api/desk/state');
    expect(r.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(r.headers.get('cache-control')).toBe('no-store');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('x-frame-options')).toBe('DENY');
    expect(r.headers.get('referrer-policy')).toBe('no-referrer');
    expect(r.headers.get('content-security-policy')).toBe("default-src 'none'; frame-ancestors 'none'");
    const err = await call('GET', '/api/nothing');
    expect(err.headers.get('cache-control')).toBe('no-store');
  });

  it('gives the whole state in one answer', async () => {
    const empty = await body<DeskState>(await her('GET', '/api/desk/state'));
    expect(empty).toEqual({ me: { email: 'Dr.Example@gmail.com', name: 'Dr Example', picture: 'https://lh3.googleusercontent.com/a/x' }, requests: [], notes: [], programs: [] });
  });

  it('takes a request, a message, a read and a withdrawal', async () => {
    const about = { path: '/en/tests/lachman-test/', title: 'Lachman test' };
    const created = await her('POST', '/api/desk/requests', { text: 'Add the KT-1000 numbers', lang: 'en', about });
    expect(created.status).toBe(201);
    const r = await body<DeskRequest>(created);
    expect(r).toMatchObject({ status: 'sent', lang: 'en', about, created: t, updated: t, readAt: t, messages: [{ by: 'her', at: t, text: 'Add the KT-1000 numbers' }] });

    t += 1000;
    expect((await agent('POST', `/api/agent/requests/${r.id}`, { status: 'question', text: 'Which study?' })).status).toBe(200);
    t += 1000;
    const answered = await body<DeskRequest>(await her('POST', `/api/desk/requests/${r.id}/messages`, { text: 'The 2006 one' }));
    expect(answered.status).toBe('sent');
    expect(answered.messages.map((m) => m.by)).toEqual(['her', 'ai', 'her']);

    t += 1000;
    const read = await body<DeskRequest>(await her('POST', `/api/desk/requests/${r.id}/read`));
    expect(read.readAt).toBe(t);
    expect(read.updated).toBe(t - 1000);

    const w = await her('POST', `/api/desk/requests/${r.id}/withdraw`);
    expect(w.status).toBe(200);
    expect((await body<DeskRequest>(w)).status).toBe('withdrawn');
    const again = await her('POST', `/api/desk/requests/${r.id}/withdraw`);
    expect(again.status).toBe(409);
    expect(await again.json()).toEqual({ error: 'conflict' });
    const late = await her('POST', `/api/desk/requests/${r.id}/messages`, { text: 'one more thing' });
    expect(late.status).toBe(409);

    const state = await body<DeskState>(await her('GET', '/api/desk/state'));
    expect(state.requests.map((x) => x.id)).toEqual([r.id]);
  });

  it('refuses bad requests with 400 and never echoes them', async () => {
    const cases = [
      { text: '', lang: 'fa' },
      { text: 'x'.repeat(LIMITS.text + 1), lang: 'fa' },
      { text: 'x', lang: 'xx' },
      { text: 'x', lang: 'fa', about: { path: '/fa/<script>?x', title: 'x' } },
      { text: 'x', lang: 'fa', about: { path: '/fa/', title: 'x'.repeat(LIMITS.title + 1) } },
    ];
    for (const c of cases) {
      const r = await her('POST', '/api/desk/requests', c);
      expect(r.status, JSON.stringify(c)).toBe(400);
      expect(await r.text()).toBe('{"error":"bad-request"}');
    }
    const malformed = await call('POST', '/api/desk/requests', { cookie, raw: '{"text": "x", ' });
    expect(malformed.status).toBe(400);
    const notUtf8 = await call('POST', '/api/desk/requests', { cookie, raw: new Uint8Array([0x7b, 0xff, 0x7d]) });
    expect(notUtf8.status).toBe(400);
  });

  it('needs the note a request names to exist', async () => {
    const r = await her('POST', '/api/desk/requests', { text: 'x', lang: 'fa', noteId: 'aaaaaaaaaaaa' });
    expect(r.status).toBe(404);
    expect(await r.json()).toEqual({ error: 'not-found' });
  });

  it('answers 404 for unknown and malformed request ids', async () => {
    for (const id of ['aaaaaaaaaaaa', 'AAAAAAAAAAAA', 'short', 'aaaaaaaaaaaa1']) {
      const r = await her('POST', `/api/desk/requests/${id}/read`);
      expect(r.status, id).toBe(404);
      expect(await r.json()).toEqual({ error: 'not-found' });
    }
  });

  it('keeps notes, refuses a stale save with the current note, and deletes', async () => {
    const created = await her('POST', '/api/desk/notes', { title: 'Knee', body: 'ACL rehab phases' });
    expect(created.status).toBe(201);
    const n = await body<Note>(created);
    expect(n).toEqual({ id: n.id, created: t, updated: t, title: 'Knee', body: 'ACL rehab phases', pinned: false });
    expect(await body<Note>(await her('GET', `/api/desk/notes/${n.id}`))).toEqual(n);

    t += 1000;
    const saved = await her('PUT', `/api/desk/notes/${n.id}`, { title: 'Knee', body: 'v2', pinned: true, base: n.updated });
    expect(saved.status).toBe(200);
    const v2 = await body<Note>(saved);
    expect(v2).toMatchObject({ body: 'v2', pinned: true, updated: t });

    const stale = await her('PUT', `/api/desk/notes/${n.id}`, { title: 'Knee', body: 'from the old tab', pinned: false, base: n.updated });
    expect(stale.status).toBe(409);
    expect(await stale.json()).toEqual({ error: 'conflict', note: v2 });

    expect((await her('PUT', `/api/desk/notes/${n.id}`, { title: 'Knee', body: 'x' })).status).toBe(400);

    const state = await body<DeskState>(await her('GET', '/api/desk/state'));
    expect(state.notes).toEqual([{ id: n.id, created: n.created, updated: v2.updated, title: 'Knee', pinned: true, excerpt: 'v2' }]);

    // a request about the note keeps pointing at it after the note is gone
    const req = await body<DeskRequest>(await her('POST', '/api/desk/requests', { text: 'tidy this note', lang: 'fa', noteId: n.id }));
    const del = await her('DELETE', `/api/desk/notes/${n.id}`);
    expect(del.status).toBe(200);
    expect(await del.json()).toEqual({ ok: true });
    expect((await her('GET', `/api/desk/notes/${n.id}`)).status).toBe(404);
    expect((await her('DELETE', `/api/desk/notes/${n.id}`)).status).toBe(404);
    expect((await body<DeskState>(await her('GET', '/api/desk/state'))).requests[0]).toMatchObject({ id: req.id, noteId: n.id });
  });

  it('saves and deletes programs', async () => {
    const program = { title: 'Shoulder, week 2', code: 'WzEsImZhIl0', count: 4, lang: 'fa' };
    const created = await her('POST', '/api/desk/programs', program);
    expect(created.status).toBe(201);
    const p = await body<SavedProgram>(created);
    expect(p).toEqual({ id: p.id, saved: t, ...program });
    for (const bad of [{ ...program, code: 'a b' }, { ...program, count: 0 }, { ...program, count: 31 }, { ...program, code: 'x'.repeat(LIMITS.programCode + 1) }])
      expect((await her('POST', '/api/desk/programs', bad)).status).toBe(400);
    expect((await body<DeskState>(await her('GET', '/api/desk/state'))).programs).toEqual([p]);
    expect(await (await her('DELETE', `/api/desk/programs/${p.id}`)).json()).toEqual({ ok: true });
    expect((await her('DELETE', `/api/desk/programs/${p.id}`)).status).toBe(404);
  });

  it('answers 409 full at a limit', async () => {
    for (let i = 0; i < LIMITS.programs; i++) store.data.set(`prog:${String(i).padStart(12, 'a')}`, {});
    const r = await her('POST', '/api/desk/programs', { title: '', code: 'A', count: 1, lang: 'fa' });
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ error: 'full' });
  });

  it('answers 413 for a body over the cap, and takes a note at its limit in Persian', async () => {
    const big = await call('POST', '/api/desk/notes', { cookie, raw: JSON.stringify({ title: '', body: 'x'.repeat(MAX_BODY) }) });
    expect(big.status).toBe(413);
    expect(await big.json()).toEqual({ error: 'bad-request' });
    // without a content-length the reader still stops at the cap
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        for (let i = 0; i < 40; i++) c.enqueue(new Uint8Array(10_000).fill(0x20));
        c.close();
      },
    });
    const streamed = await handle(
      new Request(`${ORIGIN}/api/desk/notes`, { method: 'POST', body: stream, headers: { origin: ORIGIN, cookie }, duplex: 'half' } as RequestInit),
      env,
      deps,
    );
    expect(streamed.status).toBe(413);
    const persian = await her('POST', '/api/desk/notes', { title: 'یادداشت', body: 'ی'.repeat(LIMITS.noteBody) });
    expect(persian.status).toBe(201);
  });
});

describe('the agent', () => {
  it('has no area at all without a token of 32 characters', async () => {
    for (const token of [undefined, '', 'short-token', 'x'.repeat(31)]) {
      env.AGENT_TOKEN = token;
      for (const path of ['/api/agent/inbox', '/api/agent/notes', '/api/agent/anything']) {
        const r = await agent('GET', path, undefined, token ?? '');
        expect(r.status).toBe(404);
        expect(await r.json()).toEqual({ error: 'not-found' });
      }
    }
  });

  it('is refused with a wrong token, no token, or only her cookie', async () => {
    const cookie = await signIn();
    const tries = [
      agent('GET', '/api/agent/inbox', undefined, TOKEN.slice(0, -1) + 'x'),
      agent('GET', '/api/agent/inbox', undefined, `${TOKEN}x`),
      call('GET', '/api/agent/inbox', { cookie }),
      call('GET', '/api/agent/inbox', { headers: { authorization: TOKEN } }),
      call('GET', '/api/agent/inbox', { headers: { authorization: `Basic ${TOKEN}` } }),
    ];
    for (const r of await Promise.all(tries)) {
      expect(r.status).toBe(403);
      expect(await r.json()).toEqual({ error: 'forbidden' });
    }
  });

  it('reads the inbox oldest first with linked notes, answers, and lists everything', async () => {
    const cookie = await signIn();
    const her = (method: string, path: string, b?: unknown) => call(method, path, { cookie, body: b });
    const n = await body<Note>(await her('POST', '/api/desk/notes', { title: 'Hip', body: 'FAI notes' }));
    t += 1;
    const first = await body<DeskRequest>(await her('POST', '/api/desk/requests', { text: 'first', lang: 'fa', noteId: n.id }));
    t += 1;
    const second = await body<DeskRequest>(await her('POST', '/api/desk/requests', { text: 'second', lang: 'tr' }));
    t += 1;
    const gone = await body<DeskRequest>(await her('POST', '/api/desk/requests', { text: 'never mind', lang: 'en' }));
    t += 1;
    await her('POST', `/api/desk/requests/${gone.id}/withdraw`);

    const inbox = await agent('GET', '/api/agent/inbox');
    expect(inbox.status).toBe(200);
    const { requests } = await body<{ requests: (DeskRequest & { note?: Note })[] }>(inbox);
    expect(requests.map((r) => r.id)).toEqual([first.id, second.id]);
    expect(requests[0].note).toEqual(n);
    expect(requests[1].note).toBeUndefined();

    t += 1;
    const answered = await agent('POST', `/api/agent/requests/${second.id}`, { status: 'done', text: 'Added to the Turkish page.' });
    expect(answered.status).toBe(200);
    expect(await body<DeskRequest>(answered)).toMatchObject({ status: 'done', updated: t, messages: [{ by: 'her' }, { by: 'ai', at: t, text: 'Added to the Turkish page.' }] });
    expect((await body<{ requests: DeskRequest[] }>(await agent('GET', '/api/agent/inbox'))).requests.map((r) => r.id)).toEqual([first.id]);

    for (const bad of [{}, { status: 'withdrawn' }, { status: 'lost' }, { text: '' }])
      expect((await agent('POST', `/api/agent/requests/${first.id}`, bad)).status).toBe(400);
    expect((await agent('POST', `/api/agent/requests/${gone.id}`, { text: 'x' })).status).toBe(409);
    expect((await agent('POST', '/api/agent/requests/aaaaaaaaaaaa', { text: 'x' })).status).toBe(404);

    const all = await body<{ requests: DeskRequest[] }>(await agent('GET', '/api/agent/requests'));
    expect(all.requests.map((r) => r.id)).toEqual([second.id, gone.id, first.id]);

    const notes = await body<{ notes: unknown[] }>(await agent('GET', '/api/agent/notes'));
    expect(notes).toEqual({ notes: [{ id: n.id, created: n.created, updated: n.updated, title: 'Hip', pinned: false, excerpt: 'FAI notes' }] });
    expect(await body<Note>(await agent('GET', `/api/agent/notes/${n.id}`))).toEqual(n);
    expect((await agent('GET', '/api/agent/notes/bbbbbbbbbbbb')).status).toBe(404);

    // her desk shows the agent's answer as unread: an "ai" message after readAt
    const mine = (await body<DeskState>(await her('GET', '/api/desk/state'))).requests.find((r) => r.id === second.id)!;
    expect(mine.messages.at(-1)!.at).toBeGreaterThan(mine.readAt);
  });
});

describe('routing', () => {
  it('answers 404 for anything unknown under /api/', async () => {
    const cookie = await signIn();
    for (const path of ['/api/', '/api/nothing', '/api/desk/', '/api/desk/nothing', '/api/desk/state/', '/api/desk/notes/aaaaaaaaaaaa/x', '/api/agentx/inbox']) {
      const r = await call('GET', path, { cookie });
      expect(r.status, path).toBe(404);
      expect(await r.json()).toEqual({ error: 'not-found' });
    }
    expect((await agent('GET', '/api/agent/nothing')).status).toBe(404);
  });

  it('answers 405 with Allow for a known path and the wrong method', async () => {
    const cookie = await signIn();
    const cases: [string, string, string, 'desk' | 'agent'][] = [
      ['GET', '/api/desk/requests', 'POST', 'desk'],
      ['POST', '/api/desk/state', 'GET', 'desk'],
      ['PUT', '/api/desk/session', 'GET, POST, DELETE', 'desk'],
      ['PATCH', '/api/desk/notes/aaaaaaaaaaaa', 'GET, PUT, DELETE', 'desk'],
      ['GET', '/api/desk/programs/aaaaaaaaaaaa', 'DELETE', 'desk'],
      ['DELETE', '/api/agent/inbox', 'GET', 'agent'],
      ['GET', '/api/agent/requests/aaaaaaaaaaaa', 'POST', 'agent'],
    ];
    for (const [method, path, allow, area] of cases) {
      const r = area === 'desk' ? await call(method, path, { cookie }) : await agent(method, path);
      expect(r.status, `${method} ${path}`).toBe(405);
      expect(r.headers.get('allow')).toBe(allow);
      expect(await r.json()).toEqual({ error: 'bad-request' });
    }
  });
});
