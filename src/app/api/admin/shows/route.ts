import { NextRequest, NextResponse } from "next/server";

import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { GUIDE_COLUMNS, WATCH_LINK_COLUMNS, toShowGuide, toWatchLink } from "@/lib/shows/data";
import { optionalText, optionalUrl, readGuide, setlistLines, text } from "@/lib/shows/form";
import { isHttps } from "@/lib/shows/model";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Show guides (texts, publish, setlist of each night) and the "Where to watch" links of an event. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 80_000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;

  switch (input.action) {
    case "save": {
      if (!isUuid(input.id)) return reply({ error: "invalid_request" }, 400);
      const guide = readGuide(input);
      if ("invalid" in guide) return reply({ error: "invalid_guide", part: guide.invalid }, 400);
      const { data, error } = await db.from("show_guides").update({ ...guide.row, updated_at: new Date().toISOString() }).eq("id", input.id).select(GUIDE_COLUMNS).single();
      return error || !data ? reply({ error: "database_error" }, 500) : reply({ ok: true, guide: toShowGuide(data as never) });
    }
    case "publish": {
      if (!isUuid(input.id) || typeof input.published !== "boolean") return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("show_guides").update({ is_published: input.published, updated_at: new Date().toISOString() }).eq("id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    case "setlist": {
      const setlist = setlistLines(input.setlist);
      const source = optionalUrl(input.sourceUrl);
      if (!isUuid(input.eventId) || !setlist || source === undefined || (setlist.length > 0 && !source)) return reply({ error: "invalid_request" }, 400);
      const { data, error } = await db.from("show_guide_dates").update({ setlist, setlist_source_url: source }).eq("event_id", input.eventId).select("event_id");
      return error || !data?.length ? reply({ error: "database_error" }, 500) : reply({ ok: true, setlist, sourceUrl: source });
    }
    case "watch_links": {
      if (!isUuid(input.eventId)) return reply({ error: "invalid_request" }, 400);
      const { data, error } = await db.from("event_watch_links").select(WATCH_LINK_COLUMNS).eq("event_id", input.eventId).order("sort_order").order("created_at");
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true, links: (data ?? []).map((row) => toWatchLink(row as never)) });
    }
    case "add_watch_link": {
      const label = text(input.label), url = text(input.url);
      const notePt = optionalText(input.notePt, 200), noteEn = optionalText(input.noteEn, 200);
      if (!isUuid(input.eventId) || !label || label.length > 80 || !isHttps(url) || notePt === undefined || noteEn === undefined) return reply({ error: "invalid_request" }, 400);
      const { data, error } = await db.from("event_watch_links").insert({ event_id: input.eventId, label, url, note_pt: notePt, note_en: noteEn }).select(WATCH_LINK_COLUMNS).single();
      if (error?.code === "23505") return reply({ error: "duplicate_link" }, 409);
      return error || !data ? reply({ error: "database_error" }, 500) : reply({ ok: true, link: toWatchLink(data as never) });
    }
    case "remove_watch_link": {
      if (!isUuid(input.id)) return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("event_watch_links").delete().eq("id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
