/**
 * Fase 2 (Debut), package 3: the night of the debut. At midnight the single goes out (the numbers come from what was
 * prepared: the song, the MV, the countdown, the hype and the fans), the player answers the fans once, and in the evening
 * the seven sing on their first stage. Pure rules, no text: texts are in content/launch-copy.ts.
 *
 * The clock stops on the step "debut-night" until the stage is over. Each half is written once, when it ends: a reload
 * comes back to the start of the half that is missing, and nothing is gained twice. No dice in the numbers: the same
 * preparation always gives the same night.
 */

import { clone, dateOf, finishJob, type DayEvent, type GameState, type JobOffer, type Rank, RANKS, type Trainee } from "./engine.ts";
import { SINGLE, debutWork, singleOnStage, singleStep, theSeven, voicePower, type RehearsalPiece } from "./debut.ts";
import { faceOf } from "./face.ts";
import { fanGain } from "./facilities.ts";
import { pinRelease, pinReply, pinStage, wallDay } from "./fanwall.ts";
import { debutOf } from "./final.ts";
import { meetingDone, meetingMorning, openMeetingDay } from "./meeting.ts";
import { remember } from "./memories.ts";
import { mvOf, mvStep } from "./mv.ts";
import { stageGrade, storyTick } from "./phase0.ts";
import { phase1Tick } from "./phase1.ts";
import { dealEnd, saleShare } from "./phase2.ts";
import { tellEve, tellFavourite, tellLaunch } from "./phone.ts";
import { gainFor, gainOnStage, reconcile, startPopularity } from "./popularity.ts";
import { openPromoDay, promoDay, stagesDone } from "./promo.ts";
import { addHype, hypeOf } from "./road.ts";
import { harmonyOf } from "./routine.ts";
import { soloDay } from "./solo.ts";
import type { StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY } from "./stage/judge.ts";
import { countdownResult } from "./teasers.ts";
import { M } from "./units.ts";

/** What the release is made of, in the order it is told. The pieces sum to the score. */
export const RELEASE_PIECES = ["song", "video", "countdown", "hype", "fans"] as const;
export type ReleasePiece = (typeof RELEASE_PIECES)[number];
/** The one comment they answer at dawn: about the song, about one of them, or about the seven. Each one gives something and costs something. */
export const REPLIES = ["song", "member", "group"] as const;
export type Reply = (typeof REPLIES)[number];
/** What the first stage is made of: the pieces of a rehearsal (REHEARSAL_PIECES in debut.ts) and the people in the seats. */
export const STAGE_PIECES = ["training", "panel", "harmony", "team", "parts", "concept", "budget", "positions", "audience", "stage"] as const satisfies readonly (RehearsalPiece | "audience")[];
export type StagePiece = (typeof STAGE_PIECES)[number];

export type Release = {
  score: number; grade: Rank; pieces: Record<ReleasePiece, number>;
  /** Of the MV in the first day. */
  views: number;
  /** Best place in the (fictional) weekly chart, 1 to 100. */
  chart: number;
  fans: number; hype: number;
  reply?: { topic: Reply; who?: string };
};
export type FirstStage = {
  score: number; grade: Rank; pieces: Partial<Record<StagePiece, number>>; performance?: StagePerformance;
  fans: number; fame: number; hype: number;
};
export type Launch = {
  day: number;
  release: Release;
  stage?: FirstStage;
  /** Both halves together, and what the single brings on every 1st. */
  score?: number; grade?: Rank; sale?: number;
};

export const launchOf = (s: GameState): Launch | null => debutWork(s).launch ?? null;
/** They debuted: the first stage is over. */
export const isDebuted = (s: GameState) => Boolean(launchOf(s)?.stage);

/** The night is today and everything is ready. Once the song is out, the night is not over until the stage. */
export const debutTonight = (s: GameState) => !isDebuted(s) && (launchOf(s) !== null || (debutOf(s)?.date === s.day && singleStep(s) === "ready" && mvStep(s) === "ready"));
/** Stops the clock for the night (in place). A tip or an offer of today stays where it is: it is on the table when they come back. */
export function openDebutNight(s: GameState): boolean {
  if (!debutTonight(s) || s.step !== "hub") return false;
  s.step = "debut-night";
  return true;
}
/** The end of each day in the agency: the night of the debut comes first; the scenes, the events and the evaluation of the same day wait for it (closeDebut). */
export const endOfDay = (s: GameState): GameState => (openDebutNight(s) || openMeetingDay(s) || openPromoDay(s) ? s : phase1Tick(storyTick(s)));

