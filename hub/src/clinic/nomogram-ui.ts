/**
 * The live nomogram on a special test's page: a pre-test probability (slider, or drag along the
 * pre-test scale) carried through the positive and negative likelihood ratios. When the test has
 * evidence for more than one condition, the evidence switch also switches the ratios used here.
 *
 * Markup contract (src/pages/[lang]/tests/[test].astro):
 *   [data-nomogram] with data-rtl, data-locale and data-ratios='[[pos, neg], …]'
 *     svg[data-nomo-svg]           the drawing from nomogram.ts
 *     input[type=range][data-pre]  pre-test probability in per cent
 *     [data-out=pre|pos|neg]       readouts
 *     [data-shift=pos|neg]         shift words, filled from data-words
 *   [data-evidence-switch] button[data-i]  switches the evidence panel and the ratios
 */
import { clampLR, fromLogit, logit, percent, postTest, shift, type Shift } from './probability';
import { geometry } from './nomogram';

type Words = Record<Shift, string>;

export function startNomogram(root: HTMLElement) {
  const rtl = root.dataset.rtl === 'true';
  const locale = root.dataset.locale ?? 'en';
  const ratios: [number, number][] = JSON.parse(root.dataset.ratios ?? '[]');
  const words: Words = JSON.parse(root.dataset.words ?? '{}');
  const svg = root.querySelector<SVGSVGElement>('[data-nomo-svg]')!;
  const slider = root.querySelector<HTMLInputElement>('[data-pre]')!;
  const g = geometry(rtl);
  const pctFmt = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  const lrFmt = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 });

  let which = 0;
  let pre = Number(slider.value) / 100;

  const set = (el: Element | null, attrs: Record<string, number>) => {
    if (!el) return;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(Math.round(v * 100) / 100));
  };
  const out = (k: string, text: string) => {
    const el = root.querySelector(`[data-out="${k}"]`);
    if (el) el.textContent = text;
  };

  function draw() {
    const [pos, neg] = ratios[which] ?? [1, 1];
    const yPre = g.y(-logit(pre));
    set(svg.querySelector('[data-handle]'), { cx: g.xPre, cy: yPre });
    for (const [key, lr] of [['pos', pos], ['neg', neg]] as const) {
      const l = clampLR(lr);
      const yLR = g.y(Math.log(l) / 2);
      const post = postTest(pre, l);
      const yPost = g.y(logit(post));
      set(svg.querySelector(`[data-line="${key}"]`), { x1: g.xPre, y1: yPre, x2: g.xPost, y2: yPost });
      set(svg.querySelector(`[data-end="${key}"]`), { cx: g.xPost, cy: yPost });
      set(svg.querySelector(`[data-lr="${key}"]`), { cx: g.xLR, cy: yLR });
      out(key, pctFmt.format(percent(post) / 100));
      out(`${key}-lr`, lrFmt.format(lr));
      const s = root.querySelector(`[data-shift="${key}"]`);
      if (s) s.textContent = words[shift(lr)] ?? '';
    }
    out('pre', pctFmt.format(pre));
  }

  slider.addEventListener('input', () => {
    pre = Number(slider.value) / 100;
    draw();
  });

  // Dragging along the pre-test scale.
  const hit = svg.querySelector<SVGRectElement>('[data-hit]');
  const toP = (ev: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const y = ((ev.clientY - box.top) / box.height) * svg.viewBox.baseVal.height;
    const p = fromLogit(-g.u(y));
    return Math.min(0.99, Math.max(0.01, p));
  };
  let dragging = false;
  const move = (ev: PointerEvent) => {
    if (!dragging) return;
    pre = Math.round(toP(ev) * 100) / 100;
    slider.value = String(Math.round(pre * 100));
    draw();
  };
  for (const el of [hit, svg.querySelector('[data-handle]')]) {
    el?.addEventListener('pointerdown', (ev) => {
      const e = ev as PointerEvent;
      dragging = true;
      (e.target as Element).setPointerCapture?.(e.pointerId);
      move(e);
    });
    el?.addEventListener('pointermove', (ev) => move(ev as PointerEvent));
    el?.addEventListener('pointerup', () => (dragging = false));
    el?.addEventListener('pointercancel', () => (dragging = false));
  }

  // Evidence switch (shared with the evidence panel).
  document.querySelectorAll<HTMLButtonElement>('[data-evidence-switch] button[data-i]').forEach((b) => {
    b.addEventListener('click', () => {
      which = Number(b.dataset.i);
      document.querySelectorAll<HTMLButtonElement>('[data-evidence-switch] button[data-i]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      document.querySelectorAll<HTMLElement>('[data-evidence]').forEach((p) => (p.hidden = p.dataset.evidence !== b.dataset.i));
      draw();
    });
  });

  draw();
  root.classList.add('live');
}
