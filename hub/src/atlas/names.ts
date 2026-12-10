import type { Lang } from '../i18n/langs';

/**
 * Names of the structures in the atlas.
 *
 * The model's own names are English (BodyParts3D and Z-Anatomy both follow Terminologia
 * Anatomica), with the side written into the name: "Left biceps brachii". We split the side
 * off, so that one glossary entry serves both sides, and look the rest up in
 * src/atlas/glossary/<lang>.json. A structure with no entry falls back to English, which is
 * never wrong, only untranslated.
 */
export type Side = 'left' | 'right' | null;

const SIDE = /\b(left|right)\b\s*/gi;

/** "Acromial part of left deltoid" → { key: "acromial part of deltoid", side: "left" } */
export function splitName(name: string): { key: string; side: Side } {
  const found = /\b(left|right)\b/i.exec(name);
  const key = name.replace(SIDE, '').replace(/\s+/g, ' ').trim().toLowerCase();
  return { key, side: found ? (found[1].toLowerCase() as 'left' | 'right') : null };
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type Glossary = Record<string, string>;

/** The name to show for a structure, without its side. */
export function localName(name: string, lang: Lang, glossary?: Glossary): string {
  const { key } = splitName(name);
  if (lang !== 'en') {
    const hit = glossary?.[key];
    if (hit) return hit;
  }
  return sentence(key);
}

/** The glossary of a language, loaded when the atlas needs it. English needs none. */
export async function loadGlossary(lang: Lang): Promise<Glossary | undefined> {
  if (lang === 'fa') return (await import('./glossary/fa.json')).default;
  if (lang === 'tr') return (await import('./glossary/tr.json')).default;
  return undefined;
}
