/**
 * The final evaluation of Fase 1, the lineup of seven and the positions (package P5).
 *
 * Night of 26 Nov 2023: with every goal of the Fase met, each trainee sings alone for the panel and then the
 * group sings its own song on the Stage. An average of B or better opens the lineup: seven names, seven
 * positions, one each. With a goal missing or a lower average, the debut moves to the last day of a later
 * month (scene finalPostponed): the Fase never locks.
 */

import { ATTRS, DEBUT_SIZE, RANKS, between, clone, dateOf, dayOf, traitsOf, type GameState, type Rank, type Trainee } from "./engine.ts";
import { faceOf } from "./face.ts";
import type { MemoryPerson } from "./memories.ts";
import { stageResult } from "./phase0.ts";
import { EVAL_GOAL, EVAL_LUCK, TEAM_GOAL_P1, bestType, expectedScore, gradeOf, type EvalType } from "./phase1.ts";
import type { PostponedReason } from "./content/phase1-scenes.ts";
import { lastDayOfMonth, openPlot, openScene, plotOf } from "./plot.ts";
import { VIDEO_GOAL, ownSong, songStep, videosOut } from "./road.ts";
import { evalBoost, stageBoost } from "./routine.ts";
import type { StagePerformance } from "./stage/contract.ts";

export const FINAL_DAY = dayOf("2023-11-26");
export const FINAL_MIN: Rank = "B";
/** The final average: the seven strongest solos and the song. */
export const FINAL_WEIGHT = { solo: 0.7, song: 0.3 } as const;

export type FinalEntry = MemoryPerson & { type: EvalType; score: number; grade: Rank; place: number; line: number };
export type FinalPlan = { types: Record<string, EvalType>; /** Who sang, in the order of the lanes. */ trio: string[]; performance: StagePerformance; killing?: string };
export type FinalRecord = {
  day: number;
  /** Everybody, first place first. */
  entries: FinalEntry[];
  /** Average of the seven strongest. */
  solo: number;
  song: { trio: string[]; score: number; grade: Rank; performance: StagePerformance; killing?: string };
  average: number;
  grade: Rank;
  passed: boolean;
};

/* ------------------------------------------------------------------ */
/* Goals of the Fase                                                   */
/* ------------------------------------------------------------------ */

export type FinalGoal = Exclude<PostponedReason, "grade">;
/** The four goals that open the final evaluation, in the order they are explained. */
export function finalGoals(s: GameState): { id: FinalGoal; done: boolean; current: number; target: number }[] {
  const evals = (s.evals ?? []).length, videos = videosOut(s), song = songStep(s) === "out" ? 1 : 0;
  return [
    { id: "team", done: s.trainees.length >= TEAM_GOAL_P1, current: Math.min(s.trainees.length, TEAM_GOAL_P1), target: TEAM_GOAL_P1 },
    { id: "evals", done: evals >= EVAL_GOAL, current: Math.min(evals, EVAL_GOAL), target: EVAL_GOAL },
    { id: "videos", done: videos >= VIDEO_GOAL, current: Math.min(videos, VIDEO_GOAL), target: VIDEO_GOAL },
    { id: "song", done: song === 1, current: song, target: 1 },
  ];
}
export const missingGoal = (s: GameState) => finalGoals(s).find((g) => !g.done)?.id ?? null;
export const debutOf = (s: GameState) => plotOf(s).debut ?? null;
export const lastFinal = (s: GameState) => plotOf(s).finals?.[0] ?? null;

/** The next night the panel can sit: 26 Nov 2023, then the last day of each month from December on. Today counts. */
export function nextFinalDay(s: GameState): number {
  if (s.day <= FINAL_DAY && !triedToday(s, FINAL_DAY)) return FINAL_DAY;
  let day = Math.max(s.day, dayOf("2023-12-01"));
  while (!lastDayOfMonth(day) || triedToday(s, day)) day += 1;
  return day;
}
/** Tried or postponed on that day already. */
const triedToday = (s: GameState, day: number) => Boolean(plotOf(s).finals?.some((f) => f.day === day) || plotOf(s).done.some((d) => d.id === "finalPostponed" && d.day === day));

