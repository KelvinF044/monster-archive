"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";

export type AutomationPanelData = {
  lastRunAt: string | null;
  runProblems: string[];
  playlistVideos: { youtubeVideoId: string; title: string; sourceName: string }[];
  playlistTotal: number;
  pendingNews: number;
  agendaSuggestions: number;
  agendaExamples: { title: string; startsOn: string | null }[];
};

const card = "rounded-xl border border-white/10 bg-white/[0.03] p-6";
const button = "mt-5 inline-flex rounded-lg bg-white px-5 py-3 text-xs font-black text-black transition hover:bg-purple-200";

export default function AdminAutomationPanel({ data }: { data: AutomationPanelData | null }) {
  const { t, locale } = useAdminLocale();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const dateTime = (value: string) => new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", {
    dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
  const day = (value: string) => new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", {
    dateStyle: "medium", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));

  async function markSeen() {
    setBusy(true);
    setFailed(false);
    const response = await fetch("/api/admin/import/discoveries", { method: "POST" }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setFailed(true);
      return;
    }
    router.refresh();
  }

  return (
    <section className="mt-12" aria-labelledby="automation-heading">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="automation-heading" className="text-sm font-bold tracking-widest text-zinc-400">
          {t("NEEDS YOUR REVIEW")}
        </h2>
        <p className="text-xs text-zinc-500">
          {data?.lastRunAt
            ? `${t("Last automatic search:")} ${dateTime(data.lastRunAt)}`
            : t("The automatic search has not run yet.")}
        </p>
      </div>

      {!data ? (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
          {t("Unable to load the automatic search results.")}
        </p>
      ) : (
        <>
          {data.runProblems.length > 0 && (
            <p className="mb-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 text-xs text-yellow-300">
              {t("Some sources could not be read in the last search:")} {data.runProblems.join(", ")}
            </p>
          )}

          <div className="grid gap-4 lg:grid-cols-3">
            <div className={card}>
              <p className="text-xs font-bold tracking-widest text-zinc-500">{t("NEW PLAYLIST VIDEOS")}</p>
              <p className="mt-3 text-4xl font-black">{data.playlistTotal}</p>
              {data.playlistVideos.length > 0 ? (
                <ul className="mt-4 space-y-2 text-sm">
                  {data.playlistVideos.map(video => (
                    <li key={video.youtubeVideoId} className="leading-5">
                      <span className="text-zinc-200">{video.title}</span>
                      <span className="block text-xs text-zinc-500">{video.sourceName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-zinc-500">{t("No new videos in the registered playlists.")}</p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/admin/import" className={button}>{t("OPEN IMPORT CENTER →")}</Link>
                {data.playlistTotal > 0 && (
                  <button type="button" onClick={markSeen} disabled={busy}
                    className="mt-5 rounded-lg border border-white/15 px-4 py-3 text-xs font-bold text-zinc-300 hover:text-white disabled:opacity-50">
                    {busy ? t("Saving...") : t("Mark as reviewed")}
                  </button>
                )}
              </div>
              {failed && <p role="alert" className="mt-3 text-xs text-red-400">{t("Could not update. Try again.")}</p>}
            </div>

            <div className={card}>
              <p className="text-xs font-bold tracking-widest text-zinc-500">{t("NEWS WAITING FOR REVIEW")}</p>
              <p className="mt-3 text-4xl font-black">{data.pendingNews}</p>
              <p className="mt-3 text-sm text-zinc-500">
                {t("Articles found in the registered sources. Review, write the bilingual summary and publish.")}
              </p>
              <Link href="/admin/editorial" className={button}>{t("OPEN EDITORIAL →")}</Link>
            </div>

            <div className={card}>
              <p className="text-xs font-bold tracking-widest text-zinc-500">{t("NEW AGENDA ITEMS FOUND")}</p>
              <p className="mt-3 text-4xl font-black">{data.agendaSuggestions}</p>
              {data.agendaExamples.length > 0 ? (
                <ul className="mt-4 space-y-2 text-sm">
                  {data.agendaExamples.map((item, index) => (
                    <li key={`${item.title}-${index}`} className="leading-5">
                      <span className="text-zinc-200">{item.title}</span>
                      {item.startsOn && <span className="block text-xs text-zinc-500">{day(item.startsOn)}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-zinc-500">{t("No upcoming items missing from the agenda.")}</p>
              )}
              <p className="mt-3 text-xs text-zinc-500">{t("In Events, open Find new events with All sources to review them and save as drafts.")}</p>
              <Link href="/admin/schedule" className={button}>{t("OPEN EVENTS →")}</Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
