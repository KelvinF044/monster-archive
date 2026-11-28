import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getPlaybackAlerts, scanPlaybackAvailability } from "@/lib/watch/playback-checks";

export const maxDuration = 60;

export async function GET(request: Request) {
  const account = await getAccount();
  if (account?.role !== "admin") return new Response(null, { status: 403 });

  const offset = Number(new URL(request.url).searchParams.get("offset") ?? 0);
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1_000_000) {
    return new Response(null, { status: 400 });
  }
  try {
    return Response.json(await getPlaybackAlerts(await createClient(), offset));
  } catch (error) {
    console.error("Unable to load playback alerts:", error);
    return new Response(null, { status: 500 });
  }
}

export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const sameOrigin = fetchSite
    ? fetchSite === "same-origin"
    : Boolean(host && (origin === `https://${host}` || origin === `http://${host}`));

  if (!sameOrigin) return new Response(null, { status: 403 });

  const account = await getAccount();
  if (account?.role !== "admin") return new Response(null, { status: 403 });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return new Response(null, { status: 503 });

  try {
    const db = await createClient();
    const check = await scanPlaybackAvailability(db, key);
    return Response.json({ ...await getPlaybackAlerts(db), complete: check.complete });
  } catch (error) {
    console.error("Unable to check YouTube playback:", error);
    return new Response(null, { status: 502 });
  }
}
