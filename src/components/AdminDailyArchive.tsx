"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { useAdminText } from "@/components/useAdminText";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { RoundDraft } from "@/app/games/daily-archive/schedule";
import {
  fillDailyRounds, hintsForVideo, removeDailyRound, saveDailyRound, suggestDailyRound,
} from "@/lib/admin/daily-archive/actions";

type Video = { slug: string; title: string; format: "mv" | "performance"; era: string; year: number; youtubeId: string };

const field = "w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-purple-400";

function RoundEditor({ draft, videos, exists, onDone }: {
  draft: RoundDraft;
  videos: Video[];
  exists: boolean;
  onDone: (message: string) => void;
}) {
  const t = useAdminText();
  const [value, setValue] = useState(draft);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [filter, setFilter] = useState("");
  const shown = videos.filter((video) => !filter || video.title.toLowerCase().includes(filter.toLowerCase()) || video.slug === value.video_slug);

  function setHint(lang: "hints_pt_br" | "hints_en", index: number, text: string) {
    setValue((current) => ({ ...current, [lang]: current[lang].map((hint, i) => (i === index ? text : hint)) }));
  }

  return (
    <div className="mt-3 space-y-3 rounded-lg border border-purple-400/30 bg-purple-500/5 p-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_2fr]">
        <input className={field} placeholder={t("Filter videos by title")} value={filter} onChange={(event) => setFilter(event.target.value)} />
        <select
          className={field}
          value={value.video_slug}
          onChange={(event) => {
            const slug = event.target.value;
            setValue((current) => ({ ...current, video_slug: slug }));
            start(async () => {
              const hints = await hintsForVideo(slug);
              if (hints) setValue((current) => ({ ...current, ...hints }));
            });
          }}
        >
          <option value="">{t("Choose a video")}</option>
          {shown.map((video) => (
            <option key={video.slug} value={video.slug}>
              {video.title} · {video.format === "mv" ? "MV" : "Performance"} · {video.era} · {video.year}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-zinc-400">{t("Choosing a video rewrites the clues from its data. You can edit them before saving.")}</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {(["hints_pt_br", "hints_en"] as const).map((lang) => (
          <fieldset key={lang} className="space-y-2">
            <legend className="mb-1 text-xs font-bold text-zinc-300">{lang === "hints_pt_br" ? t("Clues in Portuguese") : t("Clues in English")}</legend>
            {[0, 1, 2].map((index) => (
              <input key={index} className={field} value={value[lang][index] ?? ""} maxLength={240}
                aria-label={`${index + 1}`} onChange={(event) => setHint(lang, index, event.target.value)} />
            ))}
          </fieldset>
        ))}
      </div>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={adminButton.primary} disabled={pending} onClick={() => start(async () => {
          const result = await saveDailyRound(value, exists);
          if (result.ok) onDone(t(result.message));
          else setError(t(result.message));
        })}>{pending ? t("Saving...") : t("Save")}</button>
        <button type="button" className={adminButton.secondary} disabled={pending} onClick={() => onDone("")}>{t("Cancel")}</button>
      </div>
    </div>
  );
}

export default function AdminDailyArchive({ today, days, rounds, videos, keyConfigured }: {
  today: string;
  days: string[];
  rounds: RoundDraft[];
  videos: Video[];
  keyConfigured: boolean;
}) {
  const t = useAdminText();
  const { locale } = useAdminLocale();
  const router = useRouter();
  const [editing, setEditing] = useState<RoundDraft | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  const byDay = useMemo(() => new Map(rounds.map((round) => [round.play_date, round])), [rounds]);
  const byVideo = useMemo(() => new Map(videos.map((video) => [video.slug, video])), [videos]);
  const upcoming = days.filter((day) => day >= today);
  const empty = upcoming.filter((day) => !byDay.has(day)).length;
  const dateFormat = new Intl.DateTimeFormat(locale === "pt-BR" ? "pt-BR" : "en", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" });

  function finish(message: string) {
    setEditing(null);
    setNotice(message);
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-6">
      {!keyConfigured && (
        <p role="alert" className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          {t("The game key is not configured in this environment, so new days cannot be saved here.")}
        </p>
      )}
      <section className={`${adminPanel} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div>
          <p className="text-2xl font-black tabular-nums">{upcoming.length - empty}/{upcoming.length}</p>
          <p className="text-xs text-zinc-400">{t("days scheduled from today on")} · {videos.length} {t("videos available in the game")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {notice && <p role="status" className="text-xs text-emerald-300">{notice}</p>}
          <button type="button" className={adminButton.primary} disabled={pending || !empty || !keyConfigured} onClick={() => start(async () => {
            const result = await fillDailyRounds();
            finish(t(result.message));
          })}>{pending ? t("Filling...") : t("Fill empty days now")}</button>
        </div>
      </section>

      <ol className="space-y-2">
        {days.map((day) => {
          const round = byDay.get(day);
          const video = round ? byVideo.get(round.video_slug) : undefined;
          const past = day < today;
          const isToday = day === today;
          const canEdit = day > today || (isToday && !round);
          const status = isToday ? t("Today") : past ? t("Past") : round ? t("Scheduled") : t("Empty");
          return (
            <li key={day} className={`${adminPanel} p-3 ${past ? "opacity-60" : ""} ${isToday ? "border-purple-400/50" : ""}`}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-28 shrink-0">
                  <p className="text-sm font-black capitalize">{dateFormat.format(new Date(`${day}T00:00:00Z`))}</p>
                  <p className={`text-[11px] font-bold ${!round && !past ? "text-amber-300" : "text-zinc-400"}`}>{status}</p>
                </div>
                {video ? (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="w-20 shrink-0 overflow-hidden rounded-md">
                      <YouTubeThumbnail videoId={video.youtubeId} alt="" sizes="80px" fallbackGradient="from-[#261c36] to-[#120d1c]" showLabels={false} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{video.title}</p>
                      <p className="text-xs text-zinc-400">{video.format === "mv" ? "MV" : "Performance"} · {video.era} · {video.year}</p>
                    </div>
                  </div>
                ) : (
                  <p className="flex-1 text-sm text-zinc-500">{round ? round.video_slug : t("No video yet")}</p>
                )}
                {canEdit && editing?.play_date !== day && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={adminButton.secondary} disabled={pending} onClick={() => start(async () => {
                      const suggestion = await suggestDailyRound(day);
                      if (suggestion) setEditing(suggestion);
                    })}>{round ? t("Suggest another") : t("Suggest")}</button>
                    {round && <button type="button" className={adminButton.secondary} onClick={() => setEditing(round)}>{t("Edit")}</button>}
                    {round && day > today && (
                      <button type="button" className={adminButton.danger} disabled={pending} onClick={() => start(async () => {
                        const result = await removeDailyRound(day);
                        finish(t(result.message));
                      })}>{t("Remove")}</button>
                    )}
                  </div>
                )}
              </div>
              {round && !editing && !past && (
                <p className="mt-2 text-xs text-zinc-500">{(locale === "pt-BR" ? round.hints_pt_br : round.hints_en).join(" · ")}</p>
              )}
              {editing?.play_date === day && (
                <RoundEditor draft={editing} videos={videos} exists={Boolean(round)} onDone={finish} />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
