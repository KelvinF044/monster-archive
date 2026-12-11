"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import WatchVideoGrid, { type WatchEra, type WatchVideo } from "@/components/WatchVideoGrid";

type Props = {
  slug: string;
  collection: { title: string; category: string; description: string | null };
  videos: WatchVideo[];
  eras: WatchEra[];
  savedIds: string[] | null;
  initialEraSlug?: string;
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

export default function WatchCollectionPage({ slug, collection, videos, eras, savedIds, initialEraSlug }: Props) {
  const { locale, dictionary } = useLanguage();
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
    locale === "pt-BR"
      ? "Nenhum vídeo encontrado para esta Era."
      : "No videos found for this era.";

  return (
    <main className="min-h-screen bg-transparent text-white">

      <section className="mx-auto max-w-7xl px-6 py-20">

        <p className="mb-5 text-xs font-bold tracking-[0.3em] text-purple-400">
          {locale === "pt-BR" ? "VÍDEOS" : "WATCH"} /{" "}
          {categoryLabel.toUpperCase()}
        </p>

        <h1 className="max-w-4xl text-5xl font-black md:text-7xl">
          {localizedTitle}
          <span className="text-purple-400">.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-400">
          {localizedDescription}
        </p>

        <div className="mt-9 flex flex-wrap gap-4 border-y border-white/10 py-5">

          <span className="text-xs font-bold tracking-widest text-zinc-400">
            {String(videos.length).padStart(2, "0")}{" "}
            {copy.cataloguedVideos}
          </span>

          <span className="text-xs text-zinc-500">
            {copy.independentArchive}
          </span>

        </div>

        {videos.length > 0 ? (
          <WatchVideoGrid
            videos={videos}
            eras={eras}
            initialEraSlug={initialEraSlug}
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

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-zinc-500">
        {copy.footerDisclaimer}
      </footer>

    </main>
  );
}
