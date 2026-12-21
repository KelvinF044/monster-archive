import { NextRequest, NextResponse } from "next/server";

import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

const MAX_ITEMS = 100;
const youtubeId = /^[A-Za-z0-9_-]{11}$/;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Bulk decisions from the admin review inbox. Only items that are still
 * waiting for review are changed, so a stale screen never overrides a
 * decision taken elsewhere.
 */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 20000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);

  if (input.action === "dismiss_videos") {
    const items = Array.isArray(input.items) ? input.items : null;
    if (!items?.length || items.length > MAX_ITEMS) return reply({ error: "invalid_request" }, 400);
    const bySource = new Map<string, string[]>();
    for (const item of items) {
      const value = readObject(item);
      if (!value || !isUuid(value.sourceId) || typeof value.videoId !== "string" || !youtubeId.test(value.videoId)) {
        return reply({ error: "invalid_request" }, 400);
      }
      bySource.set(value.sourceId, [...(bySource.get(value.sourceId) ?? []), value.videoId]);
    }
    let updated = 0;
    for (const [sourceId, videoIds] of bySource) {
      const { data, error } = await admin.supabase.from("watch_import_discoveries")
        .update({ status: "dismissed" }).eq("source_id", sourceId).in("youtube_video_id", videoIds).in("status", ["new", "seen"])
        .select("youtube_video_id");
      if (error) return reply({ error: "database_error" }, 500);
      updated += data?.length ?? 0;
    }
    return reply({ updated });
  }

  if (input.action === "curate_news") {
    const ids = Array.isArray(input.ids) ? input.ids : null;
    if (!ids?.length || ids.length > MAX_ITEMS || !ids.every(isUuid)) return reply({ error: "invalid_request" }, 400);
    if (input.status !== "accepted" && input.status !== "rejected") return reply({ error: "invalid_request" }, 400);
    const { data, error } = await admin.supabase.from("editorial_candidates")
      .update({ status: input.status, duplicate_of_id: null })
      .in("id", ids).eq("kind", "news").in("status", ["pending", "in_review"])
      .select("id");
    if (error) return reply({ error: "database_error" }, 500);
    return reply({ updated: data?.length ?? 0 });
  }

  // Undo an automatic archive: the item goes back to the queue and stays until someone decides.
  if (input.action === "restore_news") {
    const ids = Array.isArray(input.ids) ? input.ids : null;
    if (!ids?.length || ids.length > MAX_ITEMS || !ids.every(isUuid)) return reply({ error: "invalid_request" }, 400);
    const { data, error } = await admin.supabase.from("editorial_candidates")
      .update({ status: "pending", auto_archive_reason: null })
      .in("id", ids).eq("kind", "news").eq("status", "rejected").not("auto_archive_reason", "is", null)
      .select("id");
    if (error) return reply({ error: "database_error" }, 500);
    return reply({ updated: data?.length ?? 0 });
  }

  // "Noted" on regional restrictions: nothing can be fixed, so the alert goes quiet (or returns, with noted = false).
  if (input.action === "note_alerts") {
    const ids = Array.isArray(input.ids) ? input.ids : null;
    if (!ids?.length || ids.length > MAX_ITEMS || !ids.every(isUuid) || typeof input.noted !== "boolean") return reply({ error: "invalid_request" }, 400);
    const { data, error } = await admin.supabase.from("watch_playback_checks")
      .update({ acknowledged_reason: input.noted ? "regional_restriction" : null })
      .in("video_id", ids).eq("reason", "regional_restriction").select("video_id");
    if (error) return reply({ error: "database_error" }, 500);
    return reply({ updated: data?.length ?? 0 });
  }

  return reply({ error: "invalid_request" }, 400);
}
