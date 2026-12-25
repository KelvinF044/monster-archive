import { NextRequest, NextResponse } from "next/server";

import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { runContentDiscovery } from "@/lib/automation/discover-content";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;
// Runs in Washington (iad1), not the project's São Paulo region: Billboard
// Brasil answers HTTP 403 to requests from gru1 (see the editorial discover
// route). Keep this a literal: Next reads it at build time.
export const preferredRegion = "iad1";

/** Minimum gap between runs, to protect the YouTube and AI quotas. */
const COOLDOWN_MS = 10 * 60_000;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** "Run now" from the review inbox: same search as the daily schedule. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  let db: ReturnType<typeof createServiceClient>;
  try {
    db = createServiceClient();
  } catch {
    return reply({ error: "not_configured" }, 503);
  }

  const { data: last, error } = await db.from("automation_runs").select("started_at")
    .eq("job", "discover_content").order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (error) return reply({ error: "database_error" }, 500);
  const wait = last ? new Date(last.started_at).getTime() + COOLDOWN_MS - Date.now() : 0;
  if (wait > 0) return reply({ error: "cooldown", retryInMinutes: Math.ceil(wait / 60_000) }, 429);

  const summary = await runContentDiscovery(db, "manual");
  return reply({ ok: true, summary });
}
