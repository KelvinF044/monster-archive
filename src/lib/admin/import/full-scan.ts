import "server-only";

import { titleMatchesFilter } from "@/lib/admin/import/source-filter";
import { readPlaylist } from "@/lib/automation/playlist-discovery";
import type { ServiceDatabase } from "@/lib/supabase/service";

/** Up to 3,000 uploads (1 YouTube quota unit per page of 50). */
const FULL_PAGE_LIMIT = 60;
const INSERT_CHUNK = 500;

export type FullScanSummary = {
  read: number;
  matched: number;
  inArchive: number;
  added: number;
  alreadyListed: number;
};

/** "PT1M5S" -> 65. */
export function parseIsoDuration(value: unknown) {
  if (typeof value !== "string") return null;
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return null;
  const [, d, h, m, s] = match.map((part) => Number(part ?? 0));
  return ((d * 24 + h) * 60 + m) * 60 + s;
}

async function readDurations(ids: string[], apiKey: string, deadline: number) {
  const durations = new Map<string, number>();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const remaining = deadline - Date.now();
    if (remaining <= 2_000) break; // lengths are optional; never fail the scan for them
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

/**
 * Reads every upload of a source (not only the newest ones) and lists the
 * videos that are not in the archive as "older videos never imported".
 * Nothing is imported: the editor still decides in the review inbox. Videos
 * that were ignored before stay ignored.
 */
export async function scanFullSource(
  db: ServiceDatabase,
  apiKey: string,
  source: { id: string; playlist_id: string; title_filter: string | null },
  options: { ignoreFilter: boolean; deadline: number },
): Promise<FullScanSummary> {
  const items = await readPlaylist(source.playlist_id, apiKey, options.deadline, FULL_PAGE_LIMIT);
  const matched = options.ignoreFilter ? items : items.filter((item) => titleMatchesFilter(item.title, source.title_filter));

  const archived = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("watch_videos").select("youtube_video_id").range(from, from + 999);
    if (error) throw new Error("database_error");
    for (const row of data ?? []) archived.add(row.youtube_video_id as string);
    if (!data || data.length < 1000) break;
  }

  const unique = new Map<string, (typeof matched)[number]>();
  for (const item of matched) if (!archived.has(item.videoId) && !unique.has(item.videoId)) unique.set(item.videoId, item);
  const missing = [...unique.values()];

  const durations = await readDurations(missing.map((item) => item.videoId), apiKey, options.deadline);
  let added = 0;
  for (let offset = 0; offset < missing.length; offset += INSERT_CHUNK) {
    const rows = missing.slice(offset, offset + INSERT_CHUNK).map((item) => ({
      source_id: source.id,
      youtube_video_id: item.videoId,
      title: item.title,
      thumbnail_url: item.thumbnailUrl,
      playlist_added_at: item.addedAt,
      duration_seconds: durations.get(item.videoId) ?? null,
      status: "seen",
    }));
    // ignoreDuplicates keeps the status of videos already listed or ignored.
    const { data, error } = await db.from("watch_import_discoveries")
      .upsert(rows, { onConflict: "source_id,youtube_video_id", ignoreDuplicates: true })
      .select("youtube_video_id");
    if (error) throw new Error("database_error");
    added += data?.length ?? 0;
  }

  return { read: items.length, matched: matched.length, inArchive: matched.length - missing.length, added, alreadyListed: missing.length - added };
}
