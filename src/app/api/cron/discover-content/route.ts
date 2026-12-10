import { NextRequest, NextResponse } from "next/server";

import { discoverNews } from "@/lib/admin/editorial/news-discovery";
import { searchAllNews } from "@/lib/admin/editorial/discovery-batch";
import { listSources } from "@/lib/admin/editorial/repository";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import { discoverEvents } from "@/lib/admin/schedule/discover-events";
import { searchAllEvents } from "@/lib/admin/schedule/discovery-batch";
import { scanPlaylistSources, type PlaylistScanSummary } from "@/lib/automation/playlist-discovery";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

async function attempt<T>(job: () => Promise<T>): Promise<Outcome<T>> {
  try {
    return { ok: true, value: await job() };
  } catch (error) {
    console.error("Scheduled discovery step failed:", error);
    return { ok: false, error: error instanceof Error ? error.message : "unexpected_error" };
  }
}

/**
 * Daily discovery. It only collects suggestions for human review: new playlist
 * videos, news candidates in the editorial queue and upcoming agenda items.
 * Nothing is imported as a video, drafted as an event or published here.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let db: ReturnType<typeof createServiceClient>;
  try {
    db = createServiceClient();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Supabase service configuration is missing." }, { status: 503 });
  }
  // The editorial helpers only use table queries shared by both clients.
  const editorialDb = db as unknown as AdminDatabase;

  const startedAt = new Date();
  const deadline = startedAt.getTime() + 45_000;
  const apiKey = process.env.YOUTUBE_API_KEY;

  const [playlists, news, agenda] = await Promise.all([
    apiKey
      ? attempt(() => scanPlaylistSources(db, apiKey, deadline))
      : Promise.resolve<Outcome<PlaylistScanSummary>>({ ok: false, error: "YOUTUBE_API_KEY is not configured." }),
    attempt(async () => {
      const sources = await listSources(editorialDb);
      const result = await searchAllNews(sources, false, async ({ provider, sourceId }) => {
        const outcome = await discoverNews(editorialDb, provider, sourceId ?? null);
        if ("error" in outcome) throw new Error(String(outcome.error));
        return outcome;
      });
      return { added: result.added, duplicates: result.duplicates, failedSources: result.failedSources };
    }),
    attempt(async () => {
      const sources = await listSources(editorialDb);
      const result = await searchAllEvents(sources, false, async job => {
        const outcome = await discoverEvents(editorialDb, job.provider, new Date(), { sourceId: job.sourceId });
        if (!outcome) throw new Error("discovery_unavailable");
        return outcome;
      });
      const fresh = result.suggestions.filter(suggestion => !suggestion.existingId);
      return {
        newSuggestions: fresh.length,
        examples: fresh.slice(0, 8).map(({ fields }) => ({
          title: fields.title_pt || fields.title_en,
          startsOn: fields.starts_on || null,
        })),
        incomplete: Boolean(result.incomplete),
        unavailable: (result.unavailable ?? []).map(source => source.name ?? source.provider),
      };
    }),
  ]);

  const summary = { playlists, news, agenda };
  const { error } = await db.from("automation_runs").insert({
    job: "discover_content",
    started_at: startedAt.toISOString(),
    finished_at: new Date().toISOString(),
    summary,
  });
  if (error) console.error("Could not record the discovery run:", error.message);

  return NextResponse.json({ ok: true, ...summary });
}
