import { NextRequest, NextResponse } from "next/server";

import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { buildDigest, renderDigest, sendReviewDigestTest } from "@/lib/automation/review-digest";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 30;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function service() {
  try {
    return createServiceClient();
  } catch {
    return null;
  }
}

/** Admin: see the daily e-mail as it would look right now. */
export async function GET() {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  const db = service();
  if (!db) return reply({ error: "not_configured" }, 503);
  const now = new Date();
  const content = await buildDigest(db, now);
  return new NextResponse(renderDigest(content.lines, content.groups, content.backlog, content.broken, now, content.traffic), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Admin: send the daily e-mail now, as a test (does not replace the 8h e-mail). */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);
  const db = service();
  if (!db) return reply({ error: "not_configured" }, 503);

  const result = await sendReviewDigestTest(db);
  if (result !== "sent") return reply({ error: result }, result === "not_configured" ? 503 : 502);
  return reply({ ok: true });
}
