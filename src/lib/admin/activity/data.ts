import "server-only";

import type { AdminDatabase } from "@/lib/admin/news/queries";

import { groupEntries, type ActivityActor, type ActivityArea, type ActivityEntry } from "./groups";

export type { ActivityArea, ActivityGroup } from "./groups";

export const ACTIVITY_DAYS = [1, 7, 30] as const;
const LIMIT = 1500;

const FIELD_LABELS: Record<string, string> = {
  title: "title", title_pt: "title", title_en: "title", description: "description", summary_pt: "summary", summary_en: "summary",
  body_pt: "text", body_en: "text", era: "era", era_id: "era", status: "status", is_featured: "featured", published_at: "date",
  starts_on: "date", ends_on: "date", starts_at: "time", ends_at: "time", youtube_video_id: "YouTube link", source_url: "source",
  source_name: "source", thumbnail_url: "image", cover_image_url: "image", slug: "address", is_active: "active",
  title_filter: "title filter", default_collection_id: "default collection", default_era_id: "default era", name: "name",
  show_on_profile: "profile", location: "place", venue_name: "place", category: "category", event_status: "event status",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft", in_review: "In review", approved: "Approved", rejected: "Rejected", published: "Published", archived: "Archived",
  pending: "Pending", accepted: "Accepted", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled",
  postponed: "Postponed", rescheduled: "Rescheduled", duplicate: "Duplicate",
};

const status = (value: string | null) => (value ? STATUS_LABELS[value] ?? value : "—");

function fieldsOf(values: string[] | null | undefined) {
  return [...new Set((values ?? []).map((field) => FIELD_LABELS[field]).filter(Boolean))];
}

type ArchiveRow = {
  created_at: string; actor_id: string | null; entity_type: string; entity_id: string; related_id: string | null;
  action: string; label: string | null; changed_fields: string[]; previous_status: string | null; new_status: string | null;
};
type EditorialRow = {
  created_at: string; actor_id: string | null; entity_type: string; entity_id: string; action: string;
  previous_status: string | null; new_status: string | null; previous_event_status: string | null; new_event_status: string | null;
  previous_event_starts_on: string | null; new_event_starts_on: string | null;
};
type RunRow = { started_at: string; finished_at: string | null; summary: Record<string, unknown> | null };

const ARCHIVE_ACTIONS: Record<string, Record<string, string>> = {
  video: { created: "Video added", updated: "Video edited", status_changed: "Video status changed", deleted: "Video deleted" },
  video_collection: { linked: "Video added to collection", unlinked: "Video removed from collection", updated: "Video order changed" },
  video_member: { linked: "Member linked to video", unlinked: "Member removed from video", updated: "Member profile setting changed" },
  era: { created: "Era created", updated: "Era edited", status_changed: "Era edited", deleted: "Era deleted" },
  import_source: { created: "Import source added", updated: "Import source edited", status_changed: "Import source edited", deleted: "Import source removed" },
};

const EDITORIAL_ACTIONS: Record<string, Record<string, string>> = {
  news: { created: "News created", updated: "News edited", status_changed: "News status changed", deleted: "News deleted" },
  event: { created: "Event created", updated: "Event edited", status_changed: "Event status changed", deleted: "Event deleted" },
  source: { created: "Source added", updated: "Source edited", status_changed: "Source edited", deleted: "Source removed" },
  candidate: { created: "Suggestion found", updated: "Suggestion edited", status_changed: "Suggestion reviewed", deleted: "Suggestion removed" },
};

