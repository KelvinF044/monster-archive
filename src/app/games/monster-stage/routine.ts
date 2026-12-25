/**
 * Package P2, routine: the weekly planner, training together, and harmony. Pure rules, no text
 * (texts: content/facilities-copy.ts). The day loop in engine.ts calls these; screens read them.
 *
 * With a plan, every morning each trainee gets the block of that weekday (applyPlan). Something the
 * player changes by hand counts only for that day. Without a plan nothing changes: activities last
 * until the player picks another one, exactly as before.
 */

import {
  canTakeJob, clone, dateOf, jobFit, jobWouldExhaust, pick, rng, traitsOf, traitsRevealed,
  type Activity, type Attr, type DayEvent, type GameState, type JobOffer, type TeacherRole, type Trainee,
} from "./engine.ts";
import { CHEMISTRY, HARMONY_LEVELS, chemistryOf, harmonyLevel, type ChemistryId, type PlannerPreset } from "./content/facilities-copy.ts";
import { hasRoom, roomInWorks, roomSeats, staffPower } from "./facilities.ts";
import { remember } from "./memories.ts";
import { offToday, restDay } from "./plot.ts";
import { promoDay7 } from "./promo.ts";

/* ------------------------------------------------------------------ */
/* Weekly planner                                                      */
/* ------------------------------------------------------------------ */

/** One day of a week. `job` = the best offer she can take without getting exhausted; without one, she rests. */
export type PlanBlock = { kind: "train"; attr: Attr } | { kind: "group"; attr: Attr } | { kind: "class"; attr: TeacherRole } | { kind: "job" } | { kind: "rest" };
/** Monday first, always seven. */
export type WeekPlan = PlanBlock[];

export type RoutineState = {
  /** The group's week; null = no plan (activities stay as the player leaves them). */
  group: WeekPlan | null;
  /** Trainees with a week of their own, by id. */
  own: Record<string, WeekPlan>;
  /** Changed by hand today: trainee id -> the day it counts for. */
  byHand: Record<string, number>;
};
export const NO_ROUTINE: RoutineState = { group: null, own: {}, byHand: {} };

/** The planner opens with the first training week done: before that the tutorial teaches day by day. */
export const plannerOpen = (s: GameState) => s.objectives.week || (s.phase ?? 0) >= 1;

/** 0 = Monday. */
export const weekdayOf = (day: number) => (dateOf(day).getUTCDay() + 6) % 7;

export const routineOf = (s: GameState): RoutineState => s.routine ?? NO_ROUTINE;
export const planOf = (s: GameState, traineeId: string): WeekPlan | null => routineOf(s).own[traineeId] ?? routineOf(s).group;

const weakest = (list: Trainee[]): Attr[] => {
  const attrs: Attr[] = ["vocal", "dance", "rap", "visual", "charisma", "variety"];
  const mean = (a: Attr) => list.reduce((sum, t) => sum + t.attrs[a], 0);
  return attrs.sort((a, b) => mean(a) - mean(b));
};

/** A ready-made week for these trainees: it works on what they are worst at. */
export function presetWeek(id: PlannerPreset, list: Trainee[]): WeekPlan {
  const [a, b, c] = weakest(list);
  const train = (attr: Attr): PlanBlock => ({ kind: "train", attr });
  const group = (attr: Attr): PlanBlock => ({ kind: "group", attr });
  const taught = (["vocal", "dance", "rap"] as TeacherRole[]).sort((x, y) => list.reduce((s, t) => s + t.attrs[x] - t.attrs[y], 0));
  const lesson = (i: number): PlanBlock => ({ kind: "class", attr: taught[i] });
  const rest: PlanBlock = { kind: "rest" }, job: PlanBlock = { kind: "job" };
  if (id === "light") return [train(a), rest, group(a), rest, train(b), group("dance"), rest];
  if (id === "evaluation") return [lesson(0), train(a), group("dance"), lesson(1), train(b), group(a), rest];
  // Two rests on purpose: a trainee gets back 25 a day and spends 12 to 18, so with one rest the group
  // was exhausted four times a week and learned less than in the light week.
  return [train(a), train(b), rest, group("dance"), train(c), job, rest];
}

