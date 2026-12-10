// The case-study player's logic: moving through a case, answering, grading, the summary and the store.
import { describe, expect, it } from 'vitest';
import { CASE_STUDIES } from '../src/clinic/data/cases';
import {
  STORE_VERSION,
  back,
  canContinue,
  check,
  choose,
  goTo,
  gradeMulti,
  isEnd,
  newState,
  next,
  outline,
  parse,
  serialize,
  stepGrade,
  storageKey,
  summarize,
  type CaseShape,
  type PlayerState,
} from '../src/clinic/case-player';

/** A small case: read, choose, multi, read. */
const CASE: CaseShape = {
  id: 'tiny',
  steps: [
    { kind: 'read', id: 'story' },
    { kind: 'choose', id: 'pick', options: [{ id: 'a', grade: 'best' }, { id: 'b', grade: 'ok' }, { id: 'c', grade: 'poor' }] },
    {
      kind: 'multi',
      id: 'many',
      options: [{ id: 'x', grade: 'best' }, { id: 'y', grade: 'best' }, { id: 'z', grade: 'ok' }, { id: 'w', grade: 'poor' }],
    },
    { kind: 'read', id: 'end' },
  ],
};

/** Walk the small case to its summary with the given answers. */
function play(pick: string, picks: string[]): PlayerState {
  let s = newState();
  s = next(CASE, s);
  s = choose(CASE, s, pick);
  s = next(CASE, s);
  s = check(CASE, s, picks);
  s = next(CASE, s);
  return next(CASE, s);
}

describe('moving through a case', () => {
  it('starts at the first step with nothing answered', () => {
    expect(newState()).toEqual({ at: 0, reached: 0, answers: {} });
    expect(summarize(CASE, null).status).toBe('new');
  });

  it('continues past a read step, but not past an unanswered decision', () => {
    let s = next(CASE, newState());
    expect(s.at).toBe(1);
    expect(s.reached).toBe(1);
    expect(canContinue(CASE, s)).toBe(false);
    expect(next(CASE, s)).toBe(s);
    s = choose(CASE, s, 'b');
    expect(canContinue(CASE, s)).toBe(true);
    expect(next(CASE, s).at).toBe(2);
  });

  it('keeps the first answer to a choose step and refuses unknown options', () => {
    let s = next(CASE, newState());
    expect(choose(CASE, s, 'nope')).toBe(s);
    s = choose(CASE, s, 'c');
    expect(s.answers.pick).toBe('c');
    expect(choose(CASE, s, 'a').answers.pick).toBe('c');
  });

  it('only answers the step on screen, and only with the right kind of answer', () => {
    const s = newState();
    expect(choose(CASE, s, 'a')).toBe(s); // a read step is on screen
    expect(check(CASE, s, ['x'])).toBe(s);
    const atChoose = next(CASE, s);
    expect(check(CASE, atChoose, ['a'])).toBe(atChoose);
  });

  it('checks a multi step only with at least one known option, dropping unknown ids', () => {
    let s = next(CASE, choose(CASE, next(CASE, newState()), 'a'));
    expect(s.at).toBe(2);
    expect(check(CASE, s, [])).toBe(s);
    expect(check(CASE, s, ['ghost'])).toBe(s);
    s = check(CASE, s, ['y', 'ghost', 'x']);
    expect(s.answers.many).toEqual(['x', 'y']);
    expect(check(CASE, s, ['w']).answers.many).toEqual(['x', 'y']);
  });

  it('goes back, and jumps only to steps already reached', () => {
    const done = play('a', ['x', 'y']);
    expect(isEnd(CASE, done)).toBe(true);
    expect(done.reached).toBe(4);
    const two = goTo(CASE, done, 2);
    expect(two.at).toBe(2);
    expect(two.reached).toBe(4);
    expect(goTo(CASE, two, 4).at).toBe(4);
    expect(back(two).at).toBe(1);
    expect(back(newState()).at).toBe(0);

    const early = next(CASE, newState());
    expect(goTo(CASE, early, 3)).toBe(early);
    expect(goTo(CASE, early, -1)).toBe(early);
    expect(goTo(CASE, early, 0.5)).toBe(early);
    expect(goTo(CASE, early, 0).at).toBe(0);
  });

  it('continues from a step opened again without losing how far the reader got', () => {
    const done = play('a', ['x', 'y']);
    const again = next(CASE, goTo(CASE, done, 1));
    expect(again.at).toBe(2);
    expect(again.reached).toBe(4);
  });
});

