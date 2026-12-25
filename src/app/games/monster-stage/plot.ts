/**
 * Fase 1 story (package P5): the dated scenes with a choice, what each choice does, and the BABYMONSTER
 * news that reach the office. Texts and effects are data (content/phase1-scenes.ts, content/bm-news.ts);
 * this file decides when they play. The final evaluation and the lineup live in final.ts.
 *
 * Nothing here runs before Fase 1. The dice of the game never move: whoever is picked comes from roadDice.
 */

import { NEWS_IDEAS } from "./content/bm-ideas.ts";
import { BM_NEWS } from "./content/bm-news.ts";
import type { ChoiceEffect, PersonEffect } from "./content/effects.ts";
import { NOCTYRA_BY_SONG, type NoctyraCase, type NoctyraEffect, type PostponedReason } from "./content/phase1-scenes.ts";
import { SCENES, getSceneText, isPhase2Scene, type SceneId } from "./content/scenes.ts";
import { ATTRS, clone, dateOf, dayOf, reserveIds, trainedAttr, type Activity, type Attr, type GameState, type Rank, type Teacher, type TeacherRole, type Trainee } from "./engine.ts";
import type { DebutPlan, FinalRecord } from "./final.ts";
import { faceOf } from "./face.ts";
import { isDebuted, nightIsSure } from "./launch.ts";
import { remember, type MemoryId, type MemoryPerson } from "./memories.ts";
import { markVariant, nextVariant } from "./phase0.ts";
import { noteGroupChat } from "./phone.ts";
import { applyPhase2Rule, duePhase2Scene, phase2Cast, sceneCrowd, sceneTonight, type Deal } from "./phase2.ts";
import { reconcile } from "./popularity.ts";
import { addHype, roadDice, songStep } from "./road.ts";
import { harmonyOf, keepToday, planOf } from "./routine.ts";
import { M } from "./units.ts";

/** Who is in the scene, copied: the scene can be read again after she left. */
export type SceneNow = {
  id: SceneId;
  day: number;
  t?: MemoryPerson;
  o?: MemoryPerson;
  /** Name and subject of the teacher in `teacherOffer`: the subject gives the face, also after the teacher left. */
  teacher?: string;
  role?: TeacherRole;
  /** Why the final evaluation has to wait (finalPostponed). */
  reason?: PostponedReason;
  /** Where the pre-debut song was when Vanta took the studio (noctyra): the text and the effect depend on it. */
  song?: NoctyraCase;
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
  /** News that arrived, newest first. `seen`: the player watched it. `choice`: which idea the group took from it. */
  news: { id: string; day: number; seen: boolean; choice?: 0 | 1 }[];
  /** Training ×HEAT.training until this day (no air conditioning) and ×INTENSIVE.training (boot camp). */
  heatUntil?: number;
  intensiveUntil?: number;
  /** Nobody trains until this day, inclusive (finalPostponed: two days to breathe). */
  restUntil?: number;
  /** What each one without a weekly plan was doing before a day off of the story: she goes back to it by herself. */
  restBack?: Record<string, Activity>;
  /** Who lost the training of this day to something that happened. */
  dayOff?: { day: number; ids: string[] };
  /** A subject without a teacher to hire until this day (teacherOffer). */
  teacherLock?: { role: TeacherRole; until: number };
  /** noctyra: the next recording costs this much less (0.2 = 20%) and takes this many more (or fewer) days. */
  nextSong?: { discount?: number; days?: number };
  /** Final evaluations tried, newest first (final.ts), and what was decided after the one that passed. */
  finals?: FinalRecord[];
  debut?: DebutPlan;
  /** Fase 2 (phase2.ts): the advance of the distributor, and the day the Fase ended. */
  deal?: Deal;
  phase2Over?: number;
};

export const HEAT = { days: 7, training: 0.7 } as const;
export const INTENSIVE = { days: 30, training: 1.2 } as const;
export const REST_DAYS = 2;
export const TEACHER_LOCK_DAYS = 10;

export const NO_PLOT: PlotState = { since: 0, done: [], news: [] };
export const plotOf = (s: GameState): PlotState => s.plot ?? NO_PLOT;
/** For the rules only: changes `s` in place. */
export const openPlot = (s: GameState): PlotState => (s.plot ??= { since: s.day, done: [], news: BM_NEWS.filter((n) => dayOf(n.date) < s.day && !n.inScene).map((n) => ({ id: n.id, day: dayOf(n.date), seen: true })).reverse() });

