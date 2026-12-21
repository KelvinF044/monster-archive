"use client";

import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { VoteCampaign } from "@/lib/votes/data";
import { PLATFORM_NAMES, VOTE_PLATFORMS, type VotePlatform } from "@/lib/votes/platforms";
import { toKstInput, voteState } from "@/lib/votes/time";

type Form = {
  id: string | null; award: string; category: string; categoryPt: string; stage: string; stagePt: string;
  platforms: VotePlatform[]; voteUrl: string; sourceUrl: string; opensAt: string; closesAt: string;
  dailyReset: boolean; notesPt: string; notesEn: string; published: boolean;
};

const EMPTY: Form = {
  id: null, award: "", category: "", categoryPt: "", stage: "", stagePt: "", platforms: [], voteUrl: "", sourceUrl: "",
  opensAt: "", closesAt: "", dailyReset: true, notesPt: "", notesEn: "", published: false,
};

const input = "mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none";

function toForm(vote: VoteCampaign): Form {
  return {
    id: vote.id, award: vote.award, category: vote.category ?? "", categoryPt: vote.categoryPt ?? "", stage: vote.stage ?? "",
    stagePt: vote.stagePt ?? "", platforms: vote.platforms, voteUrl: vote.voteUrl ?? "", sourceUrl: vote.sourceUrl,
    opensAt: toKstInput(vote.opensAt), closesAt: toKstInput(vote.closesAt), dailyReset: vote.dailyReset,
    notesPt: vote.notesPt ?? "", notesEn: vote.notesEn ?? "", published: vote.published,
  };
}

async function send(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/votes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const payload = await response?.json().catch(() => null);
  return { ok: Boolean(response?.ok), payload };
}

const STATE_STYLE = { open: "bg-emerald-500/15 text-emerald-300", upcoming: "bg-sky-500/15 text-sky-200", closed: "bg-zinc-500/20 text-zinc-300" };
const STATE_LABEL = { open: "Open now", upcoming: "Opens soon", closed: "Closed" };

