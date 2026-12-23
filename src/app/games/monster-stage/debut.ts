/**
 * Fase 2 (Debut), package 1: the concept of the group, the debut single, who sings what, and the rehearsals.
 * Pure rules, no text: texts are in content/debut-copy.ts (labels) and content/debut-songs.ts (songs and composers).
 *
 * Everything opens when the seven are chosen (debutOf in final.ts), so Fases 0 and 1 play exactly as before.
 * The dice come from roadDice: the seed of the save is read, never moved.
 */

import { RANKS, clone, dateOf, type Attr, type DayEvent, type GameState, type Rank, type Trainee } from "./engine.ts";
import { staffPower } from "./facilities.ts";
import { debutDate, debutOf } from "./final.ts";
import { PRODUCER_DISCOUNT, addHype, roadDice } from "./road.ts";
import { addHarmony } from "./routine.ts";
import type { SongStyle, StagePerformance } from "./stage/contract.ts";
import { M } from "./units.ts";

export const CONCEPTS = ["elegant", "rebel", "colorful", "retro", "dreamy"] as const;
export type Concept = (typeof CONCEPTS)[number];
/** The two attributes each concept shows off. */
export const CONCEPT_ATTRS: Record<Concept, [Attr, Attr]> = {
  elegant: ["visual", "vocal"], rebel: ["rap", "charisma"], colorful: ["variety", "dance"], retro: ["dance", "vocal"], dreamy: ["vocal", "charisma"],
};

/** One composer for each style of song; each one brings a demo for the concept. */
export const COMPOSERS = ["ballad", "dance", "hiphop"] as const satisfies readonly SongStyle[];

/** The seven parts of the single, in the order they are sung. */
export const PARTS = ["opening", "verse", "rap", "pre", "chorus", "bridge", "killing"] as const;
export type Part = (typeof PARTS)[number];
/** What each part asks for, and how many seconds of voice it is worth. */
export const PART: Record<Part, { attrs: [Attr, Attr]; seconds: number }> = {
  opening: { attrs: ["visual", "charisma"], seconds: 4 }, verse: { attrs: ["vocal", "variety"], seconds: 8 }, rap: { attrs: ["rap", "charisma"], seconds: 8 },
  pre: { attrs: ["vocal", "dance"], seconds: 5 }, chorus: { attrs: ["vocal", "charisma"], seconds: 10 }, bridge: { attrs: ["vocal", "visual"], seconds: 7 },
  killing: { attrs: ["charisma", "dance"], seconds: 5 },
};
/** Three second voices, for anybody of the seven: to even things out, or to push one of them. */
export const EXTRAS = ["echo", "harmony", "final"] as const;
export type Extra = (typeof EXTRAS)[number];
export const EXTRA_SECONDS: Record<Extra, number> = { echo: 4, harmony: 6, final: 4 };

export type Voices = { parts: Record<Part, string>; extras: Record<Extra, string> };
export type SingleBudget = "simple" | "full" | "grand";
export const SINGLE_BUDGETS: SingleBudget[] = ["simple", "full", "grand"];
/** `points` go under the performance, like in SONG (road.ts). */
export const SINGLE: Record<SingleBudget, { cost: number; days: number; points: number }> = {
  simple: { cost: 15 * M, days: 10, points: 0 }, full: { cost: 25 * M, days: 16, points: 3 }, grand: { cost: 40 * M, days: 24, points: 6 },
};

export type Single = {
  style: SongStyle; seed: number; voices: Voices; budget: SingleBudget;
  startDay: number; readyDay: number;
  /** 0..100, written when the recording starts: how well the parts suit them. */
  fit: number;
  share: "even" | "normal" | "star";
};
export type Rehearsal = { day: number; score: number; grade: Rank; performance?: StagePerformance };
export type DebutWork = {
  concept?: Concept;
  single?: Single;
  /** Newest first (6 at most). */
  rehearsals: Rehearsal[];
  /** Day of the last rehearsal that made the group better. */
  gainDay?: number;
  /** How many times the date moved. */
  moved?: number;
};

