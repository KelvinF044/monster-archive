import "server-only";

import type { Candidate } from "@/lib/admin/editorial/model";
import { parseEvent, type EventFields } from "@/lib/admin/schedule/model";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import { getPlaybackAlerts as loadPlaybackAlerts } from "@/lib/watch/playback-checks";

import { NEWS_REVIEW_LIMIT } from "./constants";

export { isReviewTab, type ReviewTab } from "./constants";

type Step = { ok: boolean; error?: string; value?: Record<string, unknown> };

export type RunEntry = {
  finishedAt: string | null;
  trigger: "schedule" | "manual";
  newVideos: number;
  newNews: number;
  agendaSuggestions: number;
  problems: string[];
};

export type AutomationRun = {
  finishedAt: string | null;
  problems: string[];
  agendaSuggestions: number;
  agendaExamples: { title: string; startsOn: string | null }[];
  /** Full details of the agenda items found, ready to be saved as drafts. */
  agendaItems: AgendaFound[];
  /** What the latest search did on its own: drafts saved, times filled, events completed. */
  agendaAuto: { saved: number; timesConfirmed: number; completed: number };
  history: RunEntry[];
};

export type AgendaFound = { fields: EventFields; sourceId?: string };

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
  defaultCollectionId: string | null;
  defaultEraId: string | null;
  youtubeVideoId: string;
  title: string;
  thumbnailUrl: string | null;
  firstSeenAt: string;
  addedAt: string | null;
};

type SourceInfo = { name: string; default_collection_id: string | null; default_era_id: string | null; is_active: boolean };

export type ReviewCatalog = {
  collections: { id: string; slug: string; title: string; category: string }[];
  eras: { id: string; name: string; is_active: boolean }[];
  members: { id: string; slug: string; name: string }[];
};

/** Collections, eras and members used to classify videos in the inbox. */
export async function loadReviewCatalog(db: AdminDatabase): Promise<ReviewCatalog> {
  const [collections, eras, members] = await Promise.all([
    db.from("watch_collections").select("id, slug, title, category").eq("is_active", true).order("display_order"),
    db.from("watch_eras").select("id, name, is_active").order("display_order").order("name"),
    db.from("members").select("id, slug, name").eq("is_active", true).order("display_order"),
  ]);
  if (collections.error || eras.error || members.error) throw new Error("database_error");
  return {
    collections: (collections.data ?? []) as ReviewCatalog["collections"],
    eras: (eras.data ?? []) as ReviewCatalog["eras"],
    members: (members.data ?? []) as ReviewCatalog["members"],
  };
}

const names = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

type Summary = { trigger?: unknown; playlists?: Step; news?: Step; agenda?: Step };

function problemsOf(summary: Summary) {
  const agenda = summary.agenda?.ok ? summary.agenda.value ?? {} : {};
  return [...new Set([
    ...(summary.playlists?.ok ? names(summary.playlists.value?.failedSources) : summary.playlists ? ["YouTube"] : []),
    ...(summary.news?.ok ? names(summary.news.value?.failedSources) : summary.news ? ["News"] : []),
    ...(summary.agenda?.ok ? names(agenda.unavailable) : summary.agenda ? ["Agenda"] : []),
  ])];
}

const numberOf = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : 0;

/** The latest automatic search, with the last runs as a short history. */
export async function loadAutomationRun(db: AdminDatabase): Promise<AutomationRun | null> {
  const { data, error } = await db.from("automation_runs").select("finished_at, summary").eq("job", "discover_content")
    .order("started_at", { ascending: false }).limit(10);
  if (error) throw new Error("database_error");
  if (!data?.length) return null;

  const history: RunEntry[] = data.map((row) => {
    const summary = (row.summary ?? {}) as Summary;
    return {
      finishedAt: row.finished_at ?? null,
      trigger: summary.trigger === "manual" ? "manual" : "schedule",
      newVideos: summary.playlists?.ok ? numberOf(summary.playlists.value?.newVideos) : 0,
      newNews: summary.news?.ok ? numberOf(summary.news.value?.added) : 0,
      agendaSuggestions: summary.agenda?.ok ? numberOf(summary.agenda.value?.newSuggestions) : 0,
      problems: problemsOf(summary),
    };
  });

  const latest = (data[0].summary ?? {}) as Summary;
  const agenda = latest.agenda?.ok ? latest.agenda.value ?? {} : {};
  const examples = Array.isArray(agenda.examples) ? agenda.examples as { title?: unknown; startsOn?: unknown }[] : [];
  const agendaItems = await pendingAgendaItems(db, agenda.items);

  return {
    finishedAt: data[0].finished_at ?? null,
    problems: history[0].problems,
    // Runs recorded before the details were stored only have a count.
    agendaSuggestions: Array.isArray(agenda.items) ? agendaItems.length : history[0].agendaSuggestions,
    agendaItems,
    agendaAuto: {
      saved: numberOf(agenda.saved),
      timesConfirmed: numberOf(agenda.timesConfirmed),
      completed: numberOf(agenda.completed),
    },
    agendaExamples: examples
      .filter((item) => typeof item.title === "string" && item.title)
      .map((item) => ({ title: item.title as string, startsOn: typeof item.startsOn === "string" ? item.startsOn : null })),
    history,
  };
}