function numberOf(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export async function loadActivity(db: AdminDatabase, userId: string, days: number, now = new Date()) {
  const since = new Date(now.getTime() - days * 86_400_000).toISOString();
  const [archive, editorial, runs, members, collections] = await Promise.all([
    db.from("archive_activity_log").select("created_at,actor_id,entity_type,entity_id,related_id,action,label,changed_fields,previous_status,new_status")
      .gte("created_at", since).order("created_at", { ascending: false }).limit(LIMIT),
    db.from("editorial_audit_log").select("created_at,actor_id,entity_type,entity_id,action,previous_status,new_status,previous_event_status,new_event_status,previous_event_starts_on,new_event_starts_on")
      .gte("created_at", since).order("created_at", { ascending: false }).limit(LIMIT),
    db.from("automation_runs").select("started_at,finished_at,summary").eq("job", "discover_content").gte("started_at", since).order("started_at", { ascending: false }).limit(100),
    db.from("members").select("id,name"),
    db.from("watch_collections").select("id,title"),
  ]);
  // The archive log only exists after its migration; without it the page still shows the rest.
  if (editorial.error || runs.error) throw new Error("database_error");

  const editorialRows = (editorial.data ?? []) as EditorialRow[];
  const ids = (type: string) => [...new Set(editorialRows.filter((row) => row.entity_type === type).map((row) => row.entity_id))];
  const [news, events, sources, candidates] = await Promise.all([
    ids("news").length ? db.from("news_articles").select("id,title_pt,title_en").in("id", ids("news")) : Promise.resolve({ data: [] }),
    ids("event").length ? db.from("agenda_events").select("id,title_pt,title_en").in("id", ids("event")) : Promise.resolve({ data: [] }),
    ids("source").length ? db.from("editorial_sources").select("id,name").in("id", ids("source")) : Promise.resolve({ data: [] }),
    ids("candidate").length ? db.from("editorial_candidates").select("id,original_title").in("id", ids("candidate").slice(0, 300)) : Promise.resolve({ data: [] }),
  ]);
  const titles = new Map<string, string>();
  for (const row of (news.data ?? []) as { id: string; title_pt: string | null; title_en: string | null }[]) titles.set(row.id, row.title_pt || row.title_en || "");
  for (const row of (events.data ?? []) as { id: string; title_pt: string | null; title_en: string | null }[]) titles.set(row.id, row.title_pt || row.title_en || "");
  for (const row of (sources.data ?? []) as { id: string; name: string }[]) titles.set(row.id, row.name);
  for (const row of (candidates.data ?? []) as { id: string; original_title: string | null }[]) titles.set(row.id, row.original_title ?? "");
  const memberName = new Map(((members.data ?? []) as { id: string; name: string }[]).map((row) => [row.id, row.name]));
  const collectionName = new Map(((collections.data ?? []) as { id: string; title: string }[]).map((row) => [row.id, row.title]));

  const actorOf = (id: string | null): ActivityActor => (id === null ? "automatic" : id === userId ? "you" : "other");
  const entries: ActivityEntry[] = [];

  for (const row of (archive.error ? [] : archive.data ?? []) as ArchiveRow[]) {
    const action = ARCHIVE_ACTIONS[row.entity_type]?.[row.action];
    if (!action) continue;
    const details: string[] = [];
    if (row.action === "status_changed" && row.entity_type === "video") details.push(`${status(row.previous_status)} → ${status(row.new_status)}`);
    else if (row.action === "updated") details.push(...fieldsOf(row.changed_fields));
    if (row.entity_type === "video_member" && row.related_id) details.push(memberName.get(row.related_id) ?? "");
    if (row.entity_type === "video_collection" && row.related_id) details.push(collectionName.get(row.related_id) ?? "");
    const isVideo = row.entity_type.startsWith("video");
    entries.push({
      at: row.created_at,
      area: row.entity_type === "import_source" ? "sources" : "videos",
      actor: actorOf(row.actor_id),
      action,
      label: row.label ?? "",
      href: isVideo && row.action !== "deleted" ? `/admin/videos/${row.entity_id}/edit` : row.entity_type === "era" ? "/admin/eras" : row.entity_type === "import_source" ? "/admin/import" : null,
      details: details.filter(Boolean),
    });
  }

  for (const row of editorialRows) {
    const action = EDITORIAL_ACTIONS[row.entity_type]?.[row.action];
    if (!action) continue;
    const details: string[] = [];
    if (row.previous_status !== row.new_status && row.action === "status_changed") details.push(`${status(row.previous_status)} → ${status(row.new_status)}`);
    if (row.previous_event_status !== row.new_event_status && row.previous_event_status) details.push(`${status(row.previous_event_status)} → ${status(row.new_event_status)}`);
    if (row.previous_event_starts_on !== row.new_event_starts_on && row.previous_event_starts_on) details.push(`${row.previous_event_starts_on} → ${row.new_event_starts_on ?? "—"}`);
    const area: ActivityArea = row.entity_type === "event" ? "agenda" : row.entity_type === "source" ? "sources" : row.entity_type === "candidate" ? "automation" : "news";
    entries.push({
      at: row.created_at,
      area,
      actor: actorOf(row.actor_id),
      action,
      label: titles.get(row.entity_id) ?? "",
      href: row.action === "deleted" ? null
        : row.entity_type === "news" ? `/admin/news?edit=${row.entity_id}`
        : row.entity_type === "event" ? `/admin/schedule?edit=${row.entity_id}`
        : row.entity_type === "candidate" ? "/admin/review?tab=news" : "/admin/editorial",
      details,
    });
  }

  for (const run of (runs.data ?? []) as RunRow[]) {
    const summary = run.summary ?? {};
    const step = (name: string) => (summary[name] as { ok?: boolean; value?: Record<string, unknown> } | undefined);
    const manual = summary.trigger === "manual";
    entries.push({
      at: run.finished_at ?? run.started_at,
      area: "automation",
      actor: manual ? "you" : "automatic",
      action: manual ? "Automatic search run manually" : "Daily automatic search",
      label: "",
      href: "/admin/review",
      details: [
        `${numberOf(step("playlists")?.value?.newVideos)} videos`,
        `${numberOf(step("news")?.value?.added)} news`,
        `${numberOf(step("agenda")?.value?.newSuggestions)} agenda`,
      ],
    });
  }

  entries.sort((a, b) => b.at.localeCompare(a.at));
  return { groups: groupEntries(entries), archiveReady: !archive.error, since };
}
