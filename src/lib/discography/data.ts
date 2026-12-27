import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { dateOnOrBefore, daysBetween, shiftDate } from "@/lib/charts/data";
import { HAND_COUNTS } from "@/lib/charts/by-hand";
import { BABYMONSTER_SPOTIFY_ARTIST_ID } from "@/lib/charts/kworb";
import { RELEASES } from "@/lib/discography/content";
import { NO_STREAMS, type SongClip, type Streams } from "@/lib/discography/model";

type Row = {
  id: string; slug: string; title: string; youtube_video_id: string; thumbnail_url: string | null; published_at: string | null;
  watch_video_collections: { watch_collections: { slug: string } }[];
};

/** Published videos of the archive with their category, to find the ones of each song. */
export async function loadClips(db: SupabaseClient): Promise<SongClip[]> {
  const { data, error } = await db.from("watch_videos")
    .select("id, slug, title, youtube_video_id, thumbnail_url, published_at, watch_video_collections!inner(watch_collections!inner(slug, is_active))")
    .eq("status", "published").eq("watch_video_collections.watch_collections.is_active", true)
    .order("published_at", { ascending: false }).limit(1000);
  if (error) throw error;
  return ((data ?? []) as unknown as Row[]).flatMap((row) => {
    const slugs = row.watch_video_collections.map((link) => link.watch_collections.slug);
    const collection = slugs.includes("music-videos") ? "music-videos" : slugs[0];
    return collection ? [{
      id: row.id, title: row.title, youtubeId: row.youtube_video_id, thumbnail: row.thumbnail_url, date: row.published_at?.slice(0, 10) ?? null, collection,
      href: `/watch/${encodeURIComponent(collection)}/${encodeURIComponent(row.slug)}`,
    }] : [];
  });
}

/** Latest Spotify plays of every track in the discography, with what is needed for their pace. */
export async function loadStreams(db: SupabaseClient): Promise<Streams> {
  const ids = [...new Set(RELEASES.flatMap((release) => release.tracks.flatMap((track) => track.spotifyId ?? [])))];
  // The artist has one row per day, so its rows are the days with data.
  const days = await db.from("spotify_daily_streams").select("data_date").eq("item_type", "artist").eq("spotify_id", BABYMONSTER_SPOTIFY_ARTIST_ID)
    .order("data_date", { ascending: false }).limit(30);
  if (days.error) throw days.error;
  const dates = (days.data ?? []).map((row) => row.data_date as string);
  if (!dates.length) return NO_STREAMS;
  const readOn = dates[0];
  const weekAgo = dateOnOrBefore(dates, shiftDate(readOn, 7));
  const { data, error } = await db.from("spotify_daily_streams").select("spotify_id, data_date, total_streams, daily_streams")
    .eq("item_type", "track").in("data_date", weekAgo ? [readOn, weekAgo] : [readOn]).in("spotify_id", ids);
  if (error) throw error;
  const rows = data ?? [];
  const totals = (date: string | null) => Object.fromEntries(rows.filter((row) => row.data_date === date).map((row) => [row.spotify_id, Number(row.total_streams)]));
  return {
    byTrack: { ...totals(readOn), ...Object.fromEntries(HAND_COUNTS.map((count) => [count.id, count.total])) }, weekAgo: totals(weekAgo), weekDays: weekAgo ? daysBetween(weekAgo, readOn) : 7, readOn,
    daily: Object.fromEntries(rows.flatMap((row) => row.data_date === readOn && row.daily_streams !== null ? [[row.spotify_id, Number(row.daily_streams)]] : [])),
  };
}
