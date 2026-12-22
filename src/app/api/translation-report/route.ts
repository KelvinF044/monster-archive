import { NextResponse } from "next/server";

import { isBeta, isLang } from "@/lib/i18n/config";
import { createStatelessAuthClient } from "@/lib/supabase/server";

const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 500) : "");

/**
 * "Report translation": keeps the language, the page and what the visitor wrote. No account, name or
 * address (IP) is stored. The database function holds the limits per hour.
 */
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    ["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")
  ) return new Response(null, { status: 415 });

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const lang = typeof body?.lang === "string" && isLang(body.lang) && isBeta(body.lang) ? body.lang : null;
  const page = typeof body?.page === "string" ? body.page.split(/[?#]/)[0].slice(0, 300) : "";
  const excerpt = text(body?.excerpt);
  const note = text(body?.note);
  if (!lang || !page.startsWith("/") || (!excerpt && !note)) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const { data, error } = await createStatelessAuthClient().rpc("report_translation", { p_lang: lang, p_page: page, p_excerpt: excerpt, p_note: note });
  if (error || data === "invalid") return NextResponse.json({ error: "unavailable" }, { status: 503 });
  return data === "busy" ? NextResponse.json({ error: "busy" }, { status: 429 }) : NextResponse.json({ ok: true });
}
