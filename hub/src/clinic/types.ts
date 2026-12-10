/**
 * Shapes of the clinical content: special tests, range-of-motion norms, decision rules,
 * outcome-scale scorers, exercises and case studies. The data files in src/clinic/data/
 * follow these types; the pages only render them.
 *
 * House rules for every value in those files:
 * - Clinical numbers (sensitivity, specificity, likelihood ratios, normal ranges, MCIDs, rule criteria)
 *   are copied from a source that was actually read, and that source is cited next to the number.
 *   No source, no number.
 * - Procedures and explanations are written in our own words, in three languages. Never paste the text
 *   of a copyrighted questionnaire or book.
 * - Persian uses ی and ک, half-spaces (U+200C) and «هٔ»; Latin names inside Persian text are fine as they are.
 */
import type { Lang } from '../i18n/langs';

/** The same words in the site's three languages. */
export type T3 = Record<Lang, string>;
/** A list of steps in the three languages (same number of steps in each). */
export type L3 = Record<Lang, string[]>;

export type Region = 'shoulder' | 'elbow-wrist' | 'cervical' | 'thoracic' | 'lumbar' | 'hip' | 'knee' | 'ankle-foot';

export type Source = {
  /** Short citation as printed on the page, e.g. "Benjaminse A, et al. J Orthop Sports Phys Ther. 2006;36(5):267–288". */
  cite: string;
  doi?: string;
  pmid?: string;
  /** Only if there is no DOI or PMID. */
  url?: string;
};

/* ------------------------------------------------------------------ special tests */

export type Accuracy = {
  /** The condition these numbers are for, e.g. "complete ACL tear". */
  condition: T3;
  /** Reference standard, in English (e.g. "arthroscopy", "MRI"). */
  reference: string;
  /** Pooled or study values, 0–1. */
  sn: number;
  sp: number;
  snCI?: [number, number];
  spCI?: [number, number];
  /** As reported by the source. If absent, the page computes them from sn and sp and says so. */
  lrPos?: number;
  lrNeg?: number;
  kind: 'meta-analysis' | 'systematic-review' | 'diagnostic-study';
  /** Number of studies (for reviews) or participants (for single studies), as reported. */
  studies?: number;
  participants?: number;
  source: Source;
};

export type SpecialTest = {
  /** kebab-case, unique, stable (used in addresses). */
  id: string;
  /** Usual name; `latin` only when the test is known by a Latin name. */
  name: T3;
  /** Other names it goes by (English), for search. */
  aka?: string[];
  region: Region;
  /** One line: what it is for. */
  purpose: T3;
  /** Patient position and where the examiner stands. */
  position: T3;
  steps: L3;
  /** What counts as positive. */
  positive: T3;
  /** At least one entry. The first is the one shown by default. */
  accuracy: Accuracy[];
  /** Interpretation caveats, optional. */
  note?: T3;
};

/* ------------------------------------------------------------------ range of motion */

export type RomNorm = {
  id: string;
  joint: 'shoulder' | 'elbow' | 'forearm' | 'wrist' | 'hip' | 'knee' | 'ankle' | 'cervical' | 'lumbar';
  motion: T3;
  /** Normal value in degrees as given by the source (mean, or the single reference value). */
  degrees: number;
  /** Spread if the source gives one: SD, or a range. */
  sd?: number;
  range?: [number, number];
  /** Who the value is for, if the source says (e.g. "adults 20–44, both sexes"). */
  population?: T3;
  source: Source;
};

/* ------------------------------------------------------------------ decision rules */

/** A yes/no question, or an end point. Rules are small trees of these. */
export type RuleNode =
  | { kind: 'ask'; id: string; q: T3; help?: T3; yes: string; no: string }
  | { kind: 'end'; id: string; verdict: 'image' | 'no-image' | 'refer' | 'ok'; text: T3 };

export type DecisionRule = {
  id: string;
  name: T3;
  /** Who the rule is for. */
  appliesTo: T3;
  /** Who it is not for (exclusions), one sentence. */
  notFor: T3;
  /** Id of the first node. */
  start: string;
  nodes: RuleNode[];
  accuracy: Accuracy[];
  source: Source;
};

