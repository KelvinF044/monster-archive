/**
 * The final evaluation of Fase 1, the lineup of seven and the positions (package P5).
 *
 * Night of 26 Nov 2023: with every goal of the Fase met, each trainee sings alone for the panel and then the
 * group sings its own song on the Stage. An average of B or better opens the lineup: seven names, seven
 * positions, one each. With a goal missing or a lower average, the debut moves to the last day of a later
 * month (scene finalPostponed): the Fase never locks.
 */

import { ATTRS, DEBUT_SIZE, RANKS, clone, dateOf, traitsOf, type GameState, type Rank, type Trainee } from "./engine.ts";
import { faceOf } from "./face.ts";
import { remember, type MemoryPerson } from "./memories.ts";
import { tellFinal } from "./phone.ts";
import { stageResult } from "./phase0.ts";
import { EVAL_GOAL, EVAL_LUCK, EVAL_TRIO, TEAM_GOAL_P1, expectedScore, gradeOf, type EvalType } from "./phase1.ts";
import type { PostponedReason } from "./content/phase1-scenes.ts";
import { FINAL_DAY, nextFinalDay, openPlot, openScene, plotOf } from "./plot.ts";
import { VIDEO_GOAL, ownSong, roadDice, songStep, videosOut } from "./road.ts";
import { evalBoost, harmonyBonus, stageBoost } from "./routine.ts";
import type { StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY } from "./stage/judge.ts";

export { FINAL_DAY, nextFinalDay };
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
  /** Points of the group's harmony inside each score of the night. */
  harmony?: number;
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

/** What the Goals tab and the agency say about the final evaluation: which night it is, how far, and what is missing for it. */
export function finalStatus(s: GameState) {
  const goals = finalGoals(s), day = nextFinalDay(s), passed = debutOf(s) !== null;
  return { passed, day, daysLeft: Math.max(0, day - s.day), missing: goals.filter((g) => !g.done), ready: goals.every((g) => g.done), attempts: plotOf(s).finals?.length ?? 0 };
}

/** Opens the night of the final evaluation, or the scene that postpones it. In place; true when it did. */
export function finalNight(s: GameState): boolean {
  if (debutOf(s) || !s.trainees.length || nextFinalDay(s) !== s.day) return false;
  const reason = missingGoal(s);
  if (reason) { openScene(s, "finalPostponed", { reason }); tellFinal(s, "finalPostponed"); }
  else openScene(s, s.day === FINAL_DAY ? "finalEvaluation" : "finalEvaluationLate");
  return true;
}

/* ------------------------------------------------------------------ */
/* The evaluation                                                      */
/* ------------------------------------------------------------------ */

/**
 * The panel compares them with groups that have already debuted: this much is taken from every score of the night,
 * the solos and the song (the monthly evaluation has no bar, the first stage of the song has SONG_BAR). The screen
 * says so. B, the debut line, stays where it always was (gradeOf).
 *
 * Tuned with scripts/monster-stage-sim.mjs --days 422 (60 games per style, seeds 1 to 3): how many debut on 26 Nov,
 * counting the ones who had a goal missing that night. Bar 0: everybody. 34: 91 / 89 / 89% (cautious, balanced,
 * spender). 37: about 87 / 87 / 72%. 40: 73 / 84 / 48%.
 */
export const FINAL_BAR = 37;
/** Every night that ended below B takes this much off the bar: the panel already knows them, and the Fase never locks. */
export const FINAL_BAR_STEP = 3;
/** The bar of the next night (0 after enough tries). The setup screen says how much it went down. */
export const finalBar = (s: GameState) => Math.max(0, FINAL_BAR - FINAL_BAR_STEP * (plotOf(s).finals ?? []).filter((f) => !f.passed).length);

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

/** Points of the group's harmony on every score of the night, the song included (0 to 5), ready to show. */
export const finalHarmony = (s: GameState) => harmonyBonus(s);
/** What the agency adds to a solo, minus the bar. */
const finalBoost = (s: GameState, type: EvalType) => evalBoost(s, type) - finalBar(s);
/** What her solo would score before the luck of the night: the forecast of the setup screen. */
export const finalForecast = (s: GameState, t: Trainee, type: EvalType) => clamp(expectedScore(t, type) + finalBoost(s, type));

/** In the order of the buttons. Written out: phase1.ts may still be loading when this file is read. */
export const FINAL_TYPES: EvalType[] = ["vocal", "dance", "rap", "free"];
/** The solo with the best forecast. */
export const finalType = (s: GameState, t: Trainee) => {
  // Without clamp: two solos under the bar are still different.
  const raw = (type: EvalType) => expectedScore(t, type) + finalBoost(s, type);
  return FINAL_TYPES.reduce((a, b) => (raw(b) > raw(a) ? b : a));
};

/** What the song scores with these three. `accuracy` 0.5 is the automatic mode. */
export function finalSong(s: GameState, trio: Trainee[], accuracy = AUTO_ACCURACY) {
  const own = ownSong(s);
  if (!own || !trio.length) return null;
  const boost = stageBoost(s, own.style);
  return stageResult(trio, own.style, accuracy, { ...boost, points: boost.points + finalHarmony(s) - finalBar(s) });
}

