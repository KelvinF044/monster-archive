import { members } from "../../data/members.ts";
import { ERA_ACCENTS, eraAccent, memberAccent } from "../design/colors.ts";
import { SONGS } from "../discography/content.ts";
import { appearances } from "../discography/model.ts";

export type RankingKind = "members" | "songs";
export const RANKING_KINDS: readonly RankingKind[] = ["members", "songs"];
export const isRankingKind = (value: string): value is RankingKind => (RANKING_KINDS as readonly string[]).includes(value);

/** Places in the ranking of songs, and how many songs may enter the duels. */
export const SONG_PLACES = 5;
export const SONG_LIMIT = 12;

/** `videoId`: official video whose frame illustrates the song. Members use the photos of the archive. */
export type RankingItem = {
  slug: string; name: string; accent: string; videoId: string | null;
  /** Where the face is in the photo, from left (0) to right (1), for the narrow cuts. */
  focus: number;
  /** Center of the face, from left (0) to right (1). When it is known, it wins over `focus` in the drawn images. */
  face?: number;
  /** How much of the photo is used, from the top (1 is all of it): leaves out words printed at the bottom. */
  used?: number;
};

/** For the photos in use in December 2026: a face far from the middle. Check it when the photo changes. */
const PHOTO_FOCUS: Record<string, number> = { chiquita: 0.26 };

/** Songs whose release has another name or another main video. A new title track gets its picture from the release by itself. */
const SONG_VIDEOS: Record<string, string> = {
  sheesh: "2wA_b6YHjqQ", "like-that": "M8r3x4Re8-I", dream: "ynOtYmpZxak", "clik-clak": "o0oW3lPoOXM", "really-like-you": "XShaIZs7J7M",
  billionaire: "Gz_yRl6703c", "love-in-my-heart": "1kXLsrun51s", psycho: "yd_uG3TtREs", "supa-dupa-luv": "SbdOIdg2McI",
  moon: "xXZwZ0DolJc", "i-like-it": "9cS2wv6AfHk",
};

export function rankingItems(kind: RankingKind): RankingItem[] {
  if (kind === "members") return members.map(({ slug, name }) => ({ slug, name, accent: memberAccent(slug), videoId: null, focus: PHOTO_FOCUS[slug] ?? 0.5 }));
  // An intro of 44 seconds is not a song to compare with the others.
  return SONGS.filter((song) => song.slug !== "monsters-intro").map((song) => {
    const studio = appearances(song.slug).map(({ release }) => release).filter((release) => release.kind !== "live");
    const own = studio.find((release) => release.slug === song.slug && release.videoId);
    return {
      slug: song.slug, name: song.title,
      accent: eraAccent(song.slug in ERA_ACCENTS ? song.slug : studio[0]?.accent),
      videoId: SONG_VIDEOS[song.slug] ?? own?.videoId ?? null,
      focus: 0.5,
    };
  });
}