/* ------------------------------------------------------------------ outcome scales */

export type ScaleScoring =
  /** Sum of items (e.g. LEFS 0–80). */
  | { kind: 'sum' }
  /** Sum / (answered items × item max) × 100 (e.g. ODI, NDI as a percentage). */
  | { kind: 'percent' }
  /** DASH and QuickDASH: ((sum / answered) − 1) × 25. */
  | { kind: 'dash' }
  /** Mean of answered items (e.g. PSFS). */
  | { kind: 'mean' }
  /** SPADI: pain and disability subscales, each a percentage of its maximum; total over all answered items. */
  | { kind: 'spadi'; painItems: number };

export type OutcomeScale = {
  id: string;
  abbr: string;
  name: T3;
  region: Region | 'general';
  /** Number of items and their range, as on the paper form. */
  items: number;
  itemMin: number;
  itemMax: number;
  /** Most items that may be left blank for the score to stay valid. */
  maxMissing: number;
  scoring: ScaleScoring;
  /** Range of the final score and which end is better. */
  scoreMin: number;
  scoreMax: number;
  better: 'higher' | 'lower';
  /** Minimal clinically important difference, in score units, if a source gives one. */
  mcid?: { value: number; population: T3; source: Source };
  /** Interpretation bands, only if the instrument's authors define them. Upper bounds, inclusive. */
  bands?: { upTo: number; label: T3 }[];
  /** One line on what it measures and for whom. */
  about: T3;
  source: Source;
};

/* ------------------------------------------------------------------ exercises */

export type Exercise = {
  id: string;
  name: T3;
  region: Region | 'whole-body';
  goal: 'mobility' | 'stretch' | 'strength' | 'control' | 'balance';
  position: 'standing' | 'supine' | 'prone' | 'side-lying' | 'sitting' | 'quadruped' | 'kneeling';
  equipment: 'none' | 'band' | 'weight' | 'step' | 'wall' | 'chair' | 'towel' | 'ball';
  /** Written for the patient: plain words, second person, one action per step. */
  steps: L3;
  /** The one thing to get right. */
  cue: T3;
  /** When to stop or what to avoid. */
  caution?: T3;
  /** Main muscles worked, English anatomical names as in the atlas (e.g. "Gluteus maximus muscle"). */
  muscles: string[];
  /** Done with one arm or leg at a time: the dose is for each side, and the builder can limit it to one side. */
  perSide?: true;
  /** Default dose; the program builder lets her change it. */
  dose: { sets: number; reps?: number; holdSec?: number; perDay?: number; daysPerWeek?: number };
};

/* ------------------------------------------------------------------ case studies */

export type CaseOption = {
  id: string;
  text: T3;
  /** best: what a careful clinician would do; ok: defensible but not best; poor: a mistake worth learning from. */
  grade: 'best' | 'ok' | 'poor';
  /** Why, in two or three sentences, with the reasoning, not just the verdict. */
  feedback: T3;
};

export type CaseStep =
  /** Information the reader receives (history, findings, results). */
  | { kind: 'read'; id: string; title: T3; body: T3 }
  /** A decision with one best answer. */
  | { kind: 'choose'; id: string; prompt: T3; options: CaseOption[]; /** Shown after any choice: what actually happened next. */ then?: T3 }
  /** Pick all that apply (e.g. which tests to run). */
  | { kind: 'multi'; id: string; prompt: T3; options: CaseOption[]; then?: T3 };

export type CaseStudy = {
  id: string;
  title: T3;
  /** One line for the list. */
  summary: T3;
  region: Region;
  /** About 10–20 minutes. */
  minutes: number;
  /** Opening presentation: age, sex, job, complaint. The patient is invented; the page says so. */
  presentation: T3;
  steps: CaseStep[];
  /** Three to five lessons. */
  takeaways: Record<Lang, string[]>;
  sources: Source[];
};
