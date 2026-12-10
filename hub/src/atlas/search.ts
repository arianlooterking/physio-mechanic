/**
 * Searching the atlas by name, in the page's language and in English at once.
 * Text is "folded" first so that typing habits do not matter: capitals, accents
 * (ş = s, ö = o, ı = i), the Arabic forms of Persian letters (ي = ی, ك = ک),
 * half-spaces and Persian or Arabic digits.
 */
import type { Structure } from './structures';

const MAP: Record<string, string> = {
  'ı': 'i', 'İ': 'i', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'đ': 'd', 'ł': 'l',
  'ي': 'ی', 'ى': 'ی', 'ئ': 'ی', 'ك': 'ک', 'ة': 'ه', 'ۀ': 'ه', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و', 'ە': 'ه',
  '‌': ' ', '‍': '', 'ـ': '', // half-space, joiner, tatweel
};
const DIGITS = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩';

/** Reduce a name or a query to the form in which the two are compared. */
export function fold(text: string): string {
  let out = '';
  for (const ch of text.normalize('NFKD')) {
    const code = ch.codePointAt(0)!;
    // Combining marks: Latin accents, Arabic vowel signs, the hamza above.
    if ((code >= 0x300 && code <= 0x36f) || (code >= 0x64b && code <= 0x65f) || code === 0x670) continue;
    const d = DIGITS.indexOf(ch);
    if (d >= 0) { out += String(d % 10); continue; }
    out += MAP[ch] ?? ch;
  }
  return out.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export type SearchWords = { left: string; right: string };

export type Entry = { structure: Structure; hay: string; local: string; english: string };

/** Prepare the structures for searching. `sides` are the page language's words for left and right. */
export function buildIndex(structures: readonly Structure[], sides: SearchWords): Entry[] {
  return structures.map((structure) => {
    const local = fold(structure.name), english = fold(structure.english);
    // Also findable when a half-space is typed as nothing at all («سینهای» for «سینه‌ای»).
    const tight = structure.name.includes('\u200c') ? fold(structure.name.replace(/\u200c/g, '')) : '';
    const side = structure.side ? `${fold(sides[structure.side])} ${structure.side}` : '';
    return { structure, local, english, hay: `${local} ${tight} ${english} ${side}` };
  });
}

/**
 * Structures whose name holds every word of the query, best first:
 * a name that starts with the query, then a word that starts with it, then any match;
 * shorter names before longer ones. The two sides of a pair stay next to each other.
 */
export function search(index: readonly Entry[], query: string, limit = 24): Structure[] {
  const q = fold(query);
  if (!q) return [];
  const words = q.split(' ');
  const scored: { e: Entry; score: number; order: number }[] = [];
  index.forEach((e, order) => {
    for (const w of words) if (!e.hay.includes(w)) return;
    let best = 3;
    for (const name of [e.local, e.english]) {
      const rank = name.startsWith(q) ? 0 : (` ${name}`).includes(` ${q}`) ? 1 : name.includes(q) ? 2 : 3;
      if (rank < best) best = rank;
    }
    scored.push({ e, score: best * 1000 + Math.min(e.local.length, 999), order });
  });
  scored.sort((a, b) => a.score - b.score || a.e.local.localeCompare(b.e.local) || a.order - b.order);
  return scored.slice(0, limit).map((s) => s.e.structure);
}
