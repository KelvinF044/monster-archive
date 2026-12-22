"use client";

import { useEffect, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { WatchLink } from "@/lib/shows/data";

const input = "mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none";
const EMPTY = { label: "", url: "", notePt: "", noteEn: "" };

export async function sendShows(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/shows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const payload = await response?.json().catch(() => null);
  return { ok: Boolean(response?.ok), payload };
}

/** "Where to watch" of one event. Saves right away and works on published events too. */
export default function AdminEventWatchLinks({ eventId }: { eventId: string }) {
  const { t } = useAdminLocale();
  const [links, setLinks] = useState<WatchLink[] | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    sendShows({ action: "watch_links", eventId }).then(({ ok, payload }) => {
      if (!active) return;
      if (ok) setLinks(payload.links);
      else setMessage(t("Unable to load the links. Refresh the page."));
    });
    return () => { active = false; };
  }, [eventId, t]);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const { ok, payload } = await sendShows({ action: "add_watch_link", eventId, ...form });
    setBusy(false);
    if (!ok) {
      setMessage(payload?.error === "duplicate_link" ? t("This link is already on the list.") : t("Could not save. The link must start with https://."));
      return;
    }
    setLinks((current) => [...(current ?? []), payload.link as WatchLink]);
    setForm(EMPTY);
  }

  async function remove(id: string) {
    setBusy(true); setMessage("");
    const { ok } = await sendShows({ action: "remove_watch_link", id });
    setBusy(false);
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setLinks((current) => (current ?? []).filter((link) => link.id !== id));
  }

  return (
    <section className={`${adminPanel} mt-5 p-4`}>
      <h3 className="text-sm font-black">{t("Where to watch")}</h3>
      <p className="mt-2 text-xs leading-5 text-zinc-400">{t("Official places to watch this event, live or later. They show on the event page as soon as you add them.")}</p>
      {links?.length ? (
        <ul className="mt-3 space-y-2">
          {links.map((link) => (
            <li key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3">
              <div className="min-w-0">
                <p className="text-xs font-bold">{link.label}{link.notePt ? <span className="font-normal text-zinc-400"> · {link.notePt}</span> : null}</p>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-xs text-purple-300 hover:underline">{link.url}</a>
              </div>
              <button type="button" disabled={busy} onClick={() => remove(link.id)} className={adminButton.secondary}>{t("Remove")}</button>
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={add} className="mt-4 grid items-end gap-3 md:grid-cols-2">
        <label className="text-xs font-bold text-zinc-300">{t("Channel or app")} *
          <input required maxLength={80} className={input} value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} placeholder="Weverse, Mnet Plus..." />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Official link")} *
          <input required type="url" pattern="https://.*" className={input} value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} placeholder="https://" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Note (Portuguese)")}
          <input maxLength={200} className={input} value={form.notePt} onChange={(event) => setForm({ ...form, notePt: event.target.value })} placeholder="Ao vivo, grátis" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Note (English)")}
          <input maxLength={200} className={input} value={form.noteEn} onChange={(event) => setForm({ ...form, noteEn: event.target.value })} placeholder="Live, free" />
        </label>
        <div><button type="submit" disabled={busy} className={adminButton.primary}>{t("Add link")}</button></div>
      </form>
      {message ? <p role="status" className="mt-3 text-sm text-amber-200">{message}</p> : null}
    </section>
  );
}
