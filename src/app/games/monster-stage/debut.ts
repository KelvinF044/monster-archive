/**
 * Fase 2 (Debut), package 1: the concept of the group, the debut single, who sings what, and the rehearsals.
 * Pure rules, no text: texts are in content/debut-copy.ts (labels) and content/debut-songs.ts (songs and composers).
 *
 * Everything opens when the seven are chosen (debutOf in final.ts), so Fases 0 and 1 play exactly as before.
 * The dice come from roadDice: the seed of the save is read, never moved.
 */

import { clone, dateOf, type Attr, type DayEvent, type GameState, type Rank, type Trainee } from "./engine.ts";
import { staffPower } from "./facilities.ts";
import { debutDate, debutOf } from "./final.ts";
import { mvCost, mvDay, mvStep, shootBlock, type MusicVideo } from "./mv.ts";
import { launchDay } from "./launch.ts";
import { remember } from "./memories.ts";
import { stageForm, stageGrade } from "./phase0.ts";
import { tellConcept, tellDebut, tellVoices } from "./phone.ts";
import { formationPoints } from "./plot.ts";
import { PRODUCER_DISCOUNT, addHype, roadDice } from "./road.ts";
import { harmonyOf, stageBoost } from "./routine.ts";
import type { SongStyle, StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY, STAGE_BASE, STAGE_BONUS } from "./stage/judge.ts";
import { coveredVoices, partStrength } from "./stage/seven.ts";
import { COUNTDOWN_OPEN, countdownDay, countdownOf, countdownStarted, countdownToFill, placeDay, type Countdown } from "./teasers.ts";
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
/** `points`: on the score of every rehearsal, whole, as the button says. */
export const SINGLE: Record<SingleBudget, { cost: number; days: number; points: number }> = {
  simple: { cost: 15 * M, days: 10, points: 0 }, full: { cost: 22 * M, days: 16, points: 3 }, grand: { cost: 28 * M, days: 24, points: 6 },
};

export type Single = {
  style: SongStyle; seed: number; voices: Voices; budget: SingleBudget;
  startDay: number; readyDay: number;
  /** 0..100, written when the recording starts: how well the parts suit them. */
  fit: number;
  share: "even" | "normal" | "star";
};
/** What each piece added to the score, in the order they are added. They sum to the score. */
export const REHEARSAL_PIECES = ["training", "panel", "harmony", "team", "parts", "concept", "budget", "positions", "stage"] as const;
export type RehearsalPiece = (typeof REHEARSAL_PIECES)[number];
export type Rehearsal = {
  day: number; score: number; grade: Rank; performance?: StagePerformance;
  pieces?: Partial<Record<RehearsalPiece, number>>;
  /** This one made the group better. Without it, it was for fun. */
  counted?: boolean;
};
export type DebutWork = {
  concept?: Concept;
  single?: Single;
  /** Newest first (6 at most). */
  rehearsals: Rehearsal[];
  /** The highest score so far, for the night of the debut (package 3). */
  best?: Pick<Rehearsal, "day" | "score" | "grade">;
  /** Day of the last rehearsal that made the group better. */
  gainDay?: number;
  /** How many times the date moved. */
  moved?: number;
  /** Package 2: the music video (mv.ts) and the two weeks of teasers (teasers.ts). */
  video?: MusicVideo;
  countdown?: Countdown;
  /** Package 3: the night of the debut (launch.ts), the favourites of the fans (popularity.ts) and their wall (fanwall.ts). */
  launch?: import("./launch.ts").Launch;
  popularity?: import("./popularity.ts").Popularity;
  wall?: import("./fanwall.ts").WallPost[];
  wallSeen?: number;
  /** Package 3: the last solo jobs, newest first, and the day of the last offer (solo.ts). */
  solos?: import("./solo.ts").SoloJob[];
  soloDay?: number;
  /** Package 4: the promotion weeks (promo.ts). */
  promo?: import("./promo.ts").Promo;
  /** Package 5: the meeting with the fan club (meeting.ts). */
  meeting?: import("./meeting.ts").Meeting;
};

