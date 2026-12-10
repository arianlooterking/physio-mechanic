/**
 * Who may use the desk, and how the Worker knows her again: Google sign-in checked with Google, an allowlist of
 * addresses kept in a secret, a session cookie signed with HMAC, and the agent's bearer token.
 * Adapted from Biomana's worker/lib.ts (same cookie format and Google check), without phone apps or KV.
 */
import { HINT_COOKIE, LIMITS, type Me } from '../src/desk/types';

/** The Worker's settings that are not bindings. All but GOOGLE_CLIENT_ID are secrets (`wrangler secret put`). */
export type Secrets = {
  GOOGLE_CLIENT_ID?: string;
  /** Signs session cookies. At least MIN_SECRET characters, or the desk answers 503 not-configured. */
  SESSION_SECRET?: string;
  /** Comma-separated Google addresses that may sign in. */
  DESK_EMAILS?: string;
  /** The agent's bearer token for /api/agent/*. At least MIN_SECRET characters, or that area does not exist. */
  AGENT_TOKEN?: string;
};

/** A person Google vouched for. */
export type Person = Me & { sub: string };

/** The signed session cookie. `ep` is the desk's session epoch when it was made (see DeskData.revoke). */
export type Session = Person & { iat: number; ep: number };

export const SESSION_COOKIE = 'desk_s';
export const MIN_SECRET = 32;
const DAY_MS = 86_400_000;
export const SESSION_DAYS = 30;
const SESSION_MAX_AGE_S = SESSION_DAYS * 86_400;
/** GET session/state give a live session a fresh cookie once it is this old, so a desk in daily use never expires. */
export const RENEW_AFTER_MS = 7 * DAY_MS;
/** Tolerance for clock differences between Cloudflare machines when checking `iat`. */
const CLOCK_SKEW_MS = 60_000;

/* ───────────── settings ───────────── */

/** The session secret, or null when it is missing or too short to be safe. */
export function sessionSecret(env: Secrets): string | null {
  const s = env.SESSION_SECRET;
  return s && s.length >= MIN_SECRET ? s : null;
}

/** The agent token, or null when the agent area is off (missing or too short). */
export function agentToken(env: Secrets): string | null {
  const t = env.AGENT_TOKEN?.trim();
  return t && t.length >= MIN_SECRET ? t : null;
}

/* ───────────── allowlist ───────────── */

/**
 * An address in the form used to compare: trimmed and lower case; for Gmail, dots and anything after + in the
 * local part are dropped and googlemail.com counts as gmail.com (Google delivers all of those to one inbox).
 */
export function normaliseEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  const at = email.lastIndexOf('@');
  if (at < 0) return email;
  const domain = email.slice(at + 1);
  if (domain !== 'gmail.com' && domain !== 'googlemail.com') return email;
  const local = email.slice(0, at).split('+')[0].replace(/\./g, '');
  return `${local}@gmail.com`;
}

const ADDRESS = /^[^@\s]+@[^@\s]+$/;

/** Whether the address is on the list (DESK_EMAILS). An empty or missing list lets no one in. */
export function allowed(email: string, list: string | undefined): boolean {
  const me = normaliseEmail(email);
  if (!ADDRESS.test(me)) return false;
  return (list ?? '')
    .split(',')
    .map(normaliseEmail)
    .some((e) => ADDRESS.test(e) && e === me);
}

/* ───────────── signed values ───────────── */

const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const p = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(p.padEnd(p.length + ((4 - (p.length % 4)) % 4), '='));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const hmacKey = (secret: string) =>
  crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

