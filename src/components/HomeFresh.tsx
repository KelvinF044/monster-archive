"use client";

import Link from "@/components/SiteLink";

import { useLanguage } from "@/components/LanguageProvider";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { formatPlaybackPosition } from "@/lib/history/model";
import type { ContinueVideo, RecentVideo } from "@/lib/watch/recent";
import type { Translate } from "@/lib/i18n/translate";

const copy = {
  "pt-BR": {
    continueTitle: "Continuar assistindo",
    continueAt: "Continuar em",
    history: "Ver histórico",
    recentTitle: "Lançamentos recentes",
    recentNote: "Os vídeos mais novos do acervo, pela data oficial de publicação.",
    allNew: "Ver todas as novidades",
    added: "Publicado em",
  },
  en: {
    continueTitle: "Continue watching",
    continueAt: "Resume at",
    history: "View history",
    recentTitle: "Latest releases",
    recentNote: "The newest videos in the archive, by official release date.",
    allNew: "See everything new",
    added: "Released",
  },
};

const sectionLink = "shrink-0 rounded text-sm font-bold text-purple-300 hover:text-purple-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-300";
const card = "group block min-w-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-purple-400/50 focus-visible:outline-2 focus-visible:outline-purple-400";

export function formatShortDate(value: string | null, t: Translate) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(t.tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

const STRIP_SIZES = "(max-width: 639px) 72vw, (max-width: 1023px) 50vw, 300px";

export function RecentVideoCard({ video, label, className = "", sizes = STRIP_SIZES, priority = false }: { video: RecentVideo; label: string; className?: string; sizes?: string; priority?: boolean }) {
  const { t } = useLanguage();
  return (
    <Link href={video.href} className={`${card} ${className}`}>
      <YouTubeThumbnail videoId={video.youtube_video_id} thumbnailUrl={video.thumbnail_url} alt="" sizes={sizes} priority={priority} fallbackGradient="from-purple-950 to-black" />
      <div className="p-3 sm:p-4">
        <p className="text-[11px] font-bold tracking-widest text-purple-400">{label} {formatShortDate(video.published_at, t)}</p>
        <p className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug group-hover:text-purple-100">{video.title}</p>
      </div>
    </Link>
  );
}

/** Home strip: "continue watching" for signed-in fans, then the newest additions to the archive. */
export default function HomeFresh({ recent, continueWatching }: { recent: RecentVideo[]; continueWatching: ContinueVideo[] }) {
  const { locale, t } = useLanguage();
  const text = t.all(copy[locale]);
  if (!recent.length && !continueWatching.length) return null;

  return (
    <div className="border-t border-white/10">
      <div className="mx-auto max-w-7xl space-y-10 px-6 py-10 md:space-y-12 md:py-14">
        {continueWatching.length > 0 && (
          <section aria-labelledby="home-continue">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              <h2 id="home-continue" className="text-2xl font-black md:text-3xl">{text.continueTitle}</h2>
              <Link className={sectionLink} href="/library?tab=history" prefetch={false}>{text.history} <span aria-hidden="true">→</span></Link>
            </div>
            <div className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {continueWatching.map((video) => (
                <Link key={video.id} href={video.href} prefetch={false} className={card + " w-[72%] shrink-0 snap-start sm:w-auto"}>
                  <div className="relative">
                    <YouTubeThumbnail videoId={video.youtube_video_id} thumbnailUrl={video.thumbnail_url} alt="" sizes={STRIP_SIZES} fallbackGradient="from-purple-950 to-black" />
                    <span className="absolute right-2 bottom-2 rounded bg-black/80 px-2 py-0.5 text-[11px] font-bold text-white">▶ {formatPlaybackPosition(video.position_seconds)}</span>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-bold tracking-widest text-purple-400">{text.continueAt.toUpperCase()} {formatPlaybackPosition(video.position_seconds)}</p>
                    <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug group-hover:text-purple-100">{video.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="home-recent">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              <div>
                <h2 id="home-recent" className="text-2xl font-black md:text-3xl">{text.recentTitle}</h2>
                <p className="mt-1 text-sm text-zinc-400">{text.recentNote}</p>
              </div>
              <Link className={sectionLink} href="/whats-new">{text.allNew} <span aria-hidden="true">→</span></Link>
            </div>
            <div className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {recent.map((video) => <RecentVideoCard key={video.id} video={video} label={text.added.toUpperCase()} className="w-[72%] shrink-0 snap-start sm:w-auto" />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
