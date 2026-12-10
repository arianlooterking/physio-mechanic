// The atlas page's arithmetic: camera, search, the state in the address, grouping of meshes, the self-test.
import { describe, expect, it } from 'vitest';
import atlas from '../public/atlas/atlas.json';
import { axes, bestView, easeInOut, facingAz, frameBox, LIMITS, metresPerPixel, mix, orbit, pan, wrap, zoomAt, type Vec3, type View } from '../src/atlas/camera';
import { formatHash, parseHash } from '../src/atlas/hash';
import { candidates, MIN_PIXELS, mostSeen, Quiz, shuffle } from '../src/atlas/quiz';
import { buildIndex, fold, search } from '../src/atlas/search';
import { buildStructures, otherSide, ownerOfPart, type PartLike, type Structure } from '../src/atlas/structures';

const parts = atlas.parts as unknown as PartLike[];
const home: View = { target: [0, 0.9, 0], radius: 4, az: 0, el: 0 };
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

describe('camera', () => {
  it('wrap brings any angle into -180..180', () => {
    expect(wrap(190)).toBe(-170);
    expect(wrap(-190)).toBe(170);
    expect(wrap(540)).toBe(180);
    expect(wrap(0)).toBe(0);
  });

  it('axes are unit vectors at right angles, and face the front squarely at az 0', () => {
    for (const [az, el] of [[0, 0], [35, 20], [-120, -40], [180, 60]]) {
      const { right, up } = axes(az, el);
      expect(Math.hypot(...right)).toBeCloseTo(1, 9);
      expect(Math.hypot(...up)).toBeCloseTo(1, 9);
      expect(dot(right, up)).toBeCloseTo(0, 9);
    }
    expect(axes(0, 0).right).toEqual([1, 0, -0]);
    expect(axes(0, 0).up[1]).toBe(1);
  });

  it('a drag to the right turns the camera to the body\'s right; elevation stops at its limits', () => {
    expect(orbit(home, 100, 0).az).toBeCloseTo(-100 * LIMITS.turn);
    expect(orbit(home, 0, 10000).el).toBe(LIMITS.el[1]);
    expect(orbit(home, 0, -10000).el).toBe(LIMITS.el[0]);
    expect(orbit({ ...home, az: 170 }, -100, 0).az).toBeCloseTo(wrap(170 + 100 * LIMITS.turn));
  });

  it('a pan moves the picture by exactly the pixels dragged', () => {
    const h = 800, m = metresPerPixel(home.radius, h);
    const v = pan(home, 50, 20, h);
    // Seen from the front: the target goes left when the picture is dragged right, and up when dragged down.
    expect(v.target[0]).toBeCloseTo(-50 * m);
    expect(v.target[1]).toBeCloseTo(0.9 + 20 * m);
    expect(v.target[2]).toBeCloseTo(0);
    expect(v.radius).toBe(home.radius);
  });

  it('a pan cannot lose the body', () => {
    const bounds = { lo: [-0.3, 0, -0.1] as Vec3, hi: [0.3, 1.7, 0.1] as Vec3 };
    const v = pan(home, -1e6, 1e6, 800, bounds);
    expect(v.target[0]).toBeLessThanOrEqual(0.3 + 0.15 + 1e-9);
    expect(v.target[1]).toBeLessThanOrEqual(1.7 + 0.15 + 1e-9);
  });

  it('zooming keeps the point under the pointer where it is', () => {
    const h = 900;
    const start: View = { target: [0.05, 1.1, 0.02], radius: 3, az: 40, el: 15 };
    const [px, py] = [180, -120];
    const under = (v: View): Vec3 => {
      const m = metresPerPixel(v.radius, h), { right, up } = axes(v.az, v.el);
      return [0, 1, 2].map((k) => v.target[k] + (right[k] * px - up[k] * py) * m) as Vec3;
    };
    const zoomed = zoomAt(start, 0.5, px, py, h);
    expect(zoomed.radius).toBeCloseTo(1.5);
    under(zoomed).forEach((x, k) => expect(x).toBeCloseTo(under(start)[k], 9));
  });

  it('zoom stops at its limits', () => {
    expect(zoomAt(home, 1e-6, 0, 0, 800).radius).toBe(LIMITS.radius[0]);
    expect(zoomAt(home, 1e6, 0, 0, 800).radius).toBe(LIMITS.radius[1]);
  });

  it('frameBox stands back far enough for the box to fit the free area, whichever side is tight', () => {
    const h = 900;
    const fits = (w: number, hh: number, free: { width: number; height: number }) => {
      const r = frameBox(w, hh, free, h, 0.9), m = metresPerPixel(r, h);
      expect(w / m).toBeLessThanOrEqual(free.width * 0.9 + 1e-6);
      expect(hh / m).toBeLessThanOrEqual(free.height * 0.9 + 1e-6);
      return r;
    };
    const wide = fits(0.7, 1.75, { width: 700, height: 780 });
    const narrow = fits(0.7, 1.75, { width: 390, height: 430 });
    expect(narrow).toBeGreaterThan(wide);
    expect(frameBox(0.001, 0.001, { width: 700, height: 780 }, h)).toBe(LIMITS.radius[0] * 2);
    expect(frameBox(50, 50, { width: 700, height: 780 }, h)).toBe(LIMITS.radius[1]);
  });

  it('facingAz turns to the side a structure lies on, unless the camera is nearly there', () => {
    const axis: Vec3 = [0, 0, 0];
    expect(facingAz(0, [0, 1, -0.1], axis)).toBeCloseTo(180); // on the back
    expect(facingAz(0, [0.2, 1, 0], axis)).toBeCloseTo(90); // on the body's left
    expect(facingAz(20, [0.05, 1, 0.1], axis)).toBe(20); // already in view
    expect(facingAz(-35, [0.001, 1, 0.002], axis)).toBe(-35); // on the axis: no side
  });

  it('bestView keeps the present view unless another shows clearly more', () => {
    expect(bestView([50, 60, 10])).toBe(0);
    expect(bestView([10, 60, 100])).toBe(2);
    expect(bestView([0, 0, 3])).toBe(2);
    expect(bestView([0, 0, 0])).toBe(-1);
  });

  it('mix starts and ends where told, and turns the short way round', () => {
    const a: View = { target: [0, 1, 0], radius: 4, az: 170, el: 0 }, b: View = { target: [1, 0, 0], radius: 1, az: -170, el: 20 };
    expect(mix(a, b, 0)).toEqual(a);
    expect(mix(a, b, 1).az).toBeCloseTo(-170);
    expect(mix(a, b, 1).radius).toBeCloseTo(1);
    expect(Math.abs(mix(a, b, 0.5).az)).toBeCloseTo(180);
    expect(mix(a, b, 0.5).radius).toBeCloseTo(2); // by ratio
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
  });
});

