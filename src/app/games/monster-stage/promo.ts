/**
 * Fase 2 (Debut), package 4: the promotion weeks. From the Monday after the debut on, each week has five days for the
 * group: four music shows (Tuesday, Thursday, Friday and Sunday) and an autograph session (Saturday). For each one the
 * player chooses to go, to rehearse or to rest. Pure rules, no text: texts are in content/promo-copy.ts.
 *
 * The clock stops on the steps "show" and "signing". Each half of a show is written once, when it ends: a reload comes
 * back to the start of the half that is missing, and nothing is gained twice. No dice in the score: the rivals of each
 * show and their points are known before going. The dice come from roadDice: the seed of the save is read, never moved.
 */

import { rehearsalBlock, rehearsalWait, rehearseNow, singleOnStage, singleStep, theSeven, debutWork, voicePower, type Concept, type RehearsalPiece } from "./debut.ts";
import { clone, finishJob, reserveIds, traitsOf, type DayEvent, type GameState, type JobOffer, type Rank, type Trainee, type Trait } from "./engine.ts";
import { fanGain } from "./facilities.ts";
import { pinPost, wallOf } from "./fanwall.ts";
import { PHASE2, RELEASE_MAX, endOfDay, isDebuted, launchOf, personOf } from "./launch.ts";
import { isMeetingDay, meetingDone, meetingOf, meetingToday } from "./meeting.ts";
import { remember } from "./memories.ts";
import { mvOf } from "./mv.ts";
import { stageGrade } from "./phase0.ts";
import { noteGroupChat, notePhone, tellPromo } from "./phone.ts";
import { sendToRest } from "./plot.ts";
import { gainFor, reconcile } from "./popularity.ts";
import { addHype, hypeOf, roadDice } from "./road.ts";
import { harmonyOf, weekdayOf } from "./routine.ts";
import type { StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY } from "./stage/judge.ts";
import { countdownOf } from "./teasers.ts";
import { M } from "./units.ts";

/* ---------- The week ---------- */

/** The shows, by the day of the week. votes: Tuesday. plays: Thursday. live: Friday. grand: Sunday, a bit of everything. */
export const SHOWS = ["votes", "plays", "live", "grand"] as const;
export type ShowId = (typeof SHOWS)[number];
export const SLOTS = ["votes", "plays", "live", "signing", "grand"] as const;
export type Slot = (typeof SLOTS)[number];
/** 0 is Monday (weekdayOf). */
export const SLOT_DAY: Record<Slot, number> = { votes: 1, plays: 3, live: 4, signing: 5, grand: 6 };
/** go: to the show or to the session. practice: the seven rehearse the single. rest: a day off for the seven. */
export const PLANS = ["go", "practice", "rest"] as const;
export type Plan = (typeof PLANS)[number];
export type WeekAgenda = Record<Slot, Plan>;

/** After these, extra weeks come only while the goals "stages" and "fans" are missing. */
export const PROMO_WEEKS = 6;
/** NOCTYRA is in the shows from this day on (15/02/2024). The others are always around. */
export const ACTS = ["noctyra", "act1", "act2", "act3", "act4", "act5"] as const;
export type ActId = (typeof ACTS)[number];
export type Rival = { act: ActId; points: number };

/** What the points of a show are made of. taste: what this show looks at (SHOWS). practice: they rehearsed in the last days. team: the reserves as backup dancers. */
export const SHOW_PIECES = ["stage", "taste", "practice", "team", "pose"] as const;
export type ShowPiece = (typeof SHOW_PIECES)[number];

/** The last seconds of the song: the camera stops on one of them. */
export const EXPRESSIONS = ["smile", "wink", "serious", "heart"] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export type FinalPose = { who: string; expression: Expression; /** How close to the click of the camera, 0..1. Missing: automatic. */ timing?: number; points: number; viral?: boolean; fans: number };

export type ShowRecord = {
  day: number; show: ShowId; week: number;
  /** `pieces` sum to the score. `stagePieces`: the stage alone, 0 to 100, before it became `pieces.stage`. */
  score: number; grade: Rank; pieces: Record<ShowPiece, number>; stagePieces: Partial<Record<RehearsalPiece, number>>;
  rivals: Rival[]; /** 1 to 3. */ place: number;
  backup: string[]; pose: FinalPose; performance?: StagePerformance;
  /** `fans` came to the group; the ones of the pose are in `pose.fans`. */
  fans: number; fame: number; hype: number; pay: number;
};
/** One fan at the table. `card`: which request (content/promo-copy.ts, SIGNING_CARDS). `tone`: the answer. */
export const TONES = ["playful", "warm", "honest", "proud"] as const;
export type Tone = (typeof TONES)[number];
export type SigningTurn = { card: string; who: string; tone: Tone; fit: boolean };
export type SigningRecord = { day: number; week: number; turns: SigningTurn[]; fans: number; hype: number; auto?: boolean };

export type Promo = {
  /** The first Monday. */
  start: number;
  /** Of this week (`week` counts from 1). `seen`: the player opened it. */
  week: number; agenda: WeekAgenda; seen?: boolean;
  /** The Monday on which there was no new week any more: both goals done, and the six weeks behind them. */
  over?: number;
  /** Newest first. Never cut: the goal of the Fase counts them. */
  shows: ShowRecord[]; signings: SigningRecord[];
  /** What is going on now, for the reload: the half of the show that is over. */
  now?: { stage?: { score: number; pieces: ShowRecord["stagePieces"]; performance?: StagePerformance; backup: string[] } };
};

