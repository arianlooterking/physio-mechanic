import { en, type Dict } from './en';
import { fa } from './fa';
import { tr } from './tr';
import { LANGS, type Lang } from './langs';

export const DICTS: Record<Lang, Dict> = { en, fa, tr };

export function t(lang: Lang): Dict {
  return DICTS[lang];
}

/** Fill {placeholders}; numbers are written in the language's own digits. */
export function fill(lang: Lang, template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const v = vars[key];
    if (v === undefined) throw new Error(`Missing value for {${key}} in "${template}"`);
    return typeof v === 'number' ? num(lang, v) : v;
  });
}

export function num(lang: Lang, n: number): string {
  return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : lang, { useGrouping: false }).format(n);
}

/** List of language names, written in the reader's language. */
export function langList(lang: Lang, codes: readonly Lang[]): string {
  const names = new Intl.DisplayNames([lang], { type: 'language' });
  return new Intl.ListFormat(lang, { type: 'conjunction' }).format(codes.map((c) => names.of(c) ?? c));
}

export { LANGS };
