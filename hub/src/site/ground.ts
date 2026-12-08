/**
 * The living ground: slow fibres drift behind every surface of the site, and now
 * and then an impulse runs along one of them, the way it runs along a nerve.
 *
 * One small WebGL program draws the pattern for the whole window. Every surface
 * (.night, .paper, .saffron) gets a canvas that is fixed to the window and clipped
 * to that surface, so the pattern stands still while the page scrolls over it and
 * only its colours change from one surface to the next.
 *
 * It stops when the tab is hidden, draws a single still frame for readers who ask
 * for reduced motion, and does nothing at all where WebGL is missing: the plain
 * surface colours are the fallback.
 */

type Tone = 'night' | 'paper' | 'saffron';
type RGB = [number, number, number];
interface Ink { line: RGB; lineA: number; pulse: RGB; pulseA: number; glow: RGB; glowA: number }

const hex = (h: string): RGB => [0, 2, 4].map((i) => parseInt(h.slice(i + 1, i + 3), 16) / 255) as RGB;

/** The colours of the pattern on each surface. */
export const INKS: Record<Tone, Ink> = {
  night: { line: hex('#9db0f5'), lineA: 0.2, pulse: hex('#f2b92b'), pulseA: 0.95, glow: hex('#2a4ac8'), glowA: 0.3 },
  paper: { line: hex('#2440b3'), lineA: 0.13, pulse: hex('#b4473e'), pulseA: 0.7, glow: hex('#9db0f5'), glowA: 0.2 },
  saffron: { line: hex('#0e1536'), lineA: 0.15, pulse: hex('#fffaec'), pulseA: 0.9, glow: hex('#ffe08a'), glowA: 0.5 },
};
const TONES = Object.keys(INKS) as Tone[];
/** Reading surfaces ask for a quieter pattern with data-ground="quiet". */
const QUIET = 0.5;
/** Fibres per window height. */
const DENSITY = 21;

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const fragment = (derivatives: boolean) => `
${derivatives ? '#extension GL_OES_standard_derivatives : enable' : ''}
precision highp float;
uniform vec2 uRes;
uniform float uTime, uScroll, uLineA, uPulseA, uGlowA;
uniform vec2 uMouse;
uniform vec3 uLine, uPulse, uGlow;

float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float grain(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;          // x: 0..aspect, y: 0..1, from the bottom
  vec2 p = vec2(uv.x, uv.y + uScroll);
  float t = uTime;

  // The fibres are the level lines of a field that bends slowly.
  float bend = 0.210 * sin(p.x * 1.15 + t * 0.050 + 1.6 * sin(p.y * 0.85 - t * 0.031))
             + 0.095 * sin(p.x * 2.60 - t * 0.043 + p.y * 2.1)
             + 0.040 * sin(p.x * 5.30 + t * 0.070 + 2.2 * sin(p.y * 2.4 + t * 0.027));
  // The pointer parts them, the way a finger parts hair.
  vec2 q = uv - uMouse;
  float part = q.y * exp(-dot(q, q) / 0.012) * 0.9;
  float v = (p.y + p.x * 0.2 + bend + part) * ${DENSITY.toFixed(1)};

  float id = floor(v);
  float f = abs(fract(v) - 0.5);
  float w = ${derivatives ? 'max(fwidth(v), 0.0001)' : `${DENSITY.toFixed(1)} * 1.15 / uRes.y`};
  float d = f / w;                              // pixels from the middle of the fibre
  float line = 1.0 - smoothstep(0.3, 1.2, d);

  // Not every fibre is equally present, and whole regions come and go.
  float weight = mix(0.22, 1.0, hash(id));
  float region = smoothstep(-0.5, 0.6, sin(p.x * 0.8 - t * 0.021 + 2.0 * sin(p.y * 1.3 + t * 0.017) + id * 0.05));
  float a = line * weight * mix(0.3, 1.0, region) * uLineA;

  // An impulse: a bright head with a tail behind it, on a few of the fibres.
  float carries = step(0.7, hash(id + 5.0));
  float way = hash(id + 3.0) < 0.5 ? -1.0 : 1.0;
  float reach = uRes.x / uRes.y + 1.4;
  float lap = reach * 2.6;
  float head = fract(hash(id + 11.0) + t * mix(0.16, 0.34, hash(id + 7.0)) / lap) * lap - 0.7;
  float along = (way > 0.0 ? uv.x : uRes.x / uRes.y - uv.x);
  float back = head - along;
  float tail = back > 0.0 ? exp(-back * 5.5) : exp(back * 80.0);
  float thick = 1.0 - smoothstep(0.5, 1.9, d);
  float halo = exp(-d * d / 26.0) * tail * tail * 0.42;
  float pulse = clamp((thick * tail + halo) * carries * uPulseA, 0.0, 1.0);

  // Soft light that drifts under the fibres.
  float c1 = 0.5 + 0.5 * sin(p.x * 0.9 + t * 0.030 + 1.8 * sin(p.y * 1.2 - t * 0.020));
  float c2 = 0.5 + 0.5 * sin(p.y * 1.5 - t * 0.017 + 1.3 * sin(p.x * 0.7 + t * 0.011));
  float g = smoothstep(0.18, 1.0, c1 * c2) * uGlowA;
  g += (grain(gl_FragCoord.xy) - 0.5) / 160.0 * step(0.001, uGlowA);

  // Premultiplied "over": light, then fibre, then impulse.
  vec4 c = vec4(uGlow * g, g);
  c = c * (1.0 - a) + vec4(uLine * a, a);
  c = c * (1.0 - pulse) + vec4(uPulse * pulse, pulse);
  gl_FragColor = clamp(c, 0.0, 1.0);
}`;