export const NO_DEBUT: DebutWork = { rehearsals: [] };
export const debutWork = (s: GameState): DebutWork => s.debutRoom ?? NO_DEBUT;
/** Exactly what the screen says, without the usual discount near the top (addHarmony). */
const giveHarmony = (s: GameState, n: number) => { s.harmony = Math.min(100, Math.round((harmonyOf(s) + n) * 100) / 100); };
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
  const seven = theSeven(next);
  if (first) {
    next.log.unshift({ day: next.day, key: "logConcept", vars: { concept } });
    remember(next, "concept", seven, { concept });
  }
  tellConcept(next, seven, concept, first);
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
  const next = clone(state), { fit, share, star } = voicesResult(next, plan.voices);
  next.money -= cost;
  if (share === "even") giveHarmony(next, SHARE_HARMONY);
  open(next).single = {
    style: plan.style, seed: singleDemos(state, concept).find((d) => d.style === plan.style)!.seed, voices: plan.voices, budget: plan.budget,
    startDay: next.day, readyDay: next.day + SINGLE[plan.budget].days, fit, share,
  };
  next.log.unshift({ day: next.day, key: "logSingleStart", vars: { cost } });
  const seconds = Object.entries(voiceSeconds(plan.voices)), short = seconds.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  tellVoices(next, { killing: plan.voices.parts.killing, star, short });
  return next;
}

/* ---------- Rehearsals ---------- */

/** A rehearsal makes the group better once every few days; playing again for fun is always free. */
export const REHEARSAL = { every: 5, energy: 12, harmony: 3, hype: 1, minEnergy: 20 } as const;
/** Days until a rehearsal counts again (0: this one does). */
export const rehearsalWait = (s: GameState) => { const { gainDay } = debutWork(s); return gainDay === undefined ? 0 : Math.max(0, gainDay + REHEARSAL.every - s.day); };
export const rehearsalGain = (s: GameState) => singleStep(s) === "ready" && rehearsalWait(s) === 0;
/**
 * Who keeps the seven from going on stage today: somebody out on a job, or (only when it counts, because it takes
 * energy) somebody with almost none. For fun, being tired is no problem.
 */
export function rehearsalBlock(s: GameState): { away: Trainee[]; tired: Trainee[]; open: boolean } {
  const seven = theSeven(s), away = seven.filter((t) => t.activity.kind === "job"), tired = rehearsalGain(s) ? seven.filter((t) => t.activity.kind !== "job" && t.energy < REHEARSAL.minEnergy) : [];
  return { away, tired, open: singleStep(s) === "ready" && seven.length > 0 && !away.length && !tired.length };
}

/**
 * The debut is measured against groups that already debuted, like the first stage of the song (SONG_BAR) and the final
 * evaluation (FINAL_BAR): this much comes off, and the screen says so. Tuned with scripts/monster-stage-sim.mjs --days 500.
 */
export const REHEARSAL_BAR = 35;
/** The most that the parts and the concept can add. */
export const PARTS_POINTS = 5, CONCEPT_POINTS = 4;
const share = (n: number, from: number, to: number) => Math.max(0, Math.min(1, (n - from) / (to - from)));

/**
 * The score of the seven with the single, piece by piece. Training is the base: how well each one does her own part
 * (and the style of the song), as she is today. What happens on stage only adds, up to about a fifth of the training;
 * the automatic mode adds half of that. Each piece is what it really added, so whoever does the sum gets the score.
 */
