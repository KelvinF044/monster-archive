"use client";

import { useEffect, useState, type CSSProperties } from "react";
import MarathonToggle from "@/components/MarathonToggle";
import VideoReactions from "@/components/VideoReactions";
import MarathonNext, { AUTOSTART_KEY } from "@/components/MarathonNext";
import { useMarathon } from "@/lib/design/bias";
import { eraAccent } from "@/lib/design/colors";
import { photoUrl } from "@/lib/app/site-photos";
import Link from "next/link";

import { AddToListPicker } from "@/components/CommunityListForms";
import FavoriteButton from "@/components/FavoriteButton";
import { useLanguage } from "@/components/LanguageProvider";
import YouTubePlayer from "@/components/YouTubePlayer";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import ShareButton from "@/components/ShareButton";
import VideoMilestoneCard from "@/components/milestones/VideoMilestoneCard";
import type { VideoMilestone } from "@/lib/milestones/youtube";
import type { ContextVideo, VideoContext } from "@/lib/watch/video-context";
import { favoritesMessages } from "@/lib/favorites/messages";
import { historyMessages } from "@/lib/history/messages";
import { historyHref } from "@/lib/history/model";
import type { getWatchHistoryContext } from "@/lib/history/data";
import type { getListChoices } from "@/lib/lists/data";
import type { Locale } from "@/lib/i18n/config";

type Props = {
  video: { id: string; title: string; description: string | null; published_at: string | null; youtube_video_id: string; source_name: string; source_url: string };
  context: VideoContext;
  milestone: VideoMilestone | null;
  /** The song of the video, when it is about just one. */
  song: { slug: string; title: string } | null;
  slug: string;
  watchPath: string;
  origin?: string;
  resume: boolean;
  account: boolean;
  savedIds: string[] | null;
  history: Awaited<ReturnType<typeof getWatchHistoryContext>>;
  listChoices: Awaited<ReturnType<typeof getListChoices>>;
  canSeeStaffDetails: boolean;
};

function formatLocalizedDate(
  value: string | null,
  locale: Locale
) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(
    locale === "pt-BR" ? "pt-BR" : "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(date);
}

const contextCopy = {
  "pt-BR": {
    members: "Integrantes", era: "Era", previous: "← Vídeo anterior", next: "Próximo vídeo →",
    inCollection: "Nesta coleção, por data original", related: "Vídeos relacionados", linked: "Na agenda e nas notícias",
    news: "Notícia", event: "Agenda", seeEra: "Ver todos da Era",
  },
  en: {
    members: "Members", era: "Era", previous: "← Previous video", next: "Next video →",
    inCollection: "In this collection, by original date", related: "Related videos", linked: "In the schedule and news",
    news: "News", event: "Schedule", seeEra: "See the whole era",
  },
};

function ContextCard({ item, label, locale, align = "left" }: { item: ContextVideo; label?: string; locale: Locale; align?: "left" | "right" }) {
  return (
    <Link href={item.href} className={`group flex min-w-0 gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-purple-400/50 focus-visible:outline-2 focus-visible:outline-purple-400 ${align === "right" ? "sm:flex-row-reverse sm:text-right" : ""}`}>
      <div className="w-32 shrink-0 overflow-hidden rounded-lg sm:w-40">
        <YouTubeThumbnail videoId={item.youtube_video_id} thumbnailUrl={item.thumbnail_url} alt="" sizes="(max-width: 639px) 128px, 160px" fallbackGradient="from-purple-950 to-black" />
      </div>
      <div className="min-w-0 self-center">
        {label && <p className="text-[10px] font-bold tracking-widest text-purple-400">{label}</p>}
        <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug group-hover:text-purple-100">{item.title}</p>
        <p className="mt-1 text-[11px] text-zinc-400">{formatLocalizedDate(item.published_at, locale)}</p>
      </div>
    </Link>
  );
}