export default function AdminVotes({ initial, now }: { initial: VoteCampaign[]; now: string }) {
  const { t } = useAdminLocale();
  const [votes, setVotes] = useState(initial);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const drafts = votes.filter((vote) => !vote.published).length;
  const at = new Date(now);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => current ? { ...current, [key]: value } : current);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy("form"); setMessage("");
    const { ok, payload } = await send({ action: "save", ...form });
    setBusy("");
    if (!ok || !payload?.vote) {
      setMessage(t("Could not save. Check the fields (links must start with https:// and the vote must close after it opens) and try again."));
      return;
    }
    const saved = payload.vote as VoteCampaign;
    setVotes((current) => form.id ? current.map((vote) => vote.id === saved.id ? saved : vote) : [saved, ...current]);
    setForm(null);
    setMessage(t("Vote saved."));
  }

  async function publish(vote: VoteCampaign, published: boolean) {
    setBusy(vote.id); setMessage("");
    const { ok } = await send({ action: "publish", id: vote.id, published });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setVotes((current) => current.map((item) => item.id === vote.id ? { ...item, published } : item));
  }

  async function publishAll() {
    for (const vote of votes.filter((item) => !item.published)) await publish(vote, true);
  }

  async function remove(vote: VoteCampaign) {
    if (!window.confirm(t("Delete this vote?"))) return;
    setBusy(vote.id); setMessage("");
    const { ok } = await send({ action: "delete", id: vote.id });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setVotes((current) => current.filter((item) => item.id !== vote.id));
  }

  if (form) {
    return (
      <form onSubmit={save} className={`${adminPanel} mt-6 grid gap-4 p-5 sm:grid-cols-2`}>
        <label className="text-xs font-bold text-zinc-300 sm:col-span-2">{t("Award")} *
          <input required maxLength={160} className={input} value={form.award} onChange={(event) => set("award", event.target.value)} placeholder="Hanteo Music Awards 2026" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Category (English)")}
          <input maxLength={200} className={input} value={form.category} onChange={(event) => set("category", event.target.value)} placeholder="Main prize" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Category (Portuguese)")}
          <input maxLength={200} className={input} value={form.categoryPt} onChange={(event) => set("categoryPt", event.target.value)} placeholder="Prêmio principal" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Round (English)")}
          <input maxLength={120} className={input} value={form.stage} onChange={(event) => set("stage", event.target.value)} placeholder="Round 1" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Round (Portuguese)")}
          <input maxLength={120} className={input} value={form.stagePt} onChange={(event) => set("stagePt", event.target.value)} placeholder="Fase 1" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Opens (Korea time)")} *
          <input required type="datetime-local" className={input} value={form.opensAt} onChange={(event) => set("opensAt", event.target.value)} />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Closes (Korea time)")} *
          <input required type="datetime-local" className={input} value={form.closesAt} onChange={(event) => set("closesAt", event.target.value)} />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="text-xs font-bold text-zinc-300">{t("Voting apps")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {VOTE_PLATFORMS.map((platform) => {
              const on = form.platforms.includes(platform);
              return (
                <label key={platform} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${on ? "border-purple-300/60 bg-purple-500/20 text-white" : "border-white/10 text-zinc-400"}`}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => set("platforms", on ? form.platforms.filter((item) => item !== platform) : [...form.platforms, platform])}
                  />
                  {platform === "other" ? t("Other app") : PLATFORM_NAMES[platform]}
                </label>
              );
            })}
          </div>
        </fieldset>
        <label className="text-xs font-bold text-zinc-300">{t("Official voting link")}
          <input type="url" pattern="https://.*" className={input} value={form.voteUrl} onChange={(event) => set("voteUrl", event.target.value)} placeholder="https://" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Source link")} *
          <input required type="url" pattern="https://.*" className={input} value={form.sourceUrl} onChange={(event) => set("sourceUrl", event.target.value)} placeholder="https://" />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Note (Portuguese)")}
          <textarea rows={2} maxLength={600} className={input} value={form.notesPt} onChange={(event) => set("notesPt", event.target.value)} />
        </label>
        <label className="text-xs font-bold text-zinc-300">{t("Note (English)")}
          <textarea rows={2} maxLength={600} className={input} value={form.notesEn} onChange={(event) => set("notesEn", event.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-200 sm:col-span-2">
          <input type="checkbox" checked={form.dailyReset} onChange={(event) => set("dailyReset", event.target.checked)} />
          {t("Votes renew every day (shows \"I voted today\" and the daily reminder)")}
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-200 sm:col-span-2">
          <input type="checkbox" checked={form.published} onChange={(event) => set("published", event.target.checked)} />
          {t("Published (shows on the site)")}
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button type="submit" disabled={busy === "form"} className={adminButton.primary}>{t("Save vote")}</button>
          <button type="button" onClick={() => setForm(null)} className={adminButton.secondary}>{t("Cancel")}</button>
        </div>
        {message ? <p role="status" className="text-sm text-amber-200 sm:col-span-2">{message}</p> : null}
      </form>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setForm({ ...EMPTY })} className={adminButton.primary}>+ {t("New vote")}</button>
        {drafts > 0 ? (
          <button type="button" disabled={Boolean(busy)} onClick={publishAll} className={adminButton.secondary}>{t("Publish all drafts")} ({drafts})</button>
        ) : null}
        <a href="/votes" target="_blank" rel="noopener" className={adminButton.link}>{t("Open the Votes page")} ↗</a>
      </div>
      {message ? <p role="status" className="text-sm text-amber-200">{message}</p> : null}
      {votes.length === 0 ? (
        <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t("No votes yet.")}</p>
      ) : (
        <ul className={`${adminPanel} divide-y divide-white/5`}>
          {votes.map((vote) => {
            const state = voteState(vote.opensAt, vote.closesAt, at);
            return (
              <li key={vote.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">
                    {vote.award}{vote.stage ? ` · ${vote.stage}` : ""}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {vote.category ?? "—"} · {toKstInput(vote.opensAt).replace("T", " ")} → {toKstInput(vote.closesAt).replace("T", " ")} KST
                    {vote.platforms.length ? ` · ${vote.platforms.map((platform) => PLATFORM_NAMES[platform]).join(", ")}` : ""} ·{" "}
                    <a href={vote.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-purple-300 hover:underline">{t("source")} ↗</a>
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATE_STYLE[state]}`}>{t(STATE_LABEL[state])}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${vote.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-200"}`}>
                  {vote.published ? t("Published") : t("Draft")}
                </span>
                <div className="flex gap-2">
                  <button type="button" disabled={busy === vote.id} onClick={() => publish(vote, !vote.published)} className={adminButton.secondary}>
                    {vote.published ? t("Hide") : t("Publish")}
                  </button>
                  <button type="button" onClick={() => setForm(toForm(vote))} className={adminButton.secondary}>{t("Edit")}</button>
                  <button type="button" disabled={busy === vote.id} onClick={() => remove(vote)} className={adminButton.danger}>{t("Delete")}</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
