import "server-only";

import { milestonesBetween } from "@/lib/admin/milestones/format";

type Db = {
  from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

/**
 * Reads the view count of every published video (1 quota unit per 50 videos)
 * and records the milestones crossed since the previous check. The first
 * count of a video is only a baseline: old milestones are not reported.
 */
export async function updateViewMilestones(db: Db, apiKey: string, deadline: number) {
  const { data, error } = await db.from("watch_videos").select("id, youtube_video_id").eq("status", "published").limit(2000);
  if (error) throw new Error(error.message);
  const videos = (data ?? []) as { id: string; youtube_video_id: string }[];

  const { data: statsRows, error: statsError } = await db.from("watch_video_stats").select("video_id, view_count");
  if (statsError) throw new Error(statsError.message);
  const previous = new Map<string, number>(((statsRows ?? []) as { video_id: string; view_count: number }[])
    .map((row) => [row.video_id, Number(row.view_count)]));

  let checked = 0, reached = 0;
  const now = new Date().toISOString();
  for (let offset = 0; offset < videos.length; offset += 50) {
    if (Date.now() > deadline) break;
    const batch = videos.slice(offset, offset + 50);
    const params = new URLSearchParams({ part: "statistics", id: batch.map((video) => video.youtube_video_id).join(","), maxResults: "50" });
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, {
      cache: "no-store", headers: { "X-Goog-Api-Key": apiKey }, signal: AbortSignal.timeout(8_000),
    }).catch(() => null);
    const payload = await response?.json().catch(() => null);
    if (!response?.ok || !Array.isArray(payload?.items)) continue;

    const counts = new Map<string, number>();
    for (const item of payload.items as { id?: string; statistics?: { viewCount?: string } }[]) {
      const value = Number(item.statistics?.viewCount);
      if (item.id && Number.isFinite(value) && value >= 0) counts.set(item.id, value);
    }

    const stats: { video_id: string; view_count: number; refreshed_at: string }[] = [];
    const milestones: { video_id: string; milestone: number; view_count: number; reached_at: string }[] = [];
    for (const video of batch) {
      const current = counts.get(video.youtube_video_id);
      if (current === undefined) continue;
      stats.push({ video_id: video.id, view_count: current, refreshed_at: now });
      const before = previous.get(video.id);
      if (before !== undefined) {
        for (const milestone of milestonesBetween(before, current)) {
          milestones.push({ video_id: video.id, milestone, view_count: current, reached_at: now });
        }
      }
    }
    if (stats.length) {
      const saved = await db.from("watch_video_stats").upsert(stats, { onConflict: "video_id" });
      if (!saved.error) checked += stats.length;
    }
    if (milestones.length) {
      const saved = await db.from("watch_video_milestones")
        .upsert(milestones, { onConflict: "video_id,milestone", ignoreDuplicates: true }).select("milestone");
      if (!saved.error) reached += saved.data?.length ?? 0;
    }
  }
  return { checked, reached };
}
