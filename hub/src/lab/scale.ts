/** Small numeric helpers for drawings and charts. */

export type Linear = ((v: number) => number) & { invert: (p: number) => number };

/** Map the domain [d0, d1] onto the range [r0, r1] linearly. */
export function linear(d0: number, d1: number, r0: number, r1: number): Linear {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const f = ((v: number) => r0 + (v - d0) * k) as Linear;
  f.invert = (p: number) => (k === 0 ? d0 : d0 + (p - r0) / k);
  return f;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Snap to a multiple of `step` (counted from `base`), with float noise removed. */
export function snap(v: number, step: number, base = 0): number {
  const n = Math.round((v - base) / step) * step + base;
  return Number(n.toFixed(6));
}

/** The largest number of the form {1, 2, 5} × 10^k that is not greater than v (v > 0). */
export function niceFloor(v: number): number {
  if (!(v > 0) || !Number.isFinite(v)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  const nice = m >= 5 ? 5 : m >= 2 ? 2 : 1;
  return Number((nice * p).toPrecision(12));
}

/** A round step so that [min, max] holds about `count` intervals. */
export function niceStep(min: number, max: number, count = 5): number {
  const span = Math.abs(max - min) || 1;
  const raw = span / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  const nice = m >= Math.sqrt(50) ? 10 : m >= Math.sqrt(10) ? 5 : m >= Math.sqrt(2) ? 2 : 1;
  return Number((nice * p).toPrecision(12));
}

/** Round ticks covering [min, max]; the last tick is at or above max. */
export function niceTicks(min: number, max: number, count = 5): { ticks: number[]; top: number; step: number } {
  const step = niceStep(min, max, count);
  const start = Math.floor(min / step) * step;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= top + step * 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
  return { ticks, top: Number(top.toPrecision(12)), step };
}