/** Saves the week of the whole group (traineeId null) or of one trainee. `week` null = she goes back to the group's / no plan. */
export function setWeek(state: GameState, traineeId: string | null, week: WeekPlan | null): GameState {
  const next = clone(state);
  const r = { ...routineOf(next), own: { ...routineOf(next).own } };
  if (traineeId === null) r.group = week;
  else if (week) r.own[traineeId] = week;
  else delete r.own[traineeId];
  next.routine = r;
  // From today: whoever was not moved by hand follows the new week at once. Jobs wait for the next
  // morning: a job can't be undone, and the player may still be trying squares.
  return applyPlan(next, next.day, false);
}

/** The player (or a story event) moved her: today's block does not touch her, tomorrow the plan comes back. In place. */
export function keepToday(s: GameState, traineeId: string, day = s.day) {
  if (!planOf(s, traineeId)) return;
  const r = routineOf(s);
  s.routine = { ...r, byHand: { ...r.byHand, [traineeId]: day } };
}
export const byHandToday = (s: GameState, traineeId: string) => routineOf(s).byHand[traineeId] === s.day;

export type PlanWarning = { id: "noRest" | "allRest" } | { id: "evaluation"; weekday: number } | { id: "noTeacher"; weekday: number; attr: TeacherRole } | { id: "roomFull"; weekday: number; attr: Attr };

const activityOf = (s: GameState, t: Trainee, block: PlanBlock, day: number): Activity | { kind: "offer"; job: JobOffer } => {
  // P5: a day off of the story, or the two days to breathe after a postponed final evaluation.
  if ("attr" in block && offToday(s, t.id, day)) return { kind: "rest" };
  // The agenda of the promotion comes before the week on the fridge, jobs included.
  if (promoDay7(s, t.id, day)) return { kind: "rest" };
  if (block.kind === "job") {
    // The offer that is waiting in a popup is the player's to give, and so is every solo job (the plan would repeat the same star).
    const perDay = (j: JobOffer) => (j.pay * jobFit(t, j, s)) / j.days;
    const job = s.jobs.filter((j) => j.id !== s.proposal && !j.solo && canTakeJob(t, j, s) && !jobWouldExhaust(t, j)).sort((a, b) => perDay(b) - perDay(a))[0];
    return job ? { kind: "offer", job } : { kind: "rest" };
  }
  // A teacher's tip that was accepted ("3 days on this") is worth more than the subject of the plan;
  // her rest and her jobs stay where they are.
  if (block.kind !== "rest" && t.focus && t.focus.until > day && t.focus.attr !== block.attr) return { kind: "train", attr: t.focus.attr };
  return { ...block };
};

/**
 * Puts everybody on the block of `day` (in place, returns the same state). Trainees on a job or moved
 * by hand today stay. `startJobs` false: a job block leaves her as she is.
 */
export function applyPlan(s: GameState, day: number, startJobs = true): GameState {
  const r = routineOf(s), weekday = weekdayOf(day);
  for (const t of s.trainees) {
    if (t.activity.kind === "job" || r.byHand[t.id] === day) continue;
    const week = planOf(s, t.id);
    if (!week) continue;
    if (week[weekday].kind === "job" && !startJobs) continue;
    const next = activityOf(s, t, week[weekday], day);
    if (next.kind === "offer") {
      s.jobs = s.jobs.filter((j) => j.id !== next.job.id);
      s.activeJobs = [...(s.activeJobs ?? []), { ...next.job, pay: Math.round(next.job.pay * jobFit(t, next.job, s)) }];
      t.activity = { kind: "job", jobId: next.job.id, daysLeft: next.job.days };
    } else t.activity = next;
  }
  if (s.weekStartDay === null && s.trainees.some((t) => t.activity.kind !== "rest" && t.activity.kind !== "job")) s.weekStartDay = s.day;
  return s;
}

