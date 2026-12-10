/**
 * The home page's pinned figure. Scrolling moves through five stops:
 * the opening, the three layers (muscle, nerve, bone) and the way out.
 * Between them the camera travels, a scanning plane removes the muscles and then
 * the nerves, and the labels of each layer are drawn onto the figure.
 */
import { Body, type Part, type Pose } from '../atlas/engine';

const stage = document.querySelector<HTMLElement>('[data-stage]');
if (stage) start(stage);

function start(stage: HTMLElement) {
  const canvas = stage.querySelector<HTMLCanvasElement>('.pin canvas')!;
  const pin = stage.querySelector<HTMLElement>('.pin')!;
  const status = stage.querySelector<HTMLElement>('.loading');
  const meter = stage.querySelector<HTMLElement>('.loading i');
  const chapters = [...stage.querySelectorAll<HTMLElement>('[data-chapter]')];
  const labelEls = [...stage.querySelectorAll<HTMLElement>('.labels li')];
  const leaders = stage.querySelector<SVGSVGElement>('.leaders')!;
  const root = document.documentElement.dataset.root ?? '/';
  const rtl = document.documentElement.dir === 'rtl';
  const side = rtl ? -1 : 1; // +1: the figure stands to the right of the text
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!Body.supported()) {
    stage.classList.add('is-still');
    return;
  }

  const body = new Body(canvas, { root, set: 'figure', maxDpr: 2 });
  (window as unknown as { __body?: Body }).__body = body;

  // ---- the five stops -------------------------------------------------------
  const poses = (): Pose[] => {
    const narrow = canvas.clientWidth < 820;
    if (narrow) {
      // A phone: the figure fills the upper part of the screen, the words sit below it.
      const k = Math.min(1.35, Math.max(1, (canvas.clientHeight / Math.max(1, canvas.clientWidth)) * 0.52));
      return [
        { target: [0, 0.9, 0], radius: 6.9, az: 22 * side, el: 3, shiftX: 0, shiftY: 0.2 },
        { target: [0, 1.25, 0], radius: 2.9 * k, az: 26 * side, el: 4, shiftX: 0, shiftY: 0.17 },
        { target: [0, 1.1, 0], radius: 3.5 * k, az: 12 * side, el: 2, shiftX: 0, shiftY: 0.17 },
        { target: [0, 0.5, 0], radius: 3.3 * k, az: 30 * side, el: 5, shiftX: 0, shiftY: 0.17 },
        { target: [0, 0.88, 0], radius: 6.2, az: -6 * side, el: 2, shiftX: 0, shiftY: 0 },
      ];
    }
    const sx = 0.13 * side;
    return [
      { target: [0, 0.9, 0], radius: 4.25, az: 26 * side, el: 3, shiftX: 0.27 * side, shiftY: -0.015 },
      { target: [0.03 * side, 1.27, 0], radius: 2.05, az: 30 * side, el: 4, shiftX: sx, shiftY: 0 },
      { target: [0.06 * side, 1.1, 0], radius: 2.75, az: 14 * side, el: 2, shiftX: sx, shiftY: 0 },
      { target: [0.02 * side, 0.52, 0], radius: 2.55, az: 34 * side, el: 5, shiftX: sx, shiftY: 0 },
      { target: [0, 0.88, 0], radius: 5.6, az: -6 * side, el: 2, shiftX: 0, shiftY: 0 },
    ];
  };
  let P = poses();

  // ---- labels ---------------------------------------------------------------
  type Label = { el: HTMLElement; chapter: number; part: Part | null; path: SVGPathElement; dot: SVGCircleElement; shown: number };
  const NS = 'http://www.w3.org/2000/svg';
  const labels: Label[] = labelEls.map((el) => {
    const path = document.createElementNS(NS, 'path'), dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '3');
    leaders.append(path, dot);
    return { el, chapter: Number(el.dataset.stop), part: null, path, dot, shown: 0 };
  });
  const bindLabels = () => {
    const near = side > 0 ? 'left' : 'right';
    for (const l of labels) {
      const want = (l.el.dataset.part ?? '').replace('SIDE', near).toLowerCase();
      l.part = body.parts.find((p) => p.name.toLowerCase() === want) ?? null;
      if (!l.part) console.warn('No structure named', want);
    }
  };

  // ---- scroll position → a number from 0 (opening) to 4 (way out) -----------
  let stops: number[] = [0, 1, 2, 3, 4];
  const measure = () => {
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const vh = window.innerHeight;
    const centres = chapters.map((c) => {
      const r = c.getBoundingClientRect();
      return r.top + window.scrollY + r.height / 2 - vh / 2;
    });
    stops = [top, ...centres, top + stage.offsetHeight - vh];
    P = poses();
  };
  const position = () => {
    const y = window.scrollY;
    if (y <= stops[0]) return 0;
    for (let i = 0; i < stops.length - 1; i++) {
      if (y < stops[i + 1]) return i + (y - stops[i]) / Math.max(1, stops[i + 1] - stops[i]);
    }
    return stops.length - 1;
  };

  const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
  const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
  const span = (u: number, from: number, to: number) => clamp01((u - from) / (to - from));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  // ---- drawing --------------------------------------------------------------
  let u = 0, target = 0, last = 0, visible = true, pointerX = 0, pointerY = 0, px = 0, py = 0;
  const TOP = 1.78, FLOOR = -0.06;

  const draw = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
    last = time;
    target = position();
    u = reduced ? Math.round(target) : u + (target - u) * (1 - Math.exp(-dt * 7));
    px += (pointerX - px) * (1 - Math.exp(-dt * 3));
    py += (pointerY - py) * (1 - Math.exp(-dt * 3));

    // Camera: rest at each stop, travel in between.
    const i = Math.min(P.length - 2, Math.floor(u)), f = smooth((u - i - 0.2) / 0.6);
    const a = P[i], b = P[i + 1];
    const calm = 1 - clamp01(u);                         // the opening sways gently; the layers hold still
    const sway = reduced ? 0 : Math.sin(time / 2600) * 5 * calm + px * (3 + 5 * calm);
    body.pose = {
      target: [mix(a.target[0], b.target[0], f), mix(a.target[1], b.target[1], f), mix(a.target[2], b.target[2], f)],
      radius: mix(a.radius, b.radius, f),
      az: mix(a.az, b.az, f) + sway,
      el: mix(a.el, b.el, f) + (reduced ? 0 : -py * 2.2),
      shiftX: mix(a.shiftX, b.shiftX, f),
      shiftY: mix(a.shiftY, b.shiftY, f),
    };

    // Muscles: whole, then scanned away from the head down, leaving a glass outline that fades.
    const scan = span(u, 1.22, 1.86);
    const cut = mix(TOP, FLOOR, smooth(scan));
    if (scan <= 0) { body.setClip('muscle', null); body.setGhost(0); }
    else {
      body.setClip('muscle', [0, 1, 0], -cut);
      body.setGhost(0.16 * (1 - span(u, 2.3, 2.85)));
    }
    // Nerves: uncovered by the same scan, then scanned away from the feet up on the way to the bones.
    const strip = span(u, 2.28, 2.86);
    body.setLayer('nerve', scan > 0 && strip < 1);
    if (strip > 0) body.setClip('nerve', [0, -1, 0], mix(FLOOR, TOP, smooth(strip)));
    else body.setClip('nerve', [0, -1, 0], cut);
    // The bones step back while the nerves are the subject.
    body.setDim('bone', 0.72 * span(u, 1.3, 1.9) * (1 - span(u, 2.3, 2.8)));

    if (body.resize()) measure();
    body.render();
    drawLabels();
    fadeWords();
    stage.style.setProperty('--u', u.toFixed(3));
  };

  const drawLabels = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 820) { for (const l of labels) hide(l); return; }
    leaders.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const reach = Math.min(210, Math.max(120, w * 0.11));
    const active = labels.filter((l) => l.part && Math.abs(u - l.chapter) < 0.5);
    for (const l of labels) if (!active.includes(l)) hide(l);
    // Labels stand in a column on the outer side of the figure, joined to their structures by a line.
    const placed = active.map((l) => {
      const p = body.project(l.part!.c);
      const spine = body.project([0, l.part!.c[1], 0]);
      return { l, p, dir: p.x >= spine.x ? 1 : -1, y: p.y - 22 };
    });
    for (const dir of [1, -1]) {
      const col = placed.filter((q) => q.dir === dir).sort((a, b) => a.y - b.y);
      if (!col.length) continue;
      for (let k = 1; k < col.length; k++) col[k].y = Math.max(col[k].y, col[k - 1].y + 64);
      const widest = Math.max(...col.map((q) => q.l.el.offsetWidth));
      const edge = dir > 0 ? Math.max(...col.map((q) => q.p.x)) : Math.min(...col.map((q) => q.p.x));
      const margin = 28;
      const x = dir > 0 ? Math.min(edge + reach, w - margin - widest) : Math.max(edge - reach, margin + widest);
      for (const { l, p, y } of col) {
        const strength = smooth(1 - (Math.abs(u - l.chapter) - 0.22) / 0.2);
        l.shown = strength;
        l.el.style.opacity = String(strength);
        l.el.style.transform = `translate(${x}px, ${y}px) translate(${dir > 0 ? '0' : '-100%'}, -50%)`;
        l.el.dataset.side = dir > 0 ? 'end' : 'start';
        const bend = x - dir * 40;
        l.path.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${bend.toFixed(1)} ${y.toFixed(1)} L${(x - dir * 10).toFixed(1)} ${y.toFixed(1)}`);
        l.path.style.opacity = String(strength * 0.9);
        l.dot.setAttribute('cx', p.x.toFixed(1));
        l.dot.setAttribute('cy', p.y.toFixed(1));
        l.dot.style.opacity = String(strength);
      }
    }
  };
  // On a phone each layer's words are pinned to the bottom of the screen. They fade
  // out before the next layer's words arrive, so two layers never share the screen.
  const fadeWords = () => {
    const narrow = canvas.clientWidth < 820, vh = window.innerHeight;
    for (const chapter of chapters) {
      const words = chapter.firstElementChild as HTMLElement | null;
      if (!words) continue;
      if (!narrow || reduced) { if (words.style.opacity) words.style.opacity = ''; continue; }
      const r = chapter.getBoundingClientRect();
      const leaving = clamp01((r.bottom - vh) / (vh * 0.2));
      const arriving = clamp01((vh - r.top - words.offsetHeight * 0.55) / (vh * 0.18));
      words.style.opacity = Math.min(leaving, arriving).toFixed(3);
    }
  };

  const hide = (l: Label) => {
    if (l.shown === 0 && l.el.style.opacity === '0') return;
    l.shown = 0;
    l.el.style.opacity = '0';
    l.path.style.opacity = '0';
    l.dot.style.opacity = '0';
  };

  // ---- life cycle -----------------------------------------------------------
  let frame = 0;
  const loop = (time: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    draw(time);
    frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && visible && !document.hidden && body.ready) frame = requestAnimationFrame(loop); };

  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', () => { measure(); wake(); });
  window.addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  stage.classList.add('is-loading');
  body.load((fraction) => { if (meter) meter.style.transform = `scaleX(${fraction})`; })
    .then(() => {
      bindLabels();
      measure();
      u = position();
      draw(performance.now());
      stage.classList.remove('is-loading');
      stage.classList.add('is-live');
      status?.remove();
      pin.dataset.ready = '1';
      wake();
    })
    .catch((error) => {
      console.error(error);
      stage.classList.remove('is-loading');
      stage.classList.add('is-still');
      status?.remove();
    });
}
