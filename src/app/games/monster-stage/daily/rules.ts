/**
 * "Audição do dia" (package P3): the same audition for everybody on the same day.
 *
 * Han Seol needs three people today: one to sing, one to dance, one to rap. Six candidates came. The
 * player puts one in each place, up to five times. After a try each place answers:
 *   right = she is the one, in this place | near = she is in the trio, in another place | out = not today
 * One clue is there from the start and each miss brings one more, so the last try is never a guess.
 *
 * Pure rules, no save of the game, no ranking. The day is the one of the site (São Paulo), like the
 * Daily Archive. Everything comes from the date: no server and nothing to fetch.
 */

import type { Origin, Trait } from "../engine";

export const DAILY_SPOTS = ["vocal", "dance", "rap"] as const;
export type DailySpot = (typeof DAILY_SPOTS)[number];
export const DAILY_TRIES = 5;
export const DAILY_CANDIDATES = 6;
/** Audition number 1. */
export const DAILY_START = "2026-12-22";

export type DailyCandidate = { name: string; face: number; age: number; origin: Origin; trait: Trait };

/** Every clue is true about today's trio. `who` is an index in `candidates`. */
export type DailyClue =
  | { kind: "older"; spot: DailySpot; than: DailySpot }
  | { kind: "origin"; spot: DailySpot; origin: Origin }
  | { kind: "notOrigin"; spot: DailySpot; origin: Origin }
  | { kind: "trait"; spot: DailySpot; trait: Trait }
  | { kind: "in"; who: number }
  | { kind: "out"; who: number }
  | { kind: "notSpot"; who: number; spot: DailySpot }
  | { kind: "sameOrigin"; count: 1 | 2 | 3 };

export type DailyPuzzle = {
  day: string;
  number: number;
  candidates: DailyCandidate[];
  /** Index of the right candidate for vocal, dance and rap. */
  answer: [number, number, number];
  /** One for the start and one for each miss before the last try: DAILY_TRIES entries at most. */
  clues: DailyClue[];
};

export type Guess = [number, number, number];
export type Mark = "right" | "near" | "out";

/** What this device remembers. Its own key in localStorage: works without a game in progress. */
export const DAILY_KEY = "monster-stage:daily";
export type DailyRecord = {
  day: string;
  guesses: Guess[];
  done: null | "won" | "lost";
  /** Days in a row with a win, and the best run. */
  streak: number;
  best: number;
  lastWin: string | null;
  played: number;
  won: number;
  /** Wins by number of tries: index 0 = first try. */
  spread: number[];
};

export function judge(answer: Guess, guess: Guess): [Mark, Mark, Mark] {
  return guess.map((who, spot) => (answer[spot] === who ? "right" : answer.includes(who) ? "near" : "out")) as [Mark, Mark, Mark];
}
