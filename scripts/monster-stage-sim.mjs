/**
 * Monster Stage economy simulation: plays many games with the real (pure) rules and prints money,
 * bankruptcy, weekly goals, phase goals and monthly evaluation results per play style.
 *
 * Run (no extra dependency; Node strips the TypeScript types of the rules by itself):
 *   node scripts/monster-stage-sim.mjs                 # 1000 games per style, days 0 to 273
 *   node scripts/monster-stage-sim.mjs --games 200 --days 150 --seed 7 --json
 *   node scripts/monster-stage-sim.mjs --style equilibrado --no-p2   # one style, without package P2
 * Needs Node 22.18 or newer (on Node 22.6 to 22.17 add --experimental-strip-types).
 *
 * The loan is repaid from day 365 (1 Oct 2023): use --days 425 (end of Nov 2023) to see it.
 * It only reads the rules (engine.ts, phase0.ts, phase1.ts, weekly.ts); no value is changed, except
 * for this run with the tuning aid --econ (e.g. --econ rent=23,allowance=2.5, values in millions).
 * Also prints job income, bills, late installments, the first day below zero and fans on day 90.
 * The three styles are rough player models, not optimal play:
 *   cauteloso   - spends little: 1 teacher with paid classes, local auditions only with a full bank
 *                 (team of 5 in Fase 0, 7 in Fase 1), picks the choice that costs no money, sells to Vanta.
 *   equilibrado - 2 teachers, local/national auditions with a reserve, takes jobs with rested trainees.
 *                 Since R3 it plays like a person, not a bot: the first paid audition comes on a random day
 *                 between 7 and 21 (not on day 0), it looks at the jobs board on about half of the days,
 *                 picks the generous event choice half of the time (when it can pay) and keeps or sells
 *                 the trainee Vanta wants on a coin flip. It also keeps a thinner cash reserve before an
 *                 audition (₩60 mi, was ₩90 mi) and before contracts (₩30 mi, was ₩50 mi).
 *   R4: national auditions stay locked until the YG news (day 90), so in Fase 0 the styles that ask for
 *   "national" first fall back to local auditions (auditionLocked); see engine.ts (R4 economy note).
 *   The Stage: `accuracy` is how well each style plays the showcase and the street stages ("auto" = automatic
 *   mode, 0.5 by rule; otherwise a range, one draw per song), and `streetCheck` is the chance per day that the
 *   player notices an open street stage. Half perfect, a third good and the rest lost is about 0.65, a casual
 *   player. --no-street plays the same games without it; --accuracy 0.95 gives every style that accuracy.
 *   gastador    - all 3 teachers at once, national auditions as soon as possible, best candidates,
 *                 always the generous event choice, bank loan when cash drops below half of the next
 *                 month's bills (R3; it used to wait until cash was under ₩20 mi, a bill away from zero).
 *   Package P2 (weekly plan, renovations, staff): `plan` is the ready-made week each style puts on the fridge once
 *   the planner opens (made again every 30 days; tired trainees are sent to rest by hand, as before), `works` how
 *   much cash must be left after paying a renovation and in which order they come, `staff` how many people it
 *   hires in Fase 1, whether it goes for the experienced ones, and the cash it keeps. `poach` is the answer to
 *   Vanta. The balanced player also follows Han Seol's advice when the cash does not cover the next bills: open
 *   classes until there is air again (in the first tuning runs, without that, about 3 in 10 went broke on renovations). --no-p2 plays the same games without any of it: the old balance must still hold.
 *   Package P3 (phone and album) must not move the economy: it has its own dice and nobody answers here. To prove it,
 *   save the numbers of an older commit and compare (the run ends with an error when one number differs):
 *     node scripts/monster-stage-sim.mjs --games 200 --seed 1 --json > /tmp/before.json      (in the older commit)
 *     node scripts/monster-stage-sim.mjs --games 200 --seed 1 --baseline /tmp/before.json    (here)
 *   Package P4 (road to the debut, from day 103): `film` is how often the player looks at the road, how the takes go
 *   ("auto" = the team films) and how often the idea of the video is her strongest one; `song` is the budget and how
 *   many months of bills must be left; `evalSong` how often three of them sing before the monthly judges. From the
 *   day the road opens the studio goes up the list of works (`studioAfter`); whoever saves (not the spender) hires no
 *   new staff until the song is made, and the balanced player keeps one teacher in paid classes for it (all of them
 *   from HURRY_DAY on). P4 has its own dice here too. --no-p4 plays without any of it (and without the hype of big
 *   jobs): it must give the numbers of the commit before the package, for any --days:
 *     node scripts/monster-stage-sim.mjs --days 420 --games 200            and the same with --no-p4
 *   Package P5 (story of Fase 1 and the final evaluation of 26 Nov 2023, day 421: use --days 460 or more): `story` is
 *   how each style answers the dated scenes ("safe": never spends money nor borrows it; "mixed": a coin flip, and
 *   nothing expensive with an empty bank; "generous": always the first button), how often it watches the news of the
 *   day, who sings the song on the final night ("song": the three who recorded it, "best": the three strongest) and
 *   what it does with the positions (how many pairs it swaps against the panel's idea). The dice of the story players
 *   are their own. --no-p5 plays without any of it: it must give the numbers of the commit before the package.
 *     node scripts/monster-stage-sim.mjs --games 100 --days 460                                  the P5 report
 *     node scripts/monster-stage-sim.mjs --games 100 --days 420 --compare /tmp/before.json       side by side with an older run
 *   Fase 2, package 1 (concept, debut single and full rehearsals, from the day the seven are chosen: use --days 500):
 *   `debut` is the concept ("fit": the suggested one, "taste": any), the budget of the single and how many months of bills
 *   must be left, how many parts the player changes against the house's idea, and how often it looks at the room. The
 *   rehearsals are played with the accuracy of the style. It has its own dice. Package 2 (music video and countdown) is
 *   `mv`: budget and bills like the single, the four scenes of the house or with changes, how the takes go, and what the
 *   player does with the calendar ("house": the suggestion, "own": any teaser that is ready, "never"). --no-mv plays
 *   without it: the economy must be the one of package 1. --no-f2 plays without any of it: it must
 *   give the numbers of the commit before the package for any --days.
 *     node scripts/monster-stage-sim.mjs --games 100 --days 500
 *   Package 3 (the night of the debut, 27 Jan 2024 at the earliest, day 483: use --days 560): `night` is the comment each
 *   style answers ("any": one of the three) and how it takes the solo jobs ("share": not twice in a row for the same one).
 *   The first stage is played with the accuracy of the style. It has its own dice. Up to the day before the debut every
 *   number is the one of package 2 (--days 482 with --baseline).
 *     node scripts/monster-stage-sim.mjs --games 200 --days 560
 *   Package 4 (the promotion weeks, from the Monday after the debut on: use --days 547, 31 Mar 2024): `promo` is what each
 *   style does with the agenda ("suggested": Han Seol's week; "mixed": the same, with one day changed now and then; "all":
 *   everything, every week), how it answers at the table and how well it presses the camera. The stage is played with the
 *   accuracy of the style. It has its own dice. --agenda all|suggested|mixed|rest gives the same week to every style (all
 *   against suggested is the check that a well measured week is worth more), and --no-promo plays without any of it: the
 *   numbers must be the ones of package 3. Up to the first Monday after the debut (--days 484) they always are.
 *     node scripts/monster-stage-sim.mjs --games 60 --days 547 --seed 5
 *   Package 5 (scenes and everyday life of the seven, the meeting with the fan club and the end of Fase 2: use --days 547):
 *   scenes and events are answered like the ones of Fase 1. `club` is the programme ("suggested": Han Seol's; "own": any song,
 *   game, letter and reader; "news": the biggest hall there is money for), how many days the player takes to book it and how
 *   many answers of the game are right. It has its own dice. --deal yes|no answers the distributor for every style, --advance 15
 *   tries another advance (millions), and --no-end plays without any of it: the numbers must be the ones of package 4.
 *     node scripts/monster-stage-sim.mjs --games 60 --days 547 --seed 5
 *   --phone also prints how many messages and photos a game brings.
 */

