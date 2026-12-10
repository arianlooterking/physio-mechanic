/**
 * The browser side of the elbow page: reads the controls, runs the model, and keeps the
 * drawing, the chart, the readouts and the equations in step. Everything it prints is
 * computed by the same pure functions the server used for the first render.
 */
import { lab } from '../i18n/dict/lab';
import { locale } from '../i18n';
import { isLang } from '../i18n/langs';
import { ELBOW_DEFAULTS, elbow, forearmCentreFor } from './elbow';
import { elbowFigure, enableDrag, type ArmParams } from './elbow-figure';
import { chartViewBox, elbowChart } from './elbow-chart';
import { EQ_UNITS, equationValues, readouts } from './elbow-text';
import { labFormat, put } from './format';
import { patch } from './svg';

type Key = 'load' | 'flexion' | 'hand' | 'insertion' | 'forearmWeight';
/** Inputs show lengths in centimetres; the model wants metres. */
const TO_MODEL: Record<Key, number> = { load: 1, flexion: 1, hand: 0.01, insertion: 0.01, forearmWeight: 1 };

export function startElbowSim(root: HTMLElement): void {
  const htmlLang = document.documentElement.lang;
  const lang = isLang(htmlLang) ? htmlLang : 'en';
  const d = lab[lang].elbow;
  const fmt = labFormat(locale(lang));
  const rtl = document.documentElement.dir === 'rtl';
  const q = <T extends Element>(s: string) => root.querySelector<T>(s);

  const figure = q<SVGSVGElement>('[data-figure]')!;
  const chart = q<SVGSVGElement>('[data-chart]');
  const inputs = new Map<Key, HTMLInputElement>();
  root.querySelectorAll<HTMLInputElement>('input[data-in]').forEach((el) => inputs.set(el.dataset.in as Key, el));

  const state = (): ArmParams => {
    const v = (k: Key) => Number(inputs.get(k)!.value) * TO_MODEL[k];
    const hand = v('hand');
    return {
      load: v('load'), flexion: v('flexion'), hand, insertion: v('insertion'), forearmWeight: v('forearmWeight'),
      forearmCentre: forearmCentreFor(hand), origin: ELBOW_DEFAULTS.origin,
    };
  };

  const words = { ...d.legend, N: d.units.N, cm: d.units.cm, kg: d.units.kg };
  const unitOf: Record<Key, string> = { load: d.units.kg, flexion: d.units.deg, hand: d.units.cm, insertion: d.units.cm, forearmWeight: d.units.N };

  let queued = false;
  const render = () => {
    queued = false;
    const p = state();
    const r = elbow(p);
    patch(figure, elbowFigure(p, { words, fmt, rtl }).nodes);
    if (chart) {
      const narrow = chart.clientWidth > 0 && chart.clientWidth < 560;
      if (chart.classList.contains('is-narrow') !== narrow) {
        // Start the drawing afresh in the other frame.
        chart.replaceChildren();
        chart.setAttribute('viewBox', chartViewBox(narrow));
        chart.classList.toggle('is-narrow', narrow);
      }
      patch(chart, elbowChart(p, { words: { ...d.chart, N: d.units.N }, fmt, rtl, narrow }));
    }

    const t = readouts(p, r, fmt);
    root.querySelectorAll<HTMLElement>('[data-out]').forEach((el) => {
      const k = el.dataset.out as keyof typeof t;
      if (k === 'ratio') el.textContent = t.ratio === null ? d.read.empty : put(d.read.ratio, { n: t.ratio });
      else if (k in t) el.textContent = t[k] ?? '';
    });
    for (const [k, el] of inputs) el.setAttribute('aria-valuetext', k === 'flexion' ? `${t[k]}°` : `${t[k]} ${unitOf[k]}`);
    const eq = equationValues(p, r, fmt, EQ_UNITS);
    document.querySelectorAll<HTMLElement>('[data-eq]').forEach((el) => {
      const v = eq[el.dataset.eq!];
      if (v !== undefined && el.textContent !== v) el.textContent = v;
    });
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };

  for (const el of inputs.values()) el.addEventListener('input', schedule);

  const reset = q<HTMLButtonElement>('[data-reset]');
  reset?.addEventListener('click', () => {
    for (const k of ['hand', 'insertion', 'forearmWeight'] as const) inputs.get(k)!.value = inputs.get(k)!.defaultValue;
    schedule();
  });

  enableDrag(
    figure,
    () => ({ flexion: Number(inputs.get('flexion')!.value), load: Number(inputs.get('load')!.value) }),
    (v) => {
      if (v.flexion !== undefined) inputs.get('flexion')!.value = String(v.flexion);
      if (v.load !== undefined) inputs.get('load')!.value = String(v.load);
      schedule();
    },
  );

  let width = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; schedule(); } });
  root.classList.add('is-live');
  render();
}
