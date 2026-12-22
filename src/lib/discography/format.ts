import type { Release, Track } from "./content.ts";

/** Small helpers without the content itself, so the browser does not download the whole discography. */

/** "춤 (CHOOM)" and "CHOOM" give the same key. */
export const titleKey = (title: string) => title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "");

export type ReleaseGroup = "albums" | "singles" | "japan";
export const releaseGroup = (release: Pick<Release, "kind" | "market">): ReleaseGroup =>
  release.market === "jp" ? "japan" : release.kind === "single" ? "singles" : "albums";

export const isUpcoming = (release: Pick<Release, "date">, today: string) => release.date > today;

const seconds = (length: string) => { const [minutes, rest] = length.split(":").map(Number); return minutes * 60 + rest; };

/** Total length ("27:49"), only when every track has one. */
export function releaseLength(tracks: Track[]): string | null {
  if (tracks.length < 2 || tracks.some((track) => !track.length)) return null;
  const total = tracks.reduce((sum, track) => sum + seconds(track.length!), 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** "ASA, YG" becomes the list of names. */
export const names = (credit: string) => credit.split(",").map((name) => name.trim()).filter(Boolean);
