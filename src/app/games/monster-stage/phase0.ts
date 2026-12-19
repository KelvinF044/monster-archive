/**
 * Fase 0 content on top of the core rules: small events with two choices, the mid-phase story
 * beats (rival offer on day 30, showcase invite on day 60) and the December showcase (day 80).
 * Everything here is fictional.
 */

import {
  ATTRS, M, RANKS, between, clone, int, pick, rankOf, traitsOf,
  type Attr, type GameState, type Rank, type Trainee,
} from "./engine.ts";

export const VANTA_DAY = 30;
export const INVITE_DAY = 60;
export const SHOWCASE_DAY = 80;
export const TEAM_GOAL = 5;
/**
 * Etapa R3 · decision 1a: the Fase 0 goal also asks for fans by the closing news (day 90), so it is
 * no longer met just by waiting. Shown in the Goals tab next to the team and the showcase.
 * Etapa R4: 1600 -> 1350, because before the YG news only local auditions (weaker trainees, who
 * reach fewer job offers) are open; the balanced player met the goal 60% of the time with 1600.
 */
export const PHASE0_FANS_GOAL = 1350;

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

export type EventId =
  | "homesick" | "solo" | "cover" | "cold" | "birthday" | "scout" | "lateNight" | "chicken" | "fanLetter" | "vanta";

/** Each choice: what happens. Text lives in copy.ts (events.<id>). */
type Effect = (s: GameState, t: Trainee, other?: Trainee) => void;

const add = (t: Trainee, key: "energy" | "mood", n: number) => { t[key] = Math.max(0, Math.min(100, t[key] + n)); };
const boost = (t: Trainee, attr: Attr, n: number) => { t.attrs[attr] = Math.min(100, Math.round((t.attrs[attr] + n) * 10) / 10); };

const training = (t: Trainee): Attr | null => (t.activity.kind === "train" ? t.activity.attr : null);
const restToday = (t: Trainee) => { if (t.activity.kind === "train") t.activity = { kind: "rest" }; };

/**
 * Every choice has an upside and a cost (money, energy, mood, training time or a rival's grudge).
 * The texts that explain them live in events-copy.ts.
 */