/** The night is going to happen on its date with what is in the works today. Without it the date moves, and nobody has to wait at home. */
export const nightIsSure = (s: GameState) => { const debut = debutOf(s), { single, video } = debutWork(s); return Boolean(debut && !isDebuted(s) && debut.date >= s.day && single && video && single.readyDay <= debut.date && video.readyDay <= debut.date); };
/** One of the seven would still be out on the night of the debut: she doesn't take this job. */
export const missesDebut = (s: GameState, traineeId: string, job: Pick<JobOffer, "days">) => nightIsSure(s) && s.day + job.days > debutOf(s)!.date && theSeven(s).some((t) => t.id === traineeId);

/* ---------- Midnight: the single is out ---------- */

/**
 * The most each piece gives; together, 100. The song is the training of the seven in their parts before anything else.
 * Tuned with scripts/monster-stage-sim.mjs --days 560: see the numbers in the report of the package.
 */
export const RELEASE_MAX: Record<ReleasePiece, number> = { song: 34, video: 28, countdown: 10, hype: 12, fans: 16 };
/** Inside the song: how good they are, how well the parts suit them, the recording, and the best full rehearsal. */
const SONG_MAX = { training: 20, fit: 6, budget: 4, rehearsal: 4 } as const;
/** Fans for a full piece: the goal of the Fase. */
export const FANS_FULL = 50_000;
const share = (n: number, from: number, to: number) => Math.max(0, Math.min(1, (n - from) / (to - from)));

export function releaseResult(s: GameState): Pick<Release, "score" | "grade" | "pieces"> {
  const { single, best } = debutWork(s), video = mvOf(s);
  const song = single ? SONG_MAX.training * share(voicePower(s), 65, 100) + SONG_MAX.fit * share(single.fit, 70, 100) + (SONG_MAX.budget * SINGLE[single.budget].points) / SINGLE.grand.points + SONG_MAX.rehearsal * share(best?.score ?? 0, 30, 75) : 0;
  // Each piece is rounded by itself: the numbers on the screen are the whole sum.
  const pieces: Record<ReleasePiece, number> = {
    song: Math.round(song), video: Math.round(RELEASE_MAX.video * share(video?.score ?? 0, 40, 100)), countdown: Math.round(RELEASE_MAX.countdown * (countdownResult(s) / 100)),
    hype: Math.round(RELEASE_MAX.hype * share(hypeOf(s), 30, 100)), fans: Math.round(RELEASE_MAX.fans * share(s.fans, 3000, FANS_FULL)),
  };
  const score = RELEASE_PIECES.reduce((n, p) => n + pieces[p], 0);
  return { score, grade: stageGrade(score), pieces };
}
/** A better score is never in a worse place. */
const chartOf = (score: number) => Math.max(1, Math.round(100 * (1 - score / 100) ** 1.6));
/** `fans`: for each point of the score, before the team and the hype (fanGain). `rest`: nobody goes on her first stage empty; whoever came home tired slept until noon. */
export const RELEASE = { fans: 45, hype: { D: 2, C: 3, B: 5, A: 7, S: 9, SS: 12 } as Record<Rank, number>, rest: 60 } as const;

/** Midnight: the single is out. */
export function releaseSingle(state: GameState): GameState {
  if (state.step !== "debut-night" || !debutTonight(state) || launchOf(state)) return state;
  const next = clone(state), result = releaseResult(state), fans = fanGain(next, RELEASE.fans * result.score), seven = theSeven(next), concept = debutWork(next).concept, chart = chartOf(result.score);
  next.fans += fans;
  const hype = addHype(next, RELEASE.hype[result.grade]), views = Math.round((next.fans * (7 + result.pieces.video / 3 + hypeOf(next) / 25)) / 10) * 10;
  for (const t of seven) t.energy = Math.max(t.energy, RELEASE.rest);
  // The months of the distributor are counted from the day the single really came out.
  if (next.plot?.deal) next.plot.deal.until = dealEnd(next.day);
  next.debutRoom!.launch = { day: next.day, release: { ...result, views, chart, fans, hype } };
  startPopularity(next);
  pinRelease(next);
  next.log.unshift({ day: next.day, key: "logRelease", vars: { grade: result.grade, chart } });
  remember(next, "midnight", seven, { grade: result.grade, ...(concept ? { concept } : {}) });
  tellLaunch(next, "released", seven);
  return next;
}

/* ---------- One comment to answer ---------- */

