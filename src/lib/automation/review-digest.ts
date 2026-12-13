import "server-only";

import { loadSourceHealth, type SourceHealth } from "@/lib/admin/sources/health";
import type { ServiceDatabase } from "@/lib/supabase/service";
import { loadTraffic, type Traffic, type TrafficReport } from "@/lib/automation/traffic-report";

const SITE = "https://www.themonsterarchive.com";
const OLD_AFTER_DAYS = 10;
/** Items listed per type in "What came in": keeps the e-mail short (Gmail clips long ones). */
const ITEMS_PER_GROUP = 8;

type Line = { label: string; recent: number; old: number; total: number; href: string };

export type DigestItem = { title: string; source: string; when: string | null; url: string | null; extra?: string };
export type DigestGroup = { type: string; tone: string; href: string; items: DigestItem[]; more: number };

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

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

type Rows = { data: unknown[] | null; error: { message: string } | null };
async function rows<T>(query: PromiseLike<Rows>): Promise<{ list: T[]; more: number }> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const list = (data ?? []) as T[];
  return { list: list.slice(0, ITEMS_PER_GROUP), more: Math.max(0, list.length - ITEMS_PER_GROUP) };
}

/** The items that came in during the last 24 hours, grouped by type, so the e-mail can be read on its own. */
async function loadRecentItems(db: ServiceDatabase, since: string): Promise<DigestGroup[]> {
  const limit = 40;
  const [videos, drafts, candidates, articles, milestones, events] = await Promise.all([
    rows<{ youtube_video_id: string; title: string; first_seen_at: string; watch_import_sources: { name: string } | { name: string }[] | null }>(
      db.from("watch_import_discoveries").select("youtube_video_id, title, first_seen_at, watch_import_sources(name)")
        .eq("status", "new").gte("first_seen_at", since).order("first_seen_at", { ascending: false }).limit(limit) as never),
    rows<{ title: string; youtube_video_id: string | null; created_at: string }>(
      db.from("watch_videos").select("title, youtube_video_id, created_at")
        .eq("status", "draft").gte("created_at", since).order("created_at", { ascending: false }).limit(limit) as never),
    rows<{ original_title: string; canonical_url: string | null; source_url: string | null; created_at: string; editorial_sources: { name: string } | { name: string }[] | null }>(
      db.from("editorial_candidates").select("original_title, canonical_url, source_url, created_at, editorial_sources(name)")
        .eq("kind", "news").in("status", ["pending", "in_review"]).gte("created_at", since)
        .order("created_at", { ascending: false }).limit(limit) as never),
    rows<{ title_pt: string | null; slug: string; created_at: string; news_article_sources: { source_name: string }[] | null }>(
      db.from("news_articles").select("title_pt, slug, created_at, news_article_sources(source_name)")
        .in("status", ["draft", "in_review", "approved"]).gte("created_at", since)
        .order("created_at", { ascending: false }).limit(limit) as never),
    rows<{ milestone: number; reached_at: string; watch_videos: { title: string; youtube_video_id: string | null } | { title: string; youtube_video_id: string | null }[] | null }>(
      db.from("watch_video_milestones").select("milestone, reached_at, watch_videos(title, youtube_video_id)")
        .eq("status", "new").gte("reached_at", since).order("reached_at", { ascending: false }).limit(limit) as never),
    rows<{ title_pt: string | null; slug: string; starts_on: string | null; created_at: string; agenda_event_sources: { source_name: string }[] | null }>(
      db.from("agenda_events").select("title_pt, slug, starts_on, created_at, agenda_event_sources(source_name)")
        .in("status", ["draft", "in_review", "approved"]).gte("created_at", since)
        .order("created_at", { ascending: false }).limit(limit) as never),
  ]);

  const youtube = (id: string | null | undefined) => id ? `https://www.youtube.com/watch?v=${id}` : null;
  const groups: DigestGroup[] = [
    {
      type: "Vídeos novos das fontes", tone: "#a78bfa", href: "/admin/review?tab=videos", more: videos.more,
      items: videos.list.map((row) => ({ title: row.title, source: one(row.watch_import_sources)?.name ?? "YouTube", when: row.first_seen_at, url: youtube(row.youtube_video_id) })),
    },
    {
      type: "Vídeos importados em rascunho", tone: "#c4b5fd", href: "/admin/videos?status=draft", more: drafts.more,
      items: drafts.list.map((row) => ({ title: row.title, source: "Acervo (rascunho)", when: row.created_at, url: youtube(row.youtube_video_id) })),
    },
    {
      type: "Notícias encontradas", tone: "#f472b6", href: "/admin/review?tab=news", more: candidates.more,
      items: candidates.list.map((row) => ({ title: row.original_title, source: one(row.editorial_sources)?.name ?? "Notícia", when: row.created_at, url: row.canonical_url ?? row.source_url })),
    },
    {
      type: "Notícias em rascunho", tone: "#fb7185", href: "/admin/news", more: articles.more,
      items: articles.list.map((row) => ({ title: row.title_pt || row.slug, source: row.news_article_sources?.[0]?.source_name ?? "Rascunho", when: row.created_at, url: null })),
    },
    {
      type: "Marcos de visualizações", tone: "#fcd34d", href: "/admin/milestones", more: milestones.more,
      items: milestones.list.map((row) => {
        const video = one(row.watch_videos);
        return { title: video?.title ?? "Vídeo", source: "YouTube", when: row.reached_at, url: youtube(video?.youtube_video_id), extra: `${formatViews(row.milestone)} de views` };
      }),
    },
    {
      type: "Eventos na agenda (rascunho)", tone: "#38bdf8", href: "/admin/review?tab=agenda", more: events.more,
      items: events.list.map((row) => ({
        title: row.title_pt || row.slug, source: row.agenda_event_sources?.[0]?.source_name ?? "Busca automática", when: row.created_at, url: null,
        ...(row.starts_on ? { extra: `Data do evento: ${formatDay(row.starts_on)}` } : {}),
      })),
    },
  ];
  return groups.filter((group) => group.items.length);
}

