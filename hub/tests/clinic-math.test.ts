// The arithmetic behind the clinical tools: post-test probability, the nomogram, and the scale scorers.
import { describe, expect, it } from 'vitest';
import { fromLogit, logit, nomogram, percent, postTest, ratios, roundLR, shift } from '../src/clinic/probability';
import { band, change, score } from '../src/clinic/scoring';
import { OUTCOME_SCALES } from '../src/clinic/data/scales';
import { SPECIAL_TESTS } from '../src/clinic/data/special-tests';

const scale = (id: string) => OUTCOME_SCALES.find((s) => s.id === id)!;

describe('post-test probability', () => {
  it('leaves the probability alone when LR = 1', () => {
    expect(postTest(0.3, 1)).toBeCloseTo(0.3, 10);
  });
  it('matches a hand calculation', () => {
    // pre 30 % → odds 0.4286; × 10 = 4.286 → 81.1 %
    expect(postTest(0.3, 10)).toBeCloseTo(0.8108, 4);
    // × 0.1 = 0.04286 → 4.1 %
    expect(postTest(0.3, 0.1)).toBeCloseTo(0.0411, 4);
  });
  it('computes likelihood ratios from sensitivity and specificity when the source gives none', () => {
    const r = ratios({ sn: 0.85, sp: 0.94 });
    expect(r.pos).toBeCloseTo(14.17, 2);
    expect(r.neg).toBeCloseTo(0.16, 2);
    expect(r.posComputed && r.negComputed).toBe(true);
    expect(ratios({ sn: 0.85, sp: 0.94, lrPos: 12 }).pos).toBe(12);
  });
  it('describes how far a ratio moves the estimate', () => {
    expect(shift(14)).toBe('large');
    expect(shift(0.08)).toBe('large');
    expect(shift(6)).toBe('moderate');
    expect(shift(0.4)).toBe('small');
    expect(shift(1.3)).toBe('little');
  });
  it('rounds for reading', () => {
    expect(percent(0.8108)).toBe(81);
    expect(percent(0.0411)).toBe(4.1);
    expect(percent(0.9951)).toBe(99.5);
    expect(roundLR(14.1667)).toBe(14.2);
    expect(roundLR(0.1596)).toBe(0.16);
  });
});

describe('Fagan nomogram', () => {
  it('puts the three readings on one straight line', () => {
    for (const pre of [0.02, 0.3, 0.75]) {
      for (const lr of [0.05, 0.5, 3, 40]) {
        const n = nomogram(pre, lr);
        // equally spaced axes: right − mid = mid − left
        expect(n.right - n.mid).toBeCloseTo(n.mid - n.left, 10);
        expect(fromLogit(n.right)).toBeCloseTo(postTest(pre, lr), 10);
      }
    }
  });
  it('logit and its inverse agree', () => {
    expect(fromLogit(logit(0.37))).toBeCloseTo(0.37, 12);
  });
});

describe('every special test gives usable ratios', () => {
  for (const t of SPECIAL_TESTS) {
    it(t.id, () => {
      for (const a of t.accuracy) {
        const r = ratios(a);
        expect(r.pos).toBeGreaterThan(0);
        expect(r.neg).toBeGreaterThan(0);
        expect(Number.isFinite(r.pos) && Number.isFinite(r.neg)).toBe(true);
      }
    });
  }
});

describe('scale scoring', () => {
  it('ODI: Fairbank and Pynsent’s worked examples', () => {
    const odi = scale('odi');
    const full = [2, 2, 2, 2, 2, 2, 1, 1, 1, 1]; // 16 of 50
    const r = score(odi, full);
    expect(r.ok && r.value).toBeCloseTo(32, 6);
    const missed = [2, 2, 2, 2, 2, 2, 2, 1, 1, null]; // 16 of 45
    const m = score(odi, missed);
    expect(m.ok && m.value).toBeCloseTo(35.56, 2);
    expect(score(odi, [1, 1, 1, 1, 1, 1, 1, 1, null, null]).ok).toBe(false);
    expect(band(odi, 32)?.label.en).toMatch(/moderate/i);
  });
  it('DASH and QuickDASH: all ones is 0, all fives is 100, the blank limit holds', () => {
    const dash = scale('dash');
    expect(score(dash, Array(30).fill(1))).toMatchObject({ ok: true, value: 0 });
    expect(score(dash, Array(30).fill(5))).toMatchObject({ ok: true, value: 100 });
    expect(score(dash, [...Array(27).fill(3), null, null, null])).toMatchObject({ ok: true, value: 50 });
    expect(score(dash, [...Array(26).fill(3), null, null, null, null]).ok).toBe(false);
    const q = scale('quickdash');
    expect(score(q, [...Array(10).fill(2), null])).toMatchObject({ ok: true, value: 25 });
    expect(score(q, [...Array(9).fill(2), null, null]).ok).toBe(false);
  });
  it('LEFS sums and allows no blanks', () => {
    const l = scale('lefs');
    expect(score(l, Array(20).fill(4))).toMatchObject({ ok: true, value: 80 });
    expect(score(l, [...Array(19).fill(4), null]).ok).toBe(false);
  });
  it('SPADI: subscales, total, and at most one blank in each subscale', () => {
    const s = scale('spadi');
    const r = score(s, [5, 5, 5, 5, 5, 2, 2, 2, 2, 2, 2, 2, 2]);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.parts!.pain).toBeCloseTo(50, 6);
      expect(r.parts!.disability).toBeCloseTo(20, 6);
      expect(r.value).toBeCloseTo((41 / 130) * 100, 6);
    }
    const oneEach = score(s, [5, 5, 5, 5, null, 2, 2, 2, 2, 2, 2, 2, null]);
    expect(oneEach.ok && oneEach.value).toBeCloseTo((34 / 110) * 100, 6); // 20 + 14 of 11 items × 10
    expect(score(s, [5, 5, 5, null, null, 2, 2, 2, 2, 2, 2, 2, 2])).toMatchObject({ ok: false, reason: 'subscale-blank' });
  });
  it('PSFS is the mean of the activities named', () => {
    const p = scale('psfs');
    expect(score(p, [4, 6, null, null, null])).toMatchObject({ ok: true, value: 5 });
    expect(score(p, [null, null, null, null, null])).toMatchObject({ ok: false, reason: 'empty' });
  });
  it('rejects values off the form', () => {
    expect(() => score(scale('odi'), [6, 0, 0, 0, 0, 0, 0, 0, 0, 0])).toThrow(RangeError);
  });
  it('reads change against the MCID in the right direction', () => {
    expect(change(scale('odi'), 40, 28)).toMatchObject({ improved: true, important: true });
    expect(change(scale('odi'), 40, 35)).toMatchObject({ improved: true, important: false });
    expect(change(scale('lefs'), 40, 52)).toMatchObject({ improved: true, important: true });
    expect(change(scale('lefs'), 52, 40)).toMatchObject({ improved: false, important: true });
  });
});
