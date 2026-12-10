import { describe, expect, it } from 'vitest';
import { elbow, forearmCentreFor, ELBOW_DEFAULTS, G } from '../src/lab/elbow';

describe('elbow model', () => {
  it('matches the hand calculation at 90° with a vertical muscle', () => {
    // With the origin very far up, the muscle pulls straight up and the classic result holds:
    // F = (W·L + Wf·Lf) / a
    const { hand, forearmWeight, forearmCentre, insertion } = ELBOW_DEFAULTS;
    const r = elbow({ load: 5, flexion: 90, origin: 1e6 });
    const expected = (5 * G * hand + forearmWeight * forearmCentre) / insertion;
    expect(r.muscle).toBeCloseTo(expected, 3);
    expect(r.joint).toBeCloseTo(expected - 5 * G - forearmWeight, 3);
  });

  it('reproduces the worked example in Nordin & Frankel, 4th ed., pp. 357–358', () => {
    // The book: flexor 5 cm from the joint and perpendicular to the forearm at 90°,
    // forearm and hand 20 N at 13 cm, load at 30 cm, 1 kg taken as 10 N.
    const book = { flexion: 90, origin: 1e6, insertion: 0.05, forearmWeight: 20, forearmCentre: 0.13, hand: 0.3 };
    const empty = elbow({ ...book, load: 0 });
    expect(empty.muscle).toBeCloseTo(52, 6);
    expect(empty.joint).toBeCloseTo(32, 6);
    const oneKilo = elbow({ ...book, load: 10 / G });
    expect(oneKilo.muscle).toBeCloseTo(112, 6);
    expect(oneKilo.joint).toBeCloseTo(82, 6);
  });

  it('uses the book’s proportions by default, with a muscle that pulls towards the humerus', () => {
    expect(ELBOW_DEFAULTS).toMatchObject({ hand: 0.3, forearmWeight: 20, forearmCentre: 0.13, insertion: 0.05 });
    const r = elbow({ load: 0, flexion: 90 });
    expect(r.momentArm * 100).toBeCloseTo(4.93, 2); // 5 cm × cos(atan(5/30))
    expect(r.muscle).toBeGreaterThan(52);
    expect(r.muscle).toBeLessThan(54);
  });

  it('keeps the forearm in equilibrium: moments and forces sum to zero', () => {
    for (const flexion of [20, 45, 90, 120, 145]) {
      const r = elbow({ load: 8, flexion });
      expect(r.muscle * r.momentArm).toBeCloseTo(r.moment, 9);
      expect(r.muscle).toBeGreaterThan(0);
      expect(r.joint).toBeGreaterThan(0);
      // Muscle + joint + both weights = 0, component by component.
      expect(r.muscle * r.pull[0] + r.reaction[0]).toBeCloseTo(0, 9);
      expect(r.muscle * r.pull[1] + r.reaction[1] - r.weight - ELBOW_DEFAULTS.forearmWeight).toBeCloseTo(0, 9);
      expect(Math.hypot(...r.reaction)).toBeCloseTo(r.joint, 9);
    }
  });

  it('asks several times the weight in the hand from the muscle', () => {
    const r = elbow({ load: 5, flexion: 90 });
    expect(r.ratio).toBeGreaterThan(6);
    expect(r.ratio).toBeLessThan(10);
  });

  it('still needs force to hold the forearm alone', () => {
    const r = elbow({ load: 0, flexion: 90 });
    expect(r.muscle).toBeGreaterThan(40);
    expect(r.ratio).toBe(Infinity);
  });

  it('scales linearly with the load on top of the forearm', () => {
    const a = elbow({ load: 0, flexion: 70 }), b = elbow({ load: 4, flexion: 70 }), c = elbow({ load: 8, flexion: 70 });
    expect(c.muscle - b.muscle).toBeCloseTo(b.muscle - a.muscle, 6);
  });

  it('makes the muscle force follow the muscle’s length alone', () => {
    // Both lever arms scale with the sine of the same angle, so F = M₉₀° · length / (insertion · origin).
    const { insertion, origin } = ELBOW_DEFAULTS;
    for (const flexion of [15, 60, 90, 140]) {
      const r = elbow({ load: 5, flexion });
      const t = ((180 - flexion) * Math.PI) / 180;
      const length = Math.hypot(insertion * Math.sin(t), origin - insertion * Math.cos(t));
      const level = 5 * G * ELBOW_DEFAULTS.hand + ELBOW_DEFAULTS.forearmWeight * ELBOW_DEFAULTS.forearmCentre;
      expect(r.muscle).toBeCloseTo((level * length) / (insertion * origin), 6);
    }
    expect(elbow({ load: 5, flexion: 15 }).muscle).toBeGreaterThan(elbow({ load: 5, flexion: 140 }).muscle);
  });

  it('moves the forearm’s centre of gravity with its length', () => {
    expect(forearmCentreFor(ELBOW_DEFAULTS.hand)).toBeCloseTo(ELBOW_DEFAULTS.forearmCentre, 12);
    expect(forearmCentreFor(0.4)).toBeCloseTo(0.4 * 13 / 30, 12);
  });
});
