"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { avatarStatusMessages } from "@/components/AdminEraAvatars";
import { useAdminText } from "@/components/useAdminText";
import { chooseFandomSuggestion, dismissFandomSuggestion } from "@/lib/admin/avatars/actions";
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

  function choose(id: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await chooseFandomSuggestion(id);
      setMessage(result.status ? t(avatarStatusMessages[result.status]) : null);
      router.refresh();
    });
  }

  function dismiss(id: string, dismissed: boolean) {
    startTransition(async () => {
      await dismissFandomSuggestion(id, dismissed);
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
              {suggestions.map((item) => {
                const inUse = current?.reference === item.storagePath;
                return (
                  <figure key={item.id} className={`w-28 shrink-0 ${item.dismissed ? "opacity-40" : ""}`}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-white/15">
                      <Image src={item.imageUrl} alt="" fill sizes="112px" className="object-cover object-top" />
                    </div>
                    <figcaption className="mt-1 space-y-1">
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="line-clamp-2 text-[10px] text-zinc-400 hover:text-white">{item.caption ?? "Fandom"}</a>
                      {!inUse && !item.dismissed && (
                        <button type="button" disabled={busy} onClick={() => choose(item.id)}
                          className="w-full rounded-full bg-purple-600 px-2 py-1 text-[11px] font-bold hover:bg-purple-500 disabled:opacity-50">{t("Use")}</button>
                      )}
                      {!inUse && (
                        <button type="button" disabled={busy} onClick={() => dismiss(item.id, !item.dismissed)}
                          className="w-full rounded-full border border-white/15 px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/10 disabled:opacity-50">{item.dismissed ? t("Restore") : t("Hide")}</button>
                      )}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