describe('address', () => {
  it('reads the short forms the home page links with', () => {
    expect(parseHash('#nerve')).toEqual({ layers: ['nerve', 'bone'] });
    expect(parseHash('#muscle')).toEqual({ layers: ['muscle', 'bone'] });
    expect(parseHash('#bone')).toEqual({ layers: ['bone'] });
  });

  it('reads a structure and layers', () => {
    expect(parseHash('#p=FJ1478M&l=mb')).toEqual({ part: 'FJ1478M', layers: ['muscle', 'bone'] });
    expect(parseHash('#p=ZA_N836789433')).toEqual({ part: 'ZA_N836789433' });
    expect(parseHash('#l=')).toEqual({ layers: [] });
    expect(parseHash('')).toEqual({});
    expect(parseHash('#')).toEqual({});
  });

  it('ignores what it does not understand', () => {
    expect(parseHash('#p=<script>&x=1')).toEqual({});
    expect(parseHash('#somewhere-else')).toEqual({});
  });

  it('writes the shortest address that says it all, and reads its own writing', () => {
    // The opening view (muscle and bone) needs no words; anything else is spelled out.
    expect(formatHash({ layers: ['muscle', 'bone'] })).toBe('');
    expect(formatHash({ part: 'FJ1', layers: ['bone', 'muscle'] })).toBe('#p=FJ1');
    expect(formatHash({ layers: ['muscle', 'nerve', 'bone'] })).toBe('#l=mnb');
    expect(formatHash({ part: 'FJ1', layers: ['bone', 'nerve', 'muscle'] })).toBe('#p=FJ1&l=mnb');
    expect(formatHash({ layers: [] })).toBe('#l=');
    for (const state of [{ part: 'FJ1478M', layers: ['nerve'] as const }, { layers: ['muscle', 'nerve', 'bone'] as const }]) {
      expect(parseHash(formatHash({ ...state, layers: [...state.layers] }))).toEqual({ ...state, layers: [...state.layers] });
    }
  });

  it('every id in the atlas can travel in an address', () => {
    for (const p of parts) expect(parseHash(`#p=${p.id}`).part, p.id).toBe(p.id);
  });
});

