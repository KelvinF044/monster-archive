"use client";

import Link from "@/components/SiteLink";
import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import WatchVideoGrid, { type WatchEra, type WatchVideo } from "@/components/WatchVideoGrid";

type Props = {
  slug: string;
  collection: { title: string; category: string; description: string | null };
  videos: WatchVideo[];
  eras: WatchEra[];
  savedIds: string[] | null;
};

const gradients: Record<string, string> = {
  MV: "from-purple-950 via-fuchsia-900 to-black",
  "Pre-debut": "from-violet-950 via-purple-900 to-black",
  Stages: "from-red-950 via-rose-900 to-black",
  Variety: "from-blue-950 via-indigo-900 to-black",
  Behind: "from-emerald-950 via-teal-900 to-black",
  Events: "from-amber-950 via-orange-900 to-black",
  Awards: "from-fuchsia-950 via-purple-900 to-black",
};

export default function WatchCollectionPage({ slug, collection, videos, eras, savedIds }: Props) {
  const { locale, dictionary, t } = useLanguage();
  const copy = dictionary.watch;

  const collectionTranslation =
    dictionary.home.collectionContent[slug];

  const localizedTitle =
    collectionTranslation?.title || collection.title;

  const localizedDescription =
    collectionTranslation?.description || collection.description;

  const categoryLabel =
    copy.categoryNames[collection.category] ||
    collection.category;

  const collectionGradient =
    gradients[collection.category] ||
    "from-zinc-800 to-black";

  const emptyEraMessage =
    t("Nenhum vídeo encontrado para esta Era.", "No videos found for this era.");

  return (
    <main className="min-h-screen bg-transparent text-white">

      <section className={`mx-auto max-w-7xl px-6 pb-16 md:pb-20 ${PAGE_TOP}`}>
        <PageHeader eyebrow={`${t("VÍDEOS", "WATCH")} / ${categoryLabel}`} title={localizedTitle} intro={localizedDescription} />

        {videos.length > 0 ? (
          <WatchVideoGrid
            videos={videos}
            eras={eras}
            savedIds={savedIds}
            collectionGradient={collectionGradient}
            locale={locale}
            allLabel={dictionary.home.filters.all}
            videoDetails={copy.videoDetails}
            emptyEraMessage={emptyEraMessage}
            sortLabel={copy.sortLabel}
            newestFirst={copy.newestFirst}
            oldestFirst={copy.oldestFirst}
            campaignsLabel={copy.campaigns}
            videoSingular={copy.videoSingular}
            videoPlural={copy.videoPlural}
          />
        ) : (
          <div className="mt-12 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-20 text-center">

            <p className="text-2xl font-black">
              {copy.archiveGrowingTitle}
            </p>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-zinc-400">
              {copy.noPublishedVideos} {copy.newEntriesSoon}
            </p>

          </div>
        )}

        <div className="mt-16">
          <Link
            href="/watch"
            className="text-sm font-bold text-zinc-400 hover:text-white"
          >
            {copy.backToWatch}
          </Link>
        </div>

      </section>

    </main>
  );
}
