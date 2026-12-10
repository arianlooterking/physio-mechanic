// The exercise figures: one for every exercise in the library, all in the same frame and at the same
// scale, styled by class only, and with the body where the steps put it.
import { describe, expect, it, vi } from 'vitest';
import { EXERCISES } from '../src/clinic/data/exercises';
import {
  FIGURE_CSS, FIGURES, FLOOR_Y, MOVE_MIN, SCALE, VIEW_H, VIEW_W, exerciseFigure, figureLayout, floorOf, type Layout,
} from '../src/clinic/figure/index';
import { BODY, SEGMENTS, jointRadius, type Joint } from '../src/clinic/figure/rig';

const ids = EXERCISES.map((e) => e.id);
const bodyIds = ids.filter((id) => !FIGURES[id]?.hand);
const R = BODY.limbW / 2;
/** Room kept free round the edge of the frame, drawing units. */
const MARGIN = 3;

const svgOf = (id: string) => exerciseFigure(id) as string;
const layout = (id: string) => figureLayout(id) as Layout;
/** The figure without its masks (the only place a colour may be written). */
const withoutMasks = (svg: string) => svg.replace(/<mask\b[\s\S]*?<\/mask>/g, '');

/** Every joint that is drawn: the whole start, and of the end what moves (or all of it, for a pair). */
function drawnJoints(L: Layout): { x: number; y: number; r: number }[] {
  const out: { x: number; y: number; r: number }[] = [];
  const add = (page: Layout['start'], only: Set<Joint> | null) => {
    for (const j of Object.keys(page) as Joint[]) {
      if (j === 'atlas' || (only && !only.has(j))) continue;
      out.push({ x: page[j].x, y: page[j].y, r: jointRadius(j) * SCALE });
    }
  };
  add(L.start, null);
  if (L.end) {
    const moving = new Set<Joint>();
    for (const s of L.solved.moving) for (const j of s === 'head' ? (['head'] as Joint[]) : SEGMENTS[s]) moving.add(j);
    add(L.end, L.solved.spec.pair ? null : moving);
  }
  return out;
}

/** Feet that rest flat on the floor in the starting position, standing or sitting. */
const FEET_DOWN: Record<string, ('R' | 'L')[]> = {
  'chin-tuck': ['R', 'L'], 'scapular-retraction': ['R', 'L'], 'upper-trapezius-stretch': ['R', 'L'],
  'levator-scapulae-stretch': ['R', 'L'], 'pendulum': ['R', 'L'], 'wall-slide': ['R', 'L'],
  'band-external-rotation': ['R', 'L'], 'band-row': ['R', 'L'], 'cross-body-stretch': ['R', 'L'],
  'isometric-external-rotation': ['R', 'L'], 'isometric-internal-rotation': ['R', 'L'], 'scaption': ['R', 'L'],
  'eccentric-wrist-extension': ['R', 'L'], 'wrist-flexor-stretch': ['R', 'L'], 'hip-flexor-stretch': ['L'],
  'sit-to-stand': ['R', 'L'], 'terminal-knee-extension': ['R', 'L'], 'step-up': ['L'], 'wall-sit': ['R', 'L'],
  'calf-raise': ['R', 'L'], 'calf-stretch': ['R', 'L'], 'single-leg-balance': ['R', 'L'],
};

