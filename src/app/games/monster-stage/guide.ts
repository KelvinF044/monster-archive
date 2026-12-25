import { formatWon } from "./copy.ts";
import { REHEARSAL, SHARE_HARMONY, isPhase2 } from "./debut.ts";
import { DEBUT_SIZE, ECONOMY, JOB_ENERGY_PER_DAY, JOB_REFRESH_DAYS, LOAN_LATE_FAME, LOAN_LATE_FINE, LOAN_MONTHS, ROSTER_MAX, TRAIT_REVEAL_DAYS, type GameState } from "./engine.ts";
import { CAFE_FIRST_DAY, ROOM_SEATS, STAFF_GROWS } from "./facilities.ts";
import { FINAL_BAR_STEP, FINAL_WEIGHT } from "./final.ts";
import { PHASE2, isDebuted } from "./launch.ts";
import { HALLS, MEETING, QUIZ_LENGTH, STEP_ROUNDS, WRITER, meetingOf } from "./meeting.ts";
import { SHOOT } from "./mv.ts";
import { STREET_ENERGY, STREET_EVERY, STREET_FIRST_DAY, STREET_MAX } from "./phase0.ts";
import { EVAL_GOAL, isPhase1 } from "./phase1.ts";
import { PHASE2_DAYS } from "./phase2.ts";
import { SHARED } from "./popularity.ts";
import { BACKUP, GRAND_AFTER, POSE, PRACTICE_DAYS, PROMO_WEEKS, REST, SHOW, SHOW_MAX, SIGNING, SIGNING_FANS, promoStarted } from "./promo.ts";
import { DEMOS, FAN_SHOP, FANDOM_STEP, HYPE, HYPE_STEPS, MOMENTUM, VIDEO, VIDEO_GOAL, roadOpen } from "./road.ts";
import { GROUP_MIN, HARMONY, plannerOpen } from "./routine.ts";
import { SAME_AGAIN, SOLO } from "./solo.ts";
import { PLACES } from "./teasers.ts";
import { M } from "./units.ts";
import type { Locale } from "@/lib/i18n/config";

/**
 * Han Seol's guide (package P6): every system of the game in one place, to read again whenever the player
 * wants. This file has the topics, when each one opens and the numbers; the texts are in content/guide-copy.ts and
 * take their numbers from here, so a change of balance never leaves an old number written in the guide.
 */
export const GUIDE_CHAPTERS = ["house", "agency", "stage", "road", "stories"] as const;
export type GuideChapter = (typeof GUIDE_CHAPTERS)[number];

export type GuideId = "time" | "trainees" | "planner" | "group" | "jobs" | "money" | "auditions" | "works" | "staff" | "show" | "street" | "evaluation"
  | "hype" | "videos" | "song" | "names" | "final" | "debutRoom" | "parts" | "rehearsal" | "mv" | "countdown" | "debutNight" | "fans" | "solo" | "momentum" | "promo" | "shows" | "finalPose" | "signing" | "rivals" | "meeting" | "story2" | "phone" | "diary" | "news" | "echoes" | "album" | "daily";

/** Where "Show me" goes: a window over the agency or a tab. Nothing: the topic is only to read. */
export type GuideGo = { sheet: "planner" | "group" | "harmony" | "works" | "staff" | "road" | "film" | "studio" | "debut" | "fans" | "promo" | "meeting" | "phone" | "diary" | "news" | "album" | "daily" } | { tab: "trainees" | "jobs" | "agency" | "auditions" | "goals" };
export type GuideTopic = { id: GuideId; chapter: GuideChapter; /** Under public/games/monster-stage. */ picture: string; open: (s: GameState) => boolean; go?: GuideGo };

