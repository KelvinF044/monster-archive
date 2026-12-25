/**
 * Fase 1 (Pré-Debut, Jan to Nov 2023), part 1: the move from Fase 0 and the monthly evaluation.
 * Each month's last day the trainees perform for a panel (Han Seol and the teachers), get a score,
 * a grade and a place in the internal ranking. Effects are balanced: the winner feels pressure,
 * the last place gets determination.
 */

import {
  ATTRS, ECONOMY, NEWS_DAY, RANKS, advanceDay, auditionLocked, between, clone, dateOf, loanInstallment, traitsOf,
  type Attr, type AuditionKind, type GameState, type Rank, type Trainee,
} from "./engine.ts";
import { isPhase2Scene } from "./content/scenes.ts";
import { fanGain } from "./facilities.ts";
import { debutMark } from "./debut.ts";
import { isDebuted, launchOf } from "./launch.ts";
import { isMeetingDay, meetingMark } from "./meeting.ts";
import { rememberEvaluation } from "./memories.ts";
import { tellEvaluation } from "./phone.ts";
import { finalNight, nextFinalDay, debutOf, missingGoal } from "./final.ts";
import { dueScene, evalPending, formationPoints, judged, lastDayOfMonth, newsDay, openPlot, openScene } from "./plot.ts";
import { reconcile } from "./popularity.ts";
import { promoDone, promoMark } from "./promo.ts";
import { evalBoost, stageBoost } from "./routine.ts";
import { INVITE_DAY, SHOWCASE_DAY, VANTA_DAY, phase1Event, stageResult, streetDay, type Song } from "./phase0.ts";
import { HYPE, addHype, ownSong, roadOpen } from "./road.ts";
import type { StagePerformance } from "./stage/contract.ts";

export const PHASE1_START_DAY = 92; // 1 Jan 2023
export const EVAL_GOAL = 6;
export const TEAM_GOAL_P1 = 7;

export type EvalType = "vocal" | "dance" | "rap" | "free";
export const EVAL_ATTRS: Record<Exclude<EvalType, "free">, [Attr, Attr]> = {
  vocal: ["vocal", "charisma"],
  dance: ["dance", "visual"],
  rap: ["rap", "variety"],
};

export type EvalEntry = {
  traineeId: string;
  type: EvalType;
  score: number;
  grade: Rank;
  place: number;
  /** Place in the previous evaluation, when she took part in it. */
  prevPlace?: number;
  /** Comment version, picked when the result is made. */
  line: number;
};

/**
 * P4: before the judges, three of them may sing one song on the Stage (optional, once a month). The
 * performance replaces the luck of the day for the three; everybody else is judged as always.
 */
export type EvalStage = { trio: string[]; song: Song; /** The group's own song (road.ts). */ own?: boolean; performance: StagePerformance; killing?: string };

/** Everybody's type and, when they sang first, the song. A plain list of types is an evaluation without a song. */
export type EvalPlan = { types: Record<string, EvalType>; stage?: EvalStage };

export type EvalRecord = {
  /** P4: the song of the month, when there was one, and the hype it brought. */
  stage?: EvalStage & { score: number; grade: Rank; hype: number };
  month: string; // "2023-01"
  day: number;
  entries: EvalEntry[];
  average: number;
  grade: Rank;
  fame: number;
  fans: number;
  /** R4: id of the first place, who got the "trainee of the month" mood bonus (TRAINEE_OF_MONTH_MOOD). */
  traineeOfMonthId?: string;
};

/**
 * R4 · trainee of the month: the first place gets this much extra mood on top of the winner's +10
 * (small on purpose: the winner also feels pressure for 7 days).
 */
export const TRAINEE_OF_MONTH_MOOD = 5;

const GRADE_MIN: Record<Rank, number> = { D: 0, C: 30, B: 42, A: 54, S: 66, SS: 78 };
export const gradeOf = (score: number): Rank => [...RANKS].reverse().find((r) => score >= GRADE_MIN[r]) ?? "D";

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));
const monthKey = (day: number) => dateOf(day).toISOString().slice(0, 7);
const isLastDayOfMonth = lastDayOfMonth;