/** The forecast of the whole night, for the setup screen: the seven strongest solos, the song in the automatic mode, and the average. */
export function finalOutlook(s: GameState, types: Record<string, EvalType>, trio: string[]) {
  const solos = s.trainees.map((t) => Math.round(finalForecast(s, t, types[t.id] ?? finalType(s, t)))).sort((a, b) => b - a).slice(0, DEBUT_SIZE);
  const solo = Math.round(solos.reduce((sum, n) => sum + n, 0) / Math.max(1, solos.length));
  const song = finalSong(s, trio.flatMap((id) => s.trainees.find((t) => t.id === id) ?? []))?.score ?? 0;
  const average = finalAverage(solo, song);
  return { solo, song, average, grade: gradeOf(average) };
}
/** From the two numbers on the screen, so whoever does the sum by hand gets the same. */
const finalAverage = (solo: number, song: number) => Math.round(solo * FINAL_WEIGHT.solo + song * FINAL_WEIGHT.song);

/**
 * The night itself. The luck of each solo comes from the dice of the story, so the seed of the game does not move.
 * Everybody is there: whoever was on a job came back for it, and the job goes on tomorrow.
 */
export function runFinal(state: GameState, plan: FinalPlan, lines: number): GameState {
  const trio = [...new Set(plan.trio)].flatMap((id) => state.trainees.find((t) => t.id === id) ?? []), song = finalSong(state, trio, plan.performance.accuracy);
  if (state.step !== "final-setup" || !song || trio.length !== Math.min(EVAL_TRIO, state.trainees.length)) return state;
  const next = clone(state), dice = roadDice(next, `final:${next.day}`);
  const entries: FinalEntry[] = next.trainees.map((t) => {
    const type = plan.types[t.id] ?? finalType(next, t), luck = EVAL_LUCK[0] + dice() * (EVAL_LUCK[1] - EVAL_LUCK[0]);
    const score = Math.round(clamp(expectedScore(t, type) * luck + finalBoost(next, type)));
    return { id: t.id, name: t.name, face: faceOf(t.look), type, score, grade: gradeOf(score), place: 0, line: Math.floor(dice() * lines) };
  }).sort((a, b) => b.score - a.score).map((e, i) => ({ ...e, place: i + 1 }));
  const seven = entries.slice(0, DEBUT_SIZE), solo = Math.round(seven.reduce((sum, e) => sum + e.score, 0) / seven.length);
  const average = finalAverage(solo, song.score), grade = gradeOf(average);
  const record: FinalRecord = {
    day: next.day, entries, solo, average, grade, passed: RANKS.indexOf(grade) >= RANKS.indexOf(FINAL_MIN), harmony: finalHarmony(next),
    song: { trio: trio.map((t) => t.id), score: song.score, grade: song.grade, performance: plan.performance, ...(plan.killing ? { killing: plan.killing } : {}) },
  };
  // The three first, whoever had the killing part in front.
  const star = trio.find((t) => t.id === plan.killing) ?? trio[trio.length - 1];
  remember(next, "finalNight", [star, ...trio.filter((t) => t !== star), ...next.trainees.filter((t) => !record.song.trio.includes(t.id))], { grade, score: average });
  for (const t of next.trainees) t.energy = clamp(t.energy - FINAL_ENERGY);
  const plot = openPlot(next);
  plot.finals = [record, ...(plot.finals ?? [])];
  next.step = "final-result";
  return next;
}
export const FINAL_ENERGY = 15;

/** The result was read: the lineup when they passed, one more month when they did not. */
export function afterFinal(state: GameState): GameState {
  const last = lastFinal(state);
  if (state.step !== "final-result" || !last) return state;
  if (last.passed) return { ...state, step: "final-lineup" };
  const next = clone(state);
  openScene(next, "finalPostponed", { reason: "grade" });
  tellFinal(next, "finalPostponed");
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
  /** 0..100: how close the choice is to the best possible one. Its grade is worth up to +3 points on their own song (formationPoints). */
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
  const seven = ids.map((id) => next.trainees.find((t) => t.id === id)!), reserves = next.trainees.filter((t) => !ids.includes(t.id));
  remember(next, "ourSeven", seven, { day: next.day, date: plot.debut.date, grade: plot.debut.grade });
  tellFinal(next, "finalPassed", seven, reserves);
  // Whoever talks in the last scene is one of the seven.
  const dice = roadDice(next, `seven:${next.day}`), [t, o] = plot.debut.cast.map((p) => ({ p, x: dice() })).sort((a, b) => a.x - b.x).map(({ p }) => ({ id: p.id, name: p.name, face: p.face }));
  openScene(next, next.day === FINAL_DAY ? "finalPassed" : "finalPassedLate", { t, o });
  return next;
}
/** Her position in the debut group, once decided. */
export const positionOf = (s: GameState, traineeId: string): Position | null => debutOf(s)?.cast.find((p) => p.id === traineeId)?.position ?? null;