const always = () => true;
export const GUIDE: GuideTopic[] = [
  { id: "time", chapter: "house", picture: "bg/sunrise", open: always },
  { id: "trainees", chapter: "house", picture: "rooms/dorm", open: always, go: { tab: "trainees" } },
  { id: "planner", chapter: "house", picture: "rooms/office", open: plannerOpen, go: { sheet: "planner" } },
  { id: "group", chapter: "house", picture: "rooms/practice", open: (s) => plannerOpen(s) && s.trainees.length >= GROUP_MIN, go: { sheet: "harmony" } },
  { id: "jobs", chapter: "agency", picture: "bg/city", open: always, go: { tab: "jobs" } },
  { id: "money", chapter: "agency", picture: "bg/bank", open: always, go: { tab: "agency" } },
  { id: "auditions", chapter: "agency", picture: "bg/hall", open: always, go: { tab: "auditions" } },
  { id: "works", chapter: "agency", picture: "rooms/cafe", open: (s) => isPhase1(s) || s.day >= CAFE_FIRST_DAY, go: { sheet: "works" } },
  { id: "staff", chapter: "agency", picture: "rooms/office-night", open: isPhase1, go: { sheet: "staff" } },
  { id: "show", chapter: "stage", picture: "bg/showcase", open: (s) => s.day >= STREET_FIRST_DAY },
  { id: "street", chapter: "stage", picture: "rooms/street", open: (s) => s.day >= STREET_FIRST_DAY, go: { tab: "jobs" } },
  { id: "evaluation", chapter: "stage", picture: "bg/studio", open: isPhase1, go: { tab: "goals" } },
  { id: "hype", chapter: "road", picture: "rooms/street-night", open: roadOpen, go: { sheet: "road" } },
  { id: "videos", chapter: "road", picture: "rooms/practice-night", open: roadOpen, go: { sheet: "film" } },
  { id: "song", chapter: "road", picture: "rooms/studio", open: roadOpen, go: { sheet: "studio" } },
  { id: "names", chapter: "road", picture: "bg/river", open: roadOpen, go: { sheet: "road" } },
  { id: "final", chapter: "road", picture: "bg/showcase", open: roadOpen, go: { tab: "goals" } },
  { id: "debutRoom", chapter: "road", picture: "rooms/office", open: isPhase2, go: { sheet: "debut" } },
  { id: "parts", chapter: "road", picture: "rooms/studio", open: isPhase2, go: { sheet: "debut" } },
  { id: "rehearsal", chapter: "road", picture: "bg/showcase", open: isPhase2, go: { sheet: "debut" } },
  { id: "mv", chapter: "road", picture: "mv/rooftop", open: isPhase2, go: { sheet: "debut" } },
  { id: "countdown", chapter: "road", picture: "bg/city", open: isPhase2, go: { sheet: "debut" } },
  { id: "debutNight", chapter: "road", picture: "bg/midnight", open: isPhase2, go: { sheet: "debut" } },
  { id: "fans", chapter: "road", picture: "bg/fanwall-wide", open: isDebuted, go: { sheet: "fans" } },
  { id: "solo", chapter: "road", picture: "bg/backstage", open: isDebuted, go: { tab: "jobs" } },
  { id: "momentum", chapter: "road", picture: "rooms/street-night", open: isDebuted, go: { sheet: "road" } },
  { id: "promo", chapter: "road", picture: "bg/dressing", open: promoStarted, go: { sheet: "promo" } },
  { id: "shows", chapter: "stage", picture: "bg/show-votes", open: promoStarted, go: { sheet: "promo" } },
  { id: "finalPose", chapter: "stage", picture: "bg/show-plays", open: promoStarted },
  { id: "signing", chapter: "stage", picture: "bg/signing", open: promoStarted, go: { sheet: "promo" } },
  { id: "rivals", chapter: "stage", picture: "bg/show-grand", open: promoStarted, go: { sheet: "promo" } },
  { id: "meeting", chapter: "stage", picture: "bg/meeting", open: (s) => meetingOf(s) !== null, go: { sheet: "meeting" } },
  { id: "story2", chapter: "stories", picture: "bg/office", open: isDebuted, go: { tab: "goals" } },
  { id: "phone", chapter: "stories", picture: "bg/phone", open: always, go: { sheet: "phone" } },
  { id: "diary", chapter: "stories", picture: "bg/agency", open: isPhase1, go: { sheet: "diary" } },
  { id: "news", chapter: "stories", picture: "rooms/rest", open: isPhase1, go: { sheet: "news" } },
  { id: "echoes", chapter: "stories", picture: "fans/friends", open: isPhase1, go: { sheet: "diary" } },
  { id: "album", chapter: "stories", picture: "bg/garage", open: always, go: { sheet: "album" } },
  { id: "daily", chapter: "stories", picture: "bg/office", open: always, go: { sheet: "daily" } },
];

