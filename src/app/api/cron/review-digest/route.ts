import { NextRequest, NextResponse } from "next/server";

import { sendReviewDigest } from "@/lib/automation/review-digest";
import { createServiceClient } from "@/lib/supabase/service";

export const maxDuration = 30;

/** Daily job (see vercel.json, 11:00 UTC = 8h in Brasília): e-mails the admin what is waiting for review. */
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

  try {
    const result = await sendReviewDigest(db);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Review digest failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, error: "database_error" }, { status: 500 });
  }
}
