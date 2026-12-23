/**
 * Fase 1 story (package P5): the dated scenes with a choice, what each choice does, and the BABYMONSTER
 * news that reach the office. Texts and effects are data (content/phase1-scenes.ts, content/bm-news.ts);
 * this file decides when they play. The final evaluation and the lineup live in final.ts.
 *
 * Nothing here runs before Fase 1. The dice of the game never move: whoever is picked comes from roadDice.
 */

import { BM_NEWS } from "./content/bm-news.ts";
import type { ChoiceEffect, PersonEffect } from "./content/effects.ts";
import { PHASE1_SCENES, type Phase1SceneId, type PostponedReason } from "./content/phase1-scenes.ts";
import { ATTRS, clone, dateOf, dayOf, trainedAttr, type Attr, type GameState, type Teacher, type TeacherRole, type Trainee } from "./engine.ts";
import type { DebutPlan, FinalRecord } from "./final.ts";
import { faceOf } from "./face.ts";
import type { MemoryPerson } from "./memories.ts";
import { nextVariant } from "./phase0.ts";
import { addHype, roadDice, songStep } from "./road.ts";
import { addHarmony, keepToday } from "./routine.ts";
import { M } from "./units.ts";

/** Who is in the scene, copied: the scene can be read again after she left. */
export type SceneNow = {
  id: Phase1SceneId;
  day: number;
  t?: MemoryPerson;
  o?: MemoryPerson;
  /** Name of the teacher in `teacherOffer`. */
  teacher?: string;
  /** Why the final evaluation has to wait (finalPostponed). */
  reason?: PostponedReason;
  /** Where the pre-debut song was when Vanta took the studio (noctyra): the text and the effect depend on it. */
  song?: "none" | "recording" | "out";
};
/** A scene already lived, for the diary: with the choice and the follow-up that was shown. */
export type SceneDone = SceneNow & { choice?: 0 | 1; version?: number };

export type PlotState = {
  /** First day this save had a story: scenes from before it never play (saves older than P5). */
  since: number;
  /** The scene on screen (step "scene"). */
  now?: SceneNow | null;
  /** Newest first. */
  done: SceneDone[];
  /** News that arrived, newest first. `seen`: the player watched it. */
  news: { id: string; day: number; seen: boolean }[];
  /** Training ×HEAT.training until this day (no air conditioning) and ×INTENSIVE.training (boot camp). */
  heatUntil?: number;
  intensiveUntil?: number;
  /** Nobody trains until this day, inclusive (finalPostponed: two days to breathe). */
  restUntil?: number;
  /** A subject without a teacher to hire until this day (teacherOffer). */
  teacherLock?: { role: TeacherRole; until: number };
  /** noctyra: the next recording costs this much less (0.2 = 20%) and takes this many more (or fewer) days. */
  nextSong?: { discount?: number; days?: number };
  /** Final evaluations tried, newest first (final.ts), and what was decided after the one that passed. */
  finals?: FinalRecord[];
  debut?: DebutPlan;
};

export const HEAT = { days: 7, training: 0.7 } as const;
export const INTENSIVE = { days: 30, training: 1.2 } as const;

export const NO_PLOT: PlotState = { since: 0, done: [], news: [] };
export const plotOf = (s: GameState): PlotState => s.plot ?? NO_PLOT;
/** For the rules only: changes `s` in place. */
export const openPlot = (s: GameState): PlotState => (s.plot ??= { since: s.day, done: [], news: BM_NEWS.filter((n) => dayOf(n.date) < s.day && !n.inScene).map((n) => ({ id: n.id, day: dayOf(n.date), seen: true })).reverse() });

export const lastDayOfMonth = (day: number) => dateOf(day + 1).getUTCDate() === 1;
export const sceneDay = (id: Phase1SceneId) => dayOf(PHASE1_SCENES[id].date);
export const sceneDone = (s: GameState, id: Phase1SceneId) => plotOf(s).done.find((d) => d.id === id) ?? null;
/** Training of today is worth this much because of the story (1 = nothing going on). */
export const plotTraining = (s: GameState) =>
  ((s.plot?.heatUntil ?? -1) >= s.day ? HEAT.training : 1) * ((s.plot?.intensiveUntil ?? -1) >= s.day ? INTENSIVE.training : 1);

const copyOf = (t: Trainee): MemoryPerson => ({ id: t.id, name: t.name, face: faceOf(t.look) });
const weakest = (t: Trainee): Attr => ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));

/* ------------------------------------------------------------------ */
/* When a scene plays                                                  */
/* ------------------------------------------------------------------ */

