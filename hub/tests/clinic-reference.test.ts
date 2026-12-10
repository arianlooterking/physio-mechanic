// The clinical reference data (range-of-motion norms, decision rules, outcome scales):
// stable unique ids, every text in three languages, sources that can be found again,
// rule trees that always reach a verdict, and numbers inside their possible ranges.
import { describe, expect, it } from 'vitest';
import { ROM_NORMS } from '../src/clinic/data/rom';
import { DECISION_RULES } from '../src/clinic/data/rules';
import { OUTCOME_SCALES } from '../src/clinic/data/scales';
import type { Accuracy, DecisionRule, RuleNode, Source } from '../src/clinic/types';

const LANGS = ['en', 'fa', 'tr'] as const;

/** Every object reachable from `root`, with a path for messages. */
function walk(root: unknown, path = '', out: [string, Record<string, unknown>][] = []) {
  if (Array.isArray(root)) root.forEach((v, i) => walk(v, `${path}[${i}]`, out));
  else if (root && typeof root === 'object') {
    out.push([path, root as Record<string, unknown>]);
    for (const [k, v] of Object.entries(root)) walk(v, path ? `${path}.${k}` : k, out);
  }
  return out;
}

const DATA = { ROM_NORMS, DECISION_RULES, OUTCOME_SCALES };
const objects = walk(DATA);
const isT3 = (o: Record<string, unknown>) => LANGS.some((l) => l in o);
const isSource = (o: Record<string, unknown>) => 'cite' in o;