export const rehearsalResult = (s: GameState, accuracy = AUTO_ACCURACY) => singleOnStage(s, accuracy, REHEARSAL_BAR);
/** How well each one does her own part today, on average (0..100): the base of every score of the single. */
export function voicePower(s: GameState) {
  const { single } = debutWork(s);
  if (!single) return 0;
  const { parts } = coveredVoices(s, single.voices);
  return PARTS.reduce((sum, p) => { const t = s.trainees.find((x) => x.id === parts[p]); return sum + (t ? partStrength(t, p, single.style) * stageForm(t) : 0); }, 0) / PARTS.length;
}
/** The same sum in the practice room and on the first stage (launch.ts): only the bar changes, and `more` is what the place adds. */
export function singleOnStage(s: GameState, accuracy: number, bar: number, more = 0): { score: number; grade: Rank; pieces: Record<RehearsalPiece, number> } {
  const { concept, single } = debutWork(s), pieces = Object.fromEntries(REHEARSAL_PIECES.map((p) => [p, 0])) as Record<RehearsalPiece, number>;
  if (!concept || !single) return { score: 0, grade: "D", pieces };
  const boost = stageBoost(s, single.style), power = voicePower(s);
  const best = conceptFit(s, suggestedConcept(s));
  const raw: Record<RehearsalPiece, number> = {
    training: power * STAGE_BASE, panel: -bar, harmony: power * STAGE_BASE * (boost.factor - 1), team: boost.points,
    parts: PARTS_POINTS * share(single.fit, 70, 100), concept: CONCEPT_POINTS * share(conceptFit(s, concept) / Math.max(1, best), 0.75, 1),
    budget: SINGLE[single.budget].points, positions: formationPoints(s, theSeven(s).map((t) => t.id)), stage: power * STAGE_BONUS * Math.max(0, Math.min(1, accuracy)),
  };
  // Each piece is rounded by itself: the numbers on the screen are the whole sum.
  for (const p of REHEARSAL_PIECES) pieces[p] = Math.round(raw[p]);
  const sum = REHEARSAL_PIECES.reduce((n, p) => n + pieces[p], more), score = Math.max(0, Math.min(100, sum));
  // Past the ends of the scale the difference stays in the bar.
  pieces.panel += score - sum;
  return { score, grade: stageGrade(score), pieces };
}

/** One full rehearsal. `performance` missing: the automatic mode. Every one is written down; one every few days makes them better. */
export function rehearse(state: GameState, performance?: StagePerformance): GameState {
  if (!rehearsalBlock(state).open) return state;
  const next = clone(state);
  rehearseNow(next, performance);
  return next;
}
/** The rehearsal itself (in place): from the practice room, or a day marked "practice" in the agenda (promo.ts). */
export function rehearseNow(next: GameState, performance?: StagePerformance) {
  const work = open(next), seven = theSeven(next), { score, grade, pieces } = rehearsalResult(next, performance?.accuracy), counted = rehearsalGain(next);
  if (counted) {
    work.gainDay = next.day;
    giveHarmony(next, REHEARSAL.harmony);
    // After the debut it is still work in the house, but not news.
    addHype(next, REHEARSAL.hype, !work.launch);
    for (const t of seven) t.energy = Math.max(0, t.energy - REHEARSAL.energy);
    next.log.unshift({ day: next.day, key: "logRehearsal", vars: { grade, score } });
    const star = seven.find((t) => t.id === work.single!.voices.parts.killing);
    remember(next, "firstRehearsal", star ? [star, ...seven.filter((t) => t !== star)] : seven, { grade, score, ...(work.concept ? { concept: work.concept } : {}) });
    tellDebut(next, "rehearsal", seven);
  }
  work.rehearsals = [{ day: next.day, score, grade, pieces, ...(counted ? { counted } : {}), ...(performance ? { performance } : {}) }, ...work.rehearsals].slice(0, REHEARSALS_KEPT);
  if (!work.best || score > work.best.score) work.best = { day: next.day, score, grade };
}
export const REHEARSALS_KEPT = 6;

/* ---------- What to do next (badge of the button, Goals tab) ---------- */