export const lastDayOfMonth = (day: number) => dateOf(day + 1).getUTCDate() === 1;
export const sceneDay = (id: SceneId) => dayOf(SCENES[id].date);
export const sceneDone = (s: GameState, id: SceneId) => plotOf(s).done.find((d) => d.id === id) ?? null;
/** Training of today is worth this much because of the story (1 = nothing going on). */
export const plotTraining = (s: GameState) =>
  ((s.plot?.heatUntil ?? -1) >= s.day ? HEAT.training : 1) * ((s.plot?.intensiveUntil ?? -1) >= s.day ? INTENSIVE.training : 1);

/** Nobody trains today (finalPostponed, "first, breathe"). `restUntil` is the last morning of the two days off. */
export const restDay = (s: GameState, day = s.day) => (s.plot?.restUntil ?? -1) > day;
/** Days without training left, today included (0: normal life). For the screens. */
export const restDaysLeft = (s: GameState) => Math.max(0, (s.plot?.restUntil ?? -1) - s.day);
/** Days until this subject can have a teacher again (0: now). */
export const teacherLockDays = (s: GameState, role: TeacherRole) => (s.plot?.teacherLock?.role === role ? Math.max(0, s.plot.teacherLock.until - s.day) : 0);

/** She does not train today, not even by hand: a day off of the story (skipDay in an effect) or the two days to breathe. */
export const offToday = (s: GameState, traineeId: string, day = s.day) => restDay(s, day) || (s.plot?.dayOff?.day === day && s.plot.dayOff.ids.includes(traineeId));

/** A day without training for these people (everybody by default), in place. The plan, or what she was doing, comes back after it. */
export function sendToRest(s: GameState, who: Trainee[] = s.trainees, day = s.day) {
  for (const t of who) {
    if (t.activity.kind === "job") continue;
    const plot = openPlot(s);
    plot.dayOff = { day, ids: [...(plot.dayOff?.day === day ? plot.dayOff.ids : []), t.id] };
    if (!trainedAttr(t.activity)) continue;
    if (!planOf(s, t.id)) plot.restBack = { ...plot.restBack, [t.id]: t.activity };
    t.activity = { kind: "rest" };
    keepToday(s, t.id, day);
  }
}
/** The morning after: whoever has no plan goes back to her training. In place, called by advanceDay. */
export function comeBack(s: GameState) {
  const back = s.plot?.restBack;
  if (!s.plot || !back || restDay(s)) return;
  for (const t of s.trainees) if (back[t.id] && t.activity.kind === "rest" && !planOf(s, t.id)) t.activity = back[t.id];
  s.plot.restBack = undefined;
}

/* ------------------------------------------------------------------ */
/* The night of the final evaluation (final.ts plays it)               */
/* ------------------------------------------------------------------ */

/** 26 Nov 2023. A literal: this file is read while engine.ts is still loading. */
export const FINAL_DAY = 421;
/** The next night the panel can sit: 26 Nov 2023, then the last day of each month from December on. Today counts. */
export function nextFinalDay(s: GameState): number {
  if (s.day <= FINAL_DAY && !triedOn(s, FINAL_DAY)) return FINAL_DAY;
  let day = Math.max(s.day, FINAL_DAY + 5); // 1 December.
  while (!lastDayOfMonth(day) || triedOn(s, day)) day += 1;
  return day;
}
/** Tried or postponed on that day already. */
const triedOn = (s: GameState, day: number) => Boolean(plotOf(s).finals?.some((f) => f.day === day) || plotOf(s).done.some((d) => d.id === "finalPostponed" && d.day === day));

/** Points of the group fit on their own song, by grade of the lineup: at most +3, on the final score. */
export const FORMATION_POINTS: Record<Rank, number> = { D: 0, C: 0, B: 1, A: 2, S: 3, SS: 3 };
/**
 * After the seven are chosen: the group sings its own song better on the street and before the monthly judges when
 * the positions fit, as long as everybody on stage is one of the seven. The fit stays in the save for Fase 2.
 */
export function formationPoints(s: GameState, singers: string[]) {
  const debut = s.plot?.debut;
  return debut && singers.length && singers.every((id) => debut.cast.some((p) => p.id === id)) ? FORMATION_POINTS[debut.grade] : 0;
}