export const promoOf = (s: GameState): Promo | null => debutWork(s).promo ?? null;
/** The weeks ended: the agenda says so, and the agency goes on as always. */
export const promoOver = (s: GameState) => promoOf(s)?.over !== undefined;
/** The weeks are on: from the first Monday until they end. */
export const promoOpen = (s: GameState) => isDebuted(s) && promoOf(s) !== null && s.day >= promoOf(s)!.start && !promoOver(s);
/** They began, also after they end: from here on the agenda can be opened. */
export const promoStarted = (s: GameState) => promoOf(s) !== null && s.day >= promoOf(s)!.start;
export const slotOf = (day: number): Slot | null => SLOTS.find((x) => SLOT_DAY[x] === weekdayOf(day)) ?? null;
export const nextMonday = (day: number) => day + 7 - weekdayOf(day);
export const isShow = (slot: Slot | null): slot is ShowId => slot !== null && slot !== "signing";
/** Week of the promotion on that day (1 is the first one). */
export const weekOf = (s: GameState, day: number) => 1 + Math.max(0, Math.floor((day - (promoOf(s)?.start ?? day)) / 7));
/** The day of a slot in the week of today. */
export const slotDay = (s: GameState, slot: Slot) => s.day - weekdayOf(s.day) + SLOT_DAY[slot];
/** The Sunday show invites whoever already sang in three (the first stage counts). */
export const GRAND_AFTER = 3;
export const grandOpen = (s: GameState) => stagesDone(s) >= GRAND_AFTER;
/** The first stage counts as one of the eight. */
export const stagesDone = (s: GameState) => Number(isDebuted(s)) + (promoOf(s)?.shows.length ?? 0);
export const trophies = (s: GameState) => (promoOf(s)?.shows ?? []).filter((x) => x.place === 1);
/** The commitment of today already happened. */
export const promoDone = (s: GameState, day = s.day) => Boolean(promoOf(s) && [...promoOf(s)!.shows, ...promoOf(s)!.signings].some((x) => x.day === day));

/** Why it can't be changed. past: the day is over. closed: the Sunday show didn't invite them yet. meeting: that Saturday is the fan club meeting (signingClosed). */
export type SlotBlock = "past" | "closed" | "meeting";
/** The Saturday of this week belongs to the fan club: no autographs, whatever the agenda says. */
export const signingClosed = (s: GameState) => isMeetingDay(s, slotDay(s, "signing"));
export function slotBlock(s: GameState, slot: Slot, plan: Plan): SlotBlock | null {
  const promo = promoOf(s);
  // What today is going to be was decided last night.
  if (!promo || promoOver(s) || (s.day >= promo.start && SLOT_DAY[slot] <= weekdayOf(s.day))) return "past";
  if (slot === "signing" && signingClosed(s)) return "meeting";
  return slot === "grand" && plan === "go" && !grandOpen(s) ? "closed" : null;
}
export function setSlot(state: GameState, slot: Slot, plan: Plan): GameState {
  const promo = promoOf(state);
  if (!promo || promo.agenda[slot] === plan || slotBlock(state, slot, plan)) return state;
  return withPromo(state, { agenda: { ...promo.agenda, [slot]: plan } });
}
const withPromo = (s: GameState, more: Partial<Promo>): GameState => ({ ...s, debutRoom: { ...s.debutRoom!, promo: { ...promoOf(s)!, ...more } } });
/** The player opened the agenda of this week. */
export const seeAgenda = (state: GameState): GameState => (promoOf(state)?.seen === false ? withPromo(state, { seen: true }) : state);
/** Han Seol's idea for the days that can still change. */
export const applySuggestion = (state: GameState): GameState => { const idea = suggestedAgenda(state); return SLOTS.reduce((s, slot) => setSlot(s, slot, idea[slot]), state); };

/** Would a rehearsal on that day of this week make them better? The same limit of the practice room (REHEARSAL.every). */
export function practiceCounts(s: GameState, slot: Slot): boolean {
  const day = slotDay(s, slot);
  let last = debutWork(s).gainDay ?? -99;
  for (const x of SLOTS) { const d = slotDay(s, x); if (d >= day) break; if (d > s.day && promoOf(s)?.agenda[x] === "practice" && d - last >= PRACTICE_EVERY) last = d; }
  return day - last >= PRACTICE_EVERY;
}
/** REHEARSAL.every in debut.ts. A literal: the two files load each other. */
const PRACTICE_EVERY = 5;

const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
/** What Han Seol looks at: how rested they are decides how much, and who else is there decides which shows. `close`: points from the first place. `other`: points for a show where they were not last week. */
export const SUGGEST = { rested: 80, tired: 42, empty: 25, cold: 55, close: 2, other: 3, apart: 80 } as const;
/**
 * A week that can be followed without looking: three days outside at the most (two shows and the autographs, or three shows
 * for a rested group that is close to winning), and at least one day off. Less when they are tired. A show for which
 * somebody would have to leave a job in the middle is not in it.
 */