export type DebutTodo = "concept" | "single" | "premiere" | "shoot" | "countdown" | "rehearsal";
/** What waits for the player in the room right now, or null. */
export function debutTodo(s: GameState): DebutTodo | null {
  if (!isPhase2(s)) return null;
  const step = singleStep(s);
  if (step === "concept") return "concept";
  if (step === "free" && s.money >= singleCost(s, "simple")) return "single";
  if (mvStep(s) === "ready" && !debutWork(s).video!.watched) return "premiere";
  if (shootBlock(s).open && s.money >= mvCost(s, "simple")) return "shoot";
  // The calendar only calls when it is close, or when it already started.
  if ((countdownStarted(s) || debutOf(s)!.date - s.day <= COUNTDOWN_OPEN + 1) && countdownToFill(s)) return "countdown";
  return rehearsalGain(s) && rehearsalBlock(s).open ? "rehearsal" : null;
}
export type DebutGoal = "concept" | "single" | "video" | "countdown" | "rehearsal";
export const debutGoals = (s: GameState): { id: DebutGoal; done: boolean }[] => {
  const { concept, rehearsals, gainDay, video } = debutWork(s), started = countdownStarted(s);
  return [
    { id: "concept", done: Boolean(concept) }, { id: "single", done: singleStep(s) === "ready" }, { id: "video", done: mvStep(s) === "ready" && Boolean(video?.watched) },
    { id: "countdown", done: Boolean(countdownOf(s).closed) || (started && !countdownToFill(s)) }, { id: "rehearsal", done: rehearsals.length > 0 || gainDay !== undefined },
  ];
};
/** The next days, for the strip of the week. */
export const debutMark = (s: GameState, day: number): ("single" | "video" | "teaser" | "debut")[] => {
  const debut = debutOf(s), { single, video } = debutWork(s), { plan, posted } = countdownOf(s);
  if (!debut) return [];
  const teaser = plan.some((t, i) => t && placeDay(s, i) === day && !posted.some((p) => p.place === i));
  return [...(debut.date === day ? ["debut" as const] : []), ...(single?.readyDay === day ? ["single" as const] : []), ...(video?.readyDay === day ? ["video" as const] : []), ...(teaser ? ["teaser" as const] : [])];
};

/* ---------- The day ---------- */

/** The night of the debut (launch.ts) is in the game: the date only moves without the single or the MV. */
export const LAUNCH_BUILT = true;
/** What this package does when a new day starts (in place). Returns the news. */
export function debutDay(s: GameState): DayEvent[] {
  const debut = debutOf(s);
  if (!debut) return [];
  const events: DayEvent[] = [], { single } = debutWork(s);
  if (single && single.readyDay === s.day) {
    events.push({ key: "eventSingleReady" });
    s.log.unshift({ day: s.day, key: "logSingleReady" });
    tellDebut(s, "singleReady", theSeven(s));
  }
  events.push(...mvDay(s));
  // The date first: the teasers that are left move with it, and one of them may go out today.
  const moved = moveDebut(s);
  if (moved) events.push({ key: "eventDebutMoved", vars: { day: debut.date } });
  events.push(...countdownDay(s, moved));
  // The night, or life after it, comes before anything else.
  return [...launchDay(s), ...events];
}
/**
 * The night came and they can't debut yet: another Saturday (in place; true when it moved). With nothing prepared (a save
 * from before Fase 2) they get the whole time again; otherwise, two more weeks. save.ts also calls it, for a save that
 * was already past the date.
 */
export function moveDebut(s: GameState): boolean {
  const debut = debutOf(s);
  if (!debut || debutWork(s).launch || s.day < debut.date || (s.day === debut.date && LAUNCH_BUILT && singleStep(s) === "ready" && mvStep(s) === "ready")) return false;
  const { concept, single } = debutWork(s);
  debut.date = !concept && !single ? debutDate(s.day) : s.day + 14 + ((6 - dateOf(s.day + 14).getUTCDay() + 7) % 7);
  open(s).moved = (debutWork(s).moved ?? 0) + 1;
  s.log.unshift({ day: s.day, key: "logDebutMoved", vars: { day: debut.date } });
  return true;
}
