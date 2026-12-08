// Every dictionary in src/i18n/dict/ is checked, including ones added later:
// the same keys in all three languages, nothing empty, the same {placeholders}.
import { describe, expect, it } from 'vitest';
import { LANG_CODES } from '../src/i18n/langs';
import { defineDict, fill, href, num } from '../src/i18n';

type Tree = { [key: string]: string | Tree };
type Dict = Record<string, Tree>;

const modules = import.meta.glob<Record<string, unknown>>('../src/i18n/dict/*.ts', { eager: true });

const isDict = (v: unknown): v is Dict =>
  !!v && typeof v === 'object' && LANG_CODES.every((l) => typeof (v as Dict)[l] === 'object' && (v as Dict)[l] !== null);

const dicts: [string, Dict][] = [];
for (const [file, exports] of Object.entries(modules)) {
  for (const [name, value] of Object.entries(exports)) {
    if (isDict(value)) dicts.push([`${file.split('/').pop()} › ${name}`, value]);
  }
}

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    if (typeof v === 'string') out.set(prefix + k, v);
    else for (const [kk, vv] of flatten(v, `${prefix}${k}.`)) out.set(kk, vv);
  }
  return out;
}
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('dictionaries', () => {
  it('are found', () => {
    expect(dicts.length).toBeGreaterThanOrEqual(3);
    expect(Object.keys(modules).length).toBeGreaterThanOrEqual(3);
  });

  it('every file in src/i18n/dict exports at least one dictionary', () => {
    for (const [file, exports] of Object.entries(modules)) {
      expect(Object.values(exports).some(isDict), file).toBe(true);
    }
  });

  describe.each(dicts)('%s', (_name, dict) => {
    const en = flatten(dict.en);

    it.each(LANG_CODES.filter((l) => l !== 'en'))('%s has exactly the keys of English', (lang) => {
      expect([...flatten(dict[lang]).keys()].sort()).toEqual([...en.keys()].sort());
    });

    it.each(LANG_CODES)('%s has no empty string', (lang) => {
      for (const [key, value] of flatten(dict[lang])) expect(value.trim(), `${lang}.${key}`).not.toBe('');
    });

    it.each(LANG_CODES.filter((l) => l !== 'en'))('%s keeps the {placeholders} of English', (lang) => {
      const other = flatten(dict[lang]);
      for (const [key, value] of en) expect(placeholders(other.get(key) ?? ''), `${lang}.${key}`).toBe(placeholders(value));
    });

    it('Persian is written with Persian letters (ی and ک, not the Arabic ي and ك)', () => {
      for (const [key, value] of flatten(dict.fa)) expect(value, `fa.${key}`).not.toMatch(/[يك]/);
    });

    it('Turkish and English contain no Persian or Arabic script by accident', () => {
      for (const lang of ['tr', 'en'] as const) {
        for (const [key, value] of flatten(dict[lang])) expect(value, `${lang}.${key}`).not.toMatch(/[؀-ۿ]/);
      }
    });
  });
});

describe('helpers', () => {
  it('defineDict hands the three languages back', () => {
    const d = defineDict({ en: { a: 'x' }, fa: { a: 'ی' }, tr: { a: 'z' } });
    expect(d.fa.a).toBe('ی');
  });

  it('fill writes numbers in the digits of the language and refuses a missing value', () => {
    expect(fill('en', '{n} of {total}', { n: 2, total: 3 })).toBe('2 of 3');
    expect(fill('fa', '{n} از {total}', { n: 2, total: 13 })).toBe('۲ از ۱۳');
    expect(fill('tr', '{name} kası', { name: 'Deltoid' })).toBe('Deltoid kası');
    expect(() => fill('en', '{missing}', {})).toThrow();
  });

  it('num does not group thousands', () => {
    expect(num('en', 2234)).toBe('2234');
    expect(num('fa', 856)).toBe('۸۵۶');
  });

  it('href builds addresses that end with a slash', () => {
    expect(href('fa')).toBe('/fa/');
    expect(href('tr', 'atlas/')).toBe('/tr/atlas/');
  });
});
