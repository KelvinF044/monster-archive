import "server-only";

import { discoverNews } from "@/lib/admin/editorial/news-discovery";
import { searchAllNews } from "@/lib/admin/editorial/discovery-batch";
import { listSources } from "@/lib/admin/editorial/repository";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import { discoverEvents } from "@/lib/admin/schedule/discover-events";
import { searchAllEvents } from "@/lib/admin/schedule/discovery-batch";
import { scanPlaylistSources, type PlaylistScanSummary } from "@/lib/automation/playlist-discovery";
import type { ServiceDatabase } from "@/lib/supabase/service";

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

async function attempt<T>(job: () => Promise<T>): Promise<Outcome<T>> {
  try {
    return { ok: true, value: await job() };
  } catch (error) {
    console.error("Scheduled discovery step failed:", error);
    return { ok: false, error: error instanceof Error ? error.message : "unexpected_error" };
  }
}

export type DiscoveryTrigger = "schedule" | "manual";

/**
 * Daily discovery. It only collects suggestions for human review: new playlist
 * and channel videos, news candidates in the editorial queue and upcoming
 * agenda items. Nothing is imported as a video, drafted as an event or
 * published here. Each run is recorded in automation_runs.
 */
export async function runContentDiscovery(db: ServiceDatabase, trigger: DiscoveryTrigger) {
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
      const result = await searchAllNews(sources, false, async ({ provider, sourceId, name }) => {
        // Publishers sometimes refuse one request (rate limits, firewalls):
        // retry once before reporting the source as unavailable.
        let outcome = await discoverNews(editorialDb, provider, sourceId ?? null);
        if ("error" in outcome) {
          console.warn(`News discovery: ${name} failed with ${outcome.error}; retrying once.`);
          await new Promise(resolve => setTimeout(resolve, 3_000));
          outcome = await discoverNews(editorialDb, provider, sourceId ?? null);
        }
        if ("error" in outcome) {
          console.error(`News discovery: ${name} unavailable (${outcome.error}).`);
          throw new Error(String(outcome.error));
        }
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
        // Kept so the review inbox can save them as drafts in one click,
        // without searching the official sources again.
        items: fresh.filter(({ fields }) => fields.starts_on).slice(0, 60)
          .map(({ fields, sourceId }) => ({ fields, ...(sourceId ? { sourceId } : {}) })),
        incomplete: Boolean(result.incomplete),
        unavailable: (result.unavailable ?? []).map(source => source.name ?? source.provider),
      };
    }),
  ]);

  const summary = { trigger, playlists, news, agenda };
  const { error } = await db.from("automation_runs").insert({
    job: "discover_content",
    started_at: startedAt.toISOString(),
    finished_at: new Date().toISOString(),
    summary,
  });
  if (error) console.error("Could not record the discovery run:", error.message);

  return summary;
}
