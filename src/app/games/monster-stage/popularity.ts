/**
 * Fase 2 (Debut), package 3: who the fans came for. From the night of the debut on, each fan of the group either has a
 * favourite or likes all seven the same. The favourites of the seven plus `shared` are always the fans of the group.
 * Pure rules, no text.
 *
 * The rules of the game add to (or take from) `fans` in many places. Nobody has to remember the favourites: whoever
 * changes `fans` calls reconcile(), and gainFor() when they came because of one of them.
 */

import { PARTS, debutWork, theSeven, voiceSeconds, type DebutWork } from "./debut.ts";
import type { GameState } from "./engine.ts";
import { mvOf } from "./mv.ts";
import { roadDice, videoOf } from "./road.ts";
import { coveredVoices, partStrength } from "./stage/seven.ts";

export type Popularity = {
  /** Fans whose favourite she is, by trainee id. */
  of: Record<string, number>;
  /** Fans of the group when they were last counted. */
  total: number;
  /** How it was when one of them last wrote about her fans (tellFavourite in phone.ts). */
  told?: { day: number; of: Record<string, number> };
};
/** Fans that like all seven the same: at least this part of the group. */
export const SHARED = 0.3;
/** On the night of the debut, and from every new fan that didn't come for somebody. */
const FIRST_SHARED = 0.38, NEW_SHARED = 0.4;

export const popularityOf = (s: GameState): Popularity | null => debutWork(s).popularity ?? null;
/** Fans whose favourite she is (0 before the debut). */
export const fansOf = (s: GameState, traineeId: string) => popularityOf(s)?.of[traineeId] ?? 0;
/** Fans that like all seven the same. */
export const sharedFans = (s: GameState) => Math.max(0, s.fans - theSeven(s).reduce((n, t) => n + fansOf(s, t.id), 0));

const sum = (of: Record<string, number>) => Object.values(of).reduce((a, b) => a + b, 0);
/** Whole people, and never more than what leaves the shared part in the group. */
function write(s: GameState, of: Record<string, number>, total: number) {
  const top = Math.floor(total * (1 - SHARED)), all = sum(of), fit = all > top ? top / all : 1;
  s.debutRoom!.popularity = { ...popularityOf(s), of: Object.fromEntries(Object.entries(of).map(([id, n]) => [id, Math.max(0, Math.floor(n * fit))])), total };
}
/** `fans` spread over the seven by `weight`. */
const spread = (of: Record<string, number>, fans: number, weight: Record<string, number>) => { const all = sum(weight) || 1; return Object.fromEntries(Object.entries(of).map(([id, n]) => [id, n + (fans * (weight[id] ?? 0)) / all])); };
function count(s: GameState, fans: number, weight?: Record<string, number>) {
  const now = popularityOf(s)!, more = fans - now.total;
  if (more < 0) write(s, Object.fromEntries(Object.entries(now.of).map(([id, n]) => [id, now.total ? (n * fans) / now.total : 0])), fans);
  // Whoever already has fans is seen more, and nobody is left out: half by the favourites, half the same for all.
  else if (more > 0) { const all = sum(now.of) || 1, each = 1 / Math.max(1, Object.keys(now.of).length); write(s, spread(now.of, more * (1 - NEW_SHARED), weight ?? Object.fromEntries(Object.entries(now.of).map(([id, n]) => [id, n / all + each]))), fans); }
}
/** The fans of the group changed (in place): the new ones choose somebody, or nobody; whoever left leaves everybody the same. */
export function reconcile(s: GameState) { if (popularityOf(s)) count(s, s.fans); }
/** New fans of the group, already in `s.fans`, that came because of `who` (in place). Returns how many chose her. */
export function gainFor(s: GameState, who: string, fans: number): number {
  const now = popularityOf(s);
  if (!now) return 0;
  if (!(who in now.of) || !(fans > 0)) { reconcile(s); return 0; }
  count(s, Math.max(0, s.fans - fans));
  const { of } = popularityOf(s)!, hers = Math.max(0, Math.min(fans, Math.floor(s.fans * (1 - SHARED)) - sum(of)));
  write(s, { ...of, [who]: of[who] + hers }, s.fans);
  return hers;
}

/* ---------- The night of the debut ---------- */