export const EVENT_CHOICES: Record<EventId, [Effect, Effect]> = {
  homesick: [
    (_s, t) => { add(t, "mood", 25); add(t, "energy", 20); restToday(t); },
    (_s, t) => { add(t, "mood", traitsOf(t).includes("hardworking") ? 4 : -4); add(t, "energy", -5); boost(t, training(t) ?? weakest(t), 1); },
  ],
  solo: [
    (_s, t, o) => { add(t, "mood", 15); boost(t, "vocal", 1); if (o) add(o, "mood", -12); },
    (_s, t, o) => { for (const x of [t, o]) if (x) { boost(x, "vocal", 1.5); boost(x, "dance", 1.5); add(x, "energy", -12); add(x, "mood", -2); } },
  ],
  cover: [
    (s, t) => { s.money -= 1 * M; s.fans += int(s, 40, 120) * (traitsOf(t).includes("natural") ? 2 : 1); add(t, "mood", 10); add(t, "energy", -12); boost(t, "charisma", 0.5); },
    (_s, t) => { add(t, "mood", -8); add(t, "energy", 10); },
  ],
  cold: [
    (s, t) => { s.money -= 0.5 * M; add(t, "energy", 30); restToday(t); },
    (_s, t) => { add(t, "energy", -20); add(t, "mood", traitsOf(t).includes("competitive") ? 8 : -4); boost(t, training(t) ?? weakest(t), 1); },
  ],
  birthday: [
    (s) => { s.money -= 2 * M; for (const x of s.trainees) { add(x, "mood", 12); add(x, "energy", -8); } },
    (s, t) => { s.money -= 0.1 * M; add(t, "mood", 15); for (const x of s.trainees) if (x.id !== t.id) add(x, "mood", -2); },
  ],
  scout: [
    (s, t) => { s.money += 3 * M; s.fans += 30; add(t, "energy", -15); boost(t, "visual", 1); restToday(t); },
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
    (s, t) => { add(t, "mood", 8); add(t, "energy", -8); s.fans += 25; },
  ],
  vanta: [
    (s, t) => {
      s.money += 60 * M;
      s.trainees = s.trainees.filter((x) => x.id !== t.id);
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

const RANDOM_EVENTS: EventId[] = ["homesick", "solo", "cover", "cold", "birthday", "scout", "lateNight", "chicken", "fanLetter"];

function rollEvent(s: GameState): GameState["event"] {
  const free = s.trainees.filter((t) => t.activity.kind !== "job");
  if (!free.length) return null;
  const last = [...s.seen].reverse().find((k) => k.startsWith("ev:"));
  // A trainee only has one birthday a year.
  const birthdayFree = free.filter((t) => s.day - (s.birthdays?.[t.id] ?? -999) >= 365);
  const options = RANDOM_EVENTS.filter((id) =>
    !(id === "solo" && free.length < 2) && !(id === "fanLetter" && s.fans < 20) && !(id === "birthday" && !birthdayFree.length) && last !== `ev:${id}`);
  const id = pick(s, options);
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

export function resolveEvent(state: GameState, choice: 0 | 1, variant = 0, variants = 1): GameState {
  const ev = state.event;
  if (!ev) return state;
  const next = clone(state);
  const t = next.trainees.find((x) => x.id === ev.traineeId);
  const o = next.trainees.find((x) => x.id === ev.otherId);
  if (t) EVENT_CHOICES[ev.id as EventId][choice](next, t, o);
  next.event = null;
  next.seen = [...next.seen, `ev:${ev.id}`];
  const key = `${ev.id}:${choice}`;
  const used = next.scenesUsed?.[key] ?? [];
  next.scenesUsed = { ...next.scenesUsed, [key]: used.length + 1 >= variants ? [variant] : [...used, variant] };
  return next;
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

export function storyTick(state: GameState): GameState {
  if (state.step !== "hub" || state.phaseDone) return state;
  const s = state;
  if (s.day >= VANTA_DAY && !s.seen.includes("vanta") && s.trainees.length >= 2) return tipToday(s) ? s : { ...s, step: "scene-vanta" };
  if (s.day >= INVITE_DAY && !s.seen.includes("invite")) return { ...s, step: "scene-invite" };
  if (s.day >= SHOWCASE_DAY && s.seen.includes("invite") && !s.seen.includes("showcase")) return { ...s, step: "showcase-setup" };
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

/** One trainee's contribution: the song's two attributes, shaped by energy, mood and personality. */
export function stageScore(t: Trainee, song: Song) {
  const [a, b] = SONG_ATTRS[song];
  const base = t.attrs[a] * 0.6 + t.attrs[b] * 0.4;
  const tr = traitsOf(t);
  const nerves = tr.includes("shy") ? 0.9 : 1;
  const shine = tr.includes("natural") ? 1.1 : 1;
  const form = 0.75 + (t.energy / 100) * 0.15 + (t.mood / 100) * 0.1;
  return base * nerves * shine * form;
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

export function runShowcase(state: GameState, lineup: string[], song: Song): GameState {
  const next = clone(state);
  const members = next.trainees.filter((t) => lineup.includes(t.id));
  const raw = members.reduce((sum, t) => sum + stageScore(t, song), 0) / Math.max(1, members.length);
  // A little stage luck, and a bonus when the lineup mixes strengths.
  const harmony = new Set(members.map((t) => rankOf(t.attrs))).size >= 2 ? 1.03 : 1;
  const score = Math.round(Math.min(100, raw * harmony * between(next, 0.95, 1.08)));
  const grade = [...RANKS].reverse().find((r) => score >= GRADE_MIN[r]) ?? "D";
  const prize = GRADE_PRIZE[grade];
  next.money += prize.money * M;
  next.fans += prize.fans;
  next.fame += prize.fame;
  for (const t of members) { add(t, "energy", -30); add(t, "mood", RANKS.indexOf(grade) >= 2 ? 15 : 5); }
  next.showcase = { lineup, song, score, grade, money: prize.money * M, fans: prize.fans, fame: prize.fame };
  next.step = "showcase-result";
  next.seen = [...next.seen, "showcase"];
  next.log.unshift({ day: next.day, key: "logShowcase", vars: { grade, score } });
  return next;
}
