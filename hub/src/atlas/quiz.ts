/**
 * "Find it": the atlas names a structure and the reader clicks it on the body.
 * This file holds the part that can be tested without a browser: which structures
 * are fair to ask for, and in what order they come.
 */
import type { LayerName, Structure } from './structures';

/** A structure must show at least this many pixels in the small survey picture to be asked for. */
export const MIN_PIXELS = 26;
/** ...and be at least this long, metres, so that a finger can hit it. */
export const MIN_SIZE = 0.05;

/**
 * Structures that can be found by clicking: in a shown layer, not hidden, big enough,
 * and visible from outside (`seen` is the renderer's census: pixels per mesh).
 */
export function candidates(
  structures: readonly Structure[],
  shown: ReadonlySet<LayerName>,
  hidden: ReadonlySet<Structure>,
  seen: ArrayLike<number>,
): Structure[] {
  return structures.filter((s) => {
    if (!shown.has(s.layer) || hidden.has(s) || s.size < MIN_SIZE) return false;
    let pixels = 0;
    for (const i of s.parts) pixels += seen[i] ?? 0;
    return pixels >= MIN_PIXELS;
  });
}

/** The most pixels each mesh shows in any of several survey pictures. */
export function mostSeen(pictures: readonly ArrayLike<number>[]): Uint32Array {
  const most = new Uint32Array(pictures[0]?.length ?? 0);
  for (const p of pictures) for (let i = 0; i < most.length; i++) if (p[i] > most[i]) most[i] = p[i];
  return most;
}

/** A fresh order of questions (Fisher-Yates). `random` can be replaced in tests. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type Score = { asked: number; right: number };

export class Quiz {
  private queue: Structure[] = [];
  private pool: Structure[] = [];
  current: Structure | null = null;
  answered = false;
  score: Score = { asked: 0, right: 0 };

  constructor(private random: () => number = Math.random) {}

  /** Give the test the structures it may ask for; the question in hand is kept if it is still fair. */
  setPool(pool: readonly Structure[]) {
    this.pool = [...pool];
    const allowed = new Set(pool);
    this.queue = this.queue.filter((s) => allowed.has(s));
  }

  /** Move to the next question; null when there is nothing to ask. */
  next(): Structure | null {
    if (!this.queue.length) this.queue = shuffle(this.pool, this.random).filter((s) => s !== this.current || this.pool.length === 1);
    this.current = this.queue.shift() ?? null;
    this.answered = false;
    return this.current;
  }

  /** Record an answer (null = the reader asked to be shown). Returns whether it was right. */
  answer(picked: Structure | null): boolean {
    if (!this.current || this.answered) return false;
    this.answered = true;
    this.score.asked++;
    const right = picked === this.current;
    if (right) this.score.right++;
    return right;
  }
}
