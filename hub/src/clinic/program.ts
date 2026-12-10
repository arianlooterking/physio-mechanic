/**
 * A home-exercise program: which exercises, in what order, at what dose, and in which language the
 * patient reads it. Pure functions only, shared by the builder, the handout and the tests.
 *
 * A program travels in the address after `#p=` (never to a server: the part after # stays in the browser),
 * as base64url of a compact JSON array, so a link or a saved copy holds the whole program.
 */
import type { Exercise } from './types';

/** What the program code needs to know about an exercise (pages pass a slim copy to the browser). */
export type ExerciseLite = Pick<Exercise, 'id' | 'dose' | 'perSide'>;
import type { Lang } from '../i18n/langs';

export type Side = 'each' | 'left' | 'right';

export type Item = {
  id: string;
  sets: number;
  reps?: number;
  holdSec?: number;
  perDay?: number;
  daysPerWeek?: number;
  /** Only for exercises done one side at a time. */
  side?: Side;
};

export type Program = {
  /** Language of the handout, chosen apart from the language of the page. */
  lang: Lang;
  title: string;
  note: string;
  items: Item[];
};

/** The range each number may take in the builder; a value from a link is clamped into it. */
export const LIMITS = {
  sets: [1, 10],
  reps: [1, 100],
  holdSec: [1, 300],
  perDay: [1, 10],
  daysPerWeek: [1, 7],
} as const satisfies Record<string, readonly [number, number]>;

export type DoseField = keyof typeof LIMITS;
export const DOSE_FIELDS: readonly DoseField[] = ['sets', 'reps', 'holdSec', 'perDay', 'daysPerWeek'];

const MAX_ITEMS = 30;
const MAX_TEXT = 600;
const LANGS: readonly Lang[] = ['fa', 'tr', 'en'];

export const emptyProgram = (lang: Lang): Program => ({ lang, title: '', note: '', items: [] });

export function defaultItem(ex: ExerciseLite): Item {
  const d = ex.dose;
  return {
    id: ex.id,
    sets: d.sets,
    ...(d.reps !== undefined && { reps: d.reps }),
    ...(d.holdSec !== undefined && { holdSec: d.holdSec }),
    ...(d.perDay !== undefined && { perDay: d.perDay }),
    ...(d.daysPerWeek !== undefined && { daysPerWeek: d.daysPerWeek }),
    ...(ex.perSide && { side: 'each' as const }),
  };
}

const clamp = (f: DoseField, n: number) => Math.min(LIMITS[f][1], Math.max(LIMITS[f][0], Math.round(n)));

/**
 * Step one number up or down. Optional fields (all but sets) go below their minimum to "not given"
 * and come back from it at their minimum.
 */
export function step(item: Item, field: DoseField, by: 1 | -1): Item {
  const cur = item[field];
  const [min] = LIMITS[field];
  const next = { ...item };
  if (cur === undefined) {
    if (by > 0) next[field] = min;
    return next;
  }
  const v = cur + by * stride(field, cur, by);
  if (v < min) {
    if (field !== 'sets') delete next[field];
    return next;
  }
  next[field] = clamp(field, v);
  return next;
}

/** Holds move in useful steps: 1 s to 10, then 5 s to 60, then 15 s. */
function stride(field: DoseField, cur: number, by: 1 | -1): number {
  if (field !== 'holdSec') return 1;
  const at = by > 0 ? cur : cur - 1;
  return at < 10 ? 1 : at < 60 ? 5 : 15;
}

export function move<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  if (from < 0 || from >= out.length || to < 0 || to >= out.length) return out;
  const [x] = out.splice(from, 1);
  out.splice(to, 0, x);
  return out;
}

/* ---------------------------------------------------------------------- the address */

type Packed = [1, Lang, string, string, (string | number | null)[][]];
const SIDES: readonly Side[] = ['each', 'left', 'right'];