/** The performance that suits her best: the type whose two attributes average highest. */
export function bestType(t: Trainee): EvalType {
  const types = Object.keys(EVAL_ATTRS) as Exclude<EvalType, "free">[];
  return types.reduce((a, b) => (typeScore(t.attrs, b) > typeScore(t.attrs, a) ? b : a));
}

function typeScore(attrs: Record<Attr, number>, type: EvalType) {
  if (type === "free") return (ATTRS.reduce((s, a) => s + attrs[a], 0) / ATTRS.length) * 1.06;
  const [a, b] = EVAL_ATTRS[type];
  return attrs[a] * 0.6 + attrs[b] * 0.4;
}

/** What her own training is worth before stage luck. The agency's part comes on top: see forecastScore. */
export function expectedScore(t: Trainee, type: EvalType) {
  const tr = traitsOf(t);
  const form = 0.75 + (t.energy / 100) * 0.15 + (t.mood / 100) * 0.1;
  const nerves = tr.includes("shy") ? 0.92 : 1;
  const shine = tr.includes("natural") ? 1.08 : 1;
  const care = tr.includes("perfectionist") ? 1.03 : 1;
  const fight = tr.includes("competitive") ? 1.04 : 1;
  return typeScore(t.attrs, type) * form * nerves * shine * care * fight;
}

/** What she would score before stage luck, with the group's harmony and the choreographer: the hint on the setup screen. */
export const forecastScore = (s: GameState, t: Trainee, type: EvalType) => clamp(expectedScore(t, type) + evalBoost(s, type));

export const isPhase1 = (s: GameState) => (s.phase ?? 0) >= 1;

/** Start Fase 1 after the Fase 0 closing news. */
export function startPhase1(state: GameState): GameState {
  // Play the days up to 1 January normally (bills included), then open the Fase 1 scene.
  let next = clone(state);
  next.step = "hub";
  while (next.day < PHASE1_START_DAY) next = advanceDay(next).state;
  next.phase = 1;
  next.seen = [...next.seen, "phase1"];
  openPlot(next);
  openScene(next, "newYear");
  return next;
}

/** Called after every day of Fase 1: the news, then what stops the clock today (final evaluation, a dated scene or the monthly evaluation). */
export function phase1Tick(state: GameState): GameState {
  if (!isPhase1(state) || state.step !== "hub") return state;
  const next = clone(state);
  newsDay(next);
  if (finalNight(next)) return next;
  const scene = dueScene(next);
  // A trainee event of today is answered first; the evaluation of the month never waits.
  // The ones of Fase 2 don't wait either: most of them belong to one evening.
  if (scene && (!next.event || isLastDayOfMonth(next.day) || isPhase2Scene(scene))) openScene(next, scene);
  else if (evalPending(next)) Object.assign(next, { step: "eval-setup", event: null, proposal: null, suggestion: null });
  else if (!scene && eventsOpen(next)) phase1Event(next);
  return next;
}
/** Everyday life goes on until the debut; its last two days belong to the seven. Some days after it, life comes back with other stories, never on a day of the group. */
const eventsOpen = (s: GameState) => { const debut = debutOf(s); return isDebuted(s) ? s.day >= launchOf(s)!.day + EVENTS_BACK && !promoDone(s) && !isMeetingDay(s, s.day) : !(debut && s.day >= debut.date - 2); };
const EVENTS_BACK = 4;

/** Days left until the next evaluation (0 = today). */
export function daysToEval(state: GameState) {
  let d = state.day;
  while (!isLastDayOfMonth(d)) d += 1;
  return d - state.day;
}

const PRIZE: Record<Rank, { fame: number; fans: number }> = {
  D: { fame: 0, fans: 0 }, C: { fame: 2, fans: 10 }, B: { fame: 4, fans: 30 },
  A: { fame: 7, fans: 60 }, S: { fame: 11, fans: 120 }, SS: { fame: 16, fans: 220 },
};

/** Luck of the day of whoever just walks in front of the judges. */
export const EVAL_LUCK = [0.94, 1.06] as const;
/**
 * P4: what a song is worth instead of that luck: exactly the same range, from every note missed to every note
 * perfect, and the automatic mode (accuracy 0.5) in the middle. Training stays the base.
 */
