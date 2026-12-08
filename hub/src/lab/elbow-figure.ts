/**
 * The free-body drawing of the elbow holding a weight, built from the model.
 *
 * `elbowFigure()` returns a flat list of SVG nodes (see ./svg.ts): the server writes it
 * into the page, the browser patches it on every change. Physical drawing: the arm
 * always faces right and nothing mirrors in right-to-left pages; only the anchoring
 * of text changes.
 *
 * Coordinates: the model works in metres with x forward and y up; the drawing in SVG
 * units with y down. `S` SVG units = 1 m, and the elbow sits at `ELBOW_AT`.
 */
import { elbow, ELBOW_DEFAULTS, ELBOW_LIMITS, type ElbowInput, type ElbowResult } from './elbow';
import type { LabFormat } from './format';
import { niceFloor, clamp, snap } from './scale';
import type { SvgNode } from './svg';

export type Pt = { x: number; y: number };
export type ArmParams = Required<ElbowInput>;

export type FigureWords = {
  /** Legend entries. */
  muscle: string; joint: string; load: string; forearm: string; lever: string; angle: string;
  /** Units. */
  N: string; cm: string; kg: string;
};

export type FigureOptions = {
  words: FigureWords;
  fmt: LabFormat;
  /** Small version: no legend and no numbers on the drawing, heavier lines. */
  compact?: boolean;
  /** Right-to-left page: text is anchored from its right end. */
  rtl?: boolean;
};

export const S = 1100; // SVG units per metre
export const ELBOW_AT: Pt = { x: 240, y: 400 };
export const VIEW = { full: { x: 0, y: 0, w: 1000, h: 940 }, compact: { x: 110, y: 10, w: 680, h: 800 } } as const;
/** Longest force arrow, SVG units. */
export const ARROW_MAX = 330;
/** Dragging the weight down by this many SVG units adds a kilogram. */
export const PX_PER_KG = 16;

export const resolve = (input: ElbowInput): ArmParams => ({ ...ELBOW_DEFAULTS, ...input });

/* ---------- geometry ---------- */

const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
const len = (a: Pt) => Math.hypot(a.x, a.y);
const unit = (a: Pt): Pt => { const l = len(a) || 1; return { x: a.x / l, y: a.y / l }; };
/** Left-hand normal in screen coordinates (rotates a direction by -90°). */
const normal = (a: Pt): Pt => ({ x: a.y, y: -a.x });
const f = (n: number) => String(Math.round(n * 100) / 100);
const P = (p: Pt) => `${f(p.x)} ${f(p.y)}`;

/** A model point (metres, y up) in drawing units. */
export const toSvg = (x: number, y: number): Pt => ({ x: ELBOW_AT.x + x * S, y: ELBOW_AT.y - y * S });

/**
 * Outline of two circles joined by their outer tangents: a limb segment that is
 * `r1` thick at `a` and `r2` at `b`.
 */
export function capsule(a: Pt, r1: number, b: Pt, r2: number): string {
  const d = len(sub(b, a));
  if (d <= Math.abs(r1 - r2)) {
    const big = r1 >= r2 ? { c: a, r: r1 } : { c: b, r: r2 };
    return circlePath(big.c, big.r);
  }
  const u = unit(sub(b, a));
  const n = normal(u);
  const s = (r1 - r2) / d; // sine of the tangent's tilt
  const c = Math.sqrt(1 - s * s);
  // Unit vectors from each centre to the tangent points.
  const t1 = add(mul(n, c), mul(u, s));
  const t2 = add(mul(n, -c), mul(u, s));
  const a1 = add(a, mul(t1, r1)), b1 = add(b, mul(t1, r2));
  const a2 = add(a, mul(t2, r1)), b2 = add(b, mul(t2, r2));
  const bigA = r1 > r2 ? 1 : 0; // the larger end wraps more than half a turn
  return `M${P(a1)}L${P(b1)}A${f(r2)} ${f(r2)} 0 ${1 - bigA} 1 ${P(b2)}L${P(a2)}A${f(r1)} ${f(r1)} 0 ${bigA} 1 ${P(a1)}Z`;
}

