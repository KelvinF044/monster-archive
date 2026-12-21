import { NextRequest, NextResponse } from "next/server";

import { runContentDiscovery } from "@/lib/automation/discover-content";
import { cronAuthorized } from "@/lib/automation/cron-auth";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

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

  const summary = await runContentDiscovery(db, "schedule");
  return NextResponse.json({ ok: true, ...summary });
}