export const NO_DEBUT: DebutWork = { rehearsals: [] };
export const debutWork = (s: GameState): DebutWork => s.debutRoom ?? NO_DEBUT;
const open = (s: GameState): DebutWork => (s.debutRoom ??= { rehearsals: [] });
/** Fase 2: the seven are chosen. */
export const isPhase2 = (s: GameState) => debutOf(s) !== null;
/** The seven, in the order of the positions. */
export const theSeven = (s: GameState): Trainee[] => (debutOf(s)?.cast ?? []).flatMap((p) => s.trainees.find((t) => t.id === p.id) ?? []);

/* ---------- Concept ---------- */

/** 0..100: the average of the seven in the two attributes of the concept. */
export function conceptFit(s: GameState, concept: Concept) {
  const seven = theSeven(s), [a, b] = CONCEPT_ATTRS[concept];
  return Math.round(seven.reduce((sum, t) => sum + (t.attrs[a] + t.attrs[b]) / 2, 0) / Math.max(1, seven.length));
}
export const suggestedConcept = (s: GameState): Concept => CONCEPTS.reduce((a, b) => (conceptFit(s, b) > conceptFit(s, a) ? b : a));
/** On the cover and on the clothes: once the recording starts it stays. */
export const conceptFixed = (s: GameState) => Boolean(debutWork(s).single);
export function chooseConcept(state: GameState, concept: Concept): GameState {
  if (!isPhase2(state) || conceptFixed(state) || debutWork(state).concept === concept) return state;
  const next = clone(state), first = !debutWork(state).concept;
  open(next).concept = concept;
  if (first) next.log.unshift({ day: next.day, key: "logConcept", vars: { concept } });
  return next;
}

/* ---------- The single ---------- */

export type SingleStep = "concept" | "free" | "recording" | "ready";
export function singleStep(s: GameState): SingleStep {
  const { concept, single } = debutWork(s);
  if (single) return s.day >= single.readyDay ? "ready" : "recording";
  return concept ? "free" : "concept";
}
/** Seed of the demo of each composer for a concept: always the same ones in a save. */
export const singleDemos = (s: GameState, concept: Concept): { style: SongStyle; seed: number }[] =>
  COMPOSERS.map((style) => ({ style, seed: 2 + Math.floor(roadDice(s, `single:${concept}:${style}`)() * 9000) }));
export const singleCost = (s: GameState, budget: SingleBudget) =>
  Math.round((SINGLE[budget].cost * (1 - Math.min(1, staffPower(s, "producer") / 3) * PRODUCER_DISCOUNT)) / (M / 10)) * (M / 10);

export const partScore = (t: Trainee, part: Part) => Math.round(t.attrs[PART[part].attrs[0]] * 0.65 + t.attrs[PART[part].attrs[1]] * 0.35);
/** The best way to give one part to each of the seven, and the second voices to whoever sings less. */
export function suggestVoices(s: GameState): Voices {
  const seven = theSeven(s), full = 1 << PARTS.length, best = new Array<number>(full).fill(-1), from = new Array<number>(full).fill(-1);
  best[0] = 0;
  for (let set = 0; set < full; set += 1) {
    const who = [...set.toString(2)].filter((c) => c === "1").length;
    if (best[set] < 0 || who >= seven.length) continue;
    PARTS.forEach((p, i) => { const to = set | (1 << i), sum = best[set] + partScore(seven[who], p); if (!(set & (1 << i)) && sum > best[to]) { best[to] = sum; from[to] = i; } });
  }
  const parts = {} as Record<Part, string>;
  for (let set = full - 1, who = seven.length - 1; who >= 0 && from[set] >= 0; who -= 1) { parts[PARTS[from[set]]] = seven[who].id; set &= ~(1 << from[set]); }
  return { parts, extras: { echo: parts.opening, harmony: parts.killing, final: parts.pre } };
}
/** Seconds of voice of each one. */
export function voiceSeconds(voices: Voices): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of PARTS) out[voices.parts[p]] = (out[voices.parts[p]] ?? 0) + PART[p].seconds;
  for (const e of EXTRAS) out[voices.extras[e]] = (out[voices.extras[e]] ?? 0) + EXTRA_SECONDS[e];
  return out;
}
/** 0..100 against the best possible one, and what the share of seconds does. */
export function voicesResult(s: GameState, voices: Voices): Pick<Single, "fit" | "share"> & { star: string | null } {
  const best = suggestVoices(s), who = (id: string) => s.trainees.find((t) => t.id === id);
  const total = (v: Voices) => PARTS.reduce((sum, p) => { const t = who(v.parts[p]); return sum + (t ? partScore(t, p) : 0); }, 0);
  const seconds = Object.entries(voiceSeconds(voices)).sort((a, b) => b[1] - a[1]), top = seconds[0], low = seconds[seconds.length - 1];
  const share = top[1] - low[1] <= 6 ? "even" : top[1] >= 16 ? "star" : "normal";
  return { fit: Math.round((total(voices) / Math.max(1, total(best))) * 100), share, star: share === "star" ? top[0] : null };
}
export const voicesReady = (s: GameState, v: Partial<Voices> | null): v is Voices => {
  const ids = theSeven(s).map((t) => t.id);
  return Boolean(v?.parts && v.extras) && new Set(PARTS.map((p) => v!.parts![p])).size === PARTS.length && PARTS.every((p) => ids.includes(v!.parts![p])) && EXTRAS.every((e) => ids.includes(v!.extras![e]));
};
export const SHARE_HARMONY = 6;