const copyOf = (t: Trainee): MemoryPerson => ({ id: t.id, name: t.name, face: faceOf(t.look) });
const weakest = (t: Trainee): Attr => ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));

/* ------------------------------------------------------------------ */
/* When a scene plays                                                  */
/* ------------------------------------------------------------------ */

/** Dated scenes in order. The final ones are opened by final.ts, newYear by startPhase1. */
const DATED: SceneId[] = ["danceCover", "firstEvaluation", "investor", "investorSmall", "teacherOffer", "evaluationNight", "blossoms", "videoDiary", "allSeven", "investorHappy", "investorUpset",
  "summerFair", "airConditioning", "sameFan", "moonveil", "noctyra", "lineupFear", "beforeThem"];

const bestTeacher = (s: GameState): Teacher | undefined => [...s.teachers].sort((a, b) => b.level - a.level)[0];

/** The texts name the month and the season: a scene that could not play in its week is lost, not told later. */
export const SCENE_WINDOW = 7;

/** The condition of each scene (SCENES[id].condition says it in words). */
function fits(s: GameState, id: SceneId): boolean {
  const good = (grade?: string) => grade !== undefined && grade !== "C" && grade !== "D";
  const may = (s.evals ?? []).find((e) => e.month === "2023-05"), took = sceneDone(s, "investor")?.choice === 0;
  switch (id) {
    case "firstEvaluation": return s.day === sceneDay(id) && !(s.evals ?? []).length;
    case "investor": return good(s.showcase?.grade);
    case "investorSmall": return !good(s.showcase?.grade);
    case "teacherOffer": return s.teachers.length > 0;
    // It is about the nerves before the first night of the panel.
    case "beforeThem": return s.day < FINAL_DAY;
    case "investorHappy": return took && good(may?.grade);
    case "investorUpset": return took && !good(may?.grade);
    default: return true;
  }
}

/** The scene that should play today, if any. */
export function dueScene(s: GameState): SceneId | null {
  const plot = plotOf(s);
  if (!s.trainees.length) return null;
  return DATED.find((id) => s.day >= sceneDay(id) && s.day < sceneDay(id) + SCENE_WINDOW && sceneDay(id) >= plot.since && !sceneDone(s, id) && fits(s, id)) ?? duePhase2Scene(s);
}

function castOf(s: GameState, id: SceneId): Pick<SceneNow, "t" | "o" | "teacher" | "role" | "song"> {
  if (isPhase2Scene(id)) { const [t, o] = phase2Cast(s, id); return { ...(t ? { t: copyOf(t) } : {}), ...(o ? { o: copyOf(o) } : {}) }; }
  const dice = roadDice(s, `scene:${id}:${s.day}`);
  let order = s.trainees.map((t) => ({ t, x: dice() })).sort((a, b) => a.x - b.x).map((e) => e.t);
  if (id === "lineupFear") {
    const places = new Map((s.evals?.[0]?.entries ?? []).map((e) => [e.traineeId, e.place]));
    const behind = order.filter((t) => (places.get(t.id) ?? 0) >= 5).sort((a, b) => a.mood - b.mood)[0];
    if (behind) order = [behind, ...order.filter((t) => t !== behind)];
  }
  const step = songStep(s), teacher = id === "teacherOffer" ? bestTeacher(s) : undefined;
  return {
    ...(order[0] ? { t: copyOf(order[0]) } : {}), ...(order[1] ? { o: copyOf(order[1]) } : {}),
    ...(teacher ? { teacher: teacher.name, role: teacher.role } : {}),
    ...(id === "noctyra" ? { song: step === "out" ? "out" : step === "recording" || step === "ready" ? "recording" : "none" } : {}),
  };
}

