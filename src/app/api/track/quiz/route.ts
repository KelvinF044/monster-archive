import { createClient } from "@/lib/supabase/server";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

/**
 * Counts one finished "Which member are you?". Stores only totals per day, country (which Vercel already knows)
 * and member: no visitor id, no answers.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")) return done;
  if (BOT.test(request.headers.get("user-agent") ?? "")) return done;

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (typeof body?.m !== "string") return done;

  try {
    const db = await createClient();
    // The database refuses anything that is not one of the seven.
    await db.rpc("record_quiz_result", { p_member: body.m.slice(0, 20), p_country: request.headers.get("x-vercel-ip-country"), p_first: body.f === true });
  } catch {
    // Counting must never break the site.
  }
  return done;
}
