import { NextRequest, NextResponse } from "next/server";

import { readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { syncSpotifyCharts } from "@/lib/charts/spotify-sync";

export const maxDuration = 60;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const isSpotifyId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9]{10,40}$/.test(value);
const isUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);

/**
 * Status > Charts curation: album of each track, era of each album, hide an
 * item, confirm the site's suggestions, or read kworb now.
 */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 2000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;
  const now = new Date().toISOString();

  switch (input.action) {
    case "track": {
      if (!isSpotifyId(input.id) || (input.albumId !== null && !isSpotifyId(input.albumId)) || typeof input.hidden !== "boolean") return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("spotify_tracks").update({
        album_id: input.albumId,
        album_status: input.albumId ? "confirmed" : "none",
        is_hidden: input.hidden,
        updated_at: now,
      }).eq("spotify_id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    case "confirm_all": {
      const { data, error } = await db.from("spotify_tracks").update({ album_status: "confirmed", updated_at: now })
        .eq("album_status", "suggested").not("album_id", "is", null).select("spotify_id");
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true, confirmed: data?.length ?? 0 });
    }
    case "album": {
      if (!isSpotifyId(input.id) || (input.eraId !== null && !isUuid(input.eraId)) || typeof input.hidden !== "boolean") return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("spotify_albums").update({ era_id: input.eraId, is_hidden: input.hidden, updated_at: now }).eq("spotify_id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    case "run": {
      const result = await syncSpotifyCharts(db, { force: true });
      return reply(result, result.status === "failed" ? 502 : 200);
    }
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
