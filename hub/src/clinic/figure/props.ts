/**
 * The things an exercise uses, drawn as hairlines in the body's own space (body heights, y up, the floor at
 * y = 0) so that they turn with the view and sit where the body touches them: the seat under the pelvis,
 * the wall at the back, the roll under the knee.
 *
 * A prop is a function of the solved body (start pose, and end pose when there is one) that returns
 * lines in three dimensions; ./index.ts projects them with the body.
 */
import { BODY, add, dist, eye, scale, sub, v, type Joint, type Skeleton, type V3, type View } from './rig';

/** Lines and rings in body space. `move`: belongs to the end position (drawn with the moving parts). */
export type Shape =
  | { kind: 'line'; pts: V3[]; closed?: boolean; move?: boolean; front?: boolean }
  /** A ring facing the eye (a ball, the end of a towel roll); `curl` adds the inner turn of a roll. */
  | { kind: 'ring'; at: V3; r: number; curl?: boolean; front?: boolean }
  /** A dumbbell: a bar across the palm with a plate at each end. */
  | { kind: 'bell'; at: V3; axis: V3; move?: boolean; front?: boolean };

export type Prop = (start: Skeleton, end: Skeleton | null, view: View) => Shape[];

/** Sizes, in body heights. */
export const PROP = {
  seat: 0.255,
  seatDepth: 0.23,
  seatWidth: 0.25,
  seatSlab: 0.022,
  backTop: 0.52,
  rail: 0.07,
  rake: 0.03,
  tableTop: 0.028,
  tableWidth: 0.45,
  mat: 0.012,
  matWidth: 0.34,
  step: 0.095,
  stepDepth: 0.2,
  stepWidth: 0.32,
  roll: 0.03,
  hatch: 0.032,
  wallHigh: 1.12,
  frameHigh: 1.04,
  jamb: 0.018,
} as const;

const R = BODY.limbW / 2;
const TR = BODY.trunkW / 2;

const line = (pts: V3[], extra: Partial<{ closed: boolean; move: boolean; front: boolean }> = {}): Shape => ({ kind: 'line', pts, ...extra });

/**
 * A box, drawing only the edges of the faces that turn towards the eye, so that it reads as solid.
 */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, view: View): Shape[] {
  const e = eye(view);
  const faces: [V3, V3[]][] = [
    [v(1, 0, 0), [v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1), v(x1, y0, z1)]],
    [v(-1, 0, 0), [v(x0, y0, z0), v(x0, y1, z0), v(x0, y1, z1), v(x0, y0, z1)]],
    [v(0, 1, 0), [v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1)]],
    [v(0, 0, 1), [v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)]],
    [v(0, 0, -1), [v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0)]],
  ];
  return faces.filter(([n]) => n[0] * e[0] + n[1] * e[1] + n[2] * e[2] > 1e-6).map(([, pts]) => line(pts, { closed: true }));
}

/* ------------------------------------------------------------------ table */

/**
 * A table: a top with some thickness on four legs. `x0`–`x1` is its length along the body's forward axis,
 * `top` the height of its upper surface, `zc` the middle of its width.
 */
export function tableAt(x0: number, x1: number, top: number, zc: number, view: View, width: number = PROP.tableWidth): Shape[] {
  const t = PROP.tableTop;
  const [a, b] = x0 < x1 ? [x0, x1] : [x1, x0];
  const z0 = zc - width / 2, z1 = zc + width / 2;
  const i = 0.02;
  const out = box(a, b, top - t, top, z0, z1, view);
  for (const x of [a + i, b - i]) for (const z of [z0 + i, z1 - i]) out.push(line([v(x, 0, z), v(x, top - t, z)]));
  return out;
}

/**
 * A small table under a forearm that rests on it, its edge at `edge` (where the hand goes over), reaching
 * back towards the body.
 */
