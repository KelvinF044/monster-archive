
"use client";

import EraTimeline from "@/components/EraTimeline";
import type { TimelineEra } from "@/lib/watch/era-timeline";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/SiteLink";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import { setUrlParams } from "@/lib/app/url-params";

type Collection = {
  id: string;
  slug: string;
  title: string;
  category: string;
  label: string | null;
  description: string;
  display_order: number;
  cover_image_url: string | null;
  cover_image_alt: string | null;
};

type Props = {
  collections: Collection[];
  timeline?: TimelineEra[];
};

/* COLLECTION COVER */

function CollectionCover({
  item,
  categoryLabel,
  localizedTitle,
}: {
  item: Collection;
  categoryLabel: string;
  localizedTitle: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const hasImage =
    Boolean(item.cover_image_url) && !imageFailed;

  const gradients: Record<string, string> = {
    MV: "from-purple-950 via-fuchsia-900 to-black",
    "Pre-debut": "from-violet-950 via-purple-900 to-black",
    Stages: "from-red-950 via-rose-900 to-black",
    Variety: "from-blue-950 via-indigo-900 to-black",
    Behind: "from-emerald-950 via-teal-900 to-black",
    Events: "from-amber-950 via-orange-900 to-black",
    Awards: "from-fuchsia-950 via-purple-900 to-black",
  };

  const gradient =
    gradients[item.category] || "from-zinc-800 to-black";

  return (
    <div
      className={`group relative flex aspect-video items-center justify-center overflow-hidden bg-gradient-to-br ${gradient}`}
    >
      {hasImage ? (
        <>
          <Image
            src={item.cover_image_url ?? ""}
            alt={item.cover_image_alt || localizedTitle}
            fill
            sizes="(max-width: 639px) calc(50vw - 2rem), (max-width: 1023px) calc((100vw - 4.5rem) / 2), (max-width: 1279px) calc((100vw - 4rem) / 3), 394px"
            onError={() => setImageFailed(true)}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* IMAGE OVERLAY */}

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/15 transition-opacity duration-300 group-hover:opacity-75" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/5" />

          <span
            aria-hidden="true"
            className="relative text-8xl font-black tracking-tighter text-white/10 transition duration-500 group-hover:scale-110"
          >
            {String(item.display_order).padStart(2, "0")}
          </span>

        </>
      )}

      {/* CATEGORY */}

      <span className="absolute bottom-5 left-5 hidden rounded-full border border-white/20 bg-black/40 px-3 py-2 text-[11px] sm:inline font-bold tracking-widest text-white backdrop-blur-sm">
        {categoryLabel.toUpperCase()}
      </span>
    </div>
  );
}