function formatViews(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} bi`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  return value.toLocaleString("pt-BR");
}

function formatDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date, 12)).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function formatTime(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function escape(value: string) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char] as string);
}

/* ------------------------------------------------------------------ HTML */

// Gmail's app in dark mode inverts every colour (a dark e-mail turns white).
// The page background is also given as a background image, which Gmail leaves
// alone, and everything with text sits inside the two "blend" layers, which
// invert Gmail's inversion back. Inside those layers use plain colours only:
// images there would be inverted by the blend.
const BG = "#07060B";
const CARD = "#141022";
const CARD_2 = "#1C1630";
const LINE = "#2A2340";
const MUTED = "#A1A1AA";
const FAINT = "#71717A";
const VIOLET = "#8B5CF6";
const PINK = "#FF2E88";

const fill = (color: string) => `background-color:${color};background-image:linear-gradient(${color},${color});`;
const solid = (color: string) => `background-color:${color};`;
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

/* --------------------------------------------------------------- Traffic */

const PAGE_NAMES: [RegExp, string][] = [
  [/^\/$/, "Início"],
  [/^\/watch\/?$/, "Vídeos"],
  [/^\/watch\//, "Vídeo"],
  [/^\/schedule\/?$/, "Agenda"],
  [/^\/schedule\//, "Evento"],
  [/^\/news\/?$/, "Notícias"],
  [/^\/news\//, "Notícia"],
  [/^\/members\/?$/, "Integrantes"],
  [/^\/members\//, "Perfil de integrante"],
  [/^\/games\/daily-archive/, "Arquivo Diário"],
  [/^\/games/, "Jogos"],
  [/^\/status\/trophies/, "Sala de Troféus"],
  [/^\/status/, "Status"],
  [/^\/whats-new/, "Novidades"],
  [/^\/account|^\/profile|^\/library/, "Conta"],
  [/^\/auth|^\/login|^\/signup/, "Login / cadastro"],
];

function pageName(path: string) {
  return PAGE_NAMES.find(([pattern]) => pattern.test(path))?.[1] ?? "Página";
}

const countryNames = (() => {
  try { return new Intl.DisplayNames(["pt-BR"], { type: "region" }); } catch { return null; }
})();

function countryName(code: string) {
  try { return countryNames?.of(code) ?? code; } catch { return code; }
}

const n = (value: number) => Number(value ?? 0).toLocaleString("pt-BR");
const pct = (part: number, whole: number) => whole ? Math.round((part / whole) * 100) : 0;

function delta(now: number, before: number | undefined, label: string) {
  if (before === undefined) return "";
  if (!before) return now ? `<span style="color:#86EFAC">novo ${label}</span>` : "";
  const change = Math.round(((now - before) / before) * 100);
  if (!change) return `<span style="color:${FAINT}">= ${label}</span>`;
  return `<span style="color:${change > 0 ? "#86EFAC" : "#FCA5A5"}">${change > 0 ? "▲" : "▼"} ${Math.abs(change)}% ${label}</span>`;
}