export function suggestedAgenda(s: GameState): WeekAgenda {
  const out: WeekAgenda = { votes: "rest", plays: "rest", live: "rest", signing: "rest", grand: "rest" }, seven = theSeven(s);
  const energy = mean(seven.map((t) => t.energy)), club = signingClosed(s), here = (slot: Slot) => seven.every((t) => t.activity.kind !== "job" || s.day + t.activity.daysLeft <= slotDay(s, slot));
  const margin = (show: ShowId) => nearPoints(s, show, []) - Math.max(...rivalsOf(s, show, slotDay(s, show)).map((r) => r.points));
  // The four publics are different: whoever saw them last week can wait.
  const lastWeek = (promoOf(s)?.shows ?? []).filter((x) => x.day >= s.day - weekdayOf(s.day) - 7 && x.day < s.day - weekdayOf(s.day)).map((x) => x.show);
  const shows = SHOWS.filter((x) => here(x) && (x !== "grand" || grandOpen(s))).map((x) => ({ x, value: margin(x) - (lastWeek.includes(x) ? SUGGEST.other : 0) })).sort((a, b) => b.value - a.value);
  // A public that is forgetting them costs more than one tired night.
  const count = energy < SUGGEST.empty ? 1 : energy < SUGGEST.tired && hypeOf(s) >= SUGGEST.cold ? 1 : !club && energy >= SUGGEST.rested && shows.length > 3 && shows[2].value >= -SUGGEST.close ? 3 : 2;
  for (const { x } of shows.slice(0, count)) out[x] = "go";
  if (!club && here("signing") && energy >= SUGGEST.empty && count < 3) out.signing = "go";
  const free = SLOTS.filter((x) => out[x] !== "go" && !(club && x === "signing")), before = (x: Slot) => SHOWS.some((y) => out[y] === "go" && SLOT_DAY[y] > SLOT_DAY[x]);
  // One rehearsal, before a show, when it is worth something. The other free days are for sleeping.
  const work = energy >= SUGGEST.tired && (free.length > 1 || harmonyOf(s) < SUGGEST.apart) ? free.find((x) => here(x) && before(x) && slotDay(s, x) - (debutWork(s).gainDay ?? -99) >= PRACTICE_EVERY) : undefined;
  if (work) out[work] = "practice";
  return out;
}

/* ---------- Who else is there ---------- */

/** 15 February 2024. A literal: this file is read while engine.ts is still loading. */
export const NOCTYRA_DAY = 502;
/** NOCTYRA debuted (or is going to have, on that day). */
export const noctyraOut = (s: Pick<GameState, "day">, day = s.day) => day >= NOCTYRA_DAY;
/** How strong each group is, always the same. They get a little better every week, like everybody who sings every week. */
export const ACT_POWER: Record<ActId, number> = { noctyra: 61, act1: 46, act2: 49, act3: 52, act4: 58, act5: 61 };
/** One of each on every show: a group that is still growing, and a big one. */
const TIERS: ActId[][] = [["act4", "act5", "noctyra"], ["act1", "act2", "act3"]];
/** Each one has a show where its public is louder. */
const HOME: Record<ActId, ShowId> = { noctyra: "live", act1: "votes", act2: "plays", act3: "live", act4: "votes", act5: "grand" };
export const RIVAL = { home: 3, week: 0.8, weeks: 10, grand: 4, spread: 2, noctyraWeek: 7, noctyraWeight: 1.6 } as const;
/** Who else is there and how many points each one has, the strongest first. Known before going, and it doesn't change. */
export function rivalsOf(s: GameState, show: ShowId, day: number): Rival[] {
  const roll = roadDice(s, `rivals:${show}:${day}`), out = noctyraOut(s, day), weight = (a: ActId) => (a !== "noctyra" ? 1 : out ? RIVAL.noctyraWeight : 0);
  const two = TIERS.map((tier) => {
    let at = roll() * tier.reduce((n, a) => n + weight(a), 0);
    return tier.find((a) => (at -= weight(a)) <= 0) ?? tier[0];
  });
  // Everybody wants to see them in the week of their debut.
  if (out && day < NOCTYRA_DAY + RIVAL.noctyraWeek) two[0] = "noctyra";
  const grown = RIVAL.week * Math.min(RIVAL.weeks, weekOf(s, day) - 1);
  return two.map((act) => ({ act, points: Math.round(ACT_POWER[act] + grown + (HOME[act] === show ? RIVAL.home : 0) + (show === "grand" ? RIVAL.grand : 0) + (roll() * 2 - 1) * RIVAL.spread) }))
    .sort((a, b) => b.points - a.points);
}

/* ---------- The points ---------- */

