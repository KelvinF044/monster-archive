import "server-only";

import { skipReason } from "@/lib/admin/import/catalog-hints";
import { readVideoDetails, type VideoDetails } from "@/lib/admin/import/durations";
import { CHANNEL_PAGE_LIMIT, OFFICIAL_UPLOADS, titleMatchesFilter } from "@/lib/admin/import/source-filter";
import type { OfficialVideo } from "@/lib/automation/premieres";
import type { ServiceDatabase } from "@/lib/supabase/service";

const PAGE_LIMIT = 10; // up to 500 playlist items per source (1 quota unit per page)

type PlaylistItem = {
  snippet?: {
    title?: string;
    publishedAt?: string;
    resourceId?: { videoId?: string };
    thumbnails?: Record<string, { url?: string } | undefined>;
  };
};

type Source = {
  id: string; name: string; playlist_id: string; discovery_baseline_at: string | null;
  source_type: "playlist" | "channel"; title_filter: string | null;
};

export type PlaylistScanSummary = {
  sources: number;
  failedSources: string[];
  newVideos: number;
  baselineSources: string[];
  checked?: string[];
  failureReasons?: Record<string, string>;
  /** New videos (Shorts aside) and rescheduled premieres of the group's own channel. */
  official?: OfficialVideo[];
};

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export async function readPlaylist(playlistId: string, apiKey: string, deadline: number, pageLimit = PAGE_LIMIT) {
  const items: { videoId: string; title: string; thumbnailUrl: string | null; addedAt: string | null }[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < pageLimit; page++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error("timeout");
    const params = new URLSearchParams({ part: "snippet", playlistId, maxResults: "50" });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`, {
      cache: "no-store",
      headers: { "X-Goog-Api-Key": apiKey },
      signal: AbortSignal.timeout(Math.min(remaining, 8_000)),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !Array.isArray(payload?.items)) throw new Error(`youtube_error (HTTP ${response.status})`);

    for (const item of payload.items as PlaylistItem[]) {
      const videoId = item.snippet?.resourceId?.videoId;
      const title = item.snippet?.title?.trim();
      // Deleted and private entries keep a placeholder title and are skipped.
      if (!videoId || !VIDEO_ID.test(videoId) || !title || title === "Deleted video" || title === "Private video") continue;
      const thumbs = item.snippet?.thumbnails ?? {};
      items.push({
        videoId,
        title: title.slice(0, 300),
        thumbnailUrl: thumbs.high?.url ?? thumbs.medium?.url ?? thumbs.default?.url ?? null,
        addedAt: item.snippet?.publishedAt ?? null,
      });
    }

    pageToken = typeof payload.nextPageToken === "string" ? payload.nextPageToken : undefined;
    if (!pageToken) break;
  }

  return items;
}

/** Premieres seen before: saves the length once they aired and reports the ones that changed their time. */
async function followPremieres(db: ServiceDatabase, sourceId: string, apiKey: string, deadline: number) {
  const { data, error } = await db.from("watch_import_discoveries").select("youtube_video_id, title, thumbnail_url, premiere_at")
    .eq("source_id", sourceId).not("premiere_at", "is", null).is("duration_seconds", null).limit(50);
  if (error || !data?.length) return [];
  const moved: OfficialVideo[] = [];
  const details = await readVideoDetails(data.map(row => row.youtube_video_id as string), apiKey, deadline);
  for (const row of data) {
    const now = details.get(row.youtube_video_id as string);
    if (!now) continue;
    const before = new Date(row.premiere_at as string).toISOString();
    const changed = Boolean(now.premiereAt) && now.premiereAt !== before;
    if (!changed && now.seconds === null) continue;
    const saved = await db.from("watch_import_discoveries")
      .update(changed ? { premiere_at: now.premiereAt } : { duration_seconds: now.seconds })
      .eq("source_id", sourceId).eq("youtube_video_id", row.youtube_video_id);
    // Reported only once it is saved, so the same change never sends two e-mails.
    if (changed && !saved.error) {
      moved.push({
        videoId: row.youtube_video_id as string, title: row.title as string, thumbnailUrl: row.thumbnail_url as string | null,
        premiereAt: now.premiereAt, live: now.live, previousPremiereAt: before,
      });
    }
  }
  return moved;
}

/**
 * Records videos from active playlist sources that are not in the archive yet.
 * Nothing is imported or published: an administrator still classifies and
 * imports each video in the Content Import Center.
 */
export async function scanPlaylistSources(db: ServiceDatabase, apiKey: string, deadline: number): Promise<PlaylistScanSummary> {
  const summary: PlaylistScanSummary = { sources: 0, failedSources: [], newVideos: 0, baselineSources: [], checked: [], failureReasons: {}, official: [] };
  const { data: sources, error } = await db.from("watch_import_sources")
    .select("id, name, playlist_id, discovery_baseline_at, source_type, title_filter").eq("is_active", true).order("name");
  if (error) throw new Error(error.message);

  for (const source of (sources ?? []) as Source[]) {
    summary.sources += 1;
    summary.checked?.push(source.name);
    try {
      // A channel source only checks its newest uploads; a title filter keeps
      // just the videos about the group (for example on YG or TV channels).
      const items = (await readPlaylist(
        source.playlist_id, apiKey, deadline, source.source_type === "channel" ? CHANNEL_PAGE_LIMIT : PAGE_LIMIT,
      )).filter(item => titleMatchesFilter(item.title, source.title_filter));
      const ids = [...new Set(items.map(item => item.videoId))];

      const archived = ids.length
        ? await db.from("watch_videos").select("youtube_video_id").in("youtube_video_id", ids)
        : { data: [], error: null };
      if (archived.error) throw new Error("database_error");

      const archivedIds = new Set((archived.data ?? []).map(row => row.youtube_video_id as string));
      // The first scan only records a baseline, so videos an editor chose not
      // to import in the past are not reported as new.
      const isBaseline = !source.discovery_baseline_at;
      const isOfficial = source.playlist_id === OFFICIAL_UPLOADS;
      let details = new Map<string, VideoDetails>();
      const seen = new Set<string>();
      const rows = items.filter(item => !archivedIds.has(item.videoId) && !seen.has(item.videoId) && seen.add(item.videoId))
        .map(item => ({
          source_id: source.id,
          youtube_video_id: item.videoId,
          title: item.title,
          thumbnail_url: item.thumbnailUrl,
          playlist_added_at: item.addedAt,
          status: isBaseline ? "seen" : "new",
          duration_seconds: null as number | null,
          premiere_at: null as string | null,
        }));

      if (rows.length && !isBaseline) {
        // Lengths let the review inbox put YouTube Shorts in their own group. Only for videos this
        // source has not listed before (usually none), so a scan costs no extra quota or time.
        const listed = await db.from("watch_import_discoveries").select("youtube_video_id")
          .eq("source_id", source.id).in("youtube_video_id", rows.map(row => row.youtube_video_id));
        const known = new Set((listed.data ?? []).map(row => row.youtube_video_id as string));
        const fresh = rows.filter(row => !known.has(row.youtube_video_id));
        if (!listed.error && fresh.length) {
          details = await readVideoDetails(fresh.map(row => row.youtube_video_id), apiKey, deadline);
          for (const row of fresh) {
            const found = details.get(row.youtube_video_id);
            row.duration_seconds = found?.seconds ?? null;
            if (isOfficial) row.premiere_at = found?.premiereAt ?? null;
          }
        }
      }

      if (rows.length) {
        const { data: inserted, error: insertError } = await db.from("watch_import_discoveries")
          .upsert(rows, { onConflict: "source_id,youtube_video_id", ignoreDuplicates: true })
          .select("youtube_video_id");
        if (insertError) throw new Error("database_error");
        if (!isBaseline) summary.newVideos += inserted?.length ?? 0;
        if (!isBaseline && isOfficial) {
          const added = new Set((inserted ?? []).map(row => row.youtube_video_id as string));
          for (const row of rows) {
            if (!added.has(row.youtube_video_id) || skipReason(row.title, row.duration_seconds) === "short") continue;
            summary.official?.push({
              videoId: row.youtube_video_id, title: row.title, thumbnailUrl: row.thumbnail_url,
              premiereAt: row.premiere_at, live: Boolean(details.get(row.youtube_video_id)?.live),
            });
          }
        }
      }
      if (!isBaseline && isOfficial) summary.official?.push(...await followPremieres(db, source.id, apiKey, deadline));
      if (isBaseline) summary.baselineSources.push(source.name);

      const scannedAt = new Date().toISOString();
      await db.from("watch_import_sources")
        .update(isBaseline ? { last_scanned_at: scannedAt, discovery_baseline_at: scannedAt } : { last_scanned_at: scannedAt })
        .eq("id", source.id);
    } catch (error) {
      summary.failedSources.push(source.name);
      if (summary.failureReasons) summary.failureReasons[source.name] = error instanceof Error ? error.message.slice(0, 160) : "unexpected_error";
    }
  }

  return summary;
}
