/**
 * From meshes to structures. The model sometimes draws one structure as several meshes
 * with the same name (the two heads of flexor digitorum superficialis, for example), so
 * the atlas groups meshes by name: what the reader selects, hides or is asked to find is a structure.
 */
import type { Lang } from '../i18n/langs';
import { localName, splitName, type Glossary, type Side } from './names';

export type LayerName = 'bone' | 'muscle' | 'nerve';

/** The fields of a mesh that the grouping needs (the renderer's Part and the manifest's rows both fit). */
export type PartLike = {
  id: string;
  name: string;
  layer: LayerName;
  lo: readonly number[];
  hi: readonly number[];
};

export type Structure = {
  /** Id of the structure's first mesh; this is what a shared link carries. */
  id: string;
  /** Name without the side, lower case: the glossary's key. */
  key: string;
  side: Side;
  layer: LayerName;
  /** Positions of its meshes in the manifest. */
  parts: number[];
  /** Name in the page's language (English when there is no translation yet). */
  name: string;
  /** The English name, without the side. */
  english: string;
  /** True when `name` came from the glossary. */
  translated: boolean;
  lo: [number, number, number];
  hi: [number, number, number];
  centre: [number, number, number];
  /** Length of the box's diagonal, metres. */
  size: number;
};

export function buildStructures(parts: readonly PartLike[], lang: Lang, glossary?: Glossary): Structure[] {
  const byName = new Map<string, Structure>();
  const out: Structure[] = [];
  parts.forEach((p, index) => {
    const { key, side } = splitName(p.name);
    const groupKey = `${p.layer}|${side ?? ''}|${key}`;
    const found = byName.get(groupKey);
    if (found) {
      found.parts.push(index);
      for (let k = 0; k < 3; k++) {
        found.lo[k] = Math.min(found.lo[k], p.lo[k]);
        found.hi[k] = Math.max(found.hi[k], p.hi[k]);
      }
      return;
    }
    const english = localName(p.name, 'en');
    const name = localName(p.name, lang, glossary);
    const s: Structure = {
      id: p.id, key, side, layer: p.layer, parts: [index], name, english,
      translated: lang !== 'en' && !!glossary?.[key],
      lo: [p.lo[0], p.lo[1], p.lo[2]], hi: [p.hi[0], p.hi[1], p.hi[2]], centre: [0, 0, 0], size: 0,
    };
    byName.set(groupKey, s);
    out.push(s);
  });
  for (const s of out) {
    s.centre = [(s.lo[0] + s.hi[0]) / 2, (s.lo[1] + s.hi[1]) / 2, (s.lo[2] + s.hi[2]) / 2];
    s.size = Math.hypot(s.hi[0] - s.lo[0], s.hi[1] - s.lo[1], s.hi[2] - s.lo[2]);
  }
  return out;
}

/** The same structure on the other side of the body, if it has one. */
export function otherSide(all: readonly Structure[], s: Structure): Structure | undefined {
  if (!s.side) return undefined;
  return all.find((o) => o.key === s.key && o.layer === s.layer && o.side !== null && o.side !== s.side);
}

/** The structure a mesh belongs to, for every mesh. */
export function ownerOfPart(all: readonly Structure[], partCount: number): (Structure | undefined)[] {
  const owner = new Array<Structure | undefined>(partCount);
  for (const s of all) for (const i of s.parts) owner[i] = s;
  return owner;
}
