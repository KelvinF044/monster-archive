/** "PT1M5S" -> 65. */
export function parseIsoDuration(value: unknown) {
  if (typeof value !== "string") return null;
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return null;
  const [, d, h, m, s] = match.map((part) => Number(part ?? 0));
  return ((d * 24 + h) * 60 + m) * 60 + s;
}

export type VideoDetails = {
  /** Null while a premiere or live stream has not happened yet. */
  seconds: number | null;
  /** Start time of an upcoming premiere or live stream. */
  premiereAt: string | null;
  live: boolean;
};

type YouTubeItem = {
  id?: string;
  snippet?: { liveBroadcastContent?: string };
  contentDetails?: { duration?: string };
  status?: { uploadStatus?: string };
  liveStreamingDetails?: { scheduledStartTime?: string };
};

export function videoDetails(item: YouTubeItem): VideoDetails {
  const seconds = parseIsoDuration(item.contentDetails?.duration) || null;
  const start = Date.parse(item.liveStreamingDetails?.scheduledStartTime ?? "");
  const upcoming = item.snippet?.liveBroadcastContent === "upcoming" && Number.isFinite(start);
  return {
    seconds: upcoming ? null : seconds,
    premiereAt: upcoming ? new Date(start).toISOString() : null,
    // A premiere is a finished upload waiting for its time; a live stream has no file yet.
    live: upcoming && !seconds && item.status?.uploadStatus !== "processed",
  };
}

/** Length and premiere time of videos (1 YouTube quota unit per 50). Optional data: never fails the caller. */
export async function readVideoDetails(ids: string[], apiKey: string, deadline: number) {
  const details = new Map<string, VideoDetails>();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const remaining = deadline - Date.now();
    if (remaining <= 2_000) break;
    const params = new URLSearchParams({
      part: "snippet,contentDetails,status,liveStreamingDetails", id: ids.slice(offset, offset + 50).join(","), maxResults: "50",
    });
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, {
      cache: "no-store",
      headers: { "X-Goog-Api-Key": apiKey },
      signal: AbortSignal.timeout(Math.min(remaining, 8_000)),
    }).catch(() => null);
    const payload = await response?.json().catch(() => null);
    if (!response?.ok || !Array.isArray(payload?.items)) continue;
    for (const item of payload.items as YouTubeItem[]) if (item.id) details.set(item.id, videoDetails(item));
  }
  return details;
}

/** Video lengths in seconds. */
export async function readDurations(ids: string[], apiKey: string, deadline: number) {
  const durations = new Map<string, number>();
  for (const [id, { seconds }] of await readVideoDetails(ids, apiKey, deadline)) if (seconds !== null) durations.set(id, seconds);
  return durations;
}