export default function WatchVideoPage({ video, context, milestone, song, slug, watchPath, origin, resume, account, savedIds, history, listChoices, canSeeStaffDetails }: Props) {
  const { locale, dictionary } = useLanguage();
  const copy = dictionary.videoPage;
  const favoriteCopy = favoritesMessages(locale);
  const formattedDate = formatLocalizedDate(video.published_at, locale);
  const extra = contextCopy[locale === "pt-BR" ? "pt-BR" : "en"];
  const [marathon] = useMarathon();
  const [showNext, setShowNext] = useState(false);
  // Arrived here from marathon mode: start playing on its own (a one-time flag for this page).
  const [autoStart] = useState(() => {
    try { return typeof window !== "undefined" && window.sessionStorage.getItem(AUTOSTART_KEY) === watchPath; } catch { return false; }
  });
  const marathonNext = context.next ?? context.related[0] ?? null;
  useEffect(() => {
    try { if (window.sessionStorage.getItem(AUTOSTART_KEY) === watchPath) window.sessionStorage.removeItem(AUTOSTART_KEY); } catch { /* ignore */ }
  }, [watchPath]);
  const localTitle = (item: { title_pt: string | null; title_en: string | null }) =>
    (locale === "pt-BR" ? item.title_pt || item.title_en : item.title_en || item.title_pt) ?? "";
  const linked = [
    ...context.events.map((item) => ({ ...item, kind: extra.event })),
    ...context.news.map((item) => ({ ...item, kind: extra.news })),
  ];

  return (
    <main className="min-h-screen bg-transparent text-white">

      <section className="mx-auto max-w-6xl px-6 pb-14 sm:pt-8">

        {/* The player opens the page: edge to edge on phones. */}

        <YouTubePlayer
          key={`${watchPath}:${video.youtube_video_id}:${resume}`}
          className="-mx-6 sm:mx-0 sm:rounded-xl sm:border sm:border-white/10"
          origin={origin}
          videoId={video.youtube_video_id}
          title={video.title}
          expectedPath={watchPath}
          startSeconds={history?.startSeconds}
          history={history && !history.paused ? { videoId: video.id, version: history.version } : undefined}
          onEnded={() => {
            if (marathon !== "on" || !marathonNext) return;
            // The popup can't show over a fullscreen video: step out of fullscreen first.
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
            setShowNext(true);
          }}
          onPlaying={() => setShowNext(false)}
          autoStart={autoStart}
        />

        {showNext && marathonNext && marathon === "on" && (
          <MarathonNext next={marathonNext} onCancel={() => setShowNext(false)} />
        )}

        {history && canSeeStaffDetails && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-400">
            <p>{history.paused ? historyMessages(locale).paused : historyMessages(locale).active}</p>
            <Link href={historyHref} prefetch={false} className="font-semibold text-purple-200 hover:underline">
              {historyMessages(locale).history}
            </Link>
          </div>
        )}

        <h1 className="mt-5 text-xl font-black leading-snug wrap-anywhere sm:text-2xl md:text-4xl md:leading-tight">{video.title}</h1>
        <p className="mt-2 text-sm text-zinc-400">{formattedDate} · {video.source_name}</p>

        <div className="mt-5 flex flex-wrap items-start gap-2">
          {savedIds ? (
            <FavoriteButton videoId={video.id} title={video.title} saved={savedIds.includes(video.id)} />
          ) : !account ? (
            <Link href={`/login?next=${encodeURIComponent(watchPath)}`} prefetch={false} className="inline-flex min-h-10 items-center rounded-lg border border-purple-400/35 px-3.5 text-sm font-semibold text-purple-200 hover:bg-purple-500/15 focus-visible:outline-2 focus-visible:outline-purple-400">
              {favoriteCopy.login}
            </Link>
          ) : (
            <p className="text-sm text-zinc-400">{favoriteCopy.loadError}</p>
          )}
          {account && <AddToListPicker videoId={video.id} choices={listChoices} />}
          <ShareButton path={watchPath} title={video.title} />
          <MarathonToggle />
        </div>
        <div className="mt-4">
          <VideoReactions videoId={video.id} loginHref={`/login?next=${encodeURIComponent(watchPath)}`} />
        </div>

        {milestone && <VideoMilestoneCard data={milestone} color={eraAccent(context.era?.slug)} pt={locale === "pt-BR"} />}

        {(song || context.era || context.members.length > 0) && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {context.era && (
              <Link
                href={context.era.href}
                title={extra.seeEra}
                style={{ "--accent": eraAccent(context.era.slug) } as CSSProperties}
                className="chip chip-accent min-h-9 gap-2 px-3.5 text-xs font-bold tracking-wider hover:brightness-125 focus-visible:outline-2 focus-visible:outline-(--accent)"
              >
                <span className="h-2 w-2 rounded-full bg-(--accent)" aria-hidden="true" />
                <span className="text-[10px] opacity-70">{extra.era.toUpperCase()}</span>
                {context.era.name}
                {context.era.release && <span className="font-medium opacity-70">· {context.era.release}</span>}
              </Link>
            )}
            {song && (
              <Link href={`/songs/${song.slug}`} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-bold text-zinc-200 hover:border-purple-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400">
                <span aria-hidden="true">🎵</span>{locale === "pt-BR" ? `Sobre a música ${song.title}` : `About the song ${song.title}`}
              </Link>
            )}
            {context.members.map((member) => (
              <Link
                key={member.slug}
                href={`/members/${member.slug}`}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3.5 pl-1 text-xs font-bold text-zinc-200 hover:border-purple-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400"
              >
                {member.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl(member.image_url, 96)} alt="" className="h-7 w-7 rounded-full object-cover object-top" />
                ) : (
                  <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-500/20 text-[10px]">{member.name.slice(0, 1)}</span>
                )}
                {member.name}
              </Link>
            ))}
          </div>
        )}

        {/* VIDEO INFORMATION */}

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_300px]">

          <div className="min-w-0">
            <h2 className="text-xs font-bold tracking-[0.25em] text-purple-400">
              {copy.aboutVideo}
            </h2>

            <p className="mt-5 text-base leading-8 text-zinc-400 wrap-anywhere">
              {video.description || copy.noDescription}
            </p>
          </div>

          <aside className="h-fit rounded-xl border border-white/10 bg-white/[0.03] p-6">

            <p className="text-xs font-bold tracking-widest text-zinc-400">
              {copy.videoInformation}
            </p>

            <div className="mt-6 space-y-5">

              <div>
                <p className="text-[10px] font-bold tracking-widest text-zinc-500">
                  {copy.publicationDate}
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {formattedDate}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold tracking-widest text-zinc-500">
                  {copy.originalSource}
                </p>

                <p className="mt-2 text-sm font-semibold wrap-anywhere">
                  {video.source_name}
                </p>
              </div>

              {canSeeStaffDetails && (
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-zinc-500">{copy.archiveStatus}</p>
                  <p className="mt-2 text-sm font-semibold text-green-400">{copy.published}</p>
                </div>
              )}

            </div>

            <a
              href={video.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 block rounded-full bg-white px-5 py-4 text-center text-xs font-black text-black transition hover:bg-purple-200"
            >
              {copy.watchOriginal}
            </a>

          </aside>

        </div>

        {(context.previous || context.next) && (
          <nav aria-label={extra.inCollection} className="mt-14">
            <p className="mb-4 text-xs font-bold tracking-[0.25em] text-purple-400">{extra.inCollection.toUpperCase()}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {context.previous ? <ContextCard item={context.previous} label={extra.previous} locale={locale} /> : <span className="hidden sm:block" />}
              {context.next && <ContextCard item={context.next} label={extra.next} locale={locale} align="right" />}
            </div>
          </nav>
        )}

        {linked.length > 0 && (
          <section aria-labelledby="video-linked" className="mt-14">
            <h2 id="video-linked" className="mb-4 text-xs font-bold tracking-[0.25em] text-purple-400">{extra.linked.toUpperCase()}</h2>
            <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
              {linked.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="flex items-center justify-between gap-4 px-5 py-4 text-sm hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-purple-400">
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold tracking-widest text-zinc-400">{item.kind.toUpperCase()} · {formatLocalizedDate(item.date, locale)}</span>
                      <span className="mt-1 block truncate font-semibold text-zinc-100">{localTitle(item)}</span>
                    </span>
                    <span aria-hidden="true" className="text-purple-300">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {context.related.length > 0 && (
          <section aria-labelledby="video-related" className="mt-14">
            <h2 id="video-related" className="mb-4 text-xs font-bold tracking-[0.25em] text-purple-400">{extra.related.toUpperCase()}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {context.related.map((item) => (
                <Link key={item.id} href={item.href} className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-purple-400/50 focus-visible:outline-2 focus-visible:outline-purple-400">
                  <YouTubeThumbnail videoId={item.youtube_video_id} thumbnailUrl={item.thumbnail_url} alt="" sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 280px" fallbackGradient="from-purple-950 to-black" />
                  <div className="p-4">
                    <p className="text-[10px] font-bold tracking-widest text-purple-400">{formatLocalizedDate(item.published_at, locale)}</p>
                    <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug">{item.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-14 border-t border-white/10 pt-8">
          <Link
            href={`/watch/${slug}`}
            className="text-sm font-bold text-zinc-400 hover:text-white"
          >
            {copy.backToCollection}
          </Link>
        </div>

      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-zinc-500">
        {copy.footerDisclaimer}
      </footer>

    </main>
  );
}
