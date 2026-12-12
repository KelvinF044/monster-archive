import "server-only";

import { loadSourceHealth, type SourceHealth } from "@/lib/admin/sources/health";
import type { ServiceDatabase } from "@/lib/supabase/service";

const SITE = "https://www.themonsterarchive.com";
const OLD_AFTER_DAYS = 10;

type Line = { label: string; recent: number; old: number; total: number; href: string };

export type DigestResult =
  | { sent: true; total: number }
  | { sent: false; reason: "nothing_to_report" | "not_configured" | "already_sent" | "send_failed" };

const head = { count: "exact" as const, head: true };

async function count(query: PromiseLike<{ count: number | null; error: { message: string } | null }>) {
  const { count: value, error } = await query;
  if (error) throw new Error(error.message);
  return value ?? 0;
}

/**
 * One line of the digest: everything waiting, how many arrived in the last
 * 24 hours and how many have been waiting for more than 10 days.
 */
async function line(
  label: string,
  href: string,
  build: () => { eq: (column: string, value: unknown) => unknown } & Record<string, unknown>,
  dateColumn: string,
  since: string,
  old: string,
): Promise<Line> {
  type Query = PromiseLike<{ count: number | null; error: { message: string } | null }> & {
    gte: (column: string, value: string) => Query; lt: (column: string, value: string) => Query;
  };
  const [total, recent, stale] = await Promise.all([
    count(build() as unknown as Query),
    count((build() as unknown as Query).gte(dateColumn, since)),
    count((build() as unknown as Query).lt(dateColumn, old)),
  ]);
  return { label, recent, old: stale, total, href };
}

function escape(value: string) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char] as string);
}

function renderBroken(broken: SourceHealth[]) {
  if (!broken.length) return "";
  const days = (since: string | null) => since ? Math.max(1, Math.floor((Date.now() - Date.parse(since)) / 86400_000)) : 0;
  const items = broken.map((row) => `<li style="margin:4px 0">${escape(row.name)} <span style="color:#a1a1aa">(${days(row.failingSince)} dias)</span></li>`).join("");
  return `<div style="margin:16px 0 0;padding:12px 14px;border:1px solid #7f1d1d;background:#2a1215;border-radius:10px;font-size:13px;color:#fecaca">
      <b>Fontes falhando há 3 dias ou mais</b> (não estão trazendo conteúdo novo):
      <ul style="margin:6px 0 0;padding-left:18px">${items}</ul>
      <a href="${SITE}/admin/sources" style="color:#fca5a5">Ver saúde das fontes →</a>
    </div>`;
}