function tile(label: string, hint: string, key: keyof TrafficReport, traffic: Traffic) {
  const value = traffic.report[key] as number;
  const notes = [
    delta(value, traffic.previous?.[key] as number | undefined, "vs anteontem"),
    delta(value, traffic.lastWeek?.[key] as number | undefined, "vs semana passada"),
  ].filter(Boolean).join("<br>");
  return `<td width="50%" valign="top" style="padding:4px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid(CARD_2)}border:1px solid ${LINE};border-radius:14px">
      <tr><td style="padding:12px 14px">
        <div style="font-size:12px;font-weight:700;color:#E9D5FF">${label}</div>
        <div style="font-size:28px;font-weight:800;color:#FFFFFF;line-height:1.2;margin-top:2px">${n(value)}</div>
        <div style="font-size:11px;color:${FAINT};line-height:1.4">${hint}</div>
        ${notes ? `<div style="font-size:11px;line-height:1.5;margin-top:4px">${notes}</div>` : ""}
      </td></tr>
    </table>
  </td>`;
}

function listCard(title: string, rows: { label: string; sub?: string; value: string }[]) {
  if (!rows.length) return "";
  const body = rows.map((row, index) => `<tr>
    <td width="55%" style="padding:7px 14px;${index ? `border-top:1px solid ${LINE};` : ""}font-size:13px;line-height:1.35;color:#FFFFFF">${escape(row.label)}${row.sub ? `<div style="font-size:11px;color:${FAINT}">${escape(row.sub)}</div>` : ""}</td>
    <td align="right" style="padding:7px 14px;${index ? `border-top:1px solid ${LINE};` : ""}font-size:13px;line-height:1.35;font-weight:700;color:#E9D5FF">${row.value}</td>
  </tr>`).join("");
  return `<tr><td style="padding:0 0 10px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid(CARD)}border:1px solid ${LINE};border-radius:14px">
      <tr><td colspan="2" style="padding:10px 14px 4px;font-size:11px;font-weight:800;letter-spacing:1px;color:#A78BFA">${title}</td></tr>
      ${body}
    </table>
  </td></tr>`;
}

