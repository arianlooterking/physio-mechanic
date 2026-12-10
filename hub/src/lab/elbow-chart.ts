/**
 * Muscle and joint force across the whole flexion range, for the current load and
 * anatomy, drawn from the model as SVG nodes (see ./svg.ts). A graph is physical:
 * flexion grows to the right in every language.
 */
import { elbow, ELBOW_LIMITS } from './elbow';
import type { ArmParams } from './elbow-figure';
import type { LabFormat } from './format';
import { linear, niceTicks } from './scale';
import type { SvgNode } from './svg';

export type ChartWords = {
  xTitle: string; yTitle: string;
  muscle: string; joint: string;
  most: string; least: string;
  N: string;
};

export type ChartFrame = { w: number; h: number; left: number; right: number; top: number; bottom: number };
export const CHART: ChartFrame = { w: 1000, h: 410, left: 84, right: 150, top: 44, bottom: 72 };
/** The same chart for a phone: fewer units across, so its words are drawn larger. */
export const CHART_NARROW: ChartFrame = { w: 560, h: 470, left: 68, right: 92, top: 50, bottom: 86 };
export const CHART_TICKS = [15, 30, 60, 90, 120, 140] as const;

export type CurvePoint = { flexion: number; muscle: number; joint: number };

/** Muscle and joint force at every whole degree of the range. */
export function forceCurve(p: ArmParams, step = 1): CurvePoint[] {
  const { min, max } = ELBOW_LIMITS.flexion;
  const out: CurvePoint[] = [];
  for (let deg = min; deg <= max; deg += step) {
    const r = elbow({ ...p, flexion: deg });
    out.push({ flexion: deg, muscle: r.muscle, joint: r.joint });
  }
  return out;
}

/** The points where holding is hardest and easiest for the muscle. */
export function extremes(curve: CurvePoint[]): { most: CurvePoint; least: CurvePoint } {
  let most = curve[0], least = curve[0];
  for (const c of curve) {
    if (c.muscle > most.muscle) most = c;
    if (c.muscle < least.muscle) least = c;
  }
  return { most, least };
}

export function chartScales(curve: CurvePoint[], F: ChartFrame = CHART) {
  const peak = Math.max(1, ...curve.map((c) => Math.max(c.muscle, c.joint)));
  const y = niceTicks(0, peak, 4);
  const { min, max } = ELBOW_LIMITS.flexion;
  return {
    x: linear(min, max, F.left, F.w - F.right),
    y: linear(0, y.top, F.h - F.bottom, F.top),
    yTicks: y.ticks,
  };
}

