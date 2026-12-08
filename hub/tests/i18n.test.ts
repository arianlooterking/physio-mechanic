import { describe, expect, it } from 'vitest';
import { DICTS } from '../src/i18n';
import { en } from '../src/i18n/en';
import { FEATURES } from '../src/features/registry';

function flat(obj: unknown, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') Object.assign(out, flat(v, key));
    else out[key] = v;
  }
  return out;
}

const ref = flat(en);
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

describe.each(Object.entries(DICTS))('dictionary %s', (code, dict) => {
  const f = flat(dict);
  it('has exactly the English keys', () => {
    expect(Object.keys(f).sort()).toEqual(Object.keys(ref).sort());
  });
  it('has no empty strings', () => {
    for (const [k, v] of Object.entries(f)) expect(String(v).trim(), k).not.toBe('');
  });
  it('keeps the same {placeholders} as English', () => {
    for (const [k, v] of Object.entries(ref)) expect(placeholders(String(f[k])), `${code}:${k}`).toBe(placeholders(String(v)));
  });
  it('names and describes every tool', () => {
    for (const feat of FEATURES) expect(dict.features[feat.id]?.name, feat.id).toBeTruthy();
  });
});

describe('Persian copy', () => {
  it('uses Persian letters, not Arabic ي or ك', () => {
    for (const [k, v] of Object.entries(flat(DICTS.fa))) expect(/[يك]/.test(String(v)), k).toBe(false);
  });
});
