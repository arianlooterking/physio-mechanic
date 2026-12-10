#!/usr/bin/env node
/**
 * Claude's side of the private desk: read Dr. Pourzebarjad's open requests and answer them.
 *
 *   AGENT_TOKEN=… node scripts/desk-inbox.mjs                      open requests, oldest first, with their notes
 *   AGENT_TOKEN=… node scripts/desk-inbox.mjs --all                every request
 *   AGENT_TOKEN=… node scripts/desk-inbox.mjs --answer <id> --status working --text "…"
 *   AGENT_TOKEN=… node scripts/desk-inbox.mjs --answer <id> --text-file reply.md --status done
 *   AGENT_TOKEN=… node scripts/desk-inbox.mjs --json               the raw answer, for another program
 *
 * DESK_URL defaults to the live site. AGENT_TOKEN is the Worker secret of the same name, from the environment or
 * from hub/.agent-token (gitignored); it never goes in the repository or in a command that is logged. In the cloud
 * environment the token is a network secret instead: the proxy adds the Authorization header for this host, so the
 * script sends none of its own. Statuses: seen, working, question (she must answer), done.
 * Write answers in the language she wrote in (each request has `lang`), plainly, and link what you made.
 */
import { existsSync, readFileSync } from 'node:fs';

const BASE = (process.env.DESK_URL ?? 'https://pourzebarjad.don-aasd.workers.dev').replace(/\/+$/, '');
// The token comes from the environment, or from hub/.agent-token (gitignored) on the computer that deploys.
const TOKEN_FILE = new URL('../.agent-token', import.meta.url);
const TOKEN = (process.env.AGENT_TOKEN ?? (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8') : '')).trim();
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

if (TOKEN && TOKEN.length < 32) {
  console.error('AGENT_TOKEN is too short: it must be the Worker secret (at least 32 characters).');
  process.exit(2);
}
const NO_TOKEN =
  'No desk token reached the site. Set AGENT_TOKEN, write it to hub/.agent-token, or (in the cloud) save it as a ' +
  'network secret for this host: Bearer, header Authorization.';

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      accept: 'application/json',
      ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok) {
    console.error(`${method} ${path}: ${res.status} ${data.error ?? ''}`);
    if (res.status === 403) console.error(NO_TOKEN);
    process.exit(1);
  }
  return data;
}

const when = (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

function show(r) {
  const lines = [`── ${r.id}  [${r.status}]  ${r.lang}  sent ${when(r.created)}  last ${when(r.updated)}`];
  if (r.about) lines.push(`   about: ${r.about.title} (${BASE}${r.about.path})`);
  if (r.noteId) lines.push(r.note ? `   note «${r.note.title || 'untitled'}» (${r.noteId}):\n${indent(r.note.body, '   │ ')}` : `   note ${r.noteId} (deleted)`);
  for (const m of r.messages) lines.push(`   ${m.by === 'her' ? 'HER' : 'YOU'} ${when(m.at)}\n${indent(m.text, '     ')}`);
  return lines.join('\n');
}
const indent = (text, pad) => text.split('\n').map((l) => pad + l).join('\n');

const id = value('answer');
if (id) {
  const text = value('text') ?? (value('text-file') ? readFileSync(value('text-file'), 'utf8') : undefined);
  const status = value('status');
  if (!text && !status) {
    console.error('Give --text, --text-file or --status.');
    process.exit(2);
  }
  const r = await call('POST', `/api/agent/requests/${encodeURIComponent(id)}`, { ...(text ? { text: text.trim() } : {}), ...(status ? { status } : {}) });
  console.log(flag('json') ? JSON.stringify(r, null, 2) : show(r));
} else {
  const data = await call('GET', flag('all') ? '/api/agent/requests' : '/api/agent/inbox');
  if (flag('json')) console.log(JSON.stringify(data, null, 2));
  else if (!data.requests.length) console.log('Nothing open on the desk.');
  else console.log(data.requests.map(show).join('\n\n'));
}
