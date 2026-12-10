// The clinical-reasoning case studies: shape, three languages, decisions and sources.
import { describe, expect, it } from 'vitest';
import { LANG_CODES } from '../src/i18n/langs';
import { CASE_STUDIES } from '../src/clinic/data/cases';
import type { CaseStudy, T3 } from '../src/clinic/types';

/** Every T3 in a case, with a label that says where it is. */
function texts(c: CaseStudy): [string, T3][] {
  const out: [string, T3][] = [
    [`${c.id}.title`, c.title],
    [`${c.id}.summary`, c.summary],
    [`${c.id}.presentation`, c.presentation],
  ];
  for (const s of c.steps) {
    const at = `${c.id}.${s.id}`;
    if (s.kind === 'read') {
      out.push([`${at}.title`, s.title], [`${at}.body`, s.body]);
    } else {
      out.push([`${at}.prompt`, s.prompt]);
      if (s.then) out.push([`${at}.then`, s.then]);
      for (const o of s.options) out.push([`${at}.${o.id}.text`, o.text], [`${at}.${o.id}.feedback`, o.feedback]);
    }
  }
  return out;
}

/** Every Persian string in a case. */
function persian(c: CaseStudy): [string, string][] {
  return [
    ...texts(c).map(([where, t]): [string, string] => [where, t.fa]),
    ...c.takeaways.fa.map((s, i): [string, string] => [`${c.id}.takeaways.${i}`, s]),
  ];
}

describe('case studies', () => {
  it('there are some, and their ids are unique', () => {
    expect(CASE_STUDIES.length).toBeGreaterThanOrEqual(3);
    const ids = CASE_STUDIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(CASE_STUDIES.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    it('has 10–16 steps, at least 3 of them decisions, with unique step ids', () => {
      expect(c.steps.length).toBeGreaterThanOrEqual(10);
      expect(c.steps.length).toBeLessThanOrEqual(16);
      expect(c.steps.filter((s) => s.kind === 'choose' || s.kind === 'multi').length).toBeGreaterThanOrEqual(3);
      const ids = c.steps.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('takes about 10–20 minutes', () => {
      expect(c.minutes).toBeGreaterThanOrEqual(10);
      expect(c.minutes).toBeLessThanOrEqual(20);
    });

    it('every text is filled in all three languages', () => {
      for (const [where, t] of texts(c)) {
        for (const lang of LANG_CODES) expect(t[lang]?.trim(), `${where}.${lang}`).toBeTruthy();
      }
    });

    it('takeaways: 3 to 5, the same number in every language, none empty', () => {
      const n = c.takeaways.en.length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
      for (const lang of LANG_CODES) {
        expect(c.takeaways[lang].length, lang).toBe(n);
        for (const s of c.takeaways[lang]) expect(s.trim(), lang).not.toBe('');
      }
    });

    it('Persian is written with Persian letters (ی and ک, not the Arabic ي and ك)', () => {
      for (const [where, s] of persian(c)) expect(s, where).not.toMatch(/[يك]/);
    });

    it('every choose step has 3–4 options and exactly one best', () => {
      for (const s of c.steps) {
        if (s.kind !== 'choose') continue;
        expect(s.options.length, s.id).toBeGreaterThanOrEqual(3);
        expect(s.options.length, s.id).toBeLessThanOrEqual(4);
        expect(s.options.filter((o) => o.grade === 'best').length, s.id).toBe(1);
      }
    });

    it('every multi step has at least two best options', () => {
      for (const s of c.steps) {
        if (s.kind !== 'multi') continue;
        expect(s.options.filter((o) => o.grade === 'best').length, s.id).toBeGreaterThanOrEqual(2);
      }
    });

    it('option ids are unique within each step', () => {
      for (const s of c.steps) {
        if (s.kind === 'read') continue;
        const ids = s.options.map((o) => o.id);
        expect(new Set(ids).size, s.id).toBe(ids.length);
      }
    });

    it('cites at least one source, each with a DOI, a PMID or a URL', () => {
      expect(c.sources.length).toBeGreaterThanOrEqual(1);
      for (const src of c.sources) {
        expect(src.cite.trim(), 'cite').not.toBe('');
        expect(Boolean(src.doi || src.pmid || src.url), src.cite).toBe(true);
      }
    });
  });
});
