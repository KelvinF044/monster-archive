import { NextRequest, NextResponse } from "next/server";

import { runContentDiscovery } from "@/lib/automation/discover-content";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;
// Runs in Washington (iad1), not the project's São Paulo region: Billboard
// Brasil answers HTTP 403 to requests from gru1 (see the editorial discover
// route). Keep this a literal: Next reads it at build time.
export const preferredRegion = "iad1";

/** Scheduled discovery: daily Vercel cron (vercel.json) and every 3 hours from GitHub Actions. */
export async function GET(request: NextRequest) {
  // Vercel Cron (daily) uses CRON_SECRET; the GitHub workflow that runs the
  // search every 3 hours uses its own DISCOVERY_TRIGGER_SECRET.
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

  const summary = await runContentDiscovery(db, "schedule");
  return NextResponse.json({ ok: true, ...summary });
}