interface Ground { el: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tone: Tone; quiet: boolean; seen: boolean }

function toneOf(el: HTMLElement): Tone | null {
  const asked = el.dataset.ground as Tone | undefined;
  if (asked && TONES.includes(asked)) return asked;
  return TONES.find((t) => el.classList.contains(t)) ?? null;
}

function start() {
  const surfaces = [...document.querySelectorAll<HTMLElement>(
    'main > :is(.night, .paper, .saffron), body > footer:is(.night, .paper, .saffron), [data-ground]',
  )].filter((el) => el.dataset.ground !== 'off' && toneOf(el));
  if (!surfaces.length) return;

  const stage = document.createElement('canvas');
  const gl = stage.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return;
  const derivatives = !!gl.getExtension('OES_standard_derivatives');

  const compile = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  let program: WebGLProgram;
  try {
    program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment(derivatives)));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
  } catch (error) {
    console.warn('The animated ground is off:', error);
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  const U = (name: string) => gl.getUniformLocation(program, name);
  const u = { res: U('uRes'), time: U('uTime'), scroll: U('uScroll'), mouse: U('uMouse'), line: U('uLine'), lineA: U('uLineA'), pulse: U('uPulse'), pulseA: U('uPulseA'), glow: U('uGlow'), glowA: U('uGlowA') };

  // ---- a clipped, window-fixed canvas inside every surface ------------------
  const grounds: Ground[] = [];
  for (const el of surfaces) {
    const holder = document.createElement('div');
    holder.className = 'ground';
    holder.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    holder.append(canvas);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('has-ground');
    el.prepend(holder);
    grounds.push({ el, canvas, ctx, tone: toneOf(el)!, quiet: el.dataset.ground === 'quiet', seen: false });
  }
  if (!grounds.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, cssH = 1;
  const resize = () => {
    const probe = grounds[0].canvas;
    const cw = probe.clientWidth || window.innerWidth, ch = probe.clientHeight || window.innerHeight;
    // Sharp enough to read as hairlines, small enough to cost nothing.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_500_000 / Math.max(1, cw * ch)));
    const w = Math.max(2, Math.round(cw * scale)), h = Math.max(2, Math.round(ch * scale));
    cssH = ch;
    if (w === W && h === H) return false;
    W = w; H = h;
    stage.width = w; stage.height = h;
    gl.viewport(0, 0, w, h);
    for (const g of grounds) { g.canvas.width = w; g.canvas.height = h; }
    return true;
  };

  // The pattern keeps its place in time from one page to the next.
  const clock = () => (Date.now() % 3_600_000) / 1000;
  let mx = -9, my = -9, tx = -9, ty = -9, lastMove = 0, lastScroll = 0, lastDraw = 0, frame = 0, on = false;

  const paint = (now: number) => {
    resize();
    const still = reduced.matches;
    const k = 1 - Math.exp(-Math.min(0.1, (now - lastDraw) / 1000) * 6);
    if (tx < -8) { mx = tx; my = ty; } else if (mx < -8) { mx = tx; my = ty; } else { mx += (tx - mx) * k; my += (ty - my) * k; }
    lastDraw = now;
    gl.uniform2f(u.res, W, H);
    gl.uniform1f(u.time, still ? 40 : clock());
    gl.uniform1f(u.scroll, still ? 0 : (window.scrollY / cssH) * 0.16);
    gl.uniform2f(u.mouse, still ? -9 : mx, still ? -9 : my);
    for (const tone of TONES) {
      for (const quiet of [false, true]) {
        const group = grounds.filter((g) => g.seen && g.tone === tone && g.quiet === quiet);
        if (!group.length) continue;
        const ink = INKS[tone], q = quiet ? QUIET : 1;
        gl.uniform3fv(u.line, ink.line); gl.uniform1f(u.lineA, ink.lineA * q);
        gl.uniform3fv(u.pulse, ink.pulse); gl.uniform1f(u.pulseA, ink.pulseA * (quiet ? 0.4 : 1));
        gl.uniform3fv(u.glow, ink.glow); gl.uniform1f(u.glowA, ink.glowA * q);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        for (const g of group) {
          g.ctx.clearRect(0, 0, W, H);
          g.ctx.drawImage(stage, 0, 0);
        }
      }
    }
    if (!on) { on = true; document.documentElement.classList.add('ground-on'); }
  };

  const loop = (now: number) => {
    frame = 0;
    if (document.hidden) return;
    // Thirty frames a second is plenty for a slow drift; scrolling and the pointer get every frame.
    const lively = now - lastMove < 500 || now - lastScroll < 300;
    const still = reduced.matches;
    if (still || lively || now - lastDraw >= 33) paint(now);
    if (!still) frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(loop); };

  const watcher = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const g = grounds.find((x) => x.el === e.target);
      if (g) g.seen = e.isIntersecting;
    }
    wake();
  }, { rootMargin: '10% 0px' });
  grounds.forEach((g) => watcher.observe(g.el));

  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', wake);
  window.addEventListener('scroll', () => { lastScroll = performance.now(); if (reduced.matches) return; wake(); }, { passive: true });
  reduced.addEventListener?.('change', wake);
  if (matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX / cssH; ty = 1 - e.clientY / cssH; lastMove = performance.now();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { tx = -9; ty = -9; });
  }
  stage.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; document.documentElement.classList.remove('ground-on'); on = false; });
}

start();