export const tableUnder = (joint: Joint, edge: Joint): Prop => (s, _e, view) => {
  const top = s.p[joint][1] - R;
  const x1 = s.p[edge][0] + 0.004;
  const x0 = s.p[joint][0] - 0.1;
  return tableAt(x0, x1, top, s.p[joint][2], view, 0.3);
};

/** A table in front of the body, its top just under `hand` and its near edge at `near` (read off the body). */
export const tableAhead = (hand: Joint, near: (s: Skeleton) => number, length = 0.34): Prop => (s, _e, view) => {
  const top = s.p[hand][1] - R;
  const x0 = near(s);
  return tableAt(x0, x0 + length, top, s.p.pelvis[2], view, 0.3);
};

/* ------------------------------------------------------------------ floor work */

/** An exercise mat under a lying, kneeling or four-point body, a little longer than the body. */
export const mat = (): Prop => (s, e, view) => {
  let x0 = Infinity, x1 = -Infinity;
  for (const sk of e ? [s, e] : [s])
    for (const j of Object.keys(sk.p) as Joint[]) {
      if (sk.p[j][1] > 0.12) continue; // only what lies near the floor sets the mat's length
      x0 = Math.min(x0, sk.p[j][0]);
      x1 = Math.max(x1, sk.p[j][0]);
    }
  const zc = (s.p.hipR[2] + s.p.hipL[2]) / 2;
  const [a, b, z0, z1] = [x0 - 0.07, x1 + 0.07, zc - PROP.matWidth / 2, zc + PROP.matWidth / 2];
  // Seen from above the mat is left out: its top face would read as a box round the body.
  if (view.el > 0) return [];
  return box(a, b, -0.002, PROP.mat, z0, z1, view);
};

/* ------------------------------------------------------------------ chair */

/**
 * A plain chair: a seat with some thickness on four legs, and a back whose posts rise from the back legs,
 * leaning back a little, with a rail across the top. `front` is the middle of the seat's front edge;
 * `facing` +1 if someone sitting on it faces +x, −1 if it faces −x.
 */
export function chairAt(front: V3, facing: 1 | -1, view: View, seat: number = PROP.seat): Shape[] {
  const { seatDepth: d, seatWidth: w, backTop, seatSlab: t, rail } = PROP;
  const xf = front[0], xb = front[0] - facing * d;
  const z0 = front[2] - w / 2, z1 = front[2] + w / 2;
  const i = 0.014;
  const out: Shape[] = box(Math.min(xf, xb), Math.max(xf, xb), seat - t, seat, z0, z1, view);
  for (const x of [xf - facing * i, xb + facing * i]) for (const z of [z0 + i, z1 - i]) out.push(line([v(x, 0, z), v(x, seat - t, z)]));
  // The back: two posts carried up from the back legs, raked back a little, and a top rail.
  const xp = xb + facing * i;
  const xt = xp - facing * PROP.rake;
  for (const z of [z0 + i, z1 - i]) out.push(line([v(xp, seat, z), v(xt, backTop, z)]));
  const k = (backTop - rail - seat) / (backTop - seat);
  const xr = xp + (xt - xp) * k;
  out.push(...box(Math.min(xr, xt) - 0.006, Math.max(xr, xt) + 0.006, backTop - rail, backTop, z0 + i, z1 - i, view));
  return out;
}

/**
 * The chair the body sits on: seat under the pelvis, the back just behind the buttocks (or `back` further
 * behind, for sitting near the front of the seat).
 */
export const seatUnder = (back = 0.025): Prop => (s, _e, view) => {
  const y = s.p.pelvis[1] - TR;
  const front = v(s.p.pelvis[0] - TR - 0.012 - back + PROP.seatDepth, 0, s.p.pelvis[2]);
  return chairAt(front, 1, view, y);
};

/**
 * A chair to hold on to, its back towards the body and its top rail under `hand` (the chair is of the usual
 * size; the hand comes to the rail).
 */
