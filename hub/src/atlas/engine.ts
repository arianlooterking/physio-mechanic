/**
 * The body renderer shared by the home page and the atlas.
 *
 * It loads a mesh set built by scripts/build-atlas.mjs (three layers: bone, muscle, nerve),
 * draws it with a hand-written shader, and exposes what the pages need: a camera pose,
 * a cutting plane per layer, a see-through "ghost" for the muscles, per-structure
 * visibility and highlight, picking, and projection of a 3D point to the screen.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, FrontSide, GreaterDepth, Mesh,
  NearestFilter, PerspectiveCamera, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, Vector3, Vector4,
  WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { decodeLayer, isGzip, type LayerMesh } from './codec';
import { FOV_DEGREES } from './constants';

export type LayerId = 'bone' | 'muscle' | 'nerve';
export const LAYER_IDS: readonly LayerId[] = ['bone', 'muscle', 'nerve'];

export type Part = {
  /** Position in the manifest; also the value the shaders use. */
  index: number;
  id: string;
  /** English name from the source data, e.g. "Left rectus femoris". */
  name: string;
  layer: LayerId;
  /** Centre of mass of the vertices, lowest corner, highest corner (metres, Y up). */
  c: [number, number, number];
  lo: [number, number, number];
  hi: [number, number, number];
};

type ManifestLayer = { id: LayerId; file: string; bytes: number; vertexCount: number; indexCount: number; qmax: number; min: number[]; max: number[]; parts: number };
type Manifest = { format: string; set: string; layers: ManifestLayer[]; parts: (Omit<Part, 'index'> & { v: [number, number]; i: [number, number] })[] };

/** Where the camera is: it orbits `target` at `radius`; angles are in degrees. */
export type Pose = {
  target: [number, number, number];
  radius: number;
  /** 0 looks at the front of the body; positive turns towards its left side. */
  az: number;
  el: number;
  /** Slide the picture right (shiftX) or up (shiftY), as a fraction of the canvas: 0.2 = a fifth of the way. */
  shiftX: number;
  shiftY: number;
};

const PALETTE: Record<LayerId, { base: string; shade: string; rim: string; inside: string; jitter: number; glow: number; shine: number; inflate: number }> = {
  bone: { base: '#f1e9d6', shade: '#3f4270', rim: '#ffffff', inside: '#2c2a4a', jitter: 0.05, glow: 0, shine: 0.1, inflate: 0 },
  muscle: { base: '#c04c40', shade: '#2e0b22', rim: '#ffb59c', inside: '#22081a', jitter: 0.2, glow: 0, shine: 0.16, inflate: 0 },
  // Nerves are drawn a little thicker than life so that they can be seen at all.
  nerve: { base: '#f7c22f', shade: '#96560c', rim: '#fff3c0', inside: '#5a3408', jitter: 0.04, glow: 0.3, shine: 0.1, inflate: 0.0011 },
};
const HIGHLIGHT = '#c8e24e';
const SCAN = '#fff0b0';
const GHOST = '#5f7df2';

