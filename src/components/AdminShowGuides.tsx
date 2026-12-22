"use client";

import { useState } from "react";

import { sendShows } from "@/components/AdminEventWatchLinks";
import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import { guideToForm, type GuideForm } from "@/lib/shows/form";
import type { GuideDate, SectionForm, ShowGuide } from "@/lib/shows/model";

const input = "mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none";
const label = "text-xs font-bold text-zinc-300";
const NEW_SECTION: SectionForm = { icon: "📌", tone: "info", titlePt: "", titleEn: "", itemsPt: "", itemsEn: "", sources: "" };

/** What really was played on one night. Shows at the top of the guide as soon as it is saved. */
function SetlistForm({ date, onSaved }: { date: GuideDate; onSaved: (setlist: string[], source: string | null) => void }) {
  const { t } = useAdminLocale();
  const [setlist, setSetlist] = useState(date.setlist.join("\n"));
  const [source, setSource] = useState(date.setlistSourceUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const { ok, payload } = await sendShows({ action: "setlist", eventId: date.eventId, setlist, sourceUrl: source });
    setBusy(false);
    setMessage(ok ? t("Setlist saved.") : t("Could not save. A setlist needs a source link that starts with https://."));
    if (ok) onSaved(payload.setlist, payload.sourceUrl);
  }

  return (
    <form onSubmit={save} className="rounded-lg border border-white/10 p-4">
      <h4 className="text-sm font-bold">{date.startsOn.split("-").reverse().join("/")}</h4>
      <textarea aria-label={t("Songs of the night")} rows={8} className={input} value={setlist} onChange={(event) => setSetlist(event.target.value)} placeholder={"WE GO UP\nHavana | RORA\n# Encore\nSUPA DUPA LUV"} />
      <label className={`${label} mt-3 block`}>{t("Source link")}
        <input type="url" pattern="https://.*" className={input} value={source} onChange={(event) => setSource(event.target.value)} placeholder="https://" />
      </label>
      <button type="submit" disabled={busy} className={`${adminButton.primary} mt-3`}>{t("Save setlist")}</button>
      {message ? <p role="status" className="mt-2 text-sm text-amber-200">{message}</p> : null}
    </form>
  );
}

