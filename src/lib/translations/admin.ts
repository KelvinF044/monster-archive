import type { SupabaseClient } from "@supabase/supabase-js";

import type { BetaLang } from "@/lib/i18n/config";
import type { TranslationStatus } from "@/lib/translations/model";

export type AdminTranslation = {
  id: string; lang: BetaLang; kind: string; field: string; page: string | null; source: string; text: string | null;
  status: TranslationStatus; problems: string[]; attempts: number; updatedAt: string;
};
export type AdminTranslationReport = {
  id: string; lang: BetaLang; page: string; excerpt: string | null; note: string | null; createdAt: string;
  /** The saved translation that holds the reported text. None = a text of the site itself (menus, buttons). */
  translation: AdminTranslation | null;
};
export const TRANSLATION_TABS = ["reports", "failed", "auto", "reviewed"] as const;
export type TranslationTab = (typeof TRANSLATION_TABS)[number];
export type TranslationsView = {
  counts: Record<TranslationTab, number>;
  /** Published texts still without translation. */
  waiting: number;
  reports: AdminTranslationReport[];
  items: AdminTranslation[];
};

export const TRANSLATIONS_PER_PAGE = 30;
export const TRANSLATION_COLUMNS = "id, lang, kind, field, page, source, text, status, problems, attempts, updated_at";

type Row = Omit<AdminTranslation, "updatedAt"> & { updated_at: string };

export function toAdminTranslation({ updated_at, ...row }: Row): AdminTranslation {
  return { ...row, problems: row.problems ?? [], updatedAt: updated_at };
}

const flat = (text: string) => text.replace(/\s+/g, " ").trim();

/** One tab of Admin > Translations. `db` is the administrator's session (RLS). */
export async function loadTranslations(db: SupabaseClient, tab: TranslationTab, lang: BetaLang | null, page = 1): Promise<TranslationsView> {
  const count = async (status: TranslationStatus) => {
    const { count: total, error } = await db.from("content_translations").select("id", { count: "exact", head: true }).eq("status", status);
    if (error) throw error;
    return total ?? 0;
  };
  const from = (page - 1) * TRANSLATIONS_PER_PAGE;

  const [reports, failed, auto, reviewed, waiting, items] = await Promise.all([
    db.from("translation_reports").select("id, lang, page, excerpt, note, created_at", { count: "exact" }).eq("status", "open").order("created_at", { ascending: false }).limit(50),
    count("failed"), count("auto"), count("reviewed"),
    db.rpc("missing_translations", { p_limit: 200 }),
    (async () => {
      if (tab === "reports") return [];
      let query = db.from("content_translations").select(TRANSLATION_COLUMNS).eq("status", tab);
      if (lang) query = query.eq("lang", lang);
      const { data, error } = await query.order("updated_at", { ascending: false }).order("id").range(from, from + TRANSLATIONS_PER_PAGE - 1);
      if (error) throw error;
      return ((data ?? []) as Row[]).map(toAdminTranslation);
    })(),
  ]);
  if (reports.error) throw reports.error;

  const open = (reports.data ?? []).filter((report) => !lang || report.lang === lang);
  let saved: AdminTranslation[] = [];
  if (tab === "reports" && open.length) {
    const { data } = await db.from("content_translations").select(TRANSLATION_COLUMNS).not("text", "is", null).order("updated_at", { ascending: false }).limit(1000);
    saved = ((data ?? []) as Row[]).map(toAdminTranslation);
  }
  return {
    counts: { reports: reports.count ?? 0, failed, auto, reviewed },
    waiting: waiting.error ? 0 : (waiting.data ?? []).length,
    reports: tab !== "reports" ? [] : open.map((report) => {
      const excerpt = flat(report.excerpt ?? "");
      const matches = excerpt ? saved.filter((item) => item.lang === report.lang && (flat(item.text!).includes(excerpt) || excerpt.includes(flat(item.text!)))) : [];
      return {
        id: report.id, lang: report.lang, page: report.page, excerpt: report.excerpt, note: report.note, createdAt: report.created_at,
        translation: matches.find((item) => item.page === report.page) ?? matches[0] ?? null,
      };
    }),
    items,
  };
}

/** Open reports and refused translations, for the dashboard. Zero while the tables do not exist. */
export async function translationAlerts(db: SupabaseClient) {
  const [reports, failed] = await Promise.all([
    db.from("translation_reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    db.from("content_translations").select("id", { count: "exact", head: true }).eq("status", "failed").gte("attempts", 3),
  ]);
  return { reports: reports.count ?? 0, failed: failed.count ?? 0 };
}
