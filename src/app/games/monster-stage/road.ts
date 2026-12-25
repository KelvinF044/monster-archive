/**
 * The road to the debut (package P4): how much people are waiting for the group (hype), the
 * introduction video of each trainee, the name of the group, the fan club, and the pre-debut song.
 * Pure rules, no text: texts are in content/road-copy.ts.
 *
 * Everything opens in Fase 1, so Fase 0 plays exactly as before. This package has its own dice
 * (roadDice): the seed of the save is read, never moved.
 */

import type { KillingStyle, SongTheme } from "./content/road-copy.ts";
import { ATTRS, RANKS, clone, dateOf, reserveIds, type Attr, type DayEvent, type GameState, type Rank, type Trainee } from "./engine.ts";
import { faceOf } from "./face.ts";
import { fanGain, hasRoom, staffPower } from "./facilities.ts";
import { isDebuted } from "./launch.ts";
import { remember, type MemoryPerson } from "./memories.ts";
import { noteGroupChat, notePhone } from "./phone.ts";
import { stageResult, stageScore, stageSeed } from "./phase0.ts";
import { TAKES, takesQuality, type Take } from "./road/filming.ts";
import { stageBoost } from "./routine.ts";
import type { SongStyle, StagePerformance } from "./stage/contract.ts";
// From units.ts, not engine.ts: these constants are read while the files are still loading each other.
import { M } from "./units.ts";

/* ------------------------------------------------------------------ */
/* What the save keeps                                                 */
/* ------------------------------------------------------------------ */

/** match: her strongest attribute; weak: her weakest (she learns more, people wait less); other: the rest. */
export type VideoFit = "match" | "other" | "weak";

export type IntroVideo = {
  /** Copied: she may leave, the video stays online. */
  who: MemoryPerson;
  /** The idea of the video, one per attribute (RoadCopy.videos). */
  format: Attr;
  fit: VideoFit;
  takes: Take[];
  /** Which take is on the cover, 0 to 2. */
  cover: number;
  /** 0..1, from the takes. */
  quality: number;
  filmedDay: number;
  /** The morning it goes online. */
  outDay: number;
  /** Written when it goes online. */
  out?: { views: number; fans: number; hype: number };
};

export type SongBudget = "quick" | "full" | "gala";
export const SONG_BUDGETS: SongBudget[] = ["quick", "full", "gala"];

export type SongPlan = {
  genre: SongStyle;
  theme: SongTheme;
  killing: KillingStyle;
  /** The demo the player chose by ear: buildSong(genre, seed). */
  seed: number;
  /** Trainee ids: who has the verse, the chorus and the killing part. They are the three on stage; everybody else sings along. */
  voices: [string, string, string];
  budget: SongBudget;
};

export type GroupSong = SongPlan & {
  /** The three voices, then the rest of the house at the time (7 at most). */
  cast: MemoryPerson[];
  startDay: number;
  /** The recording is ready on this morning; the first stage waits for the player. */
  readyDay: number;
  /** The first stage was played: the song is out. */
  out?: {
    day: number; score: number; training: number; grade: Rank; performance?: StagePerformance;
    hype: number; fans: number; fame: number;
    /** Best place in the (fictional) weekly chart, 1 to 100. */
    chart: number;
    /** Won that comes in on every 1st from now on. */
    royalty: number;
  };
  /** P5: points on the score of the first stage, from the studio in the garage (noctyra in plot.ts). */
  bonus?: number;
};

export const FAN_COLORS = ["rose", "gold", "mint", "sky", "violet", "coral"] as const;
export type FanColor = (typeof FAN_COLORS)[number];
/** Three tones of each lightstick, from strong to light: the audience of the Stage and the people outside the building. */
export const FAN_TONES: Record<FanColor, [string, string, string]> = {
  rose: ["#ff4d9b", "#ff8fc0", "#ffd0e6"], gold: ["#ffb81f", "#ffd866", "#fff0b8"], mint: ["#2fd6a8", "#7cf0cf", "#d0ffef"],
  sky: ["#2fb4ff", "#86d7ff", "#d6f2ff"], violet: ["#9a63ff", "#c0a0ff", "#e6d9ff"], coral: ["#ff6a4d", "#ff9f85", "#ffd8cb"],
};

