/**
 * The mannequin behind the exercise figures: an adult's proportions, joint angles in degrees, forward
 * kinematics and a parallel projection onto the page.
 *
 * The body is solved in three dimensions although every figure is flat, for three reasons: one pose can
 * be shown from the side (sagittal plane), from the front (frontal plane) or at an angle when the movement
 * turns about a vertical axis; lying, kneeling and four-point positions are the same body turned as a
 * whole; and which arm or leg is on the far side follows from the view instead of being decided by hand.
 *
 * World: x is forward of a body standing at rest, y is up, z is to that body's right; the floor is y = 0.
 * Lengths are fractions of standing height (H = 1). Pure functions, no DOM: the figures are drawn at build
 * time and in the browser alike.
 */

export type V3 = readonly [number, number, number];
/** A rotation, row-major. */
export type M3 = readonly [number, number, number, number, number, number, number, number, number];

/* ------------------------------------------------------------------ proportions */

/**
 * Segment lengths and drawing widths as fractions of standing height, rounded from the usual
 * anthropometric tables (Drillis and Contini, as tabulated by Winter, *Biomechanics and Motor Control of
 * Human Movement*): head about 1/7.5 of height, shoulder at 0.81, hip joint at 0.52, knee at 0.28.
 */
export const BODY = {
  /** Half the distance between the hip joint centres. */
  hipHalf: 0.05,
  /** Pelvis to mid-back, and mid-back to the base of the neck, along the spine. */
  lumbar: 0.13,
  thorax: 0.16,
  /** Half-width of the drawn trunk at the waist and at the shoulder line (seen from the front). */
  waistHalf: 0.055,
  chestHalf: 0.07,
  /** Shoulder joint centre, from the midline. */
  shoulderHalf: 0.115,
  /** Base of the neck to the top of the neck, and from there to the centre of the head (up, forward). */
  neck: 0.07,
  headUp: 0.05,
  headFwd: 0.012,
  headR: 0.065,
  upperArm: 0.186,
  forearm: 0.146,
  /** The hand is drawn as a short continuation of the forearm. */
  hand: 0.075,
  thigh: 0.24,
  shank: 0.25,
  /** The foot is a short stroke forward from the ankle. */
  foot: 0.1,
  /** Stroke widths: limbs, and the slightly heavier trunk. */
  limbW: 0.05,
  trunkW: 0.075,
} as const;

/* ------------------------------------------------------------------ small linear algebra */

const RAD = Math.PI / 180;

