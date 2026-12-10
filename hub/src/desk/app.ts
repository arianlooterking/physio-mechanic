/**
 * The private desk, in the browser: sign-in with Google, the day line, the composer, and three drawers
 * (requests, notes, programs). Everything is drawn from one DeskState and redrawn after each change.
 * Nothing she types is lost to a bad connection: the composer, replies and note edits are kept in
 * localStorage until the server has them.
 */
import { fill, num, sep } from '../i18n';
import type { Lang } from '../i18n/langs';
import type { desk as deskDict } from '../i18n/dict/desk';
import { api, type Failure } from './client';
import { GOOGLE_CLIENT_ID } from './config';
import {
  aboutPath,
  countWaiting,
  dayLine,
  firstOf,
  groupRequests,
  hasUnread,
  linkify,
  matchNotes,
  relTime,
  summaryParts,
  titleOf,
} from './format';
import { LIMITS, isOpen, type DeskRequest, type DeskState, type Note, type NoteSummary, type SavedProgram } from './types';

type W = (typeof deskDict)['en'];
type Tab = 'requests' | 'notes' | 'programs';
type About = { path: string; title: string };

type GoogleId = {
  initialize(o: Record<string, unknown>): void;
  renderButton(el: HTMLElement, o: Record<string, unknown>): void;
  disableAutoSelect(): void;
};
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

const DRAFT = 'desk-draft';
const noteKey = (id: string) => `desk-note-${id}`;
const replyKey = (id: string) => `desk-reply-${id}`;
const POLL_MS = 60_000;

const store = {
  get<T>(key: string): T | null {
    try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
  },
  set(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } },
  drop(key: string) { try { localStorage.removeItem(key); } catch { /* private mode */ } },
};

/** Text in another script inside a sentence keeps its own direction (Persian titles on the English desk and back). */
const iso = (s: string) => `\u2068${s}\u2069`;

function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | undefined> = {}, ...kids: (Node | string | null | false)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) k === 'class' ? (el.className = v) : el.setAttribute(k, v);
  for (const kid of kids) if (kid !== null && kid !== false) el.append(kid);
  return el;
}

