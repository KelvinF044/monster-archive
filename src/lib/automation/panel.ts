import "server-only";

import type { AutomationPanelData } from "@/components/AdminAutomationPanel";
import type { createClient } from "@/lib/supabase/server";

type Database = Awaited<ReturnType<typeof createClient>>;
type Step = { ok: boolean; error?: string; value?: Record<string, unknown> };

function names(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

/** Loads the daily discovery results for the admin dashboard (RLS: admins). */
export async function loadAutomationPanel(db: Database): Promise<AutomationPanelData | null> {
  const [run, discoveries, news] = await Promise.all([
    db.from("automation_runs").select("finished_at, summary").eq("job", "discover_content")
      .order("started_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("watch_import_discoveries")
      .select("youtube_video_id, title, first_seen_at, watch_import_sources(name)")
      .eq("status", "new").order("first_seen_at", { ascending: false }).limit(200),
    db.from("editorial_candidates").select("id", { count: "exact", head: true })
      .eq("kind", "news").eq("status", "pending"),
  ]);
  if (run.error || discoveries.error || news.error) return null;

  const rows = (discoveries.data ?? []) as unknown as {
    youtube_video_id: string; title: string;
    watch_import_sources: { name: string } | { name: string }[] | null;
  }[];
  const ids = [...new Set(rows.map(row => row.youtube_video_id))];
  const archived = ids.length
    ? await db.from("watch_videos").select("youtube_video_id").in("youtube_video_id", ids)
    : { data: [], error: null };
  if (archived.error) return null;
  const archivedIds = new Set((archived.data ?? []).map(row => row.youtube_video_id as string));

  const pending = new Map<string, { youtubeVideoId: string; title: string; sourceName: string }>();
  for (const row of rows) {
    if (archivedIds.has(row.youtube_video_id) || pending.has(row.youtube_video_id)) continue;
    const source = Array.isArray(row.watch_import_sources) ? row.watch_import_sources[0] : row.watch_import_sources;
    pending.set(row.youtube_video_id, { youtubeVideoId: row.youtube_video_id, title: row.title, sourceName: source?.name ?? "YouTube" });
  }

  const summary = (run.data?.summary ?? {}) as { playlists?: Step; news?: Step; agenda?: Step };
  const agenda = summary.agenda?.ok ? summary.agenda.value ?? {} : {};
  const problems = [
    ...(summary.playlists?.ok ? names(summary.playlists.value?.failedSources) : summary.playlists ? ["YouTube"] : []),
    ...(summary.news?.ok ? names(summary.news.value?.failedSources) : summary.news ? ["News"] : []),
    ...(summary.agenda?.ok ? names(agenda.unavailable) : summary.agenda ? ["Agenda"] : []),
  ];
  const examples = Array.isArray(agenda.examples) ? agenda.examples as { title?: unknown; startsOn?: unknown }[] : [];

  return {
    lastRunAt: run.data?.finished_at ?? null,
    runProblems: [...new Set(problems)],
    playlistVideos: [...pending.values()].slice(0, 5),
    playlistTotal: pending.size,
    pendingNews: news.count ?? 0,
    agendaSuggestions: typeof agenda.newSuggestions === "number" ? agenda.newSuggestions : 0,
    agendaExamples: examples
      .filter(item => typeof item.title === "string" && item.title)
      .map(item => ({ title: item.title as string, startsOn: typeof item.startsOn === "string" ? item.startsOn : null })),
  };
}
