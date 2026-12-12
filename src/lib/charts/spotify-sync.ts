import "server-only";

import {
  BABYMONSTER_SPOTIFY_ARTIST_ID,
  KWORB_PAGES,
  fetchKworb,
  parseArtistPage,
  parseListeners,
  type KworbArtistPage,
  type KworbItem,
} from "@/lib/charts/kworb";

type Db = {
  from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type SpotifySyncResult = {
  /** updated = new kworb day saved; waiting = kworb still shows a day we have; skipped = already updated today. */
  status: "updated" | "waiting" | "skipped" | "failed";
  dataDate: string | null;
  storedDate: string | null;
  newTracks: string[];
  newAlbums: string[];
  suggested: number;
  listeners: number | null;
  error: string | null;
};

/** Today in Brasília (the site's reference day for "once a day"). */
export function brasiliaDate(at = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

function startOfBrasiliaDay(at = new Date()) {
  // Brasília has no daylight saving time since 2019: UTC-3 all year.
  return new Date(`${brasiliaDate(at)}T00:00:00-03:00`).toISOString();
}

const normalize = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Album suggestion for tracks kworb lists for the first time: when the album
 * total grows by exactly the streams of one new track (or the new track has
 * the album's name), that album is suggested. A person confirms it in the admin.
 */
function suggestAlbums(
  newTracks: KworbItem[],
  albums: KworbItem[],
  trackAlbum: Map<string, string | null>,
  tracks: KworbItem[],
) {
  const suggestions = new Map<string, string>();
  const assignedSum = new Map<string, number>();
  for (const track of tracks) {
    const album = trackAlbum.get(track.spotifyId);
    if (album) assignedSum.set(album, (assignedSum.get(album) ?? 0) + track.total);
  }
  for (const album of albums) {
    const gap = album.total - (assignedSum.get(album.spotifyId) ?? 0);
    if (gap <= 0) continue;
    const exact = newTracks.filter((track) => !suggestions.has(track.spotifyId) && track.total === gap);
    if (exact.length === 1) suggestions.set(exact[0].spotifyId, album.spotifyId);
  }
  for (const track of newTracks) {
    if (suggestions.has(track.spotifyId)) continue;
    const sameName = albums.filter((album) => normalize(album.title).includes(normalize(track.title)) && normalize(track.title).length > 2);
    if (sameName.length === 1) suggestions.set(track.spotifyId, sameName[0].spotifyId);
  }
  return suggestions;
}

async function latestStoredDate(db: Db) {
  const { data, error } = await db.from("spotify_daily_streams").select("data_date, fetched_at")
    .eq("item_type", "artist").eq("spotify_id", BABYMONSTER_SPOTIFY_ARTIST_ID)
    .order("data_date", { ascending: false }).limit(1);
  if (error) throw new Error(error.message);
  const row = (data ?? [])[0] as { data_date: string; fetched_at: string } | undefined;
  return row ?? null;
}

async function saveListeners(db: Db, html: string | null) {
  if (!html) return null;
  const row = parseListeners(html);
  if (!row) return null;
  const { error } = await db.from("spotify_listener_snapshots").upsert({
    snapshot_date: brasiliaDate(),
    listeners: row.listeners,
    daily_change: row.dailyChange,
    rank: row.rank,
    peak_rank: row.peakRank,
    peak_listeners: row.peakListeners,
    fetched_at: new Date().toISOString(),
  }, { onConflict: "snapshot_date" });
  if (error) throw new Error(error.message);
  return row.listeners;
}

/**
 * Reads kworb and saves a new day of numbers. Called every 30 minutes from
 * 9h to 23h (Brasília) until kworb shows a new day; after that, nothing more
 * is fetched until the next day. If kworb is down, the page keeps the last numbers.
 */
export async function syncSpotifyCharts(db: Db, options: { force?: boolean } = {}): Promise<SpotifySyncResult> {
  const result: SpotifySyncResult = { status: "failed", dataDate: null, storedDate: null, newTracks: [], newAlbums: [], suggested: 0, listeners: null, error: null };

  try {
    const stored = await latestStoredDate(db);
    result.storedDate = stored?.data_date ?? null;
    if (!options.force && stored && stored.fetched_at >= startOfBrasiliaDay()) {
      result.status = "skipped";
      result.dataDate = stored.data_date;
      return result;
    }

    const [songsHtml, albumsHtml, listenersHtml] = await Promise.all([
      fetchKworb(KWORB_PAGES.songs),
      fetchKworb(KWORB_PAGES.albums),
      fetchKworb(KWORB_PAGES.listeners).catch(() => null),
    ]);
    const songs: KworbArtistPage = parseArtistPage(songsHtml, "track");
    const albums: KworbArtistPage = parseArtistPage(albumsHtml, "album");
    result.dataDate = songs.dataDate;
    result.listeners = await saveListeners(db, listenersHtml).catch(() => null);

    if (stored && songs.dataDate <= stored.data_date && !options.force) {
      result.status = "waiting";
      return result;
    }

    // Albums and tracks seen for the first time.
    const [{ data: albumRows, error: albumError }, { data: trackRows, error: trackError }] = await Promise.all([
      db.from("spotify_albums").select("spotify_id"),
      db.from("spotify_tracks").select("spotify_id, album_id"),
    ]);
    if (albumError || trackError) throw new Error((albumError ?? trackError).message);
    const knownAlbums = new Set(((albumRows ?? []) as { spotify_id: string }[]).map((row) => row.spotify_id));
    const trackAlbum = new Map(((trackRows ?? []) as { spotify_id: string; album_id: string | null }[]).map((row) => [row.spotify_id, row.album_id]));

    const freshAlbums = albums.items.filter((album) => !knownAlbums.has(album.spotifyId));
    if (freshAlbums.length) {
      const { error } = await db.from("spotify_albums").insert(freshAlbums.map((album) => ({ spotify_id: album.spotifyId, title: album.title, first_seen_on: songs.dataDate })));
      if (error) throw new Error(error.message);
      result.newAlbums = freshAlbums.map((album) => album.title);
    }

    const freshTracks = songs.items.filter((track) => !trackAlbum.has(track.spotifyId));
    if (freshTracks.length) {
      const suggestions = suggestAlbums(freshTracks, albums.items, trackAlbum, songs.items);
      const { error } = await db.from("spotify_tracks").insert(freshTracks.map((track) => {
        const album = suggestions.get(track.spotifyId) ?? null;
        return { spotify_id: track.spotifyId, title: track.title, album_id: album, album_status: album ? "suggested" : "none", first_seen_on: songs.dataDate };
      }));
      if (error) throw new Error(error.message);
      result.newTracks = freshTracks.map((track) => track.title);
      result.suggested = suggestions.size;
    }

    const fetchedAt = new Date().toISOString();
    const rows = [
      { item_type: "artist", spotify_id: BABYMONSTER_SPOTIFY_ARTIST_ID, data_date: songs.dataDate, total_streams: songs.total ?? songs.items.reduce((sum, item) => sum + item.total, 0), daily_streams: songs.daily, fetched_at: fetchedAt },
      ...songs.items.map((item) => ({ item_type: "track", spotify_id: item.spotifyId, data_date: songs.dataDate, total_streams: item.total, daily_streams: item.daily, fetched_at: fetchedAt })),
      ...albums.items.map((item) => ({ item_type: "album", spotify_id: item.spotifyId, data_date: albums.dataDate, total_streams: item.total, daily_streams: item.daily, fetched_at: fetchedAt })),
    ];
    const { error } = await db.from("spotify_daily_streams").upsert(rows, { onConflict: "item_type,spotify_id,data_date" });
    if (error) throw new Error(error.message);

    result.status = "updated";
    return result;
  } catch (error) {
    result.status = "failed";
    result.error = error instanceof Error ? error.message.slice(0, 300) : "Unknown error";
    return result;
  }
}
