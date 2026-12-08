/**
 * PZB1: the compact mesh format the atlas ships.
 * One file per layer (muscle, nerve, bone): quantized positions and a triangle
 * index stream, delta-coded so gzip packs them tightly. Normals are not stored;
 * the viewer computes smooth normals after loading.
 * The browser unpacks with the built-in DecompressionStream, so no WebAssembly
 * and no decoder library are needed. scripts/build-atlas.mjs writes these files;
 * tests/codec.test.ts checks the round trip.
 */
export type LayerMesh = {
  vertexCount: number;
  indexCount: number;
  /** xyz, quantized across the layer's bounding box (the manifest gives the range). */
  positions: Uint16Array;
  indices: Uint32Array;
};

const MAGIC = 0x31425a50; // "PZB1" little-endian

const zig16 = (d: number) => ((d << 1) ^ (d >> 15)) & 0xffff;
const unzig16 = (z: number) => ((z >>> 1) ^ -(z & 1)) & 0xffff;

export function encodeLayer(mesh: LayerMesh): Uint8Array {
  const { vertexCount: vc, indexCount: ic, positions, indices } = mesh;

  // Indices: 0 means "the next unseen vertex", n > 0 means "n back from it".
  const idx: number[] = [];
  let next = 0;
  for (let i = 0; i < ic; i++) {
    const v = indices[i];
    let d: number;
    if (v === next) { d = 0; next++; }
    else if (v < next) d = next - v;
    else throw new Error(`index ${v} skips ahead of ${next}: reorder the mesh by first use before encoding`);
    while (d >= 0x80) { idx.push((d & 0x7f) | 0x80); d >>>= 7; }
    idx.push(d);
  }

  const out = new Uint8Array(16 + vc * 6 + idx.length);
  const head = new DataView(out.buffer);
  head.setUint32(0, MAGIC, true);
  head.setUint32(4, vc, true);
  head.setUint32(8, ic, true);
  head.setUint32(12, idx.length, true);
  let o = 16;
  for (let c = 0; c < 3; c++) {
    let prev = 0;
    for (let i = 0; i < vc; i++) {
      const v = positions[i * 3 + c];
      const z = zig16(((v - prev) << 16) >> 16);
      out[o + i] = z & 0xff;
      out[o + vc + i] = z >> 8;
      prev = v;
    }
    o += vc * 2;
  }
  out.set(idx, o);
  return out;
}

export function decodeLayer(bytes: Uint8Array): LayerMesh {
  const head = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 16 || head.getUint32(0, true) !== MAGIC) throw new Error('Not a PZB1 mesh');
  const vc = head.getUint32(4, true);
  const ic = head.getUint32(8, true);
  const idxBytes = head.getUint32(12, true);
  if (bytes.byteLength !== 16 + vc * 6 + idxBytes) throw new Error('PZB1 mesh is truncated');

  const positions = new Uint16Array(vc * 3);
  const indices = new Uint32Array(ic);
  let o = 16;
  for (let c = 0; c < 3; c++) {
    let prev = 0;
    for (let i = 0; i < vc; i++) {
      prev = (prev + unzig16(bytes[o + i] | (bytes[o + vc + i] << 8))) & 0xffff;
      positions[i * 3 + c] = prev;
    }
    o += vc * 2;
  }
  let next = 0;
  for (let i = 0; i < ic; i++) {
    let d = 0, shift = 0, b: number;
    do { b = bytes[o++]; d |= (b & 0x7f) << shift; shift += 7; } while (b & 0x80);
    if (d === 0) indices[i] = next++;
    else indices[i] = next - d;
  }
  if (next !== vc) throw new Error('PZB1 index stream does not match its vertex count');
  return { vertexCount: vc, indexCount: ic, positions, indices };
}

/** True when the bytes start with the gzip signature. */
export function isGzip(bytes: Uint8Array) {
  return bytes.byteLength > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}