/* ------------------------------------------------------------------ */
/* Training together                                                   */
/* ------------------------------------------------------------------ */

/** The room each attribute is trained in (each room teaches two). */
export const ROOM_OF: Record<Attr, TeacherRole> = { dance: "dance", visual: "dance", vocal: "vocal", charisma: "vocal", rap: "rap", variety: "rap" };
export const GROUP_MIN = 2;

export type GroupSession = { attr: Attr; room: TeacherRole; members: Trainee[]; seats: number; pairs: { a: string; b: string; id: ChemistryId; kind: "click" | "clash" }[] };

/** Today's group sessions. Whoever is left without a seat (or alone) trains by herself: see groupMates. */
export function groupSessions(s: GameState): GroupSession[] {
  const out: GroupSession[] = [];
  const taken: Record<TeacherRole, number> = { vocal: 0, dance: 0, rap: 0 };
  for (const attr of ["dance", "vocal", "rap", "visual", "charisma", "variety"] as Attr[]) {
    const room = ROOM_OF[attr], seats = roomInWorks(s, room) ? 0 : roomSeats(s, room);
    const members = s.trainees.filter((t) => t.activity.kind === "group" && t.activity.attr === attr).slice(0, Math.max(0, seats - taken[room]));
    if (members.length < GROUP_MIN) continue;
    taken[room] += members.length;
    out.push({ attr, room, members, seats, pairs: pairsOf(members) });
  }
  return out;
}

/** The teacher who can give her a class today: open classes for outsiders keep a teacher busy. */
export const classTeacher = (s: GameState, attr: TeacherRole) => s.teachers.find((t) => t.role === attr && !t.teaching) ?? null;

/**
 * What a day of training is worth compared with training alone. In a group she repeats less on her own
 * (the harmony pays for it); a class is worth more and tires more. Without a seat, company or teacher
 * it is a normal day.
 */
export const TRAINING = {
  alone: { gain: 1, energy: 1 },
  group: { gain: 0.9, energy: 1 },
  class: { gain: 1.25, energy: 1.2 },
} as const;
/** A renovated practice room, in its two attributes. */
export const ROOM_GAIN = 1.1;

/** Gain and energy factors of her training today. `inGroup`: she has a seat in one of today's sessions. */
export function trainingDay(s: GameState, a: Activity, inGroup: boolean) {
  if (!("attr" in a)) return TRAINING.alone;
  const style = a.kind === "group" && inGroup ? TRAINING.group : a.kind === "class" && classTeacher(s, a.attr) ? TRAINING.class : TRAINING.alone;
  return { gain: style.gain * (hasRoom(s, `practice-${ROOM_OF[a.attr]}`) ? ROOM_GAIN : 1), energy: style.energy };
}

/** Sends these trainees to the same room today (by hand: the plan comes back tomorrow). */
export function trainTogether(state: GameState, ids: string[], attr: Attr): GameState {
  const room = ROOM_OF[attr];
  if (restDay(state) || ids.length < GROUP_MIN || roomInWorks(state, room) || ids.length > roomSeats(state, room)) return state;
  const next = clone(state);
  for (const t of next.trainees) if (ids.includes(t.id) && t.activity.kind !== "job" && !offToday(next, t.id)) { t.activity = { kind: "group", attr }; keepToday(next, t.id); }
  if (next.weekStartDay === null) next.weekStartDay = next.day;
  return next;
}

/* ------------------------------------------------------------------ */
/* Harmony and chemistry                                               */
/* ------------------------------------------------------------------ */