/** Opens the night of the final evaluation, or the scene that postpones it. In place; true when it did. */
export function finalNight(s: GameState): boolean {
  if (debutOf(s) || !s.trainees.length || nextFinalDay(s) !== s.day) return false;
  const reason = missingGoal(s);
  if (reason) openScene(s, "finalPostponed", { reason });
  else openScene(s, s.day === FINAL_DAY ? "finalEvaluation" : "finalEvaluationLate");
  return true;
}

/* ------------------------------------------------------------------ */
/* The evaluation                                                      */
/* ------------------------------------------------------------------ */

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

export function runFinal(state: GameState, plan: FinalPlan, lines: number): GameState {
  const own = ownSong(state), trio = plan.trio.flatMap((id) => state.trainees.find((t) => t.id === id) ?? []);
  if (state.step !== "final-setup" || !own || !trio.length) return state;
  const next = clone(state);
  const song = stageResult(trio, own.style, plan.performance.accuracy, stageBoost(next, own.style));
  const entries: FinalEntry[] = next.trainees.map((t) => {
    const type = plan.types[t.id] ?? bestType(t), score = Math.round(clamp(expectedScore(t, type) * between(next, ...EVAL_LUCK) + evalBoost(next, type)));
    return { id: t.id, name: t.name, face: faceOf(t.look), type, score, grade: gradeOf(score), place: 0, line: Math.floor(between(next, 0, lines - 0.001)) };
  }).sort((a, b) => b.score - a.score).map((e, i) => ({ ...e, place: i + 1 }));
  const seven = entries.slice(0, DEBUT_SIZE), solo = Math.round(seven.reduce((sum, e) => sum + e.score, 0) / seven.length);
  const average = Math.round(solo * FINAL_WEIGHT.solo + song.score * FINAL_WEIGHT.song), grade = gradeOf(average);
  const record: FinalRecord = {
    day: next.day, entries, solo, average, grade, passed: RANKS.indexOf(grade) >= RANKS.indexOf(FINAL_MIN),
    song: { trio: trio.map((t) => t.id), score: song.score, grade: song.grade, performance: plan.performance, ...(plan.killing ? { killing: plan.killing } : {}) },
  };
  for (const t of next.trainees) t.energy = clamp(t.energy - 15);
  const plot = openPlot(next);
  plot.finals = [record, ...(plot.finals ?? [])];
  next.step = "final-result";
  return next;
}

/** The result was read: the lineup when they passed, one more month when they did not. */
export function afterFinal(state: GameState): GameState {
  const last = lastFinal(state);
  if (state.step !== "final-result" || !last) return state;
  if (last.passed) return { ...state, step: "final-lineup" };
  const next = clone(state);
  openScene(next, "finalPostponed", { reason: "grade" });
  return next;
}

/* ------------------------------------------------------------------ */
/* Seven names, seven positions                                        */
/* ------------------------------------------------------------------ */

export const POSITIONS = ["leader", "vocal", "dance", "rap", "visual", "center", "maknae"] as const;
export type Position = (typeof POSITIONS)[number];
export type Positions = Record<Position, string>;

export type DebutPlan = {
  /** Day it was decided and day of the debut (a Saturday, about two months later). */
  day: number;
  date: number;
  cast: (MemoryPerson & { position: Position })[];
  /** 0..100: how close the choice is to the best possible one. */
  fit: number;
  grade: Rank;
  /** Positions given against what the panel suggested. */
  against: Position[];
};

