import "server-only";

import { missingCounts, type HandCount } from "@/lib/charts/by-hand";
import { BABYMONSTER_SPOTIFY_ARTIST_ID } from "@/lib/charts/kworb";
import { eraAccent } from "@/lib/design/colors";

type Db = {
  from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type Period = "day" | "week" | "month" | "year";
export const PERIOD_DAYS: Record<Exclude<Period, "day">, number> = { week: 7, month: 30, year: 365 };

/** Streams gained in each period; null while there is not enough history yet. */
export type Gains = Record<Period, number | null>;

export type ChartTrack = {
  id: string;
  title: string;
  albumId: string | null;
  color: string;
  total: number;
  daily: number | null;
  /** Daily streams compared with the previous kworb day. */
  dailyChange: number | null;
  gains: Gains;
  /** Daily streams of the last 30 kworb days, oldest first. */
  history: number[];
};

export type ChartAlbum = Omit<ChartTrack, "albumId"> & { eraSlug: string | null; trackIds: string[] };

export type SpotifyCharts = {
  dataDate: string;
  firstDate: string;
  /** Days covered by the weekly gain: more than 7 when kworb skipped the exact day. */
  weekDays: number;
  artist: Omit<ChartTrack, "id" | "title" | "albumId" | "color"> & { tracks: number };
  listeners: { value: number; dailyChange: number | null; rank: number | null; peakListeners: number | null; date: string; gains: Gains } | null;
  albums: ChartAlbum[];
  tracks: ChartTrack[];
  /** Recordings kworb leaves out, already added to the total and to the tracks. */
  byHand: HandCount[];
};

type StreamRow = { item_type: string; spotify_id: string; data_date: string; total_streams: number; daily_streams: number | null };

export const shiftDate = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Latest stored date on or before the target. */
export function dateOnOrBefore(dates: string[], target: string) {
  return dates.find((date) => date <= target) ?? null;
}

export async function loadSpotifyCharts(db: Db): Promise<SpotifyCharts | null> {
  const { data: dateRows, error: dateError } = await db.from("spotify_daily_streams").select("data_date")
    .eq("item_type", "artist").eq("spotify_id", BABYMONSTER_SPOTIFY_ARTIST_ID)
    .order("data_date", { ascending: false }).limit(400);
  if (dateError) throw new Error(dateError.message);
  const dates = ((dateRows ?? []) as { data_date: string }[]).map((row) => row.data_date);
  if (!dates.length) return null;
  const latest = dates[0];

  const refs: Record<Exclude<Period, "day">, string | null> = {
    week: dateOnOrBefore(dates, shiftDate(latest, PERIOD_DAYS.week)),
    month: dateOnOrBefore(dates, shiftDate(latest, PERIOD_DAYS.month)),
    year: dateOnOrBefore(dates, shiftDate(latest, PERIOD_DAYS.year)),
  };
  const recent = dates.slice(0, 30);
  const wanted = [...new Set([...recent, ...Object.values(refs).filter((date): date is string => Boolean(date))])];

  const [streams, albums, tracks, eras, listeners] = await Promise.all([
    db.from("spotify_daily_streams").select("item_type, spotify_id, data_date, total_streams, daily_streams").in("data_date", wanted).range(0, 9999),
    db.from("spotify_albums").select("spotify_id, title, era_id, is_hidden, display_order"),
    db.from("spotify_tracks").select("spotify_id, title, album_id, album_status, is_hidden"),
    db.from("watch_eras").select("id, slug"),
    db.from("spotify_listener_snapshots").select("snapshot_date, listeners, daily_change, rank, peak_listeners").order("snapshot_date", { ascending: false }).limit(400),
  ]);
  for (const result of [streams, albums, tracks]) if (result.error) throw new Error(result.error.message);

  const byItem = new Map<string, Map<string, StreamRow>>();
  for (const row of (streams.data ?? []) as StreamRow[]) {
    const key = `${row.item_type}:${row.spotify_id}`;
    if (!byItem.has(key)) byItem.set(key, new Map());
    byItem.get(key)!.set(row.data_date, { ...row, total_streams: Number(row.total_streams), daily_streams: row.daily_streams === null ? null : Number(row.daily_streams) });
  }

  const numbers = (type: string, id: string) => {
    const rows = byItem.get(`${type}:${id}`);
    const now = rows?.get(latest);
    if (!rows || !now) return null;
    const previous = dates[1] ? rows.get(dates[1]) : undefined;
    const gain = (ref: string | null) => {
      const old = ref ? rows.get(ref) : undefined;
      return old ? now.total_streams - old.total_streams : null;
    };
    return {
      total: now.total_streams,
      daily: now.daily_streams,
      dailyChange: now.daily_streams !== null && previous?.daily_streams != null ? now.daily_streams - previous.daily_streams : null,
      gains: { day: now.daily_streams, week: gain(refs.week), month: gain(refs.month), year: gain(refs.year) },
      history: [...recent].reverse().map((date) => rows.get(date)?.daily_streams ?? 0),
    };
  };

  const eraSlug = new Map(((eras.data ?? []) as { id: string; slug: string }[]).map((era) => [era.id, era.slug]));
  const albumRows = ((albums.data ?? []) as { spotify_id: string; title: string; era_id: string | null; is_hidden: boolean; display_order: number | null }[])
    .filter((album) => !album.is_hidden);
  const albumColor = new Map(albumRows.map((album) => [album.spotify_id, eraAccent(album.era_id ? eraSlug.get(album.era_id) : album.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"))]));

  const chartTracks: ChartTrack[] = [];
  for (const track of (tracks.data ?? []) as { spotify_id: string; title: string; album_id: string | null; album_status: string; is_hidden: boolean }[]) {
    if (track.is_hidden) continue;
    const values = numbers("track", track.spotify_id);
    if (!values) continue;
    // Only albums a person confirmed are shown; the rest are listed as other tracks.
    const albumId = track.album_status === "confirmed" && track.album_id && albumColor.has(track.album_id) ? track.album_id : null;
    chartTracks.push({ id: track.spotify_id, title: track.title, albumId, color: albumId ? albumColor.get(albumId)! : eraAccent(track.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")), ...values });
  }
  const byHand = missingCounts(chartTracks.map((track) => track.title));
  for (const { id, title, total } of byHand) {
    chartTracks.push({
      id, title, total, albumId: null, color: eraAccent(title.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
      daily: null, dailyChange: null, gains: { day: null, week: null, month: null, year: null }, history: [],
    });
  }
  chartTracks.sort((a, b) => b.total - a.total);

  const chartAlbums: ChartAlbum[] = [];
  for (const album of albumRows) {
    const values = numbers("album", album.spotify_id);
    if (!values) continue;
    chartAlbums.push({
      id: album.spotify_id,
      title: album.title,
      eraSlug: album.era_id ? eraSlug.get(album.era_id) ?? null : null,
      color: albumColor.get(album.spotify_id)!,
      trackIds: chartTracks.filter((track) => track.albumId === album.spotify_id).map((track) => track.id),
      ...values,
    });
  }
  chartAlbums.sort((a, b) => b.total - a.total);

  const artist = numbers("artist", BABYMONSTER_SPOTIFY_ARTIST_ID)!;

  type ListenerRow = { snapshot_date: string; listeners: number; daily_change: number | null; rank: number | null; peak_listeners: number | null };
  const listenerRows = listeners.error ? [] : (listeners.data ?? []) as ListenerRow[];
  let listenerData: SpotifyCharts["listeners"] = null;
  if (listenerRows.length) {
    const now = listenerRows[0];
    const at = (days: number) => {
      const target = shiftDate(now.snapshot_date, days);
      const row = listenerRows.find((item) => item.snapshot_date <= target);
      return row ? Number(now.listeners) - Number(row.listeners) : null;
    };
    listenerData = {
      value: Number(now.listeners),
      dailyChange: now.daily_change === null ? null : Number(now.daily_change),
      rank: now.rank,
      peakListeners: now.peak_listeners === null ? null : Number(now.peak_listeners),
      date: now.snapshot_date,
      gains: { day: now.daily_change === null ? null : Number(now.daily_change), week: at(7), month: at(30), year: at(365) },
    };
  }

  return {
    dataDate: latest,
    weekDays: refs.week ? daysBetween(refs.week, latest) : PERIOD_DAYS.week,
    firstDate: dates[dates.length - 1],
    artist: { ...artist, total: artist.total + byHand.reduce((sum, count) => sum + count.total, 0), tracks: chartTracks.length },
    listeners: listenerData,
    albums: chartAlbums,
    tracks: chartTracks,
    byHand,
  };
}