export default function AdminShowGuides({ initial }: { initial: ShowGuide[] }) {
  const { t } = useAdminLocale();
  const [guides, setGuides] = useState(initial);
  const [form, setForm] = useState<GuideForm | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const set = <K extends keyof GuideForm>(key: K, value: GuideForm[K]) => setForm((current) => (current ? { ...current, [key]: value } : current));
  const setSection = (index: number, change: Partial<SectionForm>) =>
    setForm((current) => (current ? { ...current, sections: current.sections.map((section, at) => (at === index ? { ...section, ...change } : section)) } : current));
  const replace = (id: string, change: Partial<ShowGuide>) => setGuides((current) => current.map((guide) => (guide.id === id ? { ...guide, ...change } : guide)));

  function problem(part: unknown): string {
    if (typeof part === "string" && part.startsWith("section:")) {
      return `${t("Check this part of the guide")}: ${part.slice(8)}. ${t("Both titles are needed, the Portuguese and English texts need the same number of lines, and at least one source written as Name | https://link.")}`;
    }
    if (part === "checklist") return t("The checklist needs the same number of lines in Portuguese and English.");
    if (part === "songs") return t("Check the songs: up to 60 lines, and a source link that starts with https://.");
    return t("Check the titles, the venue, the address, the times and the date of the last check.");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy("form"); setMessage("");
    const { ok, payload } = await sendShows({ action: "save", ...form });
    setBusy("");
    if (!ok) { setMessage(payload?.error === "invalid_guide" ? problem(payload.part) : t("Could not save. Try again.")); return; }
    replace(form.id, payload.guide as ShowGuide);
    setForm(null);
    setMessage(t("Guide saved."));
  }

  async function publish(guide: ShowGuide) {
    setBusy(guide.id); setMessage("");
    const { ok } = await sendShows({ action: "publish", id: guide.id, published: !guide.published });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    replace(guide.id, { published: !guide.published });
  }

  if (form) {
    const field = (key: "titlePt" | "titleEn" | "venueName" | "address" | "tourSongsNotePt" | "tourSongsNoteEn", name: string, max: number, required = true) => (
      <label className={label}>{t(name)}{required ? " *" : ""}
        <input required={required} maxLength={max} className={input} value={form[key]} onChange={(event) => set(key, event.target.value)} />
      </label>
    );
    return (
      <form onSubmit={save} className="mt-6 space-y-4">
        <div className={`${adminPanel} grid gap-4 p-5 sm:grid-cols-2`}>
          {field("titlePt", "Title (Portuguese)", 120)}
          {field("titleEn", "Title (English)", 120)}
          <label className={label}>{t("Introduction (Portuguese)")}
            <textarea rows={3} maxLength={600} className={input} value={form.introPt} onChange={(event) => set("introPt", event.target.value)} />
          </label>
          <label className={label}>{t("Introduction (English)")}
            <textarea rows={3} maxLength={600} className={input} value={form.introEn} onChange={(event) => set("introEn", event.target.value)} />
          </label>
          {field("venueName", "Venue", 160)}
          {field("address", "Address", 300)}
          <label className={label}>{t("Doors open (local time)")}
            <input type="time" className={input} value={form.doorsTime} onChange={(event) => set("doorsTime", event.target.value)} />
          </label>
          <label className={label}>{t("Show starts (local time)")}
            <input type="time" className={input} value={form.showTime} onChange={(event) => set("showTime", event.target.value)} />
          </label>
          <label className={label}>{t("Last checked with the official pages")} *
            <input required type="date" className={input} value={form.checkedOn} onChange={(event) => set("checkedOn", event.target.value)} />
          </label>
        </div>

        {form.sections.map((section, index) => (
          <fieldset key={index} className={`${adminPanel} grid gap-4 p-5 sm:grid-cols-2`}>
            <legend className="sr-only">{t("Part")} {index + 1}</legend>
            <div className="flex flex-wrap items-end gap-3 sm:col-span-2">
              <span className="pb-2 text-sm font-black text-purple-300">{t("Part")} {index + 1}</span>
              <label className={`${label} w-20`}>{t("Icon")}
                <input maxLength={8} className={input} value={section.icon} onChange={(event) => setSection(index, { icon: event.target.value })} />
              </label>
              <label className={label}>{t("Style")}
                <select className={input} value={section.tone} onChange={(event) => setSection(index, { tone: event.target.value as SectionForm["tone"] })}>
                  <option value="info">{t("Information")}</option>
                  <option value="yes">{t("Allowed (green)")}</option>
                  <option value="no">{t("Not allowed (red)")}</option>
                </select>
              </label>
              <button type="button" onClick={() => { if (window.confirm(t("Remove this part?"))) set("sections", form.sections.filter((_, at) => at !== index)); }} className={`${adminButton.danger} ml-auto`}>{t("Remove")}</button>
            </div>
            <label className={label}>{t("Title (Portuguese)")} *
              <input required maxLength={80} className={input} value={section.titlePt} onChange={(event) => setSection(index, { titlePt: event.target.value })} />
            </label>
            <label className={label}>{t("Title (English)")} *
              <input required maxLength={80} className={input} value={section.titleEn} onChange={(event) => setSection(index, { titleEn: event.target.value })} />
            </label>
            <label className={label}>{t("Texts in Portuguese, one per line")} *
              <textarea required rows={7} className={input} value={section.itemsPt} onChange={(event) => setSection(index, { itemsPt: event.target.value })} />
            </label>
            <label className={label}>{t("Texts in English, in the same order")} *
              <textarea required rows={7} className={input} value={section.itemsEn} onChange={(event) => setSection(index, { itemsEn: event.target.value })} />
            </label>
            <label className={`${label} sm:col-span-2`}>{t("Sources, one per line: Name | https://link")} *
              <textarea required rows={2} className={input} value={section.sources} onChange={(event) => setSection(index, { sources: event.target.value })} />
            </label>
          </fieldset>
        ))}
        <button type="button" onClick={() => set("sections", [...form.sections, { ...NEW_SECTION }])} className={adminButton.secondary}>+ {t("Add a part")}</button>

        <div className={`${adminPanel} grid gap-4 p-5 sm:grid-cols-2`}>
          <label className={label}>{t("What to bring, in Portuguese (one per line)")}
            <textarea rows={9} className={input} value={form.checklistPt} onChange={(event) => set("checklistPt", event.target.value)} />
          </label>
          <label className={label}>{t("What to bring, in English (same order)")}
            <textarea rows={9} className={input} value={form.checklistEn} onChange={(event) => set("checklistEn", event.target.value)} />
          </label>
        </div>

        <div className={`${adminPanel} grid gap-4 p-5 sm:grid-cols-2`}>
          <label className={`${label} sm:col-span-2`}>{t("Songs of an earlier show of the tour (one per line; solo: Song | MEMBER; block title: # Encore)")}
            <textarea rows={10} className={input} value={form.tourSongs} onChange={(event) => set("tourSongs", event.target.value)} />
          </label>
          {field("tourSongsNotePt", "Note (Portuguese)", 400, false)}
          {field("tourSongsNoteEn", "Note (English)", 400, false)}
          <label className={`${label} sm:col-span-2`}>{t("Source link")}
            <input type="url" pattern="https://.*" className={input} value={form.tourSongsSourceUrl} onChange={(event) => set("tourSongsSourceUrl", event.target.value)} />
          </label>
        </div>

        {message ? <p role="alert" className="text-sm text-amber-200">{message}</p> : null}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy === "form"} className={adminButton.primary}>{t("Save guide")}</button>
          <button type="button" onClick={() => { setForm(null); setMessage(""); }} className={adminButton.secondary}>{t("Cancel")}</button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {message ? <p role="status" className="text-sm text-amber-200">{message}</p> : null}
      {guides.length === 0 ? <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t("No show guides yet.")}</p> : guides.map((guide) => (
        <article key={guide.id} className={`${adminPanel} p-5`}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-black">{guide.titlePt}</h2>
              <p className="mt-1 text-xs text-zinc-400">{guide.venueName} · {t("Last checked with the official pages")}: {guide.checkedOn.split("-").reverse().join("/")}</p>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${guide.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-200"}`}>{guide.published ? t("Published") : t("Draft")}</span>
            <button type="button" disabled={busy === guide.id} onClick={() => publish(guide)} className={adminButton.secondary}>{guide.published ? t("Hide") : t("Publish")}</button>
            <button type="button" onClick={() => { setForm(guideToForm(guide)); setMessage(""); }} className={adminButton.secondary}>{t("Edit")}</button>
            {guide.published ? <a href={`/shows/${guide.slug}`} target="_blank" rel="noopener" className={adminButton.link}>{t("Open the guide")} ↗</a> : null}
          </div>
          <h3 className="mt-5 text-sm font-black">{t("Setlist of each night")}</h3>
          <p className="mt-1 text-xs leading-5 text-zinc-400">{t("Fill in after the show, one song per line. Solo: Song | MEMBER. Block title: # Encore. It shows at the top of the guide.")}</p>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {guide.dates.map((date) => (
              <SetlistForm
                key={date.eventId}
                date={date}
                onSaved={(setlist, source) => replace(guide.id, { dates: guide.dates.map((item) => (item.eventId === date.eventId ? { ...item, setlist, setlistSourceUrl: source } : item)) })}
              />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
