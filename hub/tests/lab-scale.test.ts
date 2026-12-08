import { describe, expect, it } from 'vitest';
import { clamp, linear, niceFloor, niceStep, niceTicks, snap } from '../src/lab/scale';

describe('lab scales', () => {
  it('maps and inverts linearly, including reversed ranges', () => {
    const y = linear(0, 400, 300, 20);
    expect(y(0)).toBe(300);
    expect(y(400)).toBe(20);
    expect(y(200)).toBe(160);
    expect(y.invert(160)).toBe(200);
  });

  it('finds round numbers', () => {
    expect(niceFloor(0.746)).toBe(0.5);
    expect(niceFloor(5.5)).toBe(5);
    expect(niceFloor(199)).toBe(100);
    expect(niceFloor(0.0214)).toBe(0.02);
    expect(niceStep(0, 402, 4)).toBe(100);
    expect(niceStep(0, 1430, 4)).toBe(500);
  });

  it('makes ticks from zero that reach the top of the data', () => {
    expect(niceTicks(0, 402, 4)).toEqual({ ticks: [0, 100, 200, 300, 400, 500], top: 500, step: 100 });
    const t = niceTicks(0, 60, 4);
    expect(t.ticks[0]).toBe(0);
    expect(t.top).toBeGreaterThanOrEqual(60);
  });

  it('clamps and snaps without float noise', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(snap(2.26, 0.5)).toBe(2.5);
    expect(snap(0.1 + 0.2, 0.1)).toBe(0.3);
  });
});
