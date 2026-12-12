import { NextRequest, NextResponse } from "next/server";

import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Marks a view milestone as used (turned into news) or dismissed. */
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
  const milestone = Number(input?.milestone);
  const status = input?.status;
  if (!input || !isUuid(input.videoId) || !Number.isSafeInteger(milestone) || milestone <= 0 || (status !== "used" && status !== "dismissed" && status !== "new")) {
    return reply({ error: "invalid_request" }, 400);
  }

  const { data, error } = await admin.supabase.from("watch_video_milestones")
    .update({ status }).eq("video_id", input.videoId).eq("milestone", milestone).select("milestone");
  if (error) return reply({ error: "database_error" }, 500);
  return reply({ updated: data?.length ?? 0 });
}