export function elbowChart(p: ArmParams, o: { words: ChartWords; fmt: LabFormat; rtl?: boolean; narrow?: boolean }): SvgNode[] {
  const F = o.narrow ? CHART_NARROW : CHART;
  const { words: w, fmt } = o;
  const curve = forceCurve(p);
  const { x, y, yTicks } = chartScales(curve, F);
  const dir = o.rtl ? 'rtl' : 'ltr';
  const anchor = (side: 'left' | 'right' | 'middle') =>
    side === 'middle' ? 'middle' : (side === 'left') !== !!o.rtl ? 'start' : 'end';
  const nodes: SvgNode[] = [];
  const add = (k: string, tag: SvgNode['tag'], a: SvgNode['a'], text?: string, parent?: string) => nodes.push({ k, tag, a, text, in: parent });
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const bottom = F.h - F.bottom, right = F.w - F.right;

  // Grid and axes.
  add('grid', 'g', { class: 'ec-grid' });
  // Keys are by position, so that new round numbers reuse the same elements.
  for (let i = 0; i < 8; i++) {
    const t = yTicks[i];
    add(`grid-y-${i}`, 'line', {
      x1: F.left, x2: right, y1: t === undefined ? 0 : y(t), y2: t === undefined ? 0 : y(t),
      class: t === 0 ? 'ec-axis' : undefined, display: t === undefined ? 'none' : undefined,
    }, undefined, 'grid');
    add(`tick-y-${i}`, 'text', {
      x: F.left - 12, y: t === undefined ? 0 : y(t) + 6, 'text-anchor': anchor('right'), direction: dir, class: 'ec-tick',
      display: t === undefined ? 'none' : undefined,
    }, t === undefined ? '' : fmt.whole(t));
  }
  for (const t of CHART_TICKS) {
    add(`grid-x-${t}`, 'line', { x1: x(t), x2: x(t), y1: bottom, y2: bottom + 8, class: 'ec-axis' }, undefined, 'grid');
    add(`tick-x-${t}`, 'text', { x: x(t), y: bottom + 30, 'text-anchor': 'middle', direction: 'ltr', class: 'ec-tick' }, `${fmt.whole(t)}°`);
  }
  add('title-x', 'text', { x: (F.left + right) / 2, y: F.h - 8, 'text-anchor': 'middle', direction: dir, class: 'ec-title' }, w.xTitle);
  add('title-y', 'text', { x: 14, y: F.top - 26, 'text-anchor': anchor('left'), direction: dir, class: 'ec-title' }, `${w.yTitle} (${w.N})`);

  // The two curves, the muscle's with the area under it.
  const line = (key: 'muscle' | 'joint') => curve.map((c, i) => `${i ? 'L' : 'M'}${r2(x(c.flexion))} ${r2(y(c[key]))}`).join('');
  const muscleLine = line('muscle');
  add('area', 'path', { d: `${muscleLine}L${r2(right)} ${bottom}L${F.left} ${bottom}Z`, class: 'ec-area' });
  add('curve-joint', 'path', { d: line('joint'), class: 'ec-joint' });
  add('curve-muscle', 'path', { d: muscleLine, class: 'ec-muscle' });

  // Direct labels at the right-hand end of each curve.
  const last = curve[curve.length - 1];
  let ym = y(last.muscle), yj = y(last.joint);
  if (Math.abs(ym - yj) < 26) { const m = (ym + yj) / 2; ym = m - 13; yj = m + 13; }
  add('end-muscle', 'text', { x: right + 12, y: ym + 6, 'text-anchor': anchor('left'), direction: dir, class: 'ec-end ec-c-muscle' }, w.muscle);
  add('end-joint', 'text', { x: right + 12, y: yj + 6, 'text-anchor': anchor('left'), direction: dir, class: 'ec-end ec-c-joint' }, w.joint);

  // The current angle, and its value beside the dot.
  const now = elbow({ ...p });
  const cx = x(p.flexion);
  const onRight = p.flexion < 110;
  const nowText = `${fmt.whole(now.muscle)} ${w.N}`;
  const nowAt = { x: cx + (onRight ? 14 : -14), y: Math.max(y(now.muscle) - 14, F.top + 4) };
  const em = o.narrow ? 25 : 20; // font size of that value, as in lab.css
  const nowBox = box(nowAt.x, nowAt.y, nowText.length * em * 0.58, em, onRight ? 'left' : 'right');

  // Where the muscle has the hardest and the easiest time; a note gives way to the current value.
  const { most, least } = extremes(curve);
  const noteEm = o.narrow ? 21 : 16;
  const mark = (k: string, c: CurvePoint, text: string, side: 'left' | 'right') => {
    const label = `${text} ${fmt.whole(c.muscle)} ${w.N}`;
    const at = { x: x(c.flexion) + (side === 'left' ? 10 : -10), y: y(c.muscle) - 14 };
    const clash = overlaps(box(at.x, at.y, label.length * noteEm * 0.55, noteEm, side), nowBox) || Math.abs(c.flexion - p.flexion) < 4;
    add(`${k}-dot`, 'circle', { cx: x(c.flexion), cy: y(c.muscle), r: 4, class: 'ec-extreme' });
    add(`${k}-text`, 'text', {
      x: at.x, y: at.y, 'text-anchor': anchor(side), direction: dir, class: 'ec-note', display: clash ? 'none' : undefined,
    }, label);
  };
  mark('most', most, w.most, most.flexion < 78 ? 'left' : 'right');
  mark('least', least, w.least, least.flexion < 78 ? 'left' : 'right');

  add('now', 'g', { class: 'ec-now' });
  add('now-line', 'line', { x1: cx, x2: cx, y1: F.top - 4, y2: bottom }, undefined, 'now');
  add('now-joint', 'circle', { cx, cy: y(now.joint), r: 5.5, class: 'ec-dot-joint' }, undefined, 'now');
  add('now-muscle', 'circle', { cx, cy: y(now.muscle), r: 7, class: 'ec-dot-muscle' }, undefined, 'now');
  add('now-text', 'text', {
    x: nowAt.x, y: nowAt.y, 'text-anchor': anchor(onRight ? 'left' : 'right'), direction: dir, class: 'ec-now-text',
  }, nowText);

  return nodes;
}

type Box = { x0: number; x1: number; y0: number; y1: number };
/** Rough box of a line of text whose baseline starts (side 'left') or ends (side 'right') at x. */
export function box(x: number, baseline: number, width: number, size: number, side: 'left' | 'right'): Box {
  return side === 'left'
    ? { x0: x, x1: x + width, y0: baseline - size, y1: baseline + size * 0.25 }
    : { x0: x - width, x1: x, y0: baseline - size, y1: baseline + size * 0.25 };
}
export const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export function chartViewBox(narrow = false): string {
  const F = narrow ? CHART_NARROW : CHART;
  return `0 0 ${F.w} ${F.h}`;
}