/** Text with its web addresses as links; never HTML. */
function richText(text: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  for (const part of linkify(text)) {
    frag.append(part.url ? h('a', { href: part.url, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' }, part.text) : part.text);
  }
  return frag;
}

/** A button that asks once more before it acts: the first click changes its words for a few seconds. */
function confirmButton(btn: HTMLButtonElement, label: string, sure: string, act: () => void) {
  let armed = 0;
  btn.textContent = label;
  btn.addEventListener('click', () => {
    if (!armed) {
      btn.textContent = sure;
      btn.classList.add('armed');
      armed = window.setTimeout(() => { armed = 0; btn.textContent = label; btn.classList.remove('armed'); }, 3500);
      return;
    }
    clearTimeout(armed);
    armed = 0;
    btn.textContent = label;
    btn.classList.remove('armed');
    act();
  });
}

export function startDesk(root: HTMLElement) {
  const lang = root.dataset.lang as Lang;
  const w = JSON.parse(root.dataset.words ?? '{}') as W;
  const handoutBase = JSON.parse(root.dataset.handout ?? '{}') as Record<Lang, string>;
  const builder = root.dataset.builder ?? `/${lang}/exercises/`;
  const langNames = JSON.parse(root.dataset.langNames ?? '{}') as Record<Lang, string>;
  const n = (x: number) => num(lang, x);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

  const errorText = (e: Failure['error']): string =>
    ({
      'not-allowed': w.errors.notAllowed,
      'google-refused': w.errors.googleRefused,
      'not-configured': w.errors.notConfigured,
      offline: w.errors.offline,
      unavailable: w.errors.unavailable,
      'signed-out': w.errors.signedOut,
    } as Partial<Record<Failure['error'], string>>)[e] ?? w.errors.generic;

  /* ------------------------------------------------------------------ the parts of the page */
  const opening = $('[data-opening]');
  const out = $('[data-out]');
  const outMsg = $('[data-out-msg]');
  const gsi = $('[data-gsi]');
  const inside = $('[data-in]');
  const work = $('[data-work]');

  let state: DeskState | null = null;
  let tab: Tab = 'requests';
  let currentReq: string | null = null;
  let pollTimer = 0;

  /* ================================================================== signed out */
  let googleLoaded = false;
  function showOut(message?: string, withButton = true) {
    clearInterval(pollTimer);
    opening.hidden = true;
    inside.hidden = true;
    work.hidden = true;
    out.hidden = false;
    outMsg.textContent = message ?? '';
    gsi.hidden = !withButton;
    if (withButton) loadGoogle();
  }

  function loadGoogle() {
    if (googleLoaded) return;
    googleLoaded = true;
    const failTimer = window.setTimeout(() => { if (!window.google) outMsg.textContent = w.errors.noGoogle; }, 9000);
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onerror = () => { clearTimeout(failTimer); outMsg.textContent = w.errors.noGoogle; };
    s.onload = () => {
      clearTimeout(failTimer);
      const id = window.google?.accounts.id;
      if (!id) { outMsg.textContent = w.errors.noGoogle; return; }
      id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onCredential, ux_mode: 'popup', auto_select: false, itp_support: true, context: 'signin' });
      id.renderButton(gsi, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', logo_alignment: 'left', locale: lang, width: 280 });
    };
    document.head.append(s);
  }

  async function onCredential(resp: { credential?: string }) {
    if (!resp.credential) { outMsg.textContent = w.errors.googleRefused; return; }
    outMsg.textContent = w.out.opening;
    const r = await api.signIn(resp.credential);
    if (!r.ok) { outMsg.textContent = errorText(r.error); return; }
    await load();
  }

  /* ================================================================== loading the desk */
  async function load() {
    const r = await api.state();
    if (r.ok) { state = r.data; showIn(); return; }
    if (r.error === 'signed-out') showOut();
    else if (r.error === 'not-allowed') showOut(w.errors.notAllowed);
    else if (r.error === 'not-configured') showOut(w.errors.notConfigured, false);
    else {
      // offline or a hiccup: say so where the desk would be, and offer to try again
      opening.hidden = false;
      opening.replaceChildren(errorText(r.error), ' ', retryButton());
    }
  }

  function retryButton() {
    const b = h('button', { type: 'button', class: 'retry' }, w.errors.retry);
    b.addEventListener('click', () => { opening.textContent = w.out.opening; void load(); });
    return b;
  }

  async function refresh() {
    if (document.visibilityState !== 'visible' || !state) return;
    const r = await api.state();
    if (r.ok) {
      state = r.data;
      drawAll(false);
    } else if (r.error === 'signed-out' || r.error === 'not-allowed') {
      state = null;
      showOut(errorText(r.error));
    }
  }

  function showIn() {
    opening.hidden = true;
    out.hidden = true;
    inside.hidden = false;
    work.hidden = false;
    drawAll(true);
    applyHash();
    clearInterval(pollTimer);
    pollTimer = window.setInterval(() => void refresh(), POLL_MS);
  }

  function drawAll(first: boolean) {
    drawDay();
    drawCounts();
    drawRequests();
    drawNotesList();
    drawPrograms();
    if (currentReq) drawThread();
    if (first) drawCompose();
  }

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void refresh(); });

  /* ================================================================== the day line */
  const who = $('[data-who]');
  const day = $('[data-day]');
  const summary = $('[data-summary]');

  function drawDay() {
    if (!state) return;
    who.textContent = fill(lang, w.day.signedInAs, { email: state.me.email });
    day.textContent = dayLine(lang, Date.now());
    const parts = summaryParts(lang, countWaiting(state.requests), w.summary);
    summary.replaceChildren(
      ...parts.flatMap((p, i) => {
        const piece: (Node | string)[] = i ? [sep(lang)] : [];
        if (p.kind === 'clear') piece.push(p.text);
        else {
          const target = firstOf(state!.requests, p.kind);
          const b = h('button', { type: 'button', class: `part ${p.kind}` }, p.text);
          b.addEventListener('click', () => { if (target) { setTab('requests'); openRequest(target.id, true); } });
          piece.push(b);
        }
        return piece;
      }),
    );
  }

  $('[data-signout]').addEventListener('click', async () => {
    await api.signOut();
    window.google?.accounts.id.disableAutoSelect();
    location.reload();
  });
  confirmButton($<HTMLButtonElement>('[data-signout-all]'), w.day.signOutAll, w.day.signOutAllSure, async () => {
    await api.signOutEverywhere();
    location.reload();
  });

  /* ================================================================== the composer */
  const form = $<HTMLFormElement>('[data-compose]');
  const text = $<HTMLTextAreaElement>('[data-compose-text]');
  const chips = $('[data-compose-chips]');
  const composeMsg = $('[data-compose-msg]');
  const sendBtn = $<HTMLButtonElement>('[data-compose-send]');
  type Draft = { text: string; about?: About; noteId?: string; noteTitle?: string };
  let draft: Draft = store.get<Draft>(DRAFT) ?? { text: '' };

  // A page that sent her here with ?about= puts itself on the composer; the address is then cleaned.
  {
    const q = new URLSearchParams(location.search);
    const path = aboutPath(q.get('about') ?? '');
    if (path) draft = { ...draft, about: { path, title: (q.get('t') ?? '').trim().slice(0, LIMITS.title) || path } };
    if (q.has('about') || q.has('t')) history.replaceState(null, '', location.pathname + location.hash);
  }

  function saveDraft() { store.set(DRAFT, draft); }

  function drawCompose() {
    if (document.activeElement !== text) text.value = draft.text;
    text.placeholder = draft.noteId ? w.notes.askPlaceholder : w.compose.placeholder;
    const chipEl = (label: string, onRemove: () => void, href?: string) => {
      const rm = h('button', { type: 'button', class: 'chip-x', 'aria-label': `${w.compose.remove}: ${label}` }, '×');
      rm.addEventListener('click', () => { onRemove(); saveDraft(); drawCompose(); text.focus(); });
      return h('span', { class: 'chip' }, href ? h('a', { href }, label) : h('span', {}, label), rm);
    };
    chips.replaceChildren(
      ...(draft.about ? [chipEl(fill(lang, w.compose.aboutPage, { title: iso(draft.about.title) }), () => { draft.about = undefined; }, draft.about.path)] : []),
      ...(draft.noteId ? [chipEl(fill(lang, w.compose.aboutNote, { title: iso(draft.noteTitle || w.notes.untitled) }), () => { draft.noteId = undefined; draft.noteTitle = undefined; })] : []),
    );
    chips.hidden = !draft.about && !draft.noteId;
  }

  text.addEventListener('input', () => {
    draft.text = text.value;
    saveDraft();
    composeMsg.textContent = text.value.length > LIMITS.text ? fill(lang, w.compose.tooLong, { n: LIMITS.text }) : '';
  });
  text.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = text.value.trim();
    if (!body || sendBtn.disabled) return;
    if (body.length > LIMITS.text) { composeMsg.textContent = fill(lang, w.compose.tooLong, { n: LIMITS.text }); return; }
    sendBtn.disabled = true;
    composeMsg.textContent = w.compose.sending;
    const r = await api.ask({ text: body, lang, ...(draft.about ? { about: draft.about } : {}), ...(draft.noteId ? { noteId: draft.noteId } : {}) });
    sendBtn.disabled = false;
    if (!r.ok) {
      composeMsg.textContent = `${w.compose.kept} ${errorText(r.error)}`;
      if (r.error === 'signed-out') showOut(w.errors.signedOut);
      return;
    }
    draft = { text: '' };
    store.drop(DRAFT);
    text.value = '';
    drawCompose();
    composeMsg.textContent = w.compose.sent;
    state!.requests = [r.data, ...state!.requests.filter((x) => x.id !== r.data.id)];
    setTab('requests');
    currentReq = r.data.id;
    drawAll(false);
    drawThread();
  });

  /* ================================================================== tabs */
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const panes = [...root.querySelectorAll<HTMLElement>('[data-pane]')];

  function setTab(next: Tab, focus = false) {
    tab = next;
    for (const t of tabs) {
      const on = t.dataset.tab === next;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    }
    for (const p of panes) p.hidden = p.dataset.pane !== next;
    writeHash();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setTab(t.dataset.tab as Tab));
    t.addEventListener('keydown', (e) => {
      const rtl = document.documentElement.dir === 'rtl';
      const step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : step ? (i + step + tabs.length) % tabs.length : -1;
      if (to < 0) return;
      e.preventDefault();
      setTab(tabs[to].dataset.tab as Tab, true);
    });
  });

  function drawCounts() {
    if (!state) return;
    const open = state.requests.filter((r) => isOpen(r.status)).length;
    const unread = state.requests.filter(hasUnread).length;
    const set = (k: Tab, v: number, alert = false) => {
      const el = $(`[data-count="${k}"]`);
      el.textContent = v ? n(v) : '';
      el.classList.toggle('alert', alert);
    };
    set('requests', unread || open, unread > 0);
    set('notes', state.notes.length);
    set('programs', state.programs.length);
  }

  /* ------------------------------------------------------------------ the address remembers where she is */
  let currentNoteId: string | null = null;
  function writeHash() {
    const hash = tab === 'requests' ? (currentReq ? `#r=${currentReq}` : '') : tab === 'notes' ? (currentNoteId ? `#n=${currentNoteId}` : '#notes') : '#programs';
    history.replaceState(null, '', location.pathname + location.search + hash);
  }
  function applyHash() {
    const m = /^#(r|n)=([A-Za-z0-9]+)$/.exec(location.hash);
    if (m?.[1] === 'r' && state?.requests.some((r) => r.id === m[2])) { setTab('requests'); openRequest(m[2], false); }
    else if (m?.[1] === 'n' && state?.notes.some((x) => x.id === m[2])) { setTab('notes'); void openNote(m[2], false); }
    else if (location.hash === '#notes') setTab('notes');
    else if (location.hash === '#programs') setTab('programs');
    else setTab('requests');
  }

  /* ================================================================== requests */
  const reqSplit = $('[data-req-split]');
  const reqOpen = $('[data-req-open]');
  const reqClosed = $('[data-req-closed]');
  const reqView = $('[data-req-view]');
  const reqPick = $('[data-req-pick]');

  function statusChip(r: DeskRequest) {
    return h('span', { class: `status s-${r.status}` }, w.status[r.status]);
  }

  function requestRow(r: DeskRequest) {
    const unread = hasUnread(r);
    const b = h(
      'button',
      { type: 'button', class: `row${unread ? ' unread' : ''}`, 'aria-current': r.id === currentReq ? 'true' : undefined },
      h('span', { class: 'row-title' }, unread ? h('span', { class: 'dot', title: w.requests.unread }, h('span', { class: 'visually-hidden' }, w.requests.unread)) : null, h('span', { dir: 'auto' }, titleOf(r))),
      h('span', { class: 'row-meta' }, statusChip(r), h('span', { class: 'when num' }, relTime(lang, r.updated, Date.now(), w.time.justNow))),
    );
    b.addEventListener('click', () => openRequest(r.id, true));
    return h('li', {}, b);
  }

  function drawRequests() {
    if (!state) return;
    const { open, closed } = groupRequests(state.requests);
    reqOpen.replaceChildren(...open.map(requestRow));
    reqClosed.replaceChildren(...closed.map(requestRow));
    $('[data-req-open-h]').hidden = !open.length || !closed.length;
    $('[data-req-closed-h]').hidden = !closed.length;
    $('[data-req-empty]').hidden = state.requests.length > 0;
  }

  function openRequest(id: string, focus: boolean) {
    currentReq = id;
    writeHash();
    drawRequests();
    drawThread();
    const r = state?.requests.find((x) => x.id === id);
    if (r && hasUnread(r)) {
      void api.read(id).then((res) => {
        if (!res.ok || !state) return;
        state.requests = state.requests.map((x) => (x.id === id ? res.data : x));
        drawDay();
        drawCounts();
        drawRequests();
      });
    }
    if (focus) {
      const head = reqView.querySelector<HTMLElement>('[data-thread-title]');
      head?.focus({ preventScroll: true });
      if (matchMedia('(max-width: 899px)').matches) reqSplit.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  $('[data-req-back]').addEventListener('click', () => {
    const id = currentReq;
    currentReq = null;
    writeHash();
    drawRequests();
    drawThread();
    if (id) reqOpen.parentElement?.querySelector<HTMLButtonElement>('.row')?.focus();
  });

  const threadTitle = $('[data-thread-title]');
  const threadStatus = $('[data-thread-status]');
  const threadLinks = $('[data-thread-links]');
  const thread = $('[data-thread]');
  const replyForm = $<HTMLFormElement>('[data-reply]');
  const replyText = $<HTMLTextAreaElement>('[data-reply-text]');
  const replyMsg = $('[data-reply-msg]');
  const replyBtn = $<HTMLButtonElement>('[data-reply-send]');
  const withdrawBtn = $<HTMLButtonElement>('[data-withdraw]');
  let threadShown: string | null = null;

  function drawThread() {
    const r = currentReq ? state?.requests.find((x) => x.id === currentReq) : undefined;
    reqSplit.classList.toggle('has-detail', !!r);
    reqView.hidden = !r;
    reqPick.hidden = !!r || !state?.requests.length;
    if (!r) { threadShown = null; return; }
    threadTitle.textContent = titleOf(r, 200);
    threadStatus.replaceChildren(statusChip(r));
    const links: Node[] = [];
    if (r.about) links.push(h('a', { class: 'link', href: r.about.path }, `${w.requests.openPage}: ${iso(r.about.title)}`));
    if (r.noteId) {
      const note = state!.notes.find((x) => x.id === r.noteId);
      if (note) {
        const a = h('a', { class: 'link', href: `#n=${note.id}` }, `${w.requests.openNote}: ${iso(note.title || w.notes.untitled)}`);
        a.addEventListener('click', (e) => { e.preventDefault(); setTab('notes'); void openNote(note.id, true); });
        links.push(a);
      } else links.push(h('span', { class: 'muted' }, w.requests.noteDeleted));
    }
    threadLinks.replaceChildren(...links);
    threadLinks.hidden = !links.length;
    const now = Date.now();
    thread.replaceChildren(
      ...r.messages.map((m, i) =>
        h(
          'li',
          { class: `msg by-${m.by}${m.by === 'ai' && m.at > r.readAt ? ' fresh' : ''}` },
          h('p', { class: 'msg-head' }, h('span', { class: 'who' }, m.by === 'ai' ? h('bdi', {}, w.requests.claude) : w.requests.you), h('span', { class: 'when num' }, relTime(lang, m.at, now, w.time.justNow))),
          h('div', { class: `msg-body${i === 0 ? ' first' : ''}`, dir: 'auto' }, richText(m.text)),
        ),
      ),
    );
    replyForm.hidden = r.status === 'withdrawn';
    withdrawBtn.hidden = !isOpen(r.status);
    if (threadShown !== r.id) {
      threadShown = r.id;
      replyText.value = store.get<string>(replyKey(r.id)) ?? '';
      replyMsg.textContent = '';
    }
  }

  replyText.addEventListener('input', () => { if (currentReq) store.set(replyKey(currentReq), replyText.value); });
  replyText.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); replyForm.requestSubmit(); } });
  replyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = currentReq;
    const body = replyText.value.trim();
    if (!id || !body || replyBtn.disabled) return;
    if (body.length > LIMITS.text) { replyMsg.textContent = fill(lang, w.compose.tooLong, { n: LIMITS.text }); return; }
    replyBtn.disabled = true;
    replyMsg.textContent = w.compose.sending;
    const r = await api.reply(id, body);
    replyBtn.disabled = false;
    if (!r.ok) {
      replyMsg.textContent = `${w.compose.kept} ${errorText(r.error)}`;
      if (r.error === 'signed-out') showOut(w.errors.signedOut);
      return;
    }
    store.drop(replyKey(id));
    replyText.value = '';
    replyMsg.textContent = '';
    state!.requests = state!.requests.map((x) => (x.id === id ? r.data : x));
    drawAll(false);
  });

  confirmButton(withdrawBtn, w.requests.withdraw, w.requests.withdrawSure, async () => {
    const id = currentReq;
    if (!id) return;
    const r = await api.withdraw(id);
    if (!r.ok) { replyMsg.textContent = errorText(r.error); return; }
    state!.requests = state!.requests.map((x) => (x.id === id ? r.data : x));
    drawAll(false);
  });

  /* ================================================================== notes */
  const noteSplit = $('[data-note-split]');
  const noteList = $('[data-note-list]');
  const noteQ = $<HTMLInputElement>('[data-note-q]');
  const noteView = $('[data-note-view]');
  const notePick = $('[data-note-pick]');
  const noteTitle = $<HTMLInputElement>('[data-note-title]');
  const noteBody = $<HTMLTextAreaElement>('[data-note-body]');
  const noteState = $('[data-note-state]');
  const pinBtn = $<HTMLButtonElement>('[data-note-pin]');
  const conflictBox = $('[data-conflict]');

  type Editing = { note: Note; dirty: boolean; saving: boolean; timer: number; retry: number; theirs?: Note };
  let editing: Editing | null = null;

  function summaryOf(note: Note): NoteSummary {
    const { body, ...rest } = note;
    return { ...rest, excerpt: body.replace(/\s+/g, ' ').trim().slice(0, LIMITS.excerpt) };
  }
  function putSummary(note: Note) {
    if (!state) return;
    const s = summaryOf(note);
    state.notes = [s, ...state.notes.filter((x) => x.id !== note.id)].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated);
  }

  function drawNotesList() {
    if (!state) return;
    const shown = matchNotes(state.notes, noteQ.value);
    const now = Date.now();
    noteList.replaceChildren(
      ...shown.map((s) => {
        const b = h(
          'button',
          { type: 'button', class: 'row', 'aria-current': s.id === currentNoteId ? 'true' : undefined },
          h('span', { class: 'row-title' }, s.pinned ? h('span', { class: 'pin', 'aria-label': w.notes.pin }, '◆') : null, h('span', { dir: 'auto' }, s.title || w.notes.untitled)),
          s.excerpt ? h('span', { class: 'row-excerpt', dir: 'auto' }, s.excerpt) : null,
          h('span', { class: 'row-meta' }, h('span', { class: 'when num' }, relTime(lang, s.updated, now, w.time.justNow))),
        );
        b.addEventListener('click', () => void openNote(s.id, true));
        return h('li', {}, b);
      }),
    );
    $('[data-note-empty]').hidden = state.notes.length > 0;
    $('[data-note-none]').hidden = !(state.notes.length > 0 && shown.length === 0);
  }
  noteQ.addEventListener('input', drawNotesList);

  function showEditor(note: Note | null) {
    noteSplit.classList.toggle('has-detail', !!note);
    noteView.hidden = !note;
    notePick.hidden = !!note;
    conflictBox.hidden = true;
    if (!note) return;
    noteTitle.value = note.title;
    noteBody.value = note.body;
    pinBtn.textContent = note.pinned ? w.notes.unpin : w.notes.pin;
    pinBtn.setAttribute('aria-pressed', String(note.pinned));
    grow();
  }

  function setNoteState(s: 'saved' | 'saving' | 'unsaved' | '') {
    noteState.textContent = s ? w.notes[s] : '';
    noteState.dataset.state = s;
  }

  async function leaveNote() {
    if (!editing) return;
    const e = editing;
    if (e.dirty) await saveNow();
    // a note opened with "New note" and left empty is not worth keeping
    if (!e.note.title.trim() && !e.note.body.trim() && !e.dirty) {
      const r = await api.deleteNote(e.note.id);
      if (r.ok && state) state.notes = state.notes.filter((x) => x.id !== e.note.id);
    }
    clearTimeout(e.timer);
    clearTimeout(e.retry);
    editing = null;
  }

  async function openNote(id: string, focus: boolean) {
    if (editing?.note.id === id) return;
    await leaveNote();
    currentNoteId = id;
    writeHash();
    drawNotesList();
    setNoteState('');
    const r = await api.note(id);
    if (!r.ok) {
      noteState.textContent = errorText(r.error);
      if (r.error === 'not-found' && state) { state.notes = state.notes.filter((x) => x.id !== id); currentNoteId = null; drawNotesList(); showEditor(null); }
      return;
    }
    let note = r.data;
    editing = { note, dirty: false, saving: false, timer: 0, retry: 0 };
    // edits that never reached the server come back, if the note has not changed since
    const kept = store.get<{ base: number; title: string; body: string }>(noteKey(id));
    if (kept && kept.base === note.updated && (kept.title !== note.title || kept.body !== note.body)) {
      note = { ...note, title: kept.title, body: kept.body };
      editing = { ...editing, note, dirty: true };
      setNoteState('unsaved');
      scheduleSave();
    } else store.drop(noteKey(id));
    showEditor(note);
    if (focus) (note.title ? noteBody : noteTitle).focus({ preventScroll: !matchMedia('(max-width: 899px)').matches });
  }

  function grow() {
    noteBody.style.height = 'auto';
    noteBody.style.height = `${Math.max(noteBody.scrollHeight, 320)}px`;
  }

  function onEdit() {
    if (!editing) return;
    editing.note = { ...editing.note, title: noteTitle.value.slice(0, LIMITS.title), body: noteBody.value };
    editing.dirty = true;
    store.set(noteKey(editing.note.id), { base: editing.note.updated, title: editing.note.title, body: editing.note.body });
    setNoteState('unsaved');
    scheduleSave();
  }
  function scheduleSave(delay = 900) {
    if (!editing) return;
    clearTimeout(editing.timer);
    editing.timer = window.setTimeout(() => void saveNow(), delay);
  }

  async function saveNow(): Promise<void> {
    const e = editing;
    if (!e || !e.dirty || e.saving || e.theirs) return;
    e.saving = true;
    e.dirty = false;
    setNoteState('saving');
    const sent = e.note;
    const r = await api.saveNote(sent.id, { title: sent.title, body: sent.body, pinned: sent.pinned, base: sent.updated });
    e.saving = false;
    if (editing !== e) return;
    if (r.ok) {
      // keep whatever she typed while the save was on its way
      e.note = { ...r.data, title: e.dirty ? e.note.title : r.data.title, body: e.dirty ? e.note.body : r.data.body };
      putSummary(r.data);
      drawNotesList();
      drawCounts();
      if (e.dirty) scheduleSave(300);
      else { store.drop(noteKey(sent.id)); setNoteState('saved'); }
      return;
    }
    e.dirty = true;
    if (r.error === 'conflict' && r.note) {
      e.theirs = r.note;
      conflictBox.hidden = false;
      setNoteState('unsaved');
      return;
    }
    setNoteState('unsaved');
    if (r.error === 'signed-out') { showOut(w.errors.signedOut); return; }
    noteState.textContent = `${w.notes.unsaved} · ${errorText(r.error)}`;
    clearTimeout(e.retry);
    e.retry = window.setTimeout(() => void saveNow(), 15_000);
  }

  noteTitle.addEventListener('input', onEdit);
  noteBody.addEventListener('input', () => { grow(); onEdit(); });
  noteBody.addEventListener('blur', () => { if (editing?.dirty) void saveNow(); });
  window.addEventListener('pagehide', () => { if (editing?.dirty) void saveNow(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && editing?.dirty) void saveNow(); });

  $('[data-use-theirs]').addEventListener('click', () => {
    if (!editing?.theirs) return;
    const theirs = editing.theirs;
    store.drop(noteKey(theirs.id));
    editing = { note: theirs, dirty: false, saving: false, timer: 0, retry: 0 };
    putSummary(theirs);
    drawNotesList();
    showEditor(theirs);
    setNoteState('saved');
  });
  $('[data-keep-mine]').addEventListener('click', () => {
    if (!editing?.theirs) return;
    editing.note = { ...editing.note, updated: editing.theirs.updated };
    editing.theirs = undefined;
    editing.dirty = true;
    conflictBox.hidden = true;
    void saveNow();
  });

  pinBtn.addEventListener('click', () => {
    if (!editing) return;
    editing.note = { ...editing.note, pinned: !editing.note.pinned };
    pinBtn.textContent = editing.note.pinned ? w.notes.unpin : w.notes.pin;
    pinBtn.setAttribute('aria-pressed', String(editing.note.pinned));
    editing.dirty = true;
    void saveNow();
  });

  $('[data-note-new]').addEventListener('click', async () => {
    await leaveNote();
    const r = await api.newNote({ title: '', body: '' });
    if (!r.ok) { noteState.textContent = errorText(r.error); if (r.error === 'signed-out') showOut(w.errors.signedOut); return; }
    putSummary(r.data);
    drawCounts();
    currentNoteId = null;
    await openNote(r.data.id, true);
    noteTitle.focus();
  });

  $('[data-note-back]').addEventListener('click', async () => {
    await leaveNote();
    currentNoteId = null;
    writeHash();
    showEditor(null);
    drawNotesList();
    drawCounts();
  });

  confirmButton($<HTMLButtonElement>('[data-note-delete]'), w.notes.delete, w.notes.deleteSure, async () => {
    if (!editing) return;
    const id = editing.note.id;
    clearTimeout(editing.timer);
    clearTimeout(editing.retry);
    const r = await api.deleteNote(id);
    if (!r.ok && r.error !== 'not-found') { noteState.textContent = errorText(r.error); return; }
    store.drop(noteKey(id));
    editing = null;
    currentNoteId = null;
    if (state) state.notes = state.notes.filter((x) => x.id !== id);
    writeHash();
    showEditor(null);
    drawNotesList();
    drawCounts();
  });

  $('[data-note-ask]').addEventListener('click', async () => {
    if (!editing) return;
    if (editing.dirty) await saveNow();
    draft = { ...draft, noteId: editing.note.id, noteTitle: editing.note.title };
    saveDraft();
    drawCompose();
    form.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    text.focus({ preventScroll: true });
  });

  /* ================================================================== programs */
  const progList = $('[data-prog-list]');

  function drawPrograms() {
    if (!state) return;
    const now = Date.now();
    progList.replaceChildren(
      ...state.programs.map((p: SavedProgram) => {
        const del = h('button', { type: 'button', class: 'ghost-btn' });
        confirmButton(del, w.programs.delete, w.programs.deleteSure, async () => {
          const r = await api.deleteProgram(p.id);
          if (!r.ok && r.error !== 'not-found') return;
          state!.programs = state!.programs.filter((x) => x.id !== p.id);
          drawPrograms();
          drawCounts();
        });
        return h(
          'li',
          { class: 'prog' },
          h('div', { class: 'prog-text' },
            h('p', { class: 'prog-title', dir: 'auto' }, p.title || w.programs.untitled),
            h('p', { class: 'prog-meta num' },
              [fill(lang, p.count === 1 ? w.programs.countOne : w.programs.count, { n: p.count }), fill(lang, w.programs.handoutIn, { lang: langNames[p.lang] ?? p.lang }), relTime(lang, p.saved, now, w.time.justNow)].join(sep(lang)),
            ),
          ),
          h('div', { class: 'prog-actions' },
            h('a', { class: 'ghost-btn', href: `${builder}#p=${p.code}` }, w.programs.open),
            h('a', { class: 'ghost-btn', href: `${handoutBase[p.lang] ?? handoutBase[lang]}#p=${p.code}`, target: '_blank', rel: 'noopener' }, w.programs.handout),
            del,
          ),
        );
      }),
    );
    $('[data-prog-empty]').hidden = state.programs.length > 0;
  }

  /* ================================================================== start */
  opening.hidden = false;
  void load();
}