export const chairToHold = (hand: Joint, dz = 0): Prop => (s, _e, view) => {
  const h = s.p[hand];
  // The chair faces away from the body; the top of its back, raked towards the body, is under the hand.
  const xb = h[0] + PROP.rake - 0.014;
  return chairAt(v(xb + PROP.seatDepth, 0, s.p.pelvis[2] + dz), 1, view);
};

/* ------------------------------------------------------------------ wall, door, post */

/**
 * A wall seen edge on, or a door frame's edge: a vertical line from the floor with a light hatch on the
 * wall's side. `x`, `z`: where it stands; `into`: the direction from the body into the wall.
 */
export function wallLine(x: number, z: number, into: V3, top: number = PROP.wallHigh): Shape[] {
  const out: Shape[] = [line([v(x, 0, z), v(x, top, z)])];
  const n = Math.hypot(...into) || 1;
  const d = scale(into, PROP.hatch / n);
  for (let y = 0.04; y < top - 0.02; y += 0.06) {
    const a = v(x, y, z);
    out.push(line([a, add(a, v(d[0], d[1] + PROP.hatch, d[2]))]));
  }
  return out;
}

/** A wall in front of the body (towards +x) touching `joint`, or behind it touching the back. */
export const wallAt = (joint: Joint, side: 'front' | 'back' | 'right' | 'left', gap = R): Prop => (s) => {
  const p = s.p[joint];
  if (side === 'front') return wallLine(p[0] + gap, s.p.pelvis[2], v(1, 0, 0));
  if (side === 'back') return wallLine(p[0] - gap, s.p.pelvis[2], v(-1, 0, 0));
  if (side === 'right') return wallLine(s.p.pelvis[0], p[2] + gap, v(0, 0, 1));
  return wallLine(s.p.pelvis[0], p[2] - gap, v(0, 0, -1));
};

/**
 * A door frame's jamb beside a hand, on its inner (`medial`) or outer side: the board's two edges, a
 * board's thickness apart, from the floor to above the head.
 */
export const frameEdge = (joint: Joint, toward: 'medial' | 'lateral', side: 'R' | 'L'): Prop => (s) => {
  const p = s.p[joint];
  const sgn = side === 'R' ? 1 : -1;
  const dz = toward === 'lateral' ? sgn : -sgn;
  const z0 = p[2] + dz * (R + 0.004), z1 = z0 + dz * PROP.jamb;
  const x = p[0];
  return [
    line([v(x, 0, z0), v(x, PROP.frameHigh, z0)]),
    line([v(x, 0, z1), v(x, PROP.frameHigh, z1)]),
  ];
};

/** A post (a table leg, a door's edge) standing on the floor at (x, z) up to `top`. */
export const post = (x: number, z: number, top: number): Shape[] => [line([v(x, 0, z), v(x, top, z)])];

/* ------------------------------------------------------------------ step */

/** A step under one foot: its top under the sole, its near edge a little behind the heel. */
export const stepUnder = (foot: 'R' | 'L'): Prop => (s, _e, view) => {
  const a = s.p[`ankle${foot}`];
  const top = a[1] - R;
  const x0 = a[0] - 0.05;
  const zc = s.p.pelvis[2];
  return box(x0, x0 + PROP.stepDepth + 0.08, -0.002, top, zc - PROP.stepWidth / 2, zc + PROP.stepWidth / 2, view);
};

/* ------------------------------------------------------------------ band */

/**
 * An elastic band from a fixed anchor to one or both hands (or to the back of a knee), with a small knot
 * at the anchor. Drawn again to the end position when the body moves.
 */
