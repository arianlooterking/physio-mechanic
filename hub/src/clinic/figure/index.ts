/**
 * One small line figure for each exercise of the home-exercise library: the body in its starting
 * position in ink, the part that moves in its end position in madder, a thin madder arrow for the way it
 * goes, and the props as hairlines on a floor line.
 *
 * `exerciseFigure(id)` returns an `<svg>` string with a fixed viewBox (every figure the same size and the
 * same scale, so that a standing person is as tall in one as in the next), no width or height, and
 * `aria-hidden="true"`: the page gives the words. Styling is by class only (see `FIGURE_CSS`), with the
 * site's custom properties and `currentColor`, so a figure takes the colours of the surface it sits on.
 *
 * Where a limb passes in front of the trunk or another limb, the one behind is cut back by a hairline
 * gap (an SVG mask), as in a drawn pictogram. Mask ids are made from the exercise id; a page that shows the
 * same figure twice can pass `key` to keep them apart.
 */
import {
  BODY, CHAINS, SEGMENTS, align, blend, dist, expandParts, finger, fit, ground, jointRadius, poseValue, project, solve, translate,
  type Chain, type Joint, type Pose, type Segment, type Skeleton, type V3, type View,
} from './rig';
import { PROP, mat, type Shape } from './props';
import { FIGURES, type ArrowSpec, type FigureSpec, type Goal, type Target } from './poses';

export { FIGURES } from './poses';

/** The viewBox, shared by every figure. */
export const VIEW_W = 240;
export const VIEW_H = 150;
/** Drawing units per body height, and where the floor line runs. */
export const SCALE = 128;
export const FLOOR_Y = 143;
/** Hairline gap left around a limb that passes in front of another part. */
const GAP = 1.4;

const LIMB_W = BODY.limbW * SCALE;
const TRUNK_W = BODY.trunkW * SCALE;
const HEAD_R = BODY.headR * SCALE;
/** A part counts as moving when it ends up at least this far (drawing units) from where it started. */
export const MOVE_MIN = 1;

/**
 * The default look. Include once on a page; colours come from `currentColor` and the surface's
 * `--madder` and `--muted`.
 */
export const FIGURE_CSS = `
.fig { display: block; overflow: visible }
.fig-body, .fig-move { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: ${r1(LIMB_W)} }
.fig-body { stroke: currentColor }
.fig-move, .fig-arrow { stroke: var(--madder) }
.fig-body path, .fig-move path { stroke-width: ${r1(TRUNK_W)} }
.fig-body path, .fig-body circle { fill: currentColor }
.fig-move path, .fig-move circle { fill: var(--madder) }
.fig-body circle, .fig-move circle { stroke: none }
.fig-far { opacity: .35 }
.fig-move.fig-far { opacity: .55 }
.fig-arrow { fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round }
.fig-prop { fill: none; stroke: var(--muted); stroke-width: .8; stroke-linecap: round; stroke-linejoin: round }
.fig-prop.fig-move { stroke: var(--madder); stroke-width: .8 }
.fig-ground { fill: none; stroke: var(--muted); stroke-width: 1; stroke-linecap: round }
`.trim();

/* ------------------------------------------------------------------ numbers */

function r1(n: number): string {
  const v = Math.round(n * 10) / 10;
  return String(Object.is(v, -0) ? 0 : v);
}
type P2 = { x: number; y: number };
const P = (p: P2) => `${r1(p.x)} ${r1(p.y)}`;
const mid2 = (a: P2, b: P2): P2 => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const len2 = (a: P2, b: P2) => Math.hypot(a.x - b.x, a.y - b.y);

/* ------------------------------------------------------------------ solving a figure */

export type Solved = {
  id: string;
  spec: FigureSpec;
  view: View;
  start: Skeleton;
  end: Skeleton | null;
  startPose: Pose;
  endPose: Pose | null;
  /** Segments drawn in their end position. */
  moving: Segment[];
};