const share = (n: number, from: number, to: number) => Math.max(0, Math.min(1, (n - from) / (to - from)));
/** The most each piece gives. The stage is what they trained: it is always the biggest part. */
export const SHOW_MAX: Record<ShowPiece, number> = { stage: 62, taste: 23, practice: 3, team: 4, pose: 8 };
/** The bar of the first stage (FIRST_STAGE_BAR): the same people are on that stage every week. */
export const SHOW_BAR = 48;
/** A rehearsal that counted is worth points for this many days. */
export const PRACTICE_DAYS = 4;
/** 0..1: how much each show likes them. votes: fans and momentum. plays: the song, the MV and its views. live: training, and how they did it tonight. */
const TASTE: Record<Exclude<ShowId, "grand">, (s: GameState, accuracy: number) => number> = {
  votes: (s) => 0.6 * share(s.fans, 10_000, 80_000) + 0.4 * share(hypeOf(s), 40, 100),
  plays: (s) => { const r = launchOf(s)?.release; return r ? 0.45 * (r.pieces.song / RELEASE_MAX.song) + 0.4 * (r.pieces.video / RELEASE_MAX.video) + 0.15 * share(r.views, 50_000, 500_000) : 0; },
  // The automatic mode is a good night; training is still two thirds of it.
  live: (s, accuracy) => 0.65 * share(voicePower(s), 50, 100) + 0.35 * (accuracy <= AUTO_ACCURACY ? 0.3 + 0.6 * accuracy : 0.6 + 0.8 * (accuracy - AUTO_ACCURACY)),
};
/** What the show looks at, 0..1. The Sunday one looks at everything. */
export const tasteShare = (s: GameState, show: ShowId, accuracy = AUTO_ACCURACY) => (show === "grand" ? mean([TASTE.votes(s, accuracy), TASTE.plays(s, accuracy), TASTE.live(s, accuracy)]) : TASTE[show](s, accuracy));

/** Reserves as backup dancers: whoever is at home and on her feet. Her training counts: a good dancer gives more. */
export const BACKUP = { energy: 15, dance: 65, mood: 6 } as const;
export const backupReady = (s: GameState): Trainee[] => { const ids = reserveIds(s); return s.trainees.filter((t) => ids.includes(t.id) && t.activity.kind !== "job" && t.energy >= BACKUP.energy); };
export const backupPoints = (s: GameState, ids: string[]) => Math.min(SHOW_MAX.team, backupReady(s).filter((t) => ids.includes(t.id)).reduce((n, t) => n + (t.attrs.dance >= BACKUP.dance ? 2 : 1), 0));

/** What each piece would be today, before the pose. `backup`: the reserves that go (true: everybody who can). `accuracy` 0.5 is the automatic mode. */
export function showForecast(s: GameState, show: ShowId, backup: boolean | string[], accuracy = AUTO_ACCURACY): Omit<Record<ShowPiece, number>, "pose"> & { stagePieces: Record<RehearsalPiece, number> } {
  const stage = singleOnStage(s, accuracy, SHOW_BAR), ids = Array.isArray(backup) ? backup : backup ? backupReady(s).map((t) => t.id) : [];
  return {
    // Each piece is rounded by itself: the numbers on the scoreboard are the whole sum.
    stage: Math.round((stage.score * SHOW_MAX.stage) / 100), taste: Math.round(SHOW_MAX.taste * tasteShare(s, show, accuracy)),
    practice: s.day - (debutWork(s).gainDay ?? -99) <= PRACTICE_DAYS ? SHOW_MAX.practice : 0, team: backupPoints(s, ids), stagePieces: stage.pieces,
  };
}
/** "Close to N points": the automatic mode, with the pose the team would choose. */
export function nearPoints(s: GameState, show: ShowId, backup: boolean | string[]): number {
  const f = showForecast(s, show, backup), pose = autoPose(s);
  return Math.min(100, f.stage + f.taste + f.practice + f.team + (pose ? posePoints(s, pose.who, pose.expression) : 0));
}
/** For the warning before going: who is tired, and how many points that takes from today. */
export const TIRED = { energy: 40, rested: 80 } as const;
export function tiredness(s: GameState, show: ShowId): { who: Trainee[]; points: number } {
  const seven = theSeven(s), who = seven.filter((t) => t.energy < TIRED.energy), ids = seven.map((t) => t.id);
  const rested: GameState = { ...s, trainees: s.trainees.map((t) => (ids.includes(t.id) ? { ...t, energy: Math.max(t.energy, TIRED.rested) } : t)) };
  const points = (g: GameState) => { const f = showForecast(g, show, false); return f.stage + f.taste; };
  return { who, points: Math.max(0, points(rested) - points(s)) };
}

/* ---------- A show ---------- */

/**
 * How many new people are still there for one more day of the same week (shows and autographs together): whoever goes to
 * everything sings for the same public again, and tired.
 */
export const WEEK_SHARE = [1, 1, 0.8, 0.2, 0.05] as const;
export const weekShare = (s: GameState) => { const promo = promoOf(s), n = promo ? [...promo.shows, ...promo.signings].filter((x) => x.week === promo.week).length : 0; return WEEK_SHARE[Math.min(n, WEEK_SHARE.length - 1)]; };
/** `fans`: for each point over `from`, before the team and the hype (fanGain), and more for whoever is ahead. By place: 1st, 2nd, 3rd. */
export const SHOW = { energy: 20, pay: M, from: 40, fans: 38, crowd: [1.4, 1.1, 1], hype: [7, 5, 4], fame: [10, 5, 3], mood: [12, 7, 5], harmony: 2 } as const;
/** The stage is over. `performance` missing: the automatic mode. The final pose comes next. */
export function playShow(state: GameState, backup: string[], performance?: StagePerformance): GameState {
  const promo = promoOf(state), show = slotOf(state.day);
  if (state.step !== "show" || !promo || !isShow(show) || promo.now?.stage) return state;
  const going = backupReady(state).map((t) => t.id).filter((id) => backup.includes(id)), f = showForecast(state, show, going, performance?.accuracy);
  return withPromo(state, { now: { stage: { score: f.stage, pieces: f.stagePieces, ...(performance ? { performance } : {}), backup: going } } });
}

