import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { watchCollections as staticCollections } from "@/data/watch";
import { getFavoriteVideoIds } from "@/lib/favorites/data";
import WatchCollectionPage from "@/components/WatchCollectionPage";
import WatchPageError from "@/components/WatchPageError";

import { getVideoEras } from "@/lib/watch/eras";
import { describe, pageMetadata } from "@/lib/seo";
import { getLocale } from "@/lib/i18n/server";

import type { WatchVideo } from "@/components/WatchVideoGrid";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ era?: string | string[] }>;
};

function CollectionLoading() {
  return (
    <main className="min-h-screen bg-transparent px-6 py-20 text-white">
      <div className="mx-auto max-w-7xl animate-pulse">

        <div className="h-4 w-48 rounded bg-purple-400/20" />

        <div className="mt-8 h-20 max-w-2xl rounded bg-white/10" />

        <div className="mt-8 h-5 max-w-xl rounded bg-white/5" />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-xl border border-white/10"
            >
              <div className="aspect-video bg-white/10" />

              <div className="space-y-4 p-5">
                <div className="h-5 rounded bg-white/10" />
                <div className="h-12 rounded bg-white/5" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}

export async function generateMetadata({ params }: Pick<PageProps, "params">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const supabase = await createClient();
  const { data: collection } = await supabase.from("watch_collections").select("title, description").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!collection) return { title: "Collection not found" };
  const locale = await getLocale();
  const pt = locale === "pt-BR";
  return pageMetadata({
    title: pt ? `${collection.title} — vídeos do BABYMONSTER` : `${collection.title} — BABYMONSTER videos`,
    description: describe(collection.description) || (pt ? `Todos os vídeos do BABYMONSTER na coleção ${collection.title}, organizados por era.` : `Every BABYMONSTER video in the ${collection.title} collection, organized by era.`),
    path: `/watch/${slug}`,
    locale,
  });
}

export function generateStaticParams() {
  return staticCollections.map((collection) => ({
    slug: collection.slug,
  }));
}

export default function CollectionPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CollectionContent({ params, searchParams }: PageProps) {
  await connection();

  const { slug } = await params;
  const { era: eraParam } = await searchParams;
  const initialEraSlug = typeof eraParam === "string" ? eraParam : undefined;

  const supabase = await createClient();

  // 1. Retrieve collection from Supabase.
  const {
    data: collection,
    error: collectionError,
  } = await supabase
    .from("watch_collections")
    .select(
      "id, slug, title, category, label, description, display_order"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (collectionError) return <WatchPageError section="watch" title="collectionErrorTitle" detail={collectionError.message} />;

  if (!collection) notFound();

  // 2. Retrieve collection relationships.
  const {
    data: relations,
    error: relationsError,
  } = await supabase
    .from("watch_video_collections")
    .select("video_id, display_order")
    .eq("collection_id", collection.id)
    .order("display_order");

  if (relationsError) return <WatchPageError section="watch" title="collectionVideosErrorTitle" detail={relationsError.message} />;

  // 3. Retrieve published videos, including their eras.
  const videoIds = (relations ?? []).map(
    (item) => item.video_id
  );

  let videos: WatchVideo[] = [];

  if (videoIds.length > 0) {
    const {
      data: videoData,
      error: videosError,
    } = await supabase
      .from("watch_videos")
      .select(
        "id, slug, title, description, published_at, youtube_video_id, source_name, source_url, thumbnail_url, thumbnail_alt, era, era_id"
      )
      .in("id", videoIds)
      .eq("status", "published");

    if (videosError) return <WatchPageError section="watch" title="videosErrorTitle" detail={videosError.message} />;

    const orderMap = new Map(
      (relations ?? []).map((item) => [
        item.video_id,
        item.display_order,
      ])
    );

    videos = (videoData ?? [])
      .map((video) => ({ ...video, collection_slug: slug }))
      .sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
  }

  const [eras, savedIds] = await Promise.all([
    getVideoEras(supabase, videos),
    getFavoriteVideoIds(videos.map((video) => video.id)),
  ]);

  return <WatchCollectionPage slug={slug} collection={collection} videos={videos} eras={eras} savedIds={savedIds} initialEraSlug={initialEraSlug} />;
}
