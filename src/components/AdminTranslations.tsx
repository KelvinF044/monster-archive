"use client";

import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import { TRANSLATIONS_PER_PAGE, type AdminTranslation, type TranslationTab, type TranslationsView } from "@/lib/translations/admin";

const TABS: { id: TranslationTab; label: string; empty: string }[] = [
  { id: "reports", label: "Reported", empty: "No reports waiting. Visitors send them with the \"Report translation\" button." },
  { id: "failed", label: "With a problem", empty: "No translation was refused by the automatic checks." },
  { id: "auto", label: "Automatic translations", empty: "No automatic translations yet." },
  { id: "reviewed", label: "Reviewed", empty: "No reviewed translations yet." },
];
const LANG = { ko: "Korean", ja: "Japanese" };
const KIND: Record<string, string> = { news: "News", event: "Event", trophy: "Trophy", vote: "Vote", collection: "Video collection", watch_link: "Where to watch" };
const FIELD: Record<string, string> = { title: "title", summary: "summary", body: "text", image: "image description", note: "note", category: "category", stage: "round", description: "description" };
const PROBLEM: Record<string, string> = {
  names: "A name is missing", numbers: "A number is missing", extra: "A number that is not in the original", language: "Wrong language",
  length: "Too short or too long", english: "Part stayed in English", paragraphs: "Different number of paragraphs", format: "Strange symbols", empty: "Empty answer",
};
const area = "w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm leading-6 text-white focus:border-purple-400 focus:outline-none";

async function send(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/translations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return { ok: Boolean(response?.ok), payload: await response?.json().catch(() => null) };
}