describe('structures', () => {
  const all = buildStructures(parts, 'en');

  it('groups meshes that share a name into one structure and loses none', () => {
    expect(all.length).toBeLessThan(parts.length);
    expect(all.reduce((n, s) => n + s.parts.length, 0)).toBe(parts.length);
    const ecu = all.filter((s) => s.key === 'extensor carpi ulnaris');
    expect(ecu.map((s) => s.side).sort()).toEqual(['left', 'right']);
    for (const s of ecu) expect(s.parts.length).toBe(2);
    expect(ownerOfPart(all, parts.length).every(Boolean)).toBe(true);
  });

  it('never merges across layers or sides', () => {
    for (const s of all) {
      for (const i of s.parts) {
        expect(parts[i].layer).toBe(s.layer);
        expect(parts[i].name.toLowerCase().includes(s.side ?? '')).toBe(true);
      }
    }
  });

  it('measures each structure from all of its meshes', () => {
    for (const s of all) {
      for (const i of s.parts) for (let k = 0; k < 3; k++) {
        expect(s.lo[k]).toBeLessThanOrEqual(parts[i].lo[k]);
        expect(s.hi[k]).toBeGreaterThanOrEqual(parts[i].hi[k]);
      }
      expect(s.size).toBeGreaterThan(0);
    }
  });

  it('finds the other side of a paired structure, and none for the midline', () => {
    const left = all.find((s) => s.key === 'femur' && s.side === 'left')!;
    expect(otherSide(all, left)?.side).toBe('right');
    expect(otherSide(all, otherSide(all, left)!)).toBe(left);
    expect(otherSide(all, all.find((s) => s.key === 'linea alba')!)).toBeUndefined();
  });

  it('names structures from the glossary and says when it did', () => {
    const fa = buildStructures(parts, 'fa', { femur: 'استخوان ران' });
    const femur = fa.find((s) => s.key === 'femur')!, tibia = fa.find((s) => s.key === 'tibia')!;
    expect([femur.name, femur.english, femur.translated]).toEqual(['استخوان ران', 'Femur', true]);
    expect([tibia.name, tibia.translated]).toEqual(['Tibia', false]);
  });
});

describe('search', () => {
  it('folds capitals, accents, Arabic letter forms, half-spaces and Persian digits', () => {
    expect(fold('Biceps  BRACHII')).toBe('biceps brachii');
    expect(fold('Işık çöğüş')).toBe('isik cogus');
    expect(fold('İliak')).toBe('iliak');
    expect(fold('عضلهٔ دوسر بازويي')).toBe(fold('عضله دوسر بازویی'));
    expect(fold('كتف')).toBe(fold('کتف'));
    expect(fold('سینه\u200cای')).toBe('سینه ای');
    expect(fold('مهرهٔ ۵ کمری')).toBe(fold('مهره 5 کمری'));
    expect(fold('  (C5–C6) ')).toBe('c5 c6');
  });

  const all = buildStructures(parts, 'en');
  const index = buildIndex(all, { left: 'Left', right: 'Right' });

  it('finds by any words of the name, in any order, and by side', () => {
    const names = (q: string) => search(index, q).map((s) => `${s.english}${s.side ? ` (${s.side})` : ''}`);
    expect(names('biceps brachii long')).toEqual(['Long head of biceps brachii (right)', 'Long head of biceps brachii (left)']);
    expect(names('left femur')).toEqual(['Femur (left)']);
    expect(names('xyzzy')).toEqual([]);
    expect(names('   ')).toEqual([]);
  });

  it('puts names that start with the query first and keeps the two sides together', () => {
    const got = search(index, 'femoral');
    expect(got[0].english.toLowerCase().startsWith('femoral')).toBe(true);
    for (let i = 0; i + 1 < got.length; i += 2) {
      if (got[i].side) expect(got[i + 1].key).toBe(got[i].key);
    }
  });

  it('keeps to its limit', () => {
    expect(search(index, 'a', 10).length).toBe(10);
  });

  it('searches the page language and English at once, forgiving a missing half-space', () => {
    const fa = buildStructures(parts, 'fa', { 'pectoralis minor': 'سینه\u200cای کوچک', femur: 'استخوان ران' });
    const idx = buildIndex(fa, { left: 'چپ', right: 'راست' });
    expect(search(idx, 'سینهای')[0].key).toBe('pectoralis minor');
    expect(search(idx, 'سینه ای کوچک')[0].key).toBe('pectoralis minor');
    expect(search(idx, 'سینه\u200cای')[0].key).toBe('pectoralis minor');
    expect(search(idx, 'ران راست').map((s) => [s.key, s.side])).toEqual([['femur', 'right']]);
    expect(search(idx, 'femur').length).toBe(2);
  });
});

