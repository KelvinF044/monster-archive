import "server-only";

/**
 * Reader for kworb.net, an unofficial fan site that publishes Spotify stream
 * counts (Spotify's own API has no stream numbers). Read once a day, with
 * credit on the page. robots.txt allows all paths.
 */

export const BABYMONSTER_SPOTIFY_ARTIST_ID = "1SIocsqdEefUTE6XKGUiVS";
const BASE = "https://kworb.net/spotify";

export const KWORB_PAGES = {
  songs: `${BASE}/artist/${BABYMONSTER_SPOTIFY_ARTIST_ID}_songs.html`,
  albums: `${BASE}/artist/${BABYMONSTER_SPOTIFY_ARTIST_ID}_albums.html`,
  listeners: `${BASE}/listeners.html`,
};

export type KworbItem = { spotifyId: string; title: string; total: number; daily: number | null };
export type KworbArtistPage = { dataDate: string; total: number | null; daily: number | null; items: KworbItem[] };
export type KworbListeners = { listeners: number; dailyChange: number | null; rank: number | null; peakRank: number | null; peakListeners: number | null };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeHtml(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match)
    .trim();
}

export function parseNumber(text: string | undefined): number | null {
  if (!text) return null;
  const clean = text.replace(/<[^>]*>/g, "").replace(/[,\s]/g, "");
  if (!/^[+-]?\d+$/.test(clean)) return null;
  const value = Number(clean);
  return Number.isSafeInteger(value) ? value : null;
}

/** "Last updated: 2026/12/10" -> "2026-12-10". */
export function parseDataDate(html: string): string | null {
  const match = html.match(/Last updated:\s*(\d{4})\/(\d{2})\/(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

/** Songs page (kind "track") or albums page (kind "album"). */
export function parseArtistPage(html: string, kind: "track" | "album"): KworbArtistPage {
  const dataDate = parseDataDate(html);
  if (!dataDate) throw new Error("kworb page has no 'Last updated' date (layout changed?)");

  const items: KworbItem[] = [];
  const row = new RegExp(
    `<tr><td class="text"><div><a href="https://open\\.spotify\\.com/${kind}/([A-Za-z0-9]{10,40})"[^>]*>(.*?)</a></div></td><td>([\\d,]+)</td><td>([\\d,]*)</td></tr>`,
    "g",
  );
  for (const match of html.matchAll(row)) {
    const total = parseNumber(match[3]);
    if (total === null) continue;
    items.push({ spotifyId: match[1], title: decodeHtml(match[2]).slice(0, 300), total, daily: parseNumber(match[4]) });
  }
  if (!items.length) throw new Error(`kworb ${kind} table is empty (layout changed?)`);

  // Summary table on the songs page: "Streams" and "Daily" rows, first number = Total.
  const summary = (label: string) => parseNumber(html.match(new RegExp(`<td class="text">${label}</td><td>([\\d,]+)</td>`))?.[1]);
  return { dataDate, total: summary("Streams"), daily: summary("Daily"), items };
}

/** Row of the artist in kworb's "Top Artists by Monthly Listeners" list. */
export function parseListeners(html: string, artistId = BABYMONSTER_SPOTIFY_ARTIST_ID): KworbListeners | null {
  const row = html.match(new RegExp(`<tr><td>(\\d+)</td><td class="text"><div><a href="artist/${artistId}[^"]*">[^<]*</a></div></td>((?:<td[^>]*>[^<]*</td>)+)</tr>`));
  if (!row) return null;
  const cells = [...row[2].matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((cell) => cell[1]);
  const listeners = parseNumber(cells[0]);
  if (listeners === null) return null;
  return {
    listeners,
    dailyChange: parseNumber(cells[1]),
    rank: parseNumber(row[1]),
    peakRank: parseNumber(cells[2]),
    peakListeners: parseNumber(cells[3]),
  };
}

export async function fetchKworb(url: string) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": "MonsterArchiveBot/1.0 (+https://www.themonsterarchive.com)" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`kworb HTTP ${response.status}`);
  return response.text();
}
