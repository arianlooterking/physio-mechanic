/**
 * Scores for the outcome scales in src/clinic/data/scales.ts, from the item values the clinician types
 * from the patient's paper form. `null` is an item left blank.
 *
 * The rules come from each instrument's scoring instructions (cited in the data file):
 * - sum: LEFS (0–80), NPRS (0–10). No blanks allowed (maxMissing 0).
 * - percent: ODI, NDI: sum / (answered × item max) × 100.
 * - dash: DASH, QuickDASH: ((sum / answered) − 1) × 25.
 * - mean: PSFS: mean of the activities the patient named (at least one).
 * - spadi: pain items first; each subscale and the total are a percentage of the maximum of the items
 *   answered (10 is taken off the denominator for each blank item), and at most one blank per subscale
 *   (Breckenridge & McAuley 2011).
 */
import type { OutcomeScale } from './types';

export type Score =
  | { ok: true; value: number; parts?: { pain: number; disability: number }; answered: number }
  | { ok: false; reason: 'empty' | 'too-many-blank' | 'subscale-blank'; answered: number };

export function score(scale: OutcomeScale, values: readonly (number | null)[]): Score {
  const items = values.slice(0, scale.items);
  while (items.length < scale.items) items.push(null);
  for (const v of items) {
    if (v !== null && (v < scale.itemMin || v > scale.itemMax || !Number.isFinite(v))) {
      throw new RangeError(`${scale.id}: item value ${v} outside ${scale.itemMin}–${scale.itemMax}`);
    }
  }
  const given = items.filter((v): v is number => v !== null);
  const answered = given.length;
  if (answered === 0) return { ok: false, reason: 'empty', answered };
  if (scale.items - answered > scale.maxMissing) return { ok: false, reason: 'too-many-blank', answered };
  const sum = given.reduce((a, b) => a + b, 0);
  const s = scale.scoring;
  switch (s.kind) {
    case 'sum':
      return { ok: true, value: sum, answered };
    case 'percent':
      return { ok: true, value: (sum / (answered * scale.itemMax)) * 100, answered };
    case 'dash':
      return { ok: true, value: (sum / answered - 1) * 25, answered };
    case 'mean':
      return { ok: true, value: sum / answered, answered };
    case 'spadi': {
      const pain = items.slice(0, s.painItems);
      const dis = items.slice(s.painItems);
      const part = (xs: (number | null)[]) => {
        const g = xs.filter((v): v is number => v !== null);
        return { g, blank: xs.length - g.length, pct: g.length ? (g.reduce((a, b) => a + b, 0) / (g.length * scale.itemMax)) * 100 : NaN };
      };
      const p = part(pain);
      const d = part(dis);
      if (p.blank > 1 || d.blank > 1) return { ok: false, reason: 'subscale-blank', answered };
      return { ok: true, value: (sum / (answered * scale.itemMax)) * 100, parts: { pain: p.pct, disability: d.pct }, answered };
    }
  }
}

/** The interpretation band a score falls in, if the instrument defines bands. */
export function band(scale: OutcomeScale, value: number) {
  return scale.bands?.find((b) => value <= b.upTo + 1e-9);
}

export type Change = { delta: number; improved: boolean; important: boolean | null };

/**
 * Change from an earlier score. `improved` respects the scale's direction; `important` compares the size
 * of the change with the MCID (null when the scale has none).
 */
export function change(scale: OutcomeScale, before: number, now: number): Change {
  const delta = now - before;
  const improved = scale.better === 'higher' ? delta > 0 : delta < 0;
  const important = scale.mcid ? Math.abs(delta) >= scale.mcid.value - 1e-9 : null;
  return { delta, improved, important };
}

/** Round a score for display: whole numbers, one decimal for scales of 0–10. */
export function roundScore(scale: OutcomeScale, v: number): number {
  return scale.scoreMax <= 10 ? Math.round(v * 10) / 10 : Math.round(v * 10) / 10;
}
