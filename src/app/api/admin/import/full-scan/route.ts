import { NextRequest, NextResponse } from "next/server";

import { scanFullSource } from "@/lib/admin/import/full-scan";
import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * "Read the full catalog" of one video source: every upload, not only the
 * newest. Missing videos are listed in the review inbox; nothing is imported.
 */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return reply({ error: "not_configured" }, 503);

  const input = readObject(await request.json().catch(() => null));
  if (!input || !isUuid(input.sourceId)) return reply({ error: "invalid_request" }, 400);

  const { data: source, error } = await admin.supabase.from("watch_import_sources")
    .select("id, playlist_id, title_filter").eq("id", input.sourceId).eq("is_active", true).maybeSingle();
  if (error) return reply({ error: "database_error" }, 500);
  if (!source) return reply({ error: "not_found" }, 404);

  // Administrators can only update discoveries; adding new ones is done by the
  // server, as in the scheduled search, after the administrator check above.
  let db: ReturnType<typeof createServiceClient>;
  try {
    db = createServiceClient();
  } catch {
    return reply({ error: "not_configured" }, 503);
  }

  try {
    const summary = await scanFullSource(db, apiKey, source, {
      ignoreFilter: input.ignoreFilter === true,
      deadline: Date.now() + 50_000,
    });
    return reply({ ok: true, summary });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "";
    return reply({ error: message === "timeout" ? "timeout" : message.startsWith("youtube_error") ? "youtube_error" : "database_error" }, 502);
  }
}