export function renderTraffic(traffic: Traffic | null) {
  if (!traffic) return "";
  const r = traffic.report;
  const dayLabel = formatDay(r.day);
  const heading = `<tr><td style="padding:0 0 6px;font-size:11px;letter-spacing:2px;color:${MUTED};font-weight:700">ACESSOS DE ONTEM · ${dayLabel.toUpperCase()}</td></tr>`;
  if (!r.pageviews) {
    return `${heading}<tr><td style="padding:0 0 18px;font-size:14px;line-height:1.5;color:${MUTED}">Nenhum acesso registrado ontem. (O contador começa a valer a partir do dia em que foi publicado.)</td></tr>`;
  }

  const returning = Math.max(0, r.visitors - r.new_visitors);
  const peak = Object.entries(r.hours ?? {}).sort((a, b) => b[1] - a[1])[0];
  const devices = [["mobile", "Celular"], ["desktop", "Computador"], ["tablet", "Tablet"]]
    .filter(([key]) => r.devices?.[key])
    .map(([key, label]) => `${label} ${pct(r.devices[key], r.visitors)}%`).join("<br>");
  const languages = [["pt-BR", "Português"], ["en", "Inglês"]]
    .filter(([key]) => r.locales?.[key])
    .map(([key, label]) => `${label} ${pct(r.locales[key], r.visitors)}%`).join("<br>");
  const facts = [
    ["Visitantes novos", `${n(r.new_visitors)}`],
    ["Voltaram (já tinham vindo antes)", `${n(returning)}`],
    ["Contas novas criadas", `${n(r.signups)}`],
    ["Usaram o app instalado", `${n(r.installed)}`],
    ["Saíram depois de 1 página", `${pct(r.bounce_sessions, r.sessions)}% das visitas`],
    ["Páginas por visita (média)", (r.sessions ? r.pageviews / r.sessions : 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })],
    ...(peak ? [["Horário de pico (Brasília)", `${peak[0].padStart(2, "0")}h · ${n(peak[1])} páginas`]] : []),
    ...(devices ? [["Aparelho", devices]] : []),
    ...(languages ? [["Idioma do site", languages]] : []),
  ].map(([label, value]) => ({ label, value }));

  return `${heading}
  <tr><td style="padding:0 0 6px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>${tile("Pessoas diferentes", "cada aparelho conta 1 vez", "visitors", traffic)}${tile("Acessos no total", "páginas abertas", "pageviews", traffic)}</tr>
      <tr>${tile("Logados na conta", "contas diferentes que entraram", "logged_in", traffic)}${tile("Visitas", "idas ao site (30 min sem uso = nova)", "sessions", traffic)}</tr>
    </table>
  </td></tr>
  ${listCard("MAIS DETALHES", facts)}
  ${listCard("PÁGINAS MAIS VISTAS", r.top_pages.map((row) => ({ label: pageName(row.path), sub: row.path, value: n(row.views) })))}
  ${listCard("DE ONDE VIERAM (OUTROS SITES)", r.referrers.map((row) => ({ label: row.host === "x.com" ? "X (Twitter)" : row.host, value: `${n(row.visitors)} pessoas` })))}
  ${listCard("PAÍSES", r.countries.map((row) => ({ label: countryName(row.country), value: `${n(row.visitors)} pessoas` })))}
  <tr><td style="padding:0 0 18px;font-size:11px;line-height:1.5;color:${FAINT}">Contagem anônima do próprio site: sem IP e sem dados pessoais. Robôs e as suas páginas de admin não entram. "Pessoas diferentes" conta navegadores: a mesma pessoa no celular e no computador conta 2.</td></tr>`;
}

function renderBroken(broken: SourceHealth[]) {
  if (!broken.length) return "";
  const days = (since: string | null) => since ? Math.max(1, Math.floor((Date.now() - Date.parse(since)) / 86400_000)) : 0;
  const items = broken.map((row) => `<li style="margin:4px 0">${escape(row.name)} <span style="color:#fca5a5">(${days(row.failingSince)} dias)</span></li>`).join("");
  return `<tr><td style="padding:0 0 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid("#2A1215")}border:1px solid #7F1D1D;border-radius:14px">
      <tr><td style="padding:14px 16px;font-size:13px;line-height:1.5;color:#FECACA">
        <b style="color:#FFFFFF">⚠️ Fontes falhando há 3 dias ou mais</b><br>Elas não estão trazendo conteúdo novo.
        <ul style="margin:6px 0 8px;padding-left:18px">${items}</ul>
        <a href="${SITE}/admin/sources" style="color:#FCA5A5;font-weight:700;text-decoration:none">Ver saúde das fontes →</a>
      </td></tr>
    </table>
  </td></tr>`;
}

