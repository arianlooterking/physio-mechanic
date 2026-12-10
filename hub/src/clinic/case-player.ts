/**
 * The case-study player's logic, kept apart from the page so it can be tested: where the reader is,
 * what she answered, how a "choose all that apply" step is graded, the counts for the summary, and
 * reading and writing the answers kept in localStorage.
 *
 * Rules of the player:
 * - Steps are taken in order. A decision (choose or multi) must be answered before going past it.
 * - An answer, once given, stands: going back shows it again with its feedback. "Start again" clears all.
 * - `reached` is the furthest step opened; any step up to it can be opened again from the progress rail.
 *   `reached === steps.length` means the case was finished (the summary was opened).
 * - A multi step is graded by counting slips: each best option left out and each poor option picked is
 *   one slip. No slip is "best", one slip is "ok", more is "poor". Picking an "ok" option is no slip.
 *
 * Only ids and grades are needed here, so the list page can pass a light outline of each case
 * (`outline`) instead of all its text. A full CaseStudy fits `CaseShape` as it is.
 */
import type { CaseOption, CaseStudy } from './types';

export type Grade = CaseOption['grade'];
export type ShapeOption = { readonly id: string; readonly grade: Grade };
export type ShapeStep =
  | { readonly kind: 'read'; readonly id: string }
  | { readonly kind: 'choose' | 'multi'; readonly id: string; readonly options: readonly ShapeOption[] };
export type CaseShape = { readonly id: string; readonly steps: readonly ShapeStep[] };

/** A choose step keeps the id of the option picked; a multi step the ids of every option picked. */
export type Answer = string | string[];

export type PlayerState = {
  /** Step on screen, 0 … steps.length (steps.length = the summary). */
  at: number;
  /** Furthest step opened. */
  reached: number;
  /** Answers by step id. */
  answers: Record<string, Answer>;
};

/** Bump when the stored shape changes; older stores are then ignored. */
export const STORE_VERSION = 1;

export const storageKey = (caseId: string) => `case:${caseId}`;

export const newState = (): PlayerState => ({ at: 0, reached: 0, answers: {} });

/** Just the ids and grades of a case: what the list page needs to read a stored state. */
export function outline(c: CaseStudy): CaseShape {
  return {
    id: c.id,
    steps: c.steps.map((s) =>
      s.kind === 'read' ? { kind: 'read', id: s.id } : { kind: s.kind, id: s.id, options: s.options.map((o) => ({ id: o.id, grade: o.grade })) },
    ),
  };
}

const isDecision = (s: ShapeStep): s is Extract<ShapeStep, { options: readonly ShapeOption[] }> => s.kind !== 'read';

export const isEnd = (c: CaseShape, s: PlayerState) => s.at >= c.steps.length;

export const isAnswered = (s: PlayerState, stepId: string) => s.answers[stepId] !== undefined;

/** Whether "Continue" may take the reader past the step on screen. */
export function canContinue(c: CaseShape, s: PlayerState): boolean {
  const step = c.steps[s.at];
  if (!step) return false;
  return !isDecision(step) || isAnswered(s, step.id);
}

export function next(c: CaseShape, s: PlayerState): PlayerState {
  if (!canContinue(c, s)) return s;
  const at = s.at + 1;
  return { ...s, at, reached: Math.max(s.reached, at) };
}

export function back(s: PlayerState): PlayerState {
  return s.at > 0 ? { ...s, at: s.at - 1 } : s;
}

/** Open a step already reached (the progress rail). Anything further is refused. */
export function goTo(c: CaseShape, s: PlayerState, index: number): PlayerState {
  if (!Number.isInteger(index) || index < 0 || index > Math.min(s.reached, c.steps.length)) return s;
  return { ...s, at: index };
}

/** Answer the choose step on screen. A step already answered keeps its first answer. */
export function choose(c: CaseShape, s: PlayerState, optionId: string): PlayerState {
  const step = c.steps[s.at];
  if (!step || step.kind !== 'choose' || isAnswered(s, step.id)) return s;
  if (!step.options.some((o) => o.id === optionId)) return s;
  return { ...s, answers: { ...s.answers, [step.id]: optionId } };
}

/** "Check" on the multi step on screen: the picks become its answer. At least one pick is needed. */
export function check(c: CaseShape, s: PlayerState, picks: readonly string[]): PlayerState {
  const step = c.steps[s.at];
  if (!step || step.kind !== 'multi' || isAnswered(s, step.id)) return s;
  const known = step.options.map((o) => o.id);
  const chosen = known.filter((id) => picks.includes(id));
  if (chosen.length === 0) return s;
  return { ...s, answers: { ...s.answers, [step.id]: chosen } };
}

