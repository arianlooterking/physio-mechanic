import { describe, expect, it } from 'vitest';
import { elbow } from '../src/lab/elbow';
import { resolve } from '../src/lab/elbow-figure';
import { EQ_UNITS, equationValues, readouts } from '../src/lab/elbow-text';
import { labFormat } from '../src/lab/format';

describe('printed values', () => {
  const p = resolve({ load: 5, flexion: 90 });
  const r = elbow(p);
  const fmt = labFormat('en-GB');

  it('formats the readouts', () => {
    const t = readouts(p, r, fmt);
    expect(t).toMatchObject({ muscle: '351', joint: '283', momentArm: '4.9', moment: '17.3', ratio: '7.2', load: '5', flexion: '90', hand: '30', insertion: '5', forearmWeight: '20' });
    expect(readouts(resolve({ load: 0, flexion: 90 }), elbow(resolve({ load: 0, flexion: 90 })), fmt).ratio).toBeNull();
  });

  it('substitutes numbers that satisfy both equations', () => {
    const e = equationValues(p, r, fmt, EQ_UNITS);
    expect(e).toMatchObject({ d: '4.9 cm', P: '49.1 N', xP: '30.0 cm', W: '20 N', xW: '13.0 cm', M: '351 N', J: '283 N' });
    expect(e.sum).toBe('1732 N·cm');
    expect(e.Jx).toBe('58 N');
    expect(e.Jy).toBe('-277 N');
    expect(e.My).toBe('346 N');
  });
});
