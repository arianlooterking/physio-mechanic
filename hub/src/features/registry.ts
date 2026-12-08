import type { Lang } from '../i18n/langs';

/**
 * Every tool in the hub. To add one: add an entry here, add its name and
 * summary under `features` in all three dictionaries, and (for an internal
 * tool) add its pages under src/pages/[lang]/<id>/.
 * Order matters: it is the order the tools appear on the dial and in the grid.
 */
export type Feature = {
  id: 'biomana' | 'exercises' | 'tests' | 'cases' | 'notes';
  status: 'live' | 'planned';
  /** External URL, or a path inside the hub without the language prefix. */
  href?: string;
  /** Languages the tool itself is available in. */
  langs: readonly Lang[];
  icon: 'bone' | 'band' | 'goniometer' | 'path' | 'page';
};

export const FEATURES: readonly Feature[] = [
  { id: 'biomana', status: 'live', href: 'https://biomana.don-aasd.workers.dev/', langs: ['fa'], icon: 'bone' },
  { id: 'tests', status: 'planned', langs: ['fa', 'tr', 'en'], icon: 'goniometer' },
  { id: 'exercises', status: 'planned', langs: ['fa', 'tr', 'en'], icon: 'band' },
  { id: 'cases', status: 'planned', langs: ['fa', 'tr', 'en'], icon: 'path' },
  { id: 'notes', status: 'planned', langs: ['fa', 'tr', 'en'], icon: 'page' },
];

export function isExternal(f: Feature) {
  return !!f.href && /^https?:\/\//.test(f.href);
}