export type MultiMark = {
  id: string;
  grade: Grade;
  picked: boolean;
  /** A best option that was not picked. */
  missed: boolean;
};
export type MultiResult = {
  grade: Grade;
  marks: MultiMark[];
  /** Best options picked, out of `bestTotal`. */
  found: number;
  bestTotal: number;
  /** Poor options picked. */
  poorPicked: number;
};

export function gradeMulti(step: { readonly options: readonly ShapeOption[] }, picks: readonly string[]): MultiResult {
  const marks = step.options.map((o) => {
    const picked = picks.includes(o.id);
    return { id: o.id, grade: o.grade, picked, missed: o.grade === 'best' && !picked };
  });
  const bestTotal = marks.filter((m) => m.grade === 'best').length;
  const found = marks.filter((m) => m.grade === 'best' && m.picked).length;
  const poorPicked = marks.filter((m) => m.grade === 'poor' && m.picked).length;
  const slips = bestTotal - found + poorPicked;
  return { grade: slips === 0 ? 'best' : slips === 1 ? 'ok' : 'poor', marks, found, bestTotal, poorPicked };
}

/** The grade earned on a step, or null for a read step or a decision not answered yet. */
export function stepGrade(step: ShapeStep, s: PlayerState): Grade | null {
  if (!isDecision(step)) return null;
  const a = s.answers[step.id];
  if (a === undefined) return null;
  if (step.kind === 'choose') return step.options.find((o) => o.id === a)?.grade ?? null;
  return gradeMulti(step, Array.isArray(a) ? a : [a]).grade;
}

export type Summary = {
  status: 'new' | 'going' | 'done';
  /** Step on screen, counted from 1 (for "step k of n"); total + 1 on the summary. */
  step: number;
  total: number;
  decisions: number;
  answered: number;
  best: number;
  ok: number;
  poor: number;
};

export function summarize(c: CaseShape, s: PlayerState | null): Summary {
  const state = s ?? newState();
  const counts = { best: 0, ok: 0, poor: 0 };
  let decisions = 0;
  let answered = 0;
  for (const step of c.steps) {
    if (!isDecision(step)) continue;
    decisions++;
    const g = stepGrade(step, state);
    if (g) {
      answered++;
      counts[g]++;
    }
  }
  const total = c.steps.length;
  const status = state.reached >= total ? 'done' : state.reached === 0 && answered === 0 ? 'new' : 'going';
  return { status, step: state.at + 1, total, decisions, answered, ...counts };
}

/* ------------------------------------------------------------------ storage */

export function serialize(s: PlayerState): string {
  return JSON.stringify({ v: STORE_VERSION, at: s.at, reached: s.reached, answers: s.answers });
}

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);

/**
 * Read a stored state back. Anything that is not a store of this version gives null; a store written
 * for an older form of the case keeps only what still fits it (answers to steps and options that still
 * exist, positions no further than the answers allow). Never throws.
 */
export function parse(c: CaseShape, raw: string | null | undefined): PlayerState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const d = data as Record<string, unknown>;
  if (d.v !== STORE_VERSION || !isInt(d.at) || !isInt(d.reached)) return null;
  const stored = d.answers && typeof d.answers === 'object' && !Array.isArray(d.answers) ? (d.answers as Record<string, unknown>) : {};

  const answers: Record<string, Answer> = {};
  for (const step of c.steps) {
    if (!isDecision(step) || !Object.prototype.hasOwnProperty.call(stored, step.id)) continue;
    const a = stored[step.id];
    const known = step.options.map((o) => o.id);
    if (step.kind === 'choose') {
      if (typeof a === 'string' && known.includes(a)) answers[step.id] = a;
    } else if (Array.isArray(a)) {
      const picks = known.filter((id) => a.includes(id));
      if (picks.length > 0) answers[step.id] = picks;
    }
  }

  // Nobody gets past a decision without answering it.
  const firstOpen = c.steps.findIndex((s) => isDecision(s) && answers[s.id] === undefined);
  const limit = firstOpen === -1 ? c.steps.length : firstOpen;
  const reached = Math.max(0, Math.min(d.reached, limit));
  const at = Math.max(0, Math.min(d.at, reached));
  return { at, reached, answers };
}
