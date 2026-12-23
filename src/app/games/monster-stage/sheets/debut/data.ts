import type { Locale } from "@/lib/i18n/config";

import { singleSheet, type SingleSheet } from "../../content/debut-songs";
import { debutWork, theSeven, type Concept, type Single } from "../../debut";
import { dateOf, type GameState } from "../../engine";
import { faceOf } from "../../face";
import { roadOf } from "../../road";

/** Small readings of the game that the screens of the debut room share. */
export const groupOf = (game: GameState) => roadOf(game).groupName ?? game.agencyName;
export const dateText = (day: number, locale: Locale, year = false) => dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
/** The song that is being recorded or is ready, with its words. */
export function single(game: GameState, locale: Locale): { single: Single; concept: Concept; sheet: SingleSheet } | null {
  const { single: made, concept } = debutWork(game);
  return made && concept ? { single: made, concept, sheet: singleSheet(locale, concept, made.style) } : null;
}
/** Faces for the cover: whoever has the killing part in the middle, then the chorus and the opening beside, then the others. */
export function coverFaces(game: GameState) {
  const seven = theSeven(game), parts = debutWork(game).single?.voices.parts, order = parts ? [parts.killing, parts.chorus, parts.opening, parts.bridge, parts.rap, parts.verse, parts.pre] : [];
  const at = (id: string) => { const i = order.indexOf(id); return i < 0 ? 9 : i; };
  // Before the recording: the center, the leader and the visual in front.
  const list = parts ? [...seven].sort((a, b) => at(a.id) - at(b.id)) : [5, 0, 4, 1, 6, 3, 2].flatMap((i) => seven[i] ?? []);
  return list.map((t) => faceOf(t.look));
}
