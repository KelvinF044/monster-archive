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

import { getNextRollover, getPreviousDay } from "../../daily-archive/clock.ts";
import { FACE_COUNT, TRAITS, type Origin, type Trait } from "../engine.ts";
import { TRAINEE_NAMES } from "../names.ts";

export const DAILY_SPOTS = ["vocal", "dance", "rap"] as const;
export type DailySpot = (typeof DAILY_SPOTS)[number];
export const DAILY_TRIES = 5;
export const DAILY_CANDIDATES = 6;
/** Audition number 1. */
export const DAILY_START = "2026-12-23";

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
  /** The three lines of the how-to were read on this device. */
  how?: boolean;
};

export function judge(answer: Guess, guess: Guess): [Mark, Mark, Mark] {
  return guess.map((who, spot) => (answer[spot] === who ? "right" : answer.includes(who) ? "near" : "out")) as [Mark, Mark, Mark];
}

/* ------------------------------------------------------------------ */
/* The audition of a day                                               */
/* ------------------------------------------------------------------ */

type Roll = () => number;
/** Small generator with a name instead of a number: the same words always bring the same day. */
function dice(name: string): Roll {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i += 1) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  return () => {
    let t = (h += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const one = <T,>(roll: Roll, list: readonly T[]): T => list[Math.floor(roll() * list.length)];
function shuffled<T>(roll: Roll, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const mod = (n: number, by: number) => ((n % by) + by) % by;

/** Audition number: 1 on DAILY_START. */
export const dailyNumber = (day: string) => Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${DAILY_START}T00:00:00Z`)) / 86_400_000) + 1;

/** Every way to fill the three places with six people: 120. */
export const TRIOS: Guess[] = range(DAILY_CANDIDATES).flatMap((a) => range(DAILY_CANDIDATES).flatMap((b) => range(DAILY_CANDIDATES).filter((c) => a !== b && b !== c && a !== c).map((c): Guess => [a, b, c])));

/** Is this clue true if `trio` were the answer? */
export function holds(clue: DailyClue, trio: Guess, people: Pick<DailyCandidate, "age" | "origin" | "trait">[]): boolean {
  const at = (spot: DailySpot) => people[trio[DAILY_SPOTS.indexOf(spot)]];
  switch (clue.kind) {
    case "older": return at(clue.spot).age > at(clue.than).age;
    case "origin": return at(clue.spot).origin === clue.origin;
    case "notOrigin": return at(clue.spot).origin !== clue.origin;
    case "trait": return at(clue.spot).trait === clue.trait;
    case "in": return trio.includes(clue.who);
    case "out": return !trio.includes(clue.who);
    case "notSpot": return trio[DAILY_SPOTS.indexOf(clue.spot)] !== clue.who;
    case "sameOrigin": return 4 - new Set(trio.map((who) => people[who].origin)).size === clue.count;
  }
}

const sameMarks = (a: Mark[], b: Mark[]) => a.every((m, i) => m === b[i]);
/** The trios that still fit the clues on the table and the marks of every try. */
export function possible(puzzle: Pick<DailyPuzzle, "answer" | "candidates">, clues: DailyClue[], guesses: Guess[]): Guess[] {
  const seen = guesses.map((g) => [g, judge(puzzle.answer, g)] as const);
  return TRIOS.filter((trio) => clues.every((c) => holds(c, trio, puzzle.candidates)) && seen.every(([g, marks]) => sameMarks(judge(trio, g), marks)));
}

/**
 * Something that comes from a shuffled deck, `per` cards a day. Each round of the deck is a new shuffle, and a
 * card in the first hand of a round that was also in the last hand of the round before is swapped for another:
 * no card comes two days in a row, and no day needs to know the days before it.
 */
function hand(name: string, cards: number, per: number, index: number): number[] {
  const days = Math.floor(cards / per), round = Math.floor(index / days), at = mod(index, days);
  const deck = (r: number) => shuffled(dice(`${name}:${r}`), range(cards));
  const now = deck(round), last = deck(round - 1).slice((days - 1) * per, days * per);
  // Only the last hand must stay as it was dealt: the next round looks at it.
  const spare = [...range(cards).slice(per, (days - 1) * per), ...range(cards).slice(days * per)].filter((i) => !last.includes(now[i]));
  for (let i = 0; i < per; i += 1) if (last.includes(now[i])) { const j = spare.shift()!; [now[i], now[j]] = [now[j], now[i]]; }
  return now.slice(at * per, (at + 1) * per);
}

/** Five kinds of clue a day out of eight: 56 mixes, and all of them come before one repeats. */
const KINDS: DailyClue["kind"][] = ["older", "origin", "notOrigin", "trait", "in", "out", "notSpot", "sameOrigin"];
const MIXES = range(2 ** KINDS.length).map((bits) => KINDS.filter((_, i) => bits & (1 << i))).filter((m) => m.length === DAILY_TRIES);

/** How many trios may be left after each clue: a slow start, and only the last clue closes the case. */
const LEFT: [number, number][] = [[60, 112], [36, 76], [16, 40], [5, 16], [1, 1]];

/** How many come from the same place, and how many share a personality: enough repeats for a clue to leave a doubt. */
const ORIGIN_GROUPS = [[3, 2, 1], [2, 2, 1, 1], [2, 2, 2], [3, 1, 1, 1], [3, 3]];
const TRAIT_GROUPS = [[2, 2, 1, 1], [2, 2, 2], [3, 2, 1], [2, 1, 1, 1, 1]];
const dealt = <T,>(roll: Roll, groups: number[][], values: T[]) => { const sizes = one(roll, groups); return shuffled(roll, sizes.flatMap((n, i) => Array<T>(n).fill(values[i]))); };

function candidatesOf(roll: Roll, faces: number[]): DailyCandidate[] {
  const all = Object.keys(TRAINEE_NAMES) as Origin[];
  // Seoul is home: most days somebody from there is in the line.
  const origins = dealt(roll, ORIGIN_GROUPS, roll() < 0.7 ? ["kr" as Origin, ...shuffled(roll, all.filter((o) => o !== "kr"))] : shuffled(roll, all));
  const traits = dealt(roll, TRAIT_GROUPS, shuffled(roll, TRAITS)), ages = shuffled(roll, [15, 16, 17, 18, 19, 20, 21, 22]).slice(0, 5);
  const words = new Set<string>();
  const fresh = (list: string[]) => { const w = one(roll, list.filter((x) => !words.has(x))); words.add(w); return w; };
  return faces.map((face, i) => {
    const pool = TRAINEE_NAMES[origins[i]], family = fresh(pool.family), given = fresh(pool.given);
    // Five ages for six people: two of them may be the same age.
    return { name: pool.familyFirst ? `${family} ${given}` : `${given} ${family}`, face, age: i < 5 ? ages[i] : one(roll, ages), origin: origins[i], trait: traits[i] };
  });
}

/** Every true thing of one kind that can be said about the answer. */
function trueClues(kind: DailyClue["kind"], answer: Guess, people: DailyCandidate[]): DailyClue[] {
  const origins = [...new Set(people.map((p) => p.origin))], who = range(DAILY_CANDIDATES), spots = [...DAILY_SPOTS];
  const all: Record<DailyClue["kind"], DailyClue[]> = {
    older: spots.flatMap((spot) => spots.filter((than) => than !== spot).map((than) => ({ kind: "older", spot, than }))),
    origin: spots.flatMap((spot) => origins.map((origin) => ({ kind: "origin", spot, origin }))),
    notOrigin: spots.flatMap((spot) => origins.map((origin) => ({ kind: "notOrigin", spot, origin }))),
    trait: spots.flatMap((spot) => [...new Set(people.map((p) => p.trait))].map((trait) => ({ kind: "trait", spot, trait }))),
    in: who.map((w) => ({ kind: "in", who: w })), out: who.map((w) => ({ kind: "out", who: w })),
    notSpot: spots.flatMap((spot) => who.map((w) => ({ kind: "notSpot", who: w, spot }))),
    sameOrigin: ([1, 2, 3] as const).map((count) => ({ kind: "sameOrigin", count })),
  };
  return all[kind].filter((c) => holds(c, answer, people));
}

/** One clue of each kind, in the order that keeps the number of trios left inside LEFT. */
function findClues(roll: Roll, mix: DailyClue["kind"][], answer: Guess, people: DailyCandidate[]): DailyClue[] | null {
  const facts = new Map(mix.map((kind) => [kind, shuffled(roll, trueClues(kind, answer, people)).map((clue) => ({ clue, fits: TRIOS.map((t) => holds(clue, t, people)) }))]));
  let steps = 0;
  const next = (alive: number[], said: DailyClue[], kinds: DailyClue["kind"][]): DailyClue[] | null => {
    const [low, high] = LEFT[said.length] ?? [0, 0];
    if (!kinds.length) return said;
    for (const kind of shuffled(roll, kinds)) for (const { clue, fits } of facts.get(kind)!) {
      if ((steps += 1) > 1500) return null;
      const left = alive.filter((i) => fits[i]);
      if (left.length < low || left.length > high || left.length >= alive.length) continue;
      const found = next(left, [...said, clue], kinds.filter((k) => k !== kind));
      if (found) return found;
    }
    return null;
  };
  return next(range(TRIOS.length), [], mix);
}

/** The audition of `day` ("2026-12-22", São Paulo). Only the date decides: every phone builds the same one. */
export function dailyPuzzle(day: string): DailyPuzzle {
  const number = dailyNumber(day), index = number - 1, faces = hand("faces", FACE_COUNT, DAILY_CANDIDATES, index), [mix] = hand("mix", MIXES.length, 1, index);
  // Almost always the first or second line-up works; the mix is only given up if none does.
  for (let attempt = 0; ; attempt += 1) {
    const roll = dice(`${day}:${attempt}`), candidates = candidatesOf(roll, faces), answer = one(roll, TRIOS);
    const clues = findClues(roll, attempt < 200 ? MIXES[mix] : one(roll, MIXES), answer, candidates);
    if (clues) return { day, number, candidates, answer, clues };
  }
}

/* ------------------------------------------------------------------ */
/* What this device remembers                                          */
/* ------------------------------------------------------------------ */

export const NO_RECORD: DailyRecord = { day: "", guesses: [], done: null, streak: 0, best: 0, lastWin: null, played: 0, won: 0, spread: [0, 0, 0, 0, 0] };

const count = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? Math.min(v, 100_000) : 0);
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const isGuess = (g: unknown): g is Guess => Array.isArray(g) && g.length === 3 && new Set(g).size === 3 && g.every((w) => Number.isInteger(w) && w >= 0 && w < DAILY_CANDIDATES);

/** Reads what was saved. Anything broken becomes its empty value: the game of the day is never lost to an old number. */
export function readRecord(raw: string | null): DailyRecord {
  let r: Partial<Record<keyof DailyRecord, unknown>> = {};
  try { const parsed: unknown = JSON.parse(raw ?? "null"); if (typeof parsed === "object" && parsed && !Array.isArray(parsed)) r = parsed; } catch { /* broken text: starts clean */ }
  const spread = Array.isArray(r.spread) ? r.spread : [], played = count(r.played), won = Math.min(played, count(r.won)), streak = Math.min(won, count(r.streak));
  return {
    day: isDay(r.day) ? r.day : "",
    guesses: Array.isArray(r.guesses) && r.guesses.every(isGuess) ? r.guesses.slice(0, DAILY_TRIES) : [],
    done: r.done === "won" || r.done === "lost" ? r.done : null,
    streak, best: Math.max(streak, Math.min(won, count(r.best))), lastWin: isDay(r.lastWin) ? r.lastWin : null, played, won,
    spread: range(DAILY_TRIES).map((i) => count(spread[i])),
    ...(r.how === true ? { how: true } : {}),
  };
}

/** The record as it is on `day`: another day opens a clean board, the numbers stay. A streak lives until a day goes by without a win. */
export function onDay(record: DailyRecord, day: string): DailyRecord {
  const alive = record.lastWin === day || record.lastWin === getPreviousDay(day);
  const streak = alive ? record.streak : 0;
  return record.day === day ? { ...record, streak } : { ...record, day, guesses: [], done: null, streak };
}

/** One try. Returns the same record when it does not count: the day is over, or this trio was already tried. */
export function playTry(record: DailyRecord, puzzle: DailyPuzzle, guess: Guess): DailyRecord {
  const now = onDay(record, puzzle.day);
  if (now.done || !isGuess(guess) || now.guesses.some((g) => g.every((who, i) => who === guess[i]))) return record;
  const guesses = [...now.guesses, guess], win = guess.every((who, i) => who === puzzle.answer[i]);
  if (!win && guesses.length < DAILY_TRIES) return { ...now, guesses };
  if (!win) return { ...now, guesses, done: "lost", streak: 0, played: now.played + 1 };
  const streak = now.streak + 1;
  return {
    ...now, guesses, done: "won", streak, best: Math.max(now.best, streak), lastWin: puzzle.day, played: now.played + 1, won: now.won + 1,
    spread: now.spread.map((n, i) => (i === guesses.length - 1 ? n + 1 : n)),
  };
}

/** Clues on the table: one at the start and one more for each miss. */
export const cluesShown = (puzzle: DailyPuzzle, record: DailyRecord) => puzzle.clues.slice(0, Math.min(DAILY_TRIES, record.guesses.length + (record.done ? 0 : 1)));

/** What the tries already prove about one candidate, for the mark on her card. */
export function knownAbout(puzzle: DailyPuzzle, guesses: Guess[], who: number): { mark: Mark; spot?: DailySpot } | null {
  let known: { mark: Mark; spot?: DailySpot } | null = null;
  for (const guess of guesses) {
    const spot = guess.indexOf(who);
    if (spot < 0) continue;
    const mark = judge(puzzle.answer, guess)[spot];
    if (mark === "right") return { mark, spot: DAILY_SPOTS[spot] };
    known = { mark };
  }
  return known;
}

/* ------------------------------------------------------------------ */
/* Sharing and the clock                                               */
/* ------------------------------------------------------------------ */

const SQUARE: Record<Mark, string> = { right: "🟩", near: "🟨", out: "⬛" };
/** One line per try, no names: it can be sent to somebody who did not play yet. */
export const shareGrid = (guesses: Guess[], answer: Guess) => guesses.map((g) => judge(answer, g).map((m) => SQUARE[m]).join("")).join("\n");

/** "07:12:45" until the next audition. */
export function timeLeft(day: string, now: number) {
  const seconds = Math.max(0, Math.ceil((getNextRollover(day, now) - now) / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

/** Friends call her by the given name; Korean and Chinese names come family first. */
export function givenOf({ name, origin }: Pick<DailyCandidate, "name" | "origin">) {
  const [first, ...rest] = name.split(" ");
  return rest.length && TRAINEE_NAMES[origin].familyFirst ? rest.join(" ") : first;
}