describe('self-test', () => {
  const all = buildStructures(parts, 'en');
  const seenAll = new Uint32Array(parts.length).fill(MIN_PIXELS);

  it('asks only for structures that are shown, not hidden, big enough and visible', () => {
    const shown = new Set(['muscle'] as const);
    const pool = candidates(all, shown, new Set<Structure>(), seenAll);
    expect(pool.length).toBeGreaterThan(50);
    expect(pool.every((s) => s.layer === 'muscle' && s.size >= 0.05)).toBe(true);

    const hidden = new Set([pool[0]]);
    expect(candidates(all, shown, hidden, seenAll)).not.toContain(pool[0]);

    const unseen = new Uint32Array(parts.length);
    for (const i of pool[1].parts) unseen[i] = MIN_PIXELS;
    expect(candidates(all, shown, new Set<Structure>(), unseen)).toEqual([pool[1]]);
    expect(candidates(all, new Set(), new Set<Structure>(), seenAll)).toEqual([]);
  });

  it('mostSeen keeps the best of several pictures', () => {
    expect([...mostSeen([Uint32Array.of(1, 9, 0), Uint32Array.of(5, 2, 0)])]).toEqual([5, 9, 0]);
    expect(mostSeen([]).length).toBe(0);
  });

  it('shuffle keeps every item and can be repeated with the same dice', () => {
    const dice = () => { let x = 7; return () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646; };
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffle(items, dice()), b = shuffle(items, dice());
    expect(a).toEqual(b);
    expect([...a].sort()).toEqual(items);
    expect(a).not.toEqual(items);
  });

  it('keeps score, asks everything once before repeating, and counts an answer once', () => {
    const pool = all.slice(0, 5);
    const quiz = new Quiz(() => 0.3);
    quiz.setPool(pool);
    const asked: Structure[] = [];
    for (let i = 0; i < 5; i++) {
      const q = quiz.next()!;
      asked.push(q);
      expect(quiz.answer(i % 2 ? q : pool[(pool.indexOf(q) + 1) % 5])).toBe(i % 2 === 1);
      expect(quiz.answer(q)).toBe(false); // a second click changes nothing
    }
    expect(new Set(asked).size).toBe(5);
    expect(quiz.score).toEqual({ asked: 5, right: 2 });
    const again = quiz.next();
    expect(again).not.toBeNull();
    expect(again).not.toBe(asked[4]); // not the same structure twice running
    quiz.answer(null);
    expect(quiz.score).toEqual({ asked: 6, right: 2 });
  });

  it('has nothing to ask when the pool is empty, and drops questions that are no longer fair', () => {
    const quiz = new Quiz();
    quiz.setPool([]);
    expect(quiz.next()).toBeNull();
    quiz.setPool(all.slice(0, 3));
    quiz.next();
    quiz.setPool([all[10]]);
    expect(quiz.next()).toBe(all[10]);
    expect(quiz.next()).toBe(all[10]);
  });
});