export default function WatchCatalog({
  collections,
  timeline = [],
}: Props) {
  // Filter and search live in the address (?categoria=mv&busca=drip): reload, share and "back" keep them.
  const params = useSearchParams();
  const [search, setSearch] = useState(() => params.get("busca") ?? "");

  const { dictionary, locale } = useLanguage();

  const copy = dictionary.watch;

  const categories = [
    { value: "All", label: copy.filters.all },
    { value: "MV", label: copy.filters.musicVideos },
    { value: "Pre-debut", label: copy.filters.preDebut },
    { value: "Stages", label: copy.filters.stages },
    { value: "Variety", label: copy.filters.variety },
    { value: "Behind", label: copy.filters.behind },
    { value: "Events", label: copy.filters.events },
    { value: "Awards", label: copy.filters.awards },
  ];
  const chosen = params.get("categoria");
  const category = categories.find((item) => item.value.toLowerCase() === chosen)?.value ?? "All";
  const setCategory = (value: string) => setUrlParams({ categoria: value === "All" ? null : value.toLowerCase() });

  // Saved after a pause in typing: browsers limit how often a page may change its address.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const text = search.trim();
      if (text !== (new URLSearchParams(window.location.search).get("busca") ?? "")) setUrlParams({ busca: text || null });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [search]);

  function getCollectionTranslation(item: Collection) {
    return dictionary.home.collectionContent[item.slug];
  }

  function getCategoryLabel(value: string) {
    return copy.categoryNames[value] || value;
  }

  const filteredCollections = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLocaleLowerCase(locale);

    return collections.filter((item) => {
      const matchesCategory =
        category === "All" || item.category === category;

      const translation =
        dictionary.home.collectionContent[item.slug];

      const searchableContent = [
        item.title,
        item.description,
        item.category,
        item.label ?? "",
        translation?.title ?? "",
        translation?.label ?? "",
        translation?.description ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase(locale);

      const matchesSearch =
        !normalizedSearch ||
        searchableContent.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [collections, category, search, dictionary, locale]);

  return (
    <main className="min-h-screen bg-transparent text-white">

      <section id="catalog" className={`mx-auto max-w-7xl px-6 pb-12 md:pb-16 ${PAGE_TOP}`}>
        <PageHeader
          eyebrow={copy.heroEyebrow}
          title={<>{copy.heroTitleLine1}{" "}<span className="bg-gradient-to-r from-purple-300 via-fuchsia-400 to-white bg-clip-text text-transparent">{copy.heroTitleLine2.replace(/[.。]$/, "")}</span></>}
          intro={copy.heroDescription}
        />

        <div className="mt-5 md:mt-8 md:flex md:flex-row-reverse md:items-center md:justify-between md:gap-6">
          <label className="relative block md:w-80 md:shrink-0">
            <span className="sr-only">{copy.searchPlaceholder}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              type="search"
              placeholder={copy.searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 w-full rounded-full border border-white/12 bg-white/[0.04] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-purple-400"
            />
          </label>

          <div className="-mx-6 mt-3 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:mt-0 md:min-w-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                aria-pressed={category === item.value}
                className={`tap-target inline-flex h-10 shrink-0 snap-start items-center rounded-full border px-4 text-xs font-bold transition ${
                  category === item.value
                    ? "border-violet-400 bg-violet-500/25 text-white"
                    : "border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* COLLECTION COUNT */}

        <div className="mb-4 mt-6 flex items-center justify-between border-b border-white/10 pb-3 sm:mb-6 md:mt-9">
          <span className="text-xs font-bold tracking-widest text-zinc-300">
            {copy.collectionHeaders[category] ||
              copy.collectionHeaders.All}
          </span>

          <span className="text-xs text-zinc-400">
            {String(filteredCollections.length).padStart(2, "0")}{" "}
            {copy.collectionPlural}
          </span>
        </div>

        {/* DATABASE RESULTS */}

        {filteredCollections.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">

            {filteredCollections.map((item) => {
              const translation =
                getCollectionTranslation(item);

              const localizedTitle =
                translation?.title || item.title;

              const localizedDescription =
                translation?.description || item.description;

              const localizedLabel =
                translation?.label ||
                item.label ||
                getCategoryLabel(item.category);

              return (
                <Link
                  key={item.id}
                  href={`/watch/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-purple-400/50"
                >

                  {/* COLLECTION IMAGE */}

                  <CollectionCover
                    item={item}
                    categoryLabel={getCategoryLabel(item.category)}
                    localizedTitle={localizedTitle}
                  />

                  {/* COLLECTION INFORMATION */}

                  <div className="p-3 sm:p-6">
                    <p className="mb-1 text-[11px] font-bold tracking-wide text-purple-400 sm:mb-3 sm:tracking-[0.2em]">
                      {localizedLabel}
                    </p>

                    <h3 className="line-clamp-2 text-sm font-black leading-snug tracking-wide sm:text-xl">
                      {localizedTitle}
                    </h3>

                    <p className="mt-3 hidden min-h-12 text-sm leading-6 text-zinc-400 sm:block">
                      {localizedDescription}
                    </p>

                    <div className="mt-6 hidden items-center justify-between border-t border-white/10 pt-5 sm:flex">
                      <span className="text-[11px] font-bold tracking-widest text-zinc-400">
                        {copy.collectionSingular}
                      </span>

                      <span className="text-xs font-bold text-purple-400">
                        {copy.explore}
                      </span>
                    </div>
                  </div>

                </Link>
              );
            })}

          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-20 text-center">
            <p className="text-xl font-bold">
              {copy.noCollectionsTitle}
            </p>

            <p className="mt-3 text-sm text-zinc-400">
              {copy.noCollectionsDescription}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-6 rounded-lg bg-purple-500 px-6 py-3 text-xs font-bold"
            >
              {copy.clearFilters}
            </button>
          </div>
        )}
      </section>

      {/* ERA TIMELINE */}

      <div className="border-t border-white/10 pt-8 md:pt-12"><EraTimeline eras={timeline} /></div>

      {/* INFORMATION */}

      <section className="border-t border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="text-xs font-bold tracking-[0.3em] text-purple-400">
            {copy.informationEyebrow}
          </p>

          <h2 className="mt-5 text-3xl font-black md:text-4xl">
            {copy.informationTitle}
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-400">
            {copy.informationDescription}
          </p>
        </div>
      </section>

    </main>
  );
}
