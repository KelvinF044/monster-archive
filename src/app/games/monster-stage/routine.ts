/**
 * Package P2, routine: the weekly planner, training together, and harmony. Pure rules, no text
 * (texts: content/facilities-copy.ts). The day loop in engine.ts calls these; screens read them.
 *
 * With a plan, every morning each trainee gets the block of that weekday (applyPlan). Something the
 * player changes by hand counts only for that day. Without a plan nothing changes: activities last
 * until the player picks another one, exactly as before.
 */

import { canTakeJob, clone, dateOf, jobWouldExhaust, traitsOf, traitsRevealed, type Activity, type Attr, type GameState, type JobOffer, type TeacherRole, type Trainee } from "./engine.ts";
import { CHEMISTRY, chemistryOf, type ChemistryId, type PlannerPreset } from "./content/facilities-copy.ts";
import { roomInWorks, roomSeats } from "./facilities.ts";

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
  return [train(a), train(b), group("dance"), train(a), rest, job, train(c)];
}

/** Saves the week of the whole group (traineeId null) or of one trainee. `week` null = she goes back to the group's / no plan. */
export function setWeek(state: GameState, traineeId: string | null, week: WeekPlan | null): GameState {
  const next = clone(state);
  const r = { ...routineOf(next), own: { ...routineOf(next).own } };
  if (traineeId === null) r.group = week;
  else if (week) r.own[traineeId] = week;
  else delete r.own[traineeId];
  next.routine = r;
  // From today: whoever was not moved by hand follows the new week at once.
  return applyPlan(next, next.day);
}

export type PlanWarning = { id: "noRest" | "allRest" } | { id: "evaluation"; weekday: number } | { id: "noTeacher"; weekday: number; attr: TeacherRole } | { id: "roomFull"; weekday: number; attr: Attr };

const activityOf = (s: GameState, t: Trainee, block: PlanBlock): Activity | { kind: "offer"; job: JobOffer } => {
  if (block.kind === "job") {
    const job = s.jobs.filter((j) => canTakeJob(t, j) && !jobWouldExhaust(t, j)).sort((a, b) => b.pay / b.days - a.pay / a.days)[0];
    return job ? { kind: "offer", job } : { kind: "rest" };
  }
  return { ...block };
};

/** Puts everybody on the block of `day` (in place, returns the same state). Trainees on a job or moved by hand today stay. */
export function applyPlan(s: GameState, day: number): GameState {
  const r = routineOf(s), weekday = weekdayOf(day);
  for (const t of s.trainees) {
    if (t.activity.kind === "job" || r.byHand[t.id] === day) continue;
    const week = planOf(s, t.id);
    if (!week) continue;
    const next = activityOf(s, t, week[weekday]);
    if (next.kind === "offer") {
      s.jobs = s.jobs.filter((j) => j.id !== next.job.id);
      s.activeJobs = [...(s.activeJobs ?? []), next.job];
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

/** Sends these trainees to the same room today (by hand: the plan comes back tomorrow). */
export function trainTogether(state: GameState, ids: string[], attr: Attr): GameState {
  const room = ROOM_OF[attr];
  if (ids.length < GROUP_MIN || roomInWorks(state, room) || ids.length > roomSeats(state, room)) return state;
  const next = clone(state);
  const r = { ...routineOf(next), byHand: { ...routineOf(next).byHand } };
  for (const t of next.trainees) if (ids.includes(t.id) && t.activity.kind !== "job") { t.activity = { kind: "group", attr }; r.byHand[t.id] = next.day; }
  next.routine = r;
  if (next.weekStartDay === null) next.weekStartDay = next.day;
  return next;
}

/* ------------------------------------------------------------------ */
/* Harmony and chemistry                                               */
/* ------------------------------------------------------------------ */

/** First version, to be tuned with the simulator (goal: 45 to 60 at the end of June, 70 to 85 in November for a careful player). */
export const HARMONY = {
  start: 10,
  /** A day together, when the whole roster is in the room; fewer people, less gain. */
  session: 1.4,
  click: 0.25,
  clash: -0.2,
  /** Per day without any session in the last `coldAfter` days. */
  cold: -0.25,
  coldAfter: 7,
  /** Per day while the average mood is under `lowMood`. */
  sad: -0.3,
  lowMood: 40,
  leaves: -6,
  /** Points on every evaluation score at harmony 100, and the bonus on a stage score (a factor). */
  evalPoints: 5,
  stage: 0.04,
} as const;

export const harmonyOf = (s: GameState) => s.harmony ?? HARMONY.start;
export const harmonyBonus = (s: GameState) => Math.round((harmonyOf(s) / 100) * HARMONY.evalPoints * 10) / 10;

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

/** What a session adds to harmony. */
export function sessionGain(s: GameState, session: GroupSession) {
  const share = session.members.length / Math.max(GROUP_MIN, s.trainees.length);
  const chem = session.pairs.reduce((sum, p) => sum + (p.kind === "click" ? HARMONY.click : HARMONY.clash), 0);
  return Math.max(0.1, HARMONY.session * share + chem);
}