/** base64url(JSON).base64url(HMAC-SHA-256): small, tamper-proof, readable by no one but this Worker's checks. */
async function signValue(v: unknown, secret: string): Promise<string> {
  const p = b64url(enc.encode(JSON.stringify(v)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(p));
  return `${p}.${b64url(new Uint8Array(sig))}`;
}

async function openValue(raw: string, secret: string): Promise<unknown> {
  const [p, sig, extra] = raw.split('.');
  if (!p || !sig || extra !== undefined || !/^[A-Za-z0-9_-]+$/.test(p + sig)) return null;
  try {
    // subtle.verify compares in constant time.
    if (!(await crypto.subtle.verify('HMAC', await hmacKey(secret), fromB64url(sig), enc.encode(p)))) return null;
    return JSON.parse(new TextDecoder().decode(fromB64url(p)));
  } catch {
    return null;
  }
}

/* ───────────── the session cookie ───────────── */

export const signSession = (s: Session, secret: string): Promise<string> => signValue(s, secret);

/** The session in a cookie value, or null if it is forged, malformed, from the future or older than 30 days. */
export async function openSession(raw: string, secret: string, now: number): Promise<Session | null> {
  const v = await openValue(raw, secret);
  if (typeof v !== 'object' || v === null) return null;
  const s = v as Record<string, unknown>;
  if (typeof s.sub !== 'string' || !s.sub || typeof s.email !== 'string' || typeof s.name !== 'string') return null;
  if (s.picture !== undefined && typeof s.picture !== 'string') return null;
  if (typeof s.iat !== 'number' || !Number.isFinite(s.iat) || typeof s.ep !== 'number' || !Number.isInteger(s.ep)) return null;
  // A cookie "issued" in the future was not made by this Worker's clock.
  if (s.iat > now + CLOCK_SKEW_MS || now - s.iat > SESSION_DAYS * DAY_MS) return null;
  return v as Session;
}

/** Only the desk's API ever needs the session, so the browser sends it nowhere else; never to another site. */
export const sessionCookie = (value: string) =>
  `${SESSION_COOKIE}=${value}; Path=/api/desk/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_MAX_AGE_S}`;

/** Readable by the site's pages: it only says "show the desk shortcuts here", it proves nothing. */
export const hintCookie = () => `${HINT_COOKIE}=1; Path=/; Secure; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_S}`;

/** Both cookies, expired: sign-out, revoke, and any request that arrives with a dead session. */
export const clearCookies = (): string[] => [
  `${SESSION_COOKIE}=; Path=/api/desk/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
  `${HINT_COOKIE}=; Path=/; Secure; SameSite=Lax; Max-Age=0`,
];

export function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const c = part.trim();
    if (c.startsWith(`${name}=`)) return c.slice(name.length + 1) || undefined;
  }
  return undefined;
}

/** The person as the page sees them (no Google subject id). */
export const meOf = (p: Person): Me => (p.picture ? { email: p.email, name: p.name, picture: p.picture } : { email: p.email, name: p.name });

/** What goes into the cookie from Google's answer: bounded, so the cookie stays small whatever Google says. */
export function cleanPerson(p: Person): Person {
  const picture = typeof p.picture === 'string' && p.picture.startsWith('https://') && p.picture.length <= 1000 ? p.picture : undefined;
  const person: Person = { sub: String(p.sub).slice(0, 255), email: String(p.email).trim().slice(0, 320), name: String(p.name ?? '').slice(0, LIMITS.title) };
  if (picture) person.picture = picture;
  return person;
}

/* ───────────── requests ───────────── */

/** The browser must say the request comes from this site: every fetch() that is not a GET carries Origin. */
export function fromThisSite(request: Request): boolean {
  return request.headers.get('origin') === new URL(request.url).origin;
}

const sha256 = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));

/**
 * Whether the request carries `Authorization: Bearer <token>`. Both sides are hashed first, so the comparison is
 * constant-time and does not even reveal the token's length.
 */
export async function bearerMatches(request: Request, token: string): Promise<boolean> {
  const m = /^Bearer\s+(\S+)\s*$/.exec(request.headers.get('authorization') ?? '');
  if (!m) return false;
  const [a, b] = await Promise.all([sha256(m[1]), sha256(token)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ───────────── Google ───────────── */

/**
 * Check a Google Identity Services ID token with Google's tokeninfo endpoint and return the person, or null.
 * Google checks the signature; we check that the token is for this site's client, from Google, unexpired and
 * for a verified address.
 */
export async function verifyGoogle(credential: string, clientId: string, now: number): Promise<Person | null> {
  const aud = clientId.trim();
  if (!aud || !credential || credential.length > 4096) return null;
  let p: Record<string, unknown>;
  try {
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!r.ok) return null;
    p = (await r.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (p.aud !== aud) return null;
  if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') return null;
  if (!(Number(p.exp) * 1000 > now)) return null;
  if (p.email_verified !== true && p.email_verified !== 'true') return null;
  if (typeof p.sub !== 'string' || !p.sub || typeof p.email !== 'string' || !p.email) return null;
  const name = typeof p.name === 'string' && p.name ? p.name : typeof p.given_name === 'string' ? p.given_name : '';
  return cleanPerson({ sub: p.sub, email: p.email, name, picture: typeof p.picture === 'string' ? p.picture : undefined });
}
