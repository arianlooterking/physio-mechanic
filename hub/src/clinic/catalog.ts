/**
 * The clinical content in the order the pages show it, and small helpers the pages share.
 */
import type { Lang } from '../i18n/langs';
import { locale } from '../i18n';
import type { Region, Source, SpecialTest } from './types';
import { SPECIAL_TESTS } from './data/special-tests';
import { ROM_NORMS } from './data/rom';
import { DECISION_RULES } from './data/rules';
import { OUTCOME_SCALES } from './data/scales';

/** Head to foot, upper limb first: the order a clinician's examination notes usually follow. */
export const REGION_ORDER: readonly Region[] = ['cervical', 'thoracic', 'shoulder', 'elbow-wrist', 'lumbar', 'hip', 'knee', 'ankle-foot'];

const regionRank = (r: string) => {
  const i = (REGION_ORDER as readonly string[]).indexOf(r);
  return i < 0 ? REGION_ORDER.length : i;
};

/** Special tests by region, keeping the data file's order inside a region. */
export const TESTS: readonly SpecialTest[] = [...SPECIAL_TESTS]
  .map((t, i) => ({ t, i }))
  .sort((a, b) => regionRank(a.t.region) - regionRank(b.t.region) || a.i - b.i)
  .map(({ t }) => t);

export function testsByRegion(): { region: Region; tests: SpecialTest[] }[] {
  const out: { region: Region; tests: SpecialTest[] }[] = [];
  for (const t of TESTS) {
    const last = out[out.length - 1];
    if (last && last.region === t.region) last.tests.push(t);
    else out.push({ region: t.region, tests: [t] });
  }
  return out;
}

export const RULES = DECISION_RULES;
export const SCALES = [...OUTCOME_SCALES].sort((a, b) => regionRank(a.region) - regionRank(b.region));

/** Normal ranges grouped by joint and motion, with the men's, women's or pooled value side by side. */
export type RomRow = {
  key: string;
  joint: (typeof ROM_NORMS)[number]['joint'];
  motion: (typeof ROM_NORMS)[number]['motion'];
  men?: (typeof ROM_NORMS)[number];
  women?: (typeof ROM_NORMS)[number];
  both?: (typeof ROM_NORMS)[number];
};

export function romRows(): RomRow[] {
  const rows = new Map<string, RomRow>();
  for (const n of ROM_NORMS) {
    const key = `${n.joint}|${n.motion.en}`;
    const row = rows.get(key) ?? { key, joint: n.joint, motion: n.motion };
    if (n.id.endsWith('-women')) row.women = n;
    else if (n.id.endsWith('-men')) row.men = n;
    else row.both = n;
    rows.set(key, row);
  }
  return [...rows.values()];
}

/** Where to read a source: its DOI, else PubMed, else its address. */
export function sourceHref(s: Source): string | undefined {
  if (s.doi) return `https://doi.org/${s.doi}`;
  if (s.pmid) return `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/`;
  return s.url;
}

/** Number formatters for a page language (Persian digits in Persian). */
export function formats(lang: Lang) {
  const loc = locale(lang);
  const pct0 = new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 0 });
  const pct1 = new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 1 });
  const sig2 = new Intl.NumberFormat(loc, { maximumSignificantDigits: 2, useGrouping: false });
  const one = new Intl.NumberFormat(loc, { maximumFractionDigits: 1, useGrouping: false });
  const whole = new Intl.NumberFormat(loc, { maximumFractionDigits: 0, useGrouping: false });
  const tick = new Intl.NumberFormat(loc, { maximumFractionDigits: 3, useGrouping: false });
  return {
    pct: (p: number) => pct0.format(p),
    pct1: (p: number) => pct1.format(p),
    lr: (x: number) => sig2.format(x),
    one: (x: number) => one.format(x),
    whole: (x: number) => whole.format(x),
    tick: (x: number) => tick.format(x),
  };
}