function renderStats(lines: Line[]) {
  const visible = lines.filter((item) => item.total > 0);
  if (!visible.length) return "";
  const cards = visible.map((item) => {
    const notes = [
      item.recent ? `<span style="color:#86EFAC">+${item.recent} nas últimas 24h</span>` : "",
      item.old ? `<span style="color:#FCD34D">${item.old} parado${item.old === 1 ? "" : "s"} há +${OLD_AFTER_DAYS} dias</span>` : "",
    ].filter(Boolean).join(`<span style="color:${FAINT}"> · </span>`);
    return `<tr><td style="padding:0 0 8px">
      <a href="${SITE}${item.href}" style="text-decoration:none;display:block">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid(CARD_2)}border:1px solid ${LINE};border-radius:14px">
        <tr>
          <td style="padding:12px 16px;font-size:14px;line-height:1.4;color:#E9D5FF;font-weight:700">${item.label}
            ${notes ? `<div style="font-size:12px;font-weight:400;margin-top:3px">${notes}</div>` : ""}</td>
          <td align="right" style="padding:12px 16px;font-size:26px;font-weight:800;color:#FFFFFF;white-space:nowrap">${item.total}</td>
        </tr>
      </table></a>
    </td></tr>`;
  }).join("");
  return `<tr><td style="padding:0 0 6px;font-size:11px;letter-spacing:2px;color:${MUTED};font-weight:700">ESPERANDO VOCÊ</td></tr>${cards}`;
}

function renderGroups(groups: DigestGroup[], stale: number) {
  if (!groups.length) {
    return `<tr><td style="padding:14px 0 6px;font-size:11px;letter-spacing:2px;color:${MUTED};font-weight:700">O QUE ENTROU NAS ÚLTIMAS 24H</td></tr>
    <tr><td style="padding:4px 0 20px;font-size:14px;line-height:1.5;color:${MUTED}">Nada novo entrou para revisar nas últimas 24h.${stale ? ` Ainda há itens parados há mais de ${OLD_AFTER_DAYS} dias (acima).` : ""}</td></tr>`;
  }
  const blocks = groups.map((group) => {
    const items = group.items.map((item, index) => {
      const title = escape(item.title.length > 110 ? `${item.title.slice(0, 107)}…` : item.title);
      const meta = [escape(item.source), item.extra ? escape(item.extra) : "", formatTime(item.when)].filter(Boolean).join(" · ");
      return `<tr><td style="padding:10px 16px;${index ? `border-top:1px solid ${LINE};` : ""}">
        ${item.url ? `<a href="${escape(item.url)}" style="color:#FFFFFF;text-decoration:none;font-size:14px;line-height:1.4;font-weight:600">${title}</a>` : `<span style="color:#FFFFFF;font-size:14px;line-height:1.4;font-weight:600">${title}</span>`}
        <div style="font-size:12px;line-height:1.4;color:${MUTED};margin-top:2px">${meta}</div>
      </td></tr>`;
    }).join("");
    const more = group.more ? `<tr><td style="padding:8px 16px 12px;border-top:1px solid ${LINE};font-size:12px"><a href="${SITE}${group.href}" style="color:#C4B5FD;text-decoration:none;font-weight:700">+ ${group.more} a mais na Revisão →</a></td></tr>` : "";
    return `<tr><td style="padding:0 0 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid(CARD)}border:1px solid ${LINE};border-radius:14px">
        <tr><td style="padding:12px 16px 4px;font-size:12px;font-weight:800;letter-spacing:1px;color:${group.tone}">● ${group.type.toUpperCase()} <span style="color:${FAINT};font-weight:400;letter-spacing:0">(${group.items.length + group.more})</span></td></tr>
        ${items}${more}
      </table>
    </td></tr>`;
  }).join("");
  return `<tr><td style="padding:14px 0 6px;font-size:11px;letter-spacing:2px;color:${MUTED};font-weight:700">O QUE ENTROU NAS ÚLTIMAS 24H</td></tr>${blocks}`;
}