export type RoadState = {
  /** 0..100. */
  hype: number;
  /** Highest it ever was: it never falls under half of this. */
  peak: number;
  /** The highest step it ever reached and when: Han Seol talks about it for a few days. */
  climb?: { step: number; day: number };
  /** Last day with news about the group. */
  newsDay: number;
  groupName?: string;
  fandom?: { name: string; color: FanColor; day: number };
  videos: IntroVideo[];
  song?: GroupSong;
  /** The dice of this package, copied from the seed on the first day: the seed of the game moves every day, the demos and the takes must not. */
  dice?: number;
  /** Trainee ids whose video just went online and was not seen by the player yet: the premiere waits. */
  premieres: string[];
};
export const NO_ROAD: RoadState = { hype: 0, peak: 0, newsDay: 0, videos: [], premieres: [] };
export const roadOf = (s: GameState): RoadState => s.road ?? NO_ROAD;
const open = (s: GameState): RoadState => (s.road ??= { ...NO_ROAD, newsDay: s.day, videos: [], premieres: [], dice: s.seed });

/* ------------------------------------------------------------------ */
/* Numbers                                                             */
/* ------------------------------------------------------------------ */

/**
 * Tuned with scripts/monster-stage-sim.mjs --days 420 (200 games per style, seeds 1 and 3), P4 on against --no-p4.
 * Balanced: 7 videos by the middle of March, the song out in 9 of 10 games (median day 277), hype around 90 at the end
 * of the year, below zero in 1.5 to 3.5% of the games (7 to 9.5% without P4, because saving for the song also pays the
 * bills) and the same money at the end. Cautious: song in 95%, never broke. Spender: 71% broke (65 to 71% without).
 */

/** 12 Jan 2023: the day the first introduction of BABYMONSTER went online. Ours can start then. */
export const ROAD_DAY = 103;

export const HYPE = {
  video: { match: 7, other: 5, weak: 3 } as Record<VideoFit, number>,
  song: { D: 4, C: 8, B: 13, A: 18, S: 24, SS: 30 } as Record<Rank, number>,
  /** A clip of the monthly evaluation gets out when the group stage goes well. */
  evaluation: { D: 0, C: 0, B: 0, A: 1, S: 2, SS: 3 } as Record<Rank, number>,
  job: { D: 0, C: 0, B: 0, A: 0, S: 0.3, SS: 0.6 } as Record<Rank, number>,
  /** A street stage is small news, and it keeps the street warm (P6). */
  street: { D: 0.1, C: 0.1, B: 0.2, A: 0.2, S: 0.3, SS: 0.4 } as Record<Rank, number>,
  /** Without news for this many days, people start to look somewhere else. */
  coldAfter: 10,
  cold: 0.4,
  /** Extra fans from everything at hype 100. */
  fans: 0.2,
} as const;
/** After the debut the same bar is called momentum: there is always another group coming out, so it goes away sooner and faster. */
export const MOMENTUM = { coldAfter: 4, cold: 1.5 } as const;
/** How long people wait for news of the group, and what goes away each day after that. */
export const coolingOf = (s: GameState): { coldAfter: number; cold: number } => (isDebuted(s) ? MOMENTUM : HYPE);
/** Days without news already count. */
export const isCooling = (s: GameState) => { const road = roadOf(s); return s.day - road.newsDay > coolingOf(s).coldAfter && road.hype > road.peak / 2; };
/** The road has five stops; each one changes the street outside the agency and opens something. */
export const HYPE_STEPS = [0, 20, 40, 65, 90] as const;
/** The fan club is born at this step. */
export const FANDOM_STEP = 2;

/** What the fan club spends in the little shop every month, per fan (P6): the reason to look after the fans. */
export const FAN_SHOP = 600;

