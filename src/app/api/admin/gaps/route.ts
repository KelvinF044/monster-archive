import { NextRequest, NextResponse } from "next/server";

import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

const MAX_ITEMS = 300;

const LINKS = {
  event_video: { table: "agenda_event_videos", parent: "event_id", target: "video_id" },
  event_article: { table: "agenda_event_articles", parent: "event_id", target: "article_id" },
  event_member: { table: "agenda_event_members", parent: "event_id", target: "member_id" },
  article_member: { table: "news_article_members", parent: "article_id", target: "member_id" },
  video_member: { table: "watch_video_members", parent: "video_id", target: "member_id" },
} as const;
type LinkKind = keyof typeof LINKS;
const isLinkKind = (value: unknown): value is LinkKind => typeof value === "string" && value in LINKS;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const uuidList = (value: unknown) =>
  Array.isArray(value) && value.length > 0 && value.length <= MAX_ITEMS && value.every(isUuid) ? (value as string[]) : null;

/**
 * Fixes from the gaps panel: link events, news, videos and members, fill a
 * missing era, and mark past events as completed. Nothing is overwritten:
 * eras are only set where none exists, and links are only added.
 */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 60000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;

  if (input.action === "complete_events") {
    const ids = uuidList(input.ids);
    if (!ids) return reply({ error: "invalid_request" }, 400);
    const today = new Date().toISOString().slice(0, 10);
    const { data: rows, error } = await db.from("agenda_events").select("id,starts_on,ends_on")
      .in("id", ids).eq("status", "published").eq("event_status", "confirmed");
    if (error) return reply({ error: "database_error" }, 500);
    const past = (rows ?? []).filter((row) => (row.ends_on ?? row.starts_on) && (row.ends_on ?? row.starts_on) < today).map((row) => row.id);
    let updated = 0;
    for (const id of past) {
      const result = await db.from("agenda_events").update({ event_status: "completed" })
        .eq("id", id).eq("status", "published").eq("event_status", "confirmed").select("id");
      if (result.error) return reply({ error: "database_error", updated }, 500);
      updated += result.data?.length ?? 0;
    }
    return reply({ updated });
  }

  if (input.action === "set_era") {
    const ids = uuidList(input.ids);
    if (!ids || !isUuid(input.eraId) || (input.kind !== "event" && input.kind !== "article")) return reply({ error: "invalid_request" }, 400);
    const era = await db.from("watch_eras").select("id").eq("id", input.eraId).eq("is_active", true).maybeSingle();
    if (era.error) return reply({ error: "database_error" }, 500);
    if (!era.data) return reply({ error: "invalid_relation" }, 400);
    const table = input.kind === "event" ? "agenda_events" : "news_articles";
    const { data, error } = await db.from(table).update({ era_id: era.data.id }).in("id", ids).is("era_id", null).select("id");
    if (error) return reply({ error: "database_error" }, 500);
    return reply({ updated: data?.length ?? 0 });
  }

  if (input.action === "link") {
    const items = Array.isArray(input.items) && input.items.length > 0 && input.items.length <= MAX_ITEMS ? input.items : null;
    if (!items) return reply({ error: "invalid_request" }, 400);
    const grouped = new Map<LinkKind, Record<string, string | boolean>[]>();
    for (const item of items) {
      const value = readObject(item);
      if (!value || !isLinkKind(value.kind) || !isUuid(value.parentId) || !isUuid(value.targetId)) return reply({ error: "invalid_request" }, 400);
      const link = LINKS[value.kind];
      grouped.set(value.kind, [...(grouped.get(value.kind) ?? []), { [link.parent]: value.parentId, [link.target]: value.targetId }]);
    }
    // As in the video form: a video with only 1 or 2 members also shows on their profiles.
    const videoRows = grouped.get("video_member");
    if (videoRows) {
      const perVideo = new Map<string, number>();
      for (const row of videoRows) perVideo.set(String(row.video_id), (perVideo.get(String(row.video_id)) ?? 0) + 1);
      grouped.set("video_member", videoRows.map((row) => ({ ...row, show_on_profile: (perVideo.get(String(row.video_id)) ?? 0) <= 2 })));
    }
    let created = 0;
    for (const [kind, rows] of grouped) {
      const link = LINKS[kind];
      const { data, error } = await db.from(link.table)
        .upsert(rows, { onConflict: `${link.parent},${link.target}`, ignoreDuplicates: true })
        .select(link.parent);
      if (error) return reply({ error: error.code === "23503" ? "invalid_relation" : "database_error", created }, error.code === "23503" ? 400 : 500);
      created += data?.length ?? 0;
    }
    return reply({ created });
  }

  return reply({ error: "invalid_request" }, 400);
}
