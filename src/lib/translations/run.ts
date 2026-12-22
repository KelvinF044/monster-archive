import "server-only";

import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

import { classifyGatewayError } from "@/lib/admin/import/gateway-errors";
import { refreshContentTexts } from "@/lib/translations/content";
import { readTranslations, TRANSLATION_MODEL, translationBatches, translationProblems, translationRequest, type MissingText } from "@/lib/translations/model";

export type TranslationRun = { translated: number; refused: number; waiting: number; error: string | null };

/** Vercel gives the key of the AI Gateway to each request; nothing is stored. CONTENT_TRANSLATION_ENABLED=false turns it off. */
export function translationToken(runtimeOidc: string | null) {
  if (process.env.CONTENT_TRANSLATION_ENABLED === "false") return "";
  return runtimeOidc || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY || "";
}

async function askModel(token: string, batch: MissingText[], timeout: number) {
  const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
    body: JSON.stringify(translationRequest(batch)),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(classifyGatewayError(response.status, data).kind);
  const texts = readTranslations(data, batch.length);
  if (!texts) throw new Error("invalid_output");
  return texts;
}

export type TranslationRow = {
  lang: string; kind: string; field: string; page: string | null; source: string; text: string | null;
  status: "auto" | "failed"; problems: string[]; attempts: number; model: string; reviewed_at: null; updated_at: string;
};

/** Translates one group of texts (same language) and runs the automatic checks, without saving. */
export async function translateBatch(token: string, batch: MissingText[], timeout: number): Promise<TranslationRow[]> {
  const texts = await askModel(token, batch, timeout);
  return batch.map((item, index) => {
    const text = texts[index]?.slice(0, 12_000) || null;
    const problems = text ? translationProblems(item.lang, item.source, text) : ["empty"];
    return {
      lang: item.lang, kind: item.kind, field: item.field, page: item.page, source: item.source, text,
      status: problems.length ? "failed" : "auto", problems, attempts: item.attempts + 1, model: TRANSLATION_MODEL,
      reviewed_at: null, updated_at: new Date().toISOString(),
    };
  });
}

/**
 * Translates what was published and has no Korean or Japanese text yet. Each translation passes the
 * automatic checks before it can be shown; a refused one is kept only for the admin and tried again
 * later (3 times in all). `db` is the service client (hourly job) or the administrator's own session.
 * No new request starts after `until` (ms).
 */
export async function translateMissing(db: SupabaseClient, token: string, { until, limit = 40 }: { until: number; limit?: number }): Promise<TranslationRun> {
  const run: TranslationRun = { translated: 0, refused: 0, waiting: 0, error: null };
  const { data, error } = await db.rpc("missing_translations", { p_limit: limit });
  if (error) return { ...run, error: error.code === "PGRST202" ? "not_installed" : "database_error" };
  const missing = (data ?? []) as MissingText[];
  if (!missing.length) return run;
  if (!token) return { ...run, waiting: missing.length, error: "ai_unavailable" };

  const batches = translationBatches(missing);
  while (batches.length) {
    const left = until - Date.now();
    if (left < 6_000) break;
    // Two at a time: one language does not wait for the other.
    const now = batches.splice(0, 2);
    const results = await Promise.allSettled(now.map(async (batch) => {
      const rows = await translateBatch(token, batch, Math.min(left - 2_000, 25_000));
      const { error } = await db.from("content_translations").upsert(rows, { onConflict: "lang,source_hash" });
      if (error) throw new Error("database_error");
      return rows;
    }));
    for (const [index, result] of results.entries()) {
      if (result.status === "fulfilled") {
        for (const row of result.value) run[row.status === "auto" ? "translated" : "refused"] += 1;
      } else {
        run.waiting += now[index].length;
        run.error = result.reason instanceof Error ? (result.reason.name === "TimeoutError" ? "timeout" : result.reason.message) : "unknown";
      }
    }
    if (run.error) break;
  }
  run.waiting += batches.flat().length;
  if (run.translated) refreshContentTexts();
  if (run.error || run.refused) console.warn("Content translation", run);
  return run;
}

/** Right after the admin publishes something: translate it once the answer was sent. The hourly job catches what is left. */
export function translateSoon(db: SupabaseClient, request: { headers: Headers }) {
  const token = translationToken(request.headers.get("x-vercel-oidc-token"));
  after(async () => {
    await translateMissing(db, token, { until: Date.now() + 40_000, limit: 24 }).catch((error) => console.warn("Content translation", error));
  });
}