/**
 * Agenda items stored by the latest automatic search, minus the ones saved
 * since then. Every item is validated again, as it came from a stored run.
 */
async function pendingAgendaItems(db: AdminDatabase, value: unknown): Promise<AgendaFound[]> {
  if (!Array.isArray(value)) return [];
  const items: AgendaFound[] = [];
  for (const entry of value.slice(0, 100)) {
    const record = entry && typeof entry === "object" ? entry as { fields?: unknown; sourceId?: unknown } : null;
    const parsed = parseEvent(record?.fields && typeof record.fields === "object" ? record.fields as Record<string, unknown> : null);
    if (!parsed.ok || !parsed.fields.starts_on) continue;
    // Keep the fields as the search produced them: saving parses them again.
    items.push({ fields: { ...(record!.fields as EventFields), slug: parsed.fields.slug }, ...(typeof record?.sourceId === "string" ? { sourceId: record.sourceId } : {}) });
  }
  if (!items.length) return [];
  const { data, error } = await db.from("agenda_events").select("slug").in("slug", items.map((item) => item.fields.slug));
  if (error) throw new Error("database_error");
  const saved = new Set((data ?? []).map((row) => row.slug as string));
  return items.filter((item) => !saved.has(item.fields.slug));
}

/**
 * Videos from the registered sources that are not in the archive yet: "new"
 * ones found by the daily search, or "seen" ones recorded on the first scan
 * of each source (older videos that were never imported).
 */
export async function loadDiscoveredVideos(db: AdminDatabase, status: "new" | "seen" = "new"): Promise<DiscoveredVideo[]> {
  const { data, error } = await db.from("watch_import_discoveries")
    .select("source_id, youtube_video_id, title, thumbnail_url, first_seen_at, playlist_added_at, watch_import_sources(name, default_collection_id, default_era_id, is_active)")
    .eq("status", status).order(status === "new" ? "first_seen_at" : "playlist_added_at", { ascending: false, nullsFirst: false })
    .limit(300);
  if (error) throw new Error("database_error");

  const rows = (data ?? []) as unknown as {
    source_id: string; youtube_video_id: string; title: string; thumbnail_url: string | null; first_seen_at: string;
    playlist_added_at: string | null;
    watch_import_sources: SourceInfo | SourceInfo[] | null;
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
    // Importing goes through the source, which must still be active.
    if (source && !source.is_active) continue;
    videos.push({
      sourceId: row.source_id,
      sourceName: source?.name ?? "YouTube",
      defaultCollectionId: source?.default_collection_id ?? null,
      defaultEraId: source?.default_era_id ?? null,
      youtubeVideoId: row.youtube_video_id,
      title: row.title,
      thumbnailUrl: row.thumbnail_url,
      firstSeenAt: row.first_seen_at,
      addedAt: row.playlist_added_at,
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

export async function loadNewsReview(db: AdminDatabase) {
  const [pending, accepted, sources] = await Promise.all([
    db.from("editorial_candidates").select("*", { count: "exact" })
      .eq("kind", "news").in("status", ["pending", "in_review"])
      .order("source_published_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).order("id")
      .range(0, NEWS_REVIEW_LIMIT - 1),
    db.from("editorial_candidates").select("*")
      .eq("kind", "news").eq("status", "accepted").is("draft_news_id", null)
      .order("updated_at", { ascending: false }).limit(20),
    db.from("editorial_sources").select("id, name"),
  ]);
  if (pending.error || accepted.error || sources.error) throw new Error("database_error");
  return {
    pending: (pending.data ?? []) as Candidate[],
    total: pending.count ?? 0,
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
export async function loadReviewWorkspace(db: Db) {
  const [run, videos, backlog, catalog, news, events, alerts, [acceptedWithoutDraft, draftVideos, draftNews, draftEvents]] = await Promise.all([
    loadAutomationRun(db),
    loadDiscoveredVideos(db),
    loadDiscoveredVideos(db, "seen"),
    loadReviewCatalog(db),
    loadNewsReview(db),
    loadDraftEvents(db),
    loadPlaybackAlerts(db),
    loadCountQueries(db),
  ]);
  const counts: ReviewCounts = {
    videos: videos.length, news: news.total, acceptedWithoutDraft, alerts: alerts.total,
    draftVideos, draftNews, draftEvents, agenda: run?.agendaSuggestions ?? 0,
  };
  return { run, counts, videos, backlog, catalog, news, events, alerts: alerts.alerts };
}
