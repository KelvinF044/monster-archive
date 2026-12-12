import { NextRequest, NextResponse } from "next/server";

import { syncSpotifyCharts } from "@/lib/charts/spotify-sync";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

/**
 * Spotify numbers from kworb. Daily Vercel cron at 9h (Brasília) plus a
 * GitHub Action every 30 minutes until 23h: once a new kworb day is saved,
 * the next calls of the same day return "skipped" without fetching anything.
 */
export async function GET(request: NextRequest) {
  const allowed = [process.env.CRON_SECRET, process.env.DISCOVERY_TRIGGER_SECRET].filter(Boolean);
  const header = request.headers.get("authorization");
  if (!allowed.length || !allowed.some((secret) => header === `Bearer ${secret}`)) {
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