describe('exercise figures: coverage and contract', () => {
  it('every exercise has a figure, and every figure belongs to an exercise', () => {
    for (const id of ids) expect(exerciseFigure(id), id).toBeTypeOf('string');
    for (const id of Object.keys(FIGURES)) expect(ids, id).toContain(id);
    expect(exerciseFigure('no-such-exercise')).toBeNull();
  });

  it('each figure is one svg in the shared frame, with no size of its own, hidden from assistive technology', () => {
    for (const id of ids) {
      const svg = svgOf(id);
      const root = svg.match(/^<svg\b[^>]*>/)?.[0] ?? '';
      expect(root, id).toContain(`viewBox="0 0 ${VIEW_W} ${VIEW_H}"`);
      expect(root, id).toContain('aria-hidden="true"');
      expect(root, id).toContain('class="fig"');
      expect(root, id).not.toMatch(/\s(width|height)=/);
      expect(svg.endsWith('</svg>'), id).toBe(true);
      expect(svg.match(/<svg\b/g), id).toHaveLength(1);
    }
  });

  it('has no missing numbers', () => {
    for (const id of ids) expect(svgOf(id), id).not.toMatch(/NaN|undefined|Infinity|null/);
  });

  it('uses only the figure classes', () => {
    const allowed = new Set(['fig-body', 'fig-far', 'fig-move', 'fig-arrow', 'fig-prop', 'fig-ground']);
    for (const id of ids) {
      const inner = svgOf(id).replace(/^<svg\b[^>]*>/, '');
      const classes = [...inner.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
      expect(classes.length, id).toBeGreaterThan(0);
      for (const c of classes) expect(allowed.has(c), `${id}: ${c}`).toBe(true);
    }
  });

  it('writes no colour, text or font: the page styles it (masks aside, which are black and white)', () => {
    for (const id of ids) {
      const svg = svgOf(id);
      const body = withoutMasks(svg);
      expect(body, id).not.toMatch(/\s(fill|stroke|color|style|opacity|font-[a-z]+)=/);
      expect(body, id).not.toMatch(/rgb|hsl|#[0-9a-f]{3,8}"/i);
      expect(svg, id).not.toMatch(/<text\b|<tspan\b|font/);
      for (const m of svg.matchAll(/<mask\b[\s\S]*?<\/mask>/g)) {
        for (const c of m[0].matchAll(/(?:fill|stroke)="([^"]*)"/g)) expect(['#fff', '#000', 'none'], id).toContain(c[1]);
      }
    }
  });

  it('names its masks after the exercise, or after a key the page gives', () => {
    for (const id of ids) {
      const maskIds = [...svgOf(id).matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(maskIds).size, id).toBe(maskIds.length);
      for (const m of maskIds) expect(m.startsWith(`fig-${id}-`), m).toBe(true);
      for (const ref of svgOf(id).matchAll(/url\(#([^)]+)\)/g)) expect(maskIds, id).toContain(ref[1]);
    }
    const keyed = exerciseFigure('bridge', { key: 'plan 2' }) as string;
    expect(keyed).toContain('id="fig-plan-2-0"');
    expect(keyed).not.toContain('fig-bridge-');
  });

  it('draws the same figure every time, from a fresh start too', async () => {
    const first = ids.map(svgOf);
    expect(ids.map(svgOf)).toEqual(first);
    vi.resetModules();
    const fresh = await import('../src/clinic/figure/index');
    expect(ids.map((id) => fresh.exerciseFigure(id))).toEqual(first);
  });

  it('styles the figure with the page colours only', () => {
    const css = FIGURE_CSS.replace(/\s+/g, '');
    expect(css).toContain('.fig-far{opacity:.35}');
    expect(css).toContain('.fig-move,.fig-arrow{stroke:var(--madder)}');
    for (const v of FIGURE_CSS.matchAll(/var\((--[a-z-]+)\)/g)) expect(['--madder', '--muted', '--line']).toContain(v[1]);
    expect(FIGURE_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i);
    for (const c of FIGURE_CSS.matchAll(/(?:^|[;{\s])(?:stroke|fill|color):\s*([^;}\n]+)/g)) {
      expect(['none', 'currentColor', 'var(--madder)', 'var(--muted)', 'var(--line)']).toContain(c[1].trim());
    }
  });
});

describe('exercise figures: geometry', () => {
  it('draws every person at one scale: standing, about 85% of the frame high', () => {
    const L = layout('band-row');
    const top = L.start.head.y - BODY.headR * SCALE;
    expect((FLOOR_Y - top) / VIEW_H).toBeGreaterThan(0.8);
    expect((FLOOR_Y - top) / VIEW_H).toBeLessThan(0.9);
  });

  it('keeps every drawn joint inside the frame, clear of its edge', () => {
    for (const id of bodyIds) {
      for (const p of drawnJoints(layout(id))) {
        expect(p.x - p.r, id).toBeGreaterThanOrEqual(MARGIN);
        expect(p.x + p.r, id).toBeLessThanOrEqual(VIEW_W - MARGIN);
        expect(p.y - p.r, id).toBeGreaterThanOrEqual(MARGIN);
        expect(p.y + p.r, id).toBeLessThanOrEqual(FLOOR_Y + 0.01);
      }
    }
  });

  it('keeps arrows and the hand sequence inside the frame', () => {
    for (const id of ids) {
      const svg = svgOf(id);
      const ds = [...svg.matchAll(/<path class="fig-arrow" d="([^"]+)"/g)].map((m) => m[1]);
      if (FIGURES[id].hand) ds.push(...[...svg.matchAll(/<(?:path|polyline) (?:d|points)="([^"]+)"/g)].map((m) => m[1]));
      for (const d of ds) {
        const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
        for (let i = 0; i + 1 < n.length; i += 2) {
          expect(n[i], id).toBeGreaterThanOrEqual(1);
          expect(n[i], id).toBeLessThanOrEqual(VIEW_W - 1);
          expect(n[i + 1], id).toBeGreaterThanOrEqual(1);
          expect(n[i + 1], id).toBeLessThanOrEqual(VIEW_H - 1);
        }
      }
    }
  });

  it('rests the body on the floor line (or on the mat on it)', () => {
    for (const id of bodyIds) {
      const L = layout(id);
      const ground = L.solved.view.el > 0 ? FLOOR_Y : FLOOR_Y - floorOf(L.solved.spec) * SCALE;
      const lowest = Math.max(...(Object.keys(L.start) as Joint[]).filter((j) => j !== 'atlas').map((j) => L.start[j].y + jointRadius(j) * SCALE));
      expect(lowest, id).toBeCloseTo(ground, 1);
    }
  });

  it('puts the feet of standing and sitting figures flat on the floor', () => {
    for (const [id, sides] of Object.entries(FEET_DOWN)) {
      const L = layout(id);
      for (const side of sides) {
        const floor = floorOf(L.solved.spec);
        for (const j of [`ankle${side}`, `toe${side}`] as Joint[]) {
          // In the body: resting on the floor (or the mat).
          expect(L.solved.start.p[j][1] - R - floor, `${id} ${j}`).toBeGreaterThan(-0.001);
          expect(L.solved.start.p[j][1] - R - floor, `${id} ${j}`).toBeLessThan(0.006);
          // On the page, seen level: on the floor line.
          if (L.solved.view.el === 0) expect(Math.abs(L.start[j].y + R * SCALE - (FLOOR_Y - floor * SCALE)), `${id} ${j}`).toBeLessThan(0.8);
        }
      }
    }
  });

  it('moves every part drawn in madder, and draws nothing in madder for a hold', () => {
    for (const id of bodyIds) {
      const L = layout(id);
      const spec = L.solved.spec;
      if (!spec.end) {
        expect(L.end, id).toBeNull();
        expect(svgOf(id), id).not.toMatch(/class="fig-move/);
        continue;
      }
      expect(L.solved.moving.length, id).toBeGreaterThan(0);
      if (spec.pair) continue; // two figures side by side: everything moves on the page
      for (const seg of L.solved.moving) {
        const js = seg === 'head' ? (['head'] as Joint[]) : SEGMENTS[seg];
        const moved = Math.max(...js.map((j) => Math.hypot(L.end![j].x - L.start[j].x, L.end![j].y - L.start[j].y)));
        expect(moved, `${id} ${seg}`).toBeGreaterThanOrEqual(MOVE_MIN);
      }
    }
  });

  it('keeps what stays in place where it was', () => {
    for (const id of bodyIds) {
      const L = layout(id);
      if (!L.end || L.solved.spec.pair) continue;
      // One joint is pinned exactly; several are matched as well as the end position allows.
      const keep = L.solved.spec.keep ?? ['pelvis'];
      for (const j of keep) {
        expect(Math.hypot(L.end[j].x - L.start[j].x, L.end[j].y - L.start[j].y), `${id} ${j}`).toBeLessThan(keep.length === 1 ? 0.05 : 2);
      }
    }
  });
});
