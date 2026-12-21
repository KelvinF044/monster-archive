import { NextRequest, NextResponse } from "next/server";

import { syncSpotifyCharts } from "@/lib/charts/spotify-sync";
import { cronAuthorized } from "@/lib/automation/cron-auth";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

/**
 * Spotify numbers from kworb. Every 30 minutes from 9h to 23h30 (Brasília) from the database (pg_cron),
 * with the daily Vercel cron and a GitHub Action as fallbacks: once a new kworb day is saved,
 * the next calls of the same day return "skipped" without fetching anything.
 */
export async function GET(request: NextRequest) {
  if (!cronAuthorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let db: ReturnType<typeof createServiceClient>;
  try {
    db = createServiceClient();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Supabase service configuration is missing." }, { status: 503 });
  }

  const startedAt = new Date().toISOString();
  const result = await syncSpotifyCharts(db);
  if (result.status !== "skipped") {
    const { error } = await db.from("automation_runs").insert({ job: "spotify_charts", started_at: startedAt, finished_at: new Date().toISOString(), summary: { trigger: "schedule", ...result } });
    if (error) console.error("Could not record the Spotify charts run:", error.message);
  }
  return NextResponse.json({ ok: result.status !== "failed", ...result }, { status: result.status === "failed" ? 502 : 200 });
}
