import "server-only";

/** "PT1M5S" -> 65. */
export function parseIsoDuration(value: unknown) {
  if (typeof value !== "string") return null;
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return null;
  const [, d, h, m, s] = match.map((part) => Number(part ?? 0));
  return ((d * 24 + h) * 60 + m) * 60 + s;
}

/** Video lengths in seconds (1 YouTube quota unit per 50 videos). Optional data: never fails the caller. */
export async function readDurations(ids: string[], apiKey: string, deadline: number) {
  const durations = new Map<string, number>();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const remaining = deadline - Date.now();
    if (remaining <= 2_000) break;
    const params = new URLSearchParams({ part: "contentDetails", id: ids.slice(offset, offset + 50).join(","), maxResults: "50" });
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, {
      cache: "no-store",
      headers: { "X-Goog-Api-Key": apiKey },
      signal: AbortSignal.timeout(Math.min(remaining, 8_000)),
    }).catch(() => null);
    const payload = await response?.json().catch(() => null);
    if (!response?.ok || !Array.isArray(payload?.items)) continue;
    for (const item of payload.items as { id?: string; contentDetails?: { duration?: string } }[]) {
      const seconds = parseIsoDuration(item.contentDetails?.duration);
      if (item.id && seconds !== null) durations.set(item.id, seconds);
    }
  }
  return durations;
}