export const evalStageFactor = (accuracy: number) => EVAL_LUCK[0] + (EVAL_LUCK[1] - EVAL_LUCK[0]) * clamp(accuracy, 0, 1);
export const EVAL_TRIO = 3;
/** The song before the judges: once a month (a month has one evaluation), with three people, once the road is open. */
export const evalStageOpen = (s: GameState) => s.step === "eval-setup" && roadOpen(s) && judged(s).length >= EVAL_TRIO;

function validStage(s: GameState, stage: EvalStage | undefined): EvalStage | null {
  if (!stage || !evalStageOpen(s) || new Set(stage.trio).size !== EVAL_TRIO || !stage.trio.every((id) => judged(s).some((t) => t.id === id))) return null;
  const ours = stage.own ? ownSong(s) : null;
  return { trio: [...stage.trio], song: ours?.style ?? stage.song, ...(ours ? { own: true } : {}), performance: stage.performance, ...(stage.killing ? { killing: stage.killing } : {}) };
}

export function runEvaluation(state: GameState, plan: Record<string, EvalType> | EvalPlan, lines: number): GameState {
  const next = clone(state);
  const { types, stage: asked } = (typeof plan.types === "object" ? plan : { types: plan }) as EvalPlan;
  const stage = validStage(state, asked);
  // The song has its own score, with who they are before the judges take their energy.
  const song = stage && stageResult(next.trainees.filter((t) => stage.trio.includes(t.id)), stage.song, stage.performance.accuracy, { ...stageBoost(next, stage.song), extra: stage.own ? formationPoints(next, stage.trio) : 0 });
  const last = (next.evals ?? [])[0];
  // After the debut the places are only among the reserves: the ones from before don't compare.
  const prev = isDebuted(next) && last && last.day <= launchOf(next)!.day ? undefined : last;
  const scored = judged(next).map((t) => {
    const type = types[t.id] ?? bestType(t);
    // The dice roll for everybody, song or not: the rest of the game does not change with it.
    const luck = between(next, ...EVAL_LUCK), factor = stage?.trio.includes(t.id) ? evalStageFactor(stage.performance.accuracy) : luck;
    const score = Math.round(clamp(expectedScore(t, type) * factor + evalBoost(next, type)));
    return { t, type, score };
  }).sort((a, b) => b.score - a.score);

  const entries: EvalEntry[] = scored.map(({ t, type, score }, i) => ({
    traineeId: t.id, type, score, grade: gradeOf(score), place: i + 1,
    prevPlace: prev?.entries.find((e) => e.traineeId === t.id)?.place,
    line: Math.floor(between(next, 0, lines - 0.001)),
  }));

  // Balanced effects: everyone spends energy on stage; the winner shines but feels pressure,
  // the last place is upset but comes back determined.
  for (const { t } of scored) t.energy = clamp(t.energy - 10);
  const n = scored.length;
  scored.forEach(({ t }, i) => {
    if (i === 0) { t.mood = clamp(t.mood + 10 + TRAINEE_OF_MONTH_MOOD); t.pressureUntil = next.day + 7; }
    else if (n >= 3 && i === n - 1) { t.mood = clamp(t.mood - 10); t.driveUntil = next.day + 14; }
    else if (i < n / 2) t.mood = clamp(t.mood + 5);
  });

  const average = Math.round(scored.reduce((s, x) => s + x.score, 0) / Math.max(1, n));
  const grade = gradeOf(average);
  const prize = { fame: PRIZE[grade].fame, fans: fanGain(next, PRIZE[grade].fans) };
  next.fame = clamp(next.fame + prize.fame, 0, 1000);
  next.fans += prize.fans;
  reconcile(next);

  // Someone filmed the song from the door.
  const leaked = song ? addHype(next, HYPE.evaluation[song.grade], !isDebuted(next)) : 0;
  const top = scored[0]?.t;
  const record: EvalRecord = {
    month: monthKey(next.day), day: next.day, entries, average, grade, fame: prize.fame, fans: prize.fans,
    ...(top ? { traineeOfMonthId: top.id } : {}), ...(stage && song ? { stage: { ...stage, score: song.score, grade: song.grade, hype: leaked } } : {}),
  };
  next.evals = [record, ...(next.evals ?? [])];
  next.step = "eval-result";
  next.log.unshift({ day: next.day, key: "logEval", vars: { grade, score: average } });
  if (top) next.log.unshift({ day: next.day, key: "logTraineeOfMonth", vars: { name: top.name } });
  const order = scored.map((x) => x.t);
  rememberEvaluation(next, order, entries.map((e) => e.grade), grade);
  tellEvaluation(next, order);
  return next;
}