/** What an answer does, ready to write on the button: exactly what is going to happen, with its sign. Zero means nothing to say. */
export type ReplyEffect = {
  /** New fans of the group. With "member", all of them come for her. */
  fans: number;
  hype: number; harmony: number;
  /** Won more on every 1st: people go back to the song. */
  sale: number;
  /** Mood of whoever it is about (all seven when it is about the seven), and of the others. */
  mood: number; others: number;
};
/** `fans`: part of the fans of the group. */
const REPLY: Record<Reply, ReplyEffect> = {
  song: { fans: 0, hype: 3, harmony: -4, sale: 0.6 * M, mood: 0, others: 0 },
  member: { fans: 0.02, hype: 0, harmony: -3, sale: 0, mood: 10, others: -6 },
  group: { fans: 0.01, hype: -5, harmony: 3, sale: 0, mood: 8, others: 0 },
};
/**
 * song: the single sells more, and the seven were waiting for a word about them. member: fans for her, and six who read it
 * with a tight smile. group: everybody is happy and closer, and there is no headline in it.
 */
export function replyEffects(s: GameState, topic: Reply, who?: string): ReplyEffect {
  const e = REPLY[topic], room = (now: number, n: number) => Math.round((Math.max(0, Math.min(100, now + n)) - now) * 10) / 10, seven = theSeven(s), her = who ? seven.find((t) => t.id === who) : undefined;
  // Without a name yet, the numbers are the ones of anybody.
  const mood = topic === "member" && her ? room(her.mood, e.mood) : e.mood;
  return { fans: Math.round((s.fans * e.fans) / 10) * 10, hype: room(hypeOf(s), e.hype), harmony: room(harmonyOf(s), e.harmony), sale: e.sale, mood, others: e.others };
}
export const replied = (s: GameState) => Boolean(launchOf(s)?.release.reply);
/** Only one, and only before the stage. `who`: one of the seven, when it is about one of them. */
export function answerFans(state: GameState, topic: Reply, who?: string): GameState {
  if (state.step !== "debut-night" || !launchOf(state) || replied(state) || isDebuted(state) || !REPLIES.includes(topic)) return state;
  const her = topic === "member" ? theSeven(state).find((t) => t.id === who) : undefined;
  if (topic === "member" && !her) return state;
  const next = clone(state), e = replyEffects(state, topic, who);
  next.debutRoom!.launch!.release.reply = { topic, ...(her ? { who: her.id } : {}) };
  next.fans += e.fans;
  if (her) gainFor(next, her.id, e.fans); else reconcile(next);
  addHype(next, e.hype, false);
  next.harmony = Math.max(0, Math.min(100, Math.round((harmonyOf(next) + e.harmony) * 100) / 100));
  for (const t of theSeven(next)) t.mood = Math.max(0, Math.min(100, t.mood + (her && t.id !== her.id ? e.others : e.mood)));
  pinReply(next);
  return next;
}

/* ---------- The first stage ---------- */

/** Harder than a rehearsal (REHEARSAL_BAR): this time they are compared with everybody who is on that stage every week. */
export const FIRST_STAGE_BAR = 50;
/** The most that a full house adds: half from the fans, half from the hype. */
export const AUDIENCE_POINTS = 6;
/** Like RELEASE. `energy`: taken from each of the seven. */
export const FIRST_STAGE = { fans: 50, energy: 20, hype: { D: 2, C: 3, B: 4, A: 6, S: 8, SS: 10 } as Record<Rank, number>, fame: { D: 4, C: 8, B: 14, A: 20, S: 28, SS: 36 } as Record<Rank, number>, mood: { low: 6, high: 15 } } as const;

