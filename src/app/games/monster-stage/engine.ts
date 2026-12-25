/**
 * Monster Stage — game rules for Fase 0 (prototype).
 *
 * Everything here is pure: the React layer keeps one `GameState` object, passes it through these
 * functions and saves the result in localStorage. Numbers are first-pass values from the game
 * design doc and are meant to be tuned during playtests.
 */

import { DORM_REST, facilitiesDay, fanGain, hasRoom, staffOf, staffPower } from "./facilities.ts";
import { missesDebut } from "./launch.ts";
import { missesMeeting } from "./meeting.ts";
import { memoryDay, remember, rememberArrival } from "./memories.ts";
import { TRAINEE_NAMES } from "./names.ts";
import { TIRED_ENERGY, notePhone, phoneDay, tellArrival, tellGoodbye } from "./phone.ts";
import { gainFor, reconcile } from "./popularity.ts";
import { applyPlan, groupSessions, harmonyDay, harmonyNews, harmonyOf, keepToday, pairMoment, ROOM_OF, routineOf, traineeLeft, trainingDay } from "./routine.ts";
import { debutDay } from "./debut.ts";
import { jobHype, roadDay } from "./road.ts";
import { missesShow, promoMorning, workedToday } from "./promo.ts";
import { comeBack, offToday, plotTraining, restDay, sendToRest, teacherLockDays } from "./plot.ts";
import { finishSolo, startSolo } from "./solo.ts";
import { M } from "./units.ts";
import { settleWeek } from "./weekly.ts";

export { M };

export const SAVE_KEY = "monster-stage:v1";
export const SAVE_VERSION = 2;

/** Game calendar: day 0 is 1 Oct 2022. The Fase 0 closing news lands on 30 Dec 2022. */
export const START_DATE = Date.UTC(2022, 9, 1);
export const NEWS_DAY = 90;

export const ATTRS = ["vocal", "dance", "rap", "visual", "charisma", "variety"] as const;
export type Attr = (typeof ATTRS)[number];

export const RANKS = ["D", "C", "B", "A", "S", "SS"] as const;
export type Rank = (typeof RANKS)[number];

export type Origin = "kr" | "jp" | "th" | "br" | "us" | "cn" | "ph" | "id" | "au";

export type Look = {
  skin: number;
  hair: number;
  hairStyle: number;
  bangs: number;
  eyes: number;
  outfit: number;
  accessory: number;
  /** Index of the anime portrait illustration (public/games/monster-stage/faces/fNN.webp). */
  face?: number;
};

export type Activity =
  | { kind: "rest" }
  | { kind: "train"; attr: Attr }
  /** P2: together with everyone who has the same attribute today (routine.ts), or a day with the teacher. */
  | { kind: "group"; attr: Attr }
  | { kind: "class"; attr: TeacherRole }
  | { kind: "job"; jobId: string; daysLeft: number };

/** The attribute she works on today, alone, together or with the teacher (null: resting or on a job). */
export const trainedAttr = (a: Activity): Attr | null => ("attr" in a ? a.attr : null);

export type Trainee = {
  id: string;
  name: string;
  origin: Origin;
  age: number;
  attrs: Record<Attr, number>;
  potential: number;
  energy: number;
  mood: number;
  look: Look;
  activity: Activity;
  traits?: Trait[];
  /** Teacher's advice accepted: faster gains in one attribute until this day. */
  focus?: { attr: Attr; until: number };
  /** Won the monthly evaluation: training suffers until this day if her mood drops below 40. */
  pressureUntil?: number;
  /** Came last in the monthly evaluation: +30% training until this day. */
  driveUntil?: number;
  joinedDay: number;
  batch: number;
};

export type Candidate = Omit<Trainee, "activity" | "joinedDay" | "batch" | "energy" | "mood"> & {
  rank: Rank;
  cost: number;
};

export type TeacherRole = "vocal" | "dance" | "rap";

export type Teacher = {
  id: string;
  name: string;
  role: TeacherRole;
  level: number;
  salary: number;
  teaching: boolean;
};

export type JobKind = "model" | "backing" | "dancer" | "cover";

export type JobOffer = {
  id: string;
  kind: JobKind;
  client: number;
  days: number;
  pay: number;
  fame: number;
  fans: number;
  need: { attr: Attr; min: number } | null;
  expiresDay: number;
  /** D..SS: higher ranks pay more, bring more fans and ask for stronger trainees. */
  rank?: Rank;
  /** Fase 2, after the debut: somebody asked for her by name (solo.ts). Nobody else can take it. */
  solo?: { who: string; type: SoloType };
};
export const SOLO_TYPES = ["magazine", "commercial", "variety", "ost", "host"] as const;
export type SoloType = (typeof SOLO_TYPES)[number];

export type AuditionKind = "local" | "national" | "global";

export type LogEntry = { day: number; key: string; vars?: Record<string, string | number> };

export type Step =
  | "intro"
  | "setup"
  | "audition-intro"
  | "first-audition"
  | "after-audition"
  | "hub"
  | "scene-vanta"
  | "scene-invite"
  | "showcase-setup"
  | "showcase-result"
  | "news"
  | "phase-done"
  | "phase1-intro"
  | "song-stage"
  | "song-result"
  | "eval-setup"
  | "eval-result"
  /** P5: a dated scene (plot.now), the final evaluation, the lineup and the end of the Fase. */
  | "scene"
  | "final-setup"
  | "final-result"
  | "final-lineup"
  | "phase1-done"
  /** Fase 2 (launch.ts): the night of the debut, from midnight to the first stage, and how it went. */
  | "debut-night"
  | "debut-result"
  /** Fase 2, package 4 (promo.ts): a music show, its scoreboard, an autograph session and how it went. */
  | "show"
  | "show-result"
  | "signing"
  | "signing-result"
  /** Fase 2, package 5: the meeting with the fan club (meeting.ts), how it went, and the end of the Fase (phase2.ts). */
  | "meeting"
  | "meeting-result"
  | "phase2-done";

export type Objective = "teacher" | "week" | "job";

/** Personality: changes how a trainee trains, rests and works. */
export const TRAITS = ["hardworking", "lazy", "shy", "competitive", "cheerful", "perfectionist", "natural", "sensitive"] as const;
export type Trait = (typeof TRAITS)[number];

export type ShowcaseRecord = {
  lineup: string[]; song: "ballad" | "dance" | "hiphop"; score: number; grade: Rank; money: number; fans: number; fame: number;
  /** Part of the score that came from training; the rest came from the performance. Missing in saves from before the Stage. */
  training?: number;
  performance?: import("./stage/contract").StagePerformance;
  /** Trainee who had the killing part. */
  killing?: string;
};
export type StreetRecord = Omit<ShowcaseRecord, "fame"> & { day: number; times: number; mood: number; /** P4: the seed of the group's own song (road.ts), when they sang it. */ own?: number; /** P6: hype it brought, once the road is open. */ hype?: number };