/* ------------------------------------------------------------------ */
/* R4 · "Next 7 days" strip                                            */
/* ------------------------------------------------------------------ */

export type DayMarkerKind = "eval" | "final" | "installment" | "story" | "showcase" | "audition" | "street"
  /** Fase 2: the debut single and the music video are ready, a teaser goes out, and the night of the debut. */
  | "single" | "video" | "teaser" | "debut"
  /** Package 4: the shows and the autographs of this week, and the debut of NOCTYRA. */
  | "show" | "signing" | "noctyra"
  /** Package 5: the meeting with the fan club. */
  | "meeting";
export type DayMarker = { kind: DayMarkerKind; audition?: AuditionKind; scene?: "vanta" | "invite" | "news" };
export type UpcomingDay = { day: number; offset: number; markers: DayMarker[] };

/**
 * What is known to happen today and in the next days (count = 7: today + 6), for the HUD strip:
 * the final evaluation (P5, always first), monthly evaluation (Fase 1, last day of the month), loan installment (on the 1st, once repayment
 * started), known story scenes (Vanta day 30, invite day 60, showcase day 80, YG news day 90) and
 * the day an audition's cooldown ends (only kinds that are not locked by the story) and the day the
 * street stage opens again.
 * Pure: reads the state, changes nothing. Events and job offers are random, so they are not shown.
 */
export function upcomingDays(state: GameState, count = 7): UpcomingDay[] {
  const out: UpcomingDay[] = [];
  const phase0 = !isPhase1(state) && !state.phaseDone;
  for (let offset = 0; offset < count; offset += 1) {
    const day = state.day + offset;
    const markers: DayMarker[] = [];
    const final = isPhase1(state) && !debutOf(state) && state.trainees.length > 0 && nextFinalDay(state) === day;
    // A final evaluation takes the place of the monthly one; when it is going to be postponed, the monthly one still happens.
    if (isPhase1(state) && isLastDayOfMonth(day) && (judged(state, day).length > 0 || !state.trainees.length) && !(final && !missingGoal(state)) && !(state.evals ?? []).some((e) => e.month === monthKey(day))) markers.push({ kind: "eval" });
    if (final) markers.unshift({ kind: "final" });
    for (const kind of [...debutMark(state, day), ...promoMark(state, day), ...meetingMark(state, day)]) markers.unshift({ kind });
    if (dateOf(day).getUTCDate() === 1 && offset > 0 && loanInstallment(state, day) > 0) markers.push({ kind: "installment" });
    if (phase0) {
      if (day === Math.max(VANTA_DAY, state.day) && !state.seen.includes("vanta") && state.trainees.length >= 2 && day >= VANTA_DAY) markers.push({ kind: "story", scene: "vanta" });
      if (day === Math.max(INVITE_DAY, state.day) && day >= INVITE_DAY && !state.seen.includes("invite")) markers.push({ kind: "story", scene: "invite" });
      if (day === Math.max(SHOWCASE_DAY, state.day) && day >= SHOWCASE_DAY && !state.seen.includes("showcase")) markers.push({ kind: "showcase" });
      if (day === NEWS_DAY) markers.push({ kind: "story", scene: "news" });
    }
    for (const kind of ["local", "national", "global"] as AuditionKind[]) {
      const ends = state.auditionCooldown[kind];
      // The lock check uses the future day, with money ignored (it may change by then).
      const future = { ...state, day, money: Math.max(state.money, ECONOMY.auditionCost[kind]) };
      if (ends === day && offset > 0 && auditionLocked(kind, future) === null) markers.push({ kind: "audition", audition: kind });
    }
    if (day === streetDay(state)) markers.push({ kind: "street" });
    out.push({ day, offset, markers });
  }
  return out;
}