describe('grading', () => {
  const multi = CASE.steps[2] as Extract<CaseShape['steps'][number], { kind: 'multi' }>;

  it('a multi step with every best option and no poor one is best; picking an ok option costs nothing', () => {
    expect(gradeMulti(multi, ['x', 'y']).grade).toBe('best');
    expect(gradeMulti(multi, ['x', 'y', 'z']).grade).toBe('best');
  });

  it('one slip (a best option missed or a poor one picked) is ok, more is poor', () => {
    expect(gradeMulti(multi, ['x']).grade).toBe('ok');
    expect(gradeMulti(multi, ['x', 'y', 'w']).grade).toBe('ok');
    expect(gradeMulti(multi, ['x', 'w']).grade).toBe('poor');
    expect(gradeMulti(multi, ['z']).grade).toBe('poor');
  });

  it('marks every option: picked, and best ones missed', () => {
    const r = gradeMulti(multi, ['x', 'w']);
    expect(r.found).toBe(1);
    expect(r.bestTotal).toBe(2);
    expect(r.poorPicked).toBe(1);
    expect(r.marks).toEqual([
      { id: 'x', grade: 'best', picked: true, missed: false },
      { id: 'y', grade: 'best', picked: false, missed: true },
      { id: 'z', grade: 'ok', picked: false, missed: false },
      { id: 'w', grade: 'poor', picked: true, missed: false },
    ]);
  });

  it('gives a grade per step: none for read steps or open decisions', () => {
    const s = play('b', ['x', 'y']);
    expect(stepGrade(CASE.steps[0], s)).toBeNull();
    expect(stepGrade(CASE.steps[1], s)).toBe('ok');
    expect(stepGrade(CASE.steps[2], s)).toBe('best');
    expect(stepGrade(CASE.steps[1], newState())).toBeNull();
  });

  it('counts the summary', () => {
    expect(summarize(CASE, play('a', ['x', 'y']))).toEqual({ status: 'done', step: 5, total: 4, decisions: 2, answered: 2, best: 2, ok: 0, poor: 0 });
    expect(summarize(CASE, play('c', ['z']))).toMatchObject({ status: 'done', best: 0, ok: 0, poor: 2 });
    const half = choose(CASE, next(CASE, newState()), 'b');
    expect(summarize(CASE, half)).toMatchObject({ status: 'going', step: 2, answered: 1, ok: 1 });
  });
});

describe('the store', () => {
  it('has one key per case', () => {
    expect(storageKey('lateral-ankle-sprain')).toBe('case:lateral-ankle-sprain');
  });

  it('reads back what it wrote, with its version', () => {
    const s = goTo(CASE, play('b', ['x', 'z']), 1);
    const raw = serialize(s);
    expect(JSON.parse(raw).v).toBe(STORE_VERSION);
    expect(parse(CASE, raw)).toEqual(s);
  });

  it('ignores what is missing, broken, of another version or not a state', () => {
    for (const raw of [null, undefined, '', '{', 'null', '42', '"text"', '[]', '{}', '{"v":1}', '{"v":1,"at":"2","reached":2}', '{"v":1,"at":1.5,"reached":2}']) {
      expect(parse(CASE, raw), String(raw)).toBeNull();
    }
    const old = JSON.stringify({ v: STORE_VERSION + 1, at: 1, reached: 1, answers: {} });
    expect(parse(CASE, old)).toBeNull();
    expect(parse(CASE, JSON.stringify({ v: 0, at: 1, reached: 1, answers: {} }))).toBeNull();
  });

  it('keeps only answers that still fit the case', () => {
    const raw = JSON.stringify({
      v: STORE_VERSION,
      at: 3,
      reached: 4,
      answers: { pick: 'gone', many: ['x', 'ghost', 7], story: 'a', removed: 'a' },
    });
    const s = parse(CASE, raw)!;
    expect(s.answers).toEqual({ many: ['x'] });
    // "pick" lost its answer, so the reader is put back at that decision.
    expect(s.reached).toBe(1);
    expect(s.at).toBe(1);
  });

  it('is not fooled by a key named __proto__', () => {
    const raw = `{"v":${STORE_VERSION},"at":0,"reached":0,"answers":{"__proto__":{"pick":"a"}}}`;
    expect(parse(CASE, raw)).toEqual(newState());
  });

  it('accepts the wrong kind of answer for no step', () => {
    const raw = JSON.stringify({ v: STORE_VERSION, at: 0, reached: 0, answers: { pick: ['a'], many: 'x' } });
    expect(parse(CASE, raw)!.answers).toEqual({});
    const noAnswers = JSON.stringify({ v: STORE_VERSION, at: 0, reached: 0, answers: [] });
    expect(parse(CASE, noAnswers)).toEqual(newState());
  });

  it('clamps positions into the case', () => {
    const big = JSON.stringify({ v: STORE_VERSION, at: 99, reached: 99, answers: { pick: 'a', many: ['x', 'y'] } });
    expect(parse(CASE, big)).toMatchObject({ at: 4, reached: 4 });
    const negative = JSON.stringify({ v: STORE_VERSION, at: -3, reached: -1, answers: {} });
    expect(parse(CASE, negative)).toMatchObject({ at: 0, reached: 0 });
    const ahead = JSON.stringify({ v: STORE_VERSION, at: 3, reached: 1, answers: { pick: 'a' } });
    expect(parse(CASE, ahead)).toMatchObject({ at: 1, reached: 1 });
  });
});

describe('the real cases', () => {
  it.each(CASE_STUDIES.map((c) => [c.id, c] as const))('%s can be played from start to summary', (_id, c) => {
    const shape = outline(c);
    expect(shape.steps.map((s) => s.id)).toEqual(c.steps.map((s) => s.id));
    let s = newState();
    for (const step of shape.steps) {
      if (step.kind === 'choose') s = choose(shape, s, step.options.find((o) => o.grade === 'best')!.id);
      if (step.kind === 'multi') s = check(shape, s, step.options.filter((o) => o.grade === 'best').map((o) => o.id));
      s = next(shape, s);
    }
    expect(isEnd(shape, s)).toBe(true);
    const sum = summarize(shape, s);
    expect(sum.status).toBe('done');
    expect(sum.best).toBe(sum.decisions);
    expect(parse(shape, serialize(s))).toEqual(s);
  });

  it('a full case fits the outline type as it is', () => {
    const c = CASE_STUDIES[0];
    let s = next(c, newState());
    expect(c.steps[s.at].kind).toBe('multi');
    expect(next(c, s)).toBe(s);
    s = check(c, s, [(c.steps[1] as Extract<(typeof c.steps)[number], { kind: 'multi' }>).options[0].id]);
    s = next(c, next(c, s));
    expect(s.at).toBe(3);
  });
});
