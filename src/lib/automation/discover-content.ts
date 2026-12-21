import "server-only";

import { discoverNews } from "@/lib/admin/editorial/news-discovery";
import { searchAllNews } from "@/lib/admin/editorial/discovery-batch";
import { listSources } from "@/lib/admin/editorial/repository";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import { discoverEvents } from "@/lib/admin/schedule/discover-events";
import { searchAllEvents } from "@/lib/admin/schedule/discovery-batch";
import { autoLinkEventVideos } from "@/lib/automation/auto-links";
import { upkeepAgenda } from "@/lib/automation/agenda-upkeep";
import { archiveWaitingNews } from "@/lib/automation/news-upkeep";
import { announceOfficialVideos } from "@/lib/automation/official-videos";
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
 * agenda items (saved as drafts). Nothing is imported as a video or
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
      // Every source checked and why it failed feed the source health panel.
      const checked: string[] = [];
      const failureReasons: Record<string, string> = {};
      const result = await searchAllNews(sources, false, async ({ provider, sourceId, name }) => {
        checked.push(name);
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
          failureReasons[name] = "detail" in outcome && outcome.detail ? outcome.detail : String(outcome.error);
          throw new Error(String(outcome.error));
        }
        return outcome;
      });
      return { added: result.added, duplicates: result.duplicates, failedSources: result.failedSources, checked, failureReasons };
    }),
    attempt(async () => {
      const sources = await listSources(editorialDb);
      const checked: string[] = [];
      const failureReasons: Record<string, string> = {};
      const result = await searchAllEvents(sources, false, async job => {
        const name = job.name ?? job.provider;
        checked.push(name);
        try {
          const outcome = await discoverEvents(editorialDb, job.provider, new Date(), { sourceId: job.sourceId });
          if (!outcome) throw new Error("discovery_unavailable");
          return outcome;
        } catch (error) {
          failureReasons[name] = error instanceof Error ? error.message.slice(0, 160) : "unexpected_error";
          throw error;
        }
      });
      const fresh = result.suggestions.filter(suggestion => !suggestion.existingId);
      // New events become drafts, confirmed times are filled in and past
      // events are completed. Nothing is published.
      const upkeep = await upkeepAgenda(db, result.suggestions);
      return {
        newSuggestions: fresh.length,
        saved: upkeep.saved,
        timesConfirmed: upkeep.timesConfirmed,
        completed: upkeep.completed,
        examples: fresh.slice(0, 8).map(({ fields }) => ({
          title: fields.title_pt || fields.title_en,
          startsOn: fields.starts_on || null,
        })),
        // Only what could not be saved stays in the review inbox, with its
        // details, so it can still be saved in one click.
        items: upkeep.unsaved.filter(({ fields }) => fields.starts_on).slice(0, 60)
          .map(({ fields, sourceId }) => ({ fields, ...(sourceId ? { sourceId } : {}) })),
        incomplete: Boolean(result.incomplete),
        unavailable: (result.unavailable ?? []).map(source => source.name ?? source.provider),
        checked,
        failureReasons,
      };
    }),
  ]);

  // Event <-> video links of the same program and day (published content only).
  const links = await attempt(() => autoLinkEventVideos(db));
  // New videos on the group's own channel: premieres enter the agenda as drafts and the admin gets an e-mail now.
  const official = await attempt(() => announceOfficialVideos(db, playlists.ok ? playlists.value.official ?? [] : []));
  // Old and off-topic news leaves the review queue (an editor can put it back).
  const archived = await attempt(() => archiveWaitingNews(db));
  const summary = { trigger, playlists, news, agenda, links, official, archived };
  const { error } = await db.from("automation_runs").insert({
    job: "discover_content",
    started_at: startedAt.toISOString(),
    finished_at: new Date().toISOString(),
    summary,
  });
  if (error) console.error("Could not record the discovery run:", error.message);

  return summary;
}
