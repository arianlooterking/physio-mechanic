/**
 * Pure helpers for the desk page: what a request is called, what is waiting, how long ago, which notes match.
 * No DOM here, so tests/desk-format.test.ts can check them.
 */
import { fill, locale } from '../i18n';
import type { Lang } from '../i18n/langs';
import { isOpen, type DeskRequest, type NoteSummary } from './types';

/** Answers by Claude she has not read yet. */
export function unreadCount(r: DeskRequest): number {
  return r.messages.filter((m) => m.by === 'ai' && m.at > r.readAt).length;
}

export const hasUnread = (r: DeskRequest) => unreadCount(r) > 0;

/** A request's name in the list: the first line of what she wrote, cut at a word near `max` characters. */
export function titleOf(r: DeskRequest, max = 90): string {
  const first = (r.messages[0]?.text ?? '').trim().split(/\r?\n/)[0].trim();
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

/** Open requests first, then finished ones; inside each, the most recent activity first. */
export function groupRequests(requests: readonly DeskRequest[]): { open: DeskRequest[]; closed: DeskRequest[] } {
  const byRecent = (a: DeskRequest, b: DeskRequest) => b.updated - a.updated;
  return {
    open: requests.filter((r) => isOpen(r.status)).sort(byRecent),
    closed: requests.filter((r) => !isOpen(r.status)).sort(byRecent),
  };
}

export type Waiting = { unread: number; question: number; working: number; waiting: number };

/**
 * What the day line counts. A request is counted once, under the first that applies: an unread answer,
 * a question for her, work in progress, or waiting to be picked up.
 */
export function countWaiting(requests: readonly DeskRequest[]): Waiting {
  const c: Waiting = { unread: 0, question: 0, working: 0, waiting: 0 };
  for (const r of requests) {
    if (hasUnread(r)) c.unread++;
    else if (r.status === 'question') c.question++;
    else if (r.status === 'working') c.working++;
    else if (r.status === 'sent' || r.status === 'seen') c.waiting++;
  }
  return c;
}

/** The first request each part of the day line should open, in the order the parts are read. */
export function firstOf(requests: readonly DeskRequest[], kind: keyof Waiting): DeskRequest | undefined {
  const pick = (r: DeskRequest) =>
    kind === 'unread' ? hasUnread(r)
    : kind === 'question' ? !hasUnread(r) && r.status === 'question'
    : kind === 'working' ? !hasUnread(r) && r.status === 'working'
    : !hasUnread(r) && (r.status === 'sent' || r.status === 'seen');
  return [...requests].sort((a, b) => b.updated - a.updated).find(pick);
}

export type SummaryWords = Record<
  'unreadOne' | 'unread' | 'questionOne' | 'question' | 'workingOne' | 'working' | 'waitingOne' | 'waiting' | 'clear',
  string
>;

/** The parts of the day line, each with the kind of request it points at; one "clear" line when nothing waits. */
export function summaryParts(lang: Lang, c: Waiting, w: SummaryWords): { kind: keyof Waiting | 'clear'; text: string }[] {
  const kinds: (keyof Waiting)[] = ['unread', 'question', 'working', 'waiting'];
  const parts = kinds
    .filter((k) => c[k] > 0)
    .map((k) => ({ kind: k, text: fill(lang, c[k] === 1 ? w[`${k}One`] : w[k], { n: c[k] }) }));
  return parts.length ? parts : [{ kind: 'clear', text: w.clear }];
}

/** "3 hours ago", "yesterday", or a date for anything older than a week. */
export function relTime(lang: Lang, at: number, now: number, justNow: string): string {
  const s = Math.round((now - at) / 1000);
  if (s < 45) return justNow;
  const rtf = new Intl.RelativeTimeFormat(locale(lang), { numeric: 'auto' });
  const min = Math.round(s / 60);
  if (min < 60) return rtf.format(-min, 'minute');
  const h = Math.round(min / 60);
  if (h < 24) return rtf.format(-h, 'hour');
  const d = Math.round(h / 24);
  if (d < 7) return rtf.format(-d, 'day');
  const sameYear = new Date(at).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) }).format(at);
}

/** The day at the top of the desk, in her calendar: "Thursday 10 December", «پنجشنبه ۱۹ آذر». */
export function dayLine(lang: Lang, now: number): string {
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
}

/** Text cut into plain runs and web addresses, so the page can make the addresses links without any HTML. */
export function linkify(text: string): { text: string; url?: string }[] {
  const out: { text: string; url?: string }[] = [];
  const re = /https?:\/\/[^\s<>"«»]+/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    // A sentence's own full stop, comma or closing bracket is not part of the address.
    const url = m[0].replace(/[.,;:!?)\]}'’”،؛]+$/, '');
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: url, url });
    last = m.index + url.length;
    re.lastIndex = last;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** For search: lower case, Arabic yeh and kaf as Persian, no half-spaces or tatweel. */
export function fold(s: string): string {
  return s.toLocaleLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌ـ]/g, '');
}

export function matchNotes(notes: readonly NoteSummary[], query: string): NoteSummary[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...notes];
  return notes.filter((n) => {
    const hay = fold(`${n.title} ${n.excerpt}`);
    return words.every((w) => hay.includes(w));
  });
}

/** A page's own path for "about this page", or null for the home page, the desk itself and anything odd. */
export function aboutPath(path: string): string | null {
  if (!/^\/(fa|tr|en)\/[^\s?#]*$/.test(path) || path.length > 300) return null;
  const rest = path.slice(4);
  if (rest === '' || rest.startsWith('desk/')) return null;
  return path;
}