/** Which face suits whom, and which one suits the concept of the group. Every personality has at least one. */
export const POSE_TRAITS: Record<Expression, readonly Trait[]> = { smile: ["cheerful", "shy", "hardworking"], wink: ["cheerful", "natural", "lazy", "competitive"], serious: ["perfectionist", "competitive", "hardworking"], heart: ["sensitive", "shy", "natural"] };
export const POSE_CONCEPT: Record<Concept, Expression> = { elegant: "serious", rebel: "serious", colorful: "smile", retro: "wink", dreamy: "heart" };
/** `base` + how she fills a camera (up to `charm`) + the face that suits her + the click. `auto`: the photographer of the show knows the job. */
export const POSE = { base: 2, charm: 2, fit: 2, click: 2, auto: 0.65, again: 2, viral: 7, every: 14, fans: 25, viralFans: 450, mood: 6 } as const;
const poseFits = (s: GameState, t: Trainee, expression: Expression) => traitsOf(t).some((x) => POSE_TRAITS[expression].includes(x)) || (debutWork(s).concept !== undefined && POSE_CONCEPT[debutWork(s).concept!] === expression);
/** again: the same one of them, or the same face, as in the last show. fits: this face suits her or the concept. */
export function poseNote(s: GameState, who: string, expression: Expression): "fits" | "again" | null {
  const last = promoOf(s)?.shows[0]?.pose, her = theSeven(s).find((t) => t.id === who);
  return last && (last.who === who || last.expression === expression) ? "again" : her && poseFits(s, her, expression) ? "fits" : null;
}
/** Points of a pose, 0..8: who, with which face, and the click (missing: the automatic mode). */
export function posePoints(s: GameState, who: string, expression: Expression, timing: number = POSE.auto): number {
  const her = theSeven(s).find((t) => t.id === who);
  if (!her) return 0;
  const raw = POSE.base + POSE.charm * share((her.attrs.visual + her.attrs.charisma) / 2, 45, 85) + (poseFits(s, her, expression) ? POSE.fit : 0) + POSE.click * Math.max(0, Math.min(1, timing)) - (poseNote(s, who, expression) === "again" ? POSE.again : 0);
  return Math.max(1, Math.min(SHOW_MAX.pose, Math.round(raw)));
}
/** A picture everybody shares: a new idea, on the right face, and very well done. Not two in two weeks. */
export const poseViral = (s: GameState, who: string, expression: Expression, timing?: number) =>
  poseNote(s, who, expression) === "fits" && posePoints(s, who, expression, timing) >= POSE.viral && !promoOf(s)?.shows.some((x) => x.pose.viral && s.day - x.day < POSE.every);
/** What the team would choose: whoever gives most, the killing part first among equals. */
export function autoPose(s: GameState): { who: string; expression: Expression } | null {
  const star = debutWork(s).single?.voices.parts.killing, seven = [...theSeven(s)].sort((a, b) => Number(b.id === star) - Number(a.id === star));
  const all = seven.flatMap((t) => EXPRESSIONS.map((expression) => ({ who: t.id, expression, points: posePoints(s, t.id, expression) })));
  if (!all.length) return null;
  const { who, expression } = all.reduce((a, b) => (b.points > a.points ? b : a));
  return { who, expression };
}

