import "server-only";

import { milestonesBetween } from "@/lib/admin/milestones/format";

const brasiliaDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const BABYMONSTER_YOUTUBE_CHANNEL_ID = "UCqwUnggBBct-AY2lAdI88jQ";

/**
 * YouTube rule: public statistics may be kept for 30 days, or up to 36 months
 * once the "Analytics & Reporting" amendment is accepted (then set
 * YOUTUBE_STATS_RETENTION_DAYS, for example 1095).
 */
function retentionDays() {
  const value = Number(process.env.YOUTUBE_STATS_RETENTION_DAYS);
  return Number.isFinite(value) && value >= 30 && value <= 1095 ? Math.floor(value) : 30;
}

/** Subscribers, total views and video count of the official channel, once a day. */
export async function saveChannelSnapshot(db: Db, apiKey: string) {
  const params = new URLSearchParams({ part: "statistics", id: BABYMONSTER_YOUTUBE_CHANNEL_ID });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?${params}`, {
    cache: "no-store", headers: { "X-Goog-Api-Key": apiKey }, signal: AbortSignal.timeout(8_000),
  });
  const payload = await response.json().catch(() => null);
  const stats = payload?.items?.[0]?.statistics as { subscriberCount?: string; viewCount?: string; videoCount?: string } | undefined;
  if (!response.ok || !stats) throw new Error(`YouTube channel statistics unavailable (HTTP ${response.status})`);
  const number = (value?: string) => (value !== undefined && /^\d+$/.test(value) ? Number(value) : null);
  const { error } = await db.from("youtube_channel_daily").upsert({
    channel_id: BABYMONSTER_YOUTUBE_CHANNEL_ID,
    snapshot_date: brasiliaDay(),
    subscriber_count: number(stats.subscriberCount),
    view_count: number(stats.viewCount),
    video_count: number(stats.videoCount),
    fetched_at: new Date().toISOString(),
  }, { onConflict: "channel_id,snapshot_date" });
  if (error) throw new Error(error.message);

  const cutoff = new Date(Date.now() - retentionDays() * 86_400_000).toISOString().slice(0, 10);
  await db.from("youtube_channel_daily").delete().lt("snapshot_date", cutoff);
  await db.from("watch_video_daily_views").delete().lt("snapshot_date", cutoff);
  return { subscribers: number(stats.subscriberCount) };
}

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
      // Daily history for Status > Charts (one row per video per Brasília day).
      const day = brasiliaDay();
      const history = await db.from("watch_video_daily_views")
        .upsert(stats.map((row) => ({ video_id: row.video_id, snapshot_date: day, view_count: row.view_count })), { onConflict: "video_id,snapshot_date" });
      if (history.error) console.error("Could not save daily video views:", history.error.message);
    }
    if (milestones.length) {
      const saved = await db.from("watch_video_milestones")
        .upsert(milestones, { onConflict: "video_id,milestone", ignoreDuplicates: true }).select("milestone");
      if (!saved.error) reached += saved.data?.length ?? 0;
    }
  }
  return { checked, reached };
}