/** How far a set of goals is from being met (squared distances, body heights). */
function goalCost(goals: readonly Goal[], sk: Skeleton, start: Skeleton, floor: number): number {
  const val = (t: Target) => (t === 'floor' ? floor + BODY.limbW / 2 : typeof t === 'function' ? t(sk, start) : t);
  let c = 0;
  for (const g of goals) {
    const at = sk.p[g.j];
    const w = g.w ?? 1;
    if (g.x !== undefined) c += w * (at[0] - val(g.x)) ** 2;
    if (g.y !== undefined) c += w * (at[1] - val(g.y)) ** 2;
    if (g.z !== undefined) c += w * (at[2] - val(g.z)) ** 2;
    if (g.near) c += w * (dist(at, sk.p[g.near[0]]) - g.near[1]) ** 2;
    if (g.to) c += w * dist(at, g.to(start)) ** 2;
  }
  return c;
}

/** The height the body rests on: the mat for floor work, else the floor. */
export const floorOf = (spec: FigureSpec) => (spec.mat ? PROP.mat : 0);

export function solveFigure(id: string, spec: FigureSpec): Solved {
  const view: View = { az: spec.view?.az ?? 0, el: spec.view?.el ?? 0 };
  const floor = floorOf(spec);
  const place = (pose: Pose) => ground(solve(pose), floor);

  let startPose = spec.start;
  if (spec.startFit) {
    const { vary, goals } = spec.startFit;
    startPose = fit(spec.start, vary, (p) => {
      const sk = place(p);
      return goalCost(goals, sk, sk, floor);
    });
  }
  const start = place(startPose);

  let end: Skeleton | null = null;
  let endPose: Pose | null = null;
  if (spec.end) {
    const keep = spec.keep ?? ['pelvis'];
    const settle = (p: Pose) => align(solve(p), start, keep);
    endPose = { ...startPose, ...spec.end };
    if (spec.vary?.length) {
      const extra = spec.endGoals ?? [];
      endPose = fit(endPose, spec.vary, (p) => {
        const sk = settle(p);
        let c = 0;
        for (const j of keep) c += dist(sk.p[j], start.p[j]) ** 2;
        return c + goalCost(extra, sk, start, floor);
      });
    }
    end = settle(endPose);
    if (spec.pair) end = translate(end, [spec.pair, 0, 0]);
  }
  return { id, spec, view, start, end, startPose, endPose, moving: spec.end ? expandParts(spec.move ?? []) : [] };
}

/* ------------------------------------------------------------------ laying out on the page */

export type Layout = {
  solved: Solved;
  /** Page position of every joint, start and end. */
  start: Record<Joint, P2 & { z: number }>;
  end: Record<Joint, P2 & { z: number }> | null;
  toPage: (p: V3) => P2 & { z: number };
  /** As `toPage`, for props: a point on the floor lands on the floor line whatever its depth. */
  propToPage: (p: V3) => P2 & { z: number };
  floorY: number;
};

export function layoutFigure(solved: Solved): Layout {
  const { view } = solved;
  const raw = (p: V3) => project(p, view);
  const sks = solved.end ? [solved.start, solved.end] : [solved.start];
  // Vertical placement: seen level, the floor under the pelvis sits on the floor line. Seen from a little
  // above, the body touches the floor at points of different depth; the lowest of them on the page sits on
  // the line, and props that stand on the floor are carried down to it.
  const pv = solved.start.p.pelvis;
  let floorRef = raw([pv[0], 0, pv[2]]).y;
  if (view.el > 0) {
    floorRef = Infinity;
    for (const sk of sks) for (const j of Object.keys(sk.p) as Joint[]) if (j !== 'atlas') floorRef = Math.min(floorRef, raw(sk.p[j]).y - jointRadius(j));
  }
  // Horizontal placement: centre everything that is drawn.
  const xs: number[] = [];
  for (const sk of sks) for (const j of Object.keys(sk.p) as Joint[]) xs.push(raw(sk.p[j]).x);
  for (const sh of propShapes(solved)) for (const p of shapePoints(sh)) xs.push(raw(p).x);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const cx = VIEW_W / 2 - ((minX + maxX) / 2) * SCALE + (solved.spec.shift ?? 0);
  const toPage = (p: V3) => {
    const q = raw(p);
    return { x: cx + q.x * SCALE, y: FLOOR_Y - (q.y - floorRef) * SCALE, z: q.z * SCALE };
  };
  const propToPage = (p: V3) => {
    const q = toPage(p);
    return view.el > 0 && Math.abs(p[1]) < 1e-9 ? { ...q, y: FLOOR_Y } : q;
  };
  const map = (sk: Skeleton) => {
    const out = {} as Record<Joint, P2 & { z: number }>;
    for (const j of Object.keys(sk.p) as Joint[]) out[j] = toPage(sk.p[j]);
    return out;
  };
  return { solved, start: map(solved.start), end: solved.end ? map(solved.end) : null, toPage, propToPage, floorY: FLOOR_Y };
}

