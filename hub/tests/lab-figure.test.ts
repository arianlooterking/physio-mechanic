import { describe, expect, it } from 'vitest';
import { elbow, ELBOW_LIMITS } from '../src/lab/elbow';
import {
  ARROW_MAX, ELBOW_AT, S, bellRadius, capsule, elbowFigure, flexionAt, foot, forceScale, layout, loadAfterDrag, resolve, scaleBar, toSvg, viewBox,
} from '../src/lab/elbow-figure';
import { labFormat } from '../src/lab/format';
import { toSvgString } from '../src/lab/svg';

const words = { muscle: 'Muscle force', joint: 'Joint force', load: 'Load', forearm: 'Forearm', lever: 'Lever arms', angle: 'Flexion', N: 'N', cm: 'cm', kg: 'kg' };
const fmt = labFormat('en-GB');

describe('elbow drawing geometry', () => {
  it('puts model points in drawing units with y down', () => {
    expect(toSvg(0, 0)).toEqual(ELBOW_AT);
    expect(toSvg(0.1, 0.1)).toEqual({ x: ELBOW_AT.x + 0.1 * S, y: ELBOW_AT.y - 0.1 * S });
  });

  it('lays the forearm level at 90° and the hand where the model says', () => {
    const L = layout(resolve({ load: 5, flexion: 90 }));
    expect(L.hand.y).toBeCloseTo(ELBOW_AT.y, 9);
    expect(L.hand.x).toBeCloseTo(ELBOW_AT.x + 0.3 * S, 9);
    expect(L.bell.x).toBeCloseTo(L.hand.x, 9);
    expect(L.bell.y).toBeGreaterThan(L.hand.y);
  });

  it('turns a pointer position back into an elbow angle', () => {
    expect(flexionAt({ x: ELBOW_AT.x + 100, y: ELBOW_AT.y })).toBe(90);
    expect(flexionAt({ x: ELBOW_AT.x + 100, y: ELBOW_AT.y - 100 })).toBe(135);
    expect(flexionAt({ x: ELBOW_AT.x + 10, y: ELBOW_AT.y + 200 })).toBe(ELBOW_LIMITS.flexion.min);
    expect(flexionAt({ x: ELBOW_AT.x - 50, y: ELBOW_AT.y - 200 })).toBe(ELBOW_LIMITS.flexion.max);
    expect(flexionAt({ x: ELBOW_AT.x - 50, y: ELBOW_AT.y + 200 })).toBe(ELBOW_LIMITS.flexion.min);
  });

  it('turns a vertical drag on the weight into whole half-kilograms within range', () => {
    expect(loadAfterDrag(5, 32)).toBe(7);
    expect(loadAfterDrag(5, -9)).toBe(4.5);
    expect(loadAfterDrag(1, -500)).toBe(0);
    expect(loadAfterDrag(19, 500)).toBe(20);
  });

  it('grows the kettlebell with the cube root of its mass', () => {
    expect(bellRadius(8) / bellRadius(1)).toBeCloseTo(2, 9);
    expect(bellRadius(0)).toBeGreaterThan(0);
  });

  it('finds the foot of a perpendicular', () => {
    expect(foot({ x: 0, y: 5 }, { x: -1, y: 0 }, { x: 4, y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('draws a capsule that closes on itself', () => {
    const d = capsule({ x: 0, y: 0 }, 40, { x: 200, y: 0 }, 20);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/A/g)).toHaveLength(2);
    // One circle inside the other: just the bigger circle.
    expect(capsule({ x: 0, y: 0 }, 40, { x: 5, y: 0 }, 10)).toContain('a40 40');
  });

  it('picks a round force scale so the longest arrow over the range fits', () => {
    for (const load of [0, 1, 5, 12, 20]) {
      const p = resolve({ load, flexion: 90 });
      const s = forceScale(p);
      for (let deg = 15; deg <= 140; deg += 5) {
        const r = elbow({ ...p, flexion: deg });
        expect(Math.max(r.muscle, r.joint) * s).toBeLessThanOrEqual(ARROW_MAX + 1e-9);
      }
      expect(String(s)).toMatch(/^0?\.?0*[125]$|^[125]0*$/);
      // Moving the elbow never changes the scale.
      expect(forceScale({ ...p, flexion: 30 })).toBe(s);
    }
    const bar = scaleBar(0.5);
    expect(bar.newtons).toBe(200);
    expect(bar.length).toBe(100);
  });
});

describe('elbow drawing nodes', () => {
  const p = resolve({ load: 5, flexion: 90 });

  it('has unique keys and draws every force with its value', () => {
    const { nodes } = elbowFigure(p, { words, fmt });
    const keys = nodes.map((n) => n.k);
    expect(new Set(keys).size).toBe(keys.length);
    const text = nodes.filter((n) => n.tag === 'text').map((n) => n.text);
    const r = elbow(p);
    expect(text).toContain(`${Math.round(r.muscle)} N`);
    expect(text).toContain(`${Math.round(r.joint)} N`);
    expect(text).toContain('4.9 cm');
    expect(text).toContain('30.0 cm');
    expect(text).toContain('Muscle force');
  });

  it('keeps the same keys whatever the angle and load, so the live drawing can be patched', () => {
    const a = elbowFigure(p, { words, fmt }).nodes.map((n) => n.k);
    const b = elbowFigure(resolve({ load: 0, flexion: 20 }), { words, fmt }).nodes.map((n) => n.k);
    expect(b).toEqual(a);
  });

  it('draws arrows whose length follows the force', () => {
    const { nodes, layout: L } = elbowFigure(p, { words, fmt });
    const tipOf = (k: string) => {
      const pts = String(nodes.find((n) => n.k === `${k}-head`)!.a.points).split(' ').map(Number);
      return { x: pts[0], y: pts[1] };
    };
    const m = tipOf('force-m');
    expect(Math.hypot(m.x - L.insertion.x, m.y - L.insertion.y)).toBeCloseTo(L.result.muscle * L.scale, 1);
    const j = tipOf('force-j');
    expect(Math.hypot(j.x - L.elbow.x, j.y - L.elbow.y)).toBeCloseTo(L.result.joint * L.scale, 1);
  });

  it('hides the weight and its arrow when the hand is empty', () => {
    const { nodes } = elbowFigure(resolve({ load: 0, flexion: 90 }), { words, fmt });
    expect(nodes.find((n) => n.k === 'force-p')!.a.display).toBe('none');
    expect(nodes.find((n) => n.k === 'bell-body')!.a.class).toBe('ef-ghost');
  });

  it('leaves out the legend and the numbers in the compact drawing', () => {
    const { nodes } = elbowFigure(p, { words, fmt, compact: true });
    expect(nodes.some((n) => n.k.startsWith('legend'))).toBe(false);
    expect(nodes.find((n) => n.k === 'label-m-val')!.a.display).toBe('none');
    expect(viewBox(true)).not.toBe(viewBox(false));
  });

  it('anchors text from its right end on right-to-left pages without mirroring the drawing', () => {
    const ltr = elbowFigure(p, { words, fmt }).nodes;
    const rtl = elbowFigure(p, { words, fmt, rtl: true }).nodes;
    const find = (ns: typeof ltr, k: string) => ns.find((n) => n.k === k)!;
    expect(find(rtl, 'force-m-head').a.points).toBe(find(ltr, 'force-m-head').a.points);
    expect(find(ltr, 'label-m-sym').a['text-anchor']).toBe('start');
    expect(find(rtl, 'label-m-sym').a['text-anchor']).toBe('end');
    expect(find(rtl, 'label-m-sym').a.direction).toBe('rtl');
  });

  it('serialises to markup', () => {
    const svg = toSvgString(elbowFigure(p, { words, fmt }).nodes);
    expect(svg).toContain('data-k="force-m-head"');
    expect(svg).not.toContain('NaN');
    expect(svg).not.toContain('undefined');
  });
});
