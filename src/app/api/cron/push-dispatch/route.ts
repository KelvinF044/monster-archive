import { NextRequest, NextResponse } from "next/server";

import { runPushDispatch } from "@/lib/push/dispatch";
import { pushConfigured } from "@/lib/push/send";

/**
 * Sends the app notifications that are due (new videos/news, events starting soon, birthdays,
 * Daily Archive). Called every 15 minutes by the GitHub workflow "App notifications".
 * Each notification is sent once, ever: the database keeps a record of what went out.
 */
export async function GET(request: NextRequest) {
  const allowed = [process.env.CRON_SECRET, process.env.DISCOVERY_TRIGGER_SECRET, process.env.PUSH_DISPATCH_KEY].filter(Boolean);
  const header = request.headers.get("authorization");
  if (!allowed.some((secret) => header === `Bearer ${secret}`)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!pushConfigured()) {
    return NextResponse.json({ error: "VAPID keys are not configured." }, { status: 503 });
  }
  try {
    const sent = await runPushDispatch();
    return NextResponse.json({ ok: true, sent });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Push dispatch failed." }, { status: 500 });
  }
}