const VERT = /* glsl */ `
  attribute float aPart;
  uniform sampler2D uState;
  uniform float uInflate;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec4 vState;
  varying float vPart;
  void main() {
    vState = texelFetch(uState, ivec2(int(aPart + 0.5), 0), 0);
    vPart = aPart;
    vec4 world = modelMatrix * vec4(position, 1.0);
    // A highlighted nerve is drawn thicker still, or it would be lost among the others.
    world.xyz += normal * uInflate * (1.0 + 2.6 * vState.g);
    vWorld = world.xyz;
    vNormal = normal;
    // A hidden structure is thrown outside the view volume.
    gl_Position = vState.r < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * world;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uBase, uShade, uRim, uInside, uHighlight, uScan, uKey, uBack;
  uniform vec4 uClip;
  uniform float uClipOn, uJitter, uGlow, uDim, uShine;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec4 vState;
  varying float vPart;

  float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

  void main() {
    float cut = dot(vWorld, uClip.xyz) + uClip.w; // above zero: on the removed side
    if (uClipOn > 0.5 && cut > 0.0) discard;

    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorld);
    vec3 col;
    if (gl_FrontFacing) {
      float facing = clamp(dot(n, v), 0.0, 1.0);
      float lit = smoothstep(-0.4, 0.9, dot(n, uKey));        // one soft light from the upper side
      float sky = n.y * 0.5 + 0.5;                             // surfaces that face the floor sit in shade
      float back = clamp(dot(n, uBack) + 0.15, 0.0, 1.0);
      float tint = (hash(vPart) - 0.5) * uJitter;
      vec3 base = uBase * (1.0 + tint) + vec3(tint * 0.25, 0.0, -tint * 0.2);
      col = mix(uShade, base, lit * mix(0.7, 1.0, sky));
      col *= mix(0.5, 1.0, smoothstep(0.0, 0.5, facing));     // edges darken, like a drawn contour
      col += uRim * pow(1.0 - facing, 3.0) * back * 0.85;      // light from behind catches the edges
      col += uRim * pow(max(dot(n, normalize(uKey + v)), 0.0), 28.0) * uShine;
      col += uBase * uGlow;
    } else {
      col = uInside;                                           // the inside of a structure that has been cut open
    }
    if (uClipOn > 0.5) col += uScan * smoothstep(0.014, 0.0, -cut) * 0.9;

    col = mix(col, uHighlight, vState.g * (gl_FrontFacing ? 0.82 : 0.4));
    col = mix(col, uShade * 0.55, max(vState.b, uDim) * 0.86);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const GHOST_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec4 uClip;
  uniform float uClipOn, uAmount;
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    float cut = dot(vWorld, uClip.xyz) + uClip.w;
    if (uClipOn > 0.5 && cut <= 0.0) discard;                  // the ghost lives where the solid has been removed
    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorld);
    float edge = pow(1.0 - abs(dot(n, v)), 3.0);
    gl_FragColor = vec4(uColor * edge * uAmount, 1.0);
    #include <colorspace_fragment>
  }
`;

// A highlighted structure that lies under others is drawn once more as a translucent wash,
// only where something is in front of it (the depth test is reversed).
const THROUGH_VERT = /* glsl */ `
  attribute float aPart;
  uniform sampler2D uState;
  uniform float uInflate;
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    vec4 state = texelFetch(uState, ivec2(int(aPart + 0.5), 0), 0);
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.xyz += normal * uInflate * (1.0 + 2.6 * state.g);
    vWorld = world.xyz;
    vNormal = normal;
    gl_Position = (state.r < 0.5 || state.g < 0.5) ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * world;
  }
`;

const THROUGH_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAmount;
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorld);
    float edge = pow(1.0 - abs(dot(n, v)), 2.0);
    gl_FragColor = vec4(uColor, (0.42 + 0.5 * edge) * uAmount);
    #include <colorspace_fragment>
  }
`;

const PICK_FRAG = /* glsl */ `
  uniform vec4 uClip;
  uniform float uClipOn;
  varying vec3 vWorld;
  varying float vPart;
  void main() {
    if (uClipOn > 0.5 && dot(vWorld, uClip.xyz) + uClip.w > 0.0) discard;
    float id = vPart + 1.0;
    gl_FragColor = vec4(mod(id, 256.0) / 255.0, floor(id / 256.0) / 255.0, 0.0, 1.0);
  }
