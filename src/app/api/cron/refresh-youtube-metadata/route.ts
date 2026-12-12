import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { scanPlaybackAvailability } from "@/lib/watch/playback-checks";
import { saveChannelSnapshot, updateViewMilestones } from "@/lib/automation/view-milestones";

export const maxDuration = 60;

type VideoRow = {
  id: string;
  youtube_video_id: string;
  youtube_metadata_refreshed_at: string | null;
  created_at: string;
  metadata_source: "manual" | "youtube_api" | "unavailable";
  status: string;
};

type YouTubeVideo = {
  id: string;
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
  };
  status?: {
    privacyStatus?: "public" | "unlisted" | "private";
  };
};

function createServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error("Supabase service configuration is missing.");
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (
    !cronSecret ||
    request.headers.get("authorization") !== `Bearer ${cronSecret}`
  ) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "YOUTUBE_API_KEY is not configured." },
      { status: 503 }
    );
  }

  let supabase: ReturnType<typeof createServiceClient>;

  try {
    supabase = createServiceClient();
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Supabase service configuration is missing.",
      },
      { status: 503 }
    );
  }

  const playbackCheck = scanPlaybackAvailability(supabase, apiKey).catch((error) => {
    console.error("Scheduled YouTube playback check failed:", error);
    return { complete: false };
  });

  // View counts and milestones (100M, 500M...) for published videos.
  const viewMilestones = updateViewMilestones(supabase, apiKey, Date.now() + 45_000).catch((error) => {
    console.error("Scheduled view milestone check failed:", error);
    return { checked: 0, reached: 0 };
  });

  const channelSnapshot = saveChannelSnapshot(supabase, apiKey).catch((error) => {
    console.error("Scheduled channel snapshot failed:", error);
    return null;
  });

  const now = new Date();
  const refreshBefore = new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000);
  const expireBefore = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);

  const { data: staleRows, error: staleError } = await supabase
    .from("watch_videos")
    .select("id, youtube_video_id, youtube_metadata_refreshed_at, created_at, metadata_source, status")
    .not("import_source_id", "is", null)
    .or(
      `youtube_metadata_refreshed_at.is.null,youtube_metadata_refreshed_at.lt.${refreshBefore.toISOString()}`
    )
    .order("youtube_metadata_refreshed_at", {
      ascending: true,
      nullsFirst: true,
    })
    .limit(1000);

  if (staleError) {
    return NextResponse.json(
      { error: staleError.message },
      { status: 500 }
    );
  }

  const staleVideos = (staleRows ?? []) as VideoRow[];
  const apiBatches: VideoRow[][] = [];
  let refreshedCount = 0;
  let unavailableCount = 0;
  let apiErrors = 0;

  for (let offset = 0; offset < staleVideos.length; offset += 50) {
    apiBatches.push(staleVideos.slice(offset, offset + 50));
  }

  for (const batch of apiBatches) {
    const ids = batch.map((video) => video.youtube_video_id);
    const params = new URLSearchParams({
      part: "snippet,status",
      id: ids.join(","),
      maxResults: "50",
      key: apiKey,
    });

    let response: Response;

    try {
      response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?${params.toString()}`,
        { cache: "no-store" }
      );
    } catch {
      apiErrors += batch.length;
      await clearExpiredMetadata(supabase, batch, expireBefore);
      continue;
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      apiErrors += batch.length;
      await clearExpiredMetadata(supabase, batch, expireBefore);
      continue;
    }

    const returned: YouTubeVideo[] = Array.isArray(payload?.items)
      ? payload.items
      : [];
    const byId = new Map(returned.map((video) => [video.id, video]));

    for (const existing of batch) {
      const current = byId.get(existing.youtube_video_id);

      if (
        !current?.snippet ||
        (current.status?.privacyStatus &&
          !["public", "unlisted"].includes(current.status.privacyStatus))
      ) {
        if (existing.status === "published") {
          const { error } = await supabase
            .from("watch_videos")
            .update({ metadata_source: "unavailable", youtube_metadata_refreshed_at: now.toISOString() })
            .eq("id", existing.id)
            .eq("youtube_video_id", existing.youtube_video_id);

          if (!error) unavailableCount += 1;
        } else if (await removeImportedDraft(supabase, existing)) {
          unavailableCount += 1;
        }
        continue;
      }

      const refreshedFields: {
        youtube_metadata_refreshed_at: string;
        title?: string;
        description?: string | null;
        published_at?: string | null;
      } = {
        youtube_metadata_refreshed_at: now.toISOString(),
      };

      // Do not overwrite title/description/date after an administrator
      // has manually curated those fields. Availability is still checked.
      if (existing.metadata_source === "youtube_api") {
        refreshedFields.title = (current.snippet.title ?? "Untitled YouTube video").slice(0, 200);
        refreshedFields.description =
          (current.snippet.description ?? "").slice(0, 3000) || null;
        refreshedFields.published_at = current.snippet.publishedAt ?? null;
      }

      const { error } = await supabase
        .from("watch_videos")
        .update(refreshedFields)
        .eq("id", existing.id)
        .eq("youtube_video_id", existing.youtube_video_id);

      if (!error) refreshedCount += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    scanned: staleVideos.length,
    refreshed: refreshedCount,
    unavailable: unavailableCount,
    apiErrors,
    playbackCheck: await playbackCheck,
    viewMilestones: await viewMilestones,
    channel: await channelSnapshot,
    checkedAt: now.toISOString(),
  });
}

async function clearExpiredMetadata(
  supabase: ReturnType<typeof createServiceClient>,
  videos: VideoRow[],
  expireBefore: Date
) {
  for (const video of videos) {
    const lastVerifiedAt = video.youtube_metadata_refreshed_at
      ? new Date(video.youtube_metadata_refreshed_at)
      : new Date(video.created_at);

    if (
      Number.isNaN(lastVerifiedAt.getTime()) ||
      lastVerifiedAt >= expireBefore
    ) {
      continue;
    }

    if (video.status !== "published") await removeImportedDraft(supabase, video);
  }
}

async function removeImportedDraft(
  supabase: ReturnType<typeof createServiceClient>,
  video: VideoRow
) {
  const { data, error } = await supabase
    .from("watch_videos")
    .delete()
    .eq("id", video.id)
    .eq("youtube_video_id", video.youtube_video_id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  return !error && Boolean(data);
}