export type GameState = {
  version: number;
  step: Step;
  agencyName: string;
  managerName: string;
  day: number;
  money: number;
  loan: number;
  /** Everything ever borrowed (start loan + bank loans): sets the monthly installment. */
  loanTaken?: number;
  fame: number;
  fans: number;
  trainees: Trainee[];
  teachers: Teacher[];
  candidates: Candidate[];
  auditionKind: AuditionKind | "first" | null;
  auditionCooldown: Record<AuditionKind, number>;
  jobs: JobOffer[];
  activeJobs?: JobOffer[];
  log: LogEntry[];
  objectives: Record<Objective, boolean>;
  weekStartDay: number | null;
  phaseDone: boolean;
  seen: string[];
  /** A company "came to us": job id shown as a business-proposal popup. */
  proposal?: string | null;
  lastProposalDay?: number;
  /** Today's training tip from a teacher, shown as a popup. */
  suggestion?: { teacherId: string; traineeId: string; attr: Attr; day: number } | null;
  lastSuggestionDay?: number;
  lastSuggestionTrainee?: string;
  /** A small story event with two choices (see phase0.ts). */
  event?: { id: string; traineeId: string; otherId?: string; day: number } | null;
  nextEventDay?: number;
  /** R4: day of the last trainee event and who was in it (the next training tip skips them). */
  lastEventDay?: number;
  lastEventTrainees?: string[];
  /**
   * R4: the 7 trainees chosen to debut (set by the Fase 1 lineup screen, still "coming soon").
   * Anyone else in the agency is a reserve. Undefined until the player picks; see reserveIds().
   */
  lineup?: string[];
  /** Follow-up scene versions already shown, per "event:choice", so they rotate before repeating. */
  scenesUsed?: Record<string, number[]>;
  /** Day of each trainee's last birthday event (one per trainee per year). */
  birthdays?: Record<string, number>;
  /** Guided tutorial: current step index, or "done"/"skipped". */
  tutorial?: number | "done" | "skipped";
  /** First-time help bubbles already shown (event, proposal, tip, showcase...). */
  helpSeen?: string[];
  /** Story Fase the save is in (0 = Abertura, 1 = Pré-Debut). */
  phase?: number;
  /** Monthly evaluations, newest first (see phase1.ts). */
  evals?: import("./phase1").EvalRecord[];
  /** Weekly goal counters for the current week, and the last week's report (see weekly.ts). */
  week?: import("./weekly").WeekStats;
  weekReport?: import("./weekly").WeekReport | null;
  showcase?: ShowcaseRecord | null;
  /** Street stage (see phase0.ts): the last one played and how many so far. Undefined until the first. */
  street?: StreetRecord;
  /** P2 (routine.ts): weekly plan and harmony 0..100. Undefined = no plan yet, HARMONY.start. */
  routine?: import("./routine").RoutineState;
  harmony?: number;
  /** Day of the last group session, and of the last pair moment. */
  lastSessionDay?: number;
  lastMomentDay?: number;
  /** P2 (facilities.ts): renovations, staff, and who left for good (they do not come back as candidates). */
  building?: import("./facilities").BuildingState;
  staff?: import("./facilities").StaffMember[];
  staffGone?: import("./facilities").StaffId[];
  /** Two trainees clicked or clashed today: a tiny scene over the agency (never stops the clock). */
  moment?: { n: string; o: string; kind: "click" | "clash"; version: number; day: number } | null;
  /** Vanta wants someone from the team: the scene waits for the player's answer. */
  poach?: { staffId: import("./facilities").StaffId; day: number } | null;
  /** Days on which Vanta called, answered or not. */
  poachCalls?: number[];
  /** P3 (phone.ts, memories.ts): chats of the manager's phone and the album. Undefined until the first one. */
  phone?: import("./phone").PhoneState;
  memories?: import("./memories").Memory[];
  /** P4 (road.ts): hype, introduction videos, group name, fan club and the pre-debut song. Undefined until something happens. */
  road?: import("./road").RoadState;
  /** P5 (plot.ts, final.ts): story of Fase 1, news, final evaluation and debut. Undefined before Fase 1. */
  plot?: import("./plot").PlotState;
  /** Fase 2 (debut.ts): the concept, the debut single, the rehearsals, the music video (mv.ts) and the countdown (teasers.ts). Undefined until the first choice. */
  debutRoom?: import("./debut").DebutWork;
  /** Player setting: false = no popups for urgent offers or training tips. */
  popups?: boolean;
  nextId: number;
  batches: number;
  seed: number;
};

/* ------------------------------------------------------------------ */
/* Random numbers: a small seeded generator so a save always replays. */
/* ------------------------------------------------------------------ */

