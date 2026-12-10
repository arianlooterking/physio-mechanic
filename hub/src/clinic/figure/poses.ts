/**
 * The figure of every exercise in the library: the view, the starting position, the end position of what
 * moves (or, for a hold, only the held position), the props and the arrow. Read each exercise's steps in
 * ../data/exercises.ts next to its entry here: the figure shows those steps and nothing else.
 *
 * Angles are in degrees (see `Pose` in ./rig.ts for what each key means). Where a position is defined by
 * what touches what ("hands flat on the floor", "back against the wall"), the entry says so with `fit`
 * goals and the angles are solved, rather than tuned by eye.
 */
import {
  BODY, both, rotateAbout,
  type Chain, type Joint, type Part, type Pose, type PoseKey, type Skeleton, type V3, type View,
} from './rig';
import {
  PROP, band, chairToHold, tableAhead, tableUnder, frameEdge, rollUnder, seatUnder, stepUnder, strap, wallAt, weights, type Prop, type Shape,
} from './props';

/* ------------------------------------------------------------------ types */

/** A number, the height of a limb resting on the floor, or a value read off the body being fitted. */
export type Target = number | 'floor' | ((sk: Skeleton, start: Skeleton) => number);

/** What a fitted position must achieve: a joint at a coordinate, or at a distance from another joint. */
export type Goal = { j: Joint; x?: Target; y?: Target; z?: Target; near?: [Joint, number]; to?: (start: Skeleton) => V3; w?: number };

type ArrowBase = {
  /** The point whose path the arrow follows (or where a push starts). */
  at: Joint;
  /** Carry the point this far beyond `at`, away from `from` (so the arrow clears the limb). */
  from?: Joint;
  ext?: number;
  /** Shift on the page, drawing units. */
  off?: [number, number];
  /** Shorten (or, negative, lengthen) the arrow at its start and end, drawing units. */
  trim?: [number, number];
  /** Heads at both ends: a movement back and forth. */
  heads?: 1 | 2;
  /** Place a push or a loop at the end position instead of the start. */
  atEnd?: boolean;
  reverse?: boolean;
};
export type ArrowSpec =
  /** Along the moving point's path from the start to the end position. `bend` bows a straight path. */
  | (ArrowBase & { kind?: 'path'; bend?: number })
  /** A loop round the point: circles. Radii and angles on the page (0° is to the right, clockwise). */
  | (ArrowBase & { kind: 'circle'; r: [number, number]; startDeg?: number; sweepDeg?: number })
  /** A short straight push in a body-space direction: from the point (`onto`: towards it). */
  | (ArrowBase & { kind: 'push'; dir: V3; len?: number; gap?: number; onto?: boolean })
  /** For a pair: a short level arrow in the space between the two figures, at the height of `at`. */
  | (ArrowBase & { kind: 'between'; len?: number });

export type FigureSpec = {
  view?: Partial<View>;
  /** The starting (or held) position. */
  start: Pose;
  /** Solve some angles of the start so that goals are met. */
  startFit?: { vary: PoseKey[]; goals: Goal[] };
  /** The end position, as changes to the start. Absent for a hold. */
  end?: Pose;
  /** What is drawn in its end position. */
  move?: Part[];
  /** Joints that stay where they were (default: the pelvis); the end is moved to keep them. */
  keep?: Joint[];
  /** End angles adjusted so that `keep` holds and `endGoals` are met. */
  vary?: PoseKey[];
  endGoals?: Goal[];
  /** Lying on a mat (floor work). */
  mat?: boolean;
  props?: Prop[];
  arrows?: ArrowSpec[];
  /** Override which limbs count as far (drawn faint) or near. */
  far?: Chain[];
  near?: Chain[];
  /** Near limbs drawn as one with the trunk (an arm lying along the body), without a gap. */
  merge?: Chain[];
  /** Draw the end position behind the start (a whole body that moves: standing up, stepping up). */
  endBehind?: boolean;
  /**
   * Draw the end position beside the start instead of over it, this far to the right (body heights): for a
   * movement whose two positions would hide each other. The start is all ink; the end is a whole figure
   * with what moves in madder.
   */
  pair?: number;
  /** Nudge on the page, drawing units, after centring. */
  shift?: number;
  /** The finger exercises: a row of hand positions [knuckle, middle, end joint, thumb] instead of a body. */
  hand?: [number, number, number, number][];
};

/* ------------------------------------------------------------------ positions to start from */

const R = BODY.limbW / 2;

