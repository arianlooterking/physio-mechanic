export const LANGS = [
  { code: 'fa', dir: 'rtl', name: 'فارسی', short: 'فا', hreflang: 'fa' },
  { code: 'tr', dir: 'ltr', name: 'Türkçe', short: 'TR', hreflang: 'tr' },
  { code: 'en', dir: 'ltr', name: 'English', short: 'EN', hreflang: 'en' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];
export const DEFAULT_LANG: Lang = 'fa';
export const LANG_CODES = LANGS.map((l) => l.code) as Lang[];

export function langInfo(code: Lang) {
  return LANGS.find((l) => l.code === code)!;
}

export function isLang(value: string | undefined): value is Lang {
  return !!value && (LANG_CODES as string[]).includes(value);
}
