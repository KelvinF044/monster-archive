import { NextRequest, NextResponse } from "next/server";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { discoverNews } from "@/lib/admin/editorial/news-discovery";
import { isNewsProvider, isPressProvider, PRESS_ARCHIVE_PAGE_LIMIT } from "@/lib/admin/editorial/publishers";
import { isUuid, readObject } from "@/lib/admin/news/model";

export const maxDuration = 60;
// The project runs in São Paulo (gru1, vercel.json) next to Supabase. Since
// that move on 11 Dec 2026, Billboard Brasil answers HTTP 403 to requests from
// gru1, while the same requests worked from Washington (iad1), so publisher
// searches run there. Keep this a literal: Next reads it at build time.
export const preferredRegion = "iad1";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
const fail = (error: string, status = 400) => reply({ error }, status);

/** Searches one news source on demand (the "Search news" form in Sources and editorial queue). */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return fail("unauthorized", 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return fail("invalid_request", 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== request.nextUrl.protocol + "//" + host) return fail("invalid_request", 403);
  const raw = await request.text();
  if (raw.length > 16000) return fail("invalid_request", 413);
  let input;
  try { input = readObject(JSON.parse(raw)); } catch { return fail("invalid_request"); }
  if (!input || input.action !== "discover_news") return fail("invalid_request");

  try {
    if (!isNewsProvider(input.provider) || (input.provider === "rss" && !isUuid(input.sourceId))) return fail("invalid_request");
    const page = input.page ?? 1;
    if (typeof page !== "number" || !Number.isInteger(page) || page < 1 || page > PRESS_ARCHIVE_PAGE_LIMIT ||
        (!isPressProvider(input.provider) && page !== 1)) return fail("invalid_request");
    const result = await discoverNews(admin.supabase, input.provider, isUuid(input.sourceId) ? input.sourceId : null, page);
    return "error" in result ? fail(result.error!, result.status) : reply(result);
  } catch {
    return fail("database_error", 500);
  }
}
