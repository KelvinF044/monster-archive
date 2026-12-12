import "server-only";

import type { AdminDatabase } from "@/lib/admin/news/queries";

export type MilestoneItem = {
  videoId: string;
  youtubeVideoId: string;
  title: string;
  milestone: number;
  viewCount: number;
  reachedAt: string;
  status: "new" | "used" | "dismissed";
};

export type VideoViews = { videoId: string; youtubeVideoId: string; title: string; viewCount: number; refreshedAt: string };

/** Milestones of the last 90 days and the most watched published videos. */
export async function loadMilestones(db: AdminDatabase) {
  const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
  const [milestones, stats] = await Promise.all([
    db.from("watch_video_milestones").select("video_id, milestone, view_count, reached_at, status")
      .gte("reached_at", since).order("reached_at", { ascending: false }).order("milestone", { ascending: false }).limit(100),
    db.from("watch_video_stats").select("video_id, view_count, refreshed_at").order("view_count", { ascending: false }).limit(30),
  ]);
  if (milestones.error || stats.error) throw new Error("database_error");

  const ids = [...new Set([...(milestones.data ?? []).map((row) => row.video_id), ...(stats.data ?? []).map((row) => row.video_id)])] as string[];
  const videos = ids.length
    ? await db.from("watch_videos").select("id, title, youtube_video_id, status").in("id", ids)
    : { data: [], error: null };
  if (videos.error) throw new Error("database_error");
  const byId = new Map((videos.data ?? []).map((row) => [row.id as string, row as { id: string; title: string; youtube_video_id: string; status: string }]));

  const items: MilestoneItem[] = (milestones.data ?? []).flatMap((row) => {
    const video = byId.get(row.video_id as string);
    return video ? [{
      videoId: video.id, youtubeVideoId: video.youtube_video_id, title: video.title,
      milestone: Number(row.milestone), viewCount: Number(row.view_count), reachedAt: row.reached_at as string,
      status: row.status as MilestoneItem["status"],
    }] : [];
  });
  const ranking: VideoViews[] = (stats.data ?? []).flatMap((row) => {
    const video = byId.get(row.video_id as string);
    return video && video.status === "published" ? [{
      videoId: video.id, youtubeVideoId: video.youtube_video_id, title: video.title,
      viewCount: Number(row.view_count), refreshedAt: row.refreshed_at as string,
    }] : [];
  });
  return { items, ranking };
}
