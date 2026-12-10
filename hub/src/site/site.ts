import type { Lang } from '../i18n/langs';

/**
 * Facts about the person the site belongs to. Only what she or Arian has given us goes here.
 * Empty fields are simply not shown; never fill them with guesses.
 */
export const PERSON = {
  name: {
    en: { title: 'Dr.', given: 'Leila', family: 'Pourzebarjad' },
    tr: { title: 'Dr.', given: 'Leila', family: 'Pourzebarjad' },
    fa: { title: 'دکتر', given: 'لیلا', family: 'پورزبرجد' },
  } satisfies Record<Lang, { title: string; given: string; family: string }>,
  /** e.g. degree, speciality, city, clinic, email, Instagram: to be provided. */
  role: { en: '', tr: '', fa: '' } satisfies Record<Lang, string>,
  email: '',
  links: [] as { label: string; url: string }[],
};

export function fullName(lang: Lang, withTitle = true): string {
  const n = PERSON.name[lang];
  return `${withTitle ? n.title + ' ' : ''}${n.given} ${n.family}`;
}

/**
 * Everything on the desk. To add a tool: add it here, add its words to
 * src/i18n/dict/home.ts (desk.items.<id>), and build its pages under src/pages/[lang]/<path>.
 * Order is the order on the home page and in the navigation.
 */
export type Tool = {
  id: 'atlas' | 'lab' | 'journal' | 'biomana' | 'tests' | 'exercises' | 'cases' | 'desk';
  status: 'live' | 'planned';
  /** Path inside the site (no language prefix), or a full URL for a tool that lives elsewhere. */
  to?: string;
  /** Languages the tool really works in. */
  langs: readonly Lang[];
  /** Shown in the top navigation. */
  nav?: boolean;
};

export const TOOLS: readonly Tool[] = [
  { id: 'atlas', status: 'live', to: 'atlas/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'tests', status: 'live', to: 'tests/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'exercises', status: 'live', to: 'exercises/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'cases', status: 'live', to: 'cases/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'lab', status: 'live', to: 'lab/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'journal', status: 'live', to: 'journal/', langs: ['fa', 'tr', 'en'], nav: true },
  { id: 'biomana', status: 'live', to: 'https://biomana.don-aasd.workers.dev/', langs: ['fa'], nav: true },
  // Not in the navigation: only she signs in there. The header shows her a link once she has (Header.astro).
  { id: 'desk', status: 'live', to: 'desk/', langs: ['fa', 'tr', 'en'] },
];

export const isExternal = (to?: string) => !!to && /^https?:\/\//.test(to);
