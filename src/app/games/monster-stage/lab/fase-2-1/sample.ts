import { chooseConcept, CONCEPTS, SINGLE, singleDemos, startSingle, suggestVoices, type Concept, type DebutWork, type SingleBudget, type Voices } from "../../debut";
import { clone, M, type GameState } from "../../engine";
import type { SongStyle } from "../../stage/contract";
import { doneGame } from "../pacote-5/sample";

/** Sample games of the preparation of the debut (never saved, never random). */
export type RoomAt = "empty" | "concept" | "recording" | "ready";
export type RoomOptions = { at?: RoomAt; concept?: Concept; style?: SongStyle; budget?: SingleBudget; voices?: (v: Voices) => Voices; /** Long names of people, group and agency. */ long?: boolean; poor?: boolean; moved?: boolean; faces?: number[] };

export function debutRoomGame({ at = "empty", concept = "dreamy", style = "dance", budget = "full", voices = (v) => v, long = false, poor = false, moved = false, faces }: RoomOptions = {}): GameState {
  let g: GameState = { ...clone(doneGame(long)), step: "hub", money: 90 * M };
  // The scenes and the news of the agency are not what this lab shows.
  g.day += 6;
  if (g.plot) g.plot.news = g.plot.news.map((n) => ({ ...n, seen: true }));
  g.memories = g.memories?.map((m) => ({ ...m, seen: true }));
  if (faces) g.plot!.debut!.cast.forEach((p, i) => { const t = g.trainees.find((x) => x.id === p.id); if (t && faces[i] !== undefined) { t.look = { ...t.look, face: faces[i] }; p.face = faces[i]; } });
  if (at !== "empty") g = chooseConcept(g, concept);
  if (at === "recording" || at === "ready") {
    g = startSingle(g, { style, voices: voices(suggestVoices(g)), budget });
    g.day += at === "ready" ? SINGLE[budget].days : Math.round(SINGLE[budget].days * 0.4);
  }
  if (moved) (g.debutRoom ??= { rehearsals: [] } as DebutWork).moved = 1;
  return poor ? { ...g, money: 9 * M } : g;
}
export const seedOf = (g: GameState, concept: Concept, style: SongStyle) => singleDemos(g, concept).find((d) => d.style === style)!.seed;
export { CONCEPTS };