function render(lines: Line[], backlog: number, broken: SourceHealth[]) {
  const rows = lines.filter((item) => item.total > 0).map((item) => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #2a2340"><a href="${SITE}${item.href}" style="color:#e9d5ff;text-decoration:none;font-weight:700">${item.label}</a></td>
      <td style="padding:10px 12px;border-bottom:1px solid #2a2340;text-align:center;color:#fff;font-weight:700">${item.total}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #2a2340;text-align:center;color:#86efac">${item.recent || "–"}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #2a2340;text-align:center;color:${item.old ? "#fcd34d" : "#a1a1aa"}">${item.old || "–"}</td>
    </tr>`).join("");

  return `<!doctype html><html><body style="margin:0;background:#0b0a12;font-family:Arial,Helvetica,sans-serif;color:#e4e4e7">
  <div style="max-width:560px;margin:0 auto;padding:28px 20px">
    <p style="margin:0;font-size:12px;letter-spacing:2px;color:#a78bfa">MONSTER ARCHIVE · ADMIN</p>
    <h1 style="margin:8px 0 6px;font-size:22px;color:#fff">Conteúdo esperando sua revisão</h1>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#a1a1aa">Resumo diário da busca automática. Nada foi publicado sem você.</p>
    <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;background:#151225;border-radius:12px;overflow:hidden">
      <tr style="color:#a1a1aa;font-size:12px">
        <th style="padding:10px 12px;text-align:left">O quê</th><th style="padding:10px 12px">Total</th>
        <th style="padding:10px 12px">Novos (24h)</th><th style="padding:10px 12px">Há mais de ${OLD_AFTER_DAYS} dias</th>
      </tr>${rows}
    </table>
    ${renderBroken(broken)}
    ${backlog ? `<p style="margin:16px 0 0;font-size:13px;color:#a1a1aa">Também há <b style="color:#fff">${backlog}</b> vídeos antigos das suas fontes que nunca entraram no acervo (seção "Vídeos antigos nunca importados").</p>` : ""}
    <p style="margin:24px 0"><a href="${SITE}/admin/review" style="display:inline-block;background:#fff;color:#000;padding:12px 18px;border-radius:10px;font-weight:800;text-decoration:none">Abrir a Revisão →</a></p>
    <p style="margin:0;font-size:11px;color:#71717a">Você recebe este e-mail porque é admin do Monster Archive. Ele só é enviado quando há algo novo ou parado há mais de ${OLD_AFTER_DAYS} dias.</p>
  </div></body></html>`;
}

/** Sends the daily review e-mail when something is new or waiting for too long. */
export async function sendReviewDigest(db: ServiceDatabase, now = new Date()): Promise<DigestResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.REVIEW_DIGEST_TO;
  if (!apiKey || !to) return { sent: false, reason: "not_configured" };

  const since = new Date(now.getTime() - 24 * 3600_000).toISOString();
  const old = new Date(now.getTime() - OLD_AFTER_DAYS * 86400_000).toISOString();

  // Never send twice in the same day, even if the job runs again.
  const { data: previous, error: previousError } = await db.from("automation_runs")
    .select("id").eq("job", "review_digest").gte("started_at", new Date(now.getTime() - 20 * 3600_000).toISOString()).limit(1);
  if (previousError) throw new Error(previousError.message);
  if (previous?.length) return { sent: false, reason: "already_sent" };

  const lines = await Promise.all([
    line("Vídeos novos das fontes", "/admin/review?tab=videos",
      () => db.from("watch_import_discoveries").select("source_id", head).eq("status", "new") as never, "first_seen_at", since, old),
    line("Vídeos importados ainda em rascunho", "/admin/videos?status=draft",
      () => db.from("watch_videos").select("id", head).eq("status", "draft") as never, "created_at", since, old),
    line("Notícias encontradas para revisar", "/admin/review?tab=news",
      () => db.from("editorial_candidates").select("id", head).eq("kind", "news").in("status", ["pending", "in_review"]) as never, "created_at", since, old),
    line("Notícias em rascunho, não publicadas", "/admin/news",
      () => db.from("news_articles").select("id", head).in("status", ["draft", "in_review", "approved"]) as never, "created_at", since, old),
    line("Novos marcos de visualizações", "/admin/milestones",
      () => db.from("watch_video_milestones").select("video_id", head).eq("status", "new") as never, "reached_at", since, old),
    line("Eventos em rascunho, não publicados", "/admin/review?tab=agenda",
      () => db.from("agenda_events").select("id", head).in("status", ["draft", "in_review", "approved"]) as never, "created_at", since, old),
  ]);
  const backlog = await count(db.from("watch_import_discoveries").select("source_id", head).eq("status", "seen"));
  const broken = (await loadSourceHealth(db, now).catch(() => [])).filter((row) => row.status === "alert");

  const recent = lines.reduce((sum, item) => sum + item.recent, 0);
  const stale = lines.reduce((sum, item) => sum + item.old, 0);
  if (!recent && !stale && !broken.length) return { sent: false, reason: "nothing_to_report" };

  const total = lines.reduce((sum, item) => sum + item.total, 0);
  const subject = !recent && !stale
    ? `Monster Archive: ${broken.length} ${broken.length === 1 ? "fonte falhando" : "fontes falhando"} há 3 dias ou mais`
    : recent
    ? `Monster Archive: ${recent} ${recent === 1 ? "novo item" : "novos itens"} para revisar`
    : `Monster Archive: ${stale} ${stale === 1 ? "item parado" : "itens parados"} há mais de ${OLD_AFTER_DAYS} dias`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.REVIEW_DIGEST_FROM || "Monster Archive <account@themonsterarchive.com>",
      to: to.split(",").map((address) => address.trim()).filter(Boolean),
      subject,
      html: render(lines, backlog, broken),
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!response?.ok) {
    console.error("Review digest could not be sent:", response?.status ?? "network_error");
    return { sent: false, reason: "send_failed" };
  }

  await db.from("automation_runs").insert({
    job: "review_digest",
    started_at: now.toISOString(),
    finished_at: new Date().toISOString(),
    summary: { recent, stale, total, backlog, brokenSources: broken.map((row) => row.name) },
  });
  return { sent: true, total };
}