/** Dated scenes in order. The final ones are opened by final.ts, newYear by startPhase1. */
const DATED: Phase1SceneId[] = ["firstEvaluation", "investor", "investorSmall", "teacherOffer", "blossoms", "videoDiary", "investorHappy", "investorUpset",
  "summerFair", "airConditioning", "moonveil", "noctyra", "lineupFear"];

const bestTeacher = (s: GameState): Teacher | undefined => [...s.teachers].sort((a, b) => b.level - a.level)[0];

/** The condition of each scene (PHASE1_SCENES[id].condition says it in words). */
function fits(s: GameState, id: Phase1SceneId): boolean {
  const good = (grade?: string) => grade !== undefined && grade !== "C" && grade !== "D";
  const may = (s.evals ?? []).find((e) => e.month === "2023-05"), took = sceneDone(s, "investor")?.choice === 0;
  switch (id) {
    case "firstEvaluation": return lastDayOfMonth(s.day) && !(s.evals ?? []).length;
    case "investor": return good(s.showcase?.grade);
    case "investorSmall": return !good(s.showcase?.grade);
    case "teacherOffer": return s.teachers.length > 0;
    case "investorHappy": return took && good(may?.grade);
    case "investorUpset": return took && !good(may?.grade);
    default: return s.trainees.length > 0;
  }
}

/** The scene that should play today, if any. */
export function dueScene(s: GameState): Phase1SceneId | null {
  const plot = plotOf(s);
  return DATED.find((id) => s.day >= sceneDay(id) && sceneDay(id) >= plot.since && !sceneDone(s, id) && fits(s, id)) ?? null;
}

function castOf(s: GameState, id: Phase1SceneId): Pick<SceneNow, "t" | "o" | "teacher" | "song"> {
  const dice = roadDice(s, `scene:${id}:${s.day}`);
  let order = s.trainees.map((t) => ({ t, x: dice() })).sort((a, b) => a.x - b.x).map((e) => e.t);
  if (id === "lineupFear") {
    const places = new Map((s.evals?.[0]?.entries ?? []).map((e) => [e.traineeId, e.place]));
    const behind = order.filter((t) => (places.get(t.id) ?? 0) >= 5).sort((a, b) => a.mood - b.mood)[0];
    if (behind) order = [behind, ...order.filter((t) => t !== behind)];
  }
  const step = songStep(s);
  return {
    ...(order[0] ? { t: copyOf(order[0]) } : {}), ...(order[1] ? { o: copyOf(order[1]) } : {}),
    ...(id === "teacherOffer" ? { teacher: bestTeacher(s)?.name } : {}),
    ...(id === "noctyra" ? { song: step === "out" ? "out" : step === "recording" || step === "ready" ? "recording" : "none" } : {}),
  };
}

/** Opens a scene over everything else (the clock stops: it is a step of the game). In place. */
export function openScene(s: GameState, id: Phase1SceneId, more: Partial<SceneNow> = {}) {
  openPlot(s).now = { id, day: s.day, ...castOf(s, id), ...more };
  s.step = "scene";
  s.proposal = null;
  s.suggestion = null;
  s.event = null;
}

/* ------------------------------------------------------------------ */
/* What a choice does                                                  */
/* ------------------------------------------------------------------ */

const clamp = (n: number, max = 100) => Math.max(0, Math.min(max, n));

function touch(t: Trainee, e: PersonEffect | undefined) {
  if (!e) return;
  t.mood = clamp(t.mood + (e.mood ?? 0));
  t.energy = clamp(t.energy + (e.energy ?? 0));
  for (const [key, n] of Object.entries(e.attrs ?? {})) {
    const attr = key === "weakest" ? weakest(t) : key === "current" ? trainedAttr(t.activity) ?? weakest(t) : (key as Attr);
    t.attrs[attr] = Math.round(clamp(t.attrs[attr] + n) * 10) / 10;
  }
}

/** Applies exactly what the hint of the button says (no multiplier on fans). In place. Used by scenes and by the new events. */
export function applyEffect(s: GameState, e: ChoiceEffect, who: { t?: string; o?: string } = {}) {
  s.money += (e.money ?? 0) * M;
  s.fame = clamp(s.fame + (e.fame ?? 0), 1000);
  s.fans = Math.max(0, s.fans + (e.fans ?? 0));
  if (e.hype) addHype(s, e.hype);
  if (e.harmony) addHarmony(s, e.harmony);
  for (const t of s.trainees) {
    touch(t, e.all);
    if (t.id === who.t) touch(t, e.t); else touch(t, e.others);
    if (t.id === who.o) touch(t, e.o);
    const stays = e.skipDay === "all" || (e.skipDay && t.id === who.t) || (e.skipDay === "both" && t.id === who.o);
    if (stays && trainedAttr(t.activity)) { t.activity = { kind: "rest" }; keepToday(s, t.id); }
  }
}

