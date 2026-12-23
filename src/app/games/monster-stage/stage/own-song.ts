import type { Locale } from "@/lib/i18n/config";

import { songSheet, type SongTheme } from "../content/road-copy.ts";
import type { GameState } from "../engine.ts";
import { ownSong, roadOf } from "../road.ts";
import type { OwnSong, SongStyle } from "./contract.ts";

/** The group's song ready for a screen: what plays, what is written on it and who is on the cover. */
export type OwnSongView = OwnSong & { style: SongStyle; seed: number; theme: SongTheme; group: string; faces: number[]; /** Who has the killing part. */ star: string };

/** Null until it is out. `recorded`: also before the first stage (step "song-stage"). */
export function ownSongView(game: GameState, locale: Locale, recorded = false): OwnSongView | null {
  const { song, groupName } = roadOf(game);
  if (!song || !(recorded || ownSong(game))) return null;
  return { ...songSheet(locale, song.genre, song.theme, song.killing), style: song.genre, seed: song.seed, theme: song.theme, group: groupName ?? "", faces: song.cast.map((p) => p.face), star: song.voices[2] };
}