const propCache = new WeakMap<Solved, Shape[]>();
function propShapes(s: Solved): Shape[] {
  let out = propCache.get(s);
  if (!out) {
    out = [...(s.spec.mat ? [mat()] : []), ...(s.spec.props ?? [])].flatMap((f) => f(s.start, s.end, s.view));
    propCache.set(s, out);
  }
  return out;
}

function shapePoints(sh: Shape): V3[] {
  if (sh.kind === 'line') return sh.pts;
  return [sh.at];
}

/* ------------------------------------------------------------------ drawing */

type PageSk = Record<Joint, P2 & { z: number }>;

/** The trunk as a closed outline: hips, waist, chest, each edge a smooth curve through the waist. */
function trunkPath(p: PageSk, part: 'whole' | 'lower' | 'upper'): string {
  const ctrl = (a: P2, m: P2, b: P2): P2 => ({ x: 2 * m.x - (a.x + b.x) / 2, y: 2 * m.y - (a.y + b.y) / 2 });
  const cR = ctrl(p.hipR, p.waistR, p.chestR);
  const cL = ctrl(p.hipL, p.waistL, p.chestL);
  if (part === 'whole') return `M${P(p.hipR)}Q${P(cR)} ${P(p.chestR)}L${P(p.chestL)}Q${P(cL)} ${P(p.hipL)}Z`;
  if (part === 'lower') return `M${P(p.hipR)}Q${P(mid2(p.hipR, cR))} ${P(p.waistR)}L${P(p.waistL)}Q${P(mid2(p.hipL, cL))} ${P(p.hipL)}Z`;
  return `M${P(p.waistR)}Q${P(mid2(cR, p.chestR))} ${P(p.chestR)}L${P(p.chestL)}Q${P(mid2(cL, p.chestL))} ${P(p.waistL)}Z`;
}

const polyline = (pts: P2[]) => pts.map(P).join(' ');

/** Joints of a run of consecutive segments of one chain. */
function chainRuns(chain: Chain, segs: Set<Segment>): Joint[][] {
  const runs: Joint[][] = [];
  let cur: Joint[] = [];
  for (const s of CHAINS[chain]) {
    if (segs.has(s)) {
      const [a, b] = SEGMENTS[s as keyof typeof SEGMENTS];
      if (!cur.length) cur.push(a);
      cur.push(b);
    } else if (cur.length) { runs.push(cur); cur = []; }
  }
  if (cur.length) runs.push(cur);
  return runs;
}

const ALL_CHAINS = Object.keys(CHAINS) as Chain[];

/** Which limbs are on the far side for this view: their root lies well behind the other side's. */
function farChains(s: Solved, page: PageSk): Set<Chain> {
  const far = new Set<Chain>();
  const pairs: [Chain, Chain, Joint, Joint][] = [['armR', 'armL', 'shoulderR', 'shoulderL'], ['legR', 'legL', 'hipR', 'hipL']];
  for (const [r, l, jr, jl] of pairs) {
    const d = page[jr].z - page[jl].z;
    if (d > 3) far.add(l);
    else if (d < -3) far.add(r);
  }
  for (const c of s.spec.far ?? []) far.add(c);
  for (const c of s.spec.near ?? []) far.delete(c);
  return far;
}

/** Distance on the page from p to the segment ab. */
function segDist(p: P2, a: P2, b: P2): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
}

/**
 * An upper arm hanging along the trunk on the page (seen from the side, arms by the sides): it is drawn
 * as one with the trunk, since a gap would cut the trunk away.
 */
function alongTrunk(page: PageSk, c: 'armR' | 'armL'): boolean {
  const side = c === 'armR' ? 'R' : 'L';
  const elbow = page[`elbow${side}`];
  const d = Math.min(segDist(elbow, page.pelvis, page.mid), segDist(elbow, page.mid, page.neckBase));
  return d < (TRUNK_W + LIMB_W) / 2;
}