`;

type LayerObject = {
  id: LayerId;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  pick: ShaderMaterial;
  clip: Vector4;
  through: Mesh<BufferGeometry, ShaderMaterial>;
};

export class Body {
  readonly canvas: HTMLCanvasElement;
  readonly parts: Part[] = [];
  /** The pose being drawn. Change it and call render(). */
  pose: Pose = { target: [0, 0.9, 0], radius: 4.6, az: 0, el: 0, shiftX: 0, shiftY: 0 };
  ready = false;

  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV_DEGREES, 1, 0.05, 30);
  private layers = new Map<LayerId, LayerObject>();
  private ghost: Mesh<BufferGeometry, ShaderMaterial> | null = null;
  private throughAmount = 0;
  private state: Uint8Array = new Uint8Array(4);
  private stateTex: DataTexture | null = null;
  private pickTarget = new WebGLRenderTarget(1, 1);
  private width = 1;
  private height = 1;
  private key = new Vector3();
  private back = new Vector3();
  private root: string;
  private set: string;
  private maxDpr: number;

  /** True when this browser can draw the body at all. */
  static supported(): boolean {
    try {
      return typeof DecompressionStream === 'function' && !!document.createElement('canvas').getContext('webgl2');
    } catch {
      return false;
    }
  }

  constructor(canvas: HTMLCanvasElement, options: { root: string; set: 'figure' | 'atlas'; maxDpr?: number }) {
    this.canvas = canvas;
    this.root = options.root;
    this.set = options.set;
    this.maxDpr = options.maxDpr ?? 2;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.resize();
  }

  /** Download and unpack the meshes. `onProgress` gets 0..1. */
  async load(onProgress?: (fraction: number) => void): Promise<void> {
    const base = `${this.root}atlas/`;
    const manifest: Manifest = await (await fetchOk(`${base}${this.set}.json`)).json();
    if (manifest.format !== 'PZB1') throw new Error('Unknown atlas format');
    const total = manifest.layers.reduce((n, l) => n + l.bytes, 0);
    const got = new Map<string, number>();
    const report = (file: string, n: number) => {
      got.set(file, n);
      let sum = 0;
      for (const v of got.values()) sum += v;
      onProgress?.(Math.min(1, sum / total));
    };
    const meshes = await Promise.all(manifest.layers.map(async (l) => decodeLayer(await download(`${base}${l.file}`, (n) => report(l.file, n)))));

    manifest.parts.forEach((p, index) => this.parts.push({ index, id: p.id, name: p.name, layer: p.layer, c: p.c, lo: p.lo, hi: p.hi }));
    this.state = new Uint8Array(this.parts.length * 4);
    for (let i = 0; i < this.parts.length; i++) this.state[i * 4] = 255;
    this.stateTex = new DataTexture(this.state, this.parts.length, 1, RGBAFormat, UnsignedByteType);
    this.stateTex.minFilter = this.stateTex.magFilter = NearestFilter;
    this.stateTex.needsUpdate = true;

    const partsOf = (layer: LayerId) => manifest.parts.map((p, index) => ({ p, index })).filter((x) => x.p.layer === layer);
    manifest.layers.forEach((l, li) => {
      const geometry = buildGeometry(meshes[li], l, partsOf(l.id));
      const clip = new Vector4(0, 1, 0, -100);
      const pal = PALETTE[l.id];
      const shared = { uState: { value: this.stateTex }, uClip: { value: clip }, uClipOn: { value: 0 }, uInflate: { value: pal.inflate } };
      const material = new ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide,
        uniforms: {
          ...shared,
          uBase: { value: new Color(pal.base) }, uShade: { value: new Color(pal.shade) }, uRim: { value: new Color(pal.rim) },
          uInside: { value: new Color(pal.inside) }, uHighlight: { value: new Color(HIGHLIGHT) }, uScan: { value: new Color(SCAN) },
          uKey: { value: this.key }, uBack: { value: this.back }, uJitter: { value: pal.jitter }, uGlow: { value: pal.glow }, uDim: { value: 0 }, uShine: { value: pal.shine },
        },
      });
      const pick = new ShaderMaterial({ vertexShader: VERT, fragmentShader: PICK_FRAG, side: DoubleSide, uniforms: { ...shared } });
      const mesh = new Mesh(geometry, material);
      const scale = 65535 / l.qmax;
      mesh.position.set(l.min[0], l.min[1], l.min[2]);
      mesh.scale.set((l.max[0] - l.min[0]) * scale, (l.max[1] - l.min[1]) * scale, (l.max[2] - l.min[2]) * scale);
      mesh.frustumCulled = false;
      mesh.renderOrder = li;
      this.scene.add(mesh);

      const through = new Mesh(geometry, new ShaderMaterial({
        vertexShader: THROUGH_VERT, fragmentShader: THROUGH_FRAG, side: FrontSide, transparent: true,
        depthWrite: false, depthTest: true, depthFunc: GreaterDepth,
        uniforms: { uState: shared.uState, uInflate: shared.uInflate, uColor: { value: new Color(HIGHLIGHT) }, uAmount: { value: 0 } },
      }));
      through.position.copy(mesh.position);
      through.scale.copy(mesh.scale);
      through.frustumCulled = false;
      through.renderOrder = 20;
      through.visible = false;
      this.scene.add(through);
      this.layers.set(l.id, { id: l.id, mesh, pick, clip, through });

      if (l.id === 'muscle') {
        const ghost = new Mesh(geometry, new ShaderMaterial({
          vertexShader: VERT, fragmentShader: GHOST_FRAG, side: FrontSide, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: false,
          uniforms: { ...shared, uColor: { value: new Color(GHOST) }, uAmount: { value: 0 } },
        }));
        ghost.position.copy(mesh.position);
        ghost.scale.copy(mesh.scale);
        ghost.frustumCulled = false;
        ghost.renderOrder = 10;
        ghost.visible = false;
        this.scene.add(ghost);
        this.ghost = ghost;
      }
    });
    this.ready = true;
  }

  /** Match the drawing buffer to the canvas's size on the page. Returns true if it changed. */
  resize(): boolean {
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    if (w === this.width && h === this.height && this.renderer.getPixelRatio() === dpr) return false;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    return true;
  }

  private applyPose() {
    const { target, radius, az, el, shiftX, shiftY } = this.pose;
    const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
    this.camera.position.set(target[0] + radius * Math.sin(a) * Math.cos(e), target[1] + radius * Math.sin(e), target[2] + radius * Math.cos(a) * Math.cos(e));
    this.camera.lookAt(target[0], target[1], target[2]);
    this.camera.aspect = this.width / this.height;
    if (shiftX || shiftY) this.camera.setViewOffset(this.width, this.height, -shiftX * this.width, shiftY * this.height, this.width, this.height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    // The lights travel with the camera, so the figure is lit the same from every side.
    const m = this.camera.matrixWorld.elements;
    const rx = m[0], ry = m[1], rz = m[2], ux = m[4], uy = m[5], uz = m[6], bx = m[8], by = m[9], bz = m[10];
    this.key.set(-0.72 * rx + 0.58 * ux + 0.38 * bx, -0.72 * ry + 0.58 * uy + 0.38 * by, -0.72 * rz + 0.58 * uz + 0.38 * bz).normalize();
    this.back.set(0.7 * rx + 0.35 * ux - 0.62 * bx, 0.7 * ry + 0.35 * uy - 0.62 * by, 0.7 * rz + 0.35 * uz - 0.62 * bz).normalize();
  }

  render() {
    if (!this.ready) return;
    this.applyPose();
    this.renderer.render(this.scene, this.camera);
  }

  /** Where a point of the body lands on the canvas, in CSS pixels from its top-left corner. */
  project(point: readonly [number, number, number]): { x: number; y: number; depth: number } {
    const v = new Vector3(point[0], point[1], point[2]).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.width, y: (-v.y * 0.5 + 0.5) * this.height, depth: v.z };
  }

  /** Show or hide a whole layer. */
  setLayer(layer: LayerId, visible: boolean) {
    const l = this.layers.get(layer);
    if (l) { l.mesh.visible = visible; l.through.visible = visible && this.throughAmount > 0; }
    if (layer === 'muscle' && this.ghost && !visible) this.ghost.visible = false;
  }

  layerVisible(layer: LayerId): boolean {
    return this.layers.get(layer)?.mesh.visible ?? false;
  }

  /**
   * Cut a layer with a plane: everything where normal·p + offset > 0 is removed.
   * Pass null to make the layer whole again.
   */
  setClip(layer: LayerId, normal: readonly [number, number, number] | null, offset = 0) {
    const l = this.layers.get(layer);
    if (!l) return;
    if (normal) l.clip.set(normal[0], normal[1], normal[2], offset);
    const on = normal ? 1 : 0;
    l.mesh.material.uniforms.uClipOn.value = on;
    l.pick.uniforms.uClipOn.value = on;
    if (layer === 'muscle' && this.ghost) this.ghost.material.uniforms.uClipOn.value = on;
  }

  /** Glassy outline of the muscles where they have been cut away (0 = none, 1 = full). */
  setGhost(amount: number) {
    if (!this.ghost) return;
    this.ghost.visible = amount > 0.004 && this.layerVisible('muscle');
    this.ghost.material.uniforms.uAmount.value = amount;
  }

  /**
   * Let highlighted structures glow through whatever lies in front of them
   * (0 = off, 1 = full). The atlas uses it so that a deep structure can be found.
   */
  setThrough(amount: number) {
    this.throughAmount = amount;
    for (const l of this.layers.values()) {
      l.through.visible = amount > 0 && l.mesh.visible;
      l.through.material.uniforms.uAmount.value = amount;
    }
  }

  /** Darken a whole layer (0 = normal, 1 = pushed into the background). */
  setDim(layer: LayerId, amount: number) {
    const l = this.layers.get(layer);
    if (l) l.mesh.material.uniforms.uDim.value = amount;
  }

  /** Change one structure. Call commit() after a batch of changes. */
  setPart(index: number, change: { visible?: boolean; highlight?: number; dim?: number }) {
    const o = index * 4;
    if (change.visible !== undefined) this.state[o] = change.visible ? 255 : 0;
    if (change.highlight !== undefined) this.state[o + 1] = Math.round(change.highlight * 255);
    if (change.dim !== undefined) this.state[o + 2] = Math.round(change.dim * 255);
  }

  commit() {
    if (this.stateTex) this.stateTex.needsUpdate = true;
  }

  /** Whether one structure is switched on (its layer may still be hidden). */
  partVisible(index: number): boolean {
    return this.state[index * 4] > 127;
  }

  /** Size of the canvas on the page, in CSS pixels. */
  get viewSize(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }

  /** Lowest and highest corner of everything in the set (metres, Y up). */
  get bounds(): { lo: [number, number, number]; hi: [number, number, number] } {
    const lo: [number, number, number] = [Infinity, Infinity, Infinity], hi: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    for (const p of this.parts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.lo[k]); hi[k] = Math.max(hi[k], p.hi[k]); }
    return { lo, hi };
  }

  /** The structure under a point of the window, or null. */
  pick(clientX: number, clientY: number): Part | null {
    if (!this.ready) return null;
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    this.applyPose();
    const dpr = this.renderer.getPixelRatio();
    const cam = this.camera;
    const view = cam.view ? { ...cam.view } : null;
    // Draw only the one pixel under the pointer, with every structure in its own colour.
    const fullW = this.width * dpr, fullH = this.height * dpr;
    const ox = (view ? (view.offsetX / this.width) * fullW : 0) + x * dpr, oy = (view ? (view.offsetY / this.height) * fullH : 0) + y * dpr;
    cam.setViewOffset(fullW, fullH, Math.floor(ox), Math.floor(oy), 1, 1);
    this.pickTarget.setSize(1, 1);
    const px = this.drawIds(1, 1);
    if (view) cam.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX, view.offsetY, view.width, view.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    const id = px[0] + px[1] * 256;
    return id > 0 ? this.parts[id - 1] ?? null : null;
  }

  /**
   * How much of each structure can be seen, as things are switched on now.
   * The body is drawn small from each pose with every structure in its own colour, and the
   * pixels are counted: the answer is, for each pose, the number of pixels each structure shows.
   * The atlas uses it to turn the body so that a chosen structure faces the reader, and to
   * ask in the self-test only for structures that can actually be clicked.
   */
  census(poses: readonly Pose[], width = 192, height = 384): Uint32Array[] {
    if (!this.ready) return poses.map(() => new Uint32Array(this.parts.length));
    const keep = { pose: this.pose, width: this.width, height: this.height };
    this.width = width;
    this.height = height;
    this.pickTarget.setSize(width, height);
    const out = poses.map((pose) => {
      this.pose = { ...pose, shiftX: 0, shiftY: 0 };
      this.applyPose();
      const px = this.drawIds(width, height);
      const count = new Uint32Array(this.parts.length);
      for (let i = 0; i < px.length; i += 4) {
        const id = px[i] + px[i + 1] * 256;
        if (id > 0 && id <= count.length) count[id - 1]++;
      }
      return count;
    });
    this.pose = keep.pose;
    this.width = keep.width;
    this.height = keep.height;
    this.pickTarget.setSize(1, 1);
    this.applyPose();
    return out;
  }

  /** Draw the scene into the picking target with the camera as it is set, and read it back. */
  private drawIds(width: number, height: number): Uint8Array {
    const swapped: [LayerObject, ShaderMaterial, boolean][] = [];
    for (const l of this.layers.values()) { swapped.push([l, l.mesh.material, l.through.visible]); l.mesh.material = l.pick; l.through.visible = false; }
    const ghostWas = this.ghost?.visible ?? false;
    if (this.ghost) this.ghost.visible = false;
    this.renderer.setRenderTarget(this.pickTarget);
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    const px = new Uint8Array(width * height * 4);
    this.renderer.readRenderTargetPixels(this.pickTarget, 0, 0, width, height, px);
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(0x000000, 0);
    for (const [l, m, t] of swapped) { l.mesh.material = m; l.through.visible = t; }
    if (this.ghost) this.ghost.visible = ghostWas;
    return px;
  }

  /** A still picture of what is on the canvas now. */
  snapshot(type = 'image/webp', quality = 0.9): string {
    this.render();
    return this.canvas.toDataURL(type, quality);
  }

  dispose() {
    for (const l of this.layers.values()) { l.mesh.geometry.dispose(); l.mesh.material.dispose(); l.pick.dispose(); l.through.material.dispose(); }
    this.ghost?.material.dispose();
    this.stateTex?.dispose();
    this.pickTarget.dispose();
    this.renderer.dispose();
  }
}

function buildGeometry(mesh: LayerMesh, layer: ManifestLayer, parts: { p: Manifest['parts'][number]; index: number }[]): BufferGeometry {
  const { vertexCount: vc, positions, indices } = mesh;
  // Smooth normals, computed in real proportions (the three axes are quantized over different lengths).
  const sx = (layer.max[0] - layer.min[0]) / layer.qmax, sy = (layer.max[1] - layer.min[1]) / layer.qmax, sz = (layer.max[2] - layer.min[2]) / layer.qmax;
  const acc = new Float32Array(vc * 3);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const ax = positions[a] * sx, ay = positions[a + 1] * sy, az = positions[a + 2] * sz;
    const e1x = positions[b] * sx - ax, e1y = positions[b + 1] * sy - ay, e1z = positions[b + 2] * sz - az;
    const e2x = positions[c] * sx - ax, e2y = positions[c + 1] * sy - ay, e2z = positions[c + 2] * sz - az;
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    acc[a] += nx; acc[a + 1] += ny; acc[a + 2] += nz;
    acc[b] += nx; acc[b + 1] += ny; acc[b + 2] += nz;
    acc[c] += nx; acc[c + 1] += ny; acc[c + 2] += nz;
  }
  const normals = new Int8Array(vc * 3);
  for (let i = 0; i < vc * 3; i += 3) {
    const len = Math.hypot(acc[i], acc[i + 1], acc[i + 2]) || 1;
    normals[i] = Math.round((acc[i] / len) * 127);
    normals[i + 1] = Math.round((acc[i + 1] / len) * 127);
    normals[i + 2] = Math.round((acc[i + 2] / len) * 127);
  }
  const partOf = new Uint16Array(vc);
  for (const { p, index } of parts) partOf.fill(index, p.v[0], p.v[0] + p.v[1]);

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(positions, 3, true));
  g.setAttribute('normal', new BufferAttribute(normals, 3, true));
  g.setAttribute('aPart', new BufferAttribute(partOf, 1, false));
  g.setIndex(new BufferAttribute(indices, 1));
  return g;
}

async function fetchOk(url: string): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res;
}

/**
 * A preview on a host that serves only text files carries each mesh file as
 * {"pzb": "<base64>"} in a .json file (scripts/relativize.mjs writes those).
 */
function unwrap(url: string, bytes: Uint8Array): Uint8Array {
  if (!url.endsWith('.json')) return bytes;
  const text = atob((JSON.parse(new TextDecoder().decode(bytes)) as { pzb: string }).pzb);
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
  return out;
}

/** Fetch a file with progress, and gunzip it if it is gzipped. */
async function download(url: string, onBytes: (n: number) => void): Promise<Uint8Array> {
  const res = await fetchOk(url);
  let bytes: Uint8Array;
  if (res.body) {
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      n += value.byteLength;
      onBytes(n);
    }
    bytes = new Uint8Array(n);
    let o = 0;
    for (const c of chunks) { bytes.set(c, o); o += c.byteLength; }
  } else {
    bytes = new Uint8Array(await res.arrayBuffer());
    onBytes(bytes.byteLength);
  }
  bytes = unwrap(url, bytes);
  if (!isGzip(bytes)) return bytes;
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