/**
 * Checked with scripts/monster-stage-sim.mjs. The balanced player (one group day a week, dance room renovated
 * in about 6 of 10 games, café night on Fridays) has 54 to 55 at the end of June (p10 36, p90 74) and about
 * 76 in late November. `session` 1.4 -> 1.3 and the new `ease`: without it anybody could reach 100 in two
 * months of group training, and one good week was worth the same with strangers and with old friends.
 */
export const HARMONY = {
  start: 10,
  /** A day together, when the whole roster is in the room; fewer people, less gain. */
  session: 1.3,
  click: 0.25,
  clash: -0.2,
  /** The better they know each other, the less one more day adds: gains are worth (1 - harmony / ease). */
  ease: 130,
  /** Per day without any session in the last `coldAfter` days (never below `start`). */
  cold: -0.25,
  coldAfter: 7,
  /** Per day while the average mood is under `lowMood`. */
  sad: -0.3,
  lowMood: 40,
  leaves: -6,
  /** Points on every evaluation score at harmony 100, and the bonus on a stage score (a factor). */
  evalPoints: 5,
  stage: 0.04,
  /** Days between two pair moments, and the chance on a day when a known pair trained together. */
  momentEvery: 7,
  momentChance: 0.5,
  /** The moment leaves the screen by itself after this many days. */
  momentDays: 2,
} as const;

export const harmonyOf = (s: GameState) => s.harmony ?? HARMONY.start;
/** 0..1. The harmony everybody starts with is worth nothing, so a player who ignores all this plays the old game. */
const harmonyShare = (s: GameState) => Math.max(0, (harmonyOf(s) - HARMONY.start) / (100 - HARMONY.start));
export const harmonyBonus = (s: GameState) => Math.round(harmonyShare(s) * HARMONY.evalPoints * 10) / 10;

/** Adds (or takes) harmony, in place. Gains get smaller near the top. */
export function addHarmony(s: GameState, n: number) {
  const now = harmonyOf(s);
  const next = Math.max(0, Math.min(100, now + (n > 0 ? n * (1 - now / HARMONY.ease) : n)));
  s.harmony = Math.round(next * 100) / 100;
}

export function pairsOf(members: Trainee[]): GroupSession["pairs"] {
  const out: GroupSession["pairs"] = [];
  members.forEach((x, i) => members.slice(i + 1).forEach((y) => {
    const id = chemistryOf(traitsOf(x), traitsOf(y));
    if (id) out.push({ a: x.id, b: y.id, id, kind: CHEMISTRY[id].kind });
  }));
  return out;
}

/** Every pair of the agency the player already knows (both personalities revealed), and how many are still a secret. */
export function knownPairs(s: GameState) {
  const known = s.trainees.filter((t) => traitsRevealed(t, s.day));
  return { pairs: pairsOf(known), hidden: pairsOf(s.trainees).length - pairsOf(known).length };
}

const sessionWorth = (s: GameState, session: GroupSession) => {
  const share = session.members.length / Math.max(GROUP_MIN, s.trainees.length);
  const chem = session.pairs.reduce((sum, p) => sum + (p.kind === "click" ? HARMONY.click : HARMONY.clash), 0);
  return Math.max(0.1, HARMONY.session * share + chem);
};
/** What a session adds to harmony today, ready to show. */
export const sessionGain = (s: GameState, session: GroupSession) => Math.round(sessionWorth(s, session) * (1 - harmonyOf(s) / HARMONY.ease) * 100) / 100;

/** The sessions of the day that ended, and what a cold week or a sad house takes away (in place). */
export function harmonyDay(s: GameState, sessions: GroupSession[]) {
  if (sessions.length) {
    addHarmony(s, sessions.reduce((sum, x) => sum + sessionWorth(s, x), 0));
    s.lastSessionDay = s.day;
  } else if (harmonyOf(s) > HARMONY.start && s.day - (s.lastSessionDay ?? -HARMONY.coldAfter) >= HARMONY.coldAfter) {
    addHarmony(s, Math.max(HARMONY.cold, HARMONY.start - harmonyOf(s)));
  }
  if (s.trainees.length && s.trainees.reduce((sum, t) => sum + t.mood, 0) / s.trainees.length < HARMONY.lowMood) addHarmony(s, HARMONY.sad);
}