const meanZ = (page: PageSk, chain: Chain) => {
  let z = 0, n = 0;
  for (const s of CHAINS[chain]) for (const j of SEGMENTS[s as keyof typeof SEGMENTS]) { z += page[j].z; n++; }
  return z / n;
};

type Arrow = { d: string; pts: P2[] };

function sampleArrow(L: Layout, a: ArrowSpec): Arrow {
  const s = L.solved;
  const point = (sk: Skeleton): V3 => {
    const p = sk.p[a.at];
    if (!a.ext || !a.from) return p;
    const q = sk.p[a.from];
    const d = dist(p, q) || 1;
    return [p[0] + ((p[0] - q[0]) / d) * a.ext, p[1] + ((p[1] - q[1]) / d) * a.ext, p[2] + ((p[2] - q[2]) / d) * a.ext];
  };
  const off = a.off ?? [0, 0];
  let pts: P2[] = [];
  const at = a.atEnd && s.end ? s.end : s.start;
  if (a.kind === 'between') {
    // Midway between the two figures of a pair, level with a joint of the first.
    if (!L.end) return { d: '', pts: [] };
    const edge = (pg: PageSk, side: 1 | -1) => Math.max(...(Object.keys(pg) as Joint[]).map((j) => side * pg[j].x + jointRadius(j) * SCALE)) * side;
    const x0 = edge(L.start, 1), x1 = edge(L.end, -1);
    const c = (x0 + x1) / 2, h = (a.len ?? 14) / 2;
    const y = L.start[a.at].y + off[1];
    pts = [{ x: c - h + off[0], y }, { x: c + h + off[0], y }];
  } else if (a.kind === 'circle') {
    const c = L.toPage(point(at));
    const cx = c.x + off[0], cy = c.y + off[1];
    const [rx, ry] = a.r;
    const a0 = (a.startDeg ?? 200) * (Math.PI / 180);
    const sweep = (a.sweepDeg ?? 300) * (Math.PI / 180);
    for (let i = 0; i <= 40; i++) {
      const t = a0 + (sweep * i) / 40;
      pts.push({ x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) });
    }
  } else if (a.kind === 'push') {
    const o = point(at);
    const p = L.toPage(o);
    const q = L.toPage([o[0] + a.dir[0], o[1] + a.dir[1], o[2] + a.dir[2]]);
    const d = len2(p, q) || 1;
    const ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
    const gap = a.gap ?? 3, len = a.len ?? 10;
    const [l0, l1] = a.onto ? [-(gap + len), -gap] : [gap, gap + len];
    pts = [{ x: p.x + off[0] + ux * l0, y: p.y + off[1] + uy * l0 }, { x: p.x + off[0] + ux * l1, y: p.y + off[1] + uy * l1 }];
  } else {
    if (!s.end || !s.endPose) return { d: '', pts: [] };
    const keep = s.spec.keep ?? ['pelvis'];
    const n = 32;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const sk = align(solve(blend(s.startPose, s.endPose, t)), s.start, keep);
      const q = L.toPage(point(sk));
      pts.push({ x: q.x + off[0], y: q.y + off[1] });
    }
    if (a.bend) {
      const p0 = pts[0], p1 = pts[pts.length - 1];
      const d = len2(p0, p1) || 1;
      const nx = -(p1.y - p0.y) / d, ny = (p1.x - p0.x) / d;
      pts = pts.map((p, i) => {
        const k = Math.sin((Math.PI * i) / n) * a.bend!;
        return { x: p.x + nx * k, y: p.y + ny * k };
      });
    }
  }
  pts = trim(pts, a.trim?.[0] ?? 0, a.trim?.[1] ?? 0);
  if (a.reverse) pts.reverse();
  if (pts.length < 2) return { d: '', pts };
  let d = `M${pts.map(P).join('L')}`;
  d += head(pts[pts.length - 2], pts[pts.length - 1], pts);
  if (a.heads === 2) d += head(pts[1], pts[0], [...pts].reverse());
  return { d, pts };
}

