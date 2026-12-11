import { NextRequest, NextResponse } from "next/server";

import { parseChannelUrl, uploadsPlaylistId } from "@/lib/admin/import/source-filter";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

/** Resolves a YouTube channel URL to its uploads playlist. Read-only. */
export async function GET(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 401 });

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "YouTube integration is not configured." }, { status: 503 });

  const parsed = parseChannelUrl(request.nextUrl.searchParams.get("url") ?? "");
  if (!parsed) return NextResponse.json({ error: "invalid_channel" }, { status: 400 });

  const params = new URLSearchParams({ part: "snippet", maxResults: "1" });
  if ("channelId" in parsed) params.set("id", parsed.channelId);
  else if ("handle" in parsed) params.set("forHandle", parsed.handle);
  else params.set("forHandle", `@${parsed.username}`);

  const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?${params}`, {
    cache: "no-store",
    headers: { "X-Goog-Api-Key": apiKey },
    signal: AbortSignal.timeout(8_000),
  }).catch(() => null);
  const payload = await response?.json().catch(() => null);
  const channel = Array.isArray(payload?.items) ? payload.items[0] : null;
  const channelId = typeof channel?.id === "string" && /^UC[A-Za-z0-9_-]{22}$/.test(channel.id) ? channel.id : null;
  if (!response?.ok || !channelId) return NextResponse.json({ error: "channel_not_found" }, { status: 404 });

  return NextResponse.json({
    channelId,
    title: typeof channel.snippet?.title === "string" ? channel.snippet.title.slice(0, 80) : "YouTube",
    uploadsPlaylistId: uploadsPlaylistId(channelId),
    url: `https://www.youtube.com/channel/${channelId}`,
  }, { headers: { "Cache-Control": "no-store" } });
}
