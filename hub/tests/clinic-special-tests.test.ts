// The special-tests library: every test is complete in the three languages, and every accuracy figure
// is a proportion, sits inside its own confidence interval and points to a source that can be looked up.
import { describe, expect, it } from 'vitest';
import { LANG_CODES } from '../src/i18n/langs';
import { SPECIAL_TESTS } from '../src/clinic/data/special-tests';
import type { Region, T3 } from '../src/clinic/types';

/** The regions the library covers; thoracic has no test with good accuracy evidence yet. */
const REGIONS: Region[] = ['shoulder', 'elbow-wrist', 'cervical', 'lumbar', 'hip', 'knee', 'ankle-foot'];

describe('special-tests library', () => {
  it('has tests', () => {
    expect(SPECIAL_TESTS.length).toBeGreaterThanOrEqual(30);
  });

  it('ids are unique and kebab-case', () => {
    const ids = SPECIAL_TESTS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('every region has at least three tests', () => {
    for (const region of REGIONS) {
      expect(SPECIAL_TESTS.filter((t) => t.region === region).length, region).toBeGreaterThanOrEqual(3);
    }
    // and no region is left with one or two
    for (const region of new Set(SPECIAL_TESTS.map((t) => t.region))) {
      expect(SPECIAL_TESTS.filter((t) => t.region === region).length, region).toBeGreaterThanOrEqual(3);
    }
  });

  describe.each(SPECIAL_TESTS.map((t) => [t.id, t] as const))('%s', (id, test) => {
    const texts: T3[] = [
      test.name,
      test.purpose,
      test.position,
      test.positive,
      ...(test.note ? [test.note] : []),
      ...test.accuracy.map((a) => a.condition),
    ];

    it('has every text in English, Persian and Turkish', () => {
      for (const t of texts) for (const lang of LANG_CODES) expect(t[lang]?.trim(), `${id} ${lang}`).toBeTruthy();
      for (const lang of LANG_CODES) {
        for (const step of test.steps[lang]) expect(step.trim(), `${id} ${lang} step`).not.toBe('');
      }
      for (const a of test.aka ?? []) expect(a.trim(), `${id} aka`).not.toBe('');
    });

    it('has three to six steps, as many in every language', () => {
      const n = test.steps.en.length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
      for (const lang of LANG_CODES) expect(test.steps[lang].length, `${id} ${lang}`).toBe(n);
    });

    it('Persian is written with Persian letters (ی and ک, not the Arabic ي and ك) and half-spaces', () => {
      for (const s of [...texts.map((t) => t.fa), ...test.steps.fa]) {
        expect(s, id).not.toMatch(/[يك]/);
        // «می‌شود», not «می شود»
        expect(s, id).not.toMatch(/(^|[\s،؛])ن?می /);
      }
    });

    it('English and Turkish contain no Persian or Arabic script by accident', () => {
      for (const lang of ['en', 'tr'] as const) {
        for (const s of [...texts.map((t) => t[lang]), ...test.steps[lang]]) expect(s, `${id} ${lang}`).not.toMatch(/[؀-ۿ]/);
      }
    });

    it('has at least one accuracy entry', () => {
      expect(test.accuracy.length).toBeGreaterThanOrEqual(1);
    });

    describe.each(test.accuracy.map((a, i) => [i, a] as const))('accuracy %i', (i, a) => {
      const where = `${id} accuracy ${i}`;

      it('sensitivity and specificity are proportions strictly between 0 and 1', () => {
        for (const v of [a.sn, a.sp]) {
          expect(v, where).toBeGreaterThan(0);
          expect(v, where).toBeLessThan(1);
        }
      });

      it('confidence intervals are ordered, within 0–1 and contain the point value', () => {
        for (const [ci, point] of [
          [a.snCI, a.sn],
          [a.spCI, a.sp],
        ] as const) {
          if (!ci) continue;
          const [lo, hi] = ci;
          expect(lo, where).toBeGreaterThanOrEqual(0);
          expect(hi, where).toBeLessThanOrEqual(1);
          expect(lo, where).toBeLessThanOrEqual(point);
          expect(point, where).toBeLessThanOrEqual(hi);
        }
      });

      it('likelihood ratios, where given, are positive and point the right way', () => {
        if (a.lrPos !== undefined) expect(a.lrPos, where).toBeGreaterThan(1);
        if (a.lrNeg !== undefined) {
          expect(a.lrNeg, where).toBeGreaterThan(0);
          expect(a.lrNeg, where).toBeLessThan(1);
        }
      });

      it('counts of studies and participants are whole numbers', () => {
        for (const n of [a.studies, a.participants]) if (n !== undefined) expect(Number.isInteger(n) && n > 0, where).toBe(true);
      });

      it('names its reference standard and a source with a DOI or PMID', () => {
        expect(a.reference.trim(), where).not.toBe('');
        expect(a.source.cite.trim(), where).not.toBe('');
        expect(a.source.doi || a.source.pmid, where).toBeTruthy();
        if (a.source.doi) expect(a.source.doi, where).toMatch(/^10\.\d{4,9}\/\S+$/);
        if (a.source.pmid) expect(a.source.pmid, where).toMatch(/^\d{6,9}$/);
      });
    });
  });
});