/** What the first stage would score today. `accuracy` 0.5 is the automatic mode. */
export function firstStageResult(s: GameState, accuracy = AUTO_ACCURACY): Pick<FirstStage, "score" | "grade"> & { pieces: Record<StagePiece, number> } {
  const audience = Math.round((AUDIENCE_POINTS / 2) * (share(s.fans, 0, FANS_FULL / 2) + hypeOf(s) / 100)), { score, grade, pieces } = singleOnStage(s, accuracy, FIRST_STAGE_BAR, audience);
  return { score, grade, pieces: { ...pieces, audience } };
}
/** The first stage is over. `performance` missing: the automatic mode. */
export function firstStage(state: GameState, performance?: StagePerformance): GameState {
  const launch = launchOf(state);
  if (state.step !== "debut-night" || !launch || launch.stage) return state;
  const next = clone(state), now = next.debutRoom!.launch!, { score, grade, pieces } = firstStageResult(state, performance?.accuracy), seven = theSeven(next), good = RANKS.indexOf(grade) >= RANKS.indexOf("B");
  const fans = fanGain(next, FIRST_STAGE.fans * score), fame = Math.min(1000, next.fame + FIRST_STAGE.fame[grade]) - next.fame;
  next.fans += fans;
  next.fame += fame;
  gainOnStage(next, fans);
  for (const t of seven) { t.energy = Math.max(0, t.energy - FIRST_STAGE.energy); t.mood = Math.min(100, t.mood + (good ? FIRST_STAGE.mood.high : FIRST_STAGE.mood.low)); }
  now.stage = { score, grade, pieces, ...(performance ? { performance } : {}), fans, fame, hype: addHype(next, FIRST_STAGE.hype[grade]) };
  now.score = Math.round((launch.release.score + score) / 2);
  now.grade = stageGrade(now.score);
  now.sale = saleOf(now.score, launch.release.reply?.topic);
  next.step = "debut-result";
  pinStage(next);
  next.log.unshift({ day: next.day, key: "logFirstStage", vars: { grade, score } });
  const { single, concept } = debutWork(next), star = seven.find((t) => t.id === single?.voices.parts.killing);
  remember(next, "firstStage", star ? [star, ...seven.filter((t) => t !== star)] : seven, { grade, score, ...(concept ? { concept } : {}) });
  tellLaunch(next, "firstStage", seven);
  return next;
}
/** What the single brings on every 1st: a tenth of a million for each point, and more when the answer sent people back to the song. */
export const saleOf = (score: number, reply?: Reply) => score * (M / 10) + (reply === "song" ? REPLY.song.sale : 0);
/** Back to the agency: what waited for the night to end comes now (a scene, an event, the evaluation of the month). */
export const closeDebut = (state: GameState): GameState => (state.step === "debut-result" ? endOfDay({ ...state, step: "hub" }) : state);

/** Back to the agency after a show or an autograph session: like closeDebut. */
export const closePromo = (state: GameState): GameState => (state.step === "show-result" || state.step === "signing-result" ? endOfDay({ ...state, step: "hub" }) : state);

/* ---------- The day ---------- */

/** The eve, the day itself, and life after it (in place). Called by debutDay. Returns the news. */
export function launchDay(s: GameState): DayEvent[] {
  const debut = debutOf(s), launch = launchOf(s);
  if (!debut) return [];
  if (!launch?.stage) {
    // Two days before: the group writes that day, and one of the seven on the eve (one conversation a day). Later it would be read after the debut.
    if (debut.date - s.day === 2 && nightIsSure(s)) tellEve(s, theSeven(s));
    if (!debutTonight(s)) return [];
    const events: DayEvent[] = [{ key: "eventDebutToday" }];
    // Nobody misses it: whoever is still out (an old save) finished early, and the job is paid in full.
    for (const t of theSeven(s)) if (t.activity.kind === "job") finishJob(s, t, events);
    return events;
  }
  const events: DayEvent[] = [];
  if (dateOf(s.day).getUTCDate() === 1 && launch.sale) {
    // The part of the distributor is said in a line of its own: the player remembers why.
    const pay = Math.round(launch.sale * saleShare(s)), kept = Math.round(launch.sale) - pay;
    s.money += pay;
    events.push({ key: "eventSingleSales", vars: { pay } }, ...(kept ? [{ key: "eventDealCut", vars: { pay: kept } }] : []));
    s.log.unshift({ day: s.day, key: "logSingleSales", vars: { pay } });
  }
  const today = [...promoDay(s), ...soloDay(s, launch.day)];
  // Only the first news of the day fit on the screen: the fan club comes before a rehearsal.
  events.push(...meetingMorning(s), ...today);
  wallDay(s, launch.day);
  tellFavourite(s);
  return events;
}

/** Who to show with a post or a result. */
export const personOf = (t: Trainee) => ({ id: t.id, name: t.name, face: faceOf(t.look) });

/** The goals of Fase 2. */
export const PHASE2 = { stages: 8, fans: 50_000 } as const;
export type Phase2Goal = "single" | "stages" | "fans" | "meeting";
export const phase2Goals = (s: GameState): { id: Phase2Goal; done: boolean; current: number; target: number }[] => {
  const out = Number(Boolean(launchOf(s))), stages = stagesDone(s);
  return [
    { id: "single", done: out === 1, current: out, target: 1 }, { id: "stages", done: stages >= PHASE2.stages, current: Math.min(stages, PHASE2.stages), target: PHASE2.stages },
    { id: "fans", done: s.fans >= PHASE2.fans, current: Math.min(s.fans, PHASE2.fans), target: PHASE2.fans }, { id: "meeting", done: meetingDone(s), current: Number(meetingDone(s)), target: 1 },
  ];
};