export const VIDEO = { cost: 1.5 * M, energy: 15, minEnergy: 30, days: 3, fans: 60, weakGain: 2 } as const;
/** `points` go under the performance, like the studio (stageBoost). */
export const SONG: Record<SongBudget, { cost: number; days: number; points: number }> = {
  quick: { cost: 15 * M, days: 10, points: 0 }, full: { cost: 25 * M, days: 18, points: 3 }, gala: { cost: 45 * M, days: 28, points: 6 },
};
/** The chart compares them with groups that have already debuted: points taken from the performance. */
export const SONG_BAR = 22;
/** A full-power producer takes this much off the price. */
export const PRODUCER_DISCOUNT = 0.2;
export const SONG_PRIZE: Record<Rank, { fans: number; fame: number; royalty: number; chart: [number, number] }> = {
  D: { fans: 80, fame: 3, royalty: 0.5, chart: [82, 100] }, C: { fans: 180, fame: 6, royalty: 1, chart: [58, 81] }, B: { fans: 350, fame: 12, royalty: 2, chart: [34, 57] },
  A: { fans: 600, fame: 20, royalty: 3, chart: [15, 33] }, S: { fans: 950, fame: 30, royalty: 4.5, chart: [5, 14] }, SS: { fans: 1500, fame: 42, royalty: 6.5, chart: [1, 4] },
};
export const DEMOS = 3;
export const GROUP_NAME_MAX = 16;
export const FANDOM_NAME_MAX = 16;
/** Introduction videos and trainees needed for the final evaluation. */
export const VIDEO_GOAL = 7;

/* ------------------------------------------------------------------ */
/* Dice                                                                */
/* ------------------------------------------------------------------ */