export const v = (x: number, y: number, z: number): V3 => [x, y, z];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function mul(a: M3, b: M3): M3 {
  const r = new Array<number>(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r as unknown as M3;
}

export const apply = (m: M3, p: V3): V3 => [
  m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
  m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
  m[6] * p[0] + m[7] * p[1] + m[8] * p[2],
];

export const I3: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export function rx(deg: number): M3 {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}
export function ry(deg: number): M3 {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}
export function rz(deg: number): M3 {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

/** Rotation of `p` about the axis through `a` and `b` by `deg` (right-hand rule). */
export function rotateAbout(p: V3, a: V3, b: V3, deg: number): V3 {
  const k = sub(b, a);
  const n = Math.hypot(...k) || 1;
  const [ux, uy, uz] = [k[0] / n, k[1] / n, k[2] / n];
  const [px, py, pz] = sub(p, a);
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  const d = ux * px + uy * py + uz * pz;
  const cr = [uy * pz - uz * py, uz * px - ux * pz, ux * py - uy * px];
  return add(a, [px * c + cr[0] * s + ux * d * (1 - c), py * c + cr[1] * s + uy * d * (1 - c), pz * c + cr[2] * s + uz * d * (1 - c)]);
}

/* ------------------------------------------------------------------ the pose */

/**
 * Every joint angle, in degrees, flat so that a pose is a short literal and two poses can be blended.
 * R and L are the body's right and left; with the default view the right side is the near side.
 *
 * - pitch, roll, yaw: the whole body. pitch leans it forward (90: face down, −90: on the back),
 *   roll tips the head towards the right side (90: lying on the right side), yaw turns it to its left.
 *   They are applied yaw, then roll, then pitch, each about the body's own axes.
 * - lum, tho, neck: flexion of the lower back, the upper back and the neck (extension is negative);
 *   …Side bends to the right, …Turn turns to the right. head: nodding at the top of the neck.
 * - scap: shoulder girdle forward (protraction, +) or back (retraction, −); shrug: up (+) or down (−);
 *   both in hundredths of body height.
 * - sh, hip: how far the arm or thigh is raised from hanging, in the plane given by …Plane
 *   (90, the default, is straight forward: flexion; 0 is out to the side: abduction; above 90 crosses
 *   the body). A negative angle in the forward plane is extension. …Rot is external rotation.
 * - el, kn: elbow and knee flexion. pro: forearm pronation from palm-forward. wr: wrist flexion
 *   (towards the palm). an: ankle dorsiflexion (toes up; pointing the foot is negative).
 */
export const POSE_KEYS = [
  'pitch', 'roll', 'yaw',
  'lum', 'lumSide', 'lumTurn', 'tho', 'thoSide', 'thoTurn', 'neck', 'neckSide', 'neckTurn', 'head',
  'scapR', 'shrugR', 'shR', 'shRPlane', 'shRRot', 'elR', 'proR', 'wrR',
  'scapL', 'shrugL', 'shL', 'shLPlane', 'shLRot', 'elL', 'proL', 'wrL',
  'hipR', 'hipRPlane', 'hipRRot', 'knR', 'anR',
  'hipL', 'hipLPlane', 'hipLRot', 'knL', 'anL',
] as const;
export type PoseKey = (typeof POSE_KEYS)[number];
export type Pose = Partial<Record<PoseKey, number>>;

const PLANE_KEYS = new Set<PoseKey>(['shRPlane', 'shLPlane', 'hipRPlane', 'hipLPlane']);
export const poseDefault = (k: PoseKey) => (PLANE_KEYS.has(k) ? 90 : 0);
export const poseValue = (p: Pose, k: PoseKey) => p[k] ?? poseDefault(k);

/** Blend two poses: t = 0 is `a`, t = 1 is `b`. */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const out: Pose = {};
  for (const k of POSE_KEYS) {
    const x = poseValue(a, k), y = poseValue(b, k);
    if (x !== poseDefault(k) || y !== poseDefault(k)) out[k] = x + (y - x) * t;
  }
  return out;
}

/** The same values for both sides: `both({ hip: 90, kn: 90 })` sets hipR, hipL, knR and knL. */
export function both(p: Partial<Record<'scap' | 'shrug' | 'sh' | 'shPlane' | 'shRot' | 'el' | 'pro' | 'wr' | 'hip' | 'hipPlane' | 'hipRot' | 'kn' | 'an', number>>): Pose {
  const out: Pose = {};
  for (const [k, val] of Object.entries(p)) {
    const m = /^(scap|shrug|sh|el|pro|wr|hip|kn|an)(Plane|Rot)?$/.exec(k);
    if (!m) continue;
    out[`${m[1]}R${m[2] ?? ''}` as PoseKey] = val;
    out[`${m[1]}L${m[2] ?? ''}` as PoseKey] = val;
  }
  return out;
}

/* ------------------------------------------------------------------ the skeleton */

export const JOINTS = [
  'pelvis', 'mid', 'neckBase', 'atlas', 'head',
  'waistR', 'waistL', 'chestR', 'chestL',
  'hipR', 'kneeR', 'ankleR', 'toeR', 'hipL', 'kneeL', 'ankleL', 'toeL',
  'shoulderR', 'elbowR', 'wristR', 'tipR', 'shoulderL', 'elbowL', 'wristL', 'tipL',
] as const;
export type Joint = (typeof JOINTS)[number];
export type Side = 'R' | 'L';

export type Skeleton = {
  p: Record<Joint, V3>;
  /** Direction across each palm (thumb side for a neutral grip): the axis of anything held. */
  grip: Record<Side, V3>;
};

/** Drawn segments, as joint pairs. The trunk is drawn as one shape; its halves can be picked out. */
export const SEGMENTS = {
  thighR: ['hipR', 'kneeR'], shankR: ['kneeR', 'ankleR'], footR: ['ankleR', 'toeR'],
  thighL: ['hipL', 'kneeL'], shankL: ['kneeL', 'ankleL'], footL: ['ankleL', 'toeL'],
  upperArmR: ['shoulderR', 'elbowR'], forearmR: ['elbowR', 'wristR'], handR: ['wristR', 'tipR'],
  upperArmL: ['shoulderL', 'elbowL'], forearmL: ['elbowL', 'wristL'], handL: ['wristL', 'tipL'],
  lowerTrunk: ['pelvis', 'mid'], upperTrunk: ['mid', 'neckBase'],
} as const satisfies Record<string, readonly [Joint, Joint]>;
export type Segment = keyof typeof SEGMENTS | 'head';

/** Limbs as chains, root first. */
export const CHAINS = {
  legR: ['thighR', 'shankR', 'footR'],
  legL: ['thighL', 'shankL', 'footL'],
  armR: ['upperArmR', 'forearmR', 'handR'],
  armL: ['upperArmL', 'forearmL', 'handL'],
} as const satisfies Record<string, readonly Segment[]>;
export type Chain = keyof typeof CHAINS;
/** What a figure may name as moving: a segment, a whole limb, or the whole trunk. */
export type Part = Segment | Chain | 'trunk';

export function expandParts(parts: readonly Part[]): Segment[] {
  const out = new Set<Segment>();
  for (const p of parts) {
    if (p === 'trunk') { out.add('lowerTrunk'); out.add('upperTrunk'); }
    else if (p in CHAINS) for (const s of CHAINS[p as Chain]) out.add(s);
    else out.add(p as Segment);
  }
  return [...out];
}

/**
 * Raise a limb from hanging: `elev` degrees in the plane `plane` (90 forward, 0 out to the side), then
 * turn it `rot` degrees outward about its own long axis. `s` is +1 for the right side, −1 for the left.
 */
function swing(s: number, elev: number, plane: number, rot: number): M3 {
  const a = s * (plane - 90);
  return mul(mul(mul(ry(a), rz(elev)), ry(-a)), ry(-s * rot));
}

/** Flexion (forward), then side bend (right), then turn (right), about the segment's own axes. */
const spine = (flex: number, side: number, turn: number): M3 => mul(mul(ry(-turn), rz(-flex)), rx(side));

/** Forward kinematics: every joint of the pose, with the pelvis at the origin. */
export function solve(pose: Pose): Skeleton {
  const q = (k: PoseKey) => poseValue(pose, k);
  const B = BODY;
  const R0 = mul(mul(ry(q('yaw')), rx(q('roll'))), rz(-q('pitch')));
  const pelvis: V3 = [0, 0, 0];
  const R1 = mul(R0, spine(q('lum'), q('lumSide'), q('lumTurn')));
  const mid = add(pelvis, apply(R1, [0, B.lumbar, 0]));
  const R2 = mul(R1, spine(q('tho'), q('thoSide'), q('thoTurn')));
  const neckBase = add(mid, apply(R2, [0, B.thorax, 0]));
  const R3 = mul(R2, spine(q('neck'), q('neckSide'), q('neckTurn')));
  const atlas = add(neckBase, apply(R3, [0, B.neck, 0]));
  const R4 = mul(R3, rz(-q('head')));
  const head = add(atlas, apply(R4, [B.headFwd, B.headUp, 0]));

  const p = { pelvis, mid, neckBase, atlas, head } as Record<Joint, V3>;
  p.waistR = add(mid, apply(R1, [0, 0, B.waistHalf]));
  p.waistL = add(mid, apply(R1, [0, 0, -B.waistHalf]));
  p.chestR = add(neckBase, apply(R2, [0, 0, B.chestHalf]));
  p.chestL = add(neckBase, apply(R2, [0, 0, -B.chestHalf]));
  const grip = {} as Record<Side, V3>;

  for (const side of ['R', 'L'] as const) {
    const s = side === 'R' ? 1 : -1;
    const k = (name: string) => q(`${name}${side}` as PoseKey);
    const kp = (name: string, suffix: string) => q(`${name}${side}${suffix}` as PoseKey);

    // Leg, from the pelvis.
    const hip = add(pelvis, apply(R0, [0, 0, s * B.hipHalf]));
    const Rh = mul(R0, swing(s, k('hip'), kp('hip', 'Plane'), kp('hip', 'Rot')));
    const knee = add(hip, apply(Rh, [0, -B.thigh, 0]));
    const Rk = mul(Rh, rz(-k('kn')));
    const ankle = add(knee, apply(Rk, [0, -B.shank, 0]));
    const Ra = mul(Rk, rz(k('an')));
    const toe = add(ankle, apply(Ra, [B.foot, 0, 0]));

    // Arm, from the upper back; the shoulder girdle can slide forward, back, up and down.
    const shoulder = add(neckBase, apply(R2, [k('scap') / 100, k('shrug') / 100, s * B.shoulderHalf]));
    const Rs = mul(R2, swing(s, k('sh'), kp('sh', 'Plane'), kp('sh', 'Rot')));
    const elbow = add(shoulder, apply(Rs, [0, -B.upperArm, 0]));
    const Re = mul(Rs, rz(k('el')));
    const wrist = add(elbow, apply(Re, [0, -B.forearm, 0]));
    const Rw = mul(mul(Re, ry(s * k('pro'))), rz(k('wr')));
    const tip = add(wrist, apply(Rw, [0, -B.hand, 0]));
    grip[side] = apply(Rw, [0, 0, s]);

    Object.assign(p, {
      [`hip${side}`]: hip, [`knee${side}`]: knee, [`ankle${side}`]: ankle, [`toe${side}`]: toe,
      [`shoulder${side}`]: shoulder, [`elbow${side}`]: elbow, [`wrist${side}`]: wrist, [`tip${side}`]: tip,
    });
  }
  return { p, grip };
}

export function translate(sk: Skeleton, d: V3): Skeleton {
  const p = {} as Record<Joint, V3>;
  for (const j of JOINTS) p[j] = add(sk.p[j], d);
  return { p, grip: sk.grip };
}

/** How far each joint's drawn outline reaches beyond the joint centre. */
export function jointRadius(j: Joint): number {
  if (j === 'head') return BODY.headR;
  if (j === 'pelvis' || j === 'mid' || j === 'neckBase' || j.startsWith('waist') || j.startsWith('chest')) return BODY.trunkW / 2;
  if (j === 'atlas') return 0;
  return BODY.limbW / 2;
}

/** Height of the lowest drawn edge of the body. */
export function lowest(sk: Skeleton): number {
  let m = Infinity;
  for (const j of JOINTS) if (j !== 'atlas') m = Math.min(m, sk.p[j][1] - jointRadius(j));
  return m;
}

/** Lift or lower the body until its lowest edge rests at `floor`. */
export const ground = (sk: Skeleton, floor = 0): Skeleton => translate(sk, [0, floor - lowest(sk), 0]);

/**
 * Move `b` so that the joints in `keep` sit, on average, where they are in `a` (the least-squares
 * translation). With one joint it is pinned exactly.
 */
export function align(b: Skeleton, a: Skeleton, keep: readonly Joint[]): Skeleton {
  if (!keep.length) return b;
  let d: V3 = [0, 0, 0];
  for (const j of keep) d = add(d, sub(a.p[j], b.p[j]));
  return translate(b, scale(d, 1 / keep.length));
}

/* ------------------------------------------------------------------ fitting */

/**
 * Adjust the angles named in `vary` until `cost` is as small as it gets: a pattern search from coarse to
 * fine steps, so that a figure can say "the hands stay on the floor" instead of carrying hand-tuned
 * angles. Deterministic: the same input always gives the same pose.
 */
export function fit(base: Pose, vary: readonly PoseKey[], cost: (p: Pose) => number): Pose {
  const p: Pose = { ...base };
  for (const k of vary) p[k] = poseValue(p, k);
  let best = cost(p);
  for (const step of [16, 8, 4, 2, 1, 0.5, 0.25, 0.1, 0.05]) {
    for (let round = 0; round < 60; round++) {
      let improved = false;
      for (const k of vary) {
        for (const dir of [1, -1]) {
          const old = p[k]!;
          p[k] = old + dir * step;
          const c = cost(p);
          if (c < best - 1e-12) { best = c; improved = true; break; }
          p[k] = old;
        }
      }
      if (!improved) break;
    }
  }
  for (const k of vary) p[k] = Math.round(p[k]! * 100) / 100;
  return p;
}

/* ------------------------------------------------------------------ the view */

/**
 * A parallel projection. `az` walks the eye round the body: 0 looks at its right side (the body faces
 * right on the page), 90 at its front, −90 at its back. `el` raises the eye to look down on it.
 */
export type View = { az: number; el: number };
export const SIDE: View = { az: 0, el: 0 };
export const FRONT: View = { az: 90, el: 0 };

/** Page position in body heights (x right, y up) and depth towards the eye. */
export type Projected = { x: number; y: number; z: number };

export function project(p: V3, view: View): Projected {
  const ca = Math.cos(view.az * RAD), sa = Math.sin(view.az * RAD);
  const ce = Math.cos(view.el * RAD), se = Math.sin(view.el * RAD);
  const x = p[0] * ca - p[2] * sa;
  const z = p[0] * sa + p[2] * ca;
  return { x, y: p[1] * ce - z * se, z: p[1] * se + z * ce };
}

/** The eye's direction (from the body towards the eye) in world space. */
export function eye(view: View): V3 {
  const ca = Math.cos(view.az * RAD), sa = Math.sin(view.az * RAD);
  const ce = Math.cos(view.el * RAD), se = Math.sin(view.el * RAD);
  return [sa * ce, se, ca * ce];
}

/* ------------------------------------------------------------------ the hand, for finger exercises */

/** Finger lengths as fractions of hand length: palm (wrist to knuckle), then the three phalanges. */
export const HAND = { palm: 0.45, proximal: 0.25, middle: 0.17, distal: 0.13 } as const;

/**
 * A finger seen from the side, flexing towards the palm (to the right on the page): the knuckle (MCP),
 * middle (PIP) and end (DIP) joints in degrees. Returns wrist, knuckle, middle, end joint and tip, in hand
 * lengths, y up, the wrist at the origin and the forearm pointing down.
 */
export function finger(mcp: number, pip: number, dip: number): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  let a = 90; // pointing up
  let at: [number, number] = [0, 0];
  const step = (len: number, bend: number) => {
    a -= bend;
    at = [at[0] + Math.cos(a * RAD) * len, at[1] + Math.sin(a * RAD) * len];
    pts.push(at);
  };
  step(HAND.palm, 0);
  step(HAND.proximal, mcp);
  step(HAND.middle, pip);
  step(HAND.distal, dip);
  return pts;
}