export function circlePath(c: Pt, r: number): string {
  return `M${f(c.x - r)} ${f(c.y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
}

/** An ellipse as a path, its first axis turned by `deg` degrees. */
export function ellipsePath(c: Pt, rx: number, ry: number, deg: number): string {
  const t = (deg * Math.PI) / 180;
  const a = { x: c.x + rx * Math.cos(t), y: c.y + rx * Math.sin(t) };
  const b = { x: c.x - rx * Math.cos(t), y: c.y - rx * Math.sin(t) };
  return `M${P(a)}A${f(rx)} ${f(ry)} ${f(deg)} 1 1 ${P(b)}A${f(rx)} ${f(ry)} ${f(deg)} 1 1 ${P(a)}Z`;
}

/** Foot of the perpendicular from p onto the line through a and b. */
export function foot(p: Pt, a: Pt, b: Pt): Pt {
  const ab = sub(b, a);
  const t = ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1);
  return add(a, mul(ab, t));
}

/** Elbow flexion (degrees) that points the forearm at a drawing point, clamped to the range. */
export function flexionAt(p: Pt): number {
  const { min, max } = ELBOW_LIMITS.flexion;
  const dx = p.x - ELBOW_AT.x, dy = ELBOW_AT.y - p.y;
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = hanging down, 90 = forward
  if (deg < 0) deg = deg < -90 ? max : min; // behind the arm: stop at the nearer end
  return clamp(Math.round(deg), min, max);
}

/** Load after dragging the weight down by `dy` drawing units from a starting load. */
export function loadAfterDrag(start: number, dy: number): number {
  const { min, max, step } = ELBOW_LIMITS.load;
  return clamp(snap(start + dy / PX_PER_KG, step), min, max);
}

/**
 * Radius of the kettlebell for `kg`, drawing units. The diameter grows with the cube root of
 * the mass, as for real cast iron, but drawn about three quarters of real size so the
 * heaviest weight still fits under a hanging forearm.
 */
export function bellRadius(kg: number): number {
  return 0.5 * 0.062 * Math.cbrt(Math.max(kg, ELBOW_LIMITS.load.step)) * S;
}

/**
 * Newtons → drawing units. The scale is a round number chosen so that the largest
 * force over the whole flexion range, at this load and anatomy, still fits: it stays
 * put while the elbow moves and changes in steps only when the load or anatomy does.
 */
export function forceScale(p: ArmParams): number {
  let most = 1;
  for (let deg = ELBOW_LIMITS.flexion.min; deg <= ELBOW_LIMITS.flexion.max; deg += 5) {
    const r = elbow({ ...p, flexion: deg });
    most = Math.max(most, r.muscle, r.joint, r.weight, p.forearmWeight);
  }
  return niceFloor(ARROW_MAX / most);
}

/** A round force whose arrow is a comfortable length for the scale bar. */
export function scaleBar(scale: number): { newtons: number; length: number } {
  const newtons = niceFloor(130 / scale);
  return { newtons, length: newtons * scale };
}

/* ---------- the drawing ---------- */

export type FigureLayout = {
  elbow: Pt; hand: Pt; insertion: Pt; origin: Pt; centre: Pt; bell: Pt; bellR: number;
  scale: number; result: ElbowResult;
};

export function layout(p: ArmParams): FigureLayout {
  const result = elbow(p);
  const [ux, uy] = result.forearm;
  const along = (m: number) => toSvg(ux * m, uy * m);
  const hand = along(p.hand);
  const bellR = bellRadius(p.load);
  return {
    result,
    elbow: { ...ELBOW_AT },
    hand,
    insertion: along(p.insertion),
    origin: toSvg(0, p.origin),
    centre: along(p.forearmCentre),
    bell: { x: hand.x, y: hand.y + 0.042 * S + bellR },
    bellR,
    scale: forceScale(p),
  };
}

export function elbowFigure(p: ArmParams, o: FigureOptions): { nodes: SvgNode[]; layout: FigureLayout } {
  const L = layout(p);
  const { result: r, scale } = L;
  const { words: w, fmt } = o;
  const compact = !!o.compact;
  const nodes: SvgNode[] = [];
  const add_ = (k: string, tag: SvgNode['tag'], a: SvgNode['a'], text?: string, parent?: string) =>
    nodes.push({ k, tag, a, text, in: parent });
  /** Physical anchor → SVG text-anchor, given the text direction. */
  const anchor = (side: 'left' | 'right' | 'middle') =>
    side === 'middle' ? 'middle' : (side === 'left') !== !!o.rtl ? 'start' : 'end';
  const dir = o.rtl ? 'rtl' : 'ltr';
  const label = (k: string, at: Pt, side: 'left' | 'right' | 'middle', text: string, cls: string, show = true) =>
    add_(k, 'text', { x: at.x, y: at.y, 'text-anchor': anchor(side), direction: dir, class: cls, display: show ? undefined : 'none' }, text);

  const fu = unit(sub(L.hand, L.elbow)); // along the forearm, screen coordinates
  const fn = normal(fu); // across it (upper side when the forearm is level)
  const along = (m: number) => add(L.elbow, mul(fu, m * S));
  const wrist = along(p.hand - 0.06);
  const hasLoad = p.load > 0;

  /* -- reference lines behind everything: the load's line of action and the lever's baseline -- */
  const loadArrowLen = r.weight * scale;
  const bellBottom = L.bell.y + L.bellR * Math.cos((35 * Math.PI) / 180);
  const lowest = Math.max(L.elbow.y + 70, hasLoad ? bellBottom + loadArrowLen + (compact ? 10 : 46) : L.hand.y + 70, L.centre.y + p.forearmWeight * scale);
  // Under everything if there is room; otherwise just below the elbow, across the hanging forearm.
  const baseY = lowest + 26 <= VIEW.full.h - 30 ? lowest + 26 : L.elbow.y + 0.07 * S;
  add_('ref', 'g', { class: 'ef-ref' });
  add_('ref-elbow', 'line', { x1: L.elbow.x, y1: L.elbow.y + 50, x2: L.elbow.x, y2: baseY + 12 }, undefined, 'ref');
  add_('ref-load', 'line', { x1: L.hand.x, y1: L.hand.y, x2: L.hand.x, y2: baseY + (baseY > L.hand.y ? 12 : -12) }, undefined, 'ref');

  /* -- the kettlebell hangs from the fist; its handle goes behind the hand -- */
  const R = L.bellR;
  const bc = L.bell;
  const hw = Math.max(R * 0.62, 26); // half the handle's width
  const shoulderY = bc.y - R * 0.72;
  const handleTop = L.hand.y - 6;
  add_('bell', 'g', { class: `ef-bell${hasLoad ? '' : ' is-empty'}` });
  add_('bell-handle', 'path', {
    d: `M${f(bc.x - hw)} ${f(shoulderY)}C${f(bc.x - hw)} ${f(handleTop - 10)} ${f(bc.x + hw)} ${f(handleTop - 10)} ${f(bc.x + hw)} ${f(shoulderY)}`,
    class: 'ef-handle', display: hasLoad ? undefined : 'none',
  }, undefined, 'bell');
  const a35 = (35 * Math.PI) / 180;
  add_('bell-body', 'path', {
    d: hasLoad
      ? `M${f(bc.x - R * Math.sin(a35))} ${f(bc.y + R * Math.cos(a35))}A${f(R)} ${f(R)} 0 1 1 ${f(bc.x + R * Math.sin(a35))} ${f(bc.y + R * Math.cos(a35))}Z`
      : circlePath(bc, R),
    class: hasLoad ? 'ef-iron' : 'ef-ghost',
  }, undefined, 'bell');
  add_('bell-kg', 'text', {
    x: bc.x, y: bc.y + Math.min(R * 0.22, 10), 'text-anchor': 'middle', direction: dir, class: 'ef-kg',
    display: hasLoad && (!compact || R > 40) ? undefined : 'none',
    'font-size': f(clamp(R * 0.42, 18, 30) * (compact ? 1.25 : 1)),
  }, compact ? fmt.one(p.load) : `${fmt.one(p.load)} ${w.kg}`);

  /* -- skin: a union of simple shapes. Every outline is drawn first, then every fill on top,
        so only the outer edge of the union shows. -- */
  const m = (v: number) => v * S;
  const E = L.elbow;
  const shoulder = { x: E.x, y: E.y - m(0.32) };
  const angleDeg = (Math.atan2(fu.y, fu.x) * 180) / Math.PI;
  const skinParts: [string, string][] = [
    ['deltoid', ellipsePath({ x: shoulder.x + m(0.004), y: shoulder.y + m(0.03) }, m(0.054), m(0.07), 0)],
    ['upper', capsule(shoulder, m(0.048), E, m(0.037))],
    ['biceps', ellipsePath({ x: E.x + m(0.01), y: E.y - m(0.165) }, m(0.05), m(0.12), 0)],
    ['triceps', ellipsePath({ x: E.x - m(0.008), y: E.y - m(0.2) }, m(0.048), m(0.11), 0)],
    ['forearm', capsule(E, m(0.036), wrist, m(0.021))],
    ['flexors', ellipsePath(add(along(0.08), mul(fn, m(0.004))), m(0.09), m(0.041), angleDeg)],
    ['fist', capsule(add(wrist, mul(fu, m(0.014))), m(0.026), add(L.hand, mul(fu, m(0.024))), m(0.031))],
    ['thumb', capsule(add(add(wrist, mul(fu, m(0.034))), mul(fn, m(0.021))), m(0.009), add(add(L.hand, mul(fu, m(0.018))), mul(fn, m(0.024))), m(0.008))],
  ];
  add_('skin', 'g', { class: 'ef-skin' });
  for (const [k, d] of skinParts) add_(`skin-line-${k}`, 'path', { d, class: 'ef-skin-line' }, undefined, 'skin');
  for (const [k, d] of skinParts) add_(`skin-fill-${k}`, 'path', { d, class: 'ef-skin-fill' }, undefined, 'skin');
  // The folded fingers: a hairline across the fist.
  const k1 = add(add(L.hand, mul(fu, m(0.008))), mul(fn, m(0.022))), k2 = add(add(L.hand, mul(fu, m(0.008))), mul(fn, m(-0.026)));
  add_('skin-knuckle', 'path', { d: `M${P(k1)}Q${P(add(L.hand, mul(fu, m(0.034))))} ${P(k2)}`, class: 'ef-crease' }, undefined, 'skin');

  /* -- bones: humerus with its head and condyles, radius and ulna side by side -- */
  add_('bone', 'g', { class: 'ef-bone' });
  add_('bone-head', 'circle', { cx: shoulder.x - m(0.004), cy: shoulder.y, r: m(0.024) }, undefined, 'bone');
  add_('bone-humerus', 'path', { d: capsule(shoulder, m(0.011), { x: E.x, y: E.y - m(0.03) }, m(0.009)) }, undefined, 'bone');
  add_('bone-condyle', 'ellipse', { cx: E.x, cy: E.y - m(0.006), rx: m(0.021), ry: m(0.015) }, undefined, 'bone');
  add_('bone-ulna', 'path', { d: capsule(add(E, mul(fn, m(-0.006))), m(0.009), add(wrist, mul(fn, m(-0.006))), m(0.005)) }, undefined, 'bone');
  add_('bone-radius', 'path', { d: capsule(add(along(0.025), mul(fn, m(0.007))), m(0.006), add(wrist, mul(fn, m(0.007))), m(0.007)) }, undefined, 'bone');

  /* -- the equivalent flexor: tendon, belly, tendon -- */
  const O = L.origin, I = L.insertion;
  const mu = unit(sub(I, O)), mn = normal(mu);
  const ml = len(sub(I, O));
  const t1 = add(O, mul(mu, ml * 0.2)), t2 = add(O, mul(mu, ml * 0.8)), mid = add(O, mul(mu, ml * 0.5));
  const swell = 19 + 13 * clamp(r.muscle / 1500, 0, 1); // the belly fattens as it works harder
  const tw = 3.2;
  const muscleD = [
    `M${P(add(O, mul(mn, tw)))}`,
    `L${P(add(t1, mul(mn, tw)))}`,
    `Q${P(add(mid, mul(mn, swell * 2)))} ${P(add(t2, mul(mn, tw)))}`,
    `L${P(add(I, mul(mn, tw)))}`,
    `L${P(add(I, mul(mn, -tw)))}`,
    `L${P(add(t2, mul(mn, -tw)))}`,
    `Q${P(add(mid, mul(mn, -swell * 2)))} ${P(add(t1, mul(mn, -tw)))}`,
    `L${P(add(O, mul(mn, -tw)))}Z`,
  ].join('');
  add_('muscle', 'g', { class: 'ef-muscle' });
  add_('muscle-belly', 'path', { d: muscleD, class: 'ef-belly' }, undefined, 'muscle');
  for (const k of [-0.5, 0, 0.5])
    add_(`muscle-fibre-${k}`, 'path', { d: `M${P(t1)}Q${P(add(mid, mul(mn, swell * 2 * k)))} ${P(t2)}`, class: 'ef-fibre' }, undefined, 'muscle');
  add_('muscle-origin', 'circle', { cx: O.x, cy: O.y, r: 4.5, class: 'ef-attach' }, undefined, 'muscle');
  add_('muscle-insertion', 'circle', { cx: I.x, cy: I.y, r: 4.5, class: 'ef-attach' }, undefined, 'muscle');

  /* -- the pivot and the forearm's centre of gravity -- */
  add_('pivot', 'circle', { cx: L.elbow.x, cy: L.elbow.y, r: 7.5, class: 'ef-pivot' });
  const C = L.centre;
  add_('cg', 'g', { class: 'ef-cg' });
  add_('cg-ring', 'circle', { cx: C.x, cy: C.y, r: 8 }, undefined, 'cg');
  add_('cg-quarters', 'path', { d: `M${P(C)}L${f(C.x + 8)} ${f(C.y)}A8 8 0 0 0 ${f(C.x)} ${f(C.y - 8)}ZM${P(C)}L${f(C.x - 8)} ${f(C.y)}A8 8 0 0 0 ${f(C.x)} ${f(C.y + 8)}Z`, class: 'ef-cg-fill' }, undefined, 'cg');

  /* -- the flexion angle, from the line of the upper arm to the forearm -- */
  const deg = p.flexion;
  const ar = compact ? 78 : 92;
  const a0 = add(L.elbow, { x: 0, y: ar });
  const a1 = add(L.elbow, mul(fu, ar));
  add_('angle', 'g', { class: 'ef-angle' });
  add_('angle-ref', 'line', { x1: L.elbow.x, y1: L.elbow.y + 12, x2: L.elbow.x, y2: L.elbow.y + ar + 14 }, undefined, 'angle');
  add_('angle-arc', 'path', { d: `M${P(a0)}A${ar} ${ar} 0 0 0 ${P(a1)}` }, undefined, 'angle');
  const bis = (((deg / 2) * Math.PI) / 180);
  const atext = add(L.elbow, { x: Math.sin(bis) * (ar + 26), y: Math.cos(bis) * (ar + 26) + 8 });
  add_('angle-label', 'text', { x: atext.x, y: atext.y, 'text-anchor': 'middle', class: 'ef-angle-text', direction: 'ltr', display: deg < 25 ? 'none' : undefined }, `${fmt.whole(deg)}°`);

  /* -- lever arms as dimension lines -- */
  const F = foot(L.elbow, O, I);
  add_('dim', 'g', { class: 'ef-dim' });
  // The muscle's line of action, carried on past the insertion so the perpendicular lands on it.
  const beyond = add(F, mul(mu, 26));
  add_('dim-line-of-action', 'line', { x1: I.x, y1: I.y, x2: beyond.x, y2: beyond.y, class: 'ef-loa' }, undefined, 'dim');
  add_('dim-d', 'line', { x1: L.elbow.x, y1: L.elbow.y, x2: F.x, y2: F.y, class: 'ef-dim-line' }, undefined, 'dim');
  // Right-angle mark where the perpendicular meets the line of action.
  const dv = unit(sub(L.elbow, F));
  const q = 8;
  add_('dim-d-square', 'path', { d: `M${P(add(F, mul(mu, -q)))}L${P(add(add(F, mul(mu, -q)), mul(dv, q)))}L${P(add(F, mul(dv, q)))}`, class: 'ef-dim-thin' }, undefined, 'dim');
  // The load's horizontal distance, measured along a baseline under the drawing.
  const x0 = L.elbow.x, x1 = L.hand.x;
  const tick = (x: number) => `M${f(x)} ${f(baseY - 9)}L${f(x)} ${f(baseY + 9)}`;
  add_('dim-x', 'path', { d: `M${f(x0)} ${f(baseY)}L${f(x1)} ${f(baseY)}${tick(x0)}${tick(x1)}`, class: 'ef-dim-line' }, undefined, 'dim');

  const cm = (m: number) => `${fmt.fixed1(m * 100)} ${w.cm}`;
  const xP = p.hand * Math.abs(r.forearm[0]);
  // Letter for each lever arm, and in the full drawing its length.
  const dLabelAt = { x: L.elbow.x - 62, y: L.elbow.y + (deg < 60 ? -56 : 64) };
  add_('dim-d-leader', 'line', { x1: dLabelAt.x + 8, y1: dLabelAt.y + (deg < 60 ? 6 : -14), x2: (L.elbow.x + F.x) / 2, y2: (L.elbow.y + F.y) / 2, class: 'ef-dim-thin' }, undefined, 'dim');
  label('dim-d-sym', { x: dLabelAt.x, y: dLabelAt.y }, 'right', 'd', 'ef-sym ef-sym-dim');
  label('dim-d-val', { x: dLabelAt.x, y: dLabelAt.y + 26 }, 'right', cm(r.momentArm), 'ef-val ef-val-dim', !compact);
  const xMid = (x0 + x1) / 2;
  label('dim-x-sym', { x: xMid, y: baseY - 14 }, 'middle', 'x', 'ef-sym ef-sym-dim', x1 - x0 > 40);
  label('dim-x-val', { x: xMid, y: baseY + 30 }, 'middle', cm(xP), 'ef-val ef-val-dim', !compact);

  /* -- forces -- */
  const arrow = (k: string, from: Pt, dir: Pt, newtons: number, cls: string, show = true) => {
    const L_ = Math.max(newtons * scale, 0);
    const head = Math.min(compact ? 22 : 16, L_ * 0.6);
    const tip = add(from, mul(dir, L_));
    const base = add(from, mul(dir, L_ - head));
    const hn = normal(dir);
    const wing = head * 0.42;
    const visible = show && L_ > 0.5;
    add_(k, 'g', { class: `ef-force ${cls}`, display: visible ? undefined : 'none' });
    add_(`${k}-shaft`, 'line', { x1: from.x, y1: from.y, x2: base.x, y2: base.y }, undefined, k);
    add_(`${k}-head`, 'polygon', { points: `${P(tip)} ${P(add(base, mul(hn, wing)))} ${P(add(base, mul(hn, -wing)))}` }, undefined, k);
    return tip;
  };
  const N = (n: number) => `${fmt.whole(n)} ${w.N}`;
  const pull: Pt = { x: r.pull[0], y: -r.pull[1] };
  const react: Pt = unit({ x: r.reaction[0], y: -r.reaction[1] });
  const down: Pt = { x: 0, y: 1 };

  const mTip = arrow('force-m', I, pull, r.muscle, 'ef-f-muscle');
  const jTip = arrow('force-j', L.elbow, react, r.joint, 'ef-f-joint');
  const pFrom = { x: L.hand.x, y: bellBottom + 6 };
  const pTip = arrow('force-p', pFrom, down, r.weight, 'ef-f-load', hasLoad);
  const wTip = arrow('force-w', C, down, p.forearmWeight, 'ef-f-forearm');

  // Labels sit beside the arrow tips: the letter, then (full drawing only) the value under it.
  const tag = (k: string, at: Pt, side: 'left' | 'right', sym: string, value: string, cls: string, show = true) => {
    const x = clamp(at.x, VIEW.full.x + 20, VIEW.full.x + VIEW.full.w - 20);
    label(`${k}-sym`, { x, y: at.y }, side, sym, `ef-sym ${cls}`, show);
    label(`${k}-val`, { x, y: at.y + 25 }, side, value, `ef-val ${cls}`, show && !compact);
  };
  tag('label-m', { x: Math.max(mTip.x + 18, L.elbow.x + 0.07 * S), y: mTip.y + 22 }, 'left', 'M', N(r.muscle), 'ef-c-muscle');
  tag('label-j', { x: jTip.x + 16, y: jTip.y - 2 }, 'left', 'J', N(r.joint), 'ef-c-joint');
  tag('label-p', { x: pTip.x + 14, y: pTip.y - 4 }, 'left', 'P', N(r.weight), 'ef-c-load', hasLoad);
  // W's label: on the underside of a level forearm; beside the arrow, in the angle, when the forearm is raised.
  if (deg > 105) {
    tag('label-w', { x: wTip.x - 14, y: wTip.y + 4 }, 'right', 'W', N(p.forearmWeight), 'ef-c-forearm');
  } else {
    const under = mul(fn, -0.062 * S);
    const wAt = add(C, under);
    const wSide = under.x < -0.3 * len(under) ? 'right' : 'left';
    tag('label-w', { x: wAt.x + (wSide === 'left' ? 14 : -10), y: Math.max(wAt.y, C.y + 20) + 8 }, wSide, 'W', N(p.forearmWeight), 'ef-c-forearm');
  }

  /* -- legend, drawn into the plate -- */
  if (!compact) {
    const lx = o.rtl ? 975 : 680; // glyph start
    const gx = (x: number) => (o.rtl ? lx - x : lx + x);
    add_('legend', 'g', { class: 'ef-legend' });
    const rows: [string, string, string][] = [
      ['muscle', 'M', w.muscle], ['joint', 'J', w.joint], ['load', 'P', w.load], ['forearm', 'W', w.forearm],
    ];
    rows.forEach(([k, sym, text], i) => {
      const y = 70 + i * 40;
      const x0_ = gx(0), x1_ = gx(34);
      const dirx = o.rtl ? -1 : 1;
      add_(`legend-${k}-shaft`, 'line', { x1: x0_, y1: y, x2: x1_ - dirx * 10, y2: y, class: `ef-lg-${k}` }, undefined, 'legend');
      add_(`legend-${k}-head`, 'polygon', { points: `${f(x1_)} ${y} ${f(x1_ - dirx * 12)} ${y - 5} ${f(x1_ - dirx * 12)} ${y + 5}`, class: `ef-lg-${k}` }, undefined, 'legend');
      add_(`legend-${k}-sym`, 'text', { x: gx(48), y: y + 7, 'text-anchor': 'start', direction: dir, class: `ef-sym ef-lg-sym ef-c-${k}` }, sym, 'legend');
      add_(`legend-${k}-text`, 'text', { x: gx(78), y: y + 6, 'text-anchor': 'start', direction: dir, class: 'ef-lg-text' }, text, 'legend');
    });
    const yl = 70 + rows.length * 40;
    add_('legend-lever', 'path', { d: `M${f(gx(0))} ${yl}L${f(gx(34))} ${yl}M${f(gx(0))} ${yl - 7}L${f(gx(0))} ${yl + 7}M${f(gx(34))} ${yl - 7}L${f(gx(34))} ${yl + 7}`, class: 'ef-dim-line' }, undefined, 'legend');
    add_('legend-lever-sym', 'text', { x: gx(48), y: yl + 7, 'text-anchor': 'start', direction: dir, class: 'ef-sym ef-lg-sym ef-sym-dim' }, 'd, x', 'legend');
    add_('legend-lever-text', 'text', { x: gx(108), y: yl + 6, 'text-anchor': 'start', direction: dir, class: 'ef-lg-text' }, w.lever, 'legend');
    // Scale bar: how long a round number of newtons is drawn.
    const bar = scaleBar(scale);
    const ys = yl + 50;
    const b0 = gx(0), b1 = gx(bar.length);
    add_('legend-scale', 'path', { d: `M${f(b0)} ${ys}L${f(b1)} ${ys}M${f(b0)} ${ys - 6}L${f(b0)} ${ys + 6}M${f(b1)} ${ys - 6}L${f(b1)} ${ys + 6}`, class: 'ef-scale' }, undefined, 'legend');
    add_('legend-scale-text', 'text', { x: gx(bar.length + 12), y: ys + 6, 'text-anchor': 'start', direction: dir, class: 'ef-lg-text ef-scale-text' }, `${fmt.whole(bar.newtons)} ${w.N}`, 'legend');
  }

  /* -- what the pointer can take hold of -- */
  add_('grab-hand', 'circle', { cx: L.hand.x, cy: L.hand.y, r: compact ? 70 : 58, class: 'ef-grab ef-grab-hand', 'data-drag': 'hand' });
  add_('grab-bell', 'circle', { cx: bc.x, cy: bc.y, r: Math.max(R, 34), class: 'ef-grab ef-grab-bell', 'data-drag': 'bell' });

  return { nodes, layout: L };
}

/** The `viewBox` attribute for the full or compact drawing. */
export function viewBox(compact = false): string {
  const v = compact ? VIEW.compact : VIEW.full;
  return `${v.x} ${v.y} ${v.w} ${v.h}`;
}

/**
 * Wire pointer dragging onto a live figure: the hand sets the angle, the weight the load.
 * `get` reads the current values, `set` receives new ones. Returns a function that unhooks it.
 */
export function enableDrag(
  svg: SVGSVGElement,
  get: () => { flexion: number; load: number },
  set: (v: { flexion?: number; load?: number }) => void,
): () => void {
  let mode: 'hand' | 'bell' | null = null;
  let startY = 0, startLoad = 0;
  const point = (e: PointerEvent): Pt => {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: pt.x, y: pt.y };
  };
  const down = (e: PointerEvent) => {
    const target = (e.target as Element).closest('[data-drag]');
    if (!target) return;
    mode = target.getAttribute('data-drag') as 'hand' | 'bell';
    startY = point(e).y;
    startLoad = get().load;
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('is-dragging', `is-dragging-${mode}`);
    e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    if (!mode) return;
    const p = point(e);
    if (mode === 'hand') set({ flexion: flexionAt(p) });
    else set({ load: loadAfterDrag(startLoad, p.y - startY) });
  };
  const up = (e: PointerEvent) => {
    if (!mode) return;
    svg.classList.remove('is-dragging', `is-dragging-${mode}`);
    mode = null;
    if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
  };
  svg.addEventListener('pointerdown', down);
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  return () => {
    svg.removeEventListener('pointerdown', down);
    svg.removeEventListener('pointermove', move);
    svg.removeEventListener('pointerup', up);
    svg.removeEventListener('pointercancel', up);
  };
}
