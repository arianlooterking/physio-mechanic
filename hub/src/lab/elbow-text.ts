/**
 * The numbers the elbow page prints, as formatted strings: readouts and the two
 * equilibrium equations with the current values substituted. Pure, so the server and
 * the browser print exactly the same thing.
 */
import type { ElbowResult } from './elbow';
import type { ArmParams } from './elbow-figure';
import type { LabFormat } from './format';

export type Units = { N: string; cm: string };

/** Equations are set left to right with SI symbols in every language, like the letters in them. */
export const EQ_UNITS: Units = { N: 'N', cm: 'cm' };

export type Readouts = {
  muscle: string; joint: string; momentArm: string; moment: string; ratio: string | null;
  load: string; flexion: string; hand: string; insertion: string; forearmWeight: string;
};

export function readouts(p: ArmParams, r: ElbowResult, fmt: LabFormat): Readouts {
  return {
    muscle: fmt.whole(r.muscle),
    joint: fmt.whole(r.joint),
    momentArm: fmt.fixed1(r.momentArm * 100),
    moment: fmt.fixed1(r.moment),
    ratio: r.weight > 0 ? fmt.one(r.ratio) : null,
    load: fmt.one(p.load),
    flexion: fmt.whole(p.flexion),
    hand: fmt.whole(p.hand * 100),
    insertion: fmt.one(p.insertion * 100),
    forearmWeight: fmt.whole(p.forearmWeight),
  };
}

/** Every value in the two equations, keyed by its `data-eq` slot. */
export function equationValues(p: ArmParams, r: ElbowResult, fmt: LabFormat, u: Units): Record<string, string> {
  const xP = p.hand * Math.abs(r.forearm[0]);
  const xW = p.forearmCentre * Math.abs(r.forearm[0]);
  const N = (n: number) => `${fmt.whole(n)} ${u.N}`;
  const N1 = (n: number) => `${fmt.one(n)} ${u.N}`;
  const cm = (m: number) => `${fmt.fixed1(m * 100)} ${u.cm}`;
  const mx = r.muscle * r.pull[0], my = r.muscle * r.pull[1];
  return {
    d: cm(r.momentArm),
    P: N1(r.weight),
    xP: cm(xP),
    W: N1(p.forearmWeight),
    xW: cm(xW),
    sum: `${fmt.whole(r.moment * 100)} ${u.N}·${u.cm}`,
    M: N(r.muscle),
    Mx: N(mx),
    My: N(my),
    Jx: N(r.reaction[0]),
    Jy: N(r.reaction[1]),
    J: N(r.joint),
  };
}
