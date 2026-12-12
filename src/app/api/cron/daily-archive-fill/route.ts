import { NextRequest, NextResponse } from "next/server";

import { fillEmptyDays } from "@/app/games/daily-archive/schedule";
import { createServiceClient } from "@/lib/supabase/service";

/** Daily job (see vercel.json): makes sure the next 30 days of the Daily Archive have a round. */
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

  const result = await fillEmptyDays(db, 30);
  return NextResponse.json({ ok: !result.error, ...result }, { status: result.error ? 500 : 200 });
}