/** Cut `a` units of length off the start and `b` off the end of a polyline. */
function trim(pts: P2[], a: number, b: number): P2[] {
  const cut = (ps: P2[], l: number) => {
    let left = l;
    for (let i = 1; i < ps.length; i++) {
      const s = len2(ps[i - 1], ps[i]);
      if (s >= left) {
        const t = left / (s || 1);
        return [{ x: ps[i - 1].x + (ps[i].x - ps[i - 1].x) * t, y: ps[i - 1].y + (ps[i].y - ps[i - 1].y) * t }, ...ps.slice(i)];
      }
      left -= s;
    }
    return ps.slice(-1);
  };
  const extend = (ps: P2[], l: number) => {
    const [p0, p1] = [ps[0], ps[1]];
    const d = len2(p0, p1) || 1;
    return [{ x: p0.x + ((p0.x - p1.x) / d) * l, y: p0.y + ((p0.y - p1.y) / d) * l }, ...ps.slice(1)];
  };
  let out = a > 0 ? cut(pts, a) : a < 0 ? extend(pts, -a) : pts;
  if (b > 0) out = cut([...out].reverse(), b).reverse();
  else if (b < 0) out = extend([...out].reverse(), -b).reverse();
  return out;
}

/** A small open arrowhead at `tip`, along the last few units of the path. */
function head(_prev: P2, tip: P2, pts: P2[]): string {
  // Direction from a point about 3.5 units back along the path, so curves get a well-aimed head.
  let back = pts[pts.length - 2];
  let acc = 0;
  for (let i = pts.length - 2; i >= 0; i--) {
    acc += len2(pts[i], pts[i + 1]);
    back = pts[i];
    if (acc >= 3.5) break;
  }
  const d = len2(back, tip) || 1;
  const ux = (tip.x - back.x) / d, uy = (tip.y - back.y) / d;
  const L = 5, W = 2.9;
  const a = { x: tip.x - ux * L + uy * W, y: tip.y - uy * L - ux * W };
  const b = { x: tip.x - ux * L - uy * W, y: tip.y - uy * L + ux * W };
  return `M${P(a)}L${P(tip)}L${P(b)}`;
}

/** Hairline props: one path per layer, so overlapping lines do not darken each other. */
function propPaths(L: Layout): { back: string; front: string; moved: string } {
  const out = { back: '', front: '', moved: '' };
  for (const sh of propShapes(L.solved)) {
    let d = '';
    if (sh.kind === 'line') {
      const pts = sh.pts.map((p) => L.propToPage(p));
      d = `M${pts.map(P).join('L')}${sh.closed ? 'Z' : ''}`;
    } else if (sh.kind === 'ring') {
      const c = L.propToPage(sh.at);
      const r = sh.r * SCALE;
      d = `M${r1(c.x - r)} ${r1(c.y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`;
      if (sh.curl) {
        const k = r * 0.45;
        d += `M${r1(c.x + k)} ${r1(c.y)}a${r1(k)} ${r1(k)} 0 1 1 ${r1(-k)} ${r1(-k)}`;
      }
    } else {
      const c = L.propToPage(sh.at);
      const half = 0.04;
      const a = L.propToPage([sh.at[0] - sh.axis[0] * half, sh.at[1] - sh.axis[1] * half, sh.at[2] - sh.axis[2] * half]);
      const b = L.propToPage([sh.at[0] + sh.axis[0] * half, sh.at[1] + sh.axis[1] * half, sh.at[2] + sh.axis[2] * half]);
      const l = len2(a, b);
      if (l < 2.5) {
        d = `M${r1(c.x - 3)} ${r1(c.y)}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`;
      } else {
        const ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
        const plate = (p: P2, k: number) => {
          const q = { x: p.x - ux * k, y: p.y - uy * k };
          const w = 3.2;
          return `M${P({ x: q.x + uy * w, y: q.y - ux * w })}L${P({ x: q.x - uy * w, y: q.y + ux * w })}`;
        };
        d = `M${P(a)}L${P(b)}${plate(a, -1.2)}${plate(a, -2.6)}${plate(b, 1.2)}${plate(b, 2.6)}`;
      }
    }
    const layer = 'move' in sh && sh.move ? 'moved' : sh.front ? 'front' : 'back';
    out[layer] += d;
  }
  return out;
}

const MASK_OPEN = (id: string) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${VIEW_W + 40}" height="${VIEW_H + 40}"><rect x="-20" y="-20" width="${VIEW_W + 40}" height="${VIEW_H + 40}" fill="#fff"/>`;

