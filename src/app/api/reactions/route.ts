import { NextRequest, NextResponse } from "next/server";

import { getSessionClaims } from "@/lib/auth/session";
import { isVideoUuid } from "@/lib/history/model";
import { createClient, createStatelessAuthClient } from "@/lib/supabase/server";

const REACTIONS = ["love", "fire", "cry"] as const;
type Reaction = (typeof REACTIONS)[number];

/** Totals for a video, plus which ones the signed-in fan already chose. */
export async function GET(request: NextRequest) {
  const video = request.nextUrl.searchParams.get("video");
  if (!isVideoUuid(video)) return NextResponse.json({ error: "bad video" }, { status: 400 });
  const totals = await createStatelessAuthClient().rpc("video_reaction_totals", { target_video: video });
  if (totals.error) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const claims = await getSessionClaims();
  let mine: Reaction[] = [];
  if (claims) {
    const db = await createClient();
    const own = await db.from("video_reactions").select("reaction").eq("video_id", video).eq("user_id", claims.sub);
    mine = ((own.data ?? []) as { reaction: Reaction }[]).map((row) => row.reaction);
  }
  const counts = Object.fromEntries(REACTIONS.map((key) => [key, 0])) as Record<Reaction, number>;
  for (const row of (totals.data ?? []) as { reaction: Reaction; total: number }[]) if (row.reaction in counts) counts[row.reaction] = Number(row.total);
  return NextResponse.json({ counts, mine, signedIn: Boolean(claims) }, { headers: { "Cache-Control": "private, no-store" } });
}

/** Sets (or clears) the signed-in fan's single reaction on a video. */
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    ["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")
  ) return new Response(null, { status: 415 });
  const claims = await getSessionClaims();
  if (!claims) return new Response(null, { status: 401 });

  const payload = await request.json().catch(() => null);
  if (!isVideoUuid(payload?.videoId) || !REACTIONS.includes(payload?.reaction) || typeof payload?.on !== "boolean") {
    return new Response(null, { status: 400 });
  }
  const db = await createClient();
  // One reaction per fan per video: choosing another one replaces the previous choice.
  const own = db.from("video_reactions");
  let result;
  if (payload.on) {
    const current = await own.select("reaction").eq("video_id", payload.videoId).eq("user_id", claims.sub).maybeSingle();
    result = current.data
      ? await db.from("video_reactions").update({ reaction: payload.reaction }).eq("video_id", payload.videoId).eq("user_id", claims.sub)
      : await db.from("video_reactions").insert({ video_id: payload.videoId, user_id: claims.sub, reaction: payload.reaction });
    if (result.error?.code === "23505") result = await db.from("video_reactions").update({ reaction: payload.reaction }).eq("video_id", payload.videoId).eq("user_id", claims.sub);
  } else {
    result = await db.from("video_reactions").delete().eq("video_id", payload.videoId).eq("user_id", claims.sub).eq("reaction", payload.reaction);
  }
  return new Response(null, { status: result.error ? 503 : 204 });
}
