import { NextRequest, NextResponse } from "next/server";

import { isPushEndpoint, pushConfigured, sendPush } from "@/lib/push/send";

const recent = new Map<string, number>();

/** "Send me a test": delivers one notification to the phone that asked, straight away. */
export async function POST(request: NextRequest) {
  if (!pushConfigured()) return NextResponse.json({ error: "Notifications are not configured." }, { status: 503 });
  const body = (await request.json().catch(() => null)) as { endpoint?: string; keys?: { p256dh?: string; auth?: string }; locale?: string } | null;
  const endpoint = body?.endpoint ?? "";
  const p256dh = body?.keys?.p256dh ?? "";
  const auth = body?.keys?.auth ?? "";
  if (!isPushEndpoint(endpoint) || p256dh.length < 40 || p256dh.length > 200 || auth.length < 10 || auth.length > 100) {
    return NextResponse.json({ error: "Invalid subscription." }, { status: 400 });
  }
  // One test every 20 seconds per phone.
  const last = recent.get(endpoint) ?? 0;
  if (Date.now() - last < 20_000) return NextResponse.json({ error: "Too many tests." }, { status: 429 });
  recent.set(endpoint, Date.now());
  if (recent.size > 500) recent.clear();

  const pt = body?.locale !== "en";
  const result = await sendPush([{ endpoint, p256dh, auth }], {
    title: pt ? "Tudo certo! 💜" : "All set! 💜",
    body: pt ? "É assim que os avisos do Monster Archive vão chegar no seu celular." : "This is how Monster Archive alerts will show up on your phone.",
    url: "/app",
    tag: "test",
  });
  return NextResponse.json({ ok: result.ok.length === 1 }, { status: result.ok.length === 1 ? 200 : 502 });
}