/** What each choice is worth, next to a second of voice (1). */
const LOOK = { base: 4, killing: 8, alone: 7, scene: 2, front: 1.5, video: { match: 6, other: 4.5, weak: 4 }, charm: 4 } as const;
/** How much each one is seen in what comes out tonight: her voice, her scenes, and the introduction video from before. */
export function seenMost(s: GameState): Record<string, number> {
  const { single } = debutWork(s), scenes = mvOf(s)?.scenes ?? [], seconds = single ? voiceSeconds(single.voices) : {}, roll = roadDice(s, "popularity");
  return Object.fromEntries(theSeven(s).map((t) => {
    const mine = scenes.filter((x) => x.cast.includes(t.id)), intro = videoOf(s, t.id);
    const value = LOOK.base + (seconds[t.id] ?? 0) + (single?.voices.parts.killing === t.id ? LOOK.killing : 0)
      // All seven in a scene is nobody's scene.
      + mine.reduce((n, x) => n + (x.cast.length === 1 ? LOOK.alone : x.cast.length < 7 ? LOOK.scene : 0) + (x.cast[0] === t.id ? LOOK.front : 0), 0)
      + (intro?.out ? LOOK.video[intro.fit] * (0.5 + intro.quality / 2) : 0) + (LOOK.charm * (t.attrs.visual + t.attrs.charisma)) / 200;
    return [t.id, value * (0.95 + roll() * 0.1)];
  }));
}
/** Midnight: people choose for the first time (in place). */
export function startPopularity(s: GameState) {
  const of = Object.fromEntries(theSeven(s).map((t) => [t.id, 0]));
  write(s, spread(of, s.fans * (1 - FIRST_SHARED), seenMost(s)), s.fans);
  s.debutRoom!.popularity!.told = { day: s.day, of: { ...popularityOf(s)!.of } };
}
/** After the first stage (in place): the new fans, already in `s.fans`, look at whoever does her part best, and at the killing part. */
export function gainOnStage(s: GameState, fans: number) {
  const { single } = debutWork(s);
  if (!popularityOf(s) || !single) return;
  count(s, Math.max(0, s.fans - fans));
  const { parts } = coveredVoices(s, single.voices), weight: Record<string, number> = {};
  for (const p of PARTS) { const t = theSeven(s).find((x) => x.id === parts[p]); if (t) weight[t.id] = (weight[t.id] ?? 0) + Math.max(5, partStrength(t, p, single.style) - 50) * (p === "killing" ? 1.6 : 1); }
  count(s, s.fans, weight);
  s.debutRoom!.popularity!.told = { day: s.day, of: { ...popularityOf(s)!.of } };
}

/* ---------- Life after it ---------- */

/** Who grew most since the last time one of them wrote about it: at least this much, and not every week. */
export const FAVOURITE = { every: 12, more: 0.06, least: 150 } as const;
/** Her id, once, when there is something to tell (in place). */
export function newFavourite(s: GameState): string | null {
  const now = popularityOf(s);
  if (!now) return null;
  const told = now.told ??= { day: s.day, of: { ...now.of } };
  if (s.day - told.day < FAVOURITE.every) return null;
  const grew = (id: string) => now.of[id] - (told.of[id] ?? 0), top = Object.keys(now.of).reduce<string | null>((a, b) => (a === null || grew(b) > grew(a) ? b : a), null);
  if (!top || grew(top) < Math.max(FAVOURITE.least, (told.of[top] ?? 0) * FAVOURITE.more)) return null;
  now.told = { day: s.day, of: { ...now.of } };
  return top;
}

/** A save that can't be read, or doesn't add up, is counted again from the fans of the group. */
export function readPopularity(value: unknown, seven: string[], fans: number): DebutWork["popularity"] {
  const raw = (value as Popularity | undefined)?.of, good = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
  const list = seven.map((id) => (raw && typeof raw === "object" && good(raw[id]) ? Math.floor(raw[id]) : 0)), all = list.reduce((a, b) => a + b, 0), top = Math.floor(fans * (1 - SHARED));
  const fit = all > top ? top / all : 1, empty = all === 0 ? Math.floor((fans * (1 - FIRST_SHARED)) / Math.max(1, seven.length)) : 0;
  const of = Object.fromEntries(seven.map((id, i) => [id, empty || Math.floor(list[i] * fit)])), told = (value as Popularity | undefined)?.told;
  return { of, total: fans, ...(told && good(told.day) && told.of && typeof told.of === "object" ? { told: { day: told.day, of: Object.fromEntries(seven.map((id) => [id, good(told.of[id]) ? told.of[id] : of[id]])) } } : {}) };
}
