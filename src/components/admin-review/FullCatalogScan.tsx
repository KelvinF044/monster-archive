"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { VideoSource } from "@/lib/admin/review/data";

type Summary = { read: number; matched: number; inArchive: number; added: number; alreadyListed: number };

const errors: Record<string, string> = {
  not_configured: "The YouTube key is not configured in this environment.",
  timeout: "YouTube took too long. Try again in a minute.",
  youtube_error: "YouTube refused the request. Check the source address or try again later.",
  not_found: "This source is inactive or was removed.",
};

/**
 * Reads every upload of one source (not only the newest ones) and lists the
 * videos that are missing from the archive below. Nothing is imported.
 */
export default function FullCatalogScan({ sources }: { sources: VideoSource[] }) {
  const { t } = useAdminLocale();
  const router = useRouter();
  const [sourceId, setSourceId] = useState(sources[0]?.id ?? "");
  const source = sources.find((item) => item.id === sourceId);
  const [ignoreFilter, setIgnoreFilter] = useState<Record<string, boolean>>({});
  const ignore = ignoreFilter[sourceId] ?? Boolean(source?.isOfficial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  if (!sources.length) return null;

  async function run() {
    if (!source) return;
    setBusy(true);
    setResult(null);
    const response = await fetch("/api/admin/import/full-scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceId, ignoreFilter: ignore }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null) as { summary?: Summary; error?: string } | null;
    setBusy(false);
    if (!response?.ok || !data?.summary) {
      setResult({ ok: false, text: t(errors[data?.error ?? ""] ?? "Could not read the catalog. Try again.") });
      return;
    }
    const s = data.summary;
    setResult({
      ok: true,
      text: t("{read} videos read, {matched} about the group: {archive} already in the archive, {added} added to the list below, {listed} were already listed or ignored.")
        .replace("{read}", String(s.read)).replace("{matched}", String(s.matched)).replace("{archive}", String(s.inArchive))
        .replace("{added}", String(s.added)).replace("{listed}", String(s.alreadyListed)),
    });
    router.refresh();
  }

  return (
    <div className={`${adminPanel} space-y-3 p-4 sm:p-5`}>
      <div>
        <h4 className="font-bold">{t("Full catalog of a source")}</h4>
        <p className="mt-1 text-xs leading-5 text-zinc-400">
          {t("The automatic search only reads the newest uploads. This reads every video of the source once and lists here the ones missing from the archive, already sorted by era. Nothing is imported or published.")}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 text-[11px] text-zinc-400 sm:max-w-sm">
          {t("Source")}
          <select
            value={sourceId}
            onChange={(event) => { setSourceId(event.target.value); setResult(null); }}
            className="min-h-10 w-full rounded-md border border-white/15 bg-black/40 px-2 text-sm text-white"
          >
            {sources.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}{item.sourceType === "channel" ? ` (${t("channel")})` : ""}
              </option>
            ))}
          </select>
        </label>
        <button type="button" disabled={busy || !source} onClick={run} className={adminButton.primary}>
          {busy ? t("Reading... (up to 1 minute)") : t("Read full catalog")}
        </button>
      </div>
      {source?.titleFilter && (
        <label className="flex items-start gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            checked={ignore}
            onChange={(event) => setIgnoreFilter((current) => ({ ...current, [sourceId]: event.target.checked }))}
            className="mt-0.5 size-4 shrink-0 accent-purple-500"
          />
          <span>
            {t("Include videos without the group's name in the title")}{" "}
            <span className="text-zinc-500">
              ({t(source.isOfficial ? "recommended for the official channel" : "only for channels that are all about the group")})
            </span>
          </span>
        </label>
      )}
      {result && (
        <p role={result.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm ${result.ok ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
          {result.text}
        </p>
      )}
    </div>
  );
}
