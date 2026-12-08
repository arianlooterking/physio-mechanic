/**
 * The atlas page: the whole body, to turn, search and be tested on.
 *
 * The renderer is src/atlas/engine.ts; the arithmetic lives in camera.ts, search.ts, hash.ts
 * and quiz.ts, where it is tested. This file is the part that touches the page: pointers and
 * keys, the name plate, the search box, the layer switches, the self-test, and the address.
 */
import { fill, num } from '../i18n';
import type { Lang } from '../i18n/langs';
import { bestView, easeInOut, facingAz, frameBox, LIMITS, mix, orbit, pan, wrap, zoomAt, type Vec3, type View } from './camera';
import { Body, type Pose } from './engine';
import { OPENING, formatHash, parseHash } from './hash';
import { loadGlossary } from './names';
import { candidates, mostSeen, Quiz } from './quiz';
import { buildIndex, search, type Entry } from './search';
import { buildStructures, otherSide, ownerOfPart, type LayerName, type PartLike, type Structure } from './structures';

type Words = {
  layers: Record<LayerName, string>;
  sides: { left: string; right: string };
  plate: { isolate: string; unisolate: string; other: string; copy: string; copied: string };
  hidden: { count: string };
  quiz: { start: string; end: string; right: string; wrong: string; shown: string; score: string; empty: string };
  status: { loading: string };
};

const LAYERS: readonly LayerName[] = ['muscle', 'nerve', 'bone'];
const NARROW = 820;

const root = document.querySelector<HTMLElement>('[data-atlas]');
if (root) start(root);