import {
  ATTRS, ECONOMY, JOB_PAY_SCALE, LOAN_REPAY_DAY, NEWS_DAY, acceptSuggestion, advanceDay, assignJob, canTakeJob, closeProposal, dateOf, dismissAudition,
  hireCandidates, hireTeacher, jobFit, monthlyCost, newGame, openAudition, auditionLocked, rollFirstAudition, setActivity,
  takeBankLoan, teacherOffers, toggleClasses,
} from "../src/app/games/monster-stage/engine.ts";
import {
  STAFF_ROLES, WORKS, WORK, answerPoach, closeOpening, hireStaff, poachBlocked, poachedPerson, staffCandidates, staffIn, staffOf, startWork, workBlocked,
} from "../src/app/games/monster-stage/facilities.ts";
import { harmonyOf, plannerOpen, presetWeek, setWeek } from "../src/app/games/monster-stage/routine.ts";
import {
  HYPE, HYPE_STEPS, SONG_PRIZE, VIDEO_GOAL, demoSeeds, fandomReady, finishVideo, filmSeed, nameFandom, nameGroup, ownSong, releaseSong, roadOf, roadOpen,
  seePremiere, songAway, songCost, songStep, startSong, videoBlocked, videoInEdit, videosOut,
  songMembers,
} from "../src/app/games/monster-stage/road.ts";
import { autoTakes, planTakes } from "../src/app/games/monster-stage/road/filming.ts";
import { readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { SONG_THEMES } from "../src/app/games/monster-stage/content/road-copy.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { MEMORY_IDS } from "../src/app/games/monster-stage/memories.ts";

import {
  PHASE0_FANS_GOAL, SONG_ATTRS, STREET_MAX, TEAM_GOAL, canStreet, phase0GoalMet, resolveEvent, runShowcase, runStreetStage, stageScore, openPosterNight, startVantaOffer, storyTick, streetOpen,
} from "../src/app/games/monster-stage/phase0.ts";
import { EVAL_GOAL, EVAL_TRIO, TEAM_GOAL_P1, bestType, evalStageOpen, runEvaluation, startPhase1 } from "../src/app/games/monster-stage/phase1.ts";
import { FINAL_DAY, afterFinal, confirmDebut, panelSeven, runFinal, suggestPositions } from "../src/app/games/monster-stage/final.ts";
import { finishScene, ideaDays, sceneEffects, seeNews, takeIdea, unseenNews } from "../src/app/games/monster-stage/plot.ts";
import {
  CONCEPTS, PARTS, REHEARSAL_PIECES, SINGLE, chooseConcept, debutWork, isPhase2, rehearsalBlock, rehearsalGain, rehearsalResult, rehearse, singleCost, singleStep, startSingle, suggestVoices, suggestedConcept,
} from "../src/app/games/monster-stage/debut.ts";
import { CAMERAS, MV, MV_PIECES, SETS, mvAuto, mvCost, mvOf, mvStep, shootBlock, shootVideo, suggestScenes, watchVideo } from "../src/app/games/monster-stage/mv.ts";
import { PLACES, TEASERS, countdownOf, countdownResult, countdownToFill, placeDay, placeOpen, planCountdown, planTeaser, suggestCountdown, teaserNeeds } from "../src/app/games/monster-stage/teasers.ts";
import { REPLIES, RELEASE_PIECES, answerFans, closeDebut, closePromo, endOfDay, firstStage, firstStageResult, isDebuted, launchOf, missesDebut, phase2Goals, releaseSingle } from "../src/app/games/monster-stage/launch.ts";
import {
  EXPRESSIONS, PLANS, SHOW_PIECES, SHOWS, SLOTS, autoPose, backupReady, finishShow, finishSigning, lastShow, missesShow, playShow, promoOf, promoOpen, promoOver, setSlot, signingLine, slotBlock, slotOf, stagesDone, tiredness, toneFits,
} from "../src/app/games/monster-stage/promo.ts";
import {
  HALLS, HALL_IDS, LETTERS, MEETING_GAMES, MEETING_PIECES, MEETING_SONGS, bookBlock, bookMeeting, closeMeeting, finishMeeting, finishMeetingGame, gameLength, hallForecast, meetingForecast, meetingOf, meetingOpen, missesMeeting,
  planMeeting, playMeetingSong, songOpen,
} from "../src/app/games/monster-stage/meeting.ts";
import { closePhase2, phase2Over } from "../src/app/games/monster-stage/phase2.ts";
import { PHASE2_EVENTS, PHASE2_EVENT_LIST, isPhase2Event } from "../src/app/games/monster-stage/content/phase2-events.ts";
import { PHASE2_SCENES, PHASE2_SCENE_IDS } from "../src/app/games/monster-stage/content/phase2-scenes.ts";
import { SHARED, popularityOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import { soloHarmony } from "../src/app/games/monster-stage/solo.ts";
import { FINAL_COMMENTS } from "../src/app/games/monster-stage/content/p5-copy.ts";
import { PHASE1_EVENTS } from "../src/app/games/monster-stage/content/phase1-events.ts";

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? Number(args[i + 1]) : fallback;
};
const GAMES = opt("games", 1000);
const END_DAY = opt("days", 273); // 30 Jun 2023: six monthly evaluations (Jan to Jun)
const SEED = opt("seed", 1);
const AS_JSON = args.includes("--json");
const STREET = !args.includes("--no-street");
/** One style alone: --style equilibrado. */
const ONLY = args.includes("--style") ? args[args.indexOf("--style") + 1] : "";
const P2 = !args.includes("--no-p2");
const P4 = !args.includes("--no-p4");
if (!P4) for (const rank of Object.keys(HYPE.job)) HYPE.job[rank] = 0;
const P5 = !args.includes("--no-p5");
if (!P5) for (const id of Object.keys(PHASE1_EVENTS)) delete PHASE1_EVENTS[id];
const F2 = P5 && !args.includes("--no-f2"), PACK2 = F2 && !args.includes("--no-mv");
const PACK4 = PACK2 && !args.includes("--no-promo"), AGENDA = args.includes("--agenda") ? args[args.indexOf("--agenda") + 1] : "";
const PACK5 = PACK4 && !args.includes("--no-end"), DEAL = args.includes("--deal") ? args[args.indexOf("--deal") + 1] : "";
if (!PACK5) { PHASE2_SCENE_IDS.length = 0; PHASE2_EVENT_LIST.length = 0; }
if (args.includes("--advance")) PHASE2_SCENES.contract.effects[0].money = opt("advance", 0);
/** 27 Jan 2024: the first date of the debut when the seven are chosen on 26 Nov. */
const DEBUT_DAY = FINAL_DAY + 62;
/** Numbers of another commit (--json): --baseline must be equal, --compare prints both. */
const BASELINE = args.includes("--baseline") ? args[args.indexOf("--baseline") + 1] : "";
const COMPARE = args.includes("--compare") ? args[args.indexOf("--compare") + 1] : "";
const PHONE = args.includes("--phone");
const ACCURACY = opt("accuracy", NaN);
/** Tuning aid: --econ rent=20,allowance=3 overrides ECONOMY values (in millions) for this run only. */
const ECON = args.includes("--econ") ? args[args.indexOf("--econ") + 1] : "";
for (const pair of ECON.split(",").filter(Boolean)) {
  const [key, val] = pair.split("=");
  if (typeof ECONOMY[key] !== "number") throw new Error(`--econ: unknown ECONOMY value ${key}`);
  ECONOMY[key] = Number(val) * 1_000_000;
}
/** Tuning aid: --single 15,25,40 tries other prices for the debut single (simple, full, grand, in millions). */
if (args.includes("--single")) args[args.indexOf("--single") + 1].split(",").forEach((n, i) => { SINGLE[["simple", "full", "grand"][i]].cost = Number(n) * 1_000_000; });
/** The same for the music video: --mv 12,24,40. */
if (args.includes("--mv")) args[args.indexOf("--mv") + 1].split(",").forEach((n, i) => { MV[["simple", "full", "grand"][i]].cost = Number(n) * 1_000_000; });
const CHECKPOINTS = [30, 60, 90, 120];
const TRIGGER_OF = new Map([...PHONE_MESSAGES, ...GROUP_CHATS].map((m) => [m.id, m.trigger]));
const M = 1_000_000;

/** Seeded Math.random so a run always gives the same numbers (newGame and a few UI helpers use it). */
function seedMathRandom(seed) {
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Play styles                                                         */
/* ------------------------------------------------------------------ */

const STYLES = {
  cauteloso: {
    teachers: ["vocal"], classes: true,
    auditionKinds: ["local"], auditionWhenTeamBelow: (g) => ((g.phase ?? 0) >= 1 ? TEAM_GOAL_P1 : TEAM_GOAL), auditionReserve: 150 * M, hireReserve: 120 * M, maxHires: 1,
    jobEnergy: 40, jobFromTraining: true, minJobPay: 0,
    eventChoice: "cheap", vanta: 0, loanBelow: () => null,
    accuracy: "auto", streetCheck: 0.3, streetEnergy: 50,
    // Saves first: a renovation only with a full bank, one beginner in the team.
    plan: "balanced", works: { keep: 260 * M, order: () => ["cafe", "practice-vocal", "dorm", "practice-dance", "practice-rap", "studio"] },
    staff: { max: 1, veterans: false, keep: 200 * M }, poach: ["talk"],
    film: { check: 0.12, keep: 60 * M, takes: "auto", match: 0.6 }, song: { budget: "quick", bills: 2.5 }, evalSong: 0.3, studioAfter: ["cafe", "practice-vocal", "dorm"],
    story: { answer: "safe", news: 0.5, trio: "song", swaps: 0 },
    debut: { concept: "fit", budget: "simple", bills: 2.5, swaps: 0, check: 0.2 },
    mv: { budget: "simple", bills: 2.5, changes: 0, takes: "auto", countdown: "house" }, night: { reply: "group", solo: "share" }, promo: { agenda: "suggested", tones: "auto", click: "auto", backup: true },
    club: { plan: "suggested", wait: [2, 12], hits: "auto" },
  },
  equilibrado: {
    teachers: ["vocal", "dance"], classes: false,
    auditionKinds: ["national", "local"], auditionWhenTeamBelow: () => TEAM_GOAL_P1, auditionReserve: 60 * M, hireReserve: 30 * M, maxHires: 2,
    jobEnergy: 60, jobFromTraining: false, minJobPay: 0,
    eventChoice: "mixed", vanta: "coin", loanBelow: () => 0,
    // A real player: explores a few days before the first paid audition and does not open the jobs board every day.
    firstAuditionDay: [7, 21], jobCheck: 0.5, planJobCheck: 0,
    accuracy: [0.45, 0.85], streetCheck: 0.5, streetEnergy: 45,
    // The café is the first goal; in Fase 1 the dorm usually comes next (it takes the allowance off the bills).
    plan: "balanced", planWait: 14, works: { keep: 80 * M, order: () => ["cafe", ...(Math.random() < 0.7 ? ["dorm", "practice-dance"] : ["practice-dance", "dorm"]), "practice-vocal", "practice-rap", "studio"] },
    staff: { max: 2, veterans: false, keep: 80 * M }, poach: ["talk", "raise"], classesWhenBroke: true,
    film: { check: 0.15, keep: 30 * M, takes: [0.4, 0.4], match: 0.7 }, song: { budget: "full", bills: 0.9 }, evalSong: 0.6, studioAfter: ["cafe", "dorm"],
    story: { answer: "mixed", news: 0.6, trio: "best", swaps: 1 },
    debut: { concept: "fit", budget: "full", bills: 0.9, swaps: 1, check: 0.35 },
    mv: { budget: "full", bills: 0.9, changes: 1, takes: [0.4, 0.4], countdown: "house" }, night: { reply: "any", solo: "share" }, promo: { agenda: "mixed", tones: 0.65, click: [0.3, 1], backup: true },
    club: { plan: "own", wait: [0, 10], hits: 0.7 },
  },
  gastador: {
    teachers: ["vocal", "dance", "rap"], classes: false,
    auditionKinds: ["national", "local"], auditionWhenTeamBelow: () => TEAM_GOAL_P1, auditionReserve: 30 * M, hireReserve: 0, maxHires: 5,
    jobEnergy: 60, jobFromTraining: false, minJobPay: 10 * M * JOB_PAY_SCALE, // skips small jobs (2M when JOB_PAY_SCALE was 0.2)
    eventChoice: "a", vanta: 1, loanBelow: (g) => monthlyCost(g) / 2,
    accuracy: [0.3, 0.8], streetCheck: 0.7, streetEnergy: 30,
    // Classes all week and no job block: small jobs are beneath this agency, a big one pulls her out of the room.
    planPullsForJobs: true,
    plan: "evaluation", works: { keep: 70 * M, order: () => ["cafe", "practice-dance", "studio", "practice-vocal", "practice-rap", "dorm"] },
    staff: { max: 3, veterans: true, keep: 70 * M }, poach: ["raise"],
    film: { check: 0.25, keep: 20 * M, takes: [0.3, 0.35], match: 0.9 }, song: { budget: "gala", bills: 0.2 }, evalSong: 0.8, studioAfter: ["cafe"],
    story: { answer: "generous", news: 0.3, trio: "song", swaps: 2 },
    debut: { concept: "taste", budget: "grand", bills: 0.4, swaps: 3, check: 0.5 },
    mv: { budget: "grand", bills: 0.4, changes: 3, takes: [0.3, 0.35], countdown: "own" }, night: { reply: "member", solo: "all" }, promo: { agenda: "all", tones: 0.45, click: [0.2, 1], backup: true },
    club: { plan: "news", wait: [0, 4], hits: 0.55 },
  },
};

const avg = (t) => ATTRS.reduce((s, a) => s + t.attrs[a], 0) / ATTRS.length;
const value = (c) => (avg(c) + c.potential) / 2;

/** Events whose first choice costs money; the second one is free or cheaper (see EVENT_CHOICES in phase0.ts). */
const COSTLY_A = new Set(["cover", "cold", "birthday", "chicken"]);

function pickEventChoice(style, g) {
  const id = g.event.id;
  if (id === "vanta") return style.vanta === "coin" ? (Math.random() < 0.5 ? 0 : 1) : style.vanta;
  if (style.eventChoice === "a") return 0;
  if (isPhase2Event(id)) {
    const [a, b] = PHASE2_EVENTS[id].effects.map((e) => -(e.money ?? 0));
    return style.eventChoice === "cheap" && a !== b ? Number(b < a) : Number(Math.random() < 0.5);
  }
  if (style.eventChoice === "mixed") return COSTLY_A.has(id) && (g.money < 30 * M || Math.random() < 0.5) ? 1 : 0;
  if (style.eventChoice === "cheap") return COSTLY_A.has(id) ? 1 : 0;
  return COSTLY_A.has(id) && g.money < 30 * M ? 1 : 0;
}

/** P5: the button of a dated scene. */
function pickSceneChoice(style, g, roll) {
  const now = g.plot.now, effects = sceneEffects(now);
  if (!effects) return undefined;
  const { answer } = style.story, cost = effects.map((e) => -(e.money ?? 0) * M);
  if (now.id === "contract" && DEAL) return DEAL === "yes" ? 0 : 1;
  // Tired people breathe first; the others take the month of extra training.
  if (now.id === "finalPostponed") return answer !== "generous" && g.trainees.reduce((sum, t) => sum + t.energy, 0) / g.trainees.length < 45 ? 1 : 0;
  if (answer === "generous") return 0;
  if (answer === "safe") return now.id === "investor" ? 1 : now.id === "teacherOffer" ? 0 : cost[0] <= cost[1] ? (cost[0] < cost[1] ? 0 : roll() < 0.5 ? 0 : 1) : 1;
  const poor = cost.findIndex((c) => c > 0 && g.money - c < 30 * M);
  return poor >= 0 ? 1 - poor : roll() < 0.5 ? 0 : 1;
}

const AUTO = { mode: "auto", level: "normal", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
/** P5: the final night. */
function finalPlan(style, g, roll) {
  const own = ownSong(g), song = songMembers(g).map((t) => t.id);
  const best = [...g.trainees].sort((a, b) => stageScore(b, own.style) - stageScore(a, own.style)).slice(0, 3).map((t) => t.id);
  return { types: {}, trio: style.story.trio === "best" ? best : song, performance: performWith(style, roll) ?? AUTO };
}
/** P5: the panel's idea, with some positions swapped by a player with opinions. */
function finalPositions(style, g, roll) {
  const positions = suggestPositions(panelSeven(g).map((id) => g.trainees.find((t) => t.id === id))), keys = Object.keys(positions);
  for (let i = 0; i < style.story.swaps; i += 1) {
    const a = keys[Math.floor(roll() * keys.length)], b = keys[Math.floor(roll() * keys.length)];
    [positions[a], positions[b]] = [positions[b], positions[a]];
  }
  return positions;
}

/** P2: the weekly plan does the training; the player only sends the tired ones to rest, by hand. */
function followPlan(style, g, memo) {
  if (memo.planDay === undefined || g.day - memo.planDay >= 30) {
    g = setWeek(g, null, presetWeek(style.plan, g.trainees));
    memo.planDay = g.day;
  }
  for (const t of g.trainees) if (t.activity.kind !== "job" && t.activity.kind !== "rest" && t.energy < 30) g = setActivity(g, t.id, { kind: "rest" });
  return g;
}

function renovate(style, g, memo) {
  if (g.day % 3) return g; // Nobody opens the building window every day.
  memo.order ??= style.works.order();
  // The road needs a studio: it goes to the front of the list, and the player saves for it.
  if (P4 && style.studioAfter && roadOpen(g) && !memo.studio) { memo.studio = true; memo.order = [...style.studioAfter, "studio", ...memo.order.filter((id) => id !== "studio" && !style.studioAfter.includes(id))]; }
  const next = memo.order.find((id) => !["done", "running"].includes(workBlocked(g, id)));
  return next && !workBlocked(g, next) && g.money - WORK[next].cost >= (P4 && memo.studio && (next === "studio" || next === "dorm") ? billsAhead(g, style.song.bills) : style.works.keep) ? startWork(g, next) : g;
}

/** What the player leaves in the bank before paying for the road: months of bills, and more of it when the 1st is near. */
const billsAhead = (g, months) => monthlyCost(g) * months * (0.8 + 0.6 * (dateOf(g.day).getUTCDate() / 30));

function manageTeam(style, g, memo) {
  if (P4 && memo.studio && style.song.bills > 0.5 && !roadOf(g).song) return g; // Saving for the song: no new salaries (a spender does not save).
  if (g.day % 5 || staffOf(g).length >= style.staff.max || g.money < style.staff.keep) return g;
  const free = STAFF_ROLES.filter((r) => !staffIn(g, r));
  const role = free[Math.floor(Math.random() * free.length)];
  const options = staffCandidates(g, role).filter((c) => !c.blocked).sort((a, b) => (style.staff.veterans ? b.salary - a.salary : a.salary - b.salary));
  if (!options.length) return g;
  memo.hired += 1;
  return hireStaff(g, options[0].id);
}

const HURRY_DAY = 240; // End of May.
/** Han Seol's advice when the cash does not cover the next bills: open classes until there is air again. */
function rescue(style, g, memo) {
  const bills = monthlyCost(g), short = g.money < bills, fine = g.money > bills * 1.5;
  // P4: with the song as the goal, one of the teachers keeps the paid classes until the next step of the road is paid for
  // (both of them when the year is running out).
  const step = P4 && memo.studio && !roadOf(g).song ? (workBlocked(g, "studio") === "running" || songStep(g) === "free" ? songCost(g, style.song.budget) : WORK.studio.cost) + billsAhead(g, style.song.bills) : 0;
  g.teachers.forEach((t, i) => {
    const saving = (!i || g.day >= HURRY_DAY) && g.money < step;
    if (((short || saving) && !t.teaching) || (fine && !saving && t.teaching)) g = toggleClasses(g, t.id);
  });
  return g;
}

/** Training plan: rest below 30 energy, back to work at 85; train the weakest attribute with a teacher. */
function planTraining(g) {
  const roles = g.teachers.map((t) => t.role);
  for (const t of g.trainees) {
    if (t.activity.kind === "job") continue;
    if (t.activity.kind === "train" && t.energy < 30) { g = setActivity(g, t.id, { kind: "rest" }); continue; }
    if (t.activity.kind === "rest" && t.energy < 85) continue;
    const pool = roles.length ? roles : ATTRS;
    const attr = pool.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
    if (t.activity.kind !== "train" || t.activity.attr !== attr) g = setActivity(g, t.id, { kind: "train", attr });
  }
  return g;
}

const missesGroup = (g, id, job) => missesDebut(g, id, job) || missesShow(g, id, job) || missesMeeting(g, id, job);
function takeJobs(style, g) {
  // With a week on the fridge the plan sends people to jobs and the player leaves the board to it (big offers still come as a popup).
  const check = P2 && g.routine?.group ? style.planJobCheck ?? style.jobCheck : style.jobCheck;
  if (check !== undefined && Math.random() >= check) return g;
  const jobs = [...g.jobs].sort((a, b) => b.pay - a.pay);
  for (const job of jobs) {
    if (job.pay < style.minJobPay) continue;
    const free = g.trainees
      .filter((t) => canTakeJob(t, job) && !missesGroup(g, t.id, job) && t.energy >= style.jobEnergy && (style.jobFromTraining || (style.planPullsForJobs && g.routine?.group) || t.activity.kind === "rest"))
      .sort((a, b) => jobFit(b, job) - jobFit(a, job));
    if (free.length) g = assignJob(g, job.id, free[0].id);
  }
  return g;
}

function manageStaff(style, g) {
  for (const role of style.teachers) {
    if (g.teachers.some((t) => t.role === role)) continue;
    const offer = teacherOffers(g).find((o) => o.role === role);
    if (offer && g.money - ECONOMY.teacherHire >= style.hireReserve) g = hireTeacher(g, offer);
  }
  if (style.classes) for (const t of g.teachers) if (!t.teaching) g = toggleClasses(g, t.id);
  return g;
}

function maybeAudition(style, g, firstDay) {
  if (g.trainees.length >= style.auditionWhenTeamBelow(g)) return g;
  if (g.day < firstDay) return g;
  for (const kind of style.auditionKinds) {
    if (auditionLocked(kind, g)) continue;
    if (g.money - ECONOMY.auditionCost[kind] < style.auditionReserve) continue;
    return openAudition(g, kind);
  }
  return g;
}

function hireFromAudition(style, g) {
  const room = 7 - g.trainees.length;
  const ranked = [...g.candidates].sort((a, b) => value(b) - value(a));
  const picked = [];
  let cost = 0;
  for (const c of ranked) {
    if (picked.length >= Math.min(room, style.maxHires)) break;
    if (g.money - cost - c.cost < style.hireReserve) continue;
    picked.push(c.id);
    cost += c.cost;
  }
  const next = picked.length ? hireCandidates(g, picked) : g;
  return next.candidates.length ? dismissAudition(next) : next;
}

/** How the player did on stage. Undefined = automatic mode. */
const perform = (style) => performWith(style, Math.random);
function performWith(style, roll) {
  if (style.accuracy === "auto" && Number.isNaN(ACCURACY)) return undefined;
  const [lo, hi] = Number.isNaN(ACCURACY) ? style.accuracy : [ACCURACY, ACCURACY];
  return { mode: "play", level: "normal", accuracy: lo + roll() * (hi - lo), maxCombo: 0, perfect: 0, good: 0, miss: 0 };
}

function maybeStreet(style, g, out) {
  if (!STREET || !streetOpen(g) || Math.random() >= style.streetCheck) return g;
  const best = bestShowcase(g, (t) => canStreet(t) && t.energy >= style.streetEnergy);
  if (!best.lineup.length) return g;
  const next = runStreetStage(g, best.lineup.slice(0, STREET_MAX), best.song, perform(style), ownSong(g)?.style === best.song ? ownSong(g).seed : undefined);
  if (next !== g) { out.street += 1; out.streetFans += next.fans - g.fans; out.streetMoney += next.money - g.money; }
  return next;
}

/** P4, one day of the road: a video at a time, the names, the song and its first stage. `roll` is a dice of its own. */
function walkRoad(style, g, roll, out) {
  if (!P4 || !roadOpen(g)) return g;
  for (const id of roadOf(g).premieres) g = seePremiere(g, id);
  if (!roadOf(g).groupName) g = nameGroup(g, "Sim Girls");
  if (fandomReady(g)) { g = nameFandom(g, "Simbas", "mint"); out.fandomDay = g.day; }
  if (roll() < style.film.check && !videoInEdit(g) && g.money >= style.film.keep) {
    const her = g.trainees.find((t) => !videoBlocked(g, t));
    if (her) {
      const strongest = ATTRS.reduce((a, b) => (her.attrs[b] > her.attrs[a] ? b : a));
      const format = roll() < style.film.match ? strongest : ATTRS[Math.floor(roll() * ATTRS.length)];
      const plans = planTakes(filmSeed(g, her.id)), [perfect, good] = Array.isArray(style.film.takes) ? style.film.takes : [];
      const takes = perfect === undefined ? autoTakes(plans) : plans.map((p) => { const x = roll(); return { mark: x < perfect ? "perfect" : x < perfect + good ? "good" : "miss", expression: p.moment.expression }; });
      g = finishVideo(g, her.id, format, takes, 0);
    }
  }
  if (songStep(g) === "free" && g.trainees.length >= 3 && g.money - songCost(g, style.song.budget) >= billsAhead(g, style.song.bills) && roll() < 0.3) {
    const best = bestShowcase(g, () => true), theme = SONG_THEMES[Math.floor(roll() * 4)];
    const next = startSong(g, { genre: best.song, theme, killing: "move", seed: demoSeeds(g, best.song, theme)[0], voices: best.lineup, budget: style.song.budget });
    if (next !== g) { out.songCost = g.money - next.money; g = next; }
  }
  if (songStep(g) === "ready" && !songAway(g).length) {
    const next = releaseSong(g, performWith(style, roll));
    if (next !== g) { out.song = roadOf(next).song.out; g = { ...next, step: "hub" }; }
  }
  return g;
}

/** Fase 2, one day in the room of the debut: the concept, the single when there is money for it, a rehearsal when it counts. */
function walkDebut(style, g, roll, out) {
  if (!F2 || !isPhase2(g) || roll() >= style.debut.check) return g;
  const d = style.debut, step = singleStep(g);
  if (step === "concept") return chooseConcept(g, d.concept === "fit" ? suggestedConcept(g) : CONCEPTS[Math.floor(roll() * CONCEPTS.length)]);
  if (step === "free") {
    const cost = singleCost(g, d.budget);
    if (g.money - cost < billsAhead(g, d.bills)) { out.singleWait += 1; return g; }
    const voices = suggestVoices(g);
    for (let i = 0; i < d.swaps; i += 1) { const a = PARTS[Math.floor(roll() * 7)], b = PARTS[Math.floor(roll() * 7)]; [voices.parts[a], voices.parts[b]] = [voices.parts[b], voices.parts[a]]; }
    const next = startSingle(g, { style: bestShowcase(g, () => true).song, voices, budget: d.budget });
    if (next === g) throw new Error("the single did not start");
    out.singleCost = cost; out.singleDay = g.day; out.singleFit = debutWork(next).single.fit;
    return next;
  }
  if (!rehearsalGain(g)) return g;
  if (!rehearsalBlock(g).open) { out.rehearsalBlocked += 1; return g; }
  const next = rehearse(g, performWith(style, roll)), last = debutWork(next).rehearsals[0];
  out.rehearsals.push({ day: g.day, score: last.score, grade: last.grade, pieces: last.pieces, auto: rehearsalResult(g).score, lost: rehearsalResult(g, 0).score, perfect: rehearsalResult(g, 1).score });
  return next;
}

/** Fase 2, package 2, one day: the music video when there is money for it, its premiere, and the calendar of teasers. */
function walkMv(style, g, roll, out) {
  if (!PACK2 || !isPhase2(g) || roll() >= style.debut.check) return g;
  const d = style.mv, step = mvStep(g);
  if (step === "ready") g = watchVideo(g);
  if (step === "free") {
    const cost = mvCost(g, d.budget), block = shootBlock(g);
    if (g.money - cost < billsAhead(g, d.bills)) out.mvWait += 1;
    else if (!block.open) out.mvBlocked += 1;
    else {
      const scenes = suggestScenes(g).map((x, i) => {
        const r = roll();
        return { ...x, take: d.takes === "auto" ? mvAuto(g, i) : { mark: r < d.takes[0] ? "perfect" : r < d.takes[0] + d.takes[1] ? "good" : "miss", expression: "happy" } };
      });
      // Whoever has ideas changes the place or the camera of a scene.
      for (let i = 0; i < d.changes; i += 1) {
        const x = scenes[Math.floor(roll() * 4)], set = SETS[Math.floor(roll() * SETS.length)];
        if (!scenes.some((y) => y.set === set)) x.set = set; else x.camera = CAMERAS[Math.floor(roll() * 3)];
      }
      const next = shootVideo(g, { scenes, budget: d.budget }), video = mvOf(next);
      if (!video) throw new Error("the shoot did not start");
      Object.assign(out, { mvCost: cost, mvDay: g.day, mvScore: video.score, mvGrade: video.grade, mvPieces: video.pieces });
      g = next;
    }
  }
  if (d.countdown === "house" && countdownToFill(g) && placeDay(g, 0) - g.day < 12) g = planCountdown(g, suggestCountdown(g));
  if (d.countdown === "own") PLACES.forEach((_, i) => {
    if (!placeOpen(g, i) || countdownOf(g).plan[i] || roll() < 0.5) return;
    const left = TEASERS.filter((t) => !teaserNeeds(g, t, placeDay(g, i)) && !countdownOf(g).plan.includes(t));
    if (left.length) g = planTeaser(g, i, left[Math.floor(roll() * left.length)]);
  });
  return g;
}

/** Fase 2, package 3: the whole night, from midnight to the walk back home. */
function walkNight(style, g, roll, out) {
  const before = { fans: g.fans, money: g.money, broke: out.everNegative }, seven = g.plot.debut.cast.map((p) => p.id), topic = style.night.reply === "any" ? REPLIES[Math.floor(roll() * 3)] : style.night.reply;
  g = answerFans(releaseSingle(g), topic, topic === "member" ? seven[Math.floor(roll() * 7)] : undefined);
  const [lost, auto, perfect] = [0, 0.5, 1].map((a) => firstStageResult(g, a).score);
  g = firstStage(g, performWith(style, roll));
  const { release, stage, score, grade, sale } = launchOf(g), of = Object.values(popularityOf(g).of).sort((a, b) => a - b);
  out.night = { day: g.day, topic, release, stage, score, grade, sale, lost, auto, perfect, before, fans: g.fans, low: of[0], mid: of[3], top: of[6], shared: sharedFans(g) / g.fans, moved: debutWork(g).moved ?? 0 };
  return closeDebut(g);
}

/** Fase 2, package 4: the week, once, on the day it opens (and the Sunday show, the day its invitation arrives). */
function planPromo(style, g, roll, out) {
  const kind = AGENDA || style.promo.agenda, { week } = promoOf(g);
  if (out.promoWeek !== week) {
    out.promoWeek = week;
    if (kind === "mixed" && roll() < 0.4) { const slot = SLOTS[Math.floor(roll() * SLOTS.length)]; g = setSlot(g, slot, PLANS[Math.floor(roll() * 3)]); }
    if (kind === "rest") for (const slot of SLOTS) g = setSlot(g, slot, "rest");
    out.weekPlans.push(SLOTS.map((x) => promoOf(g).agenda[x][0]).join(""));
  }
  if (kind === "all") for (const slot of SLOTS) if (!slotBlock(g, slot, "go")) g = setSlot(g, slot, "go");
  return g;
}
function walkShow(style, g, roll, out) {
  const p = style.promo, show = slotOf(g.day), energy = g.trainees.filter((t) => g.lineup.includes(t.id)).reduce((n, t) => n + t.energy, 0) / 7, tired = tiredness(g, show).points;
  g = playShow(g, p.backup ? backupReady(g).map((t) => t.id) : [], performWith(style, roll));
  // The best face for the best person, or whatever comes to mind.
  const own = roll() < 0.6 ? autoPose(g) : { who: g.lineup[Math.floor(roll() * 7)], expression: EXPRESSIONS[Math.floor(roll() * 4)] }, auto = autoPose(g);
  g = p.click === "auto" ? finishShow(g, auto.who, auto.expression) : finishShow(g, own.who, own.expression, p.click[0] + roll() * (p.click[1] - p.click[0]));
  const last = lastShow(g);
  if (g.step !== "show-result" || SHOW_PIECES.reduce((n, x) => n + last.pieces[x], 0) !== last.score) throw new Error(`the show of day ${g.day} doesn't add up`);
  out.shows.push({ ...last, energy, tired });
  return closePromo(g);
}
function walkSigning(style, g, roll, out) {
  const seven = (id) => g.trainees.find((t) => t.id === id);
  const tones = style.promo.tones === "auto" ? undefined : signingLine(g).map(({ who, tones: list }) => (roll() < style.promo.tones && list.find((t) => toneFits(seven(who), t))) || list[Math.floor(roll() * list.length)]);
  g = finishSigning(g, tones);
  out.signings.push(promoOf(g).signings[0]);
  return closePromo(g);
}

/** Fase 2, package 5: the programme of the meeting, some days after it opens (every day again while there is no money for the hall). */
function planClub(style, g, roll, out) {
  const c = style.club, now = meetingOf(g);
  out.clubFrom ??= g.day + c.wait[0] + Math.floor(roll() * (c.wait[1] - c.wait[0] + 1));
  if (now.booked || g.day < out.clubFrom) return g;
  const any = (list) => list[Math.floor(roll() * list.length)];
  if (c.plan === "own") g = planMeeting(g, { song: any(MEETING_SONGS.filter((x) => songOpen(g, x))), game: any(MEETING_GAMES), letter: any(LETTERS), writer: any(g.lineup) });
  if (c.plan === "news") g = planMeeting(g, { hall: "large", song: any(MEETING_SONGS.filter((x) => songOpen(g, x))), letter: "next", writer: any(g.lineup) });
  // The biggest hall that can be paid.
  if (bookBlock(g) === "money") g = planMeeting(g, { hall: [...HALL_IDS].reverse().find((h) => g.money >= HALLS[h].cost * M) ?? "small" });
  if (bookBlock(g)) { out.clubPoor += 1; return g; }
  Object.assign(out, { club: { booked: g.day, plan: meetingOf(g).plan, moved: meetingOf(g).moved ?? 0, forecast: meetingForecast(g) } });
  return bookMeeting(g);
}
function walkMeeting(style, g, roll, out) {
  const { plan } = meetingOf(g), of = gameLength(plan.game), before = { fans: g.fans, money: g.money }, hall = hallForecast(g, plan.hall);
  g = playMeetingSong(g, performWith(style, roll));
  g = finishMeetingGame(g, style.club.hits === "auto" ? undefined : Array.from({ length: of }, () => roll() < style.club.hits).filter(Boolean).length);
  g = finishMeeting(g);
  const { result } = meetingOf(g);
  if (g.step !== "meeting-result" || MEETING_PIECES.reduce((n, p) => n + result.pieces[p], 0) !== result.score || g.fans - before.fans !== result.fans || g.money - before.money !== result.income) throw new Error(`the meeting of day ${g.day} doesn't add up`);
  Object.assign(out.club, { result, full: hall.full });
  return closeMeeting(g);
}

/** The end of the day before package P5: only the monthly evaluation stops the clock. */
function oldTick(g) {
  const month = dateOf(g.day).toISOString().slice(0, 7);
  if ((g.phase ?? 0) < 1 || g.step !== "hub" || !g.trainees.length || dateOf(g.day + 1).getUTCDate() !== 1 || (g.evals ?? []).some((e) => e.month === month)) return g;
  return { ...g, step: "eval-setup", event: null, proposal: null, suggestion: null };
}

function bestShowcase(g, free = (t) => t.activity.kind !== "job") {
  const available = g.trainees.filter(free);
  let best = null;
  for (const song of Object.keys(SONG_ATTRS)) {
    const lineup = [...available].sort((a, b) => stageScore(b, song) - stageScore(a, song)).slice(0, 3);
    const power = lineup.reduce((s, t) => s + stageScore(t, song), 0);
    if (!best || power > best.power) best = { song, power, lineup: lineup.map((t) => t.id) };
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* One game                                                            */
/* ------------------------------------------------------------------ */

function playGame(styleName, seed) {
  const style = STYLES[styleName];
  seedMathRandom(seed);
  let g = newGame();
  g = { ...g, agencyName: "Sim", managerName: "Sim", step: "audition-intro", popups: true, tutorial: "skipped" };
  g = rollFirstAudition(g);
  const firstPick = [...g.candidates].sort((a, b) => value(b) - value(a)).slice(0, 3).map((c) => c.id);
  g = { ...hireCandidates(g, firstPick), step: "hub" };

  const [lo, hi] = style.firstAuditionDay ?? [0, 0];
  const firstAuditionDay = lo + Math.floor(Math.random() * (hi - lo + 1));
  const out = { street: 0, streetFans: 0, streetMoney: 0, jobIncome: 0, jobsDone: 0, bills: 0, late: 0, fansAt90: null, fameAt90: null, money: {}, everNegative: false, minMoney: g.money, weeks: 0, weeksDone: 0, byGoal: {}, evals: [], loans: 0, loanPaid: 0, phase0Goal: false, showcase: null };
  // Nobody finds the planner on the very day it opens.
  const memo = { hired: 0, planWait: P2 && style.planWait ? Math.floor(Math.random() * style.planWait) : 0 };
  Object.assign(out, { calls: 0, stolen: 0, cafeDay: null, rooms: [], harmonyAt: {}, levels: 0, moments: 0, messages: [] });
  Object.assign(out, { song: null, songCost: 0, fandomDay: null, evalSongs: 0, royalties: 0, hypeAt: {}, cash: {}, videosDay: null, videos: 0 });
  Object.assign(out, { finals: [], debut: null, fit: null, postponed: [], scenes: [], news: 0, newsSeen: 0, storyMoney: 0, storyFans: 0 });
  Object.assign(out, { singleCost: 0, singleDay: null, singleFit: null, singleWait: 0, rehearsals: [], rehearsalBlocked: 0, dateMoved: 0, lastCash: 0 });
  Object.assign(out, { mvCost: 0, mvDay: null, mvScore: null, mvGrade: null, mvPieces: null, mvWait: 0, mvBlocked: 0, canPayDay: null });
  Object.assign(out, { night: null, solos: 0, soloOffers: 0, soloPay: [], soloFans: 0, sales: 0, fansAfter: {}, hypeAfter: {}, harmonyAfter: {} });
  const dice = (state) => () => { state = (state + 0x6d2b79f5) >>> 0; let t = Math.imul(state ^ (state >>> 15), state | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const roll = dice(seed ^ 0x3c6ef372), story = dice(seed ^ 0x5bd1e995), room = dice(seed ^ 0x1f83d9ab), film = dice(seed ^ 0x6a09e667), promo = dice(seed ^ 0x510e527f), night = dice(seed ^ 0x9b05688c);
  Object.assign(out, { shows: [], signings: [], promoWeek: 0, weekPlans: [], stagesDay: null, fansDay: null, overDay: null, energyAfter: [] });
  const end = dice(seed ^ 0x1b873593);
  Object.assign(out, { club: null, clubPoor: 0, deal: null, advance: 0, dealCut: 0, lifeEvents: [], phaseDay: null });
  let lastWeek = -1;
  /** Reads what changed after time passed (a day, or the jump to 1 January in startPhase1). */
  const observe = () => {
    out.minMoney = Math.min(out.minMoney, g.money);
    if (g.money < 0 && !out.everNegative) { out.everNegative = true; out.firstNegativeDay = g.day; }
    if (CHECKPOINTS.includes(g.day) && out.money[g.day] === undefined) out.money[g.day] = g.money;
    if (g.day % 30 === 0) out.harmonyAt[g.day] ??= harmonyOf(g);
    if (g.day >= NEWS_DAY && out.fansAt90 === null) { out.fansAt90 = g.fans; out.fameAt90 = g.fame; }
    if (g.weekReport && g.weekReport.index !== lastWeek) {
      lastWeek = g.weekReport.index;
      out.weeks += 1;
      if (g.weekReport.done) out.weeksDone += 1;
      const goal = (out.byGoal[g.weekReport.goal] ??= [0, 0]);
      goal[1] += 1;
      if (g.weekReport.done) goal[0] += 1;
    }
  };

  // The last evening is played to the end: the Fase can end on 31 March, and somebody may say goodbye to it with a scene.
  while (g.day < END_DAY || (PACK5 && isDebuted(g) && g.step !== "hub")) {
    // Story screens the player clicks through.
    switch (g.step) {
      case "scene-vanta": g = startVantaOffer(g); continue;
      case "scene-invite": g = { ...g, step: "hub", seen: [...g.seen, "invite"] }; continue;
      case "showcase-setup": { const b = bestShowcase(g); g = runShowcase(g, b.lineup, b.song, perform(style)); out.showcase = g.showcase.grade; continue; }
      case "showcase-result": g = { ...g, step: "hub" }; continue;
      case "news":
        out.phase0Goal = phase0GoalMet(g);
        // The evening of the poster, answered like any other scene.
        g = openPosterNight(g);
        if (g.step === "scene") { out.scenes.push(g.plot.now.id); g = finishScene(g, pickSceneChoice(style, g, story)); }
        g = startPhase1(g);
        if (!P5) { g = { ...g, step: "hub" }; delete g.plot; }
        observe();
        continue;
      // P5: scenes with a choice, the final evaluation and the lineup (the same things the player clicks).
      case "scene": {
        const { now } = g.plot, before = g;
        g = finishScene(g, pickSceneChoice(style, g, story));
        if (g === before) throw new Error(`stuck in the scene ${now.id}`);
        out.scenes.push(now.id);
        out.storyMoney += g.money - before.money; out.storyFans += g.fans - before.fans;
        if (now.id === "contract") { out.deal = Boolean(g.plot.deal); out.advance = g.money - before.money; }
        if (now.id === "finalPostponed") out.postponed.push(now.reason);
        continue;
      }
      case "final-setup": {
        const before = g;
        g = runFinal(g, finalPlan(style, g, story), FINAL_COMMENTS);
        if (g === before) throw new Error("stuck in the final evaluation");
        continue;
      }
      case "final-result": { const f = g.plot.finals[0]; out.finals.push({ day: g.day, average: f.average, solo: f.solo, song: f.song.score, passed: f.passed, grade: f.grade }); g = afterFinal(g); continue; }
      case "final-lineup": g = confirmDebut(g, finalPositions(style, g, story)); out.debut = g.day; out.fit = g.plot.debut.grade; continue;
      case "phase1-done": g = { ...g, step: "hub" }; continue;
      case "phase1-intro": g = { ...g, step: "hub", seen: [...g.seen, "phase1"] }; continue;
      case "eval-setup": {
        const types = Object.fromEntries(g.trainees.map((t) => [t.id, bestType(t)]));
        const best = P4 && evalStageOpen(g) && roll() < style.evalSong ? bestShowcase(g, () => true) : null;
        const sung = best?.lineup.length === EVAL_TRIO ? performWith(style, roll) ?? { mode: "auto", level: "normal", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 } : null;
        if (sung) out.evalSongs += 1;
        g = runEvaluation(g, sung ? { types, stage: { trio: best.lineup, song: best.song, own: ownSong(g)?.style === best.song, performance: sung } } : types, 5);
        continue;
      }
      case "debut-night": g = walkNight(style, g, night, out); continue;
      case "show": g = walkShow(style, g, promo, out); continue;
      case "signing": g = walkSigning(style, g, promo, out); continue;
      case "meeting": g = walkMeeting(style, g, end, out); continue;
      case "phase2-done": out.phaseDay = phase2Over(g); g = closePhase2(g); continue;
      case "eval-result": out.evals.push(g.evals[0]); g = { ...g, step: "hub" }; continue;
      default: break;
    }

    // Popups first (the clock is paused while they are open).
    if (g.event) { if (isPhase2Event(g.event.id)) out.lifeEvents.push([g.day, g.event.id]); g = resolveEvent(g, pickEventChoice(style, g)); continue; }
    if (g.proposal) {
      const job = g.jobs.find((j) => j.id === g.proposal);
      if (job?.solo && (soloHarmony(g, job.solo.who) && style.night.solo === "share")) { g = closeProposal(g); continue; }
      const who = job && g.trainees.filter((t) => canTakeJob(t, job) && !missesGroup(g, t.id, job)).sort((a, b) => jobFit(b, job) - jobFit(a, job))[0];
      g = who ? assignJob(g, job.id, who.id) : closeProposal(g);
      continue;
    }
    if (g.suggestion) { g = acceptSuggestion(g); continue; }
    if (g.building?.opening) { out.rooms.push([g.building.opening, g.day]); g = closeOpening(g); continue; }
    if (poachedPerson(g)) {
      const answer = answerPoach(g, style.poach[out.calls] && !poachBlocked(g, style.poach[out.calls]) ? style.poach[out.calls] : "talk");
      out.calls += 1;
      if (answer.outcome === "leaves") out.stolen += 1;
      g = answer.state;
      continue;
    }
    if (g.candidates.length) { g = hireFromAudition(style, g); continue; }

    // The player's daily management.
    if (P5) for (const n of unseenNews(g)) if (story() < style.story.news) { g = seeNews(g, n.id); out.newsSeen += 1; if (ideaDays(g, n.id) !== null) g = takeIdea(g, n.id, story() < 0.5 ? 0 : 1); }
    g = manageStaff(style, g);
    g = maybeAudition(style, g, firstAuditionDay);
    if (g.candidates.length) continue;
    const loanBelow = style.loanBelow(g);
    if (loanBelow !== null && g.money < loanBelow) { g = takeBankLoan(g); out.loans += 1; }
    if (PACK4 && promoOpen(g)) g = planPromo(style, g, promo, out);
    if (PACK5 && meetingOpen(g)) g = planClub(style, g, end, out);
    if (P2 && style.classesWhenBroke) g = rescue(style, g, memo);
    if (P2) { g = renovate(style, g, memo); g = manageTeam(style, g, memo); }
    if (P2 && plannerOpen(g)) memo.planFrom ??= g.day + memo.planWait;
    g = g.day >= memo.planFrom ? followPlan(style, g, memo) : planTraining(g);
    g = walkRoad(style, g, roll, out);
    g = walkDebut(style, g, room, out);
    g = walkMv(style, g, film, out);
    g = maybeStreet(style, g, out);
    g = takeJobs(style, g);

    // One day passes, exactly like the agency clock in the UI.
    // --no-promo: with the weeks already over, nothing of this package happens.
    if (!PACK4 && isDebuted(g) && !promoOf(g)) g = { ...g, debutRoom: { ...g.debutRoom, promo: { start: 0, week: 1, over: 0, agenda: {}, shows: [], signings: [] } } };
    // --no-end: with the meeting already over there is nothing to open.
    if (!PACK5 && isDebuted(g) && !meetingOf(g)) g = { ...g, debutRoom: { ...g.debutRoom, meeting: { date: 0, plan: {}, result: {} } } };
    const day = advanceDay(g);
    for (const e of day.events) {
      if (e.key === "eventLoanPaid") out.loanPaid += e.vars.pay;
      if (e.key === "eventRoyalty") out.royalties += e.vars.pay;
      if (e.key === "eventLoanLate") out.late += 1;
      if (e.key === "eventBills") out.bills += e.vars.cost;
      if (e.key === "eventHarmonyUp") out.levels += 1;
      if (e.key === "eventSolo") out.soloOffers += 1;
      if (e.key === "eventSoloDone") { out.solos += 1; out.soloPay.push(e.vars.pay); out.soloFans += e.vars.fans; }
      if (e.key === "eventSingleSales") out.sales += e.vars.pay;
      if (e.key === "eventDealCut") out.dealCut += e.vars.pay;
      if (e.key === "eventJobDone") { out.jobIncome += e.vars.pay; out.jobsDone += 1; }
    }
    g = P5 ? endOfDay(day.state) : oldTick(storyTick(day.state));
    if (isDebuted(g)) {
      if (stagesDone(g) >= 8) out.stagesDay ??= g.day;
      if (g.fans >= 50_000) out.fansDay ??= g.day;
      if (promoOver(g)) out.overDay ??= g.day; else if (promoOpen(g)) out.energyAfter.push(g.trainees.filter((t) => g.lineup.includes(t.id)).reduce((n, t) => n + t.energy, 0) / 7);
      const now = popularityOf(g), all = Object.values(now.of).reduce((a, b) => a + b, 0), days = g.day - launchOf(g).day;
      if (all + sharedFans(g) !== g.fans || sharedFans(g) < SHARED * g.fans - 1e-6 || Object.values(now.of).some((n) => !Number.isInteger(n) || n < 0)) throw new Error(`the fans don't add up on day ${g.day}`);
      if (days % 15 === 0) { out.fansAfter[days] = g.fans; out.hypeAfter[days] = roadOf(g).hype; out.harmonyAfter[days] = harmonyOf(g); }
    }
    if (g.moment?.day === g.day) out.moments += 1;
    if (g.phone?.lastDay === g.day) {
      const entry = Object.values(g.phone.chats).flatMap((c) => c.entries).find((e) => e.n === g.phone.nextN - 1);
      out.messages.push(TRIGGER_OF.get(entry.id));
    }
    // The diary only grows: without it the simulation runs three times faster, and no rule reads it.
    g.log = g.log.slice(0, 5);
    if (!P4) delete g.road;
    if (g.day % 60 === 0) out.cash[g.day] = g.money;
    if (P4 && g.day % 30 === 0) out.hypeAt[g.day] = roadOf(g).hype;
    if (P4 && out.videosDay === null && videosOut(g) >= VIDEO_GOAL) out.videosDay = g.day;
    observe();
  }
  out.hype = roadOf(g).hype; out.videos = videosOut(g);
  out.finalMoney = g.money;
  out.finalNegative = g.money < 0;
  out.trainees = g.trainees.length;
  out.fans = g.fans;
  out.fame = g.fame;
  out.monthly = monthlyCost(g);
  out.debt = g.loan;
  out.staff = staffOf(g).length;
  out.hired = memo.hired;
  out.harmony = harmonyOf(g);
  out.spentWorks = [...(g.building?.done ?? []), ...(g.building?.now ? [g.building.now.id] : [])].reduce((sum, id) => sum + WORK[id].cost, 0);
  out.works = g.building?.done.length ?? 0;
  out.phase1Team = g.trainees.length >= TEAM_GOAL_P1;
  out.phase1Evals = out.evals.length >= EVAL_GOAL;
  out.news = g.plot?.news.length ?? 0;
  out.dateMoved = debutWork(g).moved ?? 0;
  { const { posted, cold } = countdownOf(g); Object.assign(out, { teasers: posted.length, rises: posted.filter((p) => p.rises).length, cold: cold?.length ?? 0, teaserHype: posted.reduce((n, p) => n + p.hype, 0), teaserFans: posted.reduce((n, p) => n + p.fans, 0), countdown: countdownResult(g) }); }
  out.deciding = { goals: isDebuted(g) ? phase2Goals(g).filter((x) => x.done).map((x) => x.id) : [] };
  out.photos = (g.memories ?? []).map((m) => m.id);
  return out;
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const quantile = (xs, q) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const pct = (n, d) => (d ? (100 * n) / d : 0);
const won = (n) => `${(n / M).toFixed(0)}M`;

/** Plays every game of one style and sums it up (runs inside a worker thread). */
function runStyle(styleName) {
  const games = Array.from({ length: GAMES }, (_, i) => playGame(styleName, SEED * 100_003 + i));
  const evals = games.flatMap((r) => r.evals);
  const grades = {};
  for (const e of evals) grades[e.grade] = (grades[e.grade] ?? 0) + 1;
  const byMonth = {};
  for (const r of games) r.evals.forEach((e) => { (byMonth[e.month] ??= []).push(e.average); });
  return {
    games: GAMES,
    money: Object.fromEntries(CHECKPOINTS.map((d) => {
      const xs = games.map((r) => r.money[d]).filter((x) => x !== undefined);
      return [d, { mean: mean(xs), p10: quantile(xs, 0.1), median: quantile(xs, 0.5), p90: quantile(xs, 0.9) }];
    })),
    lowestCashP10: quantile(games.map((r) => r.minMoney), 0.1),
    lowestCashMedian: quantile(games.map((r) => r.minMoney), 0.5),
    bankruptEverPct: pct(games.filter((r) => r.everNegative).length, GAMES),
    firstNegativeDays: (() => {
      const days = games.filter((r) => r.everNegative).map((r) => r.firstNegativeDay);
      return days.length ? `p10 ${quantile(days, 0.1)}, median ${quantile(days, 0.5)}, p90 ${quantile(days, 0.9)}` : "-";
    })(),
    bankruptAtEndPct: pct(games.filter((r) => r.finalNegative).length, GAMES),
    loansPerGame: mean(games.map((r) => r.loans)),
    weeklyGoalsPct: pct(games.reduce((s, r) => s + r.weeksDone, 0), games.reduce((s, r) => s + r.weeks, 0)),
    weeklyByGoal: Object.fromEntries(["train", "jobs", "calm"].map((k) => {
      const done = games.reduce((sum, r) => sum + (r.byGoal[k]?.[0] ?? 0), 0);
      return [k, pct(done, games.reduce((sum, r) => sum + (r.byGoal[k]?.[1] ?? 0), 0))];
    })),
    phase0GoalPct: pct(games.filter((r) => r.phase0Goal).length, GAMES),
    phase1TeamPct: pct(games.filter((r) => r.phase1Team).length, GAMES),
    phase1EvalsPct: pct(games.filter((r) => r.phase1Evals).length, GAMES),
    evalAverage: mean(evals.map((e) => e.average)),
    evalByMonth: Object.fromEntries(Object.entries(byMonth).sort().map(([m, xs]) => [m, mean(xs)])),
    evalGrades: grades,
    jobIncomeMean: mean(games.map((r) => r.jobIncome)),
    jobPayMean: mean(games.filter((r) => r.jobsDone).map((r) => r.jobIncome / r.jobsDone)),
    jobsDoneMean: mean(games.map((r) => r.jobsDone)),
    billsMean: mean(games.map((r) => r.bills)),
    latePerGame: mean(games.map((r) => r.late)),
    fansAt90Median: quantile(games.map((r) => r.fansAt90 ?? 0), 0.5),
    fansAt90P10: quantile(games.map((r) => r.fansAt90 ?? 0), 0.1),
    fansAt90P25: quantile(games.map((r) => r.fansAt90 ?? 0), 0.25),
    fameAt90Median: quantile(games.map((r) => r.fameAt90 ?? 0), 0.5),
    finalFameMean: mean(games.map((r) => r.fame)),
    finalMoneyMean: mean(games.map((r) => r.finalMoney)),
    loanPaidMean: mean(games.map((r) => r.loanPaid)),
    debtMean: mean(games.map((r) => r.debt)),
    finalTrainees: mean(games.map((r) => r.trainees)),
    finalFans: mean(games.map((r) => r.fans)),
    streetPerGame: mean(games.map((r) => r.street)),
    streetFansMean: mean(games.map((r) => r.streetFans)),
    streetMoneyMean: mean(games.map((r) => r.streetMoney)),
    works: { mean: mean(games.map((r) => r.works)), spent: mean(games.map((r) => r.spentWorks)), spread: [0, 1, 2, 3, 4, 5, 6].map((n) => pct(games.filter((r) => r.works === n).length, GAMES)) },
    rooms: Object.fromEntries(WORKS.map((id) => {
      const days = games.flatMap((r) => r.rooms.filter(([w]) => w === id).map(([, day]) => day));
      return [id, { pct: pct(days.length, GAMES), day: quantile(days, 0.5) }];
    })),
    staff: { now: mean(games.map((r) => r.staff)), hired: mean(games.map((r) => r.hired)), calls: mean(games.map((r) => r.calls)), stolen: mean(games.map((r) => r.stolen)) },
    harmony: { mean: mean(games.map((r) => r.harmony)), p10: quantile(games.map((r) => r.harmony), 0.1), p90: quantile(games.map((r) => r.harmony), 0.9) },
    harmonyByDay: Object.fromEntries(Object.keys(games[0].harmonyAt).map((d) => [d, mean(games.map((r) => r.harmonyAt[d] ?? NaN).filter((x) => !Number.isNaN(x)))])),
    moments: mean(games.map((r) => r.moments)), levels: mean(games.map((r) => r.levels)),
    showcaseGrades: games.reduce((acc, r) => { if (r.showcase) acc[r.showcase] = (acc[r.showcase] ?? 0) + 1; return acc; }, {}),
    // Not part of the comparison with --baseline.
    road: {
      cash: Object.fromEntries(Object.keys(games[0].cash).map((d) => [d, quantile(games.map((r) => r.cash[d]), 0.5)])),
      songScore: { p10: quantile(games.flatMap((r) => r.song?.score ?? []), 0.1), median: quantile(games.flatMap((r) => r.song?.score ?? []), 0.5), p90: quantile(games.flatMap((r) => r.song?.score ?? []), 0.9) },
      hype: { mean: mean(games.map((r) => r.hype)), p10: quantile(games.map((r) => r.hype), 0.1), median: quantile(games.map((r) => r.hype), 0.5), p90: quantile(games.map((r) => r.hype), 0.9) },
      hypeByDay: Object.fromEntries(Object.keys(games[0].hypeAt).filter((d) => d >= 90).map((d) => [d, mean(games.map((r) => r.hypeAt[d]))])),
      steps: HYPE_STEPS.map((from) => pct(games.filter((r) => r.hype >= from).length, GAMES)),
      videos: mean(games.map((r) => r.videos)), allVideosPct: pct(games.filter((r) => r.videosDay !== null).length, GAMES), allVideosDay: quantile(games.flatMap((r) => r.videosDay ?? []), 0.5),
      fandomPct: pct(games.filter((r) => r.fandomDay !== null).length, GAMES), fandomDay: quantile(games.flatMap((r) => r.fandomDay ?? []), 0.5),
      songPct: pct(games.filter((r) => r.song).length, GAMES), songDay: { p10: quantile(games.flatMap((r) => r.song?.day ?? []), 0.1), median: quantile(games.flatMap((r) => r.song?.day ?? []), 0.5), p90: quantile(games.flatMap((r) => r.song?.day ?? []), 0.9) },
      songGrades: Object.fromEntries(Object.keys(SONG_PRIZE).map((k) => [k, games.filter((r) => r.song?.grade === k).length])),
      songCost: mean(games.filter((r) => r.song).map((r) => r.songCost)), royalties: mean(games.map((r) => r.royalties)), evalSongs: mean(games.map((r) => r.evalSongs)),
      bothPct: pct(games.filter((r) => r.videosDay !== null && r.song).length, GAMES),
    },
    // Not part of the comparison either. Before Fase 1 there is no story, and the numbers must be the old ones to the byte.
    ...(P5 && END_DAY > 92 ? { story: storyReport(games) } : {}),
    ...(F2 && END_DAY > FINAL_DAY ? { debut: debutReport(games) } : {}),
    ...(PHONE ? { phone: {
      messages: mean(games.map((r) => r.messages.length)),
      byTrigger: Object.fromEntries([...new Set(TRIGGER_OF.values())].map((t) => [t, mean(games.map((r) => r.messages.filter((x) => x === t).length))])),
      photos: mean(games.map((r) => r.photos.length)), byPhoto: Object.fromEntries(MEMORY_IDS.map((id) => [id, pct(games.filter((r) => r.photos.includes(id)).length, GAMES)])),
    } } : {}),
  };
}

function storyReport(games) {
  const first = games.flatMap((r) => r.finals[0] ?? []), night = games.filter((r) => r.finals[0]?.day === FINAL_DAY), three = (xs) => ({ p10: quantile(xs, 0.1), median: quantile(xs, 0.5), p90: quantile(xs, 0.9) });
  const tally = (xs) => xs.reduce((acc, x) => ({ ...acc, [x]: (acc[x] ?? 0) + 1 }), {}), debut = games.filter((r) => r.debut !== null);
  return {
    // Of the games that had everything ready on 26 Nov, and of all of them.
    readyPct: pct(night.length, games.length), passOfReadyPct: pct(night.filter((r) => r.finals[0].passed).length, night.length), firstNightPct: pct(games.filter((r) => r.debut === FINAL_DAY).length, games.length),
    // Tuning aid (--json): how many would pass, of all the games, with the bar this many points higher.
    passWithBar: Object.fromEntries([0, 2, 4, 6, 8, 10].map((n) => [n, pct(night.filter((r) => r.finals[0].average - n >= 42).length, games.length)])),
    average: three(first.map((f) => f.average)), solo: three(first.map((f) => f.solo)), song: three(first.map((f) => f.song)), grades: tally(first.map((f) => f.grade)),
    debutPct: pct(debut.length, games.length), debutDay: three(debut.map((r) => r.debut)), debutMonths: tally(debut.map((r) => dateOf(r.debut).toISOString().slice(0, 7))), fit: tally(debut.map((r) => r.fit)),
    postponed: mean(games.map((r) => r.postponed.length)), postponedSpread: tally(games.map((r) => r.postponed.length)), reasons: tally(games.flatMap((r) => r.postponed)),
    scenes: mean(games.map((r) => r.scenes.length)), byScene: Object.fromEntries([...new Set(games.flatMap((r) => r.scenes))].map((id) => [id, pct(games.filter((r) => r.scenes.includes(id)).length, games.length)])),
    news: mean(games.map((r) => r.news)), newsSeen: mean(games.map((r) => r.newsSeen)), money: mean(games.map((r) => r.storyMoney)), fans: mean(games.map((r) => r.storyFans)),
  };
}

function debutReport(games) {
  const of = games.filter((r) => r.debut !== null), made = of.filter((r) => r.singleDay !== null), all = of.flatMap((r) => r.rehearsals), firsts = of.flatMap((r) => r.rehearsals[0] ?? []), three = (xs) => ({ p10: quantile(xs, 0.1), median: quantile(xs, 0.5), p90: quantile(xs, 0.9) });
  const tally = (xs) => Object.fromEntries(["D", "C", "B", "A", "S", "SS"].map((k) => [k, xs.filter((x) => x === k).length]).filter(([, n]) => n));
  return {
    games: of.length, singlePct: pct(made.length, of.length), wait: three(made.map((r) => r.singleDay - r.debut)), cost: mean(made.map((r) => r.singleCost)), fit: three(made.map((r) => r.singleFit)),
    rehearsed: pct(of.filter((r) => r.rehearsals.length).length, of.length), rehearsals: mean(of.map((r) => r.rehearsals.length)), blocked: mean(of.map((r) => r.rehearsalBlocked)), moved: mean(of.map((r) => r.dateMoved)),
    first: three(firsts.map((x) => x.score)), best: three(of.filter((r) => r.rehearsals.length).map((r) => Math.max(...r.rehearsals.map((x) => x.score)))), firstGrades: tally(firsts.map((x) => x.grade)), grades: tally(all.map((x) => x.grade)),
    lost: mean(all.map((x) => x.lost)), auto: mean(all.map((x) => x.auto)), perfect: mean(all.map((x) => x.perfect)), pieces: Object.fromEntries(REHEARSAL_PIECES.map((p) => [p, mean(all.map((x) => x.pieces[p]))])),
    mv: mvReport(of, three, tally), ...(END_DAY > DEBUT_DAY ? { night: nightReport(of, three, tally) } : {}),
    ...(PACK4 && END_DAY > DEBUT_DAY + 9 ? { promo: promoReport(of, three, tally) } : {}),
    ...(PACK5 && END_DAY > DEBUT_DAY + 9 ? { end: endReport(of, three, tally) } : {}),
    // Broke after the seven were chosen, and not before: what this package could have done.
    brokeAfterPct: pct(of.filter((r) => r.everNegative && r.firstNegativeDay > r.debut).length, of.length),
  };
}

function nightReport(of, three, tally) {
  const n = of.filter((r) => r.night), list = n.map((r) => r.night), after = (key) => Object.fromEntries([15, 30, 45, 60].map((d) => [d, mean(n.flatMap((r) => r[key][d] ?? []))]).filter(([, x]) => !Number.isNaN(x)));
  return {
    pct: pct(n.length, of.length), onTime: pct(list.filter((x) => x.day === DEBUT_DAY).length, of.length), release: three(list.map((x) => x.release.score)), stage: three(list.map((x) => x.stage.score)), score: three(list.map((x) => x.score)),
    grades: { release: tally(list.map((x) => x.release.grade)), stage: tally(list.map((x) => x.stage.grade)), all: tally(list.map((x) => x.grade)) }, lost: mean(list.map((x) => x.lost)), auto: mean(list.map((x) => x.auto)), perfect: mean(list.map((x) => x.perfect)),
    pieces: Object.fromEntries(RELEASE_PIECES.map((p) => [p, mean(list.map((x) => x.release.pieces[p]))])), stagePieces: Object.fromEntries(Object.keys(list[0]?.stage.pieces ?? {}).map((p) => [p, mean(list.map((x) => x.stage.pieces[p]))])),
    before: three(list.map((x) => x.before.fans)), fans: three(list.map((x) => x.fans)), releaseFans: mean(list.map((x) => x.release.fans)), stageFans: mean(list.map((x) => x.stage.fans)), hype: mean(list.map((x) => x.release.hype + x.stage.hype)), views: three(list.map((x) => x.release.views)), chart: three(list.map((x) => x.release.chart)),
    sale: mean(list.map((x) => x.sale)), sales: mean(n.map((r) => r.sales)), low: mean(list.map((x) => x.low)), mid: mean(list.map((x) => x.mid)), top: mean(list.map((x) => x.top)), shared: mean(list.map((x) => x.shared)),
    offers: mean(n.map((r) => r.soloOffers)), solos: mean(n.map((r) => r.solos)), soloPay: three(n.flatMap((r) => r.soloPay)), soloFans: mean(n.map((r) => r.soloFans)), fansAfter: after("fansAfter"), hypeAfter: after("hypeAfter"), harmonyAfter: after("harmonyAfter"),
    brokePct: pct(n.filter((r) => r.everNegative && r.firstNegativeDay > r.night.day).length, n.length),
  };
}

function promoReport(of, three, tally) {
  const n = of.filter((r) => r.night), shows = n.flatMap((r) => r.shows), wins = (r) => r.shows.filter((x) => x.place === 1).length;
  const by = Object.fromEntries(SHOWS.map((id) => { const list = shows.filter((x) => x.show === id); return [id, { n: list.length / n.length, score: mean(list.map((x) => x.score)), taste: mean(list.map((x) => x.pieces.taste)), rival: mean(list.map((x) => x.rivals[0].points)), won: pct(list.filter((x) => x.place === 1).length, list.length) }]; }));
  return {
    shows: three(n.map((r) => r.shows.length)), signings: mean(n.map((r) => r.signings.length)), wins: three(n.map(wins)), wonOnePct: pct(n.filter(wins).length, n.length), places: [1, 2, 3].map((p) => pct(shows.filter((x) => x.place === p).length, shows.length)),
    noctyra: { shows: shows.filter((x) => x.rivals.some((r) => r.act === "noctyra")).length / n.length, won: pct(shows.filter((x) => x.place === 1 && x.rivals.some((r) => r.act === "noctyra")).length, shows.filter((x) => x.rivals.some((r) => r.act === "noctyra")).length) },
    score: three(shows.map((x) => x.score)), pieces: Object.fromEntries(SHOW_PIECES.map((p) => [p, mean(shows.map((x) => x.pieces[p]))])), by, grades: tally(shows.map((x) => x.grade)),
    fans: mean(shows.map((x) => x.fans)), poseFans: mean(shows.map((x) => x.pose.fans)), viral: pct(shows.filter((x) => x.pose.viral).length, shows.length), signingFans: mean(n.flatMap((r) => r.signings.map((x) => x.fans))),
    total: mean(n.map((r) => r.shows.reduce((a, x) => a + x.fans + x.pose.fans, 0) + r.signings.reduce((a, x) => a + x.fans, 0))), energy: three(shows.map((x) => x.energy)), tired: mean(shows.map((x) => x.tired)), dayEnergy: mean(n.flatMap((r) => r.energyAfter)),
    // Of the games that debuted, and of all of them.
    stagesPct: pct(n.filter((r) => r.stagesDay).length, n.length), fansPct: pct(n.filter((r) => r.fansDay).length, n.length), bothPct: pct(n.filter((r) => r.stagesDay && r.fansDay).length, n.length), overDay: three(n.flatMap((r) => r.overDay ?? [])), fansEnd: three(n.map((r) => r.fans)),
    plans: Object.fromEntries(Object.entries(n.flatMap((r) => r.weekPlans).reduce((a, x) => ({ ...a, [x]: (a[x] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 8)),
  };
}

function endReport(of, three, tally) {
  const n = of.filter((r) => r.night), met = n.filter((r) => r.club?.result), booked = n.filter((r) => r.club), list = met.map((r) => r.club), deals = of.filter((r) => r.deal !== null), count = (xs) => xs.reduce((a, x) => ({ ...a, [x]: (a[x] ?? 0) + 1 }), {});
  const gaps = n.flatMap((r) => r.lifeEvents.slice(1).map(([d], i) => d - r.lifeEvents[i][0])), money = (list, get) => mean(list.map(get)) / M;
  return {
    // Of the games that debuted; `all` of every game of the style.
    met: pct(met.length, n.length), moved: mean(booked.map((r) => r.club.moved)), poor: pct(n.filter((r) => r.clubPoor).length, n.length), day: three(list.map((c) => c.result.day)), score: three(list.map((c) => c.result.score)), grades: tally(list.map((c) => c.result.grade)), auto: mean(list.map((c) => c.forecast.score)),
    pieces: Object.fromEntries(MEETING_PIECES.map((p) => [p, mean(list.map((c) => c.result.pieces[p]))])), people: three(list.map((c) => c.result.people)), full: mean(list.map((c) => c.full)), fans: mean(list.map((c) => c.result.fans)), balance: mean(list.map((c) => c.result.income / M - HALLS[c.plan.hall].cost)),
    halls: count(list.map((c) => c.plan.hall)), songs: count(list.map((c) => c.plan.song)), games: count(list.map((c) => c.plan.game)), letters: count(list.map((c) => c.plan.letter)),
    goals: count(n.flatMap((r) => r.deciding.goals)), overPct: pct(n.filter((r) => r.phaseDay !== null).length, n.length), overAll: pct(n.filter((r) => r.phaseDay !== null).length, GAMES), overDay: count(n.flatMap((r) => r.phaseDay ?? [])),
    events: mean(n.map((r) => r.lifeEvents.length)), gap: three(gaps), byEvent: count(n.flatMap((r) => r.lifeEvents.map(([, id]) => id))),
    // The advance against what was given up of the sales by the last day.
    taken: pct(deals.filter((r) => r.deal).length, deals.length), advance: money(deals.filter((r) => r.deal), (r) => r.advance), cut: money(deals.filter((r) => r.deal), (r) => r.dealCut), sales: money(deals.filter((r) => !r.deal), (r) => r.sales),
  };
}

function mvReport(of, three, tally) {
  const shot = of.filter((r) => r.mvDay !== null), early = of.filter((r) => r.debut === FINAL_DAY), began = of.filter((r) => r.teasers > 0);
  return {
    pct: pct(shot.length, of.length), wait: three(shot.map((r) => r.mvDay - r.debut)), cost: mean(shot.map((r) => r.mvCost)), score: three(shot.map((r) => r.mvScore)), grades: tally(shot.map((r) => r.mvGrade)), blocked: mean(of.map((r) => r.mvBlocked)),
    pieces: Object.fromEntries(MV_PIECES.map((p) => [p, mean(shot.map((r) => r.mvPieces[p]))])),
    // Of the ones that chose the seven on the first night: both paid before the first date of the debut.
    bothInTime: pct(early.filter((r) => r.singleDay !== null && r.mvDay !== null && r.mvDay < DEBUT_DAY).length, early.length), early: early.length,
    counted: pct(began.length, of.length), teasers: mean(began.map((r) => r.teasers)), rises: mean(began.map((r) => r.rises)), cold: mean(began.map((r) => r.cold)), hype: mean(began.map((r) => r.teaserHype)), fans: mean(began.map((r) => r.teaserFans)), result: three(began.map((r) => r.countdown)),
  };
}

/** The numbers a player feels, next to the ones of an older run (--compare). */
function compare(report, before) {
  const rows = {
    "broke at some point (%)": (r) => r.bankruptEverPct, "money at the end (M)": (r) => r.finalMoneyMean / M, "lowest cash, median (M)": (r) => r.lowestCashMedian / M, "bank loans": (r) => r.loansPerGame,
    "fans": (r) => r.finalFans, "fame": (r) => r.finalFameMean, "monthly evaluation": (r) => r.evalAverage, "harmony": (r) => r.harmony.mean, "hype, median": (r) => r.road.hype.median,
    "song out (%)": (r) => r.road.songPct, "song day, median": (r) => r.road.songDay.median, "all videos (%)": (r) => r.road.allVideosPct, "team of 7 (%)": (r) => r.phase1TeamPct,
  };
  console.log(`Compared with ${COMPARE} (${before.games} games, days 0-${before.endDay}, seed ${before.seed}): before -> now`);
  for (const [name, r] of Object.entries(report)) {
    const old = before.report[name];
    if (old) console.log(`  ${name.padEnd(12)} ${Object.entries(rows).map(([label, get]) => `${label} ${get(old).toFixed(1)} -> ${get(r).toFixed(1)}`).join(" | ")}`);
  }
}

function print(report, seconds) {
  if (AS_JSON) {
    console.log(JSON.stringify({ games: GAMES, endDay: END_DAY, seed: SEED, report }, null, 2));
    return;
  }
  console.log(`Monster Stage economy simulation: ${GAMES} games per style, days 0-${END_DAY}, seed ${SEED}${ECON ? `, --econ ${ECON}` : ""} (${seconds.toFixed(1)} s)\n`);
  for (const [name, r] of Object.entries(report)) {
    console.log(`== ${name} ==`);
    for (const d of CHECKPOINTS) {
      const m = r.money[d];
      console.log(`  money day ${String(d).padStart(3)}: mean ${won(m.mean).padStart(6)} | p10 ${won(m.p10).padStart(6)} | median ${won(m.median).padStart(6)} | p90 ${won(m.p90).padStart(6)}`);
    }
    console.log(`  lowest cash in a game: median ${won(r.lowestCashMedian)} | p10 ${won(r.lowestCashP10)}`);
    console.log(`  bankrupt (cash < 0) at some point: ${r.bankruptEverPct.toFixed(1)}% | at day ${END_DAY}: ${r.bankruptAtEndPct.toFixed(1)}% | bank loans per game: ${r.loansPerGame.toFixed(2)} | first day below zero: ${r.firstNegativeDays}`);
    console.log(`  weekly goals met: ${r.weeklyGoalsPct.toFixed(1)}% (${Object.entries(r.weeklyByGoal).map(([k, v]) => `${k} ${v.toFixed(0)}%`).join(", ")})`);
    console.log(`  Fase 0 goal (>= ${TEAM_GOAL} trainees + showcase + ${PHASE0_FANS_GOAL} fans by the news): ${r.phase0GoalPct.toFixed(1)}% | fans on day ${NEWS_DAY}: median ${r.fansAt90Median.toFixed(0)}, p10 ${r.fansAt90P10.toFixed(0)}, p25 ${r.fansAt90P25.toFixed(0)} | fame median ${r.fameAt90Median.toFixed(0)}`);
    console.log(`  jobs: ${r.jobsDoneMean.toFixed(1)} done per game, ${(r.jobPayMean / M).toFixed(1)}M average pay, ${won(r.jobIncomeMean)} in total | bills paid ${won(r.billsMean)} | late installments per game ${r.latePerGame.toFixed(2)}`);
    console.log(`  Fase 1 so far: team of ${TEAM_GOAL_P1}: ${r.phase1TeamPct.toFixed(1)}% | ${EVAL_GOAL} evaluations done: ${r.phase1EvalsPct.toFixed(1)}%`);
    console.log(`  monthly evaluation: average score ${r.evalAverage.toFixed(1)} | by month ${Object.entries(r.evalByMonth).map(([m, v]) => `${m.slice(5)}:${v.toFixed(1)}`).join(" ")}`);
    console.log(`  evaluation grades: ${Object.entries(r.evalGrades).sort().map(([k, v]) => `${k} ${v}`).join(", ")} | showcase grades: ${Object.entries(r.showcaseGrades).sort().map(([k, v]) => `${k} ${v}`).join(", ")}`);
    console.log(`  street stages: ${r.streetPerGame.toFixed(1)} per game, +${r.streetFansMean.toFixed(0)} fans and ${(r.streetMoneyMean / M).toFixed(1)}M in total`);
    if (P2) {
      console.log(`  renovations: ${r.works.mean.toFixed(2)} finished, ${won(r.works.spent)} spent | games with 0..6: ${r.works.spread.map((n) => n.toFixed(0)).join("/")}% | ${Object.entries(r.rooms).filter(([, x]) => x.pct).map(([id, x]) => `${id} ${x.pct.toFixed(0)}% (day ${x.day})`).join(", ")}`);
      console.log(`  team: ${r.staff.now.toFixed(2)} people at the end, ${r.staff.hired.toFixed(2)} hired | Vanta called ${r.staff.calls.toFixed(2)} times, took ${r.staff.stolen.toFixed(2)}`);
      console.log(`  harmony: mean ${r.harmony.mean.toFixed(1)} | p10 ${r.harmony.p10.toFixed(0)} | p90 ${r.harmony.p90.toFixed(0)} | by day ${Object.entries(r.harmonyByDay).map(([d, v]) => `${d}:${v.toFixed(0)}`).join(" ")} | pair moments ${r.moments.toFixed(1)}, levels up ${r.levels.toFixed(1)}`);
    }
    console.log(`  median cash by day: ${Object.entries(r.road.cash).map(([d, v]) => `${d}:${won(v)}`).join(" ")}`);
    if (P4 && r.road.hype.p90) {
      const x = r.road;
      console.log(`  road: hype median ${x.hype.median.toFixed(0)}, p10 ${x.hype.p10.toFixed(0)}, p90 ${x.hype.p90.toFixed(0)} | by day ${Object.entries(x.hypeByDay).map(([d, v]) => `${d}:${v.toFixed(0)}`).join(" ")} | reached steps ${x.steps.map((n) => n.toFixed(0)).join("/")}% | fan club ${x.fandomPct.toFixed(0)}% (day ${x.fandomDay})`);
      console.log(`  videos: ${x.videos.toFixed(1)} online, all ${VIDEO_GOAL} in ${x.allVideosPct.toFixed(0)}% (day ${x.allVideosDay}) | song: out in ${x.songPct.toFixed(0)}% (day p10 ${x.songDay.p10}, median ${x.songDay.median}, p90 ${x.songDay.p90}), grades ${Object.entries(x.songGrades).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(", ")}, score ${x.songScore.p10}/${x.songScore.median}/${x.songScore.p90}, cost ${won(x.songCost)}, royalties ${won(x.royalties)} | both: ${x.bothPct.toFixed(0)}% | songs before the judges ${x.evalSongs.toFixed(1)}`);
    }
    if (r.story) {
      const x = r.story, list = (o) => Object.entries(o).map(([k, n]) => `${k} ${n}`).join(", ") || "-", range = (o) => `${o.p10}/${o.median}/${o.p90}`;
      console.log(`  P5 story: ${x.scenes.toFixed(1)} scenes | news ${x.news.toFixed(1)} arrived, ${x.newsSeen.toFixed(1)} watched | choices moved ${(x.money / M).toFixed(1)}M and ${x.fans.toFixed(0)} fans a game | seen in % of the games: ${Object.entries(x.byScene).map(([id, n]) => `${id} ${n.toFixed(0)}`).join(", ")}`);
      if (END_DAY > FINAL_DAY) {
        console.log(`  P5 final evaluation: passed on 26 Nov in ${x.firstNightPct.toFixed(0)}% of all games (goals ready in ${x.readyPct.toFixed(0)}%, ${x.passOfReadyPct.toFixed(0)}% of those pass) | first try p10/median/p90: average ${range(x.average)}, solos ${range(x.solo)}, song ${range(x.song)} | grades ${list(x.grades)}`);
        console.log(`  P5 debut: decided in ${x.debutPct.toFixed(0)}% by day ${END_DAY} (day ${range(x.debutDay)}; ${list(x.debutMonths)}) | postponed ${x.postponed.toFixed(2)} times a game (${list(x.postponedSpread)}), reasons: ${list(x.reasons)} | fit of the seven: ${list(x.fit)}`);
      }
    }
    if (r.debut?.games) {
      const x = r.debut, range = (o) => `${o.p10}/${o.median}/${o.p90}`, list = (o) => Object.entries(o).map(([k, n]) => `${k} ${n}`).join(", ") || "-";
      console.log(`  Fase 2: ${x.games} games with the seven | single recorded in ${x.singlePct.toFixed(0)}% (${range(x.wait)} days after the choice, ${(x.cost / M).toFixed(1)}M, fit ${range(x.fit)}) | first below zero after the choice: ${x.brokeAfterPct.toFixed(1)}% | date moved ${x.moved.toFixed(2)} times`);
      console.log(`  rehearsals: ${x.rehearsals.toFixed(1)} a game (${x.rehearsed.toFixed(0)}% had one, ${x.blocked.toFixed(1)} days somebody was away or tired) | score first ${range(x.first)}, best ${range(x.best)} | grades first: ${list(x.firstGrades)}; all: ${list(x.grades)} | same people with every note lost ${x.lost.toFixed(1)}, automatic ${x.auto.toFixed(1)}, perfect ${x.perfect.toFixed(1)}`);
      if (PACK2) {
        const v = x.mv;
        console.log(`  music video: filmed in ${v.pct.toFixed(0)}% (${range(v.wait)} days after the choice, ${(v.cost / M).toFixed(1)}M) | score ${range(v.score)} | grades ${list(v.grades)} | pieces ${Object.entries(v.pieces).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(", ")} | days blocked ${v.blocked.toFixed(1)} | single and video before 27 Jan: ${v.bothInTime.toFixed(0)}% of ${v.early}`);
        console.log(`  countdown: started in ${v.counted.toFixed(0)}%, ${v.teasers.toFixed(1)} teasers (${v.rises.toFixed(1)} raise the curiosity, ${v.cold.toFixed(1)} empty) | hype +${v.hype.toFixed(1)}, fans +${v.fans.toFixed(0)} | result ${range(v.result)}`);
      }
      if (x.night?.pct) {
        const v = x.night, whole = (o) => Object.entries(o).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(", "), days = (o) => Object.entries(o).map(([d, n]) => `+${d}:${n.toFixed(0)}`).join(" ");
        console.log(`  night: ${v.pct.toFixed(0)}% debuted (${v.onTime.toFixed(0)}% on 27 Jan) | release ${range(v.release)} (${list(v.grades.release)}) | stage ${range(v.stage)} (${list(v.grades.stage)}; every note lost ${v.lost.toFixed(1)}, automatic ${v.auto.toFixed(1)}, perfect ${v.perfect.toFixed(1)}) | debut ${range(v.score)} (${list(v.grades.all)})`);
        console.log(`  night pieces: ${whole(v.pieces)} | stage: ${whole(v.stagePieces)}`);
        console.log(`  night fans: ${range(v.before)} -> ${range(v.fans)} (release +${v.releaseFans.toFixed(0)}, stage +${v.stageFans.toFixed(0)}), hype +${v.hype.toFixed(1)} | views ${range(v.views)}, chart ${range(v.chart)} | favourites ${v.low.toFixed(0)}/${v.mid.toFixed(0)}/${v.top.toFixed(0)}, shared ${(v.shared * 100).toFixed(0)}% | single ${(v.sale / M).toFixed(1)}M a month`);
        console.log(`  after it: fans ${days(v.fansAfter)} | hype ${days(v.hypeAfter)} | harmony ${days(v.harmonyAfter)} | solo ${v.offers.toFixed(1)} offers, ${v.solos.toFixed(1)} done, ${v.solos ? [v.soloPay.p10, v.soloPay.median, v.soloPay.p90].map((n) => (n / M).toFixed(1)).join("/") : "-"}M, +${v.soloFans.toFixed(0)} fans | first below zero after the night ${v.brokePct.toFixed(1)}%`);
      }
      if (x.end && x.night?.pct) {
        const v = x.end;
        console.log(`  meeting: ${v.met.toFixed(0)}% had it (day ${range(v.day)}, moved ${v.moved.toFixed(2)} times, ${v.poor.toFixed(0)}% had to wait for money) | score ${range(v.score)} (${list(v.grades)}; automatic ${v.auto.toFixed(1)}) | ${Object.entries(v.pieces).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(", ")} | people ${range(v.people)}, ${(v.full * 100).toFixed(0)}% full, +${v.fans.toFixed(0)} fans, balance ${v.balance.toFixed(1)}M | ${[v.halls, v.songs, v.games, v.letters].map(list).join(" | ")}`);
        console.log(`  end of Fase 2: ${v.overPct.toFixed(0)}% of the debuted, ${v.overAll.toFixed(0)}% of all games (day ${list(v.overDay)}) | goals done: ${list(v.goals)}`);
        console.log(`  life of the seven: ${v.events.toFixed(1)} events, one every ${range(v.gap)} days | ${list(v.byEvent)}`);
        console.log(`  distributor: ${v.taken.toFixed(0)}% signed, advance ${v.advance.toFixed(1)}M, given up by day ${END_DAY} ${v.cut.toFixed(1)}M | sales of the ones who said no ${v.sales.toFixed(1)}M`);
      }
      console.log(`  rehearsal pieces: ${Object.entries(x.pieces).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(", ")}`);
    }
    if (r.phone) {
      console.log(`  phone: ${r.phone.messages.toFixed(0)} messages, ${((7 * r.phone.messages) / END_DAY).toFixed(1)} a week | ${Object.entries(r.phone.byTrigger).filter(([, n]) => n).map(([t, n]) => `${t} ${n.toFixed(1)}`).join(", ")}`);
      console.log(`  album: ${r.phone.photos.toFixed(1)} of ${MEMORY_IDS.length} photos | ${Object.entries(r.phone.byPhoto).map(([id, n]) => `${id} ${n.toFixed(0)}%`).join(", ")}`);
    }
    console.log(`  loan: installments paid ${won(r.loanPaidMean)} (from day ${LOAN_REPAY_DAY}) | debt at day ${END_DAY}: ${won(r.debtMean)}`);
    console.log(`  at day ${END_DAY}: money ${won(r.finalMoneyMean)}, trainees ${r.finalTrainees.toFixed(1)}, fans ${r.finalFans.toFixed(0)}, fame ${r.finalFameMean.toFixed(0)}\n`);
  }
}

// One worker thread per style, so the three styles run side by side.
if (isMainThread) {
  const started = Date.now();
  const names = Object.keys(STYLES).filter((n) => !ONLY || n === ONLY);
  const results = await Promise.all(names.map((style) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { style }, argv: process.argv.slice(2) });
    worker.once("message", resolve);
    worker.once("error", reject);
  })));
  const report = Object.fromEntries(names.map((n, i) => [n, results[i]]));
  if (BASELINE) {
    const before = JSON.parse(readFileSync(BASELINE, "utf8"));
    const numbers = (x) => JSON.stringify({ games: x.games, endDay: x.endDay, seed: x.seed, report: Object.fromEntries(names.map((n) => [n, { ...x.report[n], phone: undefined, road: undefined, story: undefined, debut: undefined }])) });
    const same = numbers(before) === numbers({ games: GAMES, endDay: END_DAY, seed: SEED, report });
    console.log(`${same ? "SAME economy" : "DIFFERENT economy"}: ${GAMES} games x ${names.length} styles, days 0-${END_DAY}, seed ${SEED} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
    if (!same) process.exitCode = 1;
  } else {
    print(report, (Date.now() - started) / 1000);
    if (COMPARE) compare(report, JSON.parse(readFileSync(COMPARE, "utf8")));
  }
} else {
  parentPort.postMessage(runStyle(workerData.style));
}