export default function AdminTranslations({ initial }: { initial: TranslationsView }) {
  const { t, locale } = useAdminLocale();
  const [view, setView] = useState(initial);
  const [tab, setTab] = useState<TranslationTab>("reports");
  const [lang, setLang] = useState<"" | "ko" | "ja">("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const time = (value: string) => new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value));
  const problemText = (codes: string[]) => codes.map((code) => {
    const [kind, detail] = code.split(/:(.*)/);
    return `${t(PROBLEM[kind] ?? kind)}${detail ? ` (${detail})` : ""}`;
  }).join(" · ");

  async function open(next: { tab?: TranslationTab; lang?: "" | "ko" | "ja"; page?: number }) {
    const target = { tab: next.tab ?? tab, lang: next.lang ?? lang, page: next.page ?? 1 };
    setBusy("list");
    const response = await fetch(`/api/admin/translations?${new URLSearchParams({ tab: target.tab, lang: target.lang, page: String(target.page) })}`).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy("");
    if (!response?.ok || !data?.counts) { setMessage(t("Unable to load the translations. Refresh the page or check the database connection.")); return; }
    setTab(target.tab); setLang(target.lang); setPage(target.page); setView(data as TranslationsView);
  }

  async function translateMissing() {
    setBusy("missing"); setMessage("");
    const { ok, payload } = await send({ action: "translate_missing" });
    const run = payload?.run as { translated: number; refused: number; waiting: number; error: string | null } | undefined;
    await open({ page: 1 });
    if (!ok || !run) setMessage(t("Could not save. Try again."));
    else if (run.error && !run.translated) setMessage(t("The automatic translation is not answering now. It tries again every hour by itself."));
    else setMessage(`${run.translated} ${t("translated")}${run.refused ? ` · ${run.refused} ${t("refused by the checks")}` : ""}${run.waiting ? ` · ${run.waiting} ${t("still waiting")}` : ""}`);
  }

  async function change(item: AdminTranslation, action: "review" | "redo", text?: string) {
    setBusy(item.id); setMessage("");
    const { ok, payload } = await send({ action, id: item.id, ...(text === undefined ? {} : { text }) });
    setBusy("");
    if (!ok || !payload?.item) {
      setMessage(payload?.error === "refused" ? `${t("The new translation was refused, so the current one stays:")} ${problemText(payload.problems ?? [])}`
        : payload?.error === "ai_unavailable" ? t("The automatic translation is not answering now. It tries again every hour by itself.") : t("Could not save. Try again."));
      return;
    }
    const saved = payload.item as AdminTranslation;
    setMessage(action === "review" ? t("Saved and marked as reviewed.") : saved.status === "failed" ? `${t("Refused again:")} ${problemText(saved.problems)}` : t("New translation saved."));
    setView((current) => ({
      ...current,
      counts: saved.status === item.status ? current.counts : { ...current.counts, [item.status]: current.counts[item.status] - 1, [saved.status]: current.counts[saved.status] + 1 },
      items: current.items.map((row) => (row.id === saved.id ? saved : row)),
      reports: current.reports.map((report) => (report.translation?.id === saved.id ? { ...report, translation: saved } : report)),
    }));
  }

  async function closeReport(id: string) {
    setBusy(id); setMessage("");
    const { ok } = await send({ action: "close_report", id });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setView((current) => ({ ...current, counts: { ...current.counts, reports: current.counts.reports - 1 }, reports: current.reports.filter((report) => report.id !== id) }));
  }

  const editor = (item: AdminTranslation) => (
    <Editor key={`${item.id}-${item.updatedAt}`} item={item} busy={Boolean(busy)} problems={problemText(item.problems)} onChange={change} />
  );
  const current = TABS.find((item) => item.id === tab)!;

  return (
    <div className="mt-2 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((item) => (
          <button key={item.id} type="button" disabled={Boolean(busy)} aria-pressed={tab === item.id} onClick={() => open({ tab: item.id })}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${tab === item.id ? "border-purple-300/60 bg-purple-500/20 text-white" : "border-white/10 text-zinc-400 hover:text-white"}`}>
            {t(item.label)} ({view.counts[item.id]})
          </button>
        ))}
        <select aria-label={t("Language")} value={lang} disabled={Boolean(busy)} onChange={(event) => open({ lang: event.target.value as "" | "ko" | "ja" })}
          className="rounded-lg border border-white/10 bg-[#111219] px-3 py-1.5 text-xs font-bold text-zinc-200">
          <option value="">{t("Both languages")}</option>
          <option value="ko">{t("Korean")}</option>
          <option value="ja">{t("Japanese")}</option>
        </select>
        {view.waiting > 0 ? (
          <button type="button" disabled={Boolean(busy)} onClick={translateMissing} className={`${adminButton.secondary} sm:ml-auto`}>
            {busy === "missing" ? t("Translating...") : `${t("Translate what is missing")} (${view.waiting}${view.waiting >= 200 ? "+" : ""})`}
          </button>
        ) : null}
      </div>
      {message ? <p role="status" className="text-sm text-amber-200">{message}</p> : null}

      {(tab === "reports" ? view.reports : view.items).length === 0 ? (
        <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t(current.empty)}</p>
      ) : (
        <ul className="space-y-3">
          {tab === "reports" ? view.reports.map((report) => (
            <li key={report.id} className={`${adminPanel} p-4`}>
              <p className="text-xs text-zinc-400">
                <b className="text-zinc-200">{t(LANG[report.lang])}</b> · {time(report.createdAt)} ·{" "}
                <a href={`${report.page}?lang=${report.lang}`} target="_blank" rel="noopener" className="break-all text-purple-300 hover:underline">{report.page} ↗</a>
              </p>
              {report.excerpt ? <p className="mt-2 whitespace-pre-wrap break-words text-sm text-white">“{report.excerpt}”</p> : null}
              {report.note ? <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-300"><b>{t("Suggestion:")}</b> {report.note}</p> : null}
              {report.translation ? <div className="mt-3 border-t border-white/10 pt-3">{editor(report.translation)}</div>
                : <p className="mt-3 text-xs text-zinc-500">{t("This text is part of the site itself (menus, buttons, fixed pages): ask Claude to correct it.")}</p>}
              <button type="button" disabled={Boolean(busy)} onClick={() => closeReport(report.id)} className={`${adminButton.secondary} mt-3`}>{t("Mark report as solved")}</button>
            </li>
          )) : view.items.map((item) => <li key={item.id} className={`${adminPanel} p-4`}>{editor(item)}</li>)}
        </ul>
      )}

      {tab !== "reports" && (page > 1 || view.items.length === TRANSLATIONS_PER_PAGE) ? (
        <div className="flex items-center gap-3">
          <button type="button" disabled={Boolean(busy) || page === 1} onClick={() => open({ page: page - 1 })} className={adminButton.secondary}>← {t("Previous")}</button>
          <span className="text-xs text-zinc-400">{page}</span>
          <button type="button" disabled={Boolean(busy) || view.items.length < TRANSLATIONS_PER_PAGE} onClick={() => open({ page: page + 1 })} className={adminButton.secondary}>{t("Next")} →</button>
        </div>
      ) : null}
    </div>
  );
}

function Editor({ item, busy, problems, onChange }: {
  item: AdminTranslation; busy: boolean; problems: string; onChange: (item: AdminTranslation, action: "review" | "redo", text?: string) => void;
}) {
  const { t } = useAdminLocale();
  const [text, setText] = useState(item.text ?? "");
  const changed = text.trim() !== (item.text ?? "");
  return (
    <div>
      <p className="text-xs text-zinc-400">
        <b className="text-zinc-200">{t(LANG[item.lang])}</b> · {t(KIND[item.kind] ?? item.kind)} ({t(FIELD[item.field] ?? item.field)})
        {item.page ? <> · <a href={`${item.page}?lang=${item.lang}`} target="_blank" rel="noopener" className="break-all text-purple-300 hover:underline">{t("See on the site")} ↗</a></> : null}
        {item.status === "reviewed" ? <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">{t("Reviewed")}</span> : null}
      </p>
      {problems ? <p className={`mt-2 text-xs font-bold ${item.status === "failed" ? "text-red-300" : "text-amber-200"}`}>{problems}{item.status === "failed" ? ` — ${t("English stays on the site")}` : ""}</p> : null}
      <div className="mt-2 grid gap-3 lg:grid-cols-2">
        <p className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-white/[0.03] px-3 py-2 text-sm leading-6 text-zinc-300">{item.source}</p>
        <textarea aria-label={t("Translation")} lang={item.lang} rows={Math.min(10, Math.max(2, Math.ceil(item.source.length / 70)))} maxLength={12000} className={area} value={text} onChange={(event) => setText(event.target.value)} />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {item.status !== "reviewed" || changed ? (
          <button type="button" disabled={busy || !text.trim()} onClick={() => onChange(item, "review", text)} className={adminButton.primary}>{changed ? t("Save correction") : t("Mark translation as reviewed")}</button>
        ) : null}
        <button type="button" disabled={busy} onClick={() => onChange(item, "redo")} className={adminButton.secondary}>{t("Redo automatic translation")}</button>
      </div>
    </div>
  );
}