/** What was read stays with the one-time hints of the save (helpSeen). */
const mark = (id: GuideId) => `guide:${id}`;
export const guideRead = (s: GameState, id: GuideId) => (s.helpSeen ?? []).includes(mark(id));
export const readGuide = (s: GameState, id: GuideId): GameState => (guideRead(s, id) ? s : { ...s, helpSeen: [...(s.helpSeen ?? []), mark(id)] });
/** Topics that are open and nobody read yet. */
export const guideNew = (s: GameState) => GUIDE.filter((t) => t.open(s) && !guideRead(s, t.id));

/** From this day on, a one-time hint tells where the guide is. */
export const GUIDE_HINT_DAY = 5;

const percent = (n: number) => `${Math.round(n * 100)}%`;
/** Every number the texts use, ready to read. */
export function guideVars(locale: Locale): Record<string, string> {
  const won = (n: number) => formatWon(n, locale);
  return Object.fromEntries(Object.entries({
    rent: won(ECONOMY.rent), allowance: won(ECONOMY.allowance), local: won(ECONOMY.auditionCost.local), national: won(ECONOMY.auditionCost.national),
    roster: ROSTER_MAX, debut: DEBUT_SIZE, traitDays: TRAIT_REVEAL_DAYS, jobDays: JOB_REFRESH_DAYS, jobEnergy: JOB_ENERGY_PER_DAY,
    loanMonths: LOAN_MONTHS, loanFine: percent(LOAN_LATE_FINE), loanFame: LOAN_LATE_FAME,
    groupMin: GROUP_MIN, groupCold: HARMONY.coldAfter, harmonyPoints: HARMONY.evalPoints, seats: ROOM_SEATS.before, seatsAfter: ROOM_SEATS.after,
    staffDays: STAFF_GROWS, streetDays: STREET_EVERY, streetMax: STREET_MAX, streetEnergy: STREET_ENERGY,
    evals: EVAL_GOAL, hypeCold: HYPE.coldAfter, hypeFans: percent(HYPE.fans), clubHype: HYPE_STEPS[FANDOM_STEP], fanShop: `₩${FAN_SHOP}`,
    videos: VIDEO_GOAL, videoCost: won(VIDEO.cost), videoDays: VIDEO.days, videoEnergy: VIDEO.energy, demos: DEMOS,
    solo: percent(FINAL_WEIGHT.solo), song: percent(FINAL_WEIGHT.song), barStep: FINAL_BAR_STEP,
    shareHarmony: SHARE_HARMONY, rehearsalDays: REHEARSAL.every, rehearsalHarmony: REHEARSAL.harmony, rehearsalHype: REHEARSAL.hype, rehearsalEnergy: REHEARSAL.energy,
    mvEnergy: SHOOT.energy, teaserFirst: PLACES[0], teaserEvery: PLACES[0] - PLACES[1],
    momentumCold: MOMENTUM.coldAfter, sharedFans: percent(SHARED), soloEvery: SOLO.every, soloLow: won(SOLO.pay[0] * M), soloHigh: won(SOLO.pay[1] * M), soloHarmony: SAME_AGAIN.harmony, goalFans: PHASE2.fans.toLocaleString(locale), goalStages: PHASE2.stages,
    showEnergy: SHOW.energy, showPay: won(SHOW.pay), promoWeeks: PROMO_WEEKS, grandAfter: GRAND_AFTER, practicePoints: SHOW_MAX.practice, practiceDays: PRACTICE_DAYS, restEnergy: REST.energy, restMood: REST.mood, restHarmony: REST.harmony,
    backupEnergy: BACKUP.energy, backupPoints: SHOW_MAX.team, backupDance: BACKUP.dance, posePoints: SHOW_MAX.pose, poseAgain: POSE.again, poseFans: POSE.viralFans, tasteMax: SHOW_MAX.taste, stageMax: SHOW_MAX.stage,
    signingEnergy: SIGNING.energy, signingFans: SIGNING_FANS, signingFit: SIGNING.fit.fans, signingOther: SIGNING.other.fans,
    meetingOpens: MEETING.opens, meetingDays: MEETING.first, meetingLast: MEETING.last, quizLength: QUIZ_LENGTH, stepRounds: STEP_ROUNDS.length, writerFans: WRITER.fans, phase2Days: PHASE2_DAYS,
    hallSmall: HALLS.small.seats, hallMedium: HALLS.medium.seats, hallLarge: HALLS.large.seats, hallSmallCost: won(HALLS.small.cost * M), hallMediumCost: won(HALLS.medium.cost * M), hallLargeCost: won(HALLS.large.cost * M),
  }).map(([k, v]) => [k, String(v)]));
}
