import { ATTRS, M, type GameState } from "../../engine";
import { faceOf } from "../../face";
import { FAN_COLORS, filmSeed, HYPE_STEPS, videoFit, type FanColor, type GroupSong, type IntroVideo, type RoadState, type SongBudget } from "../../road";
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

/** The morning after: the video of trainee `i` just went online. */
export function premiereGame(i: number): GameState {
  const g = roadGame({ videos: 6, step: i % 5, fandom: i % 2 ? FAN_COLORS[i % FAN_COLORS.length] : null });
  return { ...g, road: { ...g.road!, premieres: [g.trainees[i].id] } };
}

export { FAN_COLORS };