/** How well she fits a position, 0..100. `seven`: whoever debuts with her (the maknae is the youngest of them). */
export function positionScore(t: Trainee, position: Position, seven: Trainee[]): number {
  const a = t.attrs;
  if (position === "leader") return clamp(a.charisma * 0.5 + a.variety * 0.25 + (ATTRS.reduce((sum, k) => sum + a[k], 0) / ATTRS.length) * 0.25 + (traitsOf(t).includes("hardworking") ? 5 : 0) - (traitsOf(t).includes("shy") ? 5 : 0));
  if (position === "center") return clamp(a.charisma * 0.55 + a.visual * 0.45);
  if (position === "maknae") return clamp(100 - 18 * seven.filter((o) => o.age < t.age).length);
  return a[position];
}

/** The best way to give one position to each of the seven (all 5040 ways, by dynamic programming). */
export function suggestPositions(seven: Trainee[]): Positions {
  const full = 1 << POSITIONS.length, best = new Array<number>(full).fill(-1), from = new Array<number>(full).fill(-1);
  best[0] = 0;
  for (let set = 0; set < full; set += 1) {
    const who = [...set.toString(2)].filter((c) => c === "1").length;
    if (best[set] < 0 || who >= seven.length) continue;
    POSITIONS.forEach((p, i) => {
      const to = set | (1 << i), sum = best[set] + positionScore(seven[who], p, seven);
      if (!(set & (1 << i)) && sum > best[to]) { best[to] = sum; from[to] = i; }
    });
  }
  const out = {} as Positions;
  for (let set = full - 1, who = seven.length - 1; who >= 0 && from[set] >= 0; who -= 1) { out[POSITIONS[from[set]]] = seven[who].id; set &= ~(1 << from[set]); }
  return out;
}

const FIT_MIN: Record<Rank, number> = { D: 0, C: 70, B: 80, A: 88, S: 94, SS: 99 };
/** How good a set of positions is against the best one. */
export function formation(s: GameState, positions: Positions): Pick<DebutPlan, "fit" | "grade" | "against"> {
  const seven = POSITIONS.flatMap((p) => s.trainees.find((t) => t.id === positions[p]) ?? []), best = suggestPositions(seven);
  const total = (set: Positions) => POSITIONS.reduce((sum, p) => { const t = seven.find((x) => x.id === set[p]); return sum + (t ? positionScore(t, p, seven) : 0); }, 0);
  const fit = Math.round((total(positions) / Math.max(1, total(best))) * 100);
  return { fit, grade: [...RANKS].reverse().find((r) => fit >= FIT_MIN[r]) ?? "D", against: POSITIONS.filter((p) => positions[p] !== best[p]) };
}

/** The seven the panel would pick: the highest scores of the final evaluation who are still here. */
export const panelSeven = (s: GameState) => (lastFinal(s)?.entries ?? []).filter((e) => s.trainees.some((t) => t.id === e.id)).slice(0, DEBUT_SIZE).map((e) => e.id);

/** First Saturday at least 60 days ahead. */
export function debutDate(day: number) {
  let date = day + 60;
  while (dateOf(date).getUTCDay() !== 6) date += 1;
  return date;
}

export function confirmDebut(state: GameState, positions: Positions): GameState {
  const ids = POSITIONS.map((p) => positions[p]);
  if (state.step !== "final-lineup" || new Set(ids).size !== DEBUT_SIZE || !ids.every((id) => state.trainees.some((t) => t.id === id))) return state;
  const next = clone(state), plot = openPlot(next);
  next.lineup = ids;
  plot.debut = {
    day: next.day, date: debutDate(next.day), ...formation(next, positions),
    cast: POSITIONS.map((position) => { const t = next.trainees.find((x) => x.id === positions[position])!; return { id: t.id, name: t.name, face: faceOf(t.look), position }; }),
  };
  openScene(next, next.day === FINAL_DAY ? "finalPassed" : "finalPassedLate");
  return next;
}
/** Her position in the debut group, once decided. */
export const positionOf = (s: GameState, traineeId: string): Position | null => debutOf(s)?.cast.find((p) => p.id === traineeId)?.position ?? null;
