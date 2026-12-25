/**
 * Fase 0 content on top of the core rules: small events with two choices, the mid-phase story
 * beats (rival offer on day 30, showcase invite on day 60) and the December showcase (day 80).
 * Everything here is fictional.
 */

import {
  ATTRS, M, RANKS, clone, int, pick, rankOf, reserveIds, trainedAttr, traitsOf,
  type Attr, type GameState, type Rank, type Trainee,
} from "./engine.ts";
import { theSeven } from "./debut.ts";
import { fanGain, hasRoom } from "./facilities.ts";
import { pinStreet } from "./fanwall.ts";
import { isDebuted } from "./launch.ts";
import { remember, rememberStage } from "./memories.ts";
import { tellBirthday, tellGoodbye, tellRefusal, tellStage } from "./phone.ts";
import { reconcile } from "./popularity.ts";
import { stagesDone } from "./promo.ts";
import { keepToday, stageBoost, traineeLeft } from "./routine.ts";
import type { StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY, STAGE_BASE, stageFactor } from "./stage/judge.ts";
import { PHASE1_EVENTS, type Phase1EventId } from "./content/phase1-events.ts";
import { PHASE2_EVENTS, PHASE2_EVENT_LIST, isPhase2Event, type Phase2EventId } from "./content/phase2-events.ts";
import { SCENE_WINDOW, applyEffect, formationPoints, openScene, sceneDone } from "./plot.ts";
import { roadDice, streetHype, videoOf } from "./road.ts";

export const VANTA_DAY = 30;
export const INVITE_DAY = 60;
export const SHOWCASE_DAY = 80;
export const TEAM_GOAL = 5;
/**
 * Etapa R3 · decision 1a: the Fase 0 goal also asks for fans by the closing news (day 90), so it is
 * no longer met just by waiting. Shown in the Goals tab next to the team and the showcase.
 * Etapa R4: 1600 -> 1350, because before the YG news only local auditions (weaker trainees, who
 * reach fewer job offers) are open; the balanced player met the goal 60% of the time with 1600.
 * Palco: 1350 -> 1700, together with street stages that bring a visible number of fans (a stage the
 * player performed must feel worth it). Balanced player on day 90: p10 1573, p25 1813, median 2165.
 * Package P2: 1700 -> 1750. A weekly plan keeps the job board busier and the group in better shape, about
 * +100 fans by day 90. Balanced player (2000 games): 86% with the plan, 81% without it.
 */
export const PHASE0_FANS_GOAL = 1750;

/** The three parts of the Fase 0 goal, for the Goals tab and the simulator. */
export function phase0Goals(state: GameState) {
  return {
    team: { done: state.trainees.length >= TEAM_GOAL, current: state.trainees.length, target: TEAM_GOAL },
    showcase: { done: state.seen.includes("showcase") },
    fans: { done: state.fans >= PHASE0_FANS_GOAL, current: state.fans, target: PHASE0_FANS_GOAL },
  };
}

