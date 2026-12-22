import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { SongClip } from "@/lib/discography/model";
import { RELEASES } from "@/lib/discography/content";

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

export type Streams = { byTrack: Record<string, number>; readOn: string | null };

/** Latest Spotify plays of every track in the discography. */
export async function loadStreams(db: SupabaseClient): Promise<Streams> {
  const ids = [...new Set(RELEASES.flatMap((release) => release.tracks.flatMap((track) => track.spotifyId ?? [])))];
  const latest = await db.from("spotify_daily_streams").select("data_date").eq("item_type", "track").order("data_date", { ascending: false }).limit(1).maybeSingle();
  if (latest.error) throw latest.error;
  if (!latest.data) return { byTrack: {}, readOn: null };
  const { data, error } = await db.from("spotify_daily_streams").select("spotify_id, total_streams")
    .eq("item_type", "track").eq("data_date", latest.data.data_date).in("spotify_id", ids);
  if (error) throw error;
  return { byTrack: Object.fromEntries((data ?? []).map((row) => [row.spotify_id, Number(row.total_streams)])), readOn: latest.data.data_date };
}

export const NO_STREAMS: Streams = { byTrack: {}, readOn: null };
