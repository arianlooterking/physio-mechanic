/**
 * The desk page's line to the Worker (hub/worker/api.ts). Every call answers in one shape, success or not,
 * so the page never meets an exception: `offline` when the network failed, `unavailable` when the answer
 * was not the API's own JSON.
 */
import type { DeskRequest, DeskState, ErrorCode, Me, Note, SavedProgram } from './types';

export type Failure = { ok: false; error: ErrorCode | 'offline'; status: number; note?: Note };
export type Result<T> = { ok: true; data: T } | Failure;

async function call<T>(method: string, path: string, body?: unknown): Promise<Result<T>> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: body === undefined ? { accept: 'application/json' } : { accept: 'application/json', 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: 'offline', status: 0 };
  }
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    return { ok: false, error: 'unavailable', status: res.status };
  }
  if (res.ok) return { ok: true, data: data as T };
  const e = data as { error?: ErrorCode; note?: Note };
  return { ok: false, error: e?.error ?? 'unavailable', status: res.status, ...(e?.note ? { note: e.note } : {}) };
}

const enc = encodeURIComponent;

export const api = {
  signIn: (credential: string) => call<Me>('POST', '/api/desk/session', { credential }),
  session: () => call<Me>('GET', '/api/desk/session'),
  signOut: () => call<{ ok: true }>('DELETE', '/api/desk/session'),
  signOutEverywhere: () => call<{ ok: true }>('POST', '/api/desk/session/revoke'),
  state: () => call<DeskState>('GET', '/api/desk/state'),

  ask: (body: { text: string; lang: string; about?: { path: string; title: string }; noteId?: string }) =>
    call<DeskRequest>('POST', '/api/desk/requests', body),
  reply: (id: string, text: string) => call<DeskRequest>('POST', `/api/desk/requests/${enc(id)}/messages`, { text }),
  read: (id: string) => call<DeskRequest>('POST', `/api/desk/requests/${enc(id)}/read`),
  withdraw: (id: string) => call<DeskRequest>('POST', `/api/desk/requests/${enc(id)}/withdraw`),

  note: (id: string) => call<Note>('GET', `/api/desk/notes/${enc(id)}`),
  newNote: (body: { title: string; body: string; pinned?: boolean }) => call<Note>('POST', '/api/desk/notes', body),
  saveNote: (id: string, body: { title: string; body: string; pinned: boolean; base: number }) =>
    call<Note>('PUT', `/api/desk/notes/${enc(id)}`, body),
  deleteNote: (id: string) => call<{ ok: true }>('DELETE', `/api/desk/notes/${enc(id)}`),

  saveProgram: (body: { title: string; code: string; count: number; lang: string }) =>
    call<SavedProgram>('POST', '/api/desk/programs', body),
  deleteProgram: (id: string) => call<{ ok: true }>('DELETE', `/api/desk/programs/${enc(id)}`),
};

/** True when this browser has signed in to the desk before (a hint for showing shortcuts, not proof of anything). */
export function deskHint(): boolean {
  return document.cookie.split(';').some((c) => c.trim() === 'desk=1');
}
