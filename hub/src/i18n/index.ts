import { LANGS, type Lang } from './langs';

type Tree = { [key: string]: string | Tree };
type Same<T> = { [K in keyof T]: T[K] extends string ? string : Same<T[K]> };

/**
 * One dictionary = one part of the site, in all three languages side by side.
 * English is the reference: the type check fails if Persian or Turkish misses a key,
 * and tests/i18n.test.ts checks every dictionary in src/i18n/dict/ for empty strings
 * and mismatched {placeholders}.
 */
export function defineDict<T extends Tree>(dict: { en: T; fa: Same<T>; tr: Same<T> }): Record<Lang, Same<T>> {
  // English is the reference, and `Same` only widens its literal strings to `string`.
  return dict as unknown as Record<Lang, Same<T>>;
}

/** Fill {placeholders}; numbers are written in the language's own digits. */
export function fill(lang: Lang, template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const v = vars[key];
    if (v === undefined) throw new Error(`Missing value for {${key}} in "${template}"`);
    return typeof v === 'number' ? num(lang, v) : v;
  });
}

export function locale(lang: Lang): string {
  return lang === 'fa' ? 'fa-IR' : lang === 'tr' ? 'tr-TR' : 'en-GB';
}

export function num(lang: Lang, n: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat(locale(lang), { useGrouping: false, ...options }).format(n);
}

export function date(lang: Lang, iso: string): string {
  return new Intl.DateTimeFormat(locale(lang), { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
}

/** List of language names, written in the reader's language. */
/**
 * The separator between short facts on one line ("Knee · 15 minutes · 13 steps"). Persian gets its comma:
 * a middle dot beside Persian digits reads as a zero (۰).
 */
export function sep(lang: Lang): string {
  return lang === 'fa' ? '، ' : ' · ';
}

export function langList(lang: Lang, codes: readonly Lang[]): string {
  const names = new Intl.DisplayNames([lang], { type: 'language' });
  return new Intl.ListFormat(lang, { type: 'conjunction' }).format(codes.map((c) => names.of(c) ?? c));
}

/** Address of a page in a language. `path` has no leading slash: '' is the home page, 'atlas/' the atlas. */
export function href(lang: Lang, path = ''): string {
  return `/${lang}/${path}`;
}

export { LANGS };
export type { Lang };
