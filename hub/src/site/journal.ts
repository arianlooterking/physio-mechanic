import type { CollectionEntry } from 'astro:content';
import { LANG_CODES, type Lang } from '../i18n/langs';

export type Note = { slug: string; lang: Lang; entry: CollectionEntry<'journal'> };

/**
 * All published notes in every language, newest first.
 * `astro:content` is imported lazily so the pure helpers below can be unit-tested outside Astro.
 */
export async function getAllNotes(): Promise<Note[]> {
  const { getCollection } = await import('astro:content');
  const all = await getCollection('journal', (e) => !e.data.draft);
  return all
    .map((entry) => {
      const [slug, file] = entry.id.split('/');
      return { slug, lang: file as Lang, entry };
    })
    .sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime() || a.slug.localeCompare(b.slug));
}

/** Published notes in one language, newest first. */
export async function getNotes(lang: Lang): Promise<Note[]> {
  return (await getAllNotes()).filter((n) => n.lang === lang);
}

/** The languages a note exists in, in the site's language order. */
export function langsOf(notes: readonly { slug: string; lang: Lang }[], slug: string): Lang[] {
  const have = new Set(notes.filter((n) => n.slug === slug).map((n) => n.lang));
  return LANG_CODES.filter((l) => have.has(l));
}

/** The calendar date of a note as YYYY-MM-DD (front matter dates are UTC midnight). */
export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// ---------- pure helpers (tested in tests/journal.test.ts) ----------

/** Markdown reduced to the words a reader reads: no code, tags, URLs, footnote markers or markup. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\^[^\]]+\]:?/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#>*_`|~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Words in a text: runs of letters or digits (a Persian half-space keeps a compound as one word). */
export function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Silent reading speed, words per minute. Turkish words are longer on average, so fewer per minute. */
export const WORDS_PER_MINUTE: Record<Lang, number> = { en: 230, tr: 190, fa: 200 };

/** Minutes to read a Markdown body, rounded up, never less than one. */
export function readingMinutes(markdown: string, lang: Lang): number {
  return Math.max(1, Math.ceil(wordCount(plainText(markdown)) / WORDS_PER_MINUTE[lang]));
}

/** Items grouped by calendar year (UTC), keeping their order. Expects items sorted by date. */
export function groupByYear<T>(items: readonly T[], dateOf: (item: T) => Date): { year: number; items: T[] }[] {
  const groups: { year: number; items: T[] }[] = [];
  for (const item of items) {
    const year = dateOf(item).getUTCFullYear();
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.items.push(item);
    else groups.push({ year, items: [item] });
  }
  return groups;
}

/** Text made safe for XML element content and attribute values. Drops characters XML 1.0 forbids. */
export function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * An address for the feed. With the site's address known, absolute; without it, root-relative
 * (feed readers resolve those against the feed's own URL).
 */
export function feedUrl(path: string, site?: URL | string): string {
  return site ? new URL(path, site).href : path;
}

/** The two neighbours of a note in a newest-first list: the earlier one and the later one. */
export function neighbours<T>(list: readonly T[], index: number): { earlier?: T; later?: T } {
  return { earlier: list[index + 1], later: index > 0 ? list[index - 1] : undefined };
}

/** A template split into literal text and {placeholder} keys, so a placeholder can become markup. */
export function splitTemplate(template: string): (string | { key: string })[] {
  const out: (string | { key: string })[] = [];
  let at = 0;
  for (const m of template.matchAll(/\{(\w+)\}/g)) {
    if (m.index > at) out.push(template.slice(at, m.index));
    out.push({ key: m[1] });
    at = m.index + m[0].length;
  }
  if (at < template.length) out.push(template.slice(at));
  return out;
}

/**
 * Text cut into runs of Latin script and the rest, so Latin names, licence names and URLs
 * can be isolated (`<bdi dir="ltr">`) inside Persian text. A Latin run starts with a letter and may
 * hold digits, spaces and the punctuation used in names and licences (CC BY-SA 4.0, llm-junkie/ha).
 */
export function splitLatin(text: string): { text: string; latin: boolean }[] {
  const out: { text: string; latin: boolean }[] = [];
  let at = 0;
  const re = /[A-Za-zÀ-ɏ][A-Za-z0-9À-ɏ.,:/\-’'&© ]*[A-Za-z0-9À-ɏ]/g;
  for (const m of text.matchAll(re)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index), latin: false });
    out.push({ text: m[0], latin: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), latin: false });
  return out;
}
