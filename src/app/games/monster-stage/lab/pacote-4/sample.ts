import { ATTRS, M, type GameState } from "../../engine";
import { faceOf } from "../../face";
import { FAN_COLORS, filmSeed, HYPE_STEPS, videoFit, type FanColor, type GroupSong, type IntroVideo, type RoadState, type SongBudget } from "../../road";
import { MEMORY_IDS, type Memory, type MemoryId } from "../../memories";
import type { KillingStyle, SongTheme } from "../../content/road-copy";
import { autoTakes, planTakes, takesQuality, type Take } from "../../road/filming";
import type { SongStyle } from "../../stage/contract";
import { sampleP3 } from "../pacote-3/sample";

/** Sample games on the road to the debut (never saved, never random). */
const who = (g: GameState, i: number) => ({ id: g.trainees[i].id, name: g.trainees[i].name, face: faceOf(g.trainees[i].look) });
const EXTRA: Take[] = [{ mark: "perfect", expression: "excited" }, { mark: "good", expression: "happy" }, { mark: "miss", expression: "sad" }];

export function videoFor(g: GameState, i: number, out: boolean, format = ATTRS[i % 6]): IntroVideo {
  const t = g.trainees[i], takes = i % 3 ? autoTakes(planTakes(filmSeed(g, t.id))) : EXTRA, day = g.day - 40 + i * 4;
  return { who: who(g, i), format, fit: videoFit(t, format), takes, cover: i % 3 === 2 ? 1 : 0, quality: takesQuality(takes), filmedDay: day, outDay: out ? day + 3 : g.day + 2, ...(out ? { out: { views: 38420 + i * 9130, fans: 74 + i * 9, hype: 5 + (i % 3) } } : {}) };
}

export type SongAt = "recording" | "ready" | "out" | null;
export function songFor(g: GameState, at: SongAt, genre: SongStyle = "dance", theme: SongTheme = "night", budget: SongBudget = "full", killing: KillingStyle = "move"): GroupSong | undefined {
  if (!at) return undefined;
  const cast = [2, 5, 4, 0, 1, 3, 6].map((i) => who(g, i));
  return {
    genre, theme, killing, seed: 41, budget, voices: [cast[0].id, cast[1].id, cast[2].id], cast, startDay: g.day - 11, readyDay: at === "recording" ? g.day + 7 : g.day - 1,
    ...(at === "out" ? { out: { day: g.day, score: 74, training: 58, grade: "S" as const, performance: { mode: "play" as const, level: "normal" as const, accuracy: 0.93, maxCombo: 61, perfect: 78, good: 14, miss: 3 }, hype: 24, fans: 1090, fame: 30, chart: 7, royalty: 4.5 * M } } : {}),
  };
}

/** `step` 0 to 4 of the hype; `videos` online; one more in the editing room when `editing`. */
export function roadGame({ step = 2, videos = 3, editing = false, song = null, name = "LUNARIS", fandom = null, studio = true, genre, theme, poor = false }: {
  step?: number; videos?: number; editing?: boolean; song?: SongAt; name?: string | null; fandom?: FanColor | null; studio?: boolean; genre?: SongStyle; theme?: SongTheme; poor?: boolean;
} = {}): GameState {
  const g = sampleP3("cheio"), hype = step === 4 ? 94 : HYPE_STEPS[step] + 8;
  const road: RoadState = {
    hype, peak: hype, newsDay: g.day - 3, premieres: [], videos: Array.from({ length: videos }, (_, i) => videoFor(g, i, true)),
    ...(name ? { groupName: name } : {}), ...(fandom ? { fandom: { name: "Marés", color: fandom, day: g.day - 9 } } : {}), song: songFor(g, song, genre, theme),
  };
  if (editing) road.videos.push(videoFor(g, videos, false));
  const last = { month: "2023-04", day: g.day - 30, average: 61, grade: "A" as const, fame: 6, fans: 120, entries: [] };
  return {
    ...g, road, money: poor ? M : g.money, memories: g.memories?.map((m) => ({ ...m, seen: true })), evals: [last, last, last],
    phone: g.phone ? { ...g.phone, chats: Object.fromEntries(Object.entries(g.phone.chats).map(([k, c]) => [k, { ...c, readTo: 999 }])) } : g.phone,
    ...(studio ? {} : { building: { done: (g.building?.done ?? []).filter((w) => w !== "studio"), now: null } }),
  };
}

/** The night of the monthly evaluation; `stage` = three of them sang first. */
export function evalGame(stage: boolean, grade: "S" | "B" = "S"): GameState {
  const g = roadGame({ song: "out", fandom: "gold" }), types = ["vocal", "dance", "rap", "free"] as const, list = [...g.trainees].slice(0, 7);
  const entries = list.map((t, i) => ({ traineeId: t.id, type: types[i % 4], score: 88 - i * 7, grade: (["SS", "S", "A", "A", "B", "C", "D"] as const)[i], place: i + 1, prevPlace: i === 3 ? undefined : ((i * 3) % 7) + 1, line: i }));
  return {
    ...g, step: "eval-result",
    evals: [{
      month: "2023-05", day: g.day, entries, average: 67, grade, fame: 11, fans: 120, traineeOfMonthId: list[0].id,
      ...(stage ? { stage: { trio: [list[2].id, list[5].id, list[4].id] as [string, string, string], song: "dance" as const, own: true, performance: { mode: "play" as const, level: "normal" as const, accuracy: 0.91, maxCombo: 54, perfect: 70, good: 18, miss: 4 }, score: 81, grade: "S" as const, hype: 3 } } : {}),
    }],
  };
}

/** The morning after: the video of trainee `i` just went online. */
export function premiereGame(i: number): GameState {
  const g = roadGame({ videos: 6, step: i % 5, fandom: i % 2 ? FAN_COLORS[i % FAN_COLORS.length] : null });
  return { ...g, road: { ...g.road!, premieres: [g.trainees[i].id] } };
}

/** The five photos of the road, with everybody or with only `few` of them. */
export function albumGame(few = 7): GameState {
  const g = roadGame({ step: 4, videos: 7, song: "out", fandom: "mint" });
  const cast = (from: number, n: number) => g.trainees.slice(from, from + n).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  const add = (id: MemoryId, day: number, people: Memory["cast"], vars?: Memory["vars"]): Memory => ({ id, day: g.day - day, cast: people, seen: false, ...(vars ? { vars } : {}) });
  return { ...g, memories: [...(g.memories ?? []).filter((v) => MEMORY_IDS.indexOf(v.id) < 26), add("firstVideo", 60, cast(few === 7 ? 4 : 1, 1), { format: "vocal" }), add("allVideos", 24, cast(0, few)), add("recording", 18, cast(2, Math.min(3, few))), add("songOut", 9, cast(0, few), { grade: "S", song: few === 7 ? "dance" : "ballad" }), add("fandom", 2, cast(0, few), few === 7 ? undefined : { color: "mint" })] };
}

export { FAN_COLORS };
