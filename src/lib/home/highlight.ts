/** A big mark of the group celebrated on the Home for a few days. To celebrate the next one, replace the contents. */
export type HomeHighlight = {
  /** Also the name of the choice when a fan closes the card, so the next mark shows up again. */
  id: string;
  /** Inclusive days in Brasília (YYYY-MM-DD). */
  from: string;
  to: string;
  /** Last day of the full-screen opening. The card stays until `to`. */
  introTo: string;
  goal: number;
  /** Day the numbers below were read. */
  readOn: string;
  /** Songs over 100 million, most played first, with the plays of the original recording. */
  songs: { slug: string; title: string; videoId: string; plays: number }[];
};

/** The mark whose card this fan closed, and the one whose opening they already saw. */
export const HIGHLIGHT_COOKIE = "ma-highlight";
export const HIGHLIGHT_INTRO_COOKIE = "ma-highlight-intro";

const SPOTIFY_3B: HomeHighlight = {
  id: "spotify-3b",
  from: "2026-12-27",
  to: "2027-01-10",
  // Until the day before the New Year theme starts.
  introTo: "2026-12-29",
  goal: 3_000_000_000,
  readOn: "2026-12-27",
  songs: [
    { slug: "sheesh", title: "SHEESH", videoId: "2wA_b6YHjqQ", plays: 446_795_988 },
    { slug: "drip", title: "DRIP", videoId: "Zp-Jhuhq0bQ", plays: 339_258_205 },
    { slug: "batter-up", title: "BATTER UP", videoId: "olDWm2veCrM", plays: 282_862_201 },
    { slug: "forever", title: "FOREVER", videoId: "eJCHKjt0MPw", plays: 247_964_935 },
    { slug: "like-that", title: "LIKE THAT", videoId: "M8r3x4Re8-I", plays: 234_999_927 },
    { slug: "we-go-up", title: "WE GO UP", videoId: "wlHwjkYpSr0", plays: 133_498_390 },
    { slug: "psycho", title: "PSYCHO", videoId: "yd_uG3TtREs", plays: 123_123_412 },
    { slug: "choom", title: "CHOOM", videoId: "x3eqqoZPV_E", plays: 111_989_826 },
    { slug: "billionaire", title: "BILLIONAIRE", videoId: "Gz_yRl6703c", plays: 103_263_617 },
  ],
};

const brasilia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

/** What the Home celebrates today: the card and, in the first days, the full-screen opening. */
export function currentHighlight(now: Date): { highlight: HomeHighlight; intro: boolean } | null {
  const day = brasilia.format(now);
  return day >= SPOTIFY_3B.from && day <= SPOTIFY_3B.to ? { highlight: SPOTIFY_3B, intro: day <= SPOTIFY_3B.introTo } : null;
}
