// Builds the atlas meshes in public/atlas/ from the open anatomy data.
//
//   node scripts/build-atlas.mjs --bp3d <dir> --nerves <dir> --nerves-manifest <atlas.json>
//
//   --bp3d             folder with atlas.json and body-N.bin from github.com/ashemag/human-atlas
//                      (BodyParts3D 4.0, CC BY 4.0), chunks gunzipped
//   --nerves           folder with z-nerves-male-N.bin from github.com/llm-junkie/ha
//                      (Z-Anatomy nerves registered to the same body, CC BY-SA 4.0), gunzipped
//   --nerves-manifest  that fork's public/models/atlas.json
//
// The source files are not kept in this repository; public/atlas/ is the built result.
// Needs Node 22.18+ (it imports the TypeScript codec directly).
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { encodeLayer, decodeLayer } from '../src/atlas/codec.ts';

const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const bp3dDir = arg('bp3d'), nerveDir = arg('nerves'), nerveManifest = arg('nerves-manifest');
if (!bp3dDir || !nerveDir || !nerveManifest) { console.error('See the usage note at the top of this file.'); process.exit(1); }
const outDir = new URL('../public/atlas/', import.meta.url).pathname;
fs.mkdirSync(outDir, { recursive: true });
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

// ---- which source meshes go in which layer ---------------------------------
const MUSCLES_FILED_UNDER_BONE = /fibularis|levator scapulae|subscapularis|tibialis|tensor fasciae latae/i;
const NOT_A_BONE = /gingiva|cricoid|thyroid cartilage|arytenoid|corniculate|cuneiform cartilage|iliotibial/i;
// Muscles of the eye, larynx, pharynx, tongue, palate, ear and heart: real, but hidden inside
// the head, neck and chest, and not what a movement atlas is for.
const DEEP_SMALL_MUSCLES = new RegExp([
  '^(left|right) (superior|inferior|medial|lateral) rectus$', '^(left|right) (superior|inferior) oblique$',
  'levator palpebrae', 'aryten', 'cricothyroid', 'crico-arytenoid', 'thyro-', 'vocalis', 'constrictor', 'palat', 'uvula', 'gloss', 'lingual',
  'longitudinal muscle of tongue', 'transverse muscle of tongue', 'vertical muscle of tongue', 'stapedius', 'tensor tympani', 'papillary',
  'salpingo', 'stylopharyngeus', 'tensor veli', 'levator veli', 'ary-epiglott', 'thyro-epiglott', 'orbitalis', 'tarsal', 'cremaster',
  'sphincter', 'bulbospongiosus', 'ischiocavernosus', 'trachealis', 'aryepiglott',
].join('|'), 'i');
const TENDONS_WITH_MUSCLE = /calcaneal tendon|iliotibial tract|linea alba|interosseous membrane/i;

function layerOf(part) {
  const n = part.name;
  if (part.system === 'muscular') return DEEP_SMALL_MUSCLES.test(n) ? null : 'muscle';
  if (part.system === 'skeletal') {
    if (MUSCLES_FILED_UNDER_BONE.test(n)) return 'muscle';
    if (/iliotibial/i.test(n)) return 'muscle';
    return NOT_A_BONE.test(n) ? null : 'bone';
  }
  if (part.system === 'connective') return /tensor fasciae latae/i.test(n) || TENDONS_WITH_MUSCLE.test(n) ? 'muscle' : null;
  return null;
}

// ---- read the sources ------------------------------------------------------
// The source repeats a vertex wherever its normal changes. Joining those copies lets the
// simplifier work across the seams; the viewer computes smooth normals itself.
function weld(positions, indices) {
  const seen = new Map(), remap = new Uint32Array(positions.length / 3), out = [];
  for (let i = 0; i < remap.length; i++) {
    const key = `${positions[i * 3]},${positions[i * 3 + 1]},${positions[i * 3 + 2]}`;
    let n = seen.get(key);
    if (n === undefined) { n = out.length / 3; seen.set(key, n); out.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]); }
    remap[i] = n;
  }
  const welded = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = remap[indices[i]], b = remap[indices[i + 1]], c = remap[indices[i + 2]];
    if (a !== b && b !== c && a !== c) welded.push(a, b, c);
  }
  return { positions: new Float32Array(out), indices: new Uint32Array(welded) };
}

function readSet(dir, manifestPath, keep) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const chunks = new Map();
  const chunk = (i) => {
    if (!chunks.has(i)) chunks.set(i, fs.readFileSync(path.join(dir, path.basename(manifest.chunks[i].url))));
    return chunks.get(i);
  };
  const out = [];
  for (const p of manifest.parts) {
    const layer = keep(p);
    if (!layer) continue;
    const b = chunk(p.chunk);
    // Copy out of the chunk: offsets are 4-byte aligned, but the Buffer itself may not be.
    const slice = (off, len) => b.buffer.slice(b.byteOffset + off, b.byteOffset + off + len);
    out.push({
      id: p.id, name: p.name, layer,
      ...weld(new Float32Array(slice(p.positions, p.vertexCount * 12)), new Uint32Array(slice(p.indices, p.indexCount * 4))),
    });
  }
  return out;
}

