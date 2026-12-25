import { NextRequest, NextResponse } from "next/server";

import { runContentDiscovery } from "@/lib/automation/discover-content";
import { cronAuthorized } from "@/lib/automation/cron-auth";
import { createServiceClient } from "@/lib/supabase/service";
import { translateMissing, translationToken } from "@/lib/translations/run";

export const maxDuration = 60;
// Runs in Washington (iad1), not the project's São Paulo region: Billboard
// Brasil answers HTTP 403 to requests from gru1 (see the editorial discover
// route). Keep this a literal: Next reads it at build time.
export const preferredRegion = "iad1";

/** Scheduled discovery: every hour from the database (pg_cron), daily Vercel cron and GitHub Actions as fallbacks. */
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

  const started = Date.now();
  const summary = await runContentDiscovery(db, "schedule");
  // Korean and Japanese (beta) texts of what was published since the last hour, in the time that is left.
  const translations = await translateMissing(db, translationToken(request.headers.get("x-vercel-oidc-token")), { until: started + 56_000, limit: 24 })
    .catch((error) => ({ error: error instanceof Error ? error.message : "unknown" }));
  return NextResponse.json({ ok: true, ...summary, translations });
}