export function phase0GoalMet(state: GameState) {
  const g = phase0Goals(state);
  return g.team.done && g.showcase.done && g.fans.done;
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export type Phase0EventId =
  | "homesick" | "solo" | "cover" | "cold" | "birthday" | "scout" | "lateNight" | "chicken" | "fanLetter" | "vanta";
/** P5: eight more in Fase 1, and ten of the seven after the debut. Their effects are data (content/phase1-events.ts, content/phase2-events.ts), applied by plot.ts. */
export type EventId = Phase0EventId | Phase1EventId | Phase2EventId;
export const isPhase1Event = (id: EventId): id is Phase1EventId => Object.hasOwn(PHASE1_EVENTS, id);

/** Each choice: what happens. Text lives in copy.ts (events.<id>). */
type Effect = (s: GameState, t: Trainee, other?: Trainee) => void;

const add = (t: Trainee, key: "energy" | "mood", n: number) => { t[key] = Math.max(0, Math.min(100, t[key] + n)); };
const boost = (t: Trainee, attr: Attr, n: number) => { t.attrs[attr] = Math.min(100, Math.round((t.attrs[attr] + n) * 10) / 10); };

const training = (t: Trainee): Attr | null => trainedAttr(t.activity);
const restToday = (s: GameState, t: Trainee) => { if (training(t)) { t.activity = { kind: "rest" }; keepToday(s, t.id); } };

/**
 * Every choice has an upside and a cost (money, energy, mood, training time or a rival's grudge).
 * The texts that explain them live in events-copy.ts.
 */
export const EVENT_CHOICES: Record<Phase0EventId, [Effect, Effect]> = {
  homesick: [
    (s, t) => { add(t, "mood", 25); add(t, "energy", 20); restToday(s, t); },
    (_s, t) => { add(t, "mood", traitsOf(t).includes("hardworking") ? 4 : -4); add(t, "energy", -5); boost(t, training(t) ?? weakest(t), 1); },
  ],
  solo: [
    (_s, t, o) => { add(t, "mood", 15); boost(t, "vocal", 1); if (o) add(o, "mood", -12); },
    (_s, t, o) => { for (const x of [t, o]) if (x) { boost(x, "vocal", 1.5); boost(x, "dance", 1.5); add(x, "energy", -12); add(x, "mood", -2); } },
  ],
  cover: [
    (s, t) => { s.money -= 1 * M; s.fans += fanGain(s, int(s, 40, 120) * (traitsOf(t).includes("natural") ? 2 : 1)); add(t, "mood", 10); add(t, "energy", -12); boost(t, "charisma", 0.5); },
    (_s, t) => { add(t, "mood", -8); add(t, "energy", 10); },
  ],
  cold: [
    (s, t) => { s.money -= 0.5 * M; add(t, "energy", 30); restToday(s, t); },
    (_s, t) => { add(t, "energy", -20); add(t, "mood", traitsOf(t).includes("competitive") ? 8 : -4); boost(t, training(t) ?? weakest(t), 1); },
  ],
  birthday: [
    (s) => { s.money -= 2 * M; for (const x of s.trainees) { add(x, "mood", 12); add(x, "energy", -8); } },
    (s, t) => { s.money -= 0.1 * M; add(t, "mood", 15); for (const x of s.trainees) if (x.id !== t.id) add(x, "mood", -2); },
  ],
  scout: [
    (s, t) => { s.money += 3 * M; s.fans += fanGain(s, 30); add(t, "energy", -15); boost(t, "visual", 1); restToday(s, t); },
    (_s, t) => { add(t, "mood", -5); add(t, "energy", 5); boost(t, training(t) ?? weakest(t), 0.8); },
  ],
  lateNight: [
    (_s, t) => { boost(t, weakest(t), 2.5); add(t, "energy", -15); add(t, "mood", 6); },
    (_s, t) => { add(t, "energy", 15); add(t, "mood", -3); },
  ],
  chicken: [
    (s) => { s.money -= 0.3 * M; for (const x of s.trainees) { add(x, "mood", 8); boost(x, "visual", -0.5); } },
    (s) => { for (const x of s.trainees) { add(x, "mood", -5); add(x, "energy", 5); boost(x, "visual", 0.5); } },
  ],
  fanLetter: [
    (_s, t) => { add(t, "mood", 18); boost(t, "charisma", 1); },
    (s, t) => { add(t, "mood", 8); add(t, "energy", -8); s.fans += fanGain(s, 25); },
  ],
  vanta: [
    (s, t) => {
      s.money += 60 * M;
      s.trainees = s.trainees.filter((x) => x.id !== t.id);
      traineeLeft(s, t);
      for (const x of s.trainees) add(x, "mood", -12);
      s.log.unshift({ day: s.day, key: "logVantaSold", vars: { name: t.name } });
    },
    (s, t) => {
      add(t, "mood", 25);
      for (const x of s.trainees) add(x, "mood", 6);
      s.fame += 3;
      // Vanta takes revenge: the best offer on the table disappears.
      const best = [...s.jobs].sort((a, b) => b.pay - a.pay)[0];
      if (best) s.jobs = s.jobs.filter((j) => j.id !== best.id);
      s.seen = [...s.seen, "vantaGrudge"];
      s.log.unshift({ day: s.day, key: "logVantaKept", vars: { name: t.name } });
    },
  ],
};

function weakest(t: Trainee): Attr {
  return ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
}

const RANDOM_EVENTS: Phase0EventId[] = ["homesick", "solo", "cover", "cold", "birthday", "scout", "lateNight", "chicken", "fanLetter"];

/** The Fase 1 events that can happen today, each with who may be in it (content/phase1-events.ts says the conditions in words). */
function phase1Events(s: GameState, free: Trainee[]): { id: Phase1EventId; pairs: Trainee[][] }[] {
  const pairs = free.flatMap((a) => free.filter((b) => b.id !== a.id).map((b) => [a, b])), alone = free.map((t) => [t]);
  const who: Record<Phase1EventId, Trainee[][]> = {
    languageClass: pairs.filter(([a, b]) => a.origin !== b.origin),
    cafeCook: hasRoom(s, "cafe") ? alone : [],
    danceClub: alone.filter(([t]) => videoOf(s, t.id)?.out),
    pinkLaundry: pairs,
    bathroomLine: s.trainees.length >= 5 && !hasRoom(s, "dorm") ? pairs : [],
    bakeryCat: alone,
    impression: s.teachers.some((x) => x.role === "dance") ? alone : [],
    missingHoodie: pairs,
  };
  return (Object.keys(PHASE1_EVENTS) as Phase1EventId[]).filter((id) => who[id].length).map((id) => ({ id, pairs: who[id] }));
}

/** Fase 1: how many of the last events are kept out of the draw, and the days from one to the next. */
const EVENT_MEMORY = 6;
export const PHASE1_EVENT_GAP = 10;

/** After the debut: only the ten of the seven, with whoever of them is at home. The conditions are in content/phase2-events.ts, in words. */
function phase2Event(s: GameState): GameState["event"] {
  const free = theSeven(s).filter((t) => t.activity.kind !== "job"), backstage = stagesDone(s) > 1;
  const fits = (id: Phase2EventId) => free.length > (PHASE2_EVENTS[id].other ? 1 : 0) && (id !== "teachReserve" || reserveIds(s).length > 0) && (id !== "nameTag" || (backstage && Boolean(s.road?.groupName))) && (id !== "vanWindow" || backstage);
  const recent = s.seen.filter((k) => k.startsWith("ev:")).slice(-EVENT_MEMORY), all = PHASE2_EVENT_LIST.filter(fits), unseen = all.filter((id) => !recent.includes(`ev:${id}`));
  if (!all.length) return null;
  const id = pick<Phase2EventId>(s, unseen.length ? unseen : all), t = pick(s, free), o = PHASE2_EVENTS[id].other ? pick(s, free.filter((x) => x !== t)) : undefined;
  return { id, traineeId: t.id, ...(o ? { otherId: o.id } : {}), day: s.day };
}

function rollEvent(s: GameState): GameState["event"] {
  if (isDebuted(s)) return phase2Event(s);
  const free = s.trainees.filter((t) => t.activity.kind !== "job");
  if (!free.length) return null;
  const shown = s.seen.filter((k) => k.startsWith("ev:")), last = shown.at(-1);
  // A trainee only has one birthday a year.
  const birthdayFree = free.filter((t) => s.day - (s.birthdays?.[t.id] ?? -999) >= 365);
  const options = RANDOM_EVENTS.filter((id) =>
    !(id === "solo" && free.length < 2) && !(id === "fanLetter" && s.fans < 20) && !(id === "birthday" && !birthdayFree.length) && last !== `ev:${id}`);
  // Fase 1 has its own events next to the old ones. In Fase 0 the list, and the dice, are exactly the same as before.
  const inPhase1 = (s.phase ?? 0) >= 1, more = inPhase1 ? phase1Events(s, free) : [], all: EventId[] = [...options, ...more.map((e) => e.id)];
  // Fase 1 lasts a year: what happened in the last weeks doesn't come back yet.
  const recent = inPhase1 ? shown.slice(-EVENT_MEMORY) : [], unseen = all.filter((e) => !recent.includes(`ev:${e}`));
  const id = pick<EventId>(s, unseen.length ? unseen : all), fresh = more.find((e) => e.id === id);
  if (fresh) { const [a, b] = pick(s, fresh.pairs); return { id, traineeId: a.id, ...(b ? { otherId: b.id } : {}), day: s.day }; }
  const t = pick(s, id === "birthday" ? birthdayFree : free);
  if (id === "birthday") s.birthdays = { ...s.birthdays, [t.id]: s.day };
  const other = id === "solo" ? pick(s, free.filter((x) => x.id !== t.id)) : undefined;
  return { id, traineeId: t.id, otherId: other?.id, day: s.day };
}

/** Which follow-up version to show: a random one not shown yet; once all were shown, the cycle restarts. */
export function nextVariant(state: GameState, key: string, count: number): number {
  const used = state.scenesUsed?.[key] ?? [];
  const open = Array.from({ length: count }, (_, i) => i).filter((i) => !used.includes(i));
  const pool = open.length ? open : Array.from({ length: count }, (_, i) => i).filter((i) => i !== used[used.length - 1]);
  return pool[Math.floor(Math.random() * pool.length)] ?? 0;
}

/** Remembers that this version was shown (in the save), so the others come first. */
export function markVariant(state: GameState, key: string, variant: number, count: number): GameState {
  const used = state.scenesUsed?.[key] ?? [];
  return { ...state, scenesUsed: { ...state.scenesUsed, [key]: used.length + 1 >= count ? [variant] : [...used, variant] } };
}

/** Events that become a photo and a message (package P3). `t` may have just left the agency. */
function storyMark(s: GameState, id: Phase0EventId, choice: 0 | 1, t: Trainee) {
  if (id === "birthday") { remember(s, "birthday", [t]); tellBirthday(s, t, choice === 0 ? "party" : "cake"); }
  if (id === "lateNight") remember(s, "lateNight", [t]);
  if (id !== "vanta") return;
  remember(s, "vanta", [t], { choice: choice === 0 ? "left" : "stayed" });
  if (choice === 0) tellGoodbye(s, t, true); else tellRefusal(s, t);
}

export function resolveEvent(state: GameState, choice: 0 | 1, variant = 0, variants = 1): GameState {
  const ev = state.event;
  if (!ev) return state;
  const next = clone(state);
  const t = next.trainees.find((x) => x.id === ev.traineeId);
  const o = next.trainees.find((x) => x.id === ev.otherId);
  const id = ev.id as EventId;
  // "Everybody" is the seven: the reserves aren't in these stories.
  if (t && isPhase2Event(id)) applyEffect(next, PHASE2_EVENTS[id].effects[choice], { t: t.id, o: o?.id }, theSeven(next).map((x) => x.id));
  else if (t && isPhase1Event(id)) applyEffect(next, PHASE1_EVENTS[id].effects[choice], { t: t.id, o: o?.id });
  else if (t) {
    EVENT_CHOICES[id as Phase0EventId][choice](next, t, o);
    storyMark(next, id as Phase0EventId, choice, t);
  }
  reconcile(next);
  next.event = null;
  next.seen = [...next.seen, `ev:${ev.id}`];
  return markVariant(next, `${ev.id}:${choice}`, variant, variants);
}

/* ------------------------------------------------------------------ */
/* Story ticks: called after every day.                                */
/* ------------------------------------------------------------------ */

/**
 * R4: a trainee event never lands on the same day as a teacher's training tip. When a tip came
 * today, the event (and the Vanta offer, which is one) waits for the next day.
 */
export function tipToday(s: GameState) {
  return s.lastSuggestionDay === s.day;
}

/** Remember the event's day and trainees, so the next tip skips them (see canBeSuggested). */
function markEvent(s: GameState) {
  if (!s.event) return;
  s.lastEventDay = s.day;
  s.lastEventTrainees = [s.event.traineeId, ...(s.event.otherId ? [s.event.otherId] : [])];
}

/**
 * An event of the trainees from Fase 1 on (in place; phase1Tick says which days are free for it). It has dice of its own: the
 * seed of the save stays where it was, so jobs, auditions and lessons are the same with or without it.
 */
export function phase1Event(s: GameState) {
  if (s.event || !s.trainees.length || s.day < (s.nextEventDay ?? 0) || tipToday(s)) return;
  const seed = s.seed;
  s.seed = Math.floor(roadDice(s, `event:${s.day}`)() * 2 ** 31);
  s.event = rollEvent(s);
  s.seed = seed;
  if (!s.event) return;
  markEvent(s);
  s.nextEventDay = s.day + PHASE1_EVENT_GAP;
}

/** 15 November 2022. A literal: this file is read while engine.ts is still loading. */
export const NAMES_DAY = 45;
/** After the news that closes the Fase: the evening of the same day, with something to do about it. Nobody here: straight to the end. */
export function openPosterNight(state: GameState): GameState {
  if (!state.trainees.length || sceneDone(state, "posterNight")) return { ...state, step: "phase-done", phaseDone: true };
  const next = clone(state);
  openScene(next, "posterNight");
  return next;
}

/** The dated story and the events of Fase 0. From Fase 1 on, phase1Tick takes over. */
export function storyTick(state: GameState): GameState {
  if (state.step !== "hub" || state.phaseDone) return state;
  const s = state;
  if (s.day >= VANTA_DAY && !s.seen.includes("vanta") && s.trainees.length >= 2) return tipToday(s) ? s : { ...s, step: "scene-vanta" };
  if (s.day >= INVITE_DAY && !s.seen.includes("invite")) return { ...s, step: "scene-invite" };
  // What everybody in K-pop was talking about in November (content/bm-scenes.ts). An event of the day is answered first.
  if (!s.event && s.day >= NAMES_DAY && s.day < NAMES_DAY + SCENE_WINDOW && s.trainees.length && !sceneDone(s, "twoNames")) { if (tipToday(s)) return s; const next = clone(s); openScene(next, "twoNames"); return next; }
  // With everyone away on jobs there is nobody to put on stage: the showcase waits a day.
  if (s.day >= SHOWCASE_DAY && s.seen.includes("invite") && !s.seen.includes("showcase") && s.trainees.some((t) => t.activity.kind !== "job")) return { ...s, step: "showcase-setup" };
  if (!s.event && s.trainees.length && s.day >= (s.nextEventDay ?? 8) && !tipToday(s)) {
    const next = clone(s);
    next.event = rollEvent(next);
    markEvent(next);
    // At most one trainee event per week.
    next.nextEventDay = next.day + 7;
    return next;
  }
  return s;
}

/** After the rival scene: the director's offer for the agency's best trainee. */
export function startVantaOffer(state: GameState): GameState {
  const best = [...state.trainees].sort((a, b) => avg(b) - avg(a))[0];
  const next: GameState = { ...state, step: "hub", seen: [...state.seen, "vanta"], event: best ? { id: "vanta", traineeId: best.id, day: state.day } : null };
  markEvent(next);
  return next;
}

export function avg(t: { attrs: Record<Attr, number> }) {
  return ATTRS.reduce((sum, a) => sum + t.attrs[a], 0) / ATTRS.length;
}

/* ------------------------------------------------------------------ */
/* Showcase                                                            */
/* ------------------------------------------------------------------ */

export type Song = "ballad" | "dance" | "hiphop";
export const SONG_ATTRS: Record<Song, [Attr, Attr]> = { ballad: ["vocal", "charisma"], dance: ["dance", "visual"], hiphop: ["rap", "variety"] };

/** Her level in the song's two attributes (0..100), before the state of the day. Also sets her hit window on stage. */
export function songStrength(t: Pick<Trainee, "attrs">, song: Song) {
  const [a, b] = SONG_ATTRS[song];
  return t.attrs[a] * 0.6 + t.attrs[b] * 0.4;
}

/** One trainee's contribution: the song's two attributes, shaped by energy, mood and personality. */
export function stageScore(t: Trainee, song: Song) {
  const tr = traitsOf(t);
  const nerves = tr.includes("shy") ? 0.9 : 1;
  const shine = tr.includes("natural") ? 1.1 : 1;
  const form = 0.75 + (t.energy / 100) * 0.15 + (t.mood / 100) * 0.1;
  return songStrength(t, song) * nerves * shine * form;
}
/** The same shape without the song: how much of what she knows comes out on stage today (about 0.75 to 1.1). */
export function stageForm(t: Trainee) {
  const tr = traitsOf(t);
  return (tr.includes("shy") ? 0.9 : 1) * (tr.includes("natural") ? 1.1 : 1) * (0.75 + (t.energy / 100) * 0.15 + (t.mood / 100) * 0.1);
}

const GRADE_MIN: Record<Rank, number> = { D: 0, C: 30, B: 42, A: 54, S: 66, SS: 78 };
const GRADE_PRIZE: Record<Rank, { money: number; fans: number; fame: number }> = {
  D: { money: 5, fans: 30, fame: 2 },
  C: { money: 15, fans: 80, fame: 5 },
  B: { money: 30, fans: 160, fame: 10 },
  A: { money: 50, fans: 300, fame: 18 },
  S: { money: 80, fans: 500, fame: 28 },
  SS: { money: 120, fans: 900, fame: 40 },
};

export const stageGrade = (score: number): Rank => [...RANKS].reverse().find((r) => score >= GRADE_MIN[r]) ?? "D";

/**
 * Score of a performance: (strength x mix x group harmony + team) x (0.90 + 0.22 x accuracy). It replaced the stage luck
 * (0.95 to 1.08): the automatic mode (accuracy 0.5) lands on the average of the old luck.
 * `training` is what they would get with every note missed: the player sees that training is the base.
 * `boost` is what the agency adds (stageBoost in routine.ts): harmony, choreographer, producer, studio. `extra` are whole
 * points on the final score, whatever the performance (P5: the sound of the garage studio, the fit of the seven).
 */
export function stageResult(members: Trainee[], song: Song, accuracy = AUTO_ACCURACY, boost: { factor: number; points: number; extra?: number } = { factor: 1, points: 0 }) {
  const strength = members.reduce((sum, t) => sum + stageScore(t, song), 0) / Math.max(1, members.length);
  // A bonus when the lineup mixes strengths.
  const mix = new Set(members.map((t) => rankOf(t.attrs))).size >= 2 ? 1.03 : 1;
  const power = strength * mix * boost.factor + boost.points;
  const extra = boost.extra ?? 0, score = Math.max(0, Math.round(Math.min(100, power * stageFactor(accuracy) + extra)));
  const training = Math.max(0, Math.min(score, Math.round(power * STAGE_BASE + extra)));
  const grade = [...RANKS].reverse().find((r) => score >= GRADE_MIN[r]) ?? "D";
  return { score, training, grade, power };
}

/** The song for this moment of the save: the same one if the page is reloaded, another one next time. */
export const stageSeed = (s: Pick<GameState, "seed" | "day">) => 1 + (Math.abs(Math.imul(s.seed ^ s.day, 2654435761)) % 9973);

/** Without a performance the group plays by itself (automatic mode). `killing` = who had the killing part. */
export function runShowcase(state: GameState, lineup: string[], song: Song, performance?: StagePerformance, killing?: string): GameState {
  const next = clone(state);
  const members = next.trainees.filter((t) => lineup.includes(t.id));
  const { score, training, grade } = stageResult(members, song, performance?.accuracy, stageBoost(next, song));
  const prize = { ...GRADE_PRIZE[grade], fans: fanGain(next, GRADE_PRIZE[grade].fans) };
  next.money += prize.money * M;
  next.fans += prize.fans;
  next.fame += prize.fame;
  for (const t of members) { add(t, "energy", -30); add(t, "mood", RANKS.indexOf(grade) >= 2 ? 15 : 5); }
  next.showcase = {
    lineup, song, score, grade, money: prize.money * M, fans: prize.fans, fame: prize.fame, training,
    ...(performance ? { performance } : {}), ...(killing ? { killing } : {}),
  };
  next.step = "showcase-result";
  next.seen = [...next.seen, "showcase"];
  rememberStage(next, "showcase", members, grade, song);
  tellStage(next, "showcase", members, RANKS.indexOf(grade) >= 2);
  next.log.unshift({ day: next.day, key: "logShowcase", vars: { grade, score } });
  return next;
}

/* ------------------------------------------------------------------ */
/* Street stage                                                        */
/* ------------------------------------------------------------------ */

/**
 * A short song on the street, so the player meets the Stage long before the showcase. Open from day
 * STREET_FIRST_DAY and again STREET_EVERY days after each one. It waits for the player, with no popup.
 * It brings a few fans and some mood; no fame, almost no money, and it is not a paid job (weekly and
 * tutorial goals do not count it).
 */
export const STREET_FIRST_DAY = 14;
export const STREET_EVERY = 14;
export const STREET_ENERGY = 15;
export const STREET_MIN_ENERGY = 30;
export const STREET_MAX = 3;
/**
 * Money is in units of 1 mi won: the coins in the guitar case. Checked with scripts/monster-stage-sim.mjs:
 * about 6 street stages before day 90; the fans they bring are matched by the higher PHASE0_FANS_GOAL.
 */
export const STREET_PRIZE: Record<Rank, { money: number; fans: number; mood: number }> = {
  D: { money: 0.1, fans: 10, mood: 2 },
  C: { money: 0.1, fans: 20, mood: 3 },
  B: { money: 0.1, fans: 35, mood: 4 },
  A: { money: 0.1, fans: 55, mood: 5 },
  S: { money: 0.2, fans: 80, mood: 6 },
  SS: { money: 0.2, fans: 110, mood: 7 },
};

/** The day the next street stage opens (it may be in the past: it stays open until it is played). */
export const streetDay = (s: Pick<GameState, "street">) => (s.street ? s.street.day + STREET_EVERY : STREET_FIRST_DAY);
export const streetOpen = (s: GameState) => s.step === "hub" && s.day >= streetDay(s);
export const canStreet = (t: Trainee) => t.activity.kind !== "job" && t.energy >= STREET_MIN_ENERGY;

/** `own`: the seed of the group's own song, when that is the one they sing (P4). */
export function runStreetStage(state: GameState, lineup: string[], song: Song, performance?: StagePerformance, own?: number): GameState {
  const ids = [...new Set(lineup)];
  if (!streetOpen(state) || !ids.length || ids.length > STREET_MAX) return state;
  const next = clone(state);
  const members = next.trainees.filter((t) => ids.includes(t.id));
  if (members.length !== ids.length || !members.every(canStreet)) return state;
  const { score, training, grade } = stageResult(members, song, performance?.accuracy, { ...stageBoost(next, song), extra: own ? formationPoints(next, ids) : 0 });
  const prize = { ...STREET_PRIZE[grade], fans: fanGain(next, STREET_PRIZE[grade].fans) };
  const money = Math.round(prize.money * M);
  next.money += money;
  next.fans += prize.fans;
  reconcile(next);
  for (const t of members) { add(t, "energy", -STREET_ENERGY); add(t, "mood", prize.mood); }
  const hype = streetHype(next, grade);
  next.street = {
    day: next.day, times: (next.street?.times ?? 0) + 1, lineup: ids, song, score, training, grade, money, fans: prize.fans, mood: prize.mood, ...(hype ? { hype } : {}),
    ...(performance ? { performance } : {}), ...(own ? { own } : {}),
  };
  next.log.unshift({ day: next.day, key: "logStreet", vars: { grade, score, fans: prize.fans } });
  rememberStage(next, "street", members, grade, song);
  pinStreet(next, members);
  tellStage(next, "street", members, RANKS.indexOf(grade) >= 2, next.street.times === 1);
  return next;
}