export function roadDice(s: Pick<GameState, "seed" | "road">, salt: string) {
  let h = Math.imul((s.road?.dice ?? s.seed) ^ 0x2545f491, 0x85ebca6b);
  for (let i = 0; i < salt.length; i += 1) h = Math.imul(h ^ salt.charCodeAt(i), 0x01000193);
  return () => {
    let t = (h += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Hype                                                                */
/* ------------------------------------------------------------------ */

export const roadOpen = (s: GameState) => (s.phase ?? 0) >= 1 && s.day >= ROAD_DAY;
export const hypeOf = (s: GameState) => roadOf(s).hype;
/** 0 to 4. */
export const hypeStep = (s: GameState) => HYPE_STEPS.reduce<number>((step, from, i) => (hypeOf(s) >= from ? i : step), 0);

/** Adds hype, in place. It counts as news of the group unless `news` is false. Returns what was really added. */
export function addHype(s: GameState, n: number, news = true) {
  if (!n) return 0;
  const road = open(s), before = road.hype;
  road.hype = Math.max(0, Math.min(100, Math.round((before + n) * 10) / 10));
  road.peak = Math.max(road.peak, road.hype);
  const step = hypeStep(s);
  if (step > (road.climb?.step ?? 0)) road.climb = { step, day: s.day };
  if (n > 0 && news) road.newsDay = s.day;
  return Math.round((road.hype - before) * 10) / 10;
}

/** The step they have just climbed to (1 to 4), for the next days. */
export const freshClimb = (s: GameState) => { const { climb } = roadOf(s); return climb && s.day - climb.day <= CLIMB_DAYS ? climb.step : 0; };
const CLIMB_DAYS = 4;

/** A big job was done (in place): people saw her there. It is her work, not news of the group (P6). Nothing before the road opens. */
export const jobHype = (s: GameState, rank: Rank) => (roadOpen(s) ? addHype(s, HYPE.job[rank], false) : 0);
/** A street stage (in place): the group was seen singing, so it is news until the debut (after it, everybody knows them). Nothing before the road opens. */
export const streetHype = (s: GameState, rank: Rank) => (roadOpen(s) ? addHype(s, HYPE.street[rank], !isDebuted(s)) : 0);

/** Factor on every fan gained (fanGain in facilities.ts). */
export const hypeFans = (s: GameState) => 1 + (hypeOf(s) / 100) * HYPE.fans;

/* ------------------------------------------------------------------ */
/* Introduction videos                                                 */
/* ------------------------------------------------------------------ */

export const videoOf = (s: GameState, traineeId: string) => roadOf(s).videos.find((v) => v.who.id === traineeId) ?? null;
/** The one in the editing room (one at a time). */
export const videoInEdit = (s: GameState) => roadOf(s).videos.find((v) => !v.out) ?? null;
/** Videos online of the people who are here: the goal of the Fase. */
export const videosOut = (s: GameState) => roadOf(s).videos.filter((v) => v.out && s.trainees.some((t) => t.id === v.who.id)).length;

export function videoFit(t: Pick<Trainee, "attrs">, format: Attr): VideoFit {
  const best = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a)), worst = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
  return format === best ? "match" : format === worst ? "weak" : "other";
}

export type VideoBlock = "phase" | "done" | "editing" | "away" | "tired" | "money" | null;
export function videoBlocked(s: GameState, t: Trainee): VideoBlock {
  if (!roadOpen(s)) return "phase";
  const mine = videoOf(s, t.id);
  if (mine) return mine.out ? "done" : "editing";
  if (videoInEdit(s)) return "editing";
  if (t.activity.kind === "job") return "away";
  if (t.energy < VIDEO.minEnergy) return "tired";
  return s.money < VIDEO.cost ? "money" : null;
}

/** Seed of her three takes: the same ones if the page is reloaded in the middle of the filming. */
export const filmSeed = (s: GameState, traineeId: string) => Math.floor(roadDice(s, `film:${traineeId}`)() * 2 ** 31);

/** The filming ended. Nothing is charged before this. */
export function finishVideo(state: GameState, traineeId: string, format: Attr, takes: Take[], cover: number): GameState {
  const her = state.trainees.find((t) => t.id === traineeId);
  if (!her || videoBlocked(state, her)) return state;
  const next = clone(state), t = next.trainees.find((x) => x.id === traineeId)!, fit = videoFit(t, format);
  next.money -= VIDEO.cost;
  t.energy = Math.max(0, t.energy - VIDEO.energy);
  if (fit === "weak") t.attrs[format] = Math.min(100, Math.round((t.attrs[format] + VIDEO.weakGain) * 10) / 10);
  open(next).videos.push({
    who: { id: t.id, name: t.name, face: faceOf(t.look) }, format, fit, takes: takes.slice(0, TAKES), cover: Math.max(0, Math.min(TAKES - 1, Math.floor(cover) || 0)), quality: takesQuality(takes.slice(0, TAKES)), filmedDay: next.day, outDay: next.day + VIDEO.days,
  });
  next.log.unshift({ day: next.day, key: "logVideoFilmed", vars: { name: t.name } });
  return next;
}

/** The premiere window was seen. */
export function seePremiere(state: GameState, traineeId: string): GameState {
  const road = roadOf(state);
  if (!road.premieres.includes(traineeId)) return state;
  return { ...state, road: { ...road, premieres: road.premieres.filter((id) => id !== traineeId) } };
}

/* ------------------------------------------------------------------ */
/* Names                                                               */
/* ------------------------------------------------------------------ */

/** One line, no extra spaces, and never half an emoji at the end. */
export const tidyName = (text: string, max: number) => text.replace(/[\s\p{Cc}]+/gu, " ").trim().slice(0, max).replace(/[\ud800-\udbff]$/, "").trim();
/** The name is on the cover: after the release it stays. */
export const groupNameFixed = (s: GameState) => Boolean(roadOf(s).groupName && roadOf(s).song?.out);
export function nameGroup(state: GameState, name: string): GameState {
  const clean = tidyName(name, GROUP_NAME_MAX);
  if (!clean || !roadOpen(state) || groupNameFixed(state)) return state;
  const next = clone(state);
  open(next).groupName = clean;
  return next;
}

/** Enough people are waiting for them to have a name of their own. */
export const fandomReady = (s: GameState) => roadOpen(s) && !roadOf(s).fandom && hypeStep(s) >= FANDOM_STEP;
export function nameFandom(state: GameState, name: string, color: FanColor): GameState {
  const clean = tidyName(name, FANDOM_NAME_MAX);
  if (!clean || !fandomReady(state)) return state;
  const next = clone(state);
  open(next).fandom = { name: clean, color, day: next.day };
  next.log.unshift({ day: next.day, key: "logFandom", vars: { fandom: clean } });
  remember(next, "fandom", next.trainees, { color });
  noteGroupChat(next, "fandomBorn");
  return next;
}
/** Lightsticks of our own audience (undefined: the colours of the song). */
export const fanTones = (s: GameState): [string, string, string] | undefined => { const f = roadOf(s).fandom; return f ? FAN_TONES[f.color] : undefined; };

/* ------------------------------------------------------------------ */
/* The pre-debut song                                                  */
/* ------------------------------------------------------------------ */

export type SongStep = "studio" | "free" | "recording" | "ready" | "out";
/** studio: the room is not ready; free: it can be made now. */
export function songStep(s: GameState): SongStep {
  const { song } = roadOf(s);
  if (song) return song.out ? "out" : s.day >= song.readyDay ? "ready" : "recording";
  return hasRoom(s, "studio") ? "free" : "studio";
}
/** The three demos of this genre and theme: seeds for buildSong. Always the same ones in a save. */
export function demoSeeds(s: GameState, genre: SongStyle, theme: SongTheme): number[] {
  const roll = roadDice(s, `demo:${genre}:${theme}`), out: number[] = [];
  while (out.length < DEMOS) { const n = 2 + Math.floor(roll() * 9000); if (!out.includes(n)) out.push(n); }
  return out;
}
/** With the producer's discount and, after NOCTYRA took the studio (P5), the one of the next recording. */
export const songCost = (s: GameState, budget: SongBudget) =>
  Math.round((SONG[budget].cost * (1 - Math.min(1, staffPower(s, "producer") / 3) * PRODUCER_DISCOUNT) * (1 - (s.plot?.nextSong?.discount ?? 0))) / (M / 10)) * (M / 10);
/** Days of the recording, with what the story added or took (P5). */
export const songDays = (s: GameState, budget: SongBudget) => Math.max(1, SONG[budget].days + (s.plot?.nextSong?.days ?? 0));

export function startSong(state: GameState, plan: SongPlan): GameState {
  const cost = songCost(state, plan.budget), ids = new Set(plan.voices);
  const voices = plan.voices.map((id) => state.trainees.find((t) => t.id === id));
  if (songStep(state) !== "free" || !roadOpen(state) || state.money < cost || ids.size !== 3 || voices.some((t) => !t)) return state;
  const next = clone(state), reserves = reserveIds(next);
  // Whoever is going to debut is on the cover before the reserves.
  const others = next.trainees.filter((t) => !ids.has(t.id)), rest = [...others.filter((t) => !reserves.includes(t.id)), ...others.filter((t) => reserves.includes(t.id))];
  next.money -= cost;
  const cast = [...plan.voices.map((id) => next.trainees.find((t) => t.id === id)!), ...rest].slice(0, 7);
  open(next).song = { ...plan, cast: cast.map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) })), startDay: next.day, readyDay: next.day + songDays(state, plan.budget) };
  if (next.plot?.nextSong) next.plot.nextSong = undefined;
  next.log.unshift({ day: next.day, key: "logSongStart", vars: { cost } });
  remember(next, "recording", cast.slice(0, 3));
  return next;
}

