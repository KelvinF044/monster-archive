"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { avatarStatusMessages } from "@/components/AdminEraAvatars";
import { useAdminText } from "@/components/useAdminText";
import { chooseFandomSuggestions, dismissFandomSuggestions } from "@/lib/admin/avatars/actions";
import { importFandomSuggestions, type FandomImportProgress, type FandomImportResult } from "@/lib/admin/avatars/fandom-import";
import { eraAccent, memberAccent } from "@/lib/design/colors";

type Entry = { id: string; slug: string; name: string };
export type SuggestionData = {
  members: Entry[];
  eras: Entry[];
  current: { memberId: string; eraId: string; imageUrl: string; reference: string | null }[];
  candidates: {
    id: string; memberId: string; eraId: string; storagePath: string; imageUrl: string;
    sourceUrl: string; caption: string | null; dismissed: boolean;
  }[];
};

export default function AdminEraPhotoSuggestions({ data }: { data: SuggestionData }) {
  const t = useAdminText();
  const router = useRouter();
  const [member, setMember] = useState(data.members[0]?.id ?? "");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [showDismissed, setShowDismissed] = useState(false);
  const [busy, startTransition] = useTransition();
  const [fetchResult, setFetchResult] = useState<FandomImportResult | "failed" | null>(null);
  const [progress, setProgress] = useState<FandomImportProgress | null>(null);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const coverage = data.members.map((entry) => ({
    ...entry,
    count: data.current.filter((photo) => photo.memberId === entry.id).length,
    pending: data.candidates.filter((item) => item.memberId === entry.id && !item.dismissed
      && !data.current.some((photo) => photo.memberId === entry.id && photo.eraId === item.eraId)).length,
  }));

  const rows = data.eras.flatMap((era) => {
    const current = data.current.find((photo) => photo.memberId === member && photo.eraId === era.id);
    const suggestions = data.candidates.filter((item) => item.memberId === member && item.eraId === era.id
      && (showDismissed || !item.dismissed));
    if (!current && !suggestions.length) return [];
    if (onlyMissing && current) return [];
    return [{ era, current, suggestions }];
  });

  async function fetchNow() {
    setMessage(null);
    setFetchResult(null);
    setImporting(true);
    try {
      const known = new Set(data.candidates.map((item) => item.sourceUrl));
      setFetchResult(await importFandomSuggestions(data.members, data.eras, known, setProgress));
    } catch (error) {
      console.error("Fandom import failed", error);
      setFetchResult("failed");
    } finally {
      setImporting(false);
      setProgress(null);
      router.refresh();
    }
  }

  // One selected photo per member and era; the key keeps choices while switching members.
  const [selected, setSelected] = useState<Record<string, string>>({});
  const selectedIds = Object.values(selected);
  const selectedItems = data.candidates.filter((item) => selectedIds.includes(item.id));
  const allHidden = selectedItems.length > 0 && selectedItems.every((item) => item.dismissed);

  function toggle(item: SuggestionData["candidates"][number]) {
    const key = `${item.memberId}:${item.eraId}`;
    setSelected((previous) => {
      const next = { ...previous };
      if (next[key] === item.id) delete next[key];
      else next[key] = item.id;
      return next;
    });
  }

  function useSelected() {
    setMessage(null);
    startTransition(async () => {
      const result = await chooseFandomSuggestions(selectedIds);
      setMessage(`${t("Photos in use")}: ${result.saved}${result.failed ? ` · ${t("Failed")}: ${result.failed}` : ""}`);
      setSelected({});
      router.refresh();
    });
  }

  function hideSelected() {
    setMessage(null);
    startTransition(async () => {
      const result = await dismissFandomSuggestions(selectedIds, !allHidden);
      if (result.status !== "saved") setMessage(t(avatarStatusMessages[result.status ?? "unavailable"]));
      setSelected({});
      router.refresh();
    });
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <button type="button" onClick={fetchNow} disabled={busy || importing}
          className="rounded-full bg-purple-600 px-5 py-2.5 text-sm font-bold hover:bg-purple-500 disabled:opacity-60">
          {importing ? t("Working…") : t("Fetch suggestions from Fandom")}
        </button>
        <p className="text-xs text-zinc-400">{t("Only new photos are downloaded. Keep this page open until it finishes.")}</p>
        {progress && (
          <div role="status" className="w-full space-y-1 text-xs text-zinc-300">
            <p>{progress.phase === "reading" ? t("Reading the galleries") : t("Downloading photos")}{` ${progress.done}/${progress.total}`}</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-purple-500 transition-all" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
            </div>
          </div>
        )}
        {fetchResult && (
          <div role="status" className="w-full text-xs text-zinc-300">
            {fetchResult === "failed"
              ? t("Could not read the Fandom galleries. Try again in a few minutes.")
              : <>
                {`${t("New suggestions")}: ${fetchResult.added}`}
                {fetchResult.failed ? ` · ${t("Failed")}: ${fetchResult.failed}` : ""}
                {fetchResult.unmatched?.length ? <span className="mt-1 block text-zinc-500">{`${t("Gallery sections without a matching era (ignored)")}: ${fetchResult.unmatched.join(", ")}`}</span> : null}
              </>}
          </div>
        )}
        {message && <p role="status" className="w-full text-xs text-purple-200">{message}</p>}
      </section>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {coverage.map((entry) => {
          const color = memberAccent(entry.slug);
          const selected = entry.id === member;
          return (
            <button key={entry.id} type="button" onClick={() => setMember(entry.id)} aria-pressed={selected}
              className="shrink-0 rounded-full border px-4 py-2 text-xs font-bold"
              style={{ borderColor: selected ? color : "rgba(255,255,255,0.12)", background: selected ? `${color}22` : undefined, color: selected ? color : undefined }}>
              {entry.name} · {entry.count}/{data.eras.length}
              {entry.pending > 0 && <span className="ml-1 rounded-full bg-[#FF2E88] px-1.5 text-[10px] text-white">+{entry.pending}</span>}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
        <label className="flex items-center gap-2"><input type="checkbox" checked={onlyMissing} onChange={(event) => setOnlyMissing(event.currentTarget.checked)} className="accent-purple-400" />{t("Only eras without a photo")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={showDismissed} onChange={(event) => setShowDismissed(event.currentTarget.checked)} className="accent-purple-400" />{t("Show hidden suggestions")}</label>
        <p className="w-full text-zinc-400">{t("Select the photos (one per era) and use the buttons at the bottom.")}</p>
      </div>

      {!rows.length && <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-zinc-400">{t("No photos or suggestions for this member yet.")}</p>}

      <div className="space-y-5">
        {rows.map(({ era, current, suggestions }) => (
          <section key={era.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <h2 className="flex items-center gap-2 text-sm font-black tracking-wide">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: eraAccent(era.slug) }} />
              {era.name}
              {!current && <span className="rounded-full border border-amber-300/40 px-2 py-0.5 text-[10px] font-bold text-amber-200">{t("No photo yet")}</span>}
            </h2>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {current && (
                <figure className="w-28 shrink-0">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-2 border-emerald-400">
                    <Image src={current.imageUrl} alt="" fill sizes="112px" className="object-cover object-top" />
                  </div>
                  <figcaption className="mt-1 text-[10px] font-bold text-emerald-300">{t("In use")}</figcaption>
                </figure>
              )}
              {suggestions.filter((item) => current?.reference !== item.storagePath).map((item) => {
                const isSelected = selected[`${item.memberId}:${item.eraId}`] === item.id;
                return (
                  <figure key={item.id} className={`w-28 shrink-0 ${item.dismissed && !isSelected ? "opacity-40" : ""}`}>
                    <button type="button" onClick={() => toggle(item)} aria-pressed={isSelected} disabled={busy}
                      className={`relative block aspect-[4/5] w-full overflow-hidden rounded-xl border-2 ${isSelected ? "border-purple-400 ring-2 ring-purple-400/40" : "border-white/15 hover:border-white/40"}`}>
                      <Image src={item.imageUrl} alt={item.caption ?? era.name} fill sizes="112px" className="object-cover object-top" />
                      <span aria-hidden="true" className={`absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-md border text-[11px] font-black ${isSelected ? "border-purple-300 bg-purple-500 text-white" : "border-white/70 bg-black/40 text-transparent"}`}>✓</span>
                    </button>
                    <figcaption className="mt-1">
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="line-clamp-2 text-[10px] text-zinc-400 hover:text-white">{item.caption ?? "Fandom"}</a>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {selectedIds.length > 0 && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-purple-400/40 bg-[#14101f]/95 p-3 shadow-2xl shadow-black/50 backdrop-blur">
          <p className="text-sm font-bold">{`${selectedIds.length} ${t("selected")}`}</p>
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" onClick={() => setSelected({})} disabled={busy} className="rounded-full px-4 py-2 text-xs text-zinc-300 hover:bg-white/10">{t("Clear")}</button>
            <button type="button" onClick={hideSelected} disabled={busy} className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10 disabled:opacity-50">{allHidden ? t("Restore") : t("Hide")}</button>
            {!allHidden && <button type="button" onClick={useSelected} disabled={busy} className="rounded-full bg-purple-600 px-5 py-2 text-xs font-bold hover:bg-purple-500 disabled:opacity-50">{busy ? t("Working…") : t("Use")}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