export function encode(p: Program): string {
  const packed: Packed = [
    1,
    p.lang,
    p.title,
    p.note,
    p.items.map((it) => {
      const row: (string | number | null)[] = [it.id, it.sets, it.reps ?? null, it.holdSec ?? null, it.perDay ?? null, it.daysPerWeek ?? null, it.side ? SIDES.indexOf(it.side) : null];
      while (row.length > 2 && row[row.length - 1] === null) row.pop();
      return row;
    }),
  ];
  return toBase64Url(JSON.stringify(packed));
}

/**
 * Read a program from a link or from storage. Unknown exercises are dropped and numbers clamped;
 * anything unreadable gives null, never an exception.
 */
export function decode(code: string, exercises: readonly ExerciseLite[]): Program | null {
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(code));
  } catch {
    return null;
  }
  if (!Array.isArray(raw) || raw[0] !== 1) return null;
  const [, lang, title, note, rows] = raw as unknown[];
  if (!LANGS.includes(lang as Lang) || !Array.isArray(rows)) return null;
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const items: Item[] = [];
  for (const row of rows.slice(0, MAX_ITEMS)) {
    if (!Array.isArray(row) || typeof row[0] !== 'string') continue;
    const ex = byId.get(row[0]);
    if (!ex) continue;
    const it: Item = { id: ex.id, sets: num(row[1]) !== undefined ? clamp('sets', num(row[1])!) : ex.dose.sets };
    (['reps', 'holdSec', 'perDay', 'daysPerWeek'] as const).forEach((f, k) => {
      const v = num(row[k + 2]);
      if (v !== undefined) it[f] = clamp(f, v);
    });
    if (ex.perSide) it.side = SIDES[num(row[6]) ?? 0] ?? 'each';
    items.push(it);
  }
  return { lang: lang as Lang, title: text(title), note: text(note), items };
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const text = (v: unknown) => (typeof v === 'string' ? v.slice(0, MAX_TEXT) : '');

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The program part of an address: `#p=<code>` → code. */
export function codeFromHash(hash: string): string | null {
  const m = /^#?p=([A-Za-z0-9_-]+)$/.exec(hash);
  return m ? m[1] : null;
}

/* ---------------------------------------------------------------------- the words of a dose */

/** Dose words for one language; templates use {n}. */
export type DoseWords = {
  sets: { one: string; many: string };
  setsOfReps: { one: string; many: string };
  hold: string;
  perDay: { one: string; two: string; many: string };
  daysPerWeek: string;
  everyDay: string;
  side: Record<Side, string>;
  join: string;
};

/**
 * "3 sets of 10, hold 5 s, twice a day, 5 days a week, each side": the parts that are given,
 * in this order. `n` formats a number in the handout's language.
 */
export function doseParts(w: DoseWords, item: Item, n: (x: number) => string): string[] {
  const f = (t: string, x: number) => t.replace('{n}', n(x)).replace('{sets}', n(item.sets)).replace('{reps}', n(item.reps ?? 0));
  const parts: string[] = [];
  if (item.reps !== undefined) parts.push(f(item.sets === 1 ? w.setsOfReps.one : w.setsOfReps.many, item.sets));
  else parts.push(f(item.sets === 1 ? w.sets.one : w.sets.many, item.sets));
  if (item.holdSec !== undefined) parts.push(f(w.hold, item.holdSec));
  if (item.perDay !== undefined) parts.push(f(item.perDay === 1 ? w.perDay.one : item.perDay === 2 ? w.perDay.two : w.perDay.many, item.perDay));
  if (item.daysPerWeek !== undefined) parts.push(item.daysPerWeek === 7 ? w.everyDay : f(w.daysPerWeek, item.daysPerWeek));
  if (item.side) parts.push(w.side[item.side]);
  return parts;
}

export const doseText = (w: DoseWords, item: Item, n: (x: number) => string) => doseParts(w, item, n).join(w.join);