/** Standing at ease. */
const STAND: Pose = { ...both({ el: 6, pro: 70 }) };
/** Sitting upright on a chair, hands resting on the thighs. */
const SIT: Pose = { ...both({ hip: 90, kn: 90, sh: 20, el: 46, pro: 90 }) };
/** Lying on the back, legs straight, arms by the sides. */
const SUPINE: Pose = { pitch: -90, ...both({ an: -10, pro: 90 }) };
/** Lying on the back with the knees bent and the feet flat (crook lying). */
const CROOK: Pose = { ...SUPINE, ...both({ hip: 50, kn: 95, an: -45 }) };
/** Hands under the shoulders and knees under the hips, back flat. */
const FOURS: Pose = { pitch: 76, ...both({ hip: 76, kn: 90, an: -35, sh: 76, pro: 180, wr: -90 }) };
/** Lying on the right side, facing the viewer of the default view, head to the left of the page. */
const SIDE_LYING: Pose = { roll: 90, yaw: -90 };
/** Lying face down, legs straight, the feet pointed (knees and toes on the floor: see `proneLegs`). */
const PRONE: Pose = { pitch: 90, ...both({ an: -50, kn: 8 }) };
/** Radius of the small rolled towel under the knee. */
const QUAD_ROLL = 0.026;
/** Height of the spine line of a trunk lying on the mat. */
const ON_MAT = PROP.mat + BODY.trunkW / 2;
/** Share of the trunk's length above the middle of the back (for a bend that keeps the trunk's chord). */
const UPPER = BODY.thorax / (BODY.lumbar + BODY.thorax);

/** Goals: the feet flat on the floor. */
const flat = (...sides: ('R' | 'L')[]): Goal[] => sides.flatMap((s) => [{ j: `ankle${s}` as Joint, y: 'floor' as const }, { j: `toe${s}` as Joint, y: 'floor' as const }]);
/** Goals: lying face down, the trunk on the mat, knees and toes on the floor. */
const proneLegs: Goal[] = [
  { j: 'pelvis', y: ON_MAT, w: 4 }, { j: 'neckBase', y: ON_MAT, w: 4 }, { j: 'head', y: PROP.mat + BODY.headR },
  { j: 'kneeR', y: 'floor' }, { j: 'kneeL', y: 'floor' }, { j: 'toeR', y: 'floor' }, { j: 'toeL', y: 'floor' },
];
const handsFlat = (...sides: ('R' | 'L')[]): Goal[] => sides.flatMap((s) => [{ j: `wrist${s}` as Joint, y: 'floor' as const }, { j: `tip${s}` as Joint, y: 'floor' as const }]);

/** A point the top knee reaches when the knees open like a shell: turned about the line from hip to ankle. */
const shellKnee = (deg: number) => (s: Skeleton): V3 => {
  const a = rotateAbout(s.p.kneeL, s.p.hipL, s.p.ankleL, deg);
  const b = rotateAbout(s.p.kneeL, s.p.hipL, s.p.ankleL, -deg);
  return a[1] > b[1] ? a : b;
};

/** A towel roll under the upper back, at a fraction of the way from the pelvis to the neck. */
const rollUnderBack = (frac: number): Prop => (s) => {
  const { pelvis: a, mid: m, neckBase: b } = s.p;
  const t = frac;
  // Point on the drawn spine curve (quadratic through the mid-back).
  const c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, 2 * m[2] - (a[2] + b[2]) / 2];
  const q = (i: number) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i];
  const under = q(1) - BODY.trunkW / 2;
  const r = (under - PROP.mat) / 2;
  return [{ kind: 'ring', at: [q(0), PROP.mat + r, s.p.pelvis[2] + 0.06], r, curl: true } as Shape];
};

/** The band of a terminal knee extension: from a post in front, round the back of the knee. */
const bandRoundKnee = (side: 'R' | 'L', postAhead: number): Prop => (s, e) => {
  const k = s.p[`knee${side}`];
  const x = k[0] + postAhead;
  const out: Shape[] = [{ kind: 'line', pts: [[x, 0, s.p.pelvis[2] + 0.1], [x, k[1] + 0.12, s.p.pelvis[2] + 0.1]] }];
  const loop = (sk: Skeleton, move: boolean): Shape[] => {
    const kk = sk.p[`knee${side}`];
    const r = R + 0.006;
    const anchor: V3 = [x, k[1], kk[2]];
    // Two strands from the post to the top and bottom of the knee, and the loop behind it.
    const arc: V3[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI / 2 + (Math.PI * i) / 10;
      arc.push([kk[0] + Math.cos(a) * r, kk[1] + Math.sin(a) * r, kk[2]]);
    }
    return [
      { kind: 'line', pts: [anchor, arc[0]], move, front: true },
      { kind: 'line', pts: arc, move, front: true },
      { kind: 'line', pts: [arc[arc.length - 1], anchor], move, front: true },
    ];
  };
  out.push({ kind: 'ring', at: [x, k[1], k[2]], r: 0.009 });
  out.push(...loop(s, false));
  if (e) out.push(...loop(e, true));
  return out;
};

/* ------------------------------------------------------------------ the figures */

