"use client";

import Link from "next/link";

import { AddToListPicker } from "@/components/CommunityListForms";
import FavoriteButton from "@/components/FavoriteButton";
import { useLanguage } from "@/components/LanguageProvider";
import YouTubePlayer from "@/components/YouTubePlayer";
import { favoritesMessages } from "@/lib/favorites/messages";
import { historyMessages } from "@/lib/history/messages";
import { historyHref } from "@/lib/history/model";
import type { getWatchHistoryContext } from "@/lib/history/data";
import type { getListChoices } from "@/lib/lists/data";
import type { Locale } from "@/lib/i18n/config";

type Props = {
  video: { id: string; title: string; description: string | null; published_at: string | null; youtube_video_id: string; source_name: string; source_url: string };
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

export default function WatchVideoPage({ video, slug, watchPath, origin, resume, account, savedIds, history, listChoices, canSeeStaffDetails }: Props) {
  const { locale, dictionary } = useLanguage();
  const copy = dictionary.videoPage;
  const favoriteCopy = favoritesMessages(locale);
  const formattedDate = formatLocalizedDate(video.published_at, locale);

  return (
    <main className="min-h-screen bg-[#08090d] text-white">

      <section className="mx-auto max-w-6xl px-6 py-14">

        <p className="mb-5 text-xs font-bold tracking-[0.3em] text-purple-400">
          {copy.archiveLabel}
        </p>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black leading-tight md:text-5xl">{video.title}</h1>
          <div className="flex flex-wrap items-start gap-2">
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
          </div>
        </div>

        {/* YOUTUBE PLAYER */}

        <YouTubePlayer
          key={`${watchPath}:${video.youtube_video_id}:${resume}`}
          origin={origin}
          videoId={video.youtube_video_id}
          title={video.title}
          expectedPath={watchPath}
          startSeconds={history?.startSeconds}
          history={history && !history.paused ? { videoId: video.id, version: history.version } : undefined}
        />

        {history && canSeeStaffDetails && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-400">
            <p>{history.paused ? historyMessages(locale).paused : historyMessages(locale).active}</p>
            <Link href={historyHref} prefetch={false} className="font-semibold text-purple-200 hover:underline">
              {historyMessages(locale).history}
            </Link>
          </div>
        )}

        {/* VIDEO INFORMATION */}

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_300px]">

          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-purple-400">
              {copy.aboutVideo}
            </p>

            <h2 className="mt-4 text-2xl font-black">
              {video.title}
            </h2>

            <p className="mt-5 text-base leading-8 text-zinc-400">
              {video.description || copy.noDescription}
            </p>
          </div>

          <aside className="h-fit rounded-xl border border-white/10 bg-white/[0.03] p-6">

            <p className="text-xs font-bold tracking-widest text-zinc-500">
              {copy.videoInformation}
            </p>

            <div className="mt-6 space-y-5">

              <div>
                <p className="text-[10px] font-bold tracking-widest text-zinc-600">
                  {copy.publicationDate}
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {formattedDate}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold tracking-widest text-zinc-600">
                  {copy.originalSource}
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {video.source_name}
                </p>
              </div>

              {canSeeStaffDetails && (
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-zinc-600">{copy.archiveStatus}</p>
                  <p className="mt-2 text-sm font-semibold text-green-400">{copy.published}</p>
                </div>
              )}

            </div>

            <a
              href={video.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 block rounded-lg bg-white px-5 py-4 text-center text-xs font-black text-black transition hover:bg-purple-200"
            >
              {copy.watchOriginal}
            </a>

          </aside>

        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <Link
            href={`/watch/${slug}`}
            className="text-sm font-bold text-zinc-400 hover:text-white"
          >
            {copy.backToCollection}
          </Link>
        </div>

      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-zinc-600">
        {copy.footerDisclaimer}
      </footer>

    </main>
  );
}
