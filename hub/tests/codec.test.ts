import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { decodeLayer, encodeLayer, isGzip } from '../src/atlas/codec';

describe('PZB1 codec', () => {
  it('round-trips a small mesh', () => {
    const positions = new Uint16Array([0, 0, 0, 8191, 0, 12, 0, 8191, 4000, 8191, 8191, 8191, 5, 6, 7]);
    const indices = new Uint32Array([0, 1, 2, 2, 1, 3, 3, 1, 4]);
    const back = decodeLayer(encodeLayer({ vertexCount: 5, indexCount: 9, positions, indices }));
    expect([...back.positions]).toEqual([...positions]);
    expect([...back.indices]).toEqual([...indices]);
  });

  it('refuses indices that are not in first-use order', () => {
    expect(() => encodeLayer({ vertexCount: 3, indexCount: 3, positions: new Uint16Array(9), indices: new Uint32Array([2, 1, 0]) })).toThrow();
  });

  it('refuses a truncated or foreign file', () => {
    expect(() => decodeLayer(new Uint8Array(40))).toThrow();
  });
});

describe('shipped atlas files', () => {
  const dir = join(__dirname, '..', 'public', 'atlas');
  for (const set of ['figure', 'atlas']) {
    it(`${set}: every layer decodes and matches its manifest`, () => {
      const manifest = JSON.parse(readFileSync(join(dir, `${set}.json`), 'utf8'));
      expect(manifest.layers.map((l: { id: string }) => l.id)).toEqual(['bone', 'muscle', 'nerve']);
      let parts = 0;
      for (const layer of manifest.layers) {
        const file = join(dir, layer.file);
        expect(existsSync(file)).toBe(true);
        const packed = new Uint8Array(readFileSync(file));
        expect(isGzip(packed)).toBe(true);
        expect(packed.byteLength).toBe(layer.bytes);
        const mesh = decodeLayer(new Uint8Array(gunzipSync(packed)));
        expect(mesh.vertexCount).toBe(layer.vertexCount);
        expect(mesh.indexCount).toBe(layer.indexCount);
        let max = 0;
        for (const v of mesh.positions) if (v > max) max = v;
        expect(max).toBeLessThanOrEqual(layer.qmax);
        parts += layer.parts;
      }
      expect(manifest.parts.length).toBe(parts);
      for (const p of manifest.parts) expect(p.name.trim()).not.toBe('');
    });
  }
});
