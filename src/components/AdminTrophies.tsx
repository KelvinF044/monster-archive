"use client";

import { useMemo, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import TrophyArt from "@/components/trophies/TrophyArt";
import type { Trophy } from "@/lib/trophies/data";
import { TROPHY_DESIGNS, trophyDesign, type TrophyKind } from "@/lib/trophies/designs";

type Form = {
  id: string | null; kind: TrophyKind; design: string; ceremony: string; plaque: string; category: string; categoryPt: string;
  work: string; year: string; date: string; sourceUrl: string; notesPt: string; notesEn: string; published: boolean;
};

const EMPTY: Form = {
  id: null, kind: "music_show", design: "m_countdown", ceremony: "", plaque: "", category: "1st place", categoryPt: "1º lugar",
  work: "", year: String(new Date().getFullYear()), date: "", sourceUrl: "", notesPt: "", notesEn: "", published: false,
};

const KIND_LABELS: Record<TrophyKind, string> = { music_show: "Music show", award: "Award", certification: "Certification", honor: "Plaque or milestone" };
const input = "mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none";

function toForm(trophy: Trophy): Form {
  return {
    id: trophy.id, kind: trophy.kind, design: trophy.design, ceremony: trophy.ceremony, plaque: trophy.plaque ?? "",
    category: trophy.category ?? "", categoryPt: trophy.categoryPt ?? "", work: trophy.work ?? "", year: String(trophy.year),
    date: trophy.date ?? "", sourceUrl: trophy.sourceUrl, notesPt: trophy.notesPt ?? "", notesEn: trophy.notesEn ?? "", published: trophy.published,
  };
}

async function send(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/trophies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const payload = await response?.json().catch(() => null);
  return { ok: Boolean(response?.ok), payload };
}

export default function AdminTrophies({ initial }: { initial: Trophy[] }) {
  const { t } = useAdminLocale();
  const [trophies, setTrophies] = useState(initial);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const drafts = trophies.filter((trophy) => !trophy.published).length;
  const designs = useMemo(() => TROPHY_DESIGNS.filter((design) => design.kind === form?.kind), [form?.kind]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => current ? { ...current, [key]: value } : current);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy("form"); setMessage("");
    const { ok, payload } = await send({ action: "save", ...form, year: Number(form.year) });
    setBusy("");
    if (!ok || !payload?.trophy) { setMessage(t("Could not save. Check the fields (the source must start with https://) and try again.")); return; }
    const saved = payload.trophy as Trophy;
    setTrophies((current) => form.id ? current.map((trophy) => trophy.id === saved.id ? saved : trophy) : [saved, ...current]);
    setForm(null);
    setMessage(t("Trophy saved."));
  }

  async function publish(trophy: Trophy, published: boolean) {
    setBusy(trophy.id); setMessage("");
    const { ok } = await send({ action: "publish", id: trophy.id, published });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setTrophies((current) => current.map((item) => item.id === trophy.id ? { ...item, published } : item));
  }

  async function publishAll() {
    for (const trophy of trophies.filter((item) => !item.published)) await publish(trophy, true);
  }

  async function remove(trophy: Trophy) {
    if (!window.confirm(t("Delete this trophy?"))) return;
    setBusy(trophy.id); setMessage("");
    const { ok } = await send({ action: "delete", id: trophy.id });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setTrophies((current) => current.filter((item) => item.id !== trophy.id));
  }

  if (form) {
    const design = trophyDesign(form.design, form.kind);
    return (
      <form onSubmit={save} className={`${adminPanel} mt-6 grid gap-5 p-5 md:grid-cols-[1fr_10rem]`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-zinc-300">{t("Type")}
            <select className={input} value={form.kind} onChange={(event) => {
              const kind = event.target.value as TrophyKind;
              setForm({ ...form, kind, design: TROPHY_DESIGNS.find((item) => item.kind === kind)?.key ?? form.design });
            }}>
              {(Object.keys(KIND_LABELS) as TrophyKind[]).map((kind) => <option key={kind} value={kind}>{t(KIND_LABELS[kind])}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Trophy drawing")}
            <select className={input} value={form.design} onChange={(event) => {
              const next = TROPHY_DESIGNS.find((item) => item.key === event.target.value);
              setForm({ ...form, design: event.target.value, ceremony: form.ceremony || (next && !["music_show", "award", "certification", "honor"].includes(next.key) ? next.label : form.ceremony) });
            }}>
              {designs.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Ceremony or show")} *
            <input required className={input} value={form.ceremony} onChange={(event) => set("ceremony", event.target.value)} placeholder="M Countdown" />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Plaque (short name)")}
            <input className={input} maxLength={40} value={form.plaque} onChange={(event) => set("plaque", event.target.value)} placeholder="MAMA" />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Category (English)")}
            <input className={input} value={form.category} onChange={(event) => set("category", event.target.value)} />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Category (Portuguese)")}
            <input className={input} value={form.categoryPt} onChange={(event) => set("categoryPt", event.target.value)} />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Song or album")}
            <input className={input} value={form.work} onChange={(event) => set("work", event.target.value)} placeholder="SHEESH" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-bold text-zinc-300">{t("Year")} *
              <input required type="number" min={2023} max={2100} className={input} value={form.year} onChange={(event) => set("year", event.target.value)} />
            </label>
            <label className="text-xs font-bold text-zinc-300">{t("Date")}
              <input type="date" className={input} value={form.date} onChange={(event) => set("date", event.target.value)} />
            </label>
          </div>
          <label className="text-xs font-bold text-zinc-300 sm:col-span-2">{t("Source link")} *
            <input required type="url" pattern="https://.*" className={input} value={form.sourceUrl} onChange={(event) => set("sourceUrl", event.target.value)} placeholder="https://" />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Note (Portuguese)")}
            <textarea rows={2} maxLength={600} className={input} value={form.notesPt} onChange={(event) => set("notesPt", event.target.value)} />
          </label>
          <label className="text-xs font-bold text-zinc-300">{t("Note (English)")}
            <textarea rows={2} maxLength={600} className={input} value={form.notesEn} onChange={(event) => set("notesEn", event.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-200 sm:col-span-2">
            <input type="checkbox" checked={form.published} onChange={(event) => set("published", event.target.checked)} />
            {t("Published (shows on the site)")}
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" disabled={busy === "form"} className={adminButton.primary}>{t("Save trophy")}</button>
            <button type="button" onClick={() => setForm(null)} className={adminButton.secondary}>{t("Cancel")}</button>
          </div>
          {message ? <p role="status" className="text-sm text-amber-200 sm:col-span-2">{message}</p> : null}
        </div>
        <div className="flex flex-col items-center gap-2 rounded-xl bg-gradient-to-b from-[#1a1325] to-[#0b0811] p-3">
          <TrophyArt design={design} className="h-36 w-auto" />
          <div className="rounded bg-gradient-to-b from-amber-200 to-amber-500 px-2 py-0.5 text-center text-black">
            <span className="block font-display text-sm leading-tight">{form.year}</span>
            <span className="block text-[10px] font-bold uppercase">{form.plaque || form.ceremony || "—"}</span>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setForm({ ...EMPTY })} className={adminButton.primary}>+ {t("New trophy")}</button>
        {drafts > 0 ? (
          <button type="button" disabled={Boolean(busy)} onClick={publishAll} className={adminButton.secondary}>{t("Publish all drafts")} ({drafts})</button>
        ) : null}
        <a href="/status/trophies" target="_blank" rel="noopener" className={adminButton.link}>{t("Open the Trophy Room")} ↗</a>
      </div>
      {message ? <p role="status" className="text-sm text-amber-200">{message}</p> : null}
      {trophies.length === 0 ? (
        <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t("No trophies yet.")}</p>
      ) : (
        <ul className={`${adminPanel} divide-y divide-white/5`}>
          {trophies.map((trophy) => (
            <li key={trophy.id} className="flex flex-wrap items-center gap-3 p-3">
              <TrophyArt design={trophyDesign(trophy.design, trophy.kind)} className="h-12 w-auto shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">
                  {trophy.year} · {trophy.ceremony}{trophy.work ? ` · ${trophy.work}` : ""}
                </p>
                <p className="truncate text-xs text-zinc-400">
                  {t(KIND_LABELS[trophy.kind])} · {trophy.category ?? "—"}{trophy.date ? ` · ${trophy.date}` : ""} ·{" "}
                  <a href={trophy.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-purple-300 hover:underline">{t("source")} ↗</a>
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${trophy.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-200"}`}>
                {trophy.published ? t("Published") : t("Draft")}
              </span>
              <div className="flex gap-2">
                <button type="button" disabled={busy === trophy.id} onClick={() => publish(trophy, !trophy.published)} className={adminButton.secondary}>
                  {trophy.published ? t("Hide") : t("Publish")}
                </button>
                <button type="button" onClick={() => setForm(toForm(trophy))} className={adminButton.secondary}>{t("Edit")}</button>
                <button type="button" disabled={busy === trophy.id} onClick={() => remove(trophy)} className={adminButton.danger}>{t("Delete")}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
