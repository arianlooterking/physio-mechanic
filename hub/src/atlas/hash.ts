/**
 * The part of the atlas's state that lives in the address, so that a view can be shared:
 * `#p=FJ1234&l=mnb` selects a structure and shows all three layers.
 * The home page links with the short forms `#muscle`, `#nerve` and `#bone`.
 */
import type { LayerName } from './structures';

export type AtlasState = {
  /** Id of the selected structure. */
  part?: string;
  /** Layers shown. Undefined means "not said": the atlas keeps what it has. */
  layers?: LayerName[];
};

/** What the atlas opens with. The nerves are one switch away, so that the muscles read clearly first. */
export const OPENING: readonly LayerName[] = ['muscle', 'bone'];

const LETTER: Record<LayerName, string> = { muscle: 'm', nerve: 'n', bone: 'b' };
const ORDER: readonly LayerName[] = ['muscle', 'nerve', 'bone'];
const PRESETS: Record<string, LayerName[]> = {
  muscle: ['muscle', 'bone'],
  nerve: ['nerve', 'bone'],
  bone: ['bone'],
};

export function parseHash(hash: string): AtlasState {
  const text = hash.replace(/^#/, '');
  if (!text) return {};
  if (text in PRESETS) return { layers: [...PRESETS[text]] };
  const state: AtlasState = {};
  for (const pair of text.split('&')) {
    const [k, v = ''] = pair.split('=');
    if (k === 'p' && /^[\w-]{1,40}$/.test(v)) state.part = v;
    if (k === 'l') state.layers = ORDER.filter((l) => v.includes(LETTER[l]));
  }
  return state;
}

/** The hash for a state, '' when there is nothing to say (the opening layers, nothing selected). */
export function formatHash(state: { part?: string; layers: readonly LayerName[] }): string {
  const bits: string[] = [];
  if (state.part) bits.push(`p=${state.part}`);
  const shown = ORDER.filter((l) => state.layers.includes(l));
  const opening = shown.length === OPENING.length && OPENING.every((l) => shown.includes(l));
  if (!opening) bits.push(`l=${shown.map((l) => LETTER[l]).join('')}`);
  return bits.length ? `#${bits.join('&')}` : '';
}
