/**
 * Recordings kworb.net leaves out, with the plays a person read on another chart site. They complete the totals
 * of the Charts, of the discography and of the Home. They only change when someone reads them again: update
 * `total` and `readOn` together. When kworb starts to list the recording, remove it from here.
 */
export type HandCount = { id: string; songSlug: string; title: string; total: number; readOn: string; source: string };

export const HAND_COUNTS: HandCount[] = [
  // The debut single with six members. Its other versions (seven members, remix, JP, live) are on kworb.
  { id: "batter-up-original", songSlug: "batter-up", title: "BATTER UP", total: 282_862_201, readOn: "2026-12-27", source: "ChartMasters" },
];

export const handCount = (id: string | undefined) => HAND_COUNTS.find((count) => count.id === id);

/** The counts still missing from a list of kworb titles, so nothing is added twice. */
export const missingCounts = (titles: string[]) => {
  const listed = new Set(titles.map((title) => title.trim().toLowerCase()));
  return HAND_COUNTS.filter((count) => !listed.has(count.title.toLowerCase()));
};
