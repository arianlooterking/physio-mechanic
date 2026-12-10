// The exercise library of the home-exercise program builder: every exercise is complete in the three
// languages, its muscles are structures of the atlas, and its default dose is one a patient can do.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LANG_CODES } from '../src/i18n/langs';
import { EXERCISES } from '../src/clinic/data/exercises';

const glossary: Record<string, string> = JSON.parse(
  readFileSync(join(__dirname, '..', 'src', 'atlas', 'glossary', 'fa.json'), 'utf8'),
);

describe('exercise library', () => {
  it('has exercises', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(30);
  });

  it('ids are unique and kebab-case', () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  describe.each(EXERCISES.map((e) => [e.id, e] as const))('%s', (id, ex) => {
    const texts = [ex.name, ex.cue, ...(ex.caution ? [ex.caution] : [])];

    it('has every word in English, Persian and Turkish', () => {
      for (const t of texts) for (const lang of LANG_CODES) expect(t[lang]?.trim(), `${id} ${lang}`).toBeTruthy();
      for (const lang of LANG_CODES) {
        for (const step of ex.steps[lang]) expect(step.trim(), `${id} ${lang} step`).not.toBe('');
      }
    });

    it('has three to six steps, as many in every language', () => {
      const n = ex.steps.en.length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
      for (const lang of LANG_CODES) expect(ex.steps[lang].length, `${id} ${lang}`).toBe(n);
    });

    it('Persian is written with Persian letters (ی and ک, not the Arabic ي and ك) and half-spaces', () => {
      for (const s of [...texts.map((t) => t.fa), ...ex.steps.fa]) {
        expect(s, id).not.toMatch(/[يك]/);
        // «می‌کنید», not «می کنید»
        expect(s, id).not.toMatch(/(^|[\s،؛])ن?می /);
      }
    });

    it('English and Turkish contain no Persian or Arabic script by accident', () => {
      for (const lang of ['en', 'tr'] as const) {
        for (const s of [...texts.map((t) => t[lang]), ...ex.steps[lang]]) expect(s, `${id} ${lang}`).not.toMatch(/[؀-ۿ]/);
      }
    });

    it('steps carry no numbers: how long and how often is the dose', () => {
      for (const lang of LANG_CODES) {
        for (const step of ex.steps[lang]) expect(step, `${id} ${lang}`).not.toMatch(/[0-9۰-۹٠-٩]/);
      }
    });

    it('names one to four muscles, each a structure of the atlas glossary', () => {
      expect(ex.muscles.length).toBeGreaterThanOrEqual(1);
      expect(ex.muscles.length).toBeLessThanOrEqual(4);
      expect(new Set(ex.muscles).size).toBe(ex.muscles.length);
      for (const m of ex.muscles) expect(Object.hasOwn(glossary, m), `${id}: "${m}" is not in fa.json`).toBe(true);
    });

    it('has a sane default dose', () => {
      const { sets, reps, holdSec, perDay, daysPerWeek } = ex.dose;
      const within = (v: number | undefined, lo: number, hi: number, what: string) => {
        if (v === undefined) return;
        expect(Number.isInteger(v), `${id} ${what}`).toBe(true);
        expect(v, `${id} ${what}`).toBeGreaterThanOrEqual(lo);
        expect(v, `${id} ${what}`).toBeLessThanOrEqual(hi);
      };
      within(sets, 1, 5, 'sets');
      within(reps, 1, 30, 'reps');
      within(holdSec, 1, 120, 'holdSec');
      within(perDay, 1, 6, 'perDay');
      within(daysPerWeek, 1, 7, 'daysPerWeek');
      expect(reps !== undefined || holdSec !== undefined, `${id}: reps or a hold`).toBe(true);
    });

    it('a step that asks to hold a position has a hold time in the dose', () => {
      // "Hold, breathing normally", "Hold where you feel…", "Hold the push…"; not "Hold the band".
      if (ex.steps.en.some((s) => /^Hold(,| where| at| the push)/.test(s))) expect(ex.dose.holdSec, id).toBeDefined();
    });

    it('a loaded or end-range exercise says when to stop', () => {
      if (ex.goal === 'strength' || ex.goal === 'stretch' || ex.equipment === 'band' || ex.equipment === 'weight') {
        expect(ex.caution, id).toBeDefined();
      }
    });
  });
});
