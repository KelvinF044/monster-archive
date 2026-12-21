import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

type YouTubeVideo = {
  id: string;
  status?: { privacyStatus?: string; embeddable?: boolean };
  contentDetails?: { regionRestriction?: { blocked?: string[]; allowed?: string[] } };
};

export type PlaybackReason = "unavailable" | "embedding_disabled" | "blocked_in_brazil" | "regional_restriction";
type Video = { id: string; youtube_video_id: string };

export type PlaybackAlert = {
  video_id: string;
  title: string;
  reason: PlaybackReason;
};

function playbackIssue(video: YouTubeVideo | undefined): PlaybackReason | null {
  if (!video || video.status?.privacyStatus === "private") return "unavailable";
  if (video.status?.embeddable === false) return "embedding_disabled";

  const region = video.contentDetails?.regionRestriction;
  if (region?.blocked?.includes("BR") || (region?.allowed && !region.allowed.includes("BR"))) {
    return "blocked_in_brazil";
  }
  if (region?.blocked?.length || region?.allowed) return "regional_restriction";

  return null;
}

export async function getPlaybackAlerts(db: SupabaseClient, offset = 0) {
  const { data, count, error } = await db
    .from("watch_playback_alerts")
    .select("video_id, title, reason", { count: "exact" })
    .eq("acknowledged", false)
    .order("checked_at", { ascending: false })
    .order("video_id")
    .range(offset, offset + 24)
    .overrideTypes<PlaybackAlert[], { merge: false }>();

  if (error) throw new Error(error.message);
  return { alerts: data ?? [], total: count ?? 0 };
}

/** Alerts an editor marked as "noted": still true on YouTube, but nothing to do. */
export async function getNotedAlerts(db: SupabaseClient) {
  const { data, error } = await db.from("watch_playback_alerts").select("video_id, title, reason")
    .eq("acknowledged", true).order("title").limit(200).overrideTypes<PlaybackAlert[], { merge: false }>();
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function scanPlaybackAvailability(db: SupabaseClient, apiKey: string) {
  let afterId: string | undefined;
  let checked = 0;
  let failed = 0;
  const deadline = Date.now() + 45_000;

  while (true) {
    const query = db.from("watch_videos")
      .select("id, youtube_video_id")
      .eq("status", "published")
      .order("id")
      .limit(50);

    if (afterId) query.gt("id", afterId);
    const { data, error } = await query.overrideTypes<Video[], { merge: false }>();
    if (error) throw new Error(error.message);
    if (!data?.length) return { checked, failed, complete: true };

    const remaining = deadline - Date.now();
    if (remaining <= 0) return { checked, failed, complete: false };

    const observedAt = new Date().toISOString();
    const params = new URLSearchParams({
      part: "status,contentDetails",
      id: data.map(({ youtube_video_id }) => youtube_video_id).join(","),
    });
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, {
      cache: "no-store",
      headers: { "X-Goog-Api-Key": apiKey },
      signal: AbortSignal.timeout(Math.min(remaining, 8_000)),
    }).catch(() => null);
    const payload = response?.ok ? await response.json().catch(() => null) : null;

    if (!Array.isArray(payload?.items) || payload.items.some((item: YouTubeVideo) =>
      typeof item?.id !== "string" || typeof item.status?.embeddable !== "boolean"
    )) {
      // Preserve the last verified state if YouTube or the network is unavailable.
      failed += data.length;
      return { checked, failed, complete: false };
    }

    const byId = new Map<string, YouTubeVideo>(payload.items.map((item: YouTubeVideo) => [item.id, item]));
    const { error: writeError } = await db.rpc("record_watch_playback_checks", {
      p_checked_at: observedAt,
      p_checks: data.map(({ id, youtube_video_id }) => ({
        video_id: id,
        youtube_video_id,
        reason: playbackIssue(byId.get(youtube_video_id)),
      })),
    });

    if (writeError) throw new Error(writeError.message);
    checked += data.length;
    if (data.length < 50) return { checked, failed, complete: true };
    afterId = data.at(-1)?.id;
  }
}
