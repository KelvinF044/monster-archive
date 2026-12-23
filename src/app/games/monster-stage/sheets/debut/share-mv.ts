import type { Locale } from "@/lib/i18n/config";

import { getMvCopy } from "../../content/mv-copy";
import { theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { mvOf } from "../../mv";
import type { Film } from "../../mv/contract";
import { buildFilm } from "../../mv/film";
import { posterFile, type PosterInput } from "../../mv/scene/poster";
import { givenName } from "../../stage/cast";
import { coverFaces } from "./data";

/** What the poster needs, from the save: the scene of the chorus gives the place, the voices say who stands in front. */
export function posterOf(game: GameState, locale: Locale, film: Film | null = buildFilm(game, locale)): PosterInput | null {
  const video = mvOf(game), copy = getMvCopy(locale), seven = theSeven(game);
  if (!film || !video) return null;
  const set = video.scenes[1].set, names = new Map(seven.map((t) => [faceOf(t.look), givenName(t)]));
  return { film, set, setName: [...new Set(video.scenes.map((s) => copy.sets[s.set].name))].join("  ·  "), people: coverFaces(game).map((face) => ({ face, name: names.get(face) ?? "" })), words: { ...copy.premiere.credits, director: copy.studio.director.name } };
}
/** The picture to share. The name of the file is the one of the song, never of who plays. */
export const mvPoster = async (game: GameState, locale: Locale, film: Film) => { const input = posterOf(game, locale, film); return input ? posterFile(input, `monster-stage-mv-${film.title.normalize("NFD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "mv"}.png`) : null; };
