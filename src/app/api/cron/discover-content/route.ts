import { NextRequest, NextResponse } from "next/server";

import { runContentDiscovery } from "@/lib/automation/discover-content";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 60;

/** Scheduled daily discovery (see vercel.json). */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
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
