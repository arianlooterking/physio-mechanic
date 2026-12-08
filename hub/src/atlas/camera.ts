/**
 * The atlas's camera, as plain arithmetic: where it looks, how a drag turns it,
 * how the wheel zooms towards the pointer, and how far back it must stand to frame a structure.
 * Nothing here touches the page, so all of it is tested (tests/camera.test.ts).
 */
import { FOV_DEGREES } from './constants';

export type Vec3 = [number, number, number];

/** The camera orbits `target` at `radius` metres; angles are in degrees (az 0 = facing the body's front). */
export type View = { target: Vec3; radius: number; az: number; el: number };

export const LIMITS = {
  el: [-70, 85] as const,
  /** Near enough to read a nerve of the hand; far enough for the whole body on a small phone. */
  radius: [0.16, 12] as const,
  /** Degrees turned per pixel dragged. */
  turn: 0.32,
};

const RAD = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Metres covered by one CSS pixel at the distance of the target. */
export function metresPerPixel(radius: number, viewHeight: number): number {
  return (2 * radius * Math.tan((FOV_DEGREES / 2) * RAD)) / Math.max(1, viewHeight);
}

/** The camera's own right and up directions in the world. */
export function axes(az: number, el: number): { right: Vec3; up: Vec3 } {
  const a = az * RAD, e = el * RAD;
  return {
    right: [Math.cos(a), 0, -Math.sin(a)],
    up: [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)],
  };
}

/** Turn the camera: dragging right brings the body's side round, dragging down looks from above. */
export function orbit(view: View, dx: number, dy: number): View {
  return { ...view, az: wrap(view.az - dx * LIMITS.turn), el: clamp(view.el + dy * LIMITS.turn, LIMITS.el[0], LIMITS.el[1]) };
}

/** Slide the picture by a number of pixels (the body follows the pointer). */
export function pan(view: View, dx: number, dy: number, viewHeight: number, bounds?: { lo: Vec3; hi: Vec3 }): View {
  const m = metresPerPixel(view.radius, viewHeight);
  const { right, up } = axes(view.az, view.el);
  const target: Vec3 = [
    view.target[0] - right[0] * dx * m + up[0] * dy * m,
    view.target[1] - right[1] * dx * m + up[1] * dy * m,
    view.target[2] - right[2] * dx * m + up[2] * dy * m,
  ];
  return { ...view, target: bounds ? keepInside(target, bounds) : target };
}

/**
 * Zoom by `factor` (below 1 comes closer) while the point under the pointer stays put.
 * `px`, `py` are the pointer's distance from the centre of the picture, in pixels (right and down positive).
 */
export function zoomAt(view: View, factor: number, px: number, py: number, viewHeight: number, bounds?: { lo: Vec3; hi: Vec3 }): View {
  const radius = clamp(view.radius * factor, LIMITS.radius[0], LIMITS.radius[1]);
  const k = 1 - radius / view.radius;
  const m = metresPerPixel(view.radius, viewHeight);
  const { right, up } = axes(view.az, view.el);
  const target: Vec3 = [
    view.target[0] + (right[0] * px - up[0] * py) * m * k,
    view.target[1] + (right[1] * px - up[1] * py) * m * k,
    view.target[2] + (right[2] * px - up[2] * py) * m * k,
  ];
  return { ...view, radius, target: bounds ? keepInside(target, bounds) : target };
}

/**
 * How far back the camera stands so that a box `width` by `height` metres fits in the free
 * part of the picture (`free`, in pixels; the picture itself is `viewHeight` pixels tall).
 * `fill` is the share of the free area the box may take.
 */
export function frameBox(width: number, height: number, free: { width: number; height: number }, viewHeight: number, fill = 0.9): number {
  const tall = 2 * Math.tan((FOV_DEGREES / 2) * RAD);
  const perPixel = Math.max(width / Math.max(1, fill * free.width), height / Math.max(1, fill * free.height));
  return clamp((perPixel * viewHeight) / tall, LIMITS.radius[0] * 2, LIMITS.radius[1]);
}

/**
 * The azimuth from which a point on the body's surface faces the camera.
 * A point near the body's axis has no clear side, so the current azimuth is kept.
 */
export function facingAz(az: number, point: Vec3, axis: Vec3): number {
  const x = point[0] - axis[0], z = point[2] - axis[2];
  if (Math.hypot(x, z) < 0.035) return az;
  const outward = Math.atan2(x, z) / RAD;
  // Already looking at that side? Then do not swing the camera for nothing.
  return Math.abs(wrap(outward - az)) <= 75 ? az : outward;
}

/**
 * Which of several views to take. `seen[k]` says how much of the wanted structure view k shows;
 * view 0 is where the camera already is, and it is kept unless another shows clearly more.
 * Returns -1 when no view shows anything (the structure lies under others on every side).
 */
export function bestView(seen: readonly number[], keep = 0.6): number {
  let best = 0;
  for (let k = 1; k < seen.length; k++) if (seen[k] > seen[best]) best = k;
  if (seen[best] <= 0) return -1;
  return seen[0] >= seen[best] * keep ? 0 : best;
}

/** Blend two views; the turn takes the short way round. */
export function mix(a: View, b: View, t: number): View {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    target: [l(a.target[0], b.target[0]), l(a.target[1], b.target[1]), l(a.target[2], b.target[2])],
    // Distance is blended by ratio, so zooming feels even from far and from near.
    radius: a.radius * Math.pow(b.radius / a.radius, t),
    az: wrap(a.az + wrap(b.az - a.az) * t),
    el: l(a.el, b.el),
  };
}

/** An angle brought into -180..180. */
export function wrap(deg: number): number {
  const d = ((((deg + 180) % 360) + 360) % 360) - 180;
  return d === -180 ? 180 : d;
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function keepInside(p: Vec3, b: { lo: Vec3; hi: Vec3 }): Vec3 {
  const pad = 0.15;
  return [clamp(p[0], b.lo[0] - pad, b.hi[0] + pad), clamp(p[1], b.lo[1] - pad, b.hi[1] + pad), clamp(p[2], b.lo[2] - pad, b.hi[2] + pad)];
}