describe('ids', () => {
  it.each([
    ['ROM_NORMS', ROM_NORMS],
    ['DECISION_RULES', DECISION_RULES],
    ['OUTCOME_SCALES', OUTCOME_SCALES],
  ] as const)('%s ids are unique kebab-case', (_name, list) => {
    const ids = list.map((x) => x.id);
    expect(new Set(ids).size, ids.join(', ')).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(DECISION_RULES.map((r) => [r.id, r] as const))('%s node ids are unique', (_id, rule) => {
    const ids = rule.nodes.map((n) => n.id);
    expect(new Set(ids).size, ids.join(', ')).toBe(ids.length);
  });
});

describe('three languages', () => {
  const t3s = objects.filter(([, o]) => isT3(o));

  it('there are texts to check', () => {
    expect(t3s.length).toBeGreaterThan(50);
  });

  it('every text has en, fa and tr, none empty', () => {
    for (const [path, o] of t3s) {
      for (const l of LANGS) {
        expect(typeof o[l], `${path}.${l}`).toBe('string');
        expect((o[l] as string).trim(), `${path}.${l}`).not.toBe('');
      }
    }
  });

  it('Persian uses ی and ک, never the Arabic ي (U+064A) or ك (U+0643)', () => {
    for (const [path, o] of t3s) expect(o.fa as string, `${path}.fa`).not.toMatch(/[يك]/);
  });
});

describe('sources', () => {
  const sources = objects.filter(([, o]) => isSource(o)) as [string, Source][];

  it('there are sources to check', () => {
    expect(sources.length).toBeGreaterThan(ROM_NORMS.length);
  });

  it('every source has a citation and a DOI or PMID, or a URL only when it has neither', () => {
    for (const [path, s] of sources) {
      expect(s.cite.trim(), path).not.toBe('');
      expect(!!(s.doi || s.pmid || s.url), path).toBe(true);
      if (s.url) {
        expect(s.doi, `${path}: url only without doi`).toBeUndefined();
        expect(s.pmid, `${path}: url only without pmid`).toBeUndefined();
        expect(s.url, path).toMatch(/^https:\/\//);
      }
      if (s.doi) expect(s.doi, path).toMatch(/^10\.\d{4,9}\/\S+$/);
      if (s.pmid) expect(s.pmid, path).toMatch(/^\d{5,9}$/);
    }
  });
});

describe('decision rules', () => {
  describe.each(DECISION_RULES.map((r) => [r.id, r] as const))('%s', (_id, rule: DecisionRule) => {
    const byId = new Map<string, RuleNode>(rule.nodes.map((n) => [n.id, n]));

    it('starts at an existing question', () => {
      expect(byId.get(rule.start)?.kind).toBe('ask');
    });

    it('every yes and no points to an existing node', () => {
      for (const n of rule.nodes) {
        if (n.kind !== 'ask') continue;
        expect(byId.has(n.yes), `${n.id}.yes → ${n.yes}`).toBe(true);
        expect(byId.has(n.no), `${n.id}.no → ${n.no}`).toBe(true);
      }
    });

    it('every path ends at an end node, without cycles, and every node is reachable', () => {
      const reached = new Set<string>();
      const visit = (id: string, onPath: string[]) => {
        expect(onPath.includes(id), `cycle: ${[...onPath, id].join(' → ')}`).toBe(false);
        const n = byId.get(id);
        expect(n, `missing node ${id}`).toBeDefined();
        reached.add(id);
        if (!n || n.kind === 'end') return;
        visit(n.yes, [...onPath, id]);
        visit(n.no, [...onPath, id]);
      };
      visit(rule.start, []);
      expect([...byId.keys()].filter((id) => !reached.has(id))).toEqual([]);
    });

    it('has both a yes-to-imaging and a no-imaging outcome', () => {
      const verdicts = new Set(rule.nodes.flatMap((n) => (n.kind === 'end' ? [n.verdict] : [])));
      expect(verdicts.size).toBeGreaterThanOrEqual(2);
    });

    it('has accuracy figures within 0–1, inside their confidence intervals', () => {
      expect(rule.accuracy.length).toBeGreaterThan(0);
      for (const a of rule.accuracy as Accuracy[]) {
        for (const [v, ci] of [
          [a.sn, a.snCI],
          [a.sp, a.spCI],
        ] as const) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
          if (ci) {
            expect(ci[0]).toBeLessThanOrEqual(v);
            expect(v).toBeLessThanOrEqual(ci[1]);
            expect(ci[0]).toBeGreaterThanOrEqual(0);
            expect(ci[1]).toBeLessThanOrEqual(1);
          }
        }
        if (a.lrNeg !== undefined) expect(a.lrNeg).toBeGreaterThan(0);
        expect(a.reference.trim()).not.toBe('');
      }
    });
  });
});

describe('range of motion norms', () => {
  it.each(ROM_NORMS.map((r) => [r.id, r] as const))('%s is a plausible angle', (_id, r) => {
    expect(r.degrees).toBeGreaterThanOrEqual(0);
    expect(r.degrees).toBeLessThanOrEqual(200);
    if (r.sd !== undefined) expect(r.sd).toBeGreaterThan(0);
    if (r.range) {
      expect(r.range[0]).toBeLessThanOrEqual(r.range[1]);
      expect(r.range[0]).toBeGreaterThanOrEqual(0);
      expect(r.range[1]).toBeLessThanOrEqual(200);
    }
  });
});

describe('outcome scales', () => {
  it.each(OUTCOME_SCALES.map((s) => [s.id, s] as const))('%s has consistent counts and ranges', (_id, s) => {
    expect(Number.isInteger(s.items) && s.items > 0).toBe(true);
    expect(s.itemMin).toBeLessThan(s.itemMax);
    expect(Number.isInteger(s.maxMissing) && s.maxMissing >= 0).toBe(true);
    expect(s.maxMissing).toBeLessThan(s.items);
    expect(s.scoreMin).toBeLessThan(s.scoreMax);
    if (s.scoring.kind === 'spadi') {
      expect(s.scoring.painItems).toBeGreaterThan(0);
      expect(s.scoring.painItems).toBeLessThan(s.items);
    }
    if (s.mcid) {
      expect(s.mcid.value).toBeGreaterThan(0);
      expect(s.mcid.value).toBeLessThan(s.scoreMax - s.scoreMin);
    }
    if (s.bands) {
      expect(s.bands.length).toBeGreaterThan(1);
      s.bands.forEach((b, i) => {
        if (i > 0) expect(b.upTo, `band ${i}`).toBeGreaterThan(s.bands![i - 1].upTo);
        expect(b.upTo).toBeGreaterThan(s.scoreMin);
        expect(b.upTo).toBeLessThanOrEqual(s.scoreMax);
      });
      expect(s.bands.at(-1)!.upTo).toBe(s.scoreMax);
    }
  });
});