export const band = (anchor: (s: Skeleton) => V3, to: Joint[], opts: { post?: number | 'door'; along?: number } = {}): Prop => (s, e) => {
  const a = anchor(s);
  const out: Shape[] = [];
  if (opts.post === 'door') out.push(...wallLine(a[0] + 0.005, a[2], v(1, 0, 0)).slice(0, 1));
  else if (opts.post !== undefined) out.push(...post(a[0] + 0.005, a[2], opts.post));
  out.push({ kind: 'ring', at: a, r: 0.009 });
  const end = (sk: Skeleton, j: Joint): V3 => {
    if (!opts.along) return sk.p[j];
    // Behind a knee: the band wraps the back of the joint, half a limb's width behind it.
    return add(sk.p[j], v(-(R + 0.002), 0, 0));
  };
  for (const j of to) out.push(line([a, end(s, j)], { front: true }));
  if (e) for (const j of to) if (dist(e.p[j], s.p[j]) > 0.005) out.push(line([a, end(e, j)], { move: true, front: true }));
  return out;
};

/* ------------------------------------------------------------------ towel */

/** A rolled towel lying across the body, under `joint`, touching the floor and the drawn limb. */
export const rollUnder = (joint: Joint, opts: { r?: number; floor?: number; dx?: number } = {}): Prop => (s) => {
  const p = s.p[joint];
  const r = opts.r ?? PROP.roll;
  const floor = opts.floor ?? PROP.mat;
  return [{ kind: 'ring', at: v(p[0] + (opts.dx ?? 0), floor + r, s.p.pelvis[2] + 0.06), r, curl: true }];
};

/**
 * A towel looped round the sole of one foot, its ends held in both hands: a narrow strip from the hands to
 * the sole, closed across the sole.
 */
export const strap = (foot: 'R' | 'L', width = 0.016): Prop => (s, _e, view) => {
  const a = s.p[`ankle${foot}`], t = s.p[`toe${foot}`], k = s.p[`knee${foot}`];
  const along = sub(t, a);
  const n = Math.hypot(...along) || 1;
  const f = scale(along, 1 / n);
  // The sole faces the way the shin points (knee to ankle), square to the foot.
  const shin = sub(a, k);
  const d = shin[0] * f[0] + shin[1] * f[1] + shin[2] * f[2];
  const pl = sub(shin, scale(f, d));
  const pn = Math.hypot(...pl) || 1;
  const sole = add(add(a, scale(f, n * 0.5)), scale(pl, (R + 0.006) / pn));
  const hands = scale(add(s.p.wristR, s.p.wristL), 0.5);
  // Offsets square to the strip as seen.
  const dir = sub(sole, hands);
  const e = eye(view);
  const c: V3 = [dir[1] * e[2] - dir[2] * e[1], dir[2] * e[0] - dir[0] * e[2], dir[0] * e[1] - dir[1] * e[0]];
  const cn = Math.hypot(...c) || 1;
  const o = scale(c, width / 2 / cn);
  const along2 = scale(f, width / 2);
  return [
    line([add(hands, o), add(sole, add(o, along2)), add(sole, sub(along2, o)), sub(hands, o)], { front: true }),
  ];
};

/* ------------------------------------------------------------------ weights */

/** A small dumbbell in each named hand, its bar across the palm. Follows the hand to its end position. */
export const weights = (...sides: ('R' | 'L')[]): Prop => (s, e) => {
  const out: Shape[] = [];
  for (const side of sides) {
    const at = (sk: Skeleton) => add(sk.p[`wrist${side}`], scale(sub(sk.p[`tip${side}`], sk.p[`wrist${side}`]), 0.45));
    out.push({ kind: 'bell', at: at(s), axis: s.grip[side], front: true });
    if (e && dist(e.p[`tip${side}`], s.p[`tip${side}`]) > 0.005) out.push({ kind: 'bell', at: at(e), axis: e.grip[side], move: true, front: true });
  }
  return out;
};

/** A ball (not used by the present library; kept so that one can be added without new drawing code). */
export const ball = (at: V3, r = 0.06): Prop => () => [{ kind: 'ring', at, r }];
