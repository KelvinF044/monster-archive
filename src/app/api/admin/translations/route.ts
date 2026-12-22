import { NextRequest, NextResponse } from "next/server";

import { readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { TRANSLATION_COLUMNS, TRANSLATION_TABS, loadTranslations, toAdminTranslation, type TranslationTab } from "@/lib/translations/admin";
import { refreshContentTexts } from "@/lib/translations/content";
import { MAX_TEXT, translationProblems, type MissingText } from "@/lib/translations/model";
import { translateBatch, translateMissing, translationToken } from "@/lib/translations/run";

export const maxDuration = 60;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const isUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);

export async function GET(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  const params = request.nextUrl.searchParams;
  const tab = TRANSLATION_TABS.find((item) => item === params.get("tab")) ?? ("reports" satisfies TranslationTab);
  const lang = params.get("lang") === "ko" || params.get("lang") === "ja" ? (params.get("lang") as "ko" | "ja") : null;
  const page = Math.min(Math.max(Number.parseInt(params.get("page") ?? "1", 10) || 1, 1), 200);
  try {
    return reply(await loadTranslations(admin.supabase, tab, lang, page));
  } catch {
    return reply({ error: "database_error" }, 500);
  }
}

/** Admin > Translations: correct, approve, redo or translate what is missing, and close the visitors' reports. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 60_000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;
  const token = translationToken(request.headers.get("x-vercel-oidc-token"));
  const now = new Date().toISOString();

  if (input.action === "translate_missing") {
    return reply({ run: await translateMissing(db, token, { until: Date.now() + 45_000, limit: 80 }) });
  }
  if (!isUuid(input.id)) return reply({ error: "invalid_request" }, 400);

  if (input.action === "close_report") {
    const { error } = await db.from("translation_reports").update({ status: "done", done_at: now }).eq("id", input.id);
    return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
  }

  const current = await db.from("content_translations").select(TRANSLATION_COLUMNS).eq("id", input.id).maybeSingle();
  if (current.error) return reply({ error: "database_error" }, 500);
  if (!current.data) return reply({ error: "not_found" }, 404);
  const item = toAdminTranslation(current.data as never);

  const save = async (fields: Record<string, unknown>) => {
    const { data, error } = await db.from("content_translations").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", item.id).select(TRANSLATION_COLUMNS).single();
    if (error || !data) return reply({ error: "database_error" }, 500);
    refreshContentTexts();
    return reply({ ok: true, item: toAdminTranslation(data as never) });
  };

  switch (input.action) {
    // A person decides: the text goes to the site even when the automatic checks would complain.
    case "review": {
      const text = typeof input.text === "string" ? input.text.trim() : item.text ?? "";
      if (!text || text.length > MAX_TEXT) return reply({ error: "invalid_request" }, 400);
      return save({ text, status: "reviewed", reviewed_at: now, problems: translationProblems(item.lang, item.source, text) });
    }
    case "redo": {
      if (!token) return reply({ error: "ai_unavailable" }, 503);
      const missing: MissingText = { ...item, attempts: 0 };
      const row = await translateBatch(token, [missing], 25_000).then((rows) => rows[0]).catch((error) => (error instanceof Error ? error.message : "unknown"));
      if (typeof row === "string") return reply({ error: "ai_unavailable", reason: row }, 503);
      // A refused attempt never replaces a translation that is already on the site.
      if (row.status === "failed" && item.status !== "failed") return reply({ error: "refused", problems: row.problems, text: row.text }, 422);
      return save({ text: row.text, status: row.status, problems: row.problems, attempts: row.attempts, model: row.model, reviewed_at: null });
    }
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
