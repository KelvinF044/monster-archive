import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { isPushEndpoint } from "@/lib/push/send";
import { PUSH_TOPICS } from "@/lib/push/topics";

/** Called by the service worker when the browser replaces a push subscription: moves the fan's topics over. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    oldEndpoint?: string | null;
    subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  } | null;
  const next = body?.subscription;
  if (!next?.endpoint || !isPushEndpoint(next.endpoint) || !next.keys?.p256dh || !next.keys.auth) {
    return NextResponse.json({ error: "Invalid subscription." }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Not configured." }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  let topics: string[] | null = null;
  let locale = "pt-BR";
  if (body?.oldEndpoint) {
    const { data } = await db.rpc("push_subscription_topics", { p_endpoint: body.oldEndpoint });
    topics = (data as string[] | null) ?? null;
    await db.rpc("push_unsubscribe", { p_endpoint: body.oldEndpoint });
  }
  if (request.cookies.get("monster_locale")?.value === "en") locale = "en";
  const { error } = await db.rpc("push_subscribe", {
    p_endpoint: next.endpoint, p_p256dh: next.keys.p256dh, p_auth: next.keys.auth,
    p_topics: topics ?? [...PUSH_TOPICS], p_locale: locale,
  });
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 });
}