export function startSingle(state: GameState, plan: { style: SongStyle; voices: Voices; budget: SingleBudget }): GameState {
  const { concept } = debutWork(state), cost = singleCost(state, plan.budget);
  if (singleStep(state) !== "free" || !concept || state.money < cost || !voicesReady(state, plan.voices)) return state;
  const next = clone(state), { fit, share } = voicesResult(next, plan.voices);
  next.money -= cost;
  if (share === "even") addHarmony(next, SHARE_HARMONY);
  open(next).single = {
    style: plan.style, seed: singleDemos(state, concept).find((d) => d.style === plan.style)!.seed, voices: plan.voices, budget: plan.budget,
    startDay: next.day, readyDay: next.day + SINGLE[plan.budget].days, fit, share,
  };
  next.log.unshift({ day: next.day, key: "logSingleStart", vars: { cost } });
  return next;
}

/* ---------- Rehearsals ---------- */

/** A rehearsal makes the group better once every few days; playing again for fun is always free. */
export const REHEARSAL = { every: 5, energy: 12, harmony: 3, hype: 1, minEnergy: 20 } as const;
export const rehearsalGain = (s: GameState) => singleStep(s) === "ready" && (debutWork(s).gainDay === undefined || s.day - debutWork(s).gainDay! >= REHEARSAL.every);
/** Provisional: Programming replaces the score by the real one of the seven. */
export function rehearse(state: GameState, performance?: StagePerformance): GameState {
  if (singleStep(state) !== "ready") return state;
  const next = clone(state), work = open(next), score = Math.round(40 + (performance?.accuracy ?? 0.5) * 40), grade = RANKS[Math.min(RANKS.length - 1, Math.floor(score / 17))];
  if (rehearsalGain(state)) { work.gainDay = next.day; addHarmony(next, REHEARSAL.harmony); addHype(next, REHEARSAL.hype); for (const t of theSeven(next)) t.energy = Math.max(0, t.energy - REHEARSAL.energy); }
  work.rehearsals = [{ day: next.day, score, grade, ...(performance ? { performance } : {}) }, ...work.rehearsals].slice(0, 6);
  return next;
}

/* ---------- The day ---------- */

/** The night of the debut is package 3: until then the date always moves. */
export const LAUNCH_BUILT = false;
/** What this package does when a new day starts (in place). Returns the news. */
export function debutDay(s: GameState): DayEvent[] {
  const debut = debutOf(s);
  if (!debut) return [];
  const events: DayEvent[] = [], { single } = debutWork(s);
  if (single && single.readyDay === s.day) { events.push({ key: "eventSingleReady" }); s.log.unshift({ day: s.day, key: "logSingleReady" }); }
  if (s.day > debut.date || (s.day === debut.date && (!LAUNCH_BUILT || singleStep(s) !== "ready"))) {
    // A save from before Fase 2 that is past the date gets the whole time to prepare; otherwise, two more weeks.
    const late = !s.debutRoom?.concept && !single;
    debut.date = late ? debutDate(s.day) : s.day + 14 + ((6 - dateOf(s.day + 14).getUTCDay() + 7) % 7);
    open(s).moved = (debutWork(s).moved ?? 0) + 1;
    events.push({ key: "eventDebutMoved", vars: { day: debut.date } });
    s.log.unshift({ day: s.day, key: "logDebutMoved", vars: { day: debut.date } });
  }
  return events;
}
