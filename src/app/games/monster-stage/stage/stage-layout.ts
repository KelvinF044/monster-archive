/**
 * Where things are on the stage screen, in CSS pixels. One place for the notes, the touch areas and
 * the labels, so a finger always lands where the eye sees the ring.
 */

import type { Lane } from "./contract.ts";

export type StageLayout = {
  width: number;
  height: number;
  /** Center of each hit ring. */
  x: [number, number, number];
  y: number;
  r: number;
  /** Where the three lanes meet, above the crowd. */
  vanish: { x: number; y: number };
};

export function stageLayout(width: number, height: number): StageLayout {
  const cx = width / 2;
  // Each ring in front of its performer (same spread as scene/plan.ts). On a phone that is also right under the thumbs.
  const step = width / height < 0.86 ? width * 0.32 : Math.min(width * 0.24, height * 0.36);
  const r = Math.max(26, Math.min(step * 0.34, height * 0.062, 54));
  // Low enough for the thumbs, with room for the names and the combo under the rings.
  const y = Math.round(Math.min(height * 0.8, height - r - 84));
  return { width, height, x: [cx - step, cx, cx + step], y, r, vanish: { x: cx, y: -height * 0.12 } };
}

/** How far away a note starts: 1 = on the ring, bigger = smaller and higher. */
const DEPTH = 2.4;

/** Straight lanes seen in perspective: constant speed on the floor, so the arrival is easy to read. */
export function notePosition(l: StageLayout, lane: Lane, progress: number) {
  const s = 1 / Math.max(0.35, 1 + DEPTH * (1 - progress));
  return { x: l.vanish.x + (l.x[lane] - l.vanish.x) * s, y: l.vanish.y + (l.y - l.vanish.y) * s, r: l.r * s };
}

/** The lane under a finger: the closest ring, however far up or down the screen it touches. */
export function laneAt(l: StageLayout, x: number): Lane {
  const a = (l.x[0] + l.x[1]) / 2;
  const b = (l.x[1] + l.x[2]) / 2;
  return x < a ? 0 : x < b ? 1 : 2;
}