export const FIGURES: Record<string, FigureSpec> = {
  /* ---------------------------------------------------------------- neck and upper back */

  // Sitting tall; the head slides straight back (lower neck extends, top of the neck flexes: eyes stay level).
  'chin-tuck': {
    start: { ...SIT, neck: 20, head: -20 },
    end: { neck: -2, head: 2 },
    move: ['head'],
    props: [seatUnder()],
    arrows: [{ at: 'head', off: [0, -14], trim: [-5, -4] }],
  },

  // Sitting, arms by the sides; the shoulder blades draw back and a little down, taking the arms with them.
  'scapular-retraction': {
    start: { ...SIT, ...both({ sh: 4, el: 12, pro: 90, scap: 1.5 }) },
    end: both({ scap: -5, shrug: -1.5 }),
    move: ['armR', 'armL'],
    props: [seatUnder()],
    arrows: [{ at: 'shoulderR', off: [-2, -10], trim: [-5, -5] }],
  },

  // Crook lying with a rolled towel across the floor under the shoulder blades, hands behind the head
  // (elbows out to the sides, so the arms are short seen from the side); the upper back and head sink back
  // over the roll. The arms go with the head; only the back and head are drawn again.
  'thoracic-extension-towel': {
    mat: true,
    start: { ...CROOK, lum: 26, tho: 6, neck: 22, ...both({ sh: 150, shPlane: 20, shRot: 60, el: 125, pro: 90 }) },
    startFit: {
      vary: ['shR', 'shRPlane', 'shRRot', 'elR', 'shL', 'shLPlane', 'shLRot', 'elL', 'hipR', 'hipL', 'anR', 'anL'],
      goals: [
        { j: 'tipR', near: ['head', 0.035] }, { j: 'tipL', near: ['head', 0.035] }, { j: 'wristR', near: ['head', 0.08] }, { j: 'wristL', near: ['head', 0.08] },
        { j: 'tipR', z: 0.01 }, { j: 'tipL', z: -0.01 }, { j: 'elbowR', z: 0.3 }, { j: 'elbowL', z: -0.3 },
        { j: 'pelvis', y: ON_MAT }, ...flat('R', 'L'),
      ],
    },
    end: { tho: -50, neck: 10 },
    vary: ['tho'],
    endGoals: [{ j: 'head', y: PROP.mat + BODY.headR + 0.004 }],
    move: ['upperTrunk', 'head'],
    props: [rollUnderBack(0.56)],
    arrows: [{ at: 'head', from: 'neckBase', ext: 0.1, trim: [2, 1] }],
  },


  // Held, seen from the front: sitting, the right hand holding the edge of the seat; the head tilts to the
  // left, ear towards the shoulder.
  'upper-trapezius-stretch': {
    view: { az: 75, el: 6 },
    start: { ...SIT, shR: 10, shRPlane: 10, elR: 0, proR: 90 },
    end: { neckSide: -45 },
    move: ['head'],
    props: [seatUnder()],
    arrows: [{ at: 'head', from: 'neckBase', ext: 0.12, trim: [3, 2] }],
  },


  // Held, seen from the front: sitting, the right hand holding the edge of the seat; the head turns halfway
  // to the left and bows, nose towards the left armpit.
  'levator-scapulae-stretch': {
    view: { az: 60, el: 6 },
    start: { ...SIT, shR: 10, shRPlane: 10, elR: 0, proR: 90 },
    end: { neckTurn: -45, neck: 60, neckSide: -10, head: 25 },
    move: ['head'],
    props: [seatUnder()],
    arrows: [{ at: 'head', from: 'neckBase', ext: 0.08, trim: [3, 2] }],
  },


  /* ---------------------------------------------------------------- shoulder */

  // Bent forward at the hips, the good (left) hand leaning on a table, the sore arm hanging; it swings and
  // circles.
  'pendulum': {
    start: { pitch: 70, ...both({ hip: 70, kn: 14, an: 14 }), shR: 70, elR: 0, proR: 90, shL: 100, elL: 15, proL: 180, wrL: -60 },
    startFit: { vary: ['anR', 'anL', 'shL', 'elL'], goals: [...flat('R', 'L').map((g) => ({ ...g, w: 10 })), { j: 'wristL', y: 0.46 + R }, { j: 'wristL', x: (s) => s.p.tipR[0] + 0.15 }] },
    props: [tableAhead('wristL', (s) => s.p.tipR[0] + 0.07)],
    arrows: [{ kind: 'circle', at: 'tipR', r: [12, 4], off: [0, 3], startDeg: 160, sweepDeg: 300 }],
  },


  // Facing a wall, forearms on it at chest height; they slide up the wall.
  'wall-slide': {
    start: { ...STAND, ...both({ sh: 45, el: 110, pro: 90 }) },
    startFit: {
      vary: ['shR', 'elR', 'shL', 'elL'],
      goals: [{ j: 'elbowR', y: 0.65 }, { j: 'wristR', x: (s) => s.p.elbowR[0] }, { j: 'elbowL', y: 0.65 }, { j: 'wristL', x: (s) => s.p.elbowL[0] }],
    },
    end: both({ sh: 130, el: 60, shPlane: 50 }),
    vary: ['shR', 'shRPlane', 'shRRot', 'elR', 'shL', 'shLPlane', 'shLRot', 'elL'],
    endGoals: [
      { j: 'elbowR', y: 0.84 }, { j: 'elbowR', x: (_s, st) => st.p.elbowR[0] }, { j: 'wristR', x: (_s, st) => st.p.wristR[0] }, { j: 'tipR', x: (_s, st) => st.p.tipR[0] },
      { j: 'elbowL', y: 0.84 }, { j: 'elbowL', x: (_s, st) => st.p.elbowL[0] }, { j: 'wristL', x: (_s, st) => st.p.wristL[0] }, { j: 'tipL', x: (_s, st) => st.p.tipL[0] },
    ],
    move: ['armR', 'armL'],
    props: [wallAt('wristR', 'front')],
    arrows: [{ at: 'wristR', off: [-9, 0], trim: [1, 1] }],
  },



  // From the front and a little above: the elbow at the side, bent to a right angle; the forearm turns out
  // from the belly against a band tied to a door on the left.
  'band-external-rotation': {
    view: { az: 90, el: 22 },
    start: { ...STAND, shR: 4, shRPlane: 0, elR: 90, proR: 90, shRRot: -55 },
    end: { shRRot: 40 },
    move: ['forearmR', 'handR'],
    props: [band((s) => [s.p.elbowR[0] + 0.2, s.p.elbowR[1], s.p.pelvis[2] - 0.45], ['wristR'], { post: 'door' })],
    arrows: [{ at: 'tipR', from: 'elbowR', ext: 0.05, trim: [3, 2] }],
  },

  // A band looped round a post at waist height in front; arms straight forward, then elbows drawn back to
  // the sides.
  'band-row': {
    start: { ...STAND, ...both({ sh: 62, el: 0, pro: 90 }) },
    end: both({ sh: -22, el: 105, scap: -3 }),
    move: ['armR', 'armL'],
    props: [band((s) => [s.p.wristR[0] + 0.34, 0.5, s.p.pelvis[2]], ['wristR'], { post: 0.62 })],
    arrows: [{ at: 'tipR', off: [0, -6], trim: [3, 3] }],
  },

  // Seen from the front: the right arm comes across the chest and the left hand holds it just above the
  // elbow.
  'cross-body-stretch': {
    view: { az: 90, el: 8 },
    near: ['armR', 'armL'],
    start: { ...STAND },
    end: { shR: 92, shRPlane: 150, elR: 6, proR: 90, shL: 40, shLPlane: 120, elL: 100 },
    vary: ['shL', 'shLPlane', 'elL', 'shLRot'],
    endGoals: [{ j: 'tipL', near: ['elbowR', 0.03] }, { j: 'wristL', near: ['elbowR', 0.08] }, { j: 'elbowL', y: (_s, st) => st.p.pelvis[1] + 0.1 }],
    // The left upper arm stays by the side; its forearm comes up to hold the right arm.
    move: ['armR', 'forearmL', 'handL'],
    arrows: [{ kind: 'push', atEnd: true, at: 'elbowR', dir: [0, 0, -1], gap: -2, len: 12, off: [0, -9] }],
  },


  // Held, from the front and a little above: the elbow bent at the side, the back of the hand against a wall
  // on the right, pushing out into it.
  'isometric-external-rotation': {
    view: { az: 95, el: 20 },
    near: ['armR'],
    start: { ...STAND, shR: 3, shRPlane: 0, elR: 90, proR: 90, shRRot: 25 },
    props: [wallAt('tipR', 'right', R + 0.005)],
    arrows: [{ kind: 'push', at: 'tipR', dir: [0, 0, 1], gap: -2, len: 11, off: [0, -9] }],
  },


  // Held, from the front and a little above: the elbow bent at the side, the forearm turned a little out so
  // that the palm rests on the outer face of a door frame's jamb; it pushes in, towards the belly. (With the
  // jamb in front of the belly it would hide the arm in any view that shows the push.)
  'isometric-internal-rotation': {
    view: { az: 95, el: 20 },
    near: ['armR'],
    start: { ...STAND, shR: 3, shRPlane: 0, elR: 90, proR: 90, shRRot: 35 },
    props: [frameEdge('tipR', 'medial', 'R')],
    arrows: [{ kind: 'push', at: 'tipR', dir: [0, 0, -1], gap: 4, len: 11, onto: true, off: [0, -9] }],
  },



  // From the front and to the right: both arms rise, thumbs up, halfway between forward and sideways, to
  // shoulder height. The left arm is seen square on; the right one comes towards the eye, which is what
  // tells this plane from a raise straight out to the side.
  'scaption': {
    view: { az: 60, el: 8 },
    near: ['armR', 'armL'],
    start: { ...STAND, ...both({ sh: 4, shPlane: 35, el: 6, pro: 90 }) },
    end: both({ sh: 90, el: 4 }),
    move: ['armR', 'armL'],
    props: [weights('R', 'L')],
    arrows: [{ at: 'tipL', from: 'shoulderL', ext: 0.06, trim: [4, 3] }, { at: 'tipR', from: 'shoulderR', ext: 0.06, trim: [4, 3] }],
  },


  /* ---------------------------------------------------------------- elbow, wrist, hand */

  // Sitting at a table, the forearm resting on it palm down, the hand over the edge holding a weight;
  // the hand is lowered slowly from up to down.
  'eccentric-wrist-extension': {
    start: { ...SIT, shR: 50, elR: 40, proR: 180, wrR: -55 },
    startFit: { vary: ['shR', 'elR'], goals: [{ j: 'elbowR', y: (s) => s.p.wristR[1] }, { j: 'wristR', y: 0.47 }] },
    end: { wrR: 55 },
    move: ['handR'],
    props: [seatUnder(), tableUnder('elbowR', 'wristR'), weights('R')],
    arrows: [{ at: 'tipR', from: 'wristR', ext: 0.05, trim: [3, 2] }],
  },

  // Held: the arm straight out in front, palm up; the other hand bends the wrist back, fingers down.
  'wrist-flexor-stretch': {
    start: { ...STAND, shR: 88, elR: 0, proR: 0, wrR: -75, shL: 30, elL: 100 },
    startFit: { vary: ['shL', 'elL', 'wrL'], goals: [{ j: 'tipL', near: ['tipR', 0.02] }, { j: 'wristL', near: ['tipR', 0.075] }, { j: 'elbowL', y: (s) => s.p.shoulderL[1] - 0.16 }] },
    arrows: [{ kind: 'circle', at: 'wristR', r: [11, 11], startDeg: 30, sweepDeg: 75 }],
  },

  // Five hand positions in a row: straight, hook, full fist, tabletop, straight fist.
  'tendon-gliding': {
    start: {},
    hand: [
      [0, 0, 0, 0],
      [0, 95, 80, 0],
      [90, 100, 75, 1],
      [90, 0, 0, 0],
      [90, 105, 5, 1],
    ],
  },

  /* ---------------------------------------------------------------- lower back */

  // Crook lying: the small hollow of the lower back flattens onto the floor.
  'pelvic-tilt': {
    mat: true,
    start: { ...CROOK, lum: 28, tho: -38, neck: 8 },
    startFit: { vary: ['hipR', 'hipL', 'anR', 'anL'], goals: flat('R', 'L') },
    end: { lum: 0, tho: 0, neck: 0 },
    // The pelvis tips back as the hollow closes, so the whole back lies on the mat.
    vary: ['pitch'],
    endGoals: [{ j: 'mid', y: ON_MAT }, { j: 'neckBase', y: ON_MAT }],
    move: ['trunk'],
    // The flat back behind the arched one, so the hollow over the floor shows in madder.
    endBehind: true,
    merge: ['armR'],
    arrows: [{ kind: 'push', at: 'mid', dir: [0, -1, 0], onto: true, gap: 9, len: 9 }],
  },

  // Crook lying, arms by the sides; the hips lift to a straight line from shoulders to knees.
  'bridge': {
    mat: true,
    start: { ...CROOK },
    startFit: { vary: ['hipR', 'hipL', 'anR', 'anL'], goals: flat('R', 'L') },
    end: both({ hip: 0 }),
    keep: ['shoulderR', 'shoulderL', 'ankleR', 'ankleL'],
    vary: ['pitch', 'knR', 'knL', 'anR', 'anL', 'shR', 'shL', 'neck'],
    endGoals: [...flat('R', 'L'), { j: 'tipR', y: 'floor' }, { j: 'tipL', y: 'floor' }, { j: 'head', y: PROP.mat + BODY.headR }],
    move: ['trunk', 'thighR', 'thighL', 'shankR', 'shankL'],
    merge: ['armR'],
    arrows: [{ at: 'pelvis', off: [0, 8], trim: [3, 3], bend: -2 }],
  },

  // Hands and knees; one arm reaches forward and the opposite leg back, both level with the body.
  'bird-dog': {
    mat: true,
    start: { ...FOURS, neck: 16 },
    startFit: { vary: ['pitch', 'hipR', 'hipL', 'shR', 'shL'], goals: [...handsFlat('R', 'L'), { j: 'kneeR', y: 'floor' }, { j: 'kneeL', y: 'floor' }, { j: 'kneeR', x: (s) => s.p.hipR[0] }, { j: 'wristR', x: (s) => s.p.shoulderR[0] }] },
    end: { shR: 180, elR: 0, wrR: 0, hipL: 0, knL: 0, anL: -30 },
    move: ['armR', 'legL'],
    arrows: [{ at: 'tipR', from: 'wristR', ext: 0.06, trim: [3, 3] }, { at: 'toeL', from: 'ankleL', ext: 0.06, trim: [3, 3] }],
  },

  // On the back, arms up, hips and knees at right angles; one arm goes overhead and the opposite leg
  // straightens towards the floor.
  'dead-bug': {
    mat: true,
    start: { ...SUPINE, ...both({ sh: 90, el: 0, hip: 90, kn: 90, an: -10 }) },
    end: { shR: 165, hipL: 28, knL: 8, anL: -20 },
    move: ['armR', 'legL'],
    arrows: [{ at: 'tipR', from: 'wristR', ext: 0.06, trim: [5, 4] }, { at: 'ankleL', from: 'kneeL', ext: 0.09, trim: [4, 4] }],
  },

  // Held, seen from the front and a little to the head's side (so the forearm on the floor shows): on the
  // side, propped on the forearm, knees bent behind, the hips lifted to a straight line from head to knees.
  'side-plank-knees': {
    mat: true,
    view: { az: 25, el: 0 },
    near: ['armR', 'legR'],
    start: { ...SIDE_LYING, roll: 70, shR: 80, shRPlane: 0, elR: 90, ...both({ hip: 0, kn: 100, an: -10 }), shL: 15, shLPlane: 0, elL: 40 },
    startFit: {
      vary: ['roll', 'shR', 'shRPlane', 'shRRot', 'elR', 'shL', 'elL'],
      goals: [
        { j: 'kneeR', y: 'floor' }, { j: 'elbowR', y: 'floor' }, { j: 'wristR', y: 'floor' },
        { j: 'elbowR', x: (s) => s.p.shoulderR[0] }, { j: 'elbowR', z: (s) => s.p.shoulderR[2] },
        { j: 'tipL', near: ['hipL', 0.04] },
      ],
    },
    arrows: [{ kind: 'push', at: 'pelvis', dir: [0, 1, 0], onto: true, gap: 7, len: 12 }],
  },

  // Hands and knees, the two positions side by side (drawn over each other they make a ring): the back
  // rounded up with the head dropped (ink), then the back sunk with the head lifted a little (madder), back
  // and forth. The bend is the same either way, so shoulders and hips stay over hands and knees.
  'cat-camel': {
    mat: true,
    start: { ...FOURS, tho: 42, lum: -UPPER * 42, neck: 55, head: 10 },
    startFit: { vary: ['pitch', 'hipR', 'hipL', 'shR', 'shL'], goals: [...handsFlat('R', 'L'), { j: 'kneeR', y: 'floor' }, { j: 'kneeL', y: 'floor' }, { j: 'kneeR', x: (s) => s.p.hipR[0] }, { j: 'wristR', x: (s) => s.p.shoulderR[0] }] },
    end: { tho: -42, lum: UPPER * 42, neck: -28, head: -5 },
    // The arms hang from the shoulders, which turn with the upper back: they swing back to the hands.
    vary: ['shR', 'shL', 'wrR', 'wrL'],
    endGoals: [{ j: 'wristR', to: (s) => s.p.wristR, w: 10 }, { j: 'wristL', to: (s) => s.p.wristL, w: 10 }, { j: 'tipR', y: 'floor' }, { j: 'tipL', y: 'floor' }],
    move: ['trunk', 'head'],
    pair: 0.9,
    arrows: [{ kind: 'between', at: 'hipR', len: 14, heads: 2 }],
  },

  // Lying on the front, hands flat beside the shoulders, elbows up; the arms straighten and lift the chest,
  // the hips stay on the floor. The palms sit a little forward of the shoulder joint and out to the side,
  // where a forearm folded on a bent elbow can reach the floor; with the arms near straight and the hips
  // down, the lower back curves and the chest rises steeply, as it does in the real movement.
  'prone-press-up': {
    mat: true,
    // Upper arms out and up from the shoulders, elbows bent as far as they go, forearms down to the palms.
    start: { ...PRONE, ...both({ sh: 90, shPlane: -45, shRot: 75, el: 140, pro: 90, wr: -60 }) },
    startFit: { vary: ['neck', 'knR', 'knL', 'wrR', 'wrL'], goals: [...proneLegs, ...handsFlat('R', 'L')] },
    end: { lum: -45, tho: -15, neck: 30, head: 5, ...both({ sh: 45, shPlane: 80, shRot: 0, el: 15, pro: 90, wr: -80 }) },
    vary: ['lum', 'shR', 'shL', 'wrR', 'wrL'],
    endGoals: [{ j: 'wristR', to: (s) => s.p.wristR, w: 10 }, { j: 'wristL', to: (s) => s.p.wristL, w: 10 }, { j: 'tipR', y: 'floor' }, { j: 'tipL', y: 'floor' }],
    move: ['trunk', 'head', 'upperArmR', 'forearmR', 'upperArmL', 'forearmL'],
    arrows: [{ at: 'head', from: 'neckBase', ext: 0.09, trim: [3, 3], bend: -4 }],
  },

  /* ---------------------------------------------------------------- hip */

  // On the side, seen from the front: hips and knees bent, feet together; the top knee opens.
  'clamshell': {
    mat: true,
    view: { az: 0, el: 6 },
    near: ['armR', 'legR'],
    start: { ...SIDE_LYING, ...both({ hip: 45, kn: 95, an: -15 }), shR: 165, elR: 30, shL: 10, elL: 30 },
    startFit: { vary: ['shL', 'shLPlane', 'elL'], goals: [{ j: 'tipL', near: ['hipL', 0.03] }] },
    end: {},
    keep: ['pelvis'],
    vary: ['hipL', 'hipLPlane', 'hipLRot'],
    endGoals: [{ j: 'kneeL', to: shellKnee(45) }, { j: 'ankleL', to: (s) => s.p.ankleL }],
    move: ['thighL', 'shankL', 'footL'],
    arrows: [{ at: 'kneeL', from: 'ankleL', ext: 0.06, trim: [2, 2] }],
  },

  // On the side, the bottom knee bent, the top leg straight; it lifts, seen from the front.
  'side-lying-hip-abduction': {
    mat: true,
    view: { az: 0, el: 10 },
    near: ['armR', 'legR'],
    start: { ...SIDE_LYING, hipR: 40, knR: 80, hipL: -4, anL: -5, shR: 165, elR: 30, shL: 10, elL: 30 },
    startFit: { vary: ['shL', 'shLPlane', 'elL'], goals: [{ j: 'tipL', near: ['hipL', 0.03] }] },
    end: { hipL: 34, hipLPlane: -8 },
    move: ['legL'],
    arrows: [{ at: 'ankleL', from: 'kneeL', ext: 0.06, trim: [3, 3] }],
  },

  // Held: half-kneeling on a mat, the body upright and shifted forward over the front foot.
  'hip-flexor-stretch': {
    mat: true,
    start: { ...both({ el: 8, pro: 80 }), hipR: -16, knR: 95, anR: -40, hipL: 85, knL: 80 },
    startFit: { vary: ['knR', 'anR', 'hipL', 'knL', 'anL'], goals: [{ j: 'kneeR', y: 'floor' }, ...flat('L'), { j: 'toeR', y: 'floor' }] },
    arrows: [{ kind: 'push', at: 'pelvis', dir: [1, 0, 0], gap: 6, len: 11, off: [0, -16] }],
  },

  // Held: on the back, the other knee bent; a towel looped round the sole holds the straight leg up, the
  // hands drawing it gently towards the body.
  'hamstring-stretch': {
    mat: true,
    start: { ...CROOK, hipR: 80, knR: 4, anR: 10, ...both({ sh: 70, el: 30, pro: 90 }) },
    startFit: {
      vary: ['hipL', 'anL', 'shR', 'elR', 'shL', 'elL'],
      goals: [
        ...flat('L'), { j: 'pelvis', y: ON_MAT },
        { j: 'wristR', x: (s) => s.p.shoulderR[0] + 0.13 }, { j: 'wristL', x: (s) => s.p.shoulderL[0] + 0.13 },
        { j: 'wristR', y: (s) => s.p.shoulderR[1] + 0.2 }, { j: 'wristL', y: (s) => s.p.shoulderL[1] + 0.2 },
      ],
    },
    props: [strap('R')],
    arrows: [{ kind: 'circle', at: 'toeR', r: [15, 15], startDeg: -40, sweepDeg: -70, off: [-6, 6] }],
  },


  // From sitting near the front of a chair, arms crossed over the chest, leaning forward: stand up.
  'sit-to-stand': {
    start: { ...SIT, lum: 24, tho: 10, ...both({ hip: 100, kn: 100, sh: 30, el: 128, shRot: -70 }) },
    startFit: { vary: ['anR', 'anL'], goals: flat('R', 'L') },
    end: { lum: 0, tho: 0, ...both({ hip: 0, kn: 0, an: 0 }) },
    keep: ['ankleR', 'ankleL'],
    // The shins stay upright over the feet, so they are the same in both positions.
    move: ['trunk', 'head', 'thighR', 'thighL', 'armR', 'armL'],
    endBehind: true,
    props: [seatUnder(0.08)],
    arrows: [{ at: 'head', off: [-11, -2], trim: [3, 6] }],
  },

  /* ---------------------------------------------------------------- knee */

  // Lying on the back, a small rolled towel under the knee; the thigh tightens and the knee presses down
  // into the towel, straightening fully.
  'quad-set': {
    mat: true,
    start: { ...SUPINE, hipR: 8, knR: 18, anR: 0 },
    startFit: { vary: ['hipR', 'knR'], goals: [{ j: 'ankleR', y: 'floor' }, { j: 'kneeR', y: PROP.mat + 2 * QUAD_ROLL + R }] },
    end: { knR: 0, anR: -10 },
    vary: ['hipR'],
    endGoals: [{ j: 'ankleR', y: 'floor' }],
    move: ['legR'],
    merge: ['armR'],
    props: [rollUnder('kneeR', { r: QUAD_ROLL, dx: -0.004 })],
    arrows: [{ kind: 'push', at: 'kneeR', dir: [0, -1, 0], onto: true, gap: 5, len: 11 }],
  },


  // On the back, the other knee bent; the straight leg lifts to the height of the bent knee.
  'straight-leg-raise': {
    mat: true,
    start: { ...SUPINE, hipL: 50, knL: 95, anL: -45 },
    startFit: { vary: ['hipL', 'anL'], goals: flat('L') },
    end: { hipR: 30 },
    vary: ['hipR'],
    endGoals: [{ j: 'ankleR', y: (_s, st) => st.p.kneeL[1] }],
    move: ['legR'],
    merge: ['armR'],
    arrows: [{ at: 'ankleR', from: 'kneeR', ext: 0.08, trim: [3, 3] }],
  },

  // Standing, facing a post, a band behind the knee pulling it forward into a slight bend; it straightens.
  // The other foot is a little behind, so the straight leg shows between the two.
  'terminal-knee-extension': {
    start: { ...STAND, hipR: 18, knR: 36, hipL: -24 },
    startFit: { vary: ['anR', 'knL', 'anL'], goals: [...flat('R', 'L')] },
    end: { hipR: 0, knR: 0 },
    keep: ['ankleR', 'toeR'],
    vary: ['anR'],
    move: ['thighR', 'shankR'],
    // The straight leg in front, so it shows whole; the bent knee shows ahead of it.
    props: [bandRoundKnee('R', 0.3)],
    arrows: [{ at: 'kneeR', off: [2, -9] }],
  },

  // Facing a step, one foot on it; push up through that foot to stand on the step.
  'step-up': {
    start: { ...STAND, hipR: 52, knR: 66, hipL: -4 },
    startFit: { vary: ['hipR', 'knR', 'anR', 'anL'], goals: [{ j: 'ankleR', y: PROP.step + R }, { j: 'toeR', y: PROP.step + R }, { j: 'ankleR', x: (s) => s.p.pelvis[0] + 0.21 }, ...flat('L')] },
    end: { hipR: 0, knR: 0, anR: 0, hipL: 0, knL: 0, anL: 0 },
    keep: ['ankleR', 'toeR'],
    move: ['trunk', 'head', 'thighR', 'shankR', 'legL', 'armR', 'armL'],
    // The end in front: standing on the step, its legs cover the shin on the step.
    props: [stepUnder('R')],
    arrows: [{ at: 'pelvis', off: [-10, 0], trim: [5, 7], bend: 3 }],
  },

  // Held: back against the wall, feet a step out, knees a little bent; slide down the wall.
  'wall-sit': {
    start: { ...STAND, ...both({ hip: 55, kn: 55, el: 10 }) },
    startFit: { vary: ['anR', 'anL'], goals: flat('R', 'L') },
    props: [wallAt('pelvis', 'back', BODY.trunkW / 2)],
    arrows: [{ kind: 'push', at: 'neckBase', dir: [0, -1, 0], gap: -4, len: 14, off: [13, 2] }],
  },

  /* ---------------------------------------------------------------- ankle and foot */

  // On the back, legs straight: the feet pull up, then point away, back and forth.
  'ankle-pumps': {
    mat: true,
    start: { ...SUPINE, ...both({ an: 25 }) },
    end: both({ an: -40 }),
    move: ['footR', 'footL'],
    merge: ['armR'],
    arrows: [{ kind: 'circle', at: 'ankleR', r: [20, 20], startDeg: -88, sweepDeg: 68, heads: 2 }],
  },

  // Standing behind a chair, holding its back lightly; up onto the balls of the feet. The body rises with the
  // heels: the lower legs and feet are drawn again at the top.
  'calf-raise': {
    start: { ...STAND, ...both({ sh: 38, el: 50 }) },
    startFit: { vary: ['shR', 'elR', 'shL', 'elL'], goals: [{ j: 'wristR', y: PROP.backTop + R + 0.004 }, { j: 'wristL', y: PROP.backTop + R + 0.004 }, { j: 'wristR', x: (s) => s.p.pelvis[0] + 0.26 }, { j: 'wristL', x: (s) => s.p.pelvis[0] + 0.26 }] },
    end: both({ an: -38 }),
    keep: ['toeR', 'toeL'],
    move: ['shankR', 'footR', 'shankL', 'footL'],
    props: [chairToHold('wristR')],
    arrows: [{ kind: 'push', at: 'ankleR', dir: [0, 1, 0], gap: -6, len: 14, off: [-9, 0] }],
  },

  // Held: hands on the wall, the back leg straight with its heel down, the front knee bent, hips forward.
  'calf-stretch': {
    // The body leans forward in one line from the back heel to the head; the front knee bends over its foot.
    start: { pitch: 22, hipR: -2, anR: 20, hipL: 40, knL: 38, ...both({ sh: 70, el: 20, pro: 90 }) },
    startFit: {
      vary: ['anR', 'hipL', 'anL', 'shR', 'shL', 'elR', 'elL'],
      goals: [
        ...flat('R', 'L'),
        { j: 'ankleL', x: (s) => s.p.ankleR[0] + 0.31 },
        { j: 'tipR', x: (s) => s.p.toeL[0] + 0.24 }, { j: 'tipL', x: (s) => s.p.toeL[0] + 0.24 },
        { j: 'tipR', y: (s) => s.p.shoulderR[1] }, { j: 'tipL', y: (s) => s.p.shoulderL[1] },
      ],
    },
    props: [wallAt('tipR', 'front')],
    arrows: [{ kind: 'push', at: 'pelvis', dir: [1, 0, 0], gap: 7, len: 10 }],
  },

  // Standing behind a chair, a hand on its back; the weight shifts to one foot and the other lifts.
  'single-leg-balance': {
    start: { ...STAND, shL: 40, elL: 40, shR: 6 },
    startFit: { vary: ['shL', 'elL'], goals: [{ j: 'wristL', y: PROP.backTop + R + 0.004 }, { j: 'wristL', x: (s) => s.p.pelvis[0] + 0.24 }] },
    // The foot lifts behind, the knee bent, clear of the standing leg.
    end: { hipR: 8, knR: 85, anR: -20 },
    move: ['legR'],
    props: [chairToHold('wristL')],
    arrows: [{ at: 'ankleR', off: [-4, 4], trim: [3, 3] }],
  },
};
