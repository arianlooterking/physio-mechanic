/**
 * Fagan's nomogram as an SVG drawing. The scales are drawn once on the server; the two lines
 * (positive and negative result) and the pre-test handle are moved by src/clinic/nomogram-ui.ts.
 * In a right-to-left page the drawing is mirrored so that it reads from "before" to "after"
 * in the reader's direction.
 */
import { LR_LABELS, LR_TICKS, P_LABELS, P_TICKS, clampLR, logit, postTest } from './probability';
import { esc, r2 } from '../lab/svg';

export const NOMO = { w: 360, h: 540, top: 34, bottom: 30, uMax: 7.0 } as const;

export type NomoGeometry = { xPre: number; xLR: number; xPost: number; y: (u: number) => number; u: (y: number) => number };

export function geometry(rtl: boolean): NomoGeometry {
  const { w, h, top, bottom, uMax } = NOMO;
  const k = (h - top - bottom) / (2 * uMax);
  const mid = top + (h - top - bottom) / 2;
  const left = 66;
  const right = w - 66;
  return {
    xPre: rtl ? right : left,
    xLR: w / 2,
    xPost: rtl ? left : right,
    y: (u) => mid - u * k,
    u: (y) => (mid - y) / k,
  };
}

type Words = { pre: string; lr: string; post: string };

/** The static drawing: three scales with ticks and numbers, and empty lines for the script to move. */
export function nomogramSvg(rtl: boolean, words: Words, fmt: (n: number) => string, state: { pre: number; pos: number; neg: number }): string {
  const g = geometry(rtl);
  const out: string[] = [];
  const side = (x: number, outward: number) => ({ x, d: outward });
  const pre = side(g.xPre, rtl ? 1 : -1);
  const post = side(g.xPost, rtl ? -1 : 1);

  const axis = (x: number, u0: number, u1: number) =>
    `<line class="nm-axis" x1="${r2(x)}" y1="${r2(g.y(u0))}" x2="${r2(x)}" y2="${r2(g.y(u1))}"/>`;

  // Probability scales: pre-test runs upwards as −logit, post-test as +logit.
  const probScale = (s: { x: number; d: number }, sign: 1 | -1) => {
    out.push(axis(s.x, -7, 7));
    for (const p of P_TICKS) {
      const y = g.y(sign * logit(p));
      const big = P_LABELS.has(p);
      const len = big ? 9 : 5;
      out.push(`<line class="nm-tick" x1="${r2(s.x)}" y1="${r2(y)}" x2="${r2(s.x + s.d * len)}" y2="${r2(y)}"/>`);
      if (big) {
        const anchor = s.d < 0 ? 'end' : 'start';
        out.push(`<text class="nm-num" x="${r2(s.x + s.d * 13)}" y="${r2(y)}" text-anchor="${anchor}" dominant-baseline="central">${esc(fmt(p * 100))}</text>`);
      }
    }
  };
  probScale(pre, -1);
  probScale(post, 1);

  // Likelihood ratio: ln(LR)/2, ticks on both sides.
  out.push(axis(g.xLR, Math.log(0.001) / 2, Math.log(1000) / 2));
  for (const lr of LR_TICKS) {
    const y = g.y(Math.log(lr) / 2);
    const big = LR_LABELS.has(lr);
    const len = big ? 7 : 4;
    out.push(`<line class="nm-tick" x1="${r2(g.xLR - len)}" y1="${r2(y)}" x2="${r2(g.xLR + len)}" y2="${r2(y)}"/>`);
    if (big) {
      out.push(`<text class="nm-num" x="${r2(g.xLR + (rtl ? -11 : 11))}" y="${r2(y)}" text-anchor="${rtl ? 'end' : 'start'}" dominant-baseline="central">${esc(fmt(lr))}</text>`);
    }
  }

  // Axis titles.
  const title = (x: number, text: string) =>
    `<text class="nm-title" x="${r2(x)}" y="14" text-anchor="middle">${esc(text)}</text>`;
  out.push(title(g.xPre, words.pre), title(g.xLR, words.lr), title(g.xPost, words.post));
  // "%" under the probability scales.
  out.push(`<text class="nm-unit" x="${r2(g.xPre)}" y="${NOMO.h - 8}" text-anchor="middle">%</text>`);
  out.push(`<text class="nm-unit" x="${r2(g.xPost)}" y="${NOMO.h - 8}" text-anchor="middle">%</text>`);

  // The moving parts, placed here for the opening state and then moved by the script.
  const yPre = g.y(-logit(state.pre));
  const line = (key: 'pos' | 'neg', lr: number) => {
    const l = clampLR(lr);
    return { yLR: g.y(Math.log(l) / 2), yPost: g.y(logit(postTest(state.pre, l))), key };
  };
  const lines = [line('neg', state.neg), line('pos', state.pos)];
  for (const l of lines) out.push(`<line class="nm-line nm-${l.key}" data-line="${l.key}" x1="${r2(g.xPre)}" y1="${r2(yPre)}" x2="${r2(g.xPost)}" y2="${r2(l.yPost)}"/>`);
  for (const l of lines) out.push(`<circle class="nm-end nm-${l.key}" data-end="${l.key}" r="4.5" cx="${r2(g.xPost)}" cy="${r2(l.yPost)}"/>`);
  for (const l of lines) out.push(`<circle class="nm-lr nm-${l.key}" data-lr="${l.key}" r="3.5" cx="${r2(g.xLR)}" cy="${r2(l.yLR)}"/>`);
  out.push(`<rect class="nm-hit" data-hit x="${r2(g.xPre - 28)}" y="${NOMO.top - 10}" width="56" height="${NOMO.h - NOMO.top - NOMO.bottom + 20}"/>`);
  out.push(`<circle class="nm-handle" data-handle r="8" cx="${r2(g.xPre)}" cy="${r2(yPre)}"/>`);
  return out.join('');
}
