import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { crossedMilestone, milestoneOf, pacePerDay, type Milestone } from "@/lib/milestones/model";

/**
 * YouTube only lets a site publish numbers calculated from its data (pace, forecast) after the
 * "Analytics & Reporting" amendment is accepted. Until then we show YouTube's own count and the
 * next round number, nothing calculated. Turn on with YOUTUBE_DERIVED_METRICS=on after the approval.
 * https://developers.google.com/youtube/terms/derived-metrics-policy
 */
export const youtubeForecastAllowed = () => process.env.YOUTUBE_DERIVED_METRICS === "on";

export type VideoMilestone = { views: number; readOn: string; milestone: Milestone | null; forecast: boolean };

type Snapshot = { snapshot_date: string; view_count: number };

/** Latest daily view count of one video and its next round number. */
export async function loadVideoMilestone(db: SupabaseClient, videoId: string): Promise<VideoMilestone | null> {
  const { data, error } = await db.from("watch_video_daily_views").select("snapshot_date, view_count")
    .eq("video_id", videoId).order("snapshot_date", { ascending: false }).limit(8);
  if (error) throw error;
  const rows = (data ?? []) as Snapshot[];
  if (!rows.length) return null;
  const views = Number(rows[0].view_count);
  const readOn = rows[0].snapshot_date;
  const forecast = youtubeForecastAllowed();
  return { views, readOn, milestone: milestoneOf(views, forecast ? pace(rows) : null, readOn), forecast };
}

function pace(rows: Snapshot[]) {
  const last = rows.at(-1)!;
  const days = Math.round((Date.parse(rows[0].snapshot_date) - Date.parse(last.snapshot_date)) / 86_400_000);
  if (days < 1) return null;
  return pacePerDay({ day: (Number(rows[0].view_count) - Number(last.view_count)) / days, week: null });
}

export type PassedMilestone = { videoId: string; title: string; milestone: number; href: string; youtubeId: string; thumbnail: string | null };

/** Official M/Vs that crossed a round number (100M or more) between the two latest daily counts. */
export async function loadPassedMilestones(db: SupabaseClient, now: Date): Promise<PassedMilestone[]> {
  const { data, error } = await db.from("watch_videos")
    .select("id, slug, title, youtube_video_id, thumbnail_url, watch_video_collections!inner(watch_collections!inner(slug))")
    .eq("status", "published").eq("watch_video_collections.watch_collections.slug", "music-videos").limit(200);
  if (error) throw error;
  type Video = { id: string; slug: string; title: string; youtube_video_id: string; thumbnail_url: string | null };
  const videos = (data ?? []) as unknown as Video[];
  if (!videos.length) return [];

  const since = new Date(now.getTime() - 4 * 86_400_000).toISOString().slice(0, 10);
  const { data: history, error: historyError } = await db.from("watch_video_daily_views").select("video_id, snapshot_date, view_count")
    .in("video_id", videos.map((video) => video.id)).gte("snapshot_date", since).order("snapshot_date", { ascending: false }).limit(1000);
  if (historyError) throw historyError;

  const recent = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10);
  return videos.flatMap((video) => {
    const [latest, previous] = ((history ?? []) as (Snapshot & { video_id: string })[]).filter((row) => row.video_id === video.id);
    if (!latest || !previous || latest.snapshot_date < recent) return [];
    const milestone = crossedMilestone(Number(previous.view_count), Number(latest.view_count));
    return milestone ? [{
      videoId: video.id, title: video.title, milestone, youtubeId: video.youtube_video_id, thumbnail: video.thumbnail_url,
      href: `/watch/music-videos/${encodeURIComponent(video.slug)}`,
    }] : [];
  });
}
