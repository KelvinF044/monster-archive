import { isLang } from "@/lib/i18n/config";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp|telegram/i;

/**
 * Counts one page view for the daily admin traffic report.
 * Stores no IP or browser details: only a random browser id, the page, the device type,
 * the country Vercel already knows and, for logged-in fans, the account id (turned into a count).
 */
export async function POST(request: Request) {
  if (["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")) return new Response(null, { status: 204 });
  if (BOT.test(request.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const visitor = typeof body?.v === "string" ? body.v : "";
  const session = typeof body?.s === "string" ? body.s : "";
  const path = typeof body?.p === "string" ? body.p.split("?")[0] : "";
  if (!UUID.test(visitor) || !UUID.test(session) || !path.startsWith("/") || path.startsWith("/admin")) {
    return new Response(null, { status: 204 });
  }

  try {
    const db = await createClient();
    await db.rpc("record_pageview", {
      p_visitor: visitor,
      p_session: session,
      p_path: path.slice(0, 200),
      p_referrer: typeof body?.r === "string" ? body.r.slice(0, 100) : null,
      p_device: body?.d === "mobile" || body?.d === "tablet" ? body.d : "desktop",
      p_installed: body?.i === true,
      p_country: request.headers.get("x-vercel-ip-country"),
      p_locale: typeof body?.l === "string" && isLang(body.l) ? body.l : "en",
      p_new: body?.n === true,
    });
  } catch {
    // Counting must never break the site.
  }
  return new Response(null, { status: 204 });
}
