import "server-only";

import type { Candidate } from "@/lib/admin/editorial/model";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import { getPlaybackAlerts as loadPlaybackAlerts } from "@/lib/watch/playback-checks";

import { NEWS_REVIEW_PAGE_SIZE } from "./constants";

export { isReviewTab, NEWS_REVIEW_PAGE_SIZE, type ReviewTab } from "./constants";

type Step = { ok: boolean; error?: string; value?: Record<string, unknown> };

export type AutomationRun = {
  finishedAt: string | null;
  problems: string[];
  agendaSuggestions: number;
  agendaExamples: { title: string; startsOn: string | null }[];
};

export type ReviewCounts = {
  videos: number;
  news: number;
  acceptedWithoutDraft: number;
  agenda: number;
  alerts: number;
  draftVideos: number;
  draftNews: number;
  draftEvents: number;
};

export type DiscoveredVideo = {
  sourceId: string;
  sourceName: string;
  youtubeVideoId: string;
  title: string;
  thumbnailUrl: string | null;
  firstSeenAt: string;
};

const names = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export async function loadAutomationRun(db: AdminDatabase): Promise<AutomationRun | null> {
  const { data, error } = await db.from("automation_runs").select("finished_at, summary").eq("job", "discover_content")
    .order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("database_error");
  if (!data) return null;

  const summary = (data.summary ?? {}) as { playlists?: Step; news?: Step; agenda?: Step };
  const agenda = summary.agenda?.ok ? summary.agenda.value ?? {} : {};
  const problems = [
    ...(summary.playlists?.ok ? names(summary.playlists.value?.failedSources) : summary.playlists ? ["YouTube"] : []),
    ...(summary.news?.ok ? names(summary.news.value?.failedSources) : summary.news ? ["News"] : []),
    ...(summary.agenda?.ok ? names(agenda.unavailable) : summary.agenda ? ["Agenda"] : []),
  ];
  const examples = Array.isArray(agenda.examples) ? agenda.examples as { title?: unknown; startsOn?: unknown }[] : [];

  return {
    finishedAt: data.finished_at ?? null,
    problems: [...new Set(problems)],
    agendaSuggestions: typeof agenda.newSuggestions === "number" ? agenda.newSuggestions : 0,
    agendaExamples: examples
      .filter((item) => typeof item.title === "string" && item.title)
      .map((item) => ({ title: item.title as string, startsOn: typeof item.startsOn === "string" ? item.startsOn : null })),
  };
}

/** New playlist videos from the daily discovery that are not yet in the archive. */
export async function loadDiscoveredVideos(db: AdminDatabase): Promise<DiscoveredVideo[]> {
  const { data, error } = await db.from("watch_import_discoveries")
    .select("source_id, youtube_video_id, title, thumbnail_url, first_seen_at, watch_import_sources(name)")
    .eq("status", "new").order("first_seen_at", { ascending: false }).limit(300);
  if (error) throw new Error("database_error");

  const rows = (data ?? []) as unknown as {
    source_id: string; youtube_video_id: string; title: string; thumbnail_url: string | null; first_seen_at: string;
    watch_import_sources: { name: string } | { name: string }[] | null;
  }[];
  const ids = [...new Set(rows.map((row) => row.youtube_video_id))];
  const archived = new Set<string>();
  if (ids.length) {
    const result = await db.from("watch_videos").select("youtube_video_id").in("youtube_video_id", ids);
    if (result.error) throw new Error("database_error");
    for (const row of result.data ?? []) archived.add(row.youtube_video_id as string);
  }

  const seen = new Set<string>();
  const videos: DiscoveredVideo[] = [];
  for (const row of rows) {
    if (archived.has(row.youtube_video_id) || seen.has(row.youtube_video_id)) continue;
    seen.add(row.youtube_video_id);
    const source = Array.isArray(row.watch_import_sources) ? row.watch_import_sources[0] : row.watch_import_sources;
    videos.push({
      sourceId: row.source_id,
      sourceName: source?.name ?? "YouTube",
      youtubeVideoId: row.youtube_video_id,
      title: row.title,
      thumbnailUrl: row.thumbnail_url,
      firstSeenAt: row.first_seen_at,
    });
  }
  return videos;
}

const count = async (query: PromiseLike<{ count: number | null; error: unknown }>) => {
  const { count: value, error } = await query;
  if (error) throw new Error("database_error");
  return value ?? 0;
};