export function rng(state: GameState) {
  // mulberry32
  let t = (state.seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function between(state: GameState, min: number, max: number) {
  return min + rng(state) * (max - min);
}

export function int(state: GameState, min: number, max: number) {
  return Math.floor(between(state, min, max + 1));
}

export function pick<T>(state: GameState, list: readonly T[]): T {
  return list[Math.floor(rng(state) * list.length)];
}

function weighted<T extends string>(state: GameState, weights: Partial<Record<T, number>>): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng(state) * total;
  for (const [key, w] of entries) {
    roll -= w;
    if (roll <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

/* ------------------------------------------------------------------ */
/* Economy constants (won).                                            */
/* ------------------------------------------------------------------ */

/**
 * Etapa R2 · decision 1a (harder economy), checked with scripts/monster-stage-sim.mjs:
 *   rent           ₩10 mi  -> ₩15 mi  per month
 *   allowance      ₩1 mi   -> ₩1.5 mi per trainee per month
 *   JOB_PAY_SCALE  0.2     -> 0.04    (every job pays 1/5; the smallest offers keep a ₩0.1 mi floor)
 *
 * Etapa R3 · decision 1a (jobs worth taking again, tighter bills), checked with the simulator
 * (1000 games per style, days 0-273):
 *   JOB_PAY_SCALE   0.04     -> 0.2     (at zero fame: B ≈ ₩1-2 mi, A ≈ ₩2-3 mi, S ≈ ₩3-5 mi, SS ≈ ₩6-8 mi;
 *                                       the trainee fit adds up to +50% and fame up to +50%)
 *   job fame boost  +100% per 200 fame, no cap -> +100% per 400 fame, at most +50% (jobFameBoost)
 *   new job offers  every JOB_REFRESH_DAYS, or the next day when the board was empty -> only every JOB_REFRESH_DAYS
 *   rent            ₩15 mi   -> ₩23 mi  per month
 *   allowance       ₩1.5 mi  -> ₩2.5 mi per trainee per month
 *   teacher salary  ₩3 mi    -> ₩2.5 mi per month (so a third teacher is not punished twice)
 *   An agency of 7 trainees and 2 teachers now pays ₩45.5 mi on the 1st (was ₩31.5 mi).
 * Unchanged: start money and loan, teacher hire, open classes, auditions, contracts, the first
 * audition's guaranteed A-or-better candidate, showcase prizes and event money.
 *
 * Etapa R4 · national auditions only after the YG news (day 90) made Fase 0 cheaper (local
 * auditions cost ₩5 mi, national ₩30 mi), so the balanced player of the simulator almost never went
 * bankrupt (0.5%, goal 3-10%):
 *   rent            ₩23 mi   -> ₩26.5 mi per month
 *   teacher salary  ₩2.5 mi  -> ₩2 mi   per month (so the all-teachers player stays near 30% bankrupt)
 *   7 trainees + 2 teachers now pay ₩48 mi on the 1st (was ₩45.5 mi).
 *   Balanced: bankrupt 0.5% -> 3.7%, Fase 0 goal 79.5% (with PHASE0_FANS_GOAL 1350); spender 30.1%.
 *
 * Etapa R2 · decision 2a (loan repayment): from month 12 of the game (1 Oct 2023, day
 * LOAN_REPAY_DAY) everything borrowed (start loan + bank loans) is paid back in LOAN_MONTHS
 * monthly installments on the 1st, with a warning LOAN_WARNING_DAYS before the first one.
 */
export const ECONOMY = {
  startMoney: 200 * M,
  startLoan: 120 * M,
  rent: 26.5 * M,
  allowance: 2.5 * M,
  teacherHire: 5 * M,
  teacherSalary: 2 * M,
  classIncomeWeek: 2 * M,
  bankLoan: 50 * M,
  auditionCost: { local: 5 * M, national: 30 * M, global: 150 * M } as Record<AuditionKind, number>,
  auditionCooldownDays: 30,
  contractCost: { D: 2 * M, C: 4 * M, B: 8 * M, A: 15 * M, S: 30 * M, SS: 60 * M } as Record<Rank, number>,
};

/** Day of the first loan installment: 1 Oct 2023, twelve months after the game starts. */
export const LOAN_REPAY_DAY = Math.round((Date.UTC(2023, 9, 1) - START_DATE) / 86_400_000);
/** Installments: everything borrowed is paid back in this many months. */
export const LOAN_MONTHS = 24;
export const LOAN_WARNING_DAYS = 30;
/**
 * Etapa R3 · decision 2a (late installment): when the cash on the 1st (after the bills) does not
 * cover the installment, nothing is charged; the bank adds a fine of LOAN_LATE_FINE (10%) of the
 * installment to the debt, and the agency loses LOAN_LATE_FAME fame. The installment itself stays
 * in the debt, so the loan takes longer to pay off.
 */
export const LOAN_LATE_FINE = 0.1;
export const LOAN_LATE_FAME = 3;
export function loanLateFine(installment: number) {
  return Math.ceil((installment * LOAN_LATE_FINE) / (M / 10)) * (M / 10);
}

const RANK_MEAN: Record<Rank, number> = { D: 22, C: 37, B: 52, A: 67, S: 81, SS: 92 };

const RANK_WEIGHTS: Record<AuditionKind | "first", Partial<Record<Rank, number>>> = {
  first: { D: 30, C: 35, B: 25, A: 10 },
  local: { D: 35, C: 35, B: 22, A: 7, S: 1 },
  national: { D: 10, C: 30, B: 35, A: 20, S: 4.5, SS: 0.5 },
  global: { C: 10, B: 35, A: 35, S: 17, SS: 3 },
};

export function rankOf(attrs: Record<Attr, number>): Rank {
  const avg = ATTRS.reduce((sum, a) => sum + attrs[a], 0) / ATTRS.length;
  if (avg >= 90) return "SS";
  if (avg >= 75) return "S";
  if (avg >= 60) return "A";
  if (avg >= 45) return "B";
  if (avg >= 30) return "C";
  return "D";
}

/* ------------------------------------------------------------------ */
/* Names. Never the names of the real BABYMONSTER members.             */
/* ------------------------------------------------------------------ */

export type NamePool = { family: string[]; given: string[]; familyFirst: boolean };

/** Trainee names live in names.ts (written by the story team, checked against real idols). */

const ORIGIN_WEIGHTS: Record<AuditionKind | "first", Partial<Record<Origin, number>>> = {
  first: { kr: 1 },
  local: { kr: 1 },
  national: { kr: 1 },
  global: { jp: 22, th: 18, br: 12, us: 12, cn: 12, ph: 10, id: 8, au: 6 },
};

/**
 * The only place that says which names a trainee can get, per origin. The story team is writing a
 * longer list (names.ts, TRAINEE_NAMES, same shape as NAMES): to use it, return that here.
 */
export function traineeNamePool(origin: Origin): NamePool {
  return TRAINEE_NAMES[origin];
}

/** Staff names: a trainee never gets one of these, nor their given names. */
const STAFF_NAMES = ["Han Seol", "Choi Hana", "Lee Dongmin", "Oh Taeyang"];

const fullName = (pool: NamePool, family: string, given: string) => (pool.familyFirst ? `${family} ${given}` : `${given} ${family}`);

/**
 * A name nobody in the agency has (trainees and open candidates, passed in `taken`), drawn evenly
 * from the free combinations. It also avoids a given name already in use, so the group never has
 * two "Yujin" when there is another choice.
 */
export function makeName(state: GameState, origin: Origin, taken: Set<string>) {
  const blocked = new Set([...taken, ...STAFF_NAMES]);
  const words = new Set([...blocked].flatMap((n) => n.split(" ")));
  const free = (pool: NamePool) => pool.family.flatMap((family) => pool.given
    .filter((given) => !blocked.has(fullName(pool, family, given)))
    .map((given) => ({ name: fullName(pool, family, given), given })));
  const own = free(traineeNamePool(origin));
  // A full pool (never in normal play) borrows from the Korean list before falling back to a number.
  const options = own.length ? own : free(traineeNamePool("kr"));
  const fresh = options.filter((o) => !words.has(o.given));
  const list = fresh.length ? fresh : options;
  if (list.length) return pick(state, list).name;
  let n = 2;
  const base = fullName(traineeNamePool(origin), traineeNamePool(origin).family[0], traineeNamePool(origin).given[0]);
  while (blocked.has(`${base} ${n}`)) n += 1;
  return `${base} ${n}`;
}

/* ------------------------------------------------------------------ */
/* Candidates and auditions.                                          */
/* ------------------------------------------------------------------ */

export const FACE_COUNT = 33;

/** A portrait nobody in the agency (or in this audition) is using yet. */
function pickFace(state: GameState, taken: Set<string>) {
  const used = new Set([...state.trainees, ...state.candidates].map((p) => p.look.face));
  for (const key of taken) if (key.startsWith("face:")) used.add(Number(key.slice(5)));
  const free = Array.from({ length: FACE_COUNT }, (_, i) => i).filter((i) => !used.has(i));
  return free.length ? free[int(state, 0, free.length - 1)] : int(state, 0, FACE_COUNT - 1);
}

const CLASH: Partial<Record<Trait, Trait[]>> = {
  hardworking: ["lazy"], lazy: ["hardworking", "perfectionist"], perfectionist: ["lazy"], shy: ["natural"], natural: ["shy"], cheerful: ["sensitive"], sensitive: ["cheerful"],
};

/** Old saves had no personality: give each trainee a stable one from her id. */
/** Personality traits stay hidden ("???") until the trainee has lived in the agency this many days. */
export const TRAIT_REVEAL_DAYS = 14;

export function traitsRevealed(t: { joinedDay: number }, day: number) {
  return day - t.joinedDay >= TRAIT_REVEAL_DAYS;
}

export function traitsOf(t: { id: string; traits?: Trait[] }): Trait[] {
  if (t.traits?.length) return t.traits;
  const n = [...t.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [TRAITS[n % TRAITS.length]];
}

function makeCandidate(state: GameState, rank: Rank, origin: Origin, taken: Set<string>): Candidate {
  const mean = RANK_MEAN[rank];
  const strength = pick(state, ATTRS);
  const attrs = {} as Record<Attr, number>;
  for (const attr of ATTRS) {
    const bonus = attr === strength ? 12 : 0;
    attrs[attr] = Math.round(clamp(mean + between(state, -11, 11) + bonus, 3, 99));
  }
  // Keep the rank promised by the roll even after the random spread.
  let guard = 0;
  while (rankOf(attrs) !== rank && guard < 40) {
    const diff = RANKS.indexOf(rank) - RANKS.indexOf(rankOf(attrs));
    const attr = pick(state, ATTRS);
    attrs[attr] = clamp(attrs[attr] + (diff > 0 ? 4 : -4), 3, 99);
    guard += 1;
  }
  const avg = ATTRS.reduce((sum, a) => sum + attrs[a], 0) / ATTRS.length;
  const name = makeName(state, origin, taken);
  taken.add(name);
  const face = pickFace(state, taken);
  taken.add(`face:${face}`);
  const first = pick(state, TRAITS);
  const traits: Trait[] = between(state, 0, 1) < 0.45 ? [first, pick(state, TRAITS.filter((t) => t !== first && !CLASH[first]?.includes(t)))] : [first];

  return {
    id: `c${(state.nextId += 1)}`,
    name,
    origin,
    age: int(state, 14, 19),
    attrs,
    potential: Math.round(clamp(avg + between(state, 14, 34), 40, 100)),
    traits,
    look: {
      skin: int(state, 0, 4),
      hair: int(state, 0, 9),
      hairStyle: int(state, 0, 4),
      bangs: int(state, 0, 3),
      eyes: int(state, 0, 5),
      outfit: int(state, 0, 7),
      accessory: int(state, 0, 5),
      face,
    },
    rank,
    cost: ECONOMY.contractCost[rank],
  };
}

function takenNames(state: GameState) {
  return new Set([...state.trainees.map((t) => t.name), ...state.candidates.map((c) => c.name)]);
}

/** First audition: 5 candidates, at least one A or better (small chance of S or SS). */
export function rollFirstAudition(state: GameState): GameState {
  const next = clone(state);
  const taken = takenNames(next);
  const star = weighted<Rank>(next, { A: 85, S: 12, SS: 3 });
  const ranks: Rank[] = [star];
  for (let i = 0; i < 4; i += 1) ranks.push(weighted<Rank>(next, RANK_WEIGHTS.first));
  // Shuffle so the guaranteed star is not always first.
  for (let i = ranks.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng(next) * (i + 1));
    [ranks[i], ranks[j]] = [ranks[j], ranks[i]];
  }
  next.candidates = ranks.map((rank) => ({ ...makeCandidate(next, rank, "kr", taken), cost: 0 }));
  next.auditionKind = "first";
  // The agency has a name and a door: the first photo.
  remember(next, "opening", []);
  return next;
}

/**
 * R4: national auditions open with the YG news that closes Fase 0 (day NEWS_DAY). Before it only
 * local auditions (weaker candidates) are open. Saves already past the news keep them open.
 */
export function nationalOpen(state: GameState) {
  return (state.phase ?? 0) >= 1 || state.phaseDone || state.day >= NEWS_DAY;
}

export function auditionLocked(kind: AuditionKind, state: GameState): "phase" | "cooldown" | "money" | null {
  // Global auditions open once the seven of the debut are chosen (end of Fase 1); national ones after the YG news (end of Fase 0).
  if (kind === "global" && !state.plot?.debut && (state.phase ?? 0) < 2) return "phase";
  if (kind === "national" && !nationalOpen(state)) return "phase";
  if (state.auditionCooldown[kind] > state.day) return "cooldown";
  if (state.money < ECONOMY.auditionCost[kind]) return "money";
  return null;
}

export function openAudition(state: GameState, kind: AuditionKind): GameState {
  if (auditionLocked(kind, state)) return state;
  const next = clone(state);
  next.money -= ECONOMY.auditionCost[kind];
  next.auditionCooldown[kind] = next.day + ECONOMY.auditionCooldownDays;
  const taken = takenNames(next);
  next.candidates = Array.from({ length: 5 }, () =>
    makeCandidate(next, weighted<Rank>(next, RANK_WEIGHTS[kind]), weighted<Origin>(next, ORIGIN_WEIGHTS[kind]), taken),
  );
  next.auditionKind = kind;
  next.log.unshift({ day: next.day, key: "logAudition", vars: { kind } });
  return next;
}

/**
 * R4 · roster limit (Kelvin's choice "limit of 10 + reserves"): the agency holds at most ROSTER_MAX
 * trainees. Auditions still open when it is full, but hiring needs a free place: end someone's
 * contract first (releaseTrainee). DEBUT_SIZE of them debut; the rest are reserves.
 */
export const ROSTER_MAX = 10;
export const DEBUT_SIZE = 7;

/** Free places in the agency. */
export function rosterRoom(state: GameState) {
  return Math.max(0, ROSTER_MAX - state.trainees.length);
}

/**
 * Reserves: trainees outside the debut lineup. With a lineup saved (Fase 1 lineup screen, coming
 * soon) it is everyone not in it; without one, and only when the agency has more than DEBUT_SIZE,
 * the provisional reserves are the ones below the top DEBUT_SIZE by average attributes.
 */
export function reserveIds(state: GameState): string[] {
  const lineup = state.lineup?.filter((id) => state.trainees.some((t) => t.id === id));
  if (lineup?.length) return state.trainees.filter((t) => !lineup.includes(t.id)).map((t) => t.id);
  if (state.trainees.length <= DEBUT_SIZE) return [];
  const sum = (t: Trainee) => ATTRS.reduce((s, a) => s + t.attrs[a], 0);
  return [...state.trainees].sort((a, b) => sum(b) - sum(a)).slice(DEBUT_SIZE).map((t) => t.id);
}

/**
 * End a trainee's contract: she leaves the agency for good (no refund, no fee). Not while she is
 * on a job, nor once she is one of the seven of the debut. Clears every reference to her (tip, event,
 * lineup) and writes the farewell in the log.
 */
export const isDebuting = (state: GameState, traineeId: string) => Boolean(state.plot?.debut?.cast.some((p) => p.id === traineeId));
export function releaseTrainee(state: GameState, traineeId: string): GameState {
  const trainee = state.trainees.find((t) => t.id === traineeId);
  if (!trainee || trainee.activity.kind === "job" || isDebuting(state, traineeId)) return state;
  const next = clone(state);
  next.trainees = next.trainees.filter((t) => t.id !== traineeId);
  if (next.suggestion?.traineeId === traineeId) next.suggestion = null;
  if (next.event && (next.event.traineeId === traineeId || next.event.otherId === traineeId)) next.event = null;
  if (next.lineup) next.lineup = next.lineup.filter((id) => id !== traineeId);
  traineeLeft(next, trainee);
  tellGoodbye(next, trainee);
  next.log.unshift({ day: next.day, key: "logRelease", vars: { name: trainee.name } });
  return next;
}

/** Hire the chosen candidates. The first audition is free; later contracts cost by rank. */
export function hireCandidates(state: GameState, ids: string[]): GameState {
  const next = clone(state);
  const chosen = next.candidates.filter((c) => ids.includes(c.id));
  const total = chosen.reduce((sum, c) => sum + c.cost, 0);
  if (total > next.money) return state;
  if (chosen.length > rosterRoom(next)) return state;
  next.money -= total;
  next.batches += 1;
  for (const c of chosen) {
    next.trainees.push({
      id: `t${(next.nextId += 1)}`,
      name: c.name,
      origin: c.origin,
      age: c.age,
      attrs: { ...c.attrs },
      potential: c.potential,
      look: c.look,
      traits: c.traits,
      energy: 100,
      mood: 75,
      activity: { kind: "rest" },
      joinedDay: next.day,
      batch: next.batches,
    });
    next.log.unshift({ day: next.day, key: "logHired", vars: { name: c.name } });
  }
  const arrived = next.trainees.slice(next.trainees.length - chosen.length), first = next.batches === 1;
  tellArrival(next, arrived, first);
  rememberArrival(next, arrived, first);
  next.candidates = [];
  next.auditionKind = null;
  return next;
}

export function dismissAudition(state: GameState): GameState {
  return { ...state, candidates: [], auditionKind: null };
}

/* ------------------------------------------------------------------ */
/* Teachers.                                                           */
/* ------------------------------------------------------------------ */

const TEACHER_NAMES: Record<TeacherRole, string> = { vocal: "Choi Hana", dance: "Lee Dongmin", rap: "Oh Taeyang" };

export function teacherOffers(state: GameState): Teacher[] {
  const roles: TeacherRole[] = ["vocal", "dance", "rap"];
  return roles
    .filter((role) => !state.teachers.some((t) => t.role === role))
    .map((role) => ({
      id: `offer-${role}`,
      name: TEACHER_NAMES[role],
      role,
      level: 1,
      salary: ECONOMY.teacherSalary,
      teaching: false,
    }));
}

export function hireTeacher(state: GameState, offer: Teacher): GameState {
  // P5: the one Vanta took leaves an empty chair for some days (teacherLock in plot.ts).
  if (state.money < ECONOMY.teacherHire || teacherLockDays(state, offer.role)) return state;
  const next = clone(state);
  next.money -= ECONOMY.teacherHire;
  next.teachers.push({ ...offer, id: `s${(next.nextId += 1)}` });
  next.objectives.teacher = true;
  next.log.unshift({ day: next.day, key: "logTeacher", vars: { name: offer.name } });
  return next;
}

export function toggleClasses(state: GameState, teacherId: string): GameState {
  const next = clone(state);
  const teacher = next.teachers.find((t) => t.id === teacherId);
  if (teacher) teacher.teaching = !teacher.teaching;
  return next;
}

export function takeBankLoan(state: GameState): GameState {
  const next = clone(state);
  next.money += ECONOMY.bankLoan;
  next.loanTaken = loanTaken(next) + ECONOMY.bankLoan;
  next.loan += ECONOMY.bankLoan;
  next.log.unshift({ day: next.day, key: "logLoan" });
  return next;
}

/* ------------------------------------------------------------------ */
/* Jobs (income before the debut).                                     */
/* ------------------------------------------------------------------ */

const JOB_SPECS: Record<JobKind, { attr: Attr | null; days: [number, number]; pay: [number, number]; fame: number; fans: [number, number] }> = {
  model: { attr: "visual", days: [1, 2], pay: [2, 10], fame: 2, fans: [5, 30] },
  backing: { attr: "vocal", days: [1, 3], pay: [1.5, 6], fame: 1, fans: [0, 10] },
  dancer: { attr: "dance", days: [2, 3], pay: [1.5, 6], fame: 1, fans: [0, 12] },
  cover: { attr: null, days: [1, 1], pay: [0.2, 0.8], fame: 1, fans: [20, 80] },
};

const JOB_RANK_WEIGHT: Record<Rank, number> = { D: 30, C: 30, B: 22, A: 12, S: 5, SS: 1 };
const JOB_RANK_MIN: Record<Rank, [number, number]> = { D: [12, 22], C: [22, 34], B: [34, 46], A: [46, 58], S: [58, 70], SS: [70, 82] };
const JOB_RANK_MULT: Record<Rank, number> = { D: 0.7, C: 1, B: 1.6, A: 2.6, S: 4.5, SS: 8 };
/** Global pay scale for jobs: tuned so a steady player ends Fase 0 with hundreds of millions, not billions. */
export const JOB_PAY_SCALE = 0.2;
/** Fame raises job pay up to +50% (it was uncapped: +100% per 200 fame, so pay ran away in Fase 1). */
export const JOB_FAME_BOOST_MAX = 0.5;
export function jobFameBoost(fame: number) {
  return 1 + Math.min(JOB_FAME_BOOST_MAX, fame / 400);
}
/** Open offers at once, and how often new ones appear (days). */
export const JOB_SLOTS = 3;
export const JOB_REFRESH_DAYS = 5;

function rollJobRank(state: GameState): Rank {
  // Fame makes better companies notice the agency.
  const boost = Math.min(3, state.fame / 40);
  const weights = RANKS.map((r, i) => JOB_RANK_WEIGHT[r] * (i >= 3 ? 1 + boost : 1));
  let roll = between(state, 0, weights.reduce((a, b) => a + b, 0));
  for (let i = 0; i < RANKS.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return RANKS[i];
  }
  return "D";
}

export function jobRank(job: JobOffer): Rank {
  return job.rank ?? "C";
}

export function refreshJobs(state: GameState): GameState {
  const next = clone(state);
  next.jobs = next.jobs.filter((j) => j.expiresDay > next.day);
  const kinds: JobKind[] = ["model", "backing", "dancer", "cover"];
  // A solo offer is one more, never in the place of a normal one.
  while (next.jobs.filter((j) => !j.solo).length < JOB_SLOTS) {
    const kind = pick(next, kinds);
    const spec = JOB_SPECS[kind];
    const rank = rollJobRank(next);
    const mult = JOB_RANK_MULT[rank];
    const fameBoost = jobFameBoost(next.fame);
    const [lo, hi] = JOB_RANK_MIN[rank];
    const min = spec.attr ? int(next, lo, hi) : 0;
    const base = spec.pay[0] + (spec.pay[1] - spec.pay[0]) * between(next, 0.3, 0.7);
    const urgent = rank === "S" || rank === "SS";
    next.jobs.push({
      id: `j${(next.nextId += 1)}`,
      kind,
      rank,
      client: int(next, 0, 5),
      days: int(next, spec.days[0], spec.days[1]),
      // Never a ₩0 offer: the smallest jobs (covers) still pay ₩0.1 mi.
      pay: Math.max(0.1, Math.round(base * mult * fameBoost * JOB_PAY_SCALE * 10) / 10) * M,
      fame: Math.round(spec.fame * Math.max(1, mult)),
      fans: Math.round(int(next, spec.fans[0], spec.fans[1]) * mult),
      need: spec.attr ? { attr: spec.attr, min } : null,
      expiresDay: next.day + (urgent ? int(next, 2, 3) : int(next, 5, 9)),
    });
  }
  return next;
}

/** Her level in what the job asks for. With `state`, the agency's stylist helps on model jobs. */
export const jobLevel = (trainee: Trainee, job: JobOffer, state?: GameState) =>
  (job.need ? trainee.attrs[job.need.attr] : 0) + (state && job.kind === "model" ? staffPower(state, "stylist") : 0);

/** How well a trainee fits a job: multiplies the pay (shown in the proposal popup). */
export function jobFit(trainee: Trainee, job: JobOffer, state?: GameState) {
  // They asked for her by name: the pay already counts who she is.
  if (job.solo) return 1;
  const raw = job.need
    ? 1 + Math.min(0.5, Math.max(0, jobLevel(trainee, job, state) - job.need.min) / 60)
    : 1 + Math.min(0.5, (trainee.attrs.charisma + trainee.attrs.variety) / 400);
  return Math.round(raw * 10) / 10;
}

export function declineJob(state: GameState, jobId: string): GameState {
  const next = clone(state);
  next.jobs = next.jobs.filter((j) => j.id !== jobId);
  if (next.proposal === jobId) next.proposal = null;
  return next;
}

export function closeProposal(state: GameState): GameState {
  return { ...state, proposal: null };
}

/** Energy a job costs per day (shown as "−18" in the proposal). */
export const JOB_ENERGY_PER_DAY = 18;
/**
 * R4 · exhaustion warning: below this energy a trainee counts as exhausted (training gains drop to
 * 40% under 20, see advanceDay). The proposal warns when a job would end below it.
 */
export const EXHAUST_ENERGY = 20;

/** True when she would finish this job with energy below EXHAUST_ENERGY. */
export function jobWouldExhaust(trainee: Pick<Trainee, "energy">, job: Pick<JobOffer, "days">) {
  return trainee.energy - JOB_ENERGY_PER_DAY * job.days < EXHAUST_ENERGY;
}

/** Always with `state`, where there is one: with it, nobody of the seven leaves for a job that ends after the night of the debut or crosses a day of the group (promo.ts, meeting.ts). */
export function canTakeJob(trainee: Trainee, job: JobOffer, state?: GameState) {
  if (trainee.activity.kind === "job") return false;
  if (job.solo && job.solo.who !== trainee.id) return false;
  if (state && (missesDebut(state, trainee.id, job) || missesShow(state, trainee.id, job) || missesMeeting(state, trainee.id, job))) return false;
  if (trainee.energy < 25) return false;
  return !job.need || jobLevel(trainee, job, state) >= job.need.min;
}

export function assignJob(state: GameState, jobId: string, traineeId: string): GameState {
  const next = clone(state);
  const job = next.jobs.find((j) => j.id === jobId);
  const trainee = next.trainees.find((t) => t.id === traineeId);
  if (!job || !trainee || !canTakeJob(trainee, job, state)) return state;
  trainee.activity = { kind: "job", jobId: job.id, daysLeft: job.days };
  next.jobs = next.jobs.filter((j) => j.id !== jobId);
  next.activeJobs = [...(next.activeJobs ?? []), { ...job, pay: Math.round(job.pay * jobFit(trainee, job, state)) }];
  if (next.proposal === jobId) next.proposal = null;
  if (job.solo) startSolo(next, job.solo);
  return next;
}
/** A job is over (in place): what it pays, and she is back in the house. Nothing happens to the ones who aren't out. */
export function finishJob(next: GameState, trainee: Trainee, events: DayEvent[]) {
  const act = trainee.activity;
  if (act.kind !== "job") return;
  const job = (next.activeJobs ?? []).find((j) => j.id === act.jobId);
  if (job) {
    next.money += job.pay;
    next.fame = clamp(next.fame + job.fame, 0, 1000);
    next.activeJobs = (next.activeJobs ?? []).filter((j) => j.id !== job.id);
    next.objectives.job = true;
    if (next.week) next.week.jobs += 1;
    if (job.solo) finishSolo(next, trainee, job, events);
    else {
      const jt = traitsOf(trainee), fans = fanGain(next, job.fans * (jt.includes("natural") ? 1.5 : 1) * (jt.includes("shy") ? 0.7 : 1));
      next.fans += fans;
      gainFor(next, trainee.id, fans);
      jobHype(next, jobRank(job));
      events.push({ key: "eventJobDone", vars: { name: trainee.name, pay: job.pay, kind: job.kind } });
      next.log.unshift({ day: next.day, key: "logJobDone", vars: { name: trainee.name, pay: job.pay, kind: job.kind } });
      remember(next, "firstJob", [trainee], { client: job.client, kind: job.kind });
      if (trainee.energy < TIRED_ENERGY) notePhone(next, { trigger: "workTired", traineeId: trainee.id, vars: { client: String(job.client) } });
    }
  }
  trainee.activity = { kind: "rest" };
}

/**
 * R4: a tip is never given to a trainee under this energy. Accepting a tip means 3 days of focused
 * training (about 12 energy a day, 15 for perfectionists), so she needs ~45 to finish it on her feet.
 */
export const SUGGEST_MIN_ENERGY = 50;

/** Who a teacher's tip may point at: not on a job, rested enough, and not in the last trainee event. */
export function canBeSuggested(state: GameState, t: Trainee) {
  if (t.activity.kind === "job") return false;
  if (t.energy < SUGGEST_MIN_ENERGY) return false;
  return !(state.lastEventTrainees ?? []).includes(t.id);
}

/**
 * The teacher whose subject has the weakest trainee speaks up: e.g. the lowest Dance in the
 * agency gets a Dance tip from the dance teacher. Avoids repeating last week's trainee.
 */
export function makeSuggestion(state: GameState): GameState["suggestion"] {
  let best: { teacherId: string; traineeId: string; attr: Attr; score: number } | null = null;
  for (const teacher of state.teachers) {
    const attr = teacher.role as Attr;
    for (const t of state.trainees) {
      if (!canBeSuggested(state, t) || trainedAttr(t.activity) === attr) continue;
      if (t.potential - t.attrs[attr] <= 5) continue;
      // Lower value = more urgent; a little noise so ties rotate.
      const score = t.attrs[attr] + (t.id === state.lastSuggestionTrainee ? 25 : 0) + between(state, 0, 4);
      if (!best || score < best.score) best = { teacherId: teacher.id, traineeId: t.id, attr, score };
    }
  }
  return best ? { teacherId: best.teacherId, traineeId: best.traineeId, attr: best.attr, day: state.day } : null;
}

export function togglePopups(state: GameState): GameState {
  const on = state.popups === false;
  return { ...state, popups: on, ...(on ? {} : { suggestion: null, proposal: null }) };
}

/** Accept the tip: she starts that training with +50% gains for 3 days (a weekly plan follows it, see applyPlan). */
export function acceptSuggestion(state: GameState): GameState {
  const tip = state.suggestion;
  if (!tip) return state;
  const moved = setActivity(state, tip.traineeId, { kind: "train", attr: tip.attr }), next = moved === state ? clone(state) : moved;
  const trainee = next.trainees.find((t) => t.id === tip.traineeId);
  if (trainee) trainee.focus = { attr: tip.attr, until: next.day + 3 };
  next.suggestion = null;
  return next;
}

export function dismissSuggestion(state: GameState): GameState {
  return { ...state, suggestion: null };
}

/** Chosen by hand: it lasts until the player changes it, or just today when she has a weekly plan. */
export function setActivity(state: GameState, traineeId: string, activity: Activity): GameState {
  const next = clone(state);
  const trainee = next.trainees.find((t) => t.id === traineeId);
  // P5: on a day off of the story she does not train, not even by hand.
  if (!trainee || trainee.activity.kind === "job" || (trainedAttr(activity) && offToday(state, traineeId))) return state;
  trainee.activity = activity;
  keepToday(next, traineeId);
  if (trainedAttr(activity) && next.weekStartDay === null) next.weekStartDay = next.day;
  return next;
}

/* ------------------------------------------------------------------ */
/* Day tick.                                                           */
/* ------------------------------------------------------------------ */

export type DayEvent = { key: string; vars?: Record<string, string | number> };

/** Day of the game of a date like "2023-11-26". */
export function dayOf(date: string) {
  return Math.round((Date.parse(date) - START_DATE) / 86_400_000);
}

export function dateOf(day: number) {
  return new Date(START_DATE + day * 86_400_000);
}

/** Rent, allowances and salaries (the bills of the 1st, without the loan). With a dorm nobody needs the housing allowance. */
export function billsCost(state: GameState) {
  return (
    ECONOMY.rent +
    (hasRoom(state, "dorm") ? 0 : state.trainees.length * ECONOMY.allowance) +
    state.teachers.reduce((sum, t) => sum + t.salary, 0) +
    staffOf(state).reduce((sum, p) => sum + p.salary, 0)
  );
}

/** Total borrowed so far. Saves from before R2 (nothing repaid yet) have no loanTaken: the debt is used. */
export function loanTaken(state: GameState) {
  return state.loanTaken ?? state.loan;
}

/** The monthly installment (0 before LOAN_REPAY_DAY or when nothing is owed). */
export function loanInstallment(state: GameState, day = state.day) {
  if (state.loan <= 0) return 0;
  const full = Math.ceil(loanTaken(state) / LOAN_MONTHS / (M / 10)) * (M / 10);
  return day >= LOAN_REPAY_DAY ? Math.min(state.loan, full) : 0;
}

export type LoanStatus = {
  /** What is still owed. */
  debt: number;
  /** Installment charged on the 1st (or that will be, once repayment starts). */
  installment: number;
  /** "later": not charged yet · "soon": first installment within LOAN_WARNING_DAYS · "paying" · "paid". */
  stage: "later" | "soon" | "paying" | "paid";
  /** Day of the first installment and days left until it (0 once it started). */
  startDay: number;
  daysLeft: number;
  /** Installments still to pay at the current amount. */
  monthsLeft: number;
};

/** Everything the finance summary needs to show about the loan. */
export function loanStatus(state: GameState): LoanStatus {
  const debt = Math.max(0, state.loan);
  const installment = debt > 0 ? loanInstallment(state, Math.max(state.day, LOAN_REPAY_DAY)) : 0;
  const daysLeft = Math.max(0, LOAN_REPAY_DAY - state.day);
  const stage = debt <= 0 ? "paid" : daysLeft === 0 ? "paying" : daysLeft <= LOAN_WARNING_DAYS ? "soon" : "later";
  return { debt, installment, stage, startDay: LOAN_REPAY_DAY, daysLeft, monthsLeft: installment ? Math.ceil(debt / installment) : 0 };
}

/** What goes out on the 1st: bills plus the loan installment once repayment has started. */
export function monthlyCost(state: GameState) {
  return billsCost(state) + loanInstallment(state);
}

export function advanceDay(state: GameState): { state: GameState; events: DayEvent[] } {
  const next = clone(state);
  const events: DayEvent[] = [];
  next.day += 1;
  const today = dateOf(next.day);
  // P5: a day to breathe (the final evaluation was postponed): whoever would train rests.
  if ((next.plot?.restUntil ?? -1) >= next.day) sendToRest(next, next.trainees, next.day - 1);
  // Who trained together is decided before the loop: someone may collapse or come home in the middle of it.
  const sessions = groupSessions(next);
  const seated = new Set(sessions.flatMap((x) => x.members.map((t) => t.id)));
  const harmonyBefore = harmonyOf(next);
  const noSeat = new Set<string>();

  for (const trainee of next.trainees) {
    const act = trainee.activity;
    if (act.kind === "rest" && workedToday(next, trainee.id, next.day - 1)) trainee.mood = clamp(trainee.mood + 3);
    else if (act.kind === "rest") {
      if (trainee.energy < TIRED_ENERGY) notePhone(next, { trigger: "restAfterTired", traineeId: trainee.id });
      trainee.energy = clamp(trainee.energy + 25 * (hasRoom(next, "dorm") ? DORM_REST : 1));
      trainee.mood = clamp(trainee.mood + 3);
    } else if (act.kind !== "job") {
      const day = trainingDay(next, act, seated.has(trainee.id));
      // One notice per room is enough: the whole line outside the door has the same problem.
      if (act.kind === "group" && !seated.has(trainee.id) && !noSeat.has(ROOM_OF[act.attr])) {
        noSeat.add(ROOM_OF[act.attr]);
        events.push({ key: "eventNoSeat", vars: { name: trainee.name, room: ROOM_OF[act.attr] } });
      }
      if (next.week) next.week.train += 1;
      const teacher = next.teachers.find((t) => t.role === act.attr);
      const tired = trainee.energy < 20;
      const teacherBonus = teacher ? (teacher.teaching ? 0.15 : 0.4) * teacher.level : 0;
      const moodFactor = 0.6 + trainee.mood / 200; // 0.6 .. 1.1
      const room = trainee.potential - trainee.attrs[act.attr];
      const ceiling = room <= 0 ? 0 : Math.min(1, room / 15 + 0.2);
      const focused = trainee.focus && trainee.focus.attr === act.attr && trainee.focus.until >= next.day;
      const tr = traitsOf(trainee);
      const traitGain = (tr.includes("hardworking") ? 1.2 : 1) * (tr.includes("lazy") ? 0.85 : 1) * (tr.includes("perfectionist") ? 1.25 : 1)
        * (tr.includes("competitive") && next.trainees.filter((o) => trainedAttr(o.activity)).length >= 3 ? 1.15 : 1)
        * (tr.includes("shy") && act.attr === "variety" ? 0.7 : 1);
      const evalMood = (trainee.driveUntil ?? -1) >= next.day ? 1.3
        : (trainee.pressureUntil ?? -1) >= next.day && trainee.mood < 40 ? 0.8 : 1;
      let gain = (0.6 + teacherBonus) * moodFactor * ceiling * between(next, 0.7, 1.3) * (focused ? 1.5 : 1) * traitGain * evalMood * day.gain * plotTraining(next);
      if (tired) gain *= 0.4;
      trainee.attrs[act.attr] = Math.round(clamp(trainee.attrs[act.attr] + gain, 0, 100) * 10) / 10;
      trainee.energy = clamp(trainee.energy - 12 * day.energy * (tr.includes("perfectionist") ? 1.25 : 1) * (tr.includes("lazy") ? 0.8 : 1));
      trainee.mood = clamp(trainee.mood - (tired ? 4 : 0.5) * (tr.includes("sensitive") ? 1.6 : 1));
    } else {
      trainee.energy = clamp(trainee.energy - JOB_ENERGY_PER_DAY);
      trainee.mood = clamp(trainee.mood + 0.5);
      act.daysLeft -= 1;
      if (act.daysLeft <= 0) finishJob(next, trainee, events);
    }
    if (trainee.energy < 30) trainee.mood = clamp(trainee.mood - 2);
    if (traitsOf(trainee).includes("cheerful")) trainee.mood = clamp(Math.max(40, trainee.mood + 1));
    if (trainee.energy <= 0 && trainedAttr(act)) {
      trainee.activity = { kind: "rest" };
      // Even with a plan she stays in bed today.
      keepToday(next, trainee.id);
      if (next.week) next.week.exhausted += 1;
      events.push({ key: "eventExhausted", vars: { name: trainee.name } });
    }
  }

  harmonyDay(next, sessions);
  pairMoment(next, sessions);
  events.push(...facilitiesDay(next), ...harmonyNews(next, harmonyBefore));
  // Only two notices fit on screen: "the song is ready" does not lose its place to a finished job (the bank still comes first).
  for (const e of roadDay(next)) if (e.key === "eventSongReady") events.unshift(e); else events.push(e);
  events.unshift(...debutDay(next));

  // Weekly: open classes pay, new job offers.
  if (next.day % 7 === 0) {
    const classes = next.teachers.filter((t) => t.teaching).length;
    if (classes) {
      next.money += classes * ECONOMY.classIncomeWeek;
      next.log.unshift({ day: next.day, key: "logClasses", vars: { pay: classes * ECONOMY.classIncomeWeek } });
    }
  }
  // New offers only on refresh days (R3: taking every offer no longer brings 3 new ones the next day).
  if (next.day % JOB_REFRESH_DAYS === 0) {
    const before = new Set(next.jobs.map((j) => j.id));
    Object.assign(next, refreshJobs(next));
    // Big companies (rank S/SS) reach out directly: an urgent popup, if someone can take it.
    const urgent = next.jobs.filter((j) => !before.has(j.id) && (j.rank === "S" || j.rank === "SS")
      && next.trainees.some((t) => canTakeJob(t, j, next)));
    if (urgent.length && !next.proposal && next.popups !== false) {
      next.proposal = urgent[0].id;
      next.lastProposalDay = next.day;
    }
  } else {
    next.jobs = next.jobs.filter((j) => j.expiresDay > next.day);
  }
  if (next.proposal && !next.jobs.some((j) => j.id === next.proposal)) next.proposal = null;

  // The new day: everybody goes to her block, whoever came home from a job yesterday too. It comes
  // after the new offers (a job block picks from today's board) and before the teacher's tip.
  if (next.routine) {
    const { byHand } = routineOf(next);
    next.routine.byHand = Object.fromEntries(Object.entries(byHand).filter(([, day]) => day >= next.day));
    applyPlan(next, next.day);
  }
  if (next.plot?.restBack) comeBack(next);
  promoMorning(next);

  // Monthly bills on the 1st, then the loan installment (from month 12).
  if (today.getUTCDate() === 1) {
    const cost = billsCost(next);
    next.money -= cost;
    events.push({ key: "eventBills", vars: { cost } });
    next.log.unshift({ day: next.day, key: "logBills", vars: { cost } });
    const installment = loanInstallment(next);
    if (installment > 0 && next.money >= installment) {
      next.money -= installment;
      next.loan -= installment;
      events.push({ key: "eventLoanPaid", vars: { pay: installment, debt: next.loan } });
      next.log.unshift({ day: next.day, key: "logLoanPaid", vars: { pay: installment, debt: next.loan } });
    } else if (installment > 0) {
      // Not enough cash: nothing is charged, the bank adds a fine to the debt and word gets around.
      const fine = loanLateFine(installment);
      next.loan += fine;
      next.fame = clamp(next.fame - LOAN_LATE_FAME, 0, 1000);
      const vars = { pay: installment, fine, fame: LOAN_LATE_FAME, debt: next.loan };
      events.push({ key: "eventLoanLate", vars });
      next.log.unshift({ day: next.day, key: "logLoanLate", vars });
    }
  }
  // Warning 30 days before the first installment.
  if (next.day === LOAN_REPAY_DAY - LOAN_WARNING_DAYS && next.loan > 0) {
    const vars = { pay: loanInstallment(next, LOAN_REPAY_DAY), days: LOAN_WARNING_DAYS, debt: next.loan };
    events.push({ key: "eventLoanSoon", vars });
    next.log.unshift({ day: next.day, key: "logLoanSoon", vars });
  }

  // Weekly goal: close the week every 7 days (reward + report).
  Object.assign(next, settleWeek(next));

  // Tutorial: one full week of training.
  if (next.weekStartDay !== null && !next.objectives.week && next.day - next.weekStartDay >= 7) {
    next.objectives.week = true;
    events.push({ key: "eventWeekDone" });
  }

  // Once a week a teacher gives a training tip (only with popups on). R4: never on the day of a
  // trainee event, nor while one is open: the tip waits for the next free day.
  const eventToday = Boolean(next.event) || Boolean(next.poach) || next.lastEventDay === next.day;
  if (next.popups !== false && !next.suggestion && !eventToday && !restDay(next) && next.teachers.length && next.day - (next.lastSuggestionDay ?? -99) >= 7) {
    const tip = makeSuggestion(next);
    if (tip) {
      next.suggestion = tip;
      next.lastSuggestionDay = next.day;
      next.lastSuggestionTrainee = tip.traineeId;
    }
  } else if (next.suggestion && next.suggestion.day < next.day - 1) {
    next.suggestion = null;
  }

  if (next.day >= NEWS_DAY && !next.phaseDone && next.step === "hub") {
    next.step = "news";
  }

  // Package P3: photos and messages only look at the day, they change no number of the game.
  memoryDay(next);
  phoneDay(next);
  reconcile(next);
  return { state: next, events };
}

/* ------------------------------------------------------------------ */
/* New game (loading, export and import live in save.ts).              */
/* ------------------------------------------------------------------ */

export function newGame(): GameState {
  const base: GameState = {
    version: SAVE_VERSION,
    step: "intro",
    agencyName: "",
    managerName: "",
    day: 0,
    money: ECONOMY.startMoney,
    loan: ECONOMY.startLoan,
    loanTaken: ECONOMY.startLoan,
    fame: 0,
    fans: 0,
    trainees: [],
    teachers: [],
    candidates: [],
    auditionKind: null,
    auditionCooldown: { local: 0, national: 0, global: 0 },
    jobs: [],
    log: [],
    objectives: { teacher: false, week: false, job: false },
    weekStartDay: null,
    week: { index: 0, start: 0, train: 0, jobs: 0, exhausted: 0 },
    weekReport: null,
    helpSeen: [],
    phaseDone: false,
    seen: [],
    nextId: 0,
    batches: 0,
    seed: Math.floor(Math.random() * 2 ** 31),
  };
  return refreshJobs(base);
}

export function clone<T>(value: T): T {
  return structuredClone(value);
}

