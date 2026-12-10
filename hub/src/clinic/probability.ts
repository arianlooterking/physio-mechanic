/**
 * What a test result does to the probability of a condition (Bayes in odds form), and the geometry of
 * Fagan's nomogram, which draws the same sum as a straight line.
 *
 *   post-test odds = pre-test odds × likelihood ratio
 *
 * On the nomogram the left axis carries −logit(pre-test), the middle ln(LR) / 2 and the right
 * logit(post-test). A straight line through the first two then meets the third at
 * 2 · ln(LR)/2 − (−logit(pre)) = logit(pre) + ln(LR) = logit(post).
 */
import type { Accuracy } from './types';

export const odds = (p: number) => p / (1 - p);
export const fromOdds = (o: number) => o / (1 + o);
export const logit = (p: number) => Math.log(odds(p));
export const fromLogit = (u: number) => 1 / (1 + Math.exp(-u));

/** Probabilities on the nomogram run from 0.1 % to 99.9 %. */
export const P_MIN = 0.001;
export const P_MAX = 0.999;
export const clampP = (p: number) => Math.min(P_MAX, Math.max(P_MIN, p));

export function postTest(pre: number, lr: number): number {
  return fromOdds(odds(clampP(pre)) * lr);
}

export type Ratios = { pos: number; neg: number; posComputed: boolean; negComputed: boolean };

/** Likelihood ratios as the source reports them, or computed from sensitivity and specificity. */
export function ratios(a: Pick<Accuracy, 'sn' | 'sp' | 'lrPos' | 'lrNeg'>): Ratios {
  return {
    pos: a.lrPos ?? a.sn / (1 - a.sp),
    neg: a.lrNeg ?? (1 - a.sn) / a.sp,
    posComputed: a.lrPos === undefined,
    negComputed: a.lrNeg === undefined,
  };
}

/** How much a likelihood ratio moves things, in the usual rough bands (Jaeschke, Guyatt, Sackett; JAMA 1994). */
export type Shift = 'large' | 'moderate' | 'small' | 'little';
export function shift(lr: number): Shift {
  const s = lr >= 1 ? lr : 1 / lr;
  if (s >= 10) return 'large';
  if (s >= 5) return 'moderate';
  if (s >= 2) return 'small';
  return 'little';
}

/* ------------------------------------------------------------------ nomogram */

export const LR_MIN = 0.001;
export const LR_MAX = 1000;
export const clampLR = (lr: number) => Math.min(LR_MAX, Math.max(LR_MIN, lr));

/** Heights on the three axes, in the same units (natural log of odds), up = positive. */
export function nomogram(pre: number, lr: number) {
  const p = clampP(pre);
  const l = clampLR(lr);
  return { left: -logit(p), mid: Math.log(l) / 2, right: logit(p) + Math.log(l) };
}

/** Tick values, as probabilities and as likelihood ratios. */
export const P_TICKS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 0.99, 0.995, 0.998, 0.999];
export const LR_TICKS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
/** The ticks that carry a number; the rest are marks. */
export const P_LABELS = new Set([0.001, 0.01, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999]);
export const LR_LABELS = new Set([0.001, 0.01, 0.1, 0.5, 1, 2, 10, 100, 1000]);

/** Round a probability for reading: whole per cent, one decimal under 10 % and over 90 %. */
export function percent(p: number): number {
  const v = p * 100;
  if (v < 1 || v > 99) return Math.round(v * 10) / 10;
  if (v < 10 || v > 90) return Math.round(v * 10) / 10;
  return Math.round(v);
}

/** A likelihood ratio for reading: two significant figures, at most two decimals. */
export function roundLR(lr: number): number {
  if (lr >= 10) return Math.round(lr * 10) / 10;
  if (lr >= 1) return Math.round(lr * 100) / 100;
  return Math.round(lr * 100) / 100 || Math.round(lr * 1000) / 1000;
}