/** Opens a scene over everything else (the clock stops: it is a step of the game). In place. */
export function openScene(s: GameState, id: SceneId, more: Partial<SceneNow> = {}) {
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

/** Applies exactly what the hint of the button says (no multiplier on fans). In place. Used by scenes and by the new events. `crowd`: who "everybody" is, when it isn't the whole house. */
export function applyEffect(s: GameState, e: ChoiceEffect, who: { t?: string; o?: string } = {}, crowd?: string[]) {
  s.money += (e.money ?? 0) * M;
  s.fame = clamp(s.fame + (e.fame ?? 0), 1000);
  s.fans = Math.max(0, s.fans + (e.fans ?? 0));
  reconcile(s);
  if (e.hype) addHype(s, e.hype);
  // Exactly the number on the button: addHarmony makes gains smaller near the top, which is for training together.
  if (e.harmony) s.harmony = Math.round(clamp(harmonyOf(s) + e.harmony) * 100) / 100;
  for (const t of s.trainees) {
    if (crowd && !crowd.includes(t.id)) continue;
    touch(t, e.all);
    if (t.id === who.t) touch(t, e.t); else touch(t, e.others);
    if (t.id === who.o) touch(t, e.o);
    const stays = e.skipDay === "all" || (e.skipDay && t.id === who.t) || (e.skipDay === "both" && t.id === who.o);
    if (stays) sendToRest(s, [t]);
  }
}

/** noctyra: what happens to the pre-debut song. The one being recorded changes now; with none, the next one does. */
function touchSong(s: GameState, e: NoctyraEffect) {
  const plot = openPlot(s), song = s.road?.song;
  if (!song) {
    if (e.songDays || e.songDiscount) plot.nextSong = { ...(e.songDays ? { days: e.songDays } : {}), ...(e.songDiscount ? { discount: e.songDiscount } : {}) };
  } else if (!song.out) {
    // Already recorded and waiting for its first stage: the wait starts again from today.
    if (e.songDays) song.readyDay = Math.max(s.day, song.readyDay) + e.songDays;
    if (e.songPoints) song.bonus = (song.bonus ?? 0) + e.songPoints;
  }
}

/** What a number can't say: SceneMeta.effects[].rule. In place. */
function applyRule(s: GameState, now: SceneNow, choice: 0 | 1) {
  const plot = openPlot(s);
  if (now.id === "airConditioning" && choice === 1) plot.heatUntil = s.day + HEAT.days;
  if (now.id === "finalPostponed" && choice === 0) plot.intensiveUntil = s.day + INTENSIVE.days;
  if (now.id === "finalPostponed" && choice === 1) { plot.restUntil = s.day + REST_DAYS; sendToRest(s); }
  if (now.id === "allSeven") noteGroupChat(s, "lineupNewsGroup");
  if (now.id === "noctyra") touchSong(s, NOCTYRA_BY_SONG[now.song ?? "none"][choice]);
  if (now.id === "teacherOffer") {
    const who = s.teachers.find((x) => x.name === now.teacher);
    if (who && choice === 0) { who.level += 1; who.salary += 2 * M; }
    if (who && choice === 1) { s.teachers = s.teachers.filter((x) => x !== who); plot.teacherLock = { role: who.role, until: s.day + TEACHER_LOCK_DAYS }; }
  }
}

/** Scenes that become a photo when the player's choice made it happen: the walk by the river, the song at the fair, the song on the radio. */
const PHOTO_OF: Partial<Record<SceneId, MemoryId>> = { blossoms: "blossoms", summerFair: "fair", moonveil: "radio" };
function photograph(s: GameState, now: SceneNow, choice: 0 | 1) {
  const id = choice === 0 ? PHOTO_OF[now.id] : undefined, main = s.trainees.find((t) => t.id === now.t?.id);
  if (id && main) remember(s, id, [main, ...s.trainees.filter((t) => t !== main)]);
}

/** The effects of a scene in this save, in the order of the two buttons: the same numbers the hints say. */
export const sceneEffects = (now: SceneNow): [ChoiceEffect, ChoiceEffect] | null => (now.id === "noctyra" ? NOCTYRA_BY_SONG[now.song ?? "none"] : SCENES[now.id].effects ?? null);

/** Which follow-up to show for a choice: only finalPostponed has more than one. */
export const sceneVersion = (s: GameState, id: SceneId, choice: 0 | 1, count: number) => (count > 1 ? nextVariant(s, `scene:${id}:${choice}`, count) : 0);

/**
 * The scene is over: applies the choice and says where the game goes next. Called once, at the end of the
 * follow-up, so a reload in the middle asks again. A second call does nothing, and a scene with two buttons
 * waits for one of them. Whoever left the agency in the meantime is simply not touched.
 */
export function finishScene(state: GameState, choice?: 0 | 1, version = 0): GameState {
  const now = state.plot?.now;
  if (!now || state.step !== "scene") return state.step === "scene" ? { ...state, step: "hub" } : state;
  const options = sceneEffects(now), picked = options ? choice : undefined;
  if (options && picked !== 0 && picked !== 1) return state;
  const versions = picked === undefined ? 1 : getSceneText("en", now.id).choices?.[picked].after.length ?? 1;
  // Scenes that come back (finalPostponed) go through all their follow-ups before repeating one.
  const next = versions > 1 ? markVariant(clone(state), `scene:${now.id}:${picked}`, version, versions) : clone(state), plot = openPlot(next), effect = options ? options[picked!] : SCENES[now.id].outcome;
  if (effect) applyEffect(next, effect, { t: now.t?.id, o: now.o?.id }, isPhase2Scene(now.id) ? sceneCrowd(next, now.id) : undefined);
  if (picked !== undefined) { applyRule(next, now, picked); photograph(next, now, picked); }
  if (isPhase2Scene(now.id)) applyPhase2Rule(next, now, picked);
  plot.done = [{ ...now, ...(picked === undefined ? {} : { choice: picked, version }) }, ...plot.done];
  plot.now = null;
  next.step = now.id === "finalEvaluation" || now.id === "finalEvaluationLate" ? "final-setup"
    : now.id === "finalPassed" || now.id === "finalPassedLate" ? "phase1-done"
      : now.id === "yearHalf" || now.id === "yearHalfLate" ? "phase2-done"
      // The evening of the poster is the last one of Fase 0.
      : now.id === "posterNight" ? "phase-done"
      : evalPending(next) ? "eval-setup" : "hub";
  if (next.step === "phase-done") next.phaseDone = true;
  const tonight = next.step === "hub" || next.step === "eval-setup" ? sceneTonight(next) : null;
  if (tonight) openScene(next, tonight);
  return next;
}

/** Who performs for the judges at the end of the month: everybody, and only the reserves once the seven debuted (or on a `day` after the night that is already set). */
export const judged = (s: GameState, day = s.day): Trainee[] => {
  if (!isDebuted(s) && !(s.plot?.debut && day > s.plot.debut.date && nightIsSure(s))) return s.trainees;
  const reserves = reserveIds(s);
  return s.trainees.filter((t) => reserves.includes(t.id));
};
/** The monthly evaluation is still to be done today (a final evaluation held today counts as it). */
export const evalPending = (s: GameState) => lastDayOfMonth(s.day) && judged(s).length > 0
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
/* What our group does after the news: content/bm-ideas.ts. */

/** Days to choose, counted from the day the news arrived: an old archive opened today is not a pile of gifts. */
export const IDEA_DAYS = 14;
/** Every few answers light a star, up to seven, and a star brings the group closer. */
export const STARS = { each: 3, all: 7, harmony: 2 } as const;
export const ideasTaken = (s: GameState) => plotOf(s).news.filter((n) => n.choice !== undefined).length;
export const starsLit = (s: GameState) => Math.min(STARS.all, Math.floor(ideasTaken(s) / STARS.each));
/** Days left to choose (0: today is the last one), or null when there is nothing to choose: not watched yet, chosen already, too late or nobody here. */
export function ideaDays(s: GameState, id: string): number | null {
  const n = plotOf(s).news.find((x) => x.id === id), left = n ? n.day + IDEA_DAYS - s.day : -1;
  return n && n.seen && n.choice === undefined && left >= 0 && s.trainees.length && Object.hasOwn(NEWS_IDEAS, id) ? left : null;
}
/** Takes one of the two ideas, once. The numbers are the ones on the button; a star is extra. */
export function takeIdea(state: GameState, id: string, choice: 0 | 1): GameState {
  if (ideaDays(state, id) === null) return state;
  const next = clone(state), plot = openPlot(next), before = starsLit(next);
  applyEffect(next, NEWS_IDEAS[id].effects[choice]);
  plot.news = plot.news.map((n) => (n.id === id ? { ...n, choice } : n));
  if (starsLit(next) > before) next.harmony = Math.round(clamp(harmonyOf(next) + STARS.harmony) * 100) / 100;
  return next;
}
/** The two who react to a piece of news: the same ones every time it is opened. */
export function newsCast(s: GameState, id: string): Trainee[] {
  const dice = roadDice({ seed: 7, road: s.road }, `news:${id}`);
  return s.trainees.map((t) => ({ t, x: dice() })).sort((a, b) => a.x - b.x).slice(0, 2).map((e) => e.t);
}