/** What a number can't say: SceneMeta.effects[].rule. In place. */
function applyRule(s: GameState, now: SceneNow, choice: 0 | 1) {
  const plot = openPlot(s);
  if (now.id === "airConditioning" && choice === 1) plot.heatUntil = s.day + HEAT.days;
  if (now.id === "finalPostponed") { if (choice === 0) plot.intensiveUntil = s.day + INTENSIVE.days; else plot.restUntil = s.day + 2; }
  if (now.id === "teacherOffer") {
    const who = s.teachers.find((x) => x.name === now.teacher);
    if (who && choice === 0) { who.level += 1; who.salary += 2 * M; }
    if (who && choice === 1) { s.teachers = s.teachers.filter((x) => x !== who); plot.teacherLock = { role: who.role, until: s.day + 10 }; }
  }
}

/** The effects of a scene in this save. `noctyra` changes with the song: programming completes it with content/phase1-scenes.ts. */
export const sceneEffects = (now: SceneNow) => PHASE1_SCENES[now.id].effects ?? null;

/** Which follow-up to show for a choice: only finalPostponed has more than one. */
export const sceneVersion = (s: GameState, id: Phase1SceneId, choice: 0 | 1, count: number) => (count > 1 ? nextVariant(s, `scene:${id}:${choice}`, count) : 0);

/**
 * The scene is over: applies the choice and says where the game goes next. Called once, at the end of the
 * follow-up, so a reload in the middle asks again.
 */
export function finishScene(state: GameState, choice?: 0 | 1, version = 0): GameState {
  const now = state.plot?.now;
  if (!now) return state.step === "scene" ? { ...state, step: "hub" } : state;
  const next = clone(state), plot = openPlot(next), meta = PHASE1_SCENES[now.id];
  const effect = choice === undefined ? meta.outcome : sceneEffects(now)?.[choice];
  if (effect) applyEffect(next, effect, { t: now.t?.id, o: now.o?.id });
  if (choice !== undefined) applyRule(next, now, choice);
  plot.done = [{ ...now, ...(choice === undefined ? {} : { choice, version }) }, ...plot.done];
  plot.now = null;
  next.step = now.id === "finalEvaluation" || now.id === "finalEvaluationLate" ? "final-setup"
    : now.id === "finalPassed" || now.id === "finalPassedLate" ? "phase1-done"
      : evalPending(next) ? "eval-setup" : "hub";
  return next;
}

/** The monthly evaluation is still to be done today (a final evaluation held today counts as it). */
export const evalPending = (s: GameState) => lastDayOfMonth(s.day) && s.trainees.length > 0
  && !(s.evals ?? []).some((e) => e.month === dateOf(s.day).toISOString().slice(0, 7)) && !plotOf(s).finals?.some((f) => f.day === s.day);

/* ------------------------------------------------------------------ */
/* BABYMONSTER news                                                    */
/* ------------------------------------------------------------------ */

/** News of today reach the office (the ones told inside a scene do not come twice). In place. */
export function newsDay(s: GameState) {
  const plot = openPlot(s);
  for (const n of BM_NEWS) if (!n.inScene && dayOf(n.date) === s.day && !plot.news.some((x) => x.id === n.id)) plot.news = [{ id: n.id, day: s.day, seen: false }, ...plot.news];
}
export const unseenNews = (s: GameState) => plotOf(s).news.filter((n) => !n.seen);

/** Mood of everybody the first time they watch a piece of news together. */
export const NEWS_MOOD = 2;
export function seeNews(state: GameState, id: string): GameState {
  if (!plotOf(state).news.some((n) => n.id === id && !n.seen)) return state;
  const next = clone(state), plot = openPlot(next);
  plot.news = plot.news.map((n) => (n.id === id ? { ...n, seen: true } : n));
  for (const t of next.trainees) t.mood = clamp(t.mood + NEWS_MOOD);
  return next;
}
/** The two who react to a piece of news: the same ones every time it is opened. */
export function newsCast(s: GameState, id: string): Trainee[] {
  const dice = roadDice({ seed: 7, road: s.road }, `news:${id}`);
  return s.trainees.map((t) => ({ t, x: dice() })).sort((a, b) => a.x - b.x).slice(0, 2).map((e) => e.t);
}
