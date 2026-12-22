"use client";

import type { CSSProperties } from "react";
import { eraAccent } from "@/lib/design/colors";
import MarathonToggle from "@/components/MarathonToggle";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { CampaignFilters } from "@/components/CampaignFilters";
import Link from "next/link";

import FavoriteButton from "@/components/FavoriteButton";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import type { Locale } from "@/lib/i18n/config";
import { setUrlParams } from "@/lib/app/url-params";
import { filterFromParams, orderFromParams, paramsFromFilter, type SortOrder } from "@/lib/watch/video-filters";
import type { Translate } from "@/lib/i18n/translate";
import { useLanguage } from "@/components/LanguageProvider";

export type WatchEra = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
  release: { id: string; name: string } | null;
};

export type WatchVideo = {
  id: string;
  slug: string;
  title: string;
  published_at: string | null;
  youtube_video_id: string;
  thumbnail_url: string | null;
  thumbnail_alt: string | null;
  era: string | null;
  era_id: string | null;
  collection_slug: string;
};

type Props = {
  videos: WatchVideo[];
  eras: WatchEra[];
  savedIds: string[] | null;
  collectionGradient: string;
  locale: Locale;
  allLabel: string;
  videoDetails: string;
  emptyEraMessage: string;
  sortLabel: string;
  newestFirst: string;
  oldestFirst: string;
  campaignsLabel: string;
  videoSingular: string;
  videoPlural: string;
};

function normalizeLegacyEra(value: string | null): string {
  return (value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleUpperCase("en-US");
}

function formatLocalizedDate(value: string | null, t: Translate) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(
    t.tag,
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(date);
}

export default function WatchVideoGrid({
  videos,
  eras,
  savedIds,
  collectionGradient,
  allLabel,
  videoDetails,
  emptyEraMessage,
  sortLabel,
  newestFirst,
  oldestFirst,
  campaignsLabel,
  videoSingular,
  videoPlural,
}: Props) {
  const { t } = useLanguage();
  const params = useSearchParams();
  const filter = useMemo(() => filterFromParams(params, eras), [params, eras]);
  const sortOrder = orderFromParams(params);

  const erasById = useMemo(
    () => new Map(eras.map((era) => [era.id, era])),
    [eras]
  );

  const filteredVideos = useMemo(() => {
    const eraFilteredVideos = filter
      ? videos.filter(({ era_id }) => filter.type === "campaign"
          ? era_id === filter.id
          : Boolean(era_id && erasById.get(era_id)?.release?.id === filter.id))
      : videos;

    return eraFilteredVideos
      .map((video, index) => ({
        video,
        index,
        timestamp: video.published_at
          ? Date.parse(video.published_at)
          : Number.NaN,
      }))
      .sort((a, b) => {
        const aHasDate = Number.isFinite(a.timestamp);
        const bHasDate = Number.isFinite(b.timestamp);

        // Videos without a valid original publication date always stay last.
        if (!aHasDate && !bHasDate) return a.index - b.index;
        if (!aHasDate) return 1;
        if (!bHasDate) return -1;

        const difference = a.timestamp - b.timestamp;
        if (difference === 0) return a.index - b.index;

        return sortOrder === "newest" ? -difference : difference;
      })
      .map((item) => item.video);
  }, [erasById, filter, sortOrder, videos]);

  return (
    <div className="mt-6 sm:mt-10">
      {/* SORT ORDER */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <MarathonToggle />
        <div role="group" aria-label={sortLabel} className="inline-flex shrink-0 rounded-full border border-white/10 bg-white/[0.04] p-1">
          {(["newest", "oldest"] as SortOrder[]).map((order) => (
            <button
              key={order}
              type="button"
              aria-pressed={sortOrder === order}
              onClick={() => setUrlParams({ ordem: order === "oldest" ? "antigos" : null })}
              className={`tap-target inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold transition sm:text-xs ${
                sortOrder === order
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-900/40"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              <span aria-hidden="true">{order === "newest" ? "↓" : "↑"}</span>
              {order === "newest" ? newestFirst : oldestFirst}
            </button>
          ))}
        </div>
      </div>

      {/* ERA FILTERS */}

      {eras.length > 0 && (
        <CampaignFilters
          eras={eras}
          filter={filter}
          onChange={(next) => setUrlParams(paramsFromFilter(next, eras))}
          allLabel={allLabel}
          campaignsLabel={campaignsLabel}
        />
      )}

      {/* VIDEO RESULTS */}

      {filteredVideos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {filteredVideos.map((video) => {
            const eraSlug = video.era_id ? erasById.get(video.era_id)?.slug : undefined;
            const eraName =
              (video.era_id ? erasById.get(video.era_id)?.name : null) ??
              normalizeLegacyEra(video.era);

            return (
              <article key={video.id} className="group relative min-w-0 rounded-xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-purple-400/50">
                <Link
                  href={`/watch/${video.collection_slug}/${video.slug}`}
                  className="block overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-purple-400"
                >
                  <YouTubeThumbnail
                    videoId={video.youtube_video_id}
                    thumbnailUrl={video.thumbnail_url}
                    alt={video.thumbnail_alt || video.title}
                    fallbackGradient={collectionGradient}
                  />

                  <div className="p-3 sm:p-5">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <p className="text-[9px] font-bold tracking-widest text-purple-400 sm:text-[10px]">
                        {formatLocalizedDate(video.published_at, t)}
                      </p>

                      {eraName && (
                        <span style={{ "--accent": eraAccent(eraSlug) } as CSSProperties} className="chip chip-accent max-w-full truncate px-2 py-0.5 text-[9px] tracking-wider sm:text-[10px]">
                          {eraName}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 line-clamp-3 font-sans text-[13px] font-bold leading-snug sm:mt-3 sm:line-clamp-none sm:text-lg sm:font-black">
                      {video.title}
                    </h2>

                    <div className="mt-5 hidden border-t border-white/10 pt-4 text-xs font-bold text-purple-400 sm:block">
                      {videoDetails}
                    </div>
                  </div>
                </Link>
                {savedIds && (
                  <div className="absolute top-3 right-3">
                    <FavoriteButton videoId={video.id} title={video.title} saved={savedIds.includes(video.id)} compact />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
          <p className="text-lg font-bold text-white">{emptyEraMessage}</p>
        </div>
      )}

      <p className="mt-6 text-xs text-zinc-500">
        {String(filteredVideos.length).padStart(2, "0")}{" "}
        {filteredVideos.length === 1 ? videoSingular : videoPlural}
      </p>
    </div>
  );
}