/** The event when the group reached a new level (or lost one) since `before`. */
export function harmonyNews(s: GameState, before: number): DayEvent[] {
  const [a, b] = [harmonyLevel(before), harmonyLevel(harmonyOf(s))];
  if (a === b) return [];
  const rank = (id: typeof a) => HARMONY_LEVELS.findIndex((l) => l.id === id);
  return [{ key: rank(b) > rank(a) ? "eventHarmonyUp" : "eventHarmonyDown", vars: { level: b } }];
}

/** The five little scenes of each kind take turns before one repeats. */
export const MOMENT_VERSIONS = 5;

/** Now and then a pair the player already knows has a moment in the practice room (in place). */
export function pairMoment(s: GameState, sessions: GroupSession[]) {
  if (s.moment && s.day - s.moment.day >= HARMONY.momentDays) s.moment = null;
  const known = new Map(s.trainees.filter((t) => traitsRevealed(t, s.day)).map((t) => [t.id, t.name]));
  const pairs = sessions.flatMap((x) => x.pairs.filter((p) => known.has(p.a) && known.has(p.b)).map((p) => ({ ...p, attr: x.attr })));
  if (!pairs.length || s.day - (s.lastMomentDay ?? -HARMONY.momentEvery) < HARMONY.momentEvery || rng(s) >= HARMONY.momentChance) return;
  const pair = pick(s, pairs), key = `moment:${pair.kind}`, used = s.scenesUsed?.[key] ?? [];
  const version = pick(s, Array.from({ length: MOMENT_VERSIONS }, (_, i) => i).filter((i) => !used.includes(i)));
  s.scenesUsed = { ...s.scenesUsed, [key]: used.length + 1 >= MOMENT_VERSIONS ? [version] : [...used, version] };
  const vars = { n: known.get(pair.a)!, o: known.get(pair.b)! };
  s.moment = { ...vars, kind: pair.kind, version, day: s.day };
  s.lastMomentDay = s.day;
  s.log.unshift({ day: s.day, key: "logSession", vars: { ...vars, attr: pair.attr } });
  if (pair.kind === "click") remember(s, "firstClick", [pair.a, pair.b].map((id) => s.trainees.find((t) => t.id === id)!));
}

/** Someone left the agency: the group feels it, and her week goes with her (in place; call it once she is off the list). */
export function traineeLeft(s: GameState, gone: { id: string; name: string }) {
  addHarmony(s, HARMONY.leaves);
  if (s.moment && [s.moment.n, s.moment.o].includes(gone.name)) s.moment = null;
  if (!s.routine) return;
  const own = { ...s.routine.own }, byHand = { ...s.routine.byHand };
  delete own[gone.id];
  delete byHand[gone.id];
  s.routine = { ...s.routine, own, byHand };
}

/* ------------------------------------------------------------------ */
/* What all of it is worth on stage and in the evaluations             */
/* ------------------------------------------------------------------ */

/** Points added to a monthly evaluation score: harmony for everybody, the choreographer on dance. */
export const evalBoost = (s: GameState, type: string) => harmonyBonus(s) + (type === "dance" ? staffPower(s, "choreographer") : 0);

/** Points of the finished studio on every song: they have already heard themselves on record. */
export const STUDIO_STAGE = 2;

/**
 * Harmony, team and studio on a stage score. They count as preparation (stageResult puts them under the
 * performance), so training stays the base and playing well is still worth at most the same share.
 */
export function stageBoost(s: GameState, song: string) {
  return {
    factor: 1 + harmonyShare(s) * HARMONY.stage,
    points: staffPower(s, "producer") + (song === "dance" ? staffPower(s, "choreographer") : 0) + (hasRoom(s, "studio") ? STUDIO_STAGE : 0),
  };
}