const away = (t: Trainee) => t.activity.kind === "job";
/**
 * Who sings it today, in the order verse, chorus, killing part. The part of somebody who left goes to the
 * strongest of the others (whoever is at home first). The last one of the list has the killing part.
 */
export function songMembers(s: GameState): Trainee[] {
  const { song } = roadOf(s);
  if (!song) return [];
  const others = s.trainees.filter((t) => !song.voices.includes(t.id)).sort((a, b) => Number(away(a)) - Number(away(b)) || stageScore(b, song.genre) - stageScore(a, song.genre));
  return song.voices.flatMap((id) => s.trainees.find((t) => t.id === id) ?? others.shift() ?? []);
}
/** The first stage waits for the ones who are out on a job. */
export const songAway = (s: GameState) => songMembers(s).filter(away);

/** The first stage of the song: from now on it is out. */
export function releaseSong(state: GameState, performance?: StagePerformance): GameState {
  if (songStep(state) !== "ready" || !roadOf(state).groupName) return state;
  const next = clone(state), song = open(next).song!, members = songMembers(next);
  if (!members.length || members.some(away)) return state;
  const boost = stageBoost(next, song.genre);
  const { score, training, grade } = stageResult(members, song.genre, performance?.accuracy, { ...boost, points: boost.points + SONG[song.budget].points - SONG_BAR, extra: song.bonus });
  const prize = SONG_PRIZE[grade], [top, bottom] = prize.chart;
  const fans = fanGain(next, prize.fans);
  next.fans += fans;
  next.fame = Math.min(1000, next.fame + prize.fame);
  const hype = addHype(next, HYPE.song[grade]);
  for (const t of members) { t.energy = Math.max(0, t.energy - 25); t.mood = Math.min(100, t.mood + (RANKS.indexOf(grade) >= 2 ? 15 : 6)); }
  song.out = {
    day: next.day, score, training, grade, ...(performance ? { performance } : {}), hype, fans, fame: prize.fame,
    chart: top + Math.floor(roadDice(next, "chart")() * (bottom - top + 1)), royalty: Math.round(prize.royalty * M),
  };
  next.step = "song-result";
  next.log.unshift({ day: next.day, key: "logSongOut", vars: { grade, chart: song.out.chart } });
  remember(next, "songOut", members, { grade, song: song.genre });
  noteGroupChat(next, "songOut", members.map((t) => t.id));
  notePhone(next, { trigger: "songOut", traineeId: members[members.length - 1].id });
  return next;
}

