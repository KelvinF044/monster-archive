import type { Concept, SingleBudget } from "../../debut";
import { theSeven } from "../../debut";
import type { GameState } from "../../engine";
import type { Locale } from "@/lib/i18n/config";
import { CONCEPT_SETS, MV, shootVideo, type Camera, type MvBudget, type MvScene } from "../../mv";
import { filmOf } from "../../mv/film";
import { PLACES, planTeaser, type Teaser } from "../../teasers";
import type { SongStyle } from "../../stage/contract";
import { clone, M } from "../../engine";
import { debutOf } from "../../final";
import { debutRoomGame } from "../fase-2-1/sample";

/** Sample games of the video and of the countdown (never saved, never random). */
export const STYLE_OF: Record<Concept, SongStyle> = { elegant: "ballad", rebel: "hiphop", colorful: "dance", retro: "dance", dreamy: "ballad" };
export const FACES_OF: Record<Concept, number[] | undefined> = { elegant: undefined, rebel: [16, 8, 24, 12, 1, 28, 18], colorful: [4, 9, 13, 21, 27, 31, 2], retro: [10, 0, 14, 23, 6, 17, 30], dreamy: [3, 20, 25, 11, 29, 5, 15] };

/** Four scenes that show different places, sizes and moves. */
export function sampleScenes(g: GameState, concept: Concept, shift = 0): MvScene[] {
  const ids = theSeven(g).map((t) => t.id), [a, b, c] = CONCEPT_SETS[concept], more = (["ballroom", "warehouse", "laundry", "rink", "clouds", "rooftop", "platform", "arcade"] as const).filter((s) => ![a, b, c].includes(s))[shift % 5], cam = (i: number) => (["push", "orbit", "track"] as Camera[])[(i + shift) % 3];
  return [
    { set: b, cast: [ids[0], ids[1]], camera: cam(2), take: { mark: "perfect", expression: "excited" } },
    { set: a, cast: ids, camera: cam(1), take: { mark: "perfect", expression: "excited" } },
    { set: c, cast: [ids[2], ids[3], ids[4]], camera: cam(0), take: { mark: "good", expression: "happy" } },
    { set: more, cast: ids, camera: cam(1), take: { mark: "good", expression: "excited" } },
  ];
}
export const sampleFilm = (concept: Concept, locale: Locale, o: { style?: SongStyle; budget?: MvBudget; shift?: number; long?: boolean } = {}) => {
  const g = debutRoomGame({ at: "ready", concept, style: o.style ?? STYLE_OF[concept], faces: FACES_OF[concept], long: o.long });
  return filmOf({ game: g, locale, scenes: sampleScenes(g, concept, o.shift), budget: o.budget ?? "full" });
};

export type MvAt = "single" | "free" | "poor" | "tired" | "editing" | "ready" | "watched";
export function mvGame(at: MvAt, concept: Concept, o: { long?: boolean; budget?: MvBudget; single?: SingleBudget } = {}): GameState {
  let g = debutRoomGame({ at: at === "single" ? "concept" : at === "ready" || at === "watched" ? "ready" : "recording", concept, style: STYLE_OF[concept], faces: FACES_OF[concept], long: o.long, budget: o.single });
  for (const t of theSeven(g)) { t.energy = 80; t.activity = { kind: "rest" }; }
  if (at === "tired") theSeven(g).slice(1, 4).forEach((t) => { t.energy = 8; });
  if (at === "poor") g.money = 4 * M;
  if (at === "editing" || at === "ready" || at === "watched") {
    const budget = o.budget ?? "full";
    g = shootVideo({ ...g, money: 200 * M }, { scenes: sampleScenes(g, concept), budget });
    g.money = 60 * M;
    const v = g.debutRoom?.video;
    if (v && at !== "editing") g.day = v.readyDay; else if (v) g.day += Math.round(MV[budget].days / 3);
    if (v && at === "watched") v.watched = true;
  }
  return g;
}

/** The countdown: how many places already went out, and what is planned. */
export function countdownGame(concept: Concept, posted: number, plan: (Teaser | null)[], o: { long?: boolean; early?: boolean; bare?: boolean } = {}): GameState {
  let g = o.bare ? debutRoomGame({ at: "concept", concept, faces: FACES_OF[concept], long: o.long }) : mvGame("watched", concept, o);
  if (!o.bare) g.debutRoom!.rehearsals = [{ day: g.day, score: 82, grade: "A" }];
  const date = debutOf(g)!.date;
  g = clone(g);
  if (!o.early) g.day = Math.max(g.day, date - PLACES[0] - 1);
  if (posted) g.day = date - PLACES[0] - 1;
  plan.forEach((t, i) => { if (t) g = planTeaser(g, i, t); });
  if (posted && g.debutRoom) {
    const now = g.debutRoom.countdown;
    g.day = date - PLACES[posted - 1];
    g.debutRoom.countdown = { plan: now?.plan ?? PLACES.map(() => null), posted: plan.slice(0, posted).flatMap((t, i) => (t ? [{ teaser: t, place: i, day: date - PLACES[i], hype: 3, fans: 40 + i * 25, rises: i !== 3 }] : [])) } as typeof g.debutRoom.countdown;
  }
  return g;
}
