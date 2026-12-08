/**
 * Holding a weight in the hand: a static, single-muscle model of the elbow.
 *
 * The upper arm hangs straight down. The forearm is held still at a flexion angle
 * (0° = arm straight, 90° = forearm level). One "equivalent flexor" stands in for
 * biceps, brachialis and brachioradialis: it runs from a point on the upper arm,
 * `origin` metres above the elbow, to a point on the forearm, `insertion` metres
 * from the elbow. Taking moments about the elbow gives the muscle force; the sum of
 * all forces on the forearm gives the force the joint surfaces carry.
 *
 * This is the textbook free-body problem, with the one refinement that the muscle's
 * moment arm changes with the angle. It ignores the other muscles, the triceps,
 * and movement (nothing accelerates).
 *
 * Default proportions follow the worked example in Nordin & Frankel, Basic Biomechanics
 * of the Musculoskeletal System, 4th ed., ch. 13, pp. 357–358: flexor insertion 5 cm from
 * the joint centre, forearm and hand 20 N acting 13 cm from it, load in the hand 30 cm
 * from it. The book takes the muscle to pull at right angles to the forearm at 90°; here
 * it pulls towards a point 30 cm up the humerus, so at 90° its moment arm is 4.9 cm, not
 * 5 cm, and it changes with the angle (see tests/elbow.test.ts for the book's numbers).
 */
export type ElbowInput = {
  /** Mass held in the hand, kg. */
  load: number;
  /** Elbow flexion, degrees: 0 = straight, 90 = forearm horizontal. Valid from about 10 to 150. */
  flexion: number;
  /** Elbow to the centre of the hand, m. */
  hand?: number;
  /** Weight of forearm and hand, N, and how far its centre of gravity is from the elbow, m. */
  forearmWeight?: number;
  forearmCentre?: number;
  /** Elbow to the muscle's attachment on the forearm, m. */
  insertion?: number;
  /** Elbow up to the muscle's attachment on the upper arm, m. */
  origin?: number;
};

export type ElbowResult = {
  /** Force in the equivalent elbow flexor, N. */
  muscle: number;
  /** Force between the joint surfaces, N. */
  joint: number;
  /** Perpendicular distance from the elbow to the muscle's line of pull, m. */
  momentArm: number;
  /** Turning effect of the load and the forearm about the elbow, N·m. */
  moment: number;
  /** Weight in the hand, N. */
  weight: number;
  /** muscle ÷ weight in the hand (Infinity when the hand is empty). */
  ratio: number;
  /** Unit vector of the muscle's pull on the forearm (x forward, y up) and of the forearm itself. */
  pull: [number, number];
  forearm: [number, number];
  /** Force the upper arm's joint surface exerts on the forearm, N (x forward, y up). */
  reaction: [number, number];
};

export const G = 9.81;

export const ELBOW_DEFAULTS = {
  hand: 0.3,
  forearmWeight: 20,
  forearmCentre: 0.13,
  insertion: 0.05,
  origin: 0.3,
} as const;

/** The ranges the simulation offers. Lengths in metres, weights in newtons. */
export const ELBOW_LIMITS = {
  load: { min: 0, max: 20, step: 0.5 },
  flexion: { min: 15, max: 140, step: 1 },
  hand: { min: 0.22, max: 0.4, step: 0.01 },
  insertion: { min: 0.02, max: 0.08, step: 0.005 },
  forearmWeight: { min: 10, max: 35, step: 1 },
} as const;

/**
 * Where the forearm's centre of gravity sits for a given hand distance, keeping the
 * proportion of the default arm (13 cm of 30 cm).
 */
export function forearmCentreFor(hand: number): number {
  return (hand * ELBOW_DEFAULTS.forearmCentre) / ELBOW_DEFAULTS.hand;
}

export function elbow(input: ElbowInput): ElbowResult {
  const p = { ...ELBOW_DEFAULTS, ...input };
  const theta = ((180 - p.flexion) * Math.PI) / 180; // angle between forearm and upper arm
  const forearm: [number, number] = [Math.sin(theta), Math.cos(theta)];
  const weight = p.load * G;

  // Muscle: from the insertion on the forearm to the origin on the upper arm.
  const ix = p.insertion * forearm[0], iy = p.insertion * forearm[1];
  const dx = -ix, dy = p.origin - iy;
  const length = Math.hypot(dx, dy);
  const pull: [number, number] = [dx / length, dy / length];
  const momentArm = Math.abs(ix * pull[1] - iy * pull[0]);

  // Gravity turns the forearm about the elbow with the horizontal distance of each weight.
  const moment = (weight * p.hand + p.forearmWeight * p.forearmCentre) * Math.abs(forearm[0]);
  const muscle = momentArm > 1e-9 ? moment / momentArm : 0;

  // The joint supplies whatever is left to keep the forearm still.
  const rx = -(muscle * pull[0]);
  const ry = -(muscle * pull[1] - weight - p.forearmWeight);
  const joint = Math.hypot(rx, ry);

  return {
    muscle, joint, momentArm, moment, weight,
    ratio: weight > 0 ? muscle / weight : Infinity,
    pull, forearm, reaction: [rx, ry],
  };
}
