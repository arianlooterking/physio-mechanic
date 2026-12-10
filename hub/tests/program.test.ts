import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/clinic/data/exercises';
import { codeFromHash, decode, defaultItem, doseText, emptyProgram, encode, move, step, type Program } from '../src/clinic/program';
import { exercises } from '../src/i18n/dict/exercises';
import { num } from '../src/i18n';

const ex = (id: string) => EXERCISES.find((e) => e.id === id)!;

describe('a program in the address', () => {
  const p: Program = {
    lang: 'fa',
    title: 'زانو، هفتهٔ دوم',
    note: 'Ağrı 5/10’u geçerse durun — "stop"',
    items: [defaultItem(ex('bridge')), { ...defaultItem(ex('clamshell')), side: 'left', daysPerWeek: 5 }, defaultItem(ex('chin-tuck'))],
  };

  it('comes back exactly as it went, Persian and Turkish text included', () => {
    const code = encode(p);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decode(code, EXERCISES)).toEqual(p);
  });

  it('reads #p=<code> and nothing else', () => {
    expect(codeFromHash('#p=' + encode(p))).toBe(encode(p));
    expect(codeFromHash('#x=abc')).toBeNull();
    expect(codeFromHash('')).toBeNull();
  });

  it('drops unknown exercises and clamps numbers instead of failing', () => {
    const raw = JSON.stringify([1, 'en', 't', 'n', [['bridge', 99, -4, 5000], ['no-such-exercise', 3], [42], 'junk', ['clamshell', 2, 10, null, null, null, 7]]]);
    const code = btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const out = decode(code, EXERCISES)!;
    expect(out.items.map((i) => i.id)).toEqual(['bridge', 'clamshell']);
    expect(out.items[0]).toMatchObject({ sets: 10, reps: 1, holdSec: 300 });
    expect(out.items[1].side).toBe('each');
  });

  it('gives null for anything unreadable', () => {
    for (const bad of ['', '!!!', 'bm90IGpzb24', encode(p).slice(0, 10), btoa('[2,"fa","","",[]]'), btoa('[1,"de","","",[]]')]) {
      expect(decode(bad, EXERCISES)).toBeNull();
    }
  });

  it('stays short enough to share for a typical program', () => {
    const big: Program = { ...emptyProgram('en'), items: EXERCISES.slice(0, 8).map(defaultItem) };
    expect(encode(big).length).toBeLessThan(400);
  });
});

describe('editing a dose', () => {
  const base = defaultItem(ex('hamstring-stretch'));

  it('starts from the library dose and marks one-sided exercises', () => {
    expect(base).toMatchObject({ sets: 1, reps: 3, holdSec: 30, perDay: 2, side: 'each' });
    expect(defaultItem(ex('bridge')).side).toBeUndefined();
  });

  it('never takes sets below one, but lets optional numbers be left out', () => {
    expect(step(base, 'sets', -1).sets).toBe(1);
    expect('perDay' in step(step(base, 'perDay', -1), 'perDay', -1)).toBe(false);
    expect(step({ id: 'bridge', sets: 3 }, 'daysPerWeek', 1).daysPerWeek).toBe(1);
    expect(step({ id: 'bridge', sets: 3, daysPerWeek: 7 }, 'daysPerWeek', 1).daysPerWeek).toBe(7);
  });

  it('moves holds in useful steps', () => {
    const at = (s: number) => ({ id: 'x', sets: 1, holdSec: s });
    expect(step(at(9), 'holdSec', 1).holdSec).toBe(10);
    expect(step(at(10), 'holdSec', 1).holdSec).toBe(15);
    expect(step(at(15), 'holdSec', -1).holdSec).toBe(10);
    expect(step(at(60), 'holdSec', 1).holdSec).toBe(75);
    expect(step(at(60), 'holdSec', -1).holdSec).toBe(55);
  });

  it('reorders without losing anything', () => {
    expect(move(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(move(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(move(['a', 'b'], 0, 5)).toEqual(['a', 'b']);
  });
});

describe('the words of a dose', () => {
  const item = { id: 'clamshell', sets: 3, reps: 10, holdSec: 5, perDay: 2, daysPerWeek: 5, side: 'each' as const };
  it('reads naturally in each language', () => {
    expect(doseText(exercises.en.dose, item, (n) => num('en', n))).toBe('3 sets of 10, hold 5 s, twice a day, 5 days a week, each side');
    expect(doseText(exercises.fa.dose, item, (n) => num('fa', n))).toBe('۳ نوبت، هر نوبت ۱۰ بار؛ هر بار ۵ ثانیه نگه دارید؛ روزی دو بار؛ هفته‌ای ۵ روز؛ برای هر طرف');
    expect(doseText(exercises.tr.dose, item, (n) => num('tr', n))).toBe('3 set, her sette 10 tekrar; 5 sn tutun; günde iki kez; haftada 5 gün; her iki taraf için');
  });
  it('says only what is given', () => {
    expect(doseText(exercises.en.dose, { id: 'x', sets: 1, reps: 3, holdSec: 30 }, String)).toBe('3 times, hold 30 s');
    expect(doseText(exercises.en.dose, { id: 'x', sets: 2, daysPerWeek: 7 }, String)).toBe('2 sets, every day');
  });
  it('has a dose for every exercise in every language', () => {
    for (const e of EXERCISES) for (const l of ['en', 'fa', 'tr'] as const) {
      expect(doseText(exercises[l].dose, defaultItem(e), (n) => num(l, n))).not.toMatch(/\{|undefined|NaN/);
    }
  });
});