type Db = AdminDatabase;
const head = { count: "exact" as const, head: true };

/** Counts that do not depend on the lists shown in the review inbox. */
function loadCountQueries(db: Db) {
  return Promise.all([
    count(db.from("editorial_candidates").select("id", head).eq("kind", "news").eq("status", "accepted").is("draft_news_id", null)),
    count(db.from("watch_videos").select("id", head).eq("status", "draft")),
    count(db.from("news_articles").select("id", head).in("status", ["draft", "in_review", "approved"])),
    count(db.from("agenda_events").select("id", head).in("status", ["draft", "in_review", "approved"])),
  ]);
}

/** Everything the dashboard and the menu badge need, loaded in parallel. */
export async function loadReviewSummary(db: Db): Promise<{ run: AutomationRun | null; counts: ReviewCounts }> {
  const [run, videos, news, alerts, [acceptedWithoutDraft, draftVideos, draftNews, draftEvents]] = await Promise.all([
    loadAutomationRun(db),
    loadDiscoveredVideos(db).then((list) => list.length),
    count(db.from("editorial_candidates").select("id", head).eq("kind", "news").in("status", ["pending", "in_review"])),
    count(db.from("watch_playback_alerts").select("video_id", head)),
    loadCountQueries(db),
  ]);
  return {
    run,
    counts: { videos, news, acceptedWithoutDraft, alerts, draftVideos, draftNews, draftEvents, agenda: run?.agendaSuggestions ?? 0 },
  };
}

/** Total shown on the navigation badge: items that need a decision. */
export const reviewTotal = (counts: ReviewCounts) => counts.videos + counts.news + counts.acceptedWithoutDraft + counts.alerts;

export async function loadNewsReview(db: AdminDatabase, page: number) {
  const from = (page - 1) * NEWS_REVIEW_PAGE_SIZE;
  const [pending, accepted, sources] = await Promise.all([
    db.from("editorial_candidates").select("*", { count: "exact" })
      .eq("kind", "news").in("status", ["pending", "in_review"])
      .order("source_published_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).order("id")
      .range(from, from + NEWS_REVIEW_PAGE_SIZE - 1),
    db.from("editorial_candidates").select("*")
      .eq("kind", "news").eq("status", "accepted").is("draft_news_id", null)
      .order("updated_at", { ascending: false }).limit(20),
    db.from("editorial_sources").select("id, name"),
  ]);
  if (pending.error || accepted.error || sources.error) throw new Error("database_error");
  return {
    pending: (pending.data ?? []) as Candidate[],
    total: pending.count ?? 0,
    page,
    accepted: (accepted.data ?? []) as Candidate[],
    sourceNames: Object.fromEntries((sources.data ?? []).map((row) => [row.id as string, row.name as string])) as Record<string, string>,
  };
}

export type DraftEvent = { id: string; title: string; startsOn: string | null; status: string };

export async function loadDraftEvents(db: AdminDatabase): Promise<DraftEvent[]> {
  const { data, error } = await db.from("agenda_events").select("id, title_pt, title_en, starts_on, status")
    .in("status", ["draft", "in_review", "approved"]).order("starts_on", { ascending: true, nullsFirst: false }).limit(50);
  if (error) throw new Error("database_error");
  return (data ?? []).map((row) => ({
    id: row.id as string,
    title: (row.title_pt || row.title_en) as string,
    startsOn: (row.starts_on as string | null) ?? null,
    status: row.status as string,
  }));
}

/**
 * Every tab of the review inbox in one parallel round, so switching tabs on
 * the page is instant instead of a new server request.
 */
export async function loadReviewWorkspace(db: Db, newsPage: number) {
  const [run, videos, news, events, alerts, [acceptedWithoutDraft, draftVideos, draftNews, draftEvents]] = await Promise.all([
    loadAutomationRun(db),
    loadDiscoveredVideos(db),
    loadNewsReview(db, newsPage),
    loadDraftEvents(db),
    loadPlaybackAlerts(db),
    loadCountQueries(db),
  ]);
  const counts: ReviewCounts = {
    videos: videos.length, news: news.total, acceptedWithoutDraft, alerts: alerts.total,
    draftVideos, draftNews, draftEvents, agenda: run?.agendaSuggestions ?? 0,
  };
  return { run, counts, videos, news, events, alerts: alerts.alerts };
}