function start(root: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const lang = document.documentElement.lang as Lang;
  const words = JSON.parse(root.dataset.words ?? '{}') as Words;
  const base = document.documentElement.dataset.root ?? '/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = $<HTMLCanvasElement>('[data-view]');
  const tip = $('[data-tip]');
  const panel = $('[data-panel]');
  const foot = $('[data-foot]');
  const input = $<HTMLInputElement>('[data-q]');
  const results = $<HTMLUListElement>('[data-results]');
  const none = $('[data-none]');
  const meter = $('[data-meter]');
  const progressText = $('[data-progress-text]');
  const hiddenRow = $('[data-hidden]');
  const quizStart = $<HTMLButtonElement>('[data-quiz-start]');
  const views = {
    idle: $('[data-plate-idle]'), one: $('[data-plate-one]'), quiz: $('[data-plate-quiz]'), error: $('[data-plate-error]'),
  };
  const switches = new Map(LAYERS.map((id) => [id, $<HTMLButtonElement>(`[data-layer="${id}"]`)]));

  // ---- what is shown ----------------------------------------------------------
  let structures: Structure[] = [];
  let owner: (Structure | undefined)[] = [];
  let index: Entry[] = [];
  const byId = new Map<string, Structure>();
  const shown = new Set<LayerName>(OPENING);
  const hidden = new Set<Structure>();
  let isolated: Structure | null = null;
  let selected: Structure | null = null;
  /** The structure drawn in the highlight colour: the selection, or the answer of the self-test. */
  let lit: Structure | null = null;
  let body: Body | null = null;

  const sideWord = (s: Structure) => (s.side ? words.sides[s.side] : '');
  const withSide = (s: Structure) => (s.side ? `${s.name} (${sideWord(s).toLocaleLowerCase(lang)})` : s.name);
  const kindOf = (s: Structure) => [sideWord(s), words.layers[s.layer]].filter(Boolean).join(' · ');

  function adopt(parts: readonly PartLike[], glossary: Awaited<ReturnType<typeof loadGlossary>>) {
    structures = buildStructures(parts, lang, glossary);
    owner = ownerOfPart(structures, parts.length);
    index = buildIndex(structures, words.sides);
    byId.clear();
    for (const s of structures) for (const i of s.parts) byId.set(parts[i].id, s);
  }

  // ---- drawing ----------------------------------------------------------------
  let view: View = { target: [0, 0.88, 0], radius: 4.6, az: 0, el: 2 };
  let shift = { x: 0, y: 0 };
  let free = { width: 1, height: 1 };
  let bounds: { lo: Vec3; hi: Vec3 } | undefined;
  let frame = 0;

  const draw = () => {
    if (!body || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!body) return;
      body.pose = { ...view, shiftX: shift.x, shiftY: shift.y } satisfies Pose;
      body.render();
    });
  };

  /** Push visibility, highlight and dimming of every structure to the renderer. */
  function paint() {
    if (!body) return;
    for (const s of structures) {
      const visible = isolated ? s === isolated : !hidden.has(s);
      // Alone on the stage, a structure keeps its own colour: there is nothing to tell it from.
      // Nerves are thin and already bright, so they take the highlight colour whole.
      const highlight = s === lit && isolated !== s ? (s.layer === 'nerve' ? 1 : 0.74) : 0;
      const dim = lit && s !== lit ? 0.58 : 0;
      for (const i of s.parts) body.setPart(i, { visible, highlight, dim });
    }
    body.commit();
    body.setThrough(lit ? 0.85 : 0);
    draw();
  }

  /** The part of the window the body may use: between the panel and the plate, above the foot. */
  function measure() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const bar = document.querySelector<HTMLElement>('[data-bar]')?.offsetHeight ?? 72;
    const footTop = foot.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    let left = 0, right = w, top = bar, bottom = Math.min(h, footTop);
    if (w >= NARROW) {
      const side = panel.offsetWidth + parseFloat(getComputedStyle(root).paddingInlineStart || '0');
      left = side;
      right = w - side;
    } else {
      top = bar + 132; // room for the name plate, which sits above the body on a phone
    }
    free = { width: Math.max(120, right - left), height: Math.max(160, bottom - top) };
    shift = { x: ((left + right) / 2 - w / 2) / w, y: (h / 2 - (top + bottom) / 2) / h };
  }

  function homeView(): View {
    const b = bounds ?? { lo: [-0.33, 0, -0.13] as Vec3, hi: [0.33, 1.72, 0.14] as Vec3 };
    return {
      target: [0, (b.lo[1] + b.hi[1]) / 2, (b.lo[2] + b.hi[2]) / 2],
      radius: frameBox(b.hi[0] - b.lo[0] + 0.06, b.hi[1] - b.lo[1] + 0.06, free, canvas.clientHeight, 0.94),
      az: 0, el: 2,
    };
  }

  // ---- travelling -------------------------------------------------------------
  let flight = 0;
  let glide = 0;
  const stop = () => { cancelAnimationFrame(flight); cancelAnimationFrame(glide); flight = glide = 0; };

  function fly(to: View, ms = 750) {
    stop();
    if (reduced || !body) { view = to; draw(); return; }
    const from = view, t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      view = mix(from, to, easeInOut(t));
      draw();
      flight = t < 1 ? requestAnimationFrame(step) : 0;
    };
    flight = requestAnimationFrame(step);
  }

  /**
   * Go to a structure, turning the body if that is what it takes to see it: the renderer
   * counts how much of it shows from eight sides, with everything that is switched on in the way.
   */
  function flyTo(s: Structure) {
    if (!body) return;
    const radius = Math.max(0.34, frameBox(s.size, s.size, free, canvas.clientHeight, 0.62));
    const el = Math.max(-12, Math.min(24, view.el));
    const turns = [0, 45, -45, 90, -90, 135, -135, 180];
    const poses: Pose[] = turns.map((t) => ({ target: s.centre, radius, az: wrap(view.az + t), el, shiftX: 0, shiftY: 0 }));
    const seen = body.census(poses, 96, 96).map((count) => s.parts.reduce((n, i) => n + count[i], 0));
    const k = bestView(seen);
    const axis: Vec3 = bounds ? [0, 0, (bounds.lo[2] + bounds.hi[2]) / 2] : [0, 0, 0];
    // Covered on every side: face the side it lies on; it will show through what covers it.
    const az = k >= 0 ? poses[k].az : facingAz(view.az, s.centre, axis);
    fly({ target: [...s.centre], radius, az, el });
  }

  // ---- layers -----------------------------------------------------------------
  function setLayer(id: LayerName, on: boolean, quiet = false) {
    if (on) shown.add(id); else shown.delete(id);
    switches.get(id)?.setAttribute('aria-checked', String(on));
    body?.setLayer(id, on);
    quizDirty = true;
    if (quiet) return;
    if (!on && selected?.layer === id) select(null);
    if (mode === 'quiz' && quiz.current && !quiz.answered && !shown.has(quiz.current.layer)) ask();
    writeHash();
    draw();
  }
  for (const [id, button] of switches) button.addEventListener('click', () => setLayer(id, !shown.has(id)));

  // ---- hidden structures ------------------------------------------------------
  function showHidden() {
    const n = isolated ? structures.length - 1 : hidden.size;
    hiddenRow.hidden = n === 0;
    $('[data-hidden-count]').textContent = fill(lang, words.hidden.count, { n });
  }
  $('[data-show-all]').addEventListener('click', () => {
    hidden.clear();
    isolated = null;
    quizDirty = true;
    showHidden();
    showPlate();
    paint();
  });

  // ---- the name plate ---------------------------------------------------------
  let mode: 'explore' | 'quiz' | 'error' = 'explore';

  /** Put a structure's name into a heading: translated names in the page's type, untranslated ones as an atlas sets Latin. */
  function writeName(nameEl: HTMLElement, englishEl: HTMLElement, s: Structure) {
    const foreign = lang !== 'en' && !s.translated;
    nameEl.textContent = s.name;
    nameEl.classList.toggle('latin', foreign);
    if (foreign) { nameEl.lang = 'en'; nameEl.dir = 'ltr'; } else { nameEl.removeAttribute('lang'); nameEl.removeAttribute('dir'); }
    englishEl.hidden = lang === 'en' || foreign;
    englishEl.textContent = s.english;
  }

  function showPlate() {
    views.error.hidden = mode !== 'error';
    views.quiz.hidden = mode !== 'quiz';
    views.one.hidden = mode !== 'explore' || !selected;
    views.idle.hidden = mode !== 'explore' || !!selected;
    root.classList.toggle('has-selection', mode === 'explore' && !!selected);
    if (mode !== 'explore' || !selected) return;
    const s = selected;
    $('[data-kind]').textContent = kindOf(s);
    $('[data-swatch]').className = `swatch ${s.layer}`;
    writeName($('[data-name]'), $('[data-english]'), s);
    $('[data-draft]').hidden = !s.translated;
    const other = otherSide(structures, s);
    const otherButton = $<HTMLButtonElement>('[data-act="other"]');
    otherButton.hidden = !other;
    if (other) otherButton.textContent = fill(lang, words.plate.other, { side: sideWord(other) });
    $('[data-act="isolate"]').textContent = isolated === s ? words.plate.unisolate : words.plate.isolate;
  }

  function select(s: Structure | null, options: { fly?: boolean; silent?: boolean } = {}) {
    if (mode === 'quiz') return;
    selected = s;
    lit = s;
    if (s) {
      // A structure that is selected must be on the screen.
      if (!shown.has(s.layer)) setLayer(s.layer, true, true);
      if (hidden.delete(s)) showHidden();
      if (isolated && isolated !== s) { isolated = null; showHidden(); }
    }
    showPlate();
    paint();
    markResult();
    if (s && options.fly) flyTo(s);
    if (!options.silent) writeHash();
  }

  const act = (name: string, run: (s: Structure) => void) =>
    $(`[data-act="${name}"]`).addEventListener('click', () => { if (selected) run(selected); });
  act('focus', flyTo);
  act('isolate', (s) => {
    isolated = isolated === s ? null : s;
    showHidden();
    showPlate();
    paint();
  });
  act('hide', (s) => {
    hidden.add(s);
    if (isolated === s) isolated = null;
    select(null);
    showHidden();
    paint();
  });
  act('other', (s) => {
    const o = otherSide(structures, s);
    if (o) select(o, { fly: true });
  });
  let copyTimer = 0;
  act('copy', async () => {
    writeHash();
    const button = $('[data-act="copy"]');
    try {
      await navigator.clipboard.writeText(location.href);
    } catch {
      const t = document.createElement('textarea');
      t.value = location.href;
      t.setAttribute('readonly', '');
      t.className = 'visually-hidden';
      document.body.append(t);
      t.select();
      try { document.execCommand('copy'); } catch { /* the address bar still has the link */ }
      t.remove();
    }
    button.textContent = words.plate.copied;
    clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => { button.textContent = words.plate.copy; }, 1800);
  });
  $('[data-retry]').addEventListener('click', () => location.reload());

  // ---- the address ------------------------------------------------------------
  let lastHash = location.hash;
  function writeHash() {
    if (mode !== 'explore') return;
    const hash = formatHash({ part: selected?.id, layers: [...shown] });
    if (hash === location.hash) return;
    lastHash = hash;
    history.replaceState(null, '', hash || location.pathname + location.search);
  }
  function readHash(first = false) {
    const state = parseHash(location.hash);
    if (state.layers) for (const id of LAYERS) setLayer(id, state.layers.includes(id), true);
    const s = state.part ? byId.get(state.part) : undefined;
    if (mode === 'quiz') return;
    if (s) select(s, { fly: true, silent: true });
    else if (!first) select(null, { silent: true });
    draw();
  }
  addEventListener('hashchange', () => {
    if (location.hash === lastHash) return;
    lastHash = location.hash;
    readHash();
  });

  // ---- search -----------------------------------------------------------------
  let found: Structure[] = [];
  let active = -1;
  const narrow = () => innerWidth < NARROW;

  function option(s: Structure, i: number): HTMLLIElement {
    const li = document.createElement('li');
    li.id = `atlas-option-${i}`;
    li.setAttribute('role', 'option');
    li.dataset.i = String(i);
    const dot = document.createElement('span');
    dot.className = `swatch ${s.layer}`;
    const text = document.createElement('span');
    text.className = 'text';
    const name = document.createElement('span');
    name.className = 'n';
    name.textContent = s.name;
    text.append(name);
    if (lang !== 'en' && s.translated) {
      const en = document.createElement('span');
      en.className = 'latin';
      en.lang = 'en';
      en.dir = 'ltr';
      en.textContent = s.english;
      text.append(en);
    } else if (lang !== 'en') {
      name.classList.add('latin');
      name.lang = 'en';
      name.dir = 'ltr';
    }
    li.append(dot, text);
    if (s.side) {
      const side = document.createElement('span');
      side.className = 'side';
      side.textContent = sideWord(s);
      li.append(side);
    }
    return li;
  }

  function setActive(i: number) {
    active = found.length ? (i + found.length) % found.length : -1;
    results.querySelectorAll('[role="option"]').forEach((el, k) => el.classList.toggle('is-active', k === active));
    if (active >= 0) {
      input.setAttribute('aria-activedescendant', `atlas-option-${active}`);
      results.children[active]?.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }
  function markResult() {
    results.querySelectorAll('[role="option"]').forEach((el, k) => el.setAttribute('aria-selected', String(found[k] === selected)));
  }
  function runSearch() {
    const q = input.value.trim();
    found = q ? search(index, q, 24) : [];
    results.replaceChildren(...found.map(option));
    results.hidden = found.length === 0;
    none.hidden = !q || found.length > 0;
    input.setAttribute('aria-expanded', String(found.length > 0));
    setActive(found.length ? 0 : -1);
    markResult();
  }
  function choose(i: number) {
    const s = found[i];
    if (!s) return;
    if (root.classList.contains('no-3d')) { selected = s; showPlate(); markResult(); }
    else select(s, { fly: true });
    if (narrow()) closeSearch();
  }
  function closeSearch() {
    root.classList.remove('is-searching');
    input.blur();
  }
  input.addEventListener('input', runSearch);
  input.addEventListener('focus', () => { root.classList.add('is-searching'); if (input.value) runSearch(); });
  input.addEventListener('blur', () => { if (!narrow()) root.classList.remove('is-searching'); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(Math.max(0, active)); }
    else if (e.key === 'Escape') {
      e.stopPropagation();
      if (input.value) { input.value = ''; runSearch(); } else closeSearch();
    }
  });
  results.addEventListener('pointerdown', (e) => e.preventDefault()); // keep the caret in the search box
  results.addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (li) choose(Number(li.dataset.i));
  });
  $('[data-q-close]').addEventListener('click', closeSearch);

  // ---- the self-test ----------------------------------------------------------
  const quiz = new Quiz();
  let quizDirty = true;
  const verdict = $('[data-verdict]');
  const nextButton = $<HTMLButtonElement>('[data-quiz-next]');
  const skipButton = $<HTMLButtonElement>('[data-quiz-skip]');

  function refreshPool() {
    if (!body || !quizDirty) return;
    quizDirty = false;
    // Look at the body from eight sides and ask only for what can be seen.
    const home = homeView();
    const poses: Pose[] = Array.from({ length: 8 }, (_, k) => ({ target: home.target, radius: 3.75, az: k * 45 - 180, el: 4, shiftX: 0, shiftY: 0 }));
    const seen = mostSeen(body.census(poses));
    quiz.setPool(candidates(structures, shown, isolated ? new Set(structures.filter((s) => s !== isolated)) : hidden, seen));
  }

  function showScore() {
    $('[data-score]').textContent = quiz.score.asked ? fill(lang, words.quiz.score, quiz.score) : '';
  }

  function ask() {
    refreshPool();
    const q = quiz.next();
    lit = null;
    paint();
    nextButton.hidden = true;
    skipButton.hidden = !q;
    $('[data-quiz-kind]').textContent = q ? kindOf(q) : '';
    if (q) writeName($('[data-quiz-name]'), $('[data-quiz-english]'), q);
    else { $('[data-quiz-name]').textContent = ''; $('[data-quiz-english]').hidden = true; }
    verdict.textContent = q ? '' : words.quiz.empty;
    verdict.dataset.state = '';
    showScore();
  }

  function answer(picked: Structure | null) {
    const q = quiz.current;
    if (!q || quiz.answered) return;
    const right = quiz.answer(picked);
    verdict.textContent = right ? words.quiz.right : picked ? fill(lang, words.quiz.wrong, { name: withSide(picked) }) : words.quiz.shown;
    verdict.dataset.state = right ? 'right' : 'wrong';
    lit = q;
    paint();
    flyTo(q);
    skipButton.hidden = true;
    nextButton.hidden = false;
    if (document.activeElement === skipButton) nextButton.focus();
    showScore();
  }

  function startQuiz() {
    if (!body) return;
    mode = 'quiz';
    selected = null;
    quiz.score = { asked: 0, right: 0 };
    quizDirty = true;
    root.classList.add('is-quiz');
    quizStart.textContent = words.quiz.end;
    input.disabled = true;
    hideTip();
    showPlate();
    fly(homeView(), 600);
    ask();
  }
  function endQuiz() {
    mode = 'explore';
    root.classList.remove('is-quiz');
    quizStart.textContent = words.quiz.start;
    input.disabled = false;
    lit = null;
    showPlate();
    paint();
    writeHash();
  }
  quizStart.addEventListener('click', () => (mode === 'quiz' ? endQuiz() : startQuiz()));
  $('[data-quiz-end]').addEventListener('click', endQuiz);
  nextButton.addEventListener('click', ask);
  skipButton.addEventListener('click', () => answer(null));

  // ---- pointer, wheel and keys ------------------------------------------------
  const pointers = new Map<number, { x: number; y: number }>();
  let gesture: { kind: 'orbit' | 'pan' | 'pinch'; moved: number; t0: number; click: boolean; dist: number; mid: [number, number] } | null = null;
  let speed = { x: 0, y: 0, t: 0 };
  let lastClick = { t: 0, s: null as Structure | null };

  const centre = () => {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + r.width * (0.5 + shift.x), y: r.top + r.height * (0.5 - shift.y), h: r.height };
  };
  const two = () => {
    const [a, b] = [...pointers.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), mid: [(a.x + b.x) / 2, (a.y + b.y) / 2] as [number, number] };
  };

  function hideTip() { tip.hidden = true; canvas.style.cursor = ''; }
  let hoverAt = 0;
  function hover(e: PointerEvent) {
    const now = performance.now();
    if (now - hoverAt < 70 || !body || flight) return;
    hoverAt = now;
    const part = body.pick(e.clientX, e.clientY);
    const s = part ? owner[part.index] : undefined;
    canvas.style.cursor = s ? 'pointer' : '';
    if (!s || mode === 'quiz') { tip.hidden = true; return; }
    tip.textContent = s.side ? `${s.name} · ${sideWord(s)}` : s.name;
    tip.hidden = false;
    const r = root.getBoundingClientRect();
    const x = Math.min(e.clientX - r.left + 14, r.width - tip.offsetWidth - 8), y = Math.min(e.clientY - r.top + 18, r.height - tip.offsetHeight - 8);
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  function click(x: number, y: number) {
    if (!body) return;
    const part = body.pick(x, y);
    const s = part ? owner[part.index] ?? null : null;
    if (mode === 'quiz') { if (s) answer(s); return; }
    if (mode !== 'explore') return;
    const now = performance.now();
    const twice = !!s && lastClick.s === s && now - lastClick.t < 420;
    lastClick = { t: now, s };
    if (twice && s) { flyTo(s); return; }
    if (s !== selected) select(s);
  }

  canvas.addEventListener('pointerdown', (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer knows */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stop();
    hideTip();
    if (pointers.size === 1) {
      const move = e.shiftKey || e.button === 1 || e.button === 2;
      gesture = { kind: move ? 'pan' : 'orbit', moved: 0, t0: performance.now(), click: e.button === 0 && !e.shiftKey, dist: 0, mid: [e.clientX, e.clientY] };
      speed = { x: 0, y: 0, t: performance.now() };
    } else if (pointers.size === 2) {
      gesture = { kind: 'pinch', moved: 99, t0: 0, click: false, ...two() };
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') hover(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (!gesture || !body) return;
    const h = canvas.clientHeight;
    if (gesture.kind === 'pinch' && pointers.size >= 2) {
      const now = two(), c = centre();
      if (gesture.dist > 0 && now.dist > 0) view = zoomAt(view, gesture.dist / now.dist, now.mid[0] - c.x, now.mid[1] - c.y, h, bounds);
      view = pan(view, now.mid[0] - gesture.mid[0], now.mid[1] - gesture.mid[1], h, bounds);
      gesture.dist = now.dist;
      gesture.mid = now.mid;
      draw();
      return;
    }
    gesture.moved += Math.abs(dx) + Math.abs(dy);
    if (gesture.moved < (e.pointerType === 'mouse' ? 4 : 9)) return;
    if (gesture.kind === 'pan') view = pan(view, dx, dy, h, bounds);
    else {
      view = orbit(view, dx, dy);
      const now = performance.now(), dt = Math.max(1, now - speed.t);
      speed = { x: 0.6 * speed.x + 0.4 * (dx / dt), y: 0.6 * speed.y + 0.4 * (dy / dt), t: now };
    }
    draw();
  });

  const release = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    const g = gesture;
    if (pointers.size === 1) {
      // One finger of a pinch is still down: carry on turning with it, but it is no longer a tap.
      gesture = { kind: 'orbit', moved: 99, t0: 0, click: false, dist: 0, mid: [0, 0] };
      return;
    }
    gesture = null;
    if (!g || e.type === 'pointercancel') return;
    const tap = g.click && g.moved < (e.pointerType === 'mouse' ? 4 : 9) && performance.now() - g.t0 < 700;
    if (tap) { click(e.clientX, e.clientY); return; }
    // Let a quick turn run on a little.
    if (g.kind === 'orbit' && !reduced && performance.now() - speed.t < 60 && Math.hypot(speed.x, speed.y) > 0.25) {
      let last = performance.now();
      const run = (now: number) => {
        const dt = Math.min(40, now - last);
        last = now;
        view = orbit(view, speed.x * dt, speed.y * dt);
        const k = Math.exp(-dt / 190);
        speed.x *= k;
        speed.y *= k;
        draw();
        glide = Math.hypot(speed.x, speed.y) > 0.02 ? requestAnimationFrame(run) : 0;
      };
      glide = requestAnimationFrame(run);
    }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', hideTip);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('wheel', (e) => {
    if (!body) return;
    e.preventDefault();
    stop();
    hideTip();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
    const c = centre();
    view = zoomAt(view, Math.exp(e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0014)), e.clientX - c.x, e.clientY - c.y, c.h, bounds);
    draw();
  }, { passive: false });

  canvas.addEventListener('keydown', (e) => {
    if (!body || e.metaKey || e.ctrlKey || e.altKey) return;
    const turn = 12 / LIMITS.turn;
    let next: View | null = null;
    if (e.key === 'ArrowLeft') next = orbit(view, turn, 0);
    else if (e.key === 'ArrowRight') next = orbit(view, -turn, 0);
    else if (e.key === 'ArrowUp') next = orbit(view, 0, turn);
    else if (e.key === 'ArrowDown') next = orbit(view, 0, -turn);
    else if (e.key === '+' || e.key === '=') next = zoomAt(view, 0.82, 0, 0, canvas.clientHeight, bounds);
    else if (e.key === '-' || e.key === '_') next = zoomAt(view, 1 / 0.82, 0, 0, canvas.clientHeight, bounds);
    else if (e.key === 'Home' || e.key === '0') next = homeView();
    if (!next) return;
    e.preventDefault();
    fly(next, 220);
  });

  addEventListener('keydown', (e) => {
    const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if (e.key === 'Escape' && !typing && mode === 'explore' && selected) select(null);
    if (e.key === '/' && !typing && !input.disabled && !e.metaKey && !e.ctrlKey) { e.preventDefault(); input.focus(); }
  });

  $('[data-reset]').addEventListener('click', () => fly(homeView()));

  // ---- starting ---------------------------------------------------------------
  const fail = () => {
    mode = 'error';
    root.classList.remove('is-loading');
    root.classList.add('is-error');
    input.disabled = true;
    showPlate();
  };

  /** Without WebGL the names can still be searched and browsed as a list. */
  async function browse() {
    root.classList.remove('is-loading');
    root.classList.add('no-3d');
    $('[data-browse]').hidden = false;
    try {
      const [manifest, glossary] = await Promise.all([
        fetch(`${base}atlas/atlas.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<{ parts: PartLike[] }>; }),
        loadGlossary(lang),
      ]);
      adopt(manifest.parts, glossary);
    } catch {
      fail();
      return;
    }
    const list = $('[data-browse-list]');
    for (const layer of LAYERS) {
      const group = document.createElement('details');
      const summary = document.createElement('summary');
      const of = structures.filter((s) => s.layer === layer);
      summary.innerHTML = `<span class="swatch ${layer}"></span><span class="display"></span><span class="count num"></span>`;
      summary.children[1].textContent = words.layers[layer];
      summary.children[2].textContent = num(lang, of.length);
      const ul = document.createElement('ul');
      ul.setAttribute('role', 'list');
      for (const s of of) {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        const name = document.createElement('span');
        name.textContent = s.name;
        if (lang !== 'en' && !s.translated) { name.lang = 'en'; name.dir = 'ltr'; }
        b.append(name);
        if (s.side) {
          const side = document.createElement('span');
          side.className = 'side';
          side.textContent = sideWord(s);
          b.append(side);
        }
        b.addEventListener('click', () => { selected = s; showPlate(); });
        li.append(b);
        ul.append(li);
      }
      group.append(summary, ul);
      list.append(group);
    }
  }

  async function boot() {
    if (!Body.supported()) return browse();
    const params = new URLSearchParams(location.search);
    const small = Math.min(screen.width, screen.height) < 560;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const asked = params.get('set');
    const set = asked === 'atlas' || asked === 'figure' ? asked : small || (memory !== undefined && memory <= 4) ? 'figure' : 'atlas';
    let b: Body;
    try {
      b = new Body(canvas, { root: base, set, maxDpr: 2 });
    } catch {
      return browse();
    }
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); body = null; fail(); });
    try {
      const [, glossary] = await Promise.all([
        b.load((f) => {
          meter.style.transform = `scaleX(${f})`;
          progressText.textContent = `${words.status.loading} ${num(lang, Math.round(f * 100))}%`;
        }),
        loadGlossary(lang),
      ]);
      adopt(b.parts, glossary);
    } catch {
      return fail();
    }
    body = b;
    // A handle for checking the page from a headless browser (see the atlas checks in hub/CLAUDE.md).
    (window as unknown as { __atlas?: unknown }).__atlas = { body: b, structures: () => structures, view: () => view };
    bounds = b.bounds;
    b.resize();
    measure();
    view = homeView();
    for (const id of LAYERS) setLayer(id, shown.has(id), true);
    readHash(true);
    paint();
    new ResizeObserver(() => {
      if (!body) return;
      body.resize();
      measure();
      draw();
    }).observe(canvas);
    root.classList.remove('is-loading');
    root.classList.add('is-live');
    progressText.textContent = '';
  }

  showPlate();
  boot();
}