/** The group's own song, to sing again on the street or in an evaluation. */
export const ownSong = (s: GameState) => { const { song } = roadOf(s); return song?.out ? { style: song.genre, seed: song.seed, theme: song.theme, killing: song.killing } : null; };
/** Seed of the song played on a stage today: ours when the player chose it. */
export const seedFor = (s: GameState, own: boolean) => (own ? ownSong(s)?.seed : undefined) ?? stageSeed(s);

/* ------------------------------------------------------------------ */
/* The day                                                             */
/* ------------------------------------------------------------------ */

/** What this package does when a new day starts (in place). Returns the news. */
export function roadDay(s: GameState): DayEvent[] {
  if (!s.road && !roadOpen(s)) return [];
  const road = open(s), events: DayEvent[] = [];
  for (const v of road.videos) {
    if (v.out || s.day < v.outDay) continue;
    const social = staffPower(s, "social");
    const hype = addHype(s, Math.round(HYPE.video[v.fit] * (0.7 + 0.6 * v.quality) * (1 + social) * 10) / 10);
    const fans = fanGain(s, VIDEO.fans * (0.7 + 0.6 * v.quality) * (v.fit === "match" ? 1.2 : 1));
    s.fans += fans;
    v.out = { fans, hype, views: Math.round((s.fans * (3 + roadDice(s, `views:${v.who.id}`)() * 3) * (0.6 + v.quality) + 400) / 10) * 10 };
    road.premieres = [...road.premieres, v.who.id];
    events.push({ key: "eventVideoOut", vars: { name: v.who.name, fans } });
    s.log.unshift({ day: s.day, key: "logVideoOut", vars: { name: v.who.name, fans } });
    // She may have left while it was in the editing room: the video still goes online, and the photo is hers.
    remember(s, "firstVideo", [v.who], { format: v.format });
    if (videosOut(s) >= VIDEO_GOAL) remember(s, "allVideos", s.trainees.filter((t) => videoOf(s, t.id)?.out));
    const her = s.trainees.find((t) => t.id === v.who.id);
    if (!her) continue;
    notePhone(s, { trigger: "videoOut", traineeId: her.id });
    noteGroupChat(s, "videoOut", [her.id]);
  }
  if (road.song && !road.song.out && road.song.readyDay === s.day) {
    events.push({ key: "eventSongReady" });
    noteGroupChat(s, "songReady");
  }
  if (road.song?.out && dateOf(s.day).getUTCDate() === 1) {
    const pay = road.song.out.royalty;
    s.money += pay;
    events.push({ key: "eventRoyalty", vars: { pay } });
    s.log.unshift({ day: s.day, key: "logRoyalty", vars: { pay } });
  }
  if (road.fandom && dateOf(s.day).getUTCDate() === 1) {
    const pay = Math.round((s.fans * FAN_SHOP) / 100_000) * 100_000;
    if (pay) {
      s.money += pay;
      events.push({ key: "eventFanShop", vars: { pay } });
      s.log.unshift({ day: s.day, key: "logFanShop", vars: { pay } });
    }
  }
  if (isCooling(s)) road.hype = Math.max(road.peak / 2, Math.round((road.hype - coolingOf(s).cold) * 100) / 100);
  return events;
}
