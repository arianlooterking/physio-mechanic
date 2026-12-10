import { describe, expect, it } from 'vitest';
import atlas from '../public/atlas/atlas.json';
import figure from '../public/atlas/figure.json';
import fa from '../src/atlas/glossary/fa.json';
import tr from '../src/atlas/glossary/tr.json';
import { localName, splitName } from '../src/atlas/names';

describe('splitName', () => {
  it('takes the side out of the name, wherever it stands', () => {
    expect(splitName('Left biceps brachii')).toEqual({ key: 'biceps brachii', side: 'left' });
    expect(splitName('Acromial part of right deltoid')).toEqual({ key: 'acromial part of deltoid', side: 'right' });
    expect(splitName('Sesamoid bone of left foot')).toEqual({ key: 'sesamoid bone of foot', side: 'left' });
  });

  it('leaves a structure of the midline alone', () => {
    expect(splitName('Hyoid bone')).toEqual({ key: 'hyoid bone', side: null });
    expect(splitName('Linea alba')).toEqual({ key: 'linea alba', side: null });
  });

  it('does not mistake a word that only contains "left" or "right"', () => {
    expect(splitName('Upright column').side).toBeNull();
    expect(splitName('Cleft plate').key).toBe('cleft plate');
  });
});

describe('localName', () => {
  it('uses the glossary when it has the structure', () => {
    expect(localName('Left femur', 'fa', { femur: 'استخوان ران' })).toBe('استخوان ران');
  });

  it('falls back to English, with a capital, when it has not', () => {
    expect(localName('Left femur', 'fa', {})).toBe('Femur');
    expect(localName('right median nerve', 'tr')).toBe('Median nerve');
    expect(localName('Left femur', 'en', { femur: 'x' })).toBe('Femur');
  });
});

describe('glossaries', () => {
  const keys = new Set(atlas.parts.map((p) => splitName(p.name).key));

  it('the two mesh sets name the same structures', () => {
    expect(figure.parts.map((p) => p.id)).toEqual(atlas.parts.map((p) => p.id));
    expect(figure.parts.map((p) => p.name)).toEqual(atlas.parts.map((p) => p.name));
  });

  describe.each([['fa', fa as Record<string, string>], ['tr', tr as Record<string, string>]])('%s', (lang, glossary) => {
    const entries = Object.entries(glossary);

    it('translates only structures that are in the atlas', () => {
      for (const [key] of entries) expect(keys.has(key), `${lang}: "${key}" is not a structure of the atlas`).toBe(true);
    });

    it('has no empty name', () => {
      for (const [key, value] of entries) expect(value.trim(), `${lang}: ${key}`).not.toBe('');
    });

    if (lang === 'fa') {
      it('is written with Persian letters (ی and ک, not the Arabic ي and ك)', () => {
        for (const [key, value] of entries) expect(value, key).not.toMatch(/[يك]/);
      });
    }
  });
});