/** The pose closes the show: points, place, fans, trophy. */
export function finishShow(state: GameState, who: string, expression: Expression, timing?: number): GameState {
  const promo = promoOf(state), show = slotOf(state.day), stage = promo?.now?.stage;
  if (state.step !== "show" || !promo || !isShow(show) || !stage || !EXPRESSIONS.includes(expression) || !theSeven(state).some((t) => t.id === who)) return state;
  const next = clone(state), seven = theSeven(next), f = showForecast(state, show, stage.backup, stage.performance?.accuracy), points = posePoints(state, who, expression, timing), viral = poseViral(state, who, expression, timing);
  const pieces: Record<ShowPiece, number> = { stage: stage.score, taste: f.taste, practice: f.practice, team: f.team, pose: points };
  const score = SHOW_PIECES.reduce((n, p) => n + pieces[p], 0), grade = stageGrade(score), rivals = rivalsOf(state, show, state.day), place = 1 + rivals.filter((r) => r.points > score).length, at = place - 1;
  const crowd = weekShare(state), fans = fanGain(next, crowd * SHOW.fans * Math.max(8, score - SHOW.from) * SHOW.crowd[at]), poseFans = Math.round(crowd * (POSE.fans * points + (viral ? POSE.viralFans : 0))), fame = Math.min(1000, next.fame + SHOW.fame[at]) - next.fame;
  next.fans += fans;
  reconcile(next);
  next.fans += poseFans;
  gainFor(next, who, poseFans);
  next.fame += fame;
  next.money += SHOW.pay;
  const hype = addHype(next, SHOW.hype[at]);
  together(next, place === 1 ? SHOW.harmony : 0);
  for (const t of seven) { t.energy = Math.max(0, t.energy - SHOW.energy); t.mood = Math.min(100, t.mood + SHOW.mood[at] + (viral && t.id === who ? POSE.mood : 0)); }
  const dancers = next.trainees.filter((t) => stage.backup.includes(t.id));
  for (const t of dancers) { t.energy = Math.max(0, t.energy - BACKUP.energy); t.mood = Math.min(100, t.mood + BACKUP.mood); }
  const work = next.debutRoom!.promo!, first = !work.shows.length, firstTrophy = place === 1 && !trophies(state).length;
  work.shows = [{
    day: next.day, show, week: promo.week, score, grade, pieces, stagePieces: stage.pieces, rivals, place, backup: stage.backup,
    pose: { who, expression, ...(timing === undefined ? {} : { timing: Math.max(0, Math.min(1, timing)) }), points, ...(viral ? { viral } : {}), fans: poseFans }, ...(stage.performance ? { performance: stage.performance } : {}), fans, fame, hype, pay: SHOW.pay,
  }, ...work.shows];
  delete work.now;
  next.step = "show-result";
  next.log.unshift({ day: next.day, key: "logShow", vars: { show, place, score } });
  if (place === 1) next.log.unshift({ day: next.day, key: "logTrophy", vars: { show } });
  // Whoever was in the picture stands in front of the photo.
  const her = seven.find((t) => t.id === who)!, cast = [her, ...seven.filter((t) => t !== her)];
  if (first) remember(next, "firstShow", cast, { show, grade, place });
  if (place === 1) remember(next, "trophy", cast, { show });
  if (place === 1) pinPost(next, { topic: "trophy", tone: "love", vars: { show } });
  else if (first || !wallOf(next).some((p) => p.topic === "show" && next.day - p.day < 5)) pinPost(next, { topic: "show", tone: "love", vars: { show, place, grade } });
  if (viral) pinPost(next, { topic: "pose", tone: "love", who: personOf(her), vars: { show, expression } });
  if (first) noteGroupChat(next, "showGroup");
  if (firstTrophy) { tellPromo(next, "trophy", seven); noteGroupChat(next, "trophyGroup"); }
  if (viral) notePhone(next, { trigger: "pose", traineeId: who });
  if (dancers.length) tellPromo(next, "backup", dancers);
  return next;
}
export const lastShow = (s: GameState) => promoOf(s)?.shows[0] ?? null;
/** The whole group did something together today (in place): exactly this much harmony, and no cold week. */
function together(s: GameState, harmony: number) {
  s.lastSessionDay = s.day;
  if (harmony) s.harmony = Math.min(100, Math.round((harmonyOf(s) + harmony) * 100) / 100);
}

/* ---------- Autographs ---------- */