export function renderDigest(lines: Line[], groups: DigestGroup[], backlog: number, broken: SourceHealth[], now = new Date(), traffic: Traffic | null = null) {
  const stale = lines.reduce((sum, item) => sum + item.old, 0);
  const visitors = traffic?.report.pageviews ? traffic.report.visitors : 0;
  const today = now.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" });
  const recent = groups.reduce((sum, group) => sum + group.items.length + group.more, 0);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<style>
  :root { color-scheme: dark; supported-color-schemes: dark; }
  /* Gmail app dark mode inverts colours; these two layers invert them back. */
  u + .body .gmail-screen { background:#000; mix-blend-mode:screen; }
  u + .body .gmail-difference { background:#000; mix-blend-mode:difference; }
</style></head>
<body class="body" style="margin:0;padding:0;${fill(BG)}" bgcolor="${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${visitors ? `Ontem: ${visitors} ${visitors === 1 ? "pessoa" : "pessoas"} no site. ` : ""}${recent ? `${recent} ${recent === 1 ? "item novo" : "itens novos"} nas últimas 24h.` : "Itens esperando sua revisão."} Nada foi publicado sem você.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${BG}" style="${fill(BG)}${FONT}">
<tr><td align="center" style="padding:0">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="margin:0 auto;max-width:560px">
  <tr><td style="padding:0;height:4px;background-color:${VIOLET};background-image:linear-gradient(90deg,${VIOLET},${PINK});font-size:0;line-height:0">&nbsp;</td></tr>
  <tr><td style="padding:24px 20px 10px"><img src="${SITE}/icons/icon-192.png" width="44" height="44" alt="Monster Archive" style="display:block;border-radius:12px;border:0"></td></tr>
</table>
<div class="gmail-screen"><div class="gmail-difference">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="margin:0 auto;max-width:560px;${FONT}">
  <tr><td style="padding:0 20px;font-size:16px;font-weight:900;letter-spacing:1.5px;color:#FFFFFF">MONSTER ARCHIVE<div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#A78BFA">RESUMO DO ADMIN</div></td></tr>
  <tr><td style="padding:14px 20px 4px;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF">${traffic ? "Seu resumo do dia" : "Conteúdo esperando sua revisão"}</td></tr>
  <tr><td style="padding:0 20px 18px;font-size:14px;line-height:1.5;color:${MUTED}">${today.charAt(0).toUpperCase()}${today.slice(1)} · ${traffic ? "Acessos de ontem e o que espera sua revisão." : "Resumo da busca automática."} Nada foi publicado sem você.</td></tr>
  <tr><td style="padding:0 20px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${renderTraffic(traffic)}
      ${renderBroken(broken)}
      ${renderStats(lines)}
      ${renderGroups(groups, stale)}
      ${backlog ? `<tr><td style="padding:4px 0 0;font-size:13px;line-height:1.5;color:${MUTED}">Também há <b style="color:#FFFFFF">${backlog}</b> vídeos antigos das suas fontes que nunca entraram no acervo (seção "Vídeos antigos nunca importados").</td></tr>` : ""}
      <tr><td style="padding:22px 0 26px">
        <a href="${SITE}/admin/review" style="display:inline-block;background-color:${VIOLET};color:#FFFFFF;padding:14px 24px;border-radius:999px;font-size:15px;font-weight:800;text-decoration:none">Abrir a Revisão →</a>
      </td></tr>
      <tr><td style="padding:16px 0 28px;border-top:1px solid ${LINE};font-size:11px;line-height:1.5;color:${FAINT}">Você recebe este e-mail porque é admin do Monster Archive. Ele chega todo dia às 8h (Brasília) com os acessos do dia anterior e o que espera sua revisão.<br><a href="${SITE}" style="color:${FAINT}">themonsterarchive.com</a></td></tr>
    </table>
  </td></tr>
</table>
</div></div>
</td></tr></table>
</body></html>`;
}

/* ------------------------------------------------------------- Building */

export type DigestContent = { lines: Line[]; groups: DigestGroup[]; backlog: number; broken: SourceHealth[]; recent: number; stale: number; total: number; traffic: Traffic | null };

export async function buildDigest(db: ServiceDatabase, now = new Date()): Promise<DigestContent> {
  const since = new Date(now.getTime() - 24 * 3600_000).toISOString();
  const old = new Date(now.getTime() - OLD_AFTER_DAYS * 86400_000).toISOString();

  const [lines, groups] = await Promise.all([
    Promise.all([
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
    ]),
    // The detailed list is a bonus: if it fails, the e-mail still goes out with the counts.
    loadRecentItems(db, since).catch((error) => {
      console.error("Review digest item list failed:", error instanceof Error ? error.message : error);
      return [] as DigestGroup[];
    }),
  ]);
  const backlog = await count(db.from("watch_import_discoveries").select("source_id", head).eq("status", "seen"));
  const broken = (await loadSourceHealth(db, now).catch(() => [])).filter((row) => row.status === "alert");
  // Yesterday's visits (Brasília). Optional: if the counter fails, the review part still goes out.
  const traffic = await loadTraffic(db, now).catch(() => null);

  const recent = lines.reduce((sum, item) => sum + item.recent, 0);
  const stale = lines.reduce((sum, item) => sum + item.old, 0);
  const total = lines.reduce((sum, item) => sum + item.total, 0);
  return { lines, groups, backlog, broken, recent, stale, total, traffic };
}

function subjectFor(content: DigestContent) {
  const visitors = content.traffic?.report.pageviews ? content.traffic.report.visitors : 0;
  const review = reviewSubject(content);
  if (!visitors) return review;
  const people = `${visitors.toLocaleString("pt-BR")} ${visitors === 1 ? "pessoa" : "pessoas"} no site ontem`;
  return review ? `${review} · ${people}` : `Monster Archive: ${people}`;
}

function reviewSubject({ recent, stale, broken }: DigestContent) {
  if (!recent && !stale && !broken.length) return "";
  return !recent && !stale
    ? `Monster Archive: ${broken.length} ${broken.length === 1 ? "fonte falhando" : "fontes falhando"} há 3 dias ou mais`
    : recent
    ? `Monster Archive: ${recent} ${recent === 1 ? "novo item" : "novos itens"} para revisar`
    : `Monster Archive: ${stale} ${stale === 1 ? "item parado" : "itens parados"} há mais de ${OLD_AFTER_DAYS} dias`;
}

async function deliver(apiKey: string, to: string, subject: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.REVIEW_DIGEST_FROM || "Monster Archive <account@themonsterarchive.com>",
      to: to.split(",").map((address) => address.trim()).filter(Boolean),
      subject,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!response?.ok) console.error("Review digest could not be sent:", response?.status ?? "network_error");
  return Boolean(response?.ok);
}

/** Admin "send a test now": same content, always sent, not counted as the daily e-mail. */
export async function sendReviewDigestTest(db: ServiceDatabase): Promise<"sent" | "not_configured" | "send_failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.REVIEW_DIGEST_TO;
  if (!apiKey || !to) return "not_configured";
  const now = new Date();
  const content = await buildDigest(db, now);
  const ok = await deliver(apiKey, to, `[Teste] ${subjectFor(content)}`, renderDigest(content.lines, content.groups, content.backlog, content.broken, now, content.traffic));
  return ok ? "sent" : "send_failed";
}

/** Sends the daily review e-mail when something is new or waiting for too long. */
export async function sendReviewDigest(db: ServiceDatabase, now = new Date()): Promise<DigestResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.REVIEW_DIGEST_TO;
  if (!apiKey || !to) return { sent: false, reason: "not_configured" };

  // Never send twice in the same day, even if the job runs again.
  const { data: previous, error: previousError } = await db.from("automation_runs")
    .select("id").eq("job", "review_digest").gte("started_at", new Date(now.getTime() - 20 * 3600_000).toISOString()).limit(1);
  if (previousError) throw new Error(previousError.message);
  if (previous?.length) return { sent: false, reason: "already_sent" };

  const content = await buildDigest(db, now);
  const { recent, stale, total, backlog, broken, traffic } = content;
  if (!recent && !stale && !broken.length && !traffic?.report.pageviews) return { sent: false, reason: "nothing_to_report" };

  const ok = await deliver(apiKey, to, subjectFor(content), renderDigest(content.lines, content.groups, backlog, broken, now, traffic));
  if (!ok) return { sent: false, reason: "send_failed" };

  await db.from("automation_runs").insert({
    job: "review_digest",
    started_at: now.toISOString(),
    finished_at: new Date().toISOString(),
    summary: {
      recent, stale, total, backlog, brokenSources: broken.map((row) => row.name),
      ...(traffic ? { traffic: { day: traffic.report.day, visitors: traffic.report.visitors, pageviews: traffic.report.pageviews, loggedIn: traffic.report.logged_in } } : {}),
    },
  });
  return { sent: true, total };
}