/** The pieces that cut a gap into what lies under them, as mask content (black hides). */
type Cutter = { kind: 'line'; pts: P2[]; w: number } | { kind: 'shape'; d: string; w: number } | { kind: 'disc'; c: P2; r: number };
function cutterMarkup(c: Cutter): string {
  if (c.kind === 'line') return `<polyline points="${polyline(c.pts)}" fill="none" stroke="#000" stroke-width="${r1(c.w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (c.kind === 'shape') return `<path d="${c.d}" fill="#000" stroke="#000" stroke-width="${r1(c.w)}" stroke-linejoin="round"/>`;
  return `<circle cx="${r1(c.c.x)}" cy="${r1(c.c.y)}" r="${r1(c.r)}" fill="#000"/>`;
}

type MaskFor = (cutters: Cutter[]) => string;

/**
 * One body: the start position from `page` in ink, and, if `endPage` is given, the moving parts in madder
 * from it. `behind` draws the madder behind the ink (a whole body that moves).
 */
function drawBody(s: Solved, page: PageSk, endPage: PageSk | null, behind: boolean, movedProps: string, maskFor: MaskFor): string[] {
  const far = farChains(s, page);
  const merged = new Set<Chain>((s.spec.merge ?? []).filter((c) => !far.has(c)));
  for (const c of ['armR', 'armL'] as const) if (!far.has(c) && alongTrunk(page, c)) merged.add(c);
  const moving = new Set(s.moving);

  // Near limbs, back to front; merged ones are drawn with the trunk.
  const near = ALL_CHAINS.filter((c) => !far.has(c) && !merged.has(c)).sort((a, b) => meanZ(page, a) - meanZ(page, b));
  const farList = ALL_CHAINS.filter((c) => far.has(c));

  // Madder: the moving parts in their end position.
  const madderNear: string[] = [];
  const madderFar: string[] = [];
  const madderCut: Cutter[] = [];
  if (endPage) {
    const lower = moving.has('lowerTrunk'), upper = moving.has('upperTrunk');
    if (lower || upper) {
      const d = trunkPath(endPage, lower && upper ? 'whole' : lower ? 'lower' : 'upper');
      madderNear.push(`<path d="${d}"/>`);
      madderCut.push({ kind: 'shape', d, w: TRUNK_W + 2 * GAP });
    }
    if (moving.has('head')) {
      madderNear.push(`<circle cx="${r1(endPage.head.x)}" cy="${r1(endPage.head.y)}" r="${r1(HEAD_R)}"/>`);
      madderCut.push({ kind: 'disc', c: endPage.head, r: HEAD_R + GAP });
    }
    for (const c of ALL_CHAINS) {
      for (const run of chainRuns(c, moving)) {
        const pts = run.map((j) => endPage[j]);
        const el = `<polyline points="${polyline(pts)}"/>`;
        if (far.has(c)) madderFar.push(el);
        else {
          madderNear.push(el);
          madderCut.push({ kind: 'line', pts, w: LIMB_W + 2 * GAP });
        }
      }
    }
  }

  const limbPts = (c: Chain) => [SEGMENTS[CHAINS[c][0] as keyof typeof SEGMENTS][0], ...CHAINS[c].map((sg) => SEGMENTS[sg as keyof typeof SEGMENTS][1])].map((j) => page[j as Joint]);
  const nearCut: Cutter[] = near.map((c) => ({ kind: 'line', pts: limbPts(c), w: LIMB_W + 2 * GAP }));
  const headCut: Cutter = { kind: 'disc', c: page.head, r: HEAD_R + GAP };

  // Masks: each layer is cut back where something in front of it passes over. When the end position is
  // drawn behind the start, the ink cuts the madder instead.
  const cutByMadder = behind ? [] : madderCut;
  const wrap = (mask: string, inner: string) => (mask ? `<g${mask}>${inner}</g>` : inner);

  const parts: string[] = [];
  if (behind && (madderNear.length || madderFar.length)) {
    const trunkD = trunkPath(page, 'whole');
    const inkCut: Cutter[] = [{ kind: 'shape', d: trunkD, w: TRUNK_W + 2 * GAP }, headCut, ...near.map((c) => ({ kind: 'line', pts: limbPts(c), w: LIMB_W + 2 * GAP }) as Cutter), ...[...merged].map((c) => ({ kind: 'line', pts: limbPts(c), w: LIMB_W + 2 * GAP }) as Cutter)];
    let m = '';
    if (madderFar.length) m += `<g class="fig-move fig-far">${madderFar.join('')}</g>`;
    if (madderNear.length) m += `<g class="fig-move">${madderNear.join('')}</g>`;
    if (movedProps) m = `<path class="fig-prop fig-move" d="${movedProps}"/>` + m;
    parts.push(wrap(maskFor(inkCut), m));
  }
  // Behind: the far limbs (faint), the trunk with any limb lying along it.
  let base = '';
  if (farList.length) base += `<g class="fig-body fig-far">${farList.map((c) => `<polyline points="${polyline(limbPts(c))}"/>`).join('')}</g>`;
  if (madderFar.length && !behind) base += `<g class="fig-move fig-far">${madderFar.join('')}</g>`;
  base += `<g class="fig-body">${[...merged].map((c) => `<polyline points="${polyline(limbPts(c))}"/>`).join('')}<path d="${trunkPath(page, 'whole')}"/></g>`;
  parts.push(wrap(maskFor([headCut, ...nearCut]), base));
  // The head, then the near limbs back to front.
  parts.push(wrap(maskFor([...nearCut, ...cutByMadder]), `<g class="fig-body"><circle cx="${r1(page.head.x)}" cy="${r1(page.head.y)}" r="${r1(HEAD_R)}"/></g>`));
  if (near.length) {
    const els = near.map((c, i) => wrap(maskFor([...nearCut.slice(i + 1), ...cutByMadder]), `<polyline points="${polyline(limbPts(c))}"/>`));
    parts.push(`<g class="fig-body">${els.join('')}</g>`);
  }
  if (!behind) {
    if (movedProps) parts.push(`<path class="fig-prop fig-move" d="${movedProps}"/>`);
    if (madderNear.length) parts.push(`<g class="fig-move">${madderNear.join('')}</g>`);
  }
  return parts;
}

const svgOpen = `<svg class="fig" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" aria-hidden="true" focusable="false">`;

export function renderFigure(L: Layout, key: string): string {
  const s = L.solved;
  if (s.spec.hand) return renderHand(s.spec);
  const masks: string[] = [];
  let n = 0;
  const maskFor: MaskFor = (cutters) => {
    if (!cutters.length) return '';
    const id = `fig-${key}-${n++}`;
    masks.push(`${MASK_OPEN(id)}${cutters.map(cutterMarkup).join('')}</mask>`);
    return ` mask="url(#${id})"`;
  };

  const props = propPaths(L);
  const arrows = (s.spec.arrows ?? []).map((a) => sampleArrow(L, a)).filter((a) => a.d);

  const parts: string[] = [];
  parts.push(`<path class="fig-ground" d="M8 ${r1(L.floorY)}H${VIEW_W - 8}"/>`);
  if (props.back) parts.push(`<path class="fig-prop" d="${props.back}"/>`);
  if (s.spec.pair && L.end) {
    // Two figures side by side: the start in ink, then the end with what moves in madder.
    parts.push(...drawBody(s, L.start, null, false, '', maskFor));
    parts.push(...drawBody(s, L.end, L.end, false, props.moved, maskFor));
  } else {
    parts.push(...drawBody(s, L.start, L.end, !!s.spec.endBehind, props.moved, maskFor));
  }
  if (props.front) parts.push(`<path class="fig-prop" d="${props.front}"/>`);
  for (const a of arrows) parts.push(`<path class="fig-arrow" d="${a.d}"/>`);

  return `${svgOpen}${masks.length ? `<defs>${masks.join('')}</defs>` : ''}${parts.join('')}</svg>`;
}

/* ------------------------------------------------------------------ the hand sequence */

/** Hand length in drawing units for the finger exercises (the one figure drawn larger than the body). */
export const HAND_SCALE = 72;
/** Length of forearm shown below the wrist, in hand lengths. */
const FOREARM_SHOWN = 0.7;

/** A finger position on the page: the points of the finger and the thumb, in hand lengths from the wrist. */
function handShape([mcp, pip, dip, fist]: [number, number, number, number]) {
  const pts = finger(mcp, pip, dip);
  // The thumb, from the base of the palm: alongside it, or folded across the curled fingers.
  const base: [number, number] = [0.05, 0.14];
  const ta = ((fist ? 62 : 24) * Math.PI) / 180;
  const tl = fist ? 0.3 : 0.32;
  const thumb: [number, number][] = [base, [base[0] + Math.sin(ta) * tl, base[1] + Math.cos(ta) * tl]];
  const reach = Math.max(...pts.map((q) => q[0]), thumb[1][0]);
  return { pts, thumb, reach, fist: !!fist };
}

/**
 * The finger exercises: the forearm upright with its elbow on a table, the hand seen from the thumb side,
 * one position after another from left to right, each placed just clear of the fingers before it. The first
 * is in ink; in the others the fingers (and the thumb, where it folds over them) are in madder.
 */
function renderHand(spec: FigureSpec): string {
  const shapes = spec.hand!.map(handShape);
  const L = HAND_SCALE;
  const table = FLOOR_Y;
  const wristY = table - FOREARM_SHOWN * L;
  // Room after each forearm: the fingers' reach, or an arrow's length, whichever is more.
  const step = shapes.map((sh) => Math.max(sh.reach * L + LIMB_W / 2 + TRUNK_W / 2 + 4, TRUNK_W + 24));
  const width = TRUNK_W / 2 + step.slice(0, -1).reduce((a, b) => a + b, 0) + shapes[shapes.length - 1].reach * L + LIMB_W / 2;
  const xs: number[] = [];
  let x = (VIEW_W - width) / 2 + TRUNK_W / 2;
  for (const d of step) { xs.push(x); x += d; }

  const body: string[] = [];
  const moved: string[] = [];
  const arrows: string[] = [];
  shapes.forEach((sh, i) => {
    const ox = xs[i];
    const to = ([px, py]: [number, number]): P2 => ({ x: ox + px * L, y: wristY - py * L });
    const pts = sh.pts.map(to);
    const elbow = { x: ox, y: table - TRUNK_W / 2 };
    // Forearm and palm, the heavier stroke; the fingers from the knuckle.
    body.push(`<path d="M${P(elbow)}L${P(pts[0])}L${P(pts[1])}"/>`);
    const fingers = `<polyline points="${polyline(pts.slice(1))}"/>`;
    const thumb = `<polyline points="${polyline(sh.thumb.map(to))}"/>`;
    if (i === 0) body.push(fingers, thumb);
    else {
      moved.push(fingers);
      (sh.fist ? moved : body).push(thumb);
    }
    if (i < shapes.length - 1) {
      // One length for every arrow, in the middle of the space between two forearms.
      const y = table - 8, c = (ox + xs[i + 1]) / 2;
      const ps = [{ x: c - 7, y }, { x: c + 7, y }];
      arrows.push(`<path class="fig-arrow" d="M${P(ps[0])}L${P(ps[1])}${head(ps[0], ps[1], ps)}"/>`);
    }
  });
  const tableLine = `<path class="fig-prop" d="M8 ${r1(table)}H${VIEW_W - 8}"/>`;
  return `${svgOpen}${tableLine}<g class="fig-body">${body.join('')}</g><g class="fig-move">${moved.join('')}</g>${arrows.join('')}</svg>`;
}

/* ------------------------------------------------------------------ public */

const solvedCache = new Map<string, Layout>();

/** The solved and laid-out figure for an exercise id (for tests and tools). */
export function figureLayout(id: string): Layout | null {
  const spec = FIGURES[id];
  if (!spec) return null;
  let L = solvedCache.get(id);
  if (!L) {
    L = layoutFigure(solveFigure(id, spec));
    solvedCache.set(id, L);
  }
  return L;
}

/**
 * The figure for an exercise, as an `<svg>` string, or null if the id has none. `key` (default: the id)
 * names the figure's masks; pass a different one when the same figure appears twice on a page.
 */
export function exerciseFigure(id: string, opts: { key?: string } = {}): string | null {
  const L = figureLayout(id);
  if (!L) return null;
  return renderFigure(L, (opts.key ?? id).replace(/[^a-zA-Z0-9_-]/g, '-'));
}

export { poseValue };