/** Who gets along with each kind of answer: every trait has at least one. */
export const TONE_TRAITS: Record<Tone, readonly Trait[]> = { playful: ["cheerful", "lazy", "natural"], warm: ["sensitive", "shy", "cheerful"], honest: ["perfectionist", "hardworking", "shy"], proud: ["competitive", "natural", "hardworking"] };
export const SIGNING_FANS = 5;
/** Ids of the requests in content/promo-copy.ts (Enredo adds them there and here, together). */
export const SIGNING_CARDS = ["first", "poster", "letter", "dance", "sister", "song", "set", "concept", "teaser", "part", "street", "night", "drawing", "dictionary", "badDay", "teacher", "grandma", "friends", "singer", "train", "note", "show"] as const;
export type SigningCard = (typeof SIGNING_CARDS)[number];
/** What a request remembers has to be true in this save (CARD_NEEDS in content/promo-copy.ts says it in words). The others are true for everybody who debuted. */
const CARD_FACT: Partial<Record<SigningCard, (s: GameState) => boolean>> = {
  set: (s) => Boolean(mvOf(s)?.scenes.length), concept: (s) => Boolean(debutWork(s).concept), teaser: (s) => countdownOf(s).posted.length > 0, part: (s) => Boolean(debutWork(s).single),
  street: (s) => (s.street?.times ?? 0) > 0, show: (s) => lastShow(s) !== null,
};
export const cardFits = (s: GameState, card: SigningCard) => CARD_FACT[card]?.(s) ?? true;
/** Every answer is a good one. The one that is really like her brings more fans, and she goes home happier. */
export const SIGNING = { energy: 8, hype: 3, mood: 4, fit: { fans: 130, mood: 3 }, other: { fans: 75 }, auto: 3 } as const;
export const toneFits = (t: Trainee, tone: Tone) => traitsOf(t).some((x) => TONE_TRAITS[tone].includes(x));
/** Requests already heard since the whole list was used for the last time: nobody asks the same thing before that. */
function heard(s: GameState, all: SigningCard[]): Set<string> {
  const used = new Set<string>();
  for (const x of [...(promoOf(s)?.signings ?? [])].reverse()) for (const { card } of x.turns) { if (all.every((c) => used.has(c))) used.clear(); used.add(card); }
  if (all.every((c) => used.has(c))) used.clear();
  return used;
}
/** The fans of today, in order: which request, which of the seven is sitting there, and the answers she could give. The same ones after a reload. */
export function signingLine(s: GameState): { card: SigningCard; who: string; tones: Tone[] }[] {
  const seven = theSeven(s), roll = roadDice(s, `signing:${s.day}`), mix = <T,>(list: readonly T[]) => list.map((x) => ({ x, n: roll() })).sort((a, b) => a.n - b.n).map((e) => e.x);
  if (!seven.length) return [];
  const all = SIGNING_CARDS.filter((c) => cardFits(s, c)), used = heard(s, all), order = mix(all), cards = [...order.filter((c) => !used.has(c)), ...order.filter((c) => used.has(c))];
  // Whoever talked least so far sits in front of the line.
  const turns = (id: string) => (promoOf(s)?.signings ?? []).reduce((n, x) => n + x.turns.filter((t) => t.who === id).length, 0), line = mix(seven).sort((a, b) => turns(a.id) - turns(b.id));
  return Array.from({ length: SIGNING_FANS }, (_, i) => {
    const her = line[i % line.length], good = mix(TONES.filter((t) => toneFits(her, t))), rest = mix(TONES.filter((t) => !toneFits(her, t)));
    // Three answers, always with one that is really like her.
    const three = [...good.slice(0, 2), ...rest].slice(0, 3), offered = three.length < 3 ? [...good, ...rest].slice(0, 3) : three;
    return { card: cards[i % cards.length], who: her.id, tones: TONES.filter((t) => offered.includes(t)) };
  });
}
/** `tones`: one for each fan of the line. Missing: the automatic mode. */
export function finishSigning(state: GameState, tones?: Tone[]): GameState {
  const promo = promoOf(state);
  if (state.step !== "signing" || !promo) return state;
  const next = clone(state), seven = theSeven(next), turns: SigningTurn[] = signingLine(state).map(({ card, who, tones: list }, i) => {
    const her = seven.find((t) => t.id === who)!, own = list.find((t) => toneFits(her, t)) ?? list[0], other = list.find((t) => !toneFits(her, t)) ?? own, asked = tones?.[i];
    // By themselves most of them say the right thing.
    const tone = asked && list.includes(asked) ? asked : tones ? list[0] : i < SIGNING.auto ? own : other;
    return { card, who, tone, fit: toneFits(her, tone) };
  });
  for (const t of seven) { t.energy = Math.max(0, t.energy - SIGNING.energy); t.mood = Math.min(100, t.mood + SIGNING.mood); }
  const crowd = weekShare(state);
  let fans = 0;
  for (const turn of turns) {
    const more = Math.round(crowd * (turn.fit ? SIGNING.fit.fans : SIGNING.other.fans)), her = seven.find((t) => t.id === turn.who)!;
    next.fans += more; fans += more;
    gainFor(next, turn.who, more);
    if (turn.fit) her.mood = Math.min(100, her.mood + SIGNING.fit.mood);
  }
  const work = next.debutRoom!.promo!;
  work.signings = [{ day: next.day, week: promo.week, turns, fans, hype: addHype(next, SIGNING.hype), ...(tones ? {} : { auto: true }) }, ...work.signings];
  together(next, 0);
  next.step = "signing-result";
  next.log.unshift({ day: next.day, key: "logSigning", vars: { fans } });
  remember(next, "signing", seven);
  const best = turns.findLast((t) => t.fit) ?? turns[0], her = seven.find((t) => t.id === best?.who);
  if (her) { pinPost(next, { topic: "signing", tone: "love", who: personOf(her), vars: { card: best.card } }); notePhone(next, { trigger: "signing", traineeId: her.id }); }
  return next;
}
export const lastSigning = (s: GameState) => promoOf(s)?.signings[0] ?? null;

/* ---------- Work outside ---------- */

/** The first day marked "go" that she would miss with this job, or null. The way out is always to change that day in the agenda. */
export function missesShow(s: GameState, traineeId: string, job: Pick<JobOffer, "days">): { day: number; slot: Slot } | null {
  const promo = promoOf(s);
  if (!promo || !promoOpen(s) || !theSeven(s).some((t) => t.id === traineeId)) return null;
  // Only this week is decided. Today counts until the show of today is over.
  for (let day = s.day; day < s.day + job.days && weekOf(s, day) === weekOf(s, s.day); day += 1) {
    const slot = slotOf(day);
    if (slot && promo.agenda[slot] === "go" && !(day === s.day && promoDone(s))) return { day, slot };
  }
  return null;
}
/** The plan of the seven gives way to the agenda on that day: nobody trains or goes out to work by the week on the fridge. */
export const promoDay7 = (s: GameState, traineeId: string, day = s.day): boolean => {
  const slot = slotOf(day), promo = promoOf(s);
  // The afternoon of the fan club comes before everything, also after the weeks of promotion ended.
  if (meetingOf(s)?.booked && isMeetingDay(s, day) && theSeven(s).some((t) => t.id === traineeId)) return true;
  if (!slot || !promo || !promoOpen(s) || weekOf(s, day) !== promo.week || !theSeven(s).some((t) => t.id === traineeId)) return false;
  return promo.agenda[slot] !== "practice" || debutWork(s).gainDay === day;
};
/** She was on a stage, at the table or in a full rehearsal on that day: the evening gives nothing back (the energy it took is already the whole cost). */
export function workedToday(s: GameState, traineeId: string, day: number): boolean {
  const promo = promoOf(s), slot = slotOf(day);
  if (meetingDone(s) && isMeetingDay(s, day) && theSeven(s).some((t) => t.id === traineeId)) return true;
  if (!promo || !slot) return false;
  const show = promo.shows.find((x) => x.day === day);
  if (show?.backup.includes(traineeId)) return true;
  return theSeven(s).some((t) => t.id === traineeId) && (Boolean(show) || promo.signings.some((x) => x.day === day) || (promo.agenda[slot] === "practice" && debutWork(s).gainDay === day && promoOpen(s)));
}

