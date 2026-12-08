// The labels on the home page's figure must name structures that exist in the mesh set it loads.
import { describe, expect, it } from 'vitest';
import figure from '../public/atlas/figure.json';
import { PLATE } from '../src/site/plate';
import { home } from '../src/i18n/dict/home';
import { LANG_CODES } from '../src/i18n/langs';

const byName = new Map(figure.parts.map((p) => [p.name.toLowerCase(), p]));
const layerOfStop = { 1: 'muscle', 2: 'nerve', 3: 'bone' } as const;

describe('home page plate', () => {
  it.each(PLATE.map((p) => [p.key, p] as const))('%s exists on both sides of the figure, in the layer of its stop', (_key, label) => {
    for (const side of ['left', 'right']) {
      const part = byName.get(label.part.replace('SIDE', side).toLowerCase());
      expect(part, label.part.replace('SIDE', side)).toBeDefined();
      expect(part!.layer).toBe(layerOfStop[label.stop]);
    }
  });

  it('has a name for every label in every language', () => {
    for (const lang of LANG_CODES) {
      for (const p of PLATE) expect(home[lang].labels[p.key], `${lang}.${p.key}`).toBeTruthy();
    }
  });

  it('labels each structure once', () => {
    expect(new Set(PLATE.map((p) => p.key)).size).toBe(PLATE.length);
    expect(new Set(PLATE.map((p) => p.part)).size).toBe(PLATE.length);
  });
});