const source = [
  ...readSet(bp3dDir, path.join(bp3dDir, 'atlas.json'), layerOf),
  ...readSet(nerveDir, nerveManifest, (p) => (p.provenance?.source === 'Z-Anatomy' ? 'nerve' : null)),
];
const LAYERS = ['bone', 'muscle', 'nerve'];
console.log('source parts:', Object.fromEntries(LAYERS.map((l) => [l, source.filter((p) => p.layer === l).length])));

// ---- simplify, merge and write one level of detail -------------------------
function simplify(part, ratio, error) {
  const target = Math.max(60, Math.floor((part.indices.length * ratio) / 3) * 3);
  let indices = part.indices;
  if (target < indices.length) [indices] = MeshoptSimplifier.simplify(part.indices, part.positions, 3, target, error);
  // Reorder triangles for the GPU cache, then vertices by first use (the codec relies on that).
  const [remap, count] = MeshoptEncoder.reorderMesh(indices, true, true);
  const positions = new Float32Array(count * 3);
  for (let old = 0; old < remap.length; old++) {
    const n = remap[old];
    if (n !== 0xffffffff) positions.set(part.positions.subarray(old * 3, old * 3 + 3), n * 3);
  }
  return { ...part, positions, indices, vertexCount: count };
}

function build(setName, ratios, error, bits) {
  const qmax = (1 << bits) - 1;
  const manifest = { format: 'PZB1', set: setName, units: 'metres, Y up', layers: [], parts: [] };
  let totalTris = 0, totalBytes = 0;
  for (const layer of LAYERS) {
    const parts = source.filter((p) => p.layer === layer).map((p) => simplify(p, ratios[layer], error));
    const vc = parts.reduce((n, p) => n + p.vertexCount, 0), ic = parts.reduce((n, p) => n + p.indices.length, 0);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const p of parts) for (let i = 0; i < p.positions.length; i++) {
      const c = i % 3, v = p.positions[i];
      if (v < min[c]) min[c] = v;
      if (v > max[c]) max[c] = v;
    }
    const positions = new Uint16Array(vc * 3), indices = new Uint32Array(ic);
    let v0 = 0, i0 = 0;
    for (const p of parts) {
      const sum = [0, 0, 0], lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < p.vertexCount; i++) {
        for (let c = 0; c < 3; c++) {
          const v = p.positions[i * 3 + c];
          positions[(v0 + i) * 3 + c] = Math.round(((v - min[c]) / (max[c] - min[c])) * qmax);
          sum[c] += v; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v;
        }
      }
      for (let i = 0; i < p.indices.length; i++) indices[i0 + i] = p.indices[i] + v0;
      const r = (n) => Math.round(n * 1e4) / 1e4;
      manifest.parts.push({
        id: p.id, name: p.name, layer,
        v: [v0, p.vertexCount], i: [i0, p.indices.length],
        c: sum.map((s) => r(s / p.vertexCount)), lo: lo.map(r), hi: hi.map(r),
      });
      v0 += p.vertexCount; i0 += p.indices.length;
    }
    const mesh = { vertexCount: vc, indexCount: ic, positions, indices };
    const raw = encodeLayer(mesh);
    const back = decodeLayer(raw);
    if (Buffer.compare(Buffer.from(back.indices.buffer), Buffer.from(indices.buffer)) || Buffer.compare(Buffer.from(back.positions.buffer), Buffer.from(positions.buffer)))
      throw new Error(`${setName}/${layer}: round trip failed`);
    const packed = gzipSync(raw, { level: 9 });
    const file = `${setName}-${layer}.pzb`;
    fs.writeFileSync(path.join(outDir, file), packed);
    manifest.layers.push({ id: layer, file, bytes: packed.length, vertexCount: vc, indexCount: ic, qmax, min, max, parts: parts.length });
    totalTris += ic / 3; totalBytes += packed.length;
    console.log(`${file}: ${parts.length} parts, ${(ic / 3).toLocaleString()} triangles, ${(packed.length / 1e6).toFixed(2)} MB`);
  }
  fs.writeFileSync(path.join(outDir, `${setName}.json`), JSON.stringify(manifest));
  console.log(`${setName}: ${totalTris.toLocaleString()} triangles, ${(totalBytes / 1e6).toFixed(2)} MB\n`);
}

// "figure" is the light body on the home page; "atlas" is the detailed one in the atlas.
build('figure', { bone: 0.3, muscle: 0.26, nerve: 0.22 }, 0.01, 13);
build('atlas', { bone: 0.7, muscle: 0.6, nerve: 0.5 }, 0.004, 14);