/* ---------- The day ---------- */

/** A day off that was chosen is better than an empty evening: this comes on top of what a day of rest gives. */
export const REST = { energy: 10, mood: 6, harmony: 1 } as const;
function restDay7(s: GameState) {
  for (const t of theSeven(s)) if (t.activity.kind !== "job") { t.energy = Math.min(100, t.energy + REST.energy); t.mood = Math.min(100, t.mood + REST.mood); }
  together(s, REST.harmony);
}
/** Starts the promotion, turns the week and does what the agenda says for today, except what stops the clock (in place). Called by launchDay. Returns the news. */
export function promoDay(s: GameState): DayEvent[] {
  if (!isDebuted(s) || !s.debutRoom) return [];
  const work = s.debutRoom.promo ??= { start: nextMonday(s.day - 1), week: 1, agenda: { votes: "rest", plays: "rest", live: "rest", signing: "rest", grand: "rest" }, seen: false, shows: [], signings: [] };
  const events: DayEvent[] = [], slot = slotOf(s.day);
  if (s.day === NOCTYRA_DAY) { events.push({ key: "eventNoctyraDebut" }); noteGroupChat(s, "noctyraDebutGroup"); }
  if (s.day < work.start || work.over !== undefined) return events;
  if (weekdayOf(s.day) === 0) {
    const last = [...work.shows, ...work.signings].filter((x) => s.day - x.day <= 7).length;
    if (last >= 3) noteGroupChat(s, "weekGroup");
    // Six weeks, and then only as long as something is missing. Nobody loses anything by taking longer.
    if (s.day > work.start && work.week >= PROMO_WEEKS && stagesDone(s) >= PHASE2.stages && s.fans >= PHASE2.fans) { work.week = weekOf(s, s.day); work.over = s.day; return events; }
    work.week = weekOf(s, s.day);
    work.agenda = suggestedAgenda(s);
    work.seen = false;
    events.push({ key: "eventPromoWeek", vars: { week: work.week } });
    s.log.unshift({ day: s.day, key: "logPromoWeek", vars: { week: work.week } });
  }
  const tomorrow = slotOf(s.day + 1), seven = theSeven(s);
  if (!work.shows.length && isShow(tomorrow) && work.agenda[tomorrow] === "go" && weekdayOf(s.day) < 6) tellPromo(s, "firstShow", seven);
  // The day of the fan club meeting has nothing else in it (meeting.ts).
  if (!slot || meetingToday(s)) return events;
  if (slot === "grand" && work.agenda.grand === "go" && !grandOpen(s)) work.agenda.grand = "rest";
  // Too tired to rehearse: they go home, and it is a day off like any other.
  if (work.agenda[slot] === "practice" && rehearsalBlock(s).tired.length) work.agenda[slot] = "rest";
  // Nobody misses it: whoever is still out (an old save, a job from last week) finished early, and the job is paid in full.
  if (work.agenda[slot] === "go") for (const t of seven) if (t.activity.kind === "job") finishJob(s, t, events);
  if (work.agenda[slot] === "practice" && singleStep(s) === "ready" && rehearsalWait(s) === 0 && rehearsalBlock(s).open) { rehearseNow(s); together(s, 0); events.push({ key: "eventPractice" }); }
  if (work.agenda[slot] === "rest") { restDay7(s); events.push({ key: "eventPromoRest" }); }
  return events;
}
/** After the plan of the day (in place): on a day of the agenda the seven do nothing else, and tomorrow each one goes back to what she was doing. */
export function promoMorning(s: GameState) {
  if (meetingToday(s) || (promoOpen(s) && slotOf(s.day))) sendToRest(s, theSeven(s).filter((t) => promoDay7(s, t.id)));
}
/** Today is a day of show or autographs (in place): stops the clock. Called by endOfDay. */
export function openPromoDay(s: GameState): boolean {
  const slot = slotOf(s.day), promo = promoOf(s);
  if (s.step !== "hub" || !promoOpen(s) || !slot || promo!.agenda[slot] !== "go" || promoDone(s) || (slot === "signing" && signingClosed(s))) return false;
  s.step = slot === "signing" ? "signing" : "show";
  return true;
}
/** They stay home today after all, before the stage or the table: a day off, and nothing is charged. What waited for them comes now. */
export function skipToday(state: GameState): GameState {
  const promo = promoOf(state), slot = slotOf(state.day);
  if ((state.step !== "show" && state.step !== "signing") || !promo || !slot || promo.now?.stage) return state;
  const next = clone(state);
  next.step = "hub";
  next.debutRoom!.promo!.agenda[slot] = "rest";
  restDay7(next);
  return endOfDay(next);
}
/** For the strip of the week. */
export const promoMark = (s: GameState, day: number): ("show" | "signing" | "noctyra")[] => {
  const promo = promoOf(s), slot = slotOf(day);
  const go = promo && promoOpen(s) && slot && weekOf(s, day) === promo.week && promo.agenda[slot] === "go" && !(day === s.day && !promoDone(s) && s.step === "hub");
  return [...(day === NOCTYRA_DAY && isDebuted(s) ? ["noctyra" as const] : []), ...(go ? [slot === "signing" ? "signing" as const : "show" as const] : [])];
};
