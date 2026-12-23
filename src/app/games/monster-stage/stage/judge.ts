/**
 * Judgement and score of a performance. Pure: no clock and no drawing here.
 *
 * Training matters: a performer who is strong in the song's attributes has a bigger window, an
 * exhausted one a smaller window (between 75% and 125% of the normal size, on purpose subtle).
 */

import type { Judgement, StageLevel, StageMode, StagePerformance } from "./contract.ts";

/** Seconds to each side of the note. `good` also says when a note is lost. */
export type HitWindow = { perfect: number; good: number };

const KEYS: HitWindow = { perfect: 0.065, good: 0.145 };
/** Fingers on glass are less exact than keys, and the screen answers a little later. */
const TOUCH: HitWindow = { perfect: 0.08, good: 0.18 };

/** Same line as EXHAUST_ENERGY in engine.ts. */
const EXHAUSTED = 20;

export function windowScale(p: { strength: number; energy: number }) {
  const strength = Math.max(0, Math.min(100, p.strength));
  return Math.max(0.75, Math.min(1.25, 0.9 + strength * 0.0035 - (p.energy < EXHAUSTED ? 0.2 : 0)));
}

export function hitWindow(p: { strength: number; energy: number }, touch: boolean): HitWindow {
  const base = touch ? TOUCH : KEYS;
  const k = windowScale(p);
  return { perfect: base.perfect * k, good: base.good * k };
}

/** `delta` = when it was hit minus when it should be. Null: too far, the tap is not for this note. */
export function judge(delta: number, w: HitWindow): Exclude<Judgement, "miss"> | null {
  const d = Math.abs(delta);
  return d <= w.perfect ? "perfect" : d <= w.good ? "good" : null;
}

/** Letting go of a hold. Early is lost; near the end or later is fine (held to the end is perfect). */
export function judgeRelease(delta: number, w: HitWindow): Judgement {
  if (delta >= -w.perfect) return "perfect";
  return delta >= -w.good ? "good" : "miss";
}

export const POINTS: Record<Judgement, number> = { perfect: 1, good: 0.6, miss: 0 };
/** Fixed by rule for the automatic mode (docs/monster-stage/plano-fases-0-1.md, P1). */
export const AUTO_ACCURACY = 0.5;

export type Tally = { perfect: number; good: number; miss: number; combo: number; maxCombo: number };
export const newTally = (): Tally => ({ perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0 });

export function count(t: Tally, j: Judgement) {
  t[j] += 1;
  t.combo = j === "miss" ? 0 : t.combo + 1;
  t.maxCombo = Math.max(t.maxCombo, t.combo);
}

export const judged = (t: Tally) => t.perfect + t.good + t.miss;
const earned = (t: Tally) => t.perfect * POINTS.perfect + t.good * POINTS.good;

/** 0..1 of what was judged so far. */
export const accuracySoFar = (t: Tally) => (judged(t) ? earned(t) / judged(t) : 0);

/** The result of the whole song. A song finished in the automatic mode counts as automatic, whatever was played before. */
export function performanceOf(t: Tally, mode: StageMode, level: StageLevel): StagePerformance {
  if (mode === "auto" || !judged(t)) return { mode: "auto", level, accuracy: AUTO_ACCURACY, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
  return { mode: "play", level, accuracy: Math.round(accuracySoFar(t) * 1000) / 1000, maxCombo: t.maxCombo, perfect: t.perfect, good: t.good, miss: t.miss };
}

/** Song power -> final score: training is the base, the performance adds up to 22% (plan, P1). */
export const STAGE_BASE = 0.9;
export const STAGE_BONUS = 0.22;
export const stageFactor = (accuracy: number) => STAGE_BASE + STAGE_BONUS * Math.max(0, Math.min(1, accuracy));
