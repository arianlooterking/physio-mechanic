import { FEATURES } from './registry';

/** Angle (0..180) of the i-th tool's mark on the dial: evenly spaced, centred in its slot. */
export function featureAngle(i: number, total = FEATURES.length): number {
  return Math.round((180 * (i + 0.5)) / total);
}

/** How far the cyan "live" arc reaches: the end of the last live tool's slot. */
export function liveAngle(): number {
  const last = FEATURES.map((f) => f.status).lastIndexOf('live');
  return last < 0 ? 0 : Math.round((180 * (last + 1)) / FEATURES.length);
}
