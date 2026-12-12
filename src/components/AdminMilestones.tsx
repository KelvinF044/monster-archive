"use client";

import Link from "next/link";
import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import { formatMilestone, nextMilestone, videoName } from "@/lib/admin/milestones/format";
import type { MilestoneItem, VideoViews } from "@/lib/admin/milestones/data";

function newsText(item: MilestoneItem) {
  const name = videoName(item.title);
  return {
    pt: `"${name}", do BABYMONSTER, passou de ${formatMilestone(item.milestone, "pt-BR")} de visualizações no YouTube.`,
    en: `BABYMONSTER's "${name}" has surpassed ${formatMilestone(item.milestone, "en")} views on YouTube.`,
  };
}

export default function AdminMilestones({ items: initialItems, ranking }: { items: MilestoneItem[]; ranking: VideoViews[] }) {
  const { t, locale } = useAdminLocale();
  const [items, setItems] = useState(initialItems);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const number = (value: number) => new Intl.NumberFormat(tag).format(value);
  const day = (value: string) => new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "America/Sao_Paulo" }).format(new Date(value));

  async function mark(item: MilestoneItem, status: MilestoneItem["status"]) {
    setError("");
    const response = await fetch("/api/admin/milestones", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId: item.videoId, milestone: item.milestone, status }),
    }).catch(() => null);
    if (!response?.ok) { setError(t("Could not save. Try again.")); return; }
    setItems((current) => current.map((row) => row.videoId === item.videoId && row.milestone === item.milestone ? { ...row, status } : row));
  }

  async function copy(key: string, text: string) {
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(key);
    window.setTimeout(() => setCopied((current) => current === key ? "" : current), 2000);
  }

  const fresh = items.filter((item) => item.status === "new");
  const done = items.filter((item) => item.status !== "new");

  return (
    <div className="mt-8 space-y-10">
      {error && <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      <section aria-labelledby="new-milestones">
        <h2 id="new-milestones" className="mb-3 text-sm font-bold tracking-widest text-zinc-400">{t("NEW MILESTONES")}</h2>
        {fresh.length === 0 ? (
          <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t("No new milestone. The view counts are checked every day.")}</p>
        ) : (
          <ul className="space-y-3">
            {fresh.map((item) => {
              const text = newsText(item);
              const key = `${item.videoId}-${item.milestone}`;
              return (
                <li key={key} className={`${adminPanel} p-4`}>
                  <div className="flex gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${item.youtubeVideoId}/mqdefault.jpg`} alt="" className="aspect-video w-28 shrink-0 rounded object-cover sm:w-36" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-black text-amber-300">{formatMilestone(item.milestone, locale === "en" ? "en" : "pt-BR")}</p>
                      <p className="line-clamp-2 text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-xs text-zinc-500">{number(item.viewCount)} {t("views")} · {t("detected on")} {day(item.reachedAt)}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {(["pt", "en"] as const).map((lang) => (
                      <div key={lang} className="rounded-lg border border-white/10 bg-black/20 p-3">
                        <p className="text-[10px] font-bold tracking-widest text-zinc-500">{lang === "pt" ? "PT-BR" : "EN"}</p>
                        <p className="mt-1 text-sm leading-6 text-zinc-200">{text[lang]}</p>
                        <button type="button" onClick={() => copy(`${key}-${lang}`, text[lang])} className="mt-2 text-xs font-bold text-purple-300 hover:text-purple-200">
                          {copied === `${key}-${lang}` ? t("Copied ✓") : t("Copy text")}
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/admin/news" className={adminButton.primary}>{t("Write news →")}</Link>
                    <button type="button" onClick={() => mark(item, "used")} className={adminButton.secondary}>{t("Mark as used")}</button>
                    <button type="button" onClick={() => mark(item, "dismissed")} className={adminButton.secondary}>{t("Dismiss")}</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section aria-labelledby="past-milestones">
          <h2 id="past-milestones" className="mb-3 text-sm font-bold tracking-widest text-zinc-400">{t("ALREADY HANDLED")}</h2>
          <ul className={`${adminPanel} divide-y divide-white/[0.06]`}>
            {done.map((item) => (
              <li key={`${item.videoId}-${item.milestone}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="min-w-0 truncate"><b className="text-zinc-200">{formatMilestone(item.milestone, locale === "en" ? "en" : "pt-BR")}</b> · <span className="text-zinc-400">{item.title}</span></span>
                <button type="button" onClick={() => mark(item, "new")} className="shrink-0 text-xs font-bold text-zinc-500 hover:text-white">
                  {item.status === "used" ? t("Used") : t("Dismissed")} · {t("Undo")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="most-watched">
        <h2 id="most-watched" className="mb-3 text-sm font-bold tracking-widest text-zinc-400">{t("MOST WATCHED VIDEOS")}</h2>
        {ranking.length === 0 ? (
          <p className={`${adminPanel} p-5 text-sm text-zinc-400`}>{t("The first view count happens in the next daily check.")}</p>
        ) : (
          <ol className={`${adminPanel} divide-y divide-white/[0.06]`}>
            {ranking.map((video, index) => {
              const next = nextMilestone(video.viewCount);
              return (
                <li key={video.videoId} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-6 shrink-0 text-right text-xs font-bold text-zinc-500">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-zinc-100">{video.title}</span>
                    {next && (
                      <span className="block text-xs text-zinc-500">
                        {t("Next milestone:")} {formatMilestone(next, locale === "en" ? "en" : "pt-BR")} · {t("missing")} {number(next - video.viewCount)}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-sm font-black tabular-nums text-white">{number(video.viewCount)}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
