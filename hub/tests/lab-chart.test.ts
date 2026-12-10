import { describe, expect, it } from 'vitest';
import { ELBOW_LIMITS } from '../src/lab/elbow';
import { CHART, CHART_NARROW, box, overlaps, chartScales, chartViewBox, elbowChart, extremes, forceCurve } from '../src/lab/elbow-chart';
import { resolve } from '../src/lab/elbow-figure';
import { labFormat } from '../src/lab/format';
import { toSvgString } from '../src/lab/svg';

const words = { xTitle: 'Elbow flexion', yTitle: 'Force', muscle: 'Muscle', joint: 'Joint', most: 'Hardest', least: 'Easiest', N: 'N' };

describe('force chart', () => {
  const p = resolve({ load: 5, flexion: 90 });

  it('samples every degree of the range', () => {
    const c = forceCurve(p);
    expect(c[0].flexion).toBe(ELBOW_LIMITS.flexion.min);
    expect(c[c.length - 1].flexion).toBe(ELBOW_LIMITS.flexion.max);
    expect(c).toHaveLength(ELBOW_LIMITS.flexion.max - ELBOW_LIMITS.flexion.min + 1);
  });

  it('finds where holding is hardest and easiest for the muscle', () => {
    const { most, least } = extremes(forceCurve(p));
    expect(most.flexion).toBe(15);
    expect(least.flexion).toBe(140);
    expect(most.muscle).toBeGreaterThan(least.muscle);
  });

  it('scales from zero to a round number above the highest force', () => {
    const c = forceCurve(p);
    const { x, y, yTicks } = chartScales(c);
    expect(yTicks[0]).toBe(0);
    expect(y(0)).toBe(CHART.h - CHART.bottom);
    expect(y(yTicks[yTicks.length - 1])).toBe(CHART.top);
    expect(Math.max(...c.map((v) => v.muscle))).toBeLessThanOrEqual(yTicks[yTicks.length - 1]);
    expect(x(15)).toBe(CHART.left);
    expect(x(140)).toBe(CHART.w - CHART.right);
  });

  it('lets a note give way when it would cover the current value', () => {
    expect(overlaps(box(0, 10, 50, 10, 'left'), box(40, 12, 50, 10, 'left'))).toBe(true);
    expect(overlaps(box(0, 10, 50, 10, 'left'), box(0, 10, 50, 10, 'right'))).toBe(false);
    const fmt = labFormat('en-GB');
    const atEnd = elbowChart(resolve({ load: 5, flexion: 140 }), { words, fmt });
    expect(atEnd.find((n) => n.k === 'least-text')!.a.display).toBe('none');
    const mid = elbowChart(resolve({ load: 5, flexion: 70 }), { words, fmt });
    expect(mid.find((n) => n.k === 'most-text')!.a.display).toBeUndefined();
  });

  it('has a narrow frame for phones with the same elements', () => {
    const c = forceCurve(p);
    expect(chartScales(c, CHART_NARROW).x(140)).toBe(CHART_NARROW.w - CHART_NARROW.right);
    expect(chartViewBox(true)).toBe(`0 0 ${CHART_NARROW.w} ${CHART_NARROW.h}`);
    const fmt = labFormat('en-GB');
    expect(elbowChart(p, { words, fmt, narrow: true }).map((n) => n.k)).toEqual(elbowChart(p, { words, fmt }).map((n) => n.k));
  });

  it('localises its numbers but never mirrors', () => {
    const en = elbowChart(p, { words, fmt: labFormat('en-GB') });
    const fa = elbowChart(p, { words, fmt: labFormat('fa-IR'), rtl: true });
    expect(en.find((n) => n.k === 'tick-x-90')!.text).toBe('90°');
    expect(fa.find((n) => n.k === 'tick-x-90')!.text).toBe('۹۰°');
    expect(fa.find((n) => n.k === 'curve-muscle')!.a.d).toBe(en.find((n) => n.k === 'curve-muscle')!.a.d);
    expect(fa.find((n) => n.k === 'now-line')!.a.x1).toBe(en.find((n) => n.k === 'now-line')!.a.x1);
  });

  it('keeps the same keys for any load, so the live chart can be patched', () => {
    const a = elbowChart(resolve({ load: 0, flexion: 20 }), { words, fmt: labFormat('en-GB') }).map((n) => n.k);
    const b = elbowChart(resolve({ load: 20, flexion: 130 }), { words, fmt: labFormat('en-GB') }).map((n) => n.k);
    expect(b).toEqual(a);
    expect(new Set(a).size).toBe(a.length);
    expect(toSvgString(elbowChart(p, { words, fmt: labFormat('en-GB') }))).not.toContain('NaN');
  });
});
