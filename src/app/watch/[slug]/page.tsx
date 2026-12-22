import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { watchCollections as staticCollections } from "@/data/watch";
import { getFavoriteVideoIds } from "@/lib/favorites/data";
import { VideoListSkeleton } from "@/components/Skeletons";
import WatchCollectionPage from "@/components/WatchCollectionPage";
import WatchPageError from "@/components/WatchPageError";

import { getVideoEras } from "@/lib/watch/eras";
import { describe, pageMetadata } from "@/lib/seo";
import { getTranslate } from "@/lib/i18n/server";

import type { WatchVideo } from "@/components/WatchVideoGrid";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const supabase = await createClient();
  const { data: collection } = await supabase.from("watch_collections").select("title, description").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!collection) return { title: "Collection not found" };
  const t = await getTranslate();
  const { locale } = t;
  return pageMetadata({
    title: t("{title} — vídeos do BABYMONSTER", "{title} — BABYMONSTER videos", { title: t.en(collection.title) }),
    description: describe(t.en(collection.description ?? "")) || t("Todos os vídeos do BABYMONSTER na coleção {title}, organizados por era.", "Every BABYMONSTER video in the {title} collection, organized by era.", { title: t.en(collection.title) }),
    path: `/watch/${slug}`,
    locale,
  });
}

export function generateStaticParams() {
  return staticCollections.map((collection) => ({
    slug: collection.slug,
  }));
}

export default function CollectionPage({ params }: PageProps) {
  return (
    <Suspense fallback={<VideoListSkeleton />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: PageProps) {
  await connection();

  const { slug } = await params;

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

  if (collectionError) {
    console.error("Watch page could not be read:", collectionError.message);
    return <WatchPageError section="watch" title="collectionErrorTitle" />;
  }

  if (!collection) notFound();

  // 2. Retrieve its published videos, in the collection's order.
  const { data: relations, error: relationsError } = await supabase
    .from("watch_video_collections")
    .select("display_order, video:watch_videos!inner(id, slug, title, published_at, youtube_video_id, thumbnail_url, thumbnail_alt, era, era_id)")
    .eq("collection_id", collection.id)
    .eq("video.status", "published")
    .order("display_order")
    .overrideTypes<{ display_order: number; video: Omit<WatchVideo, "collection_slug"> }[], { merge: false }>();

  if (relationsError) {
    console.error("Watch page could not be read:", relationsError.message);
    return <WatchPageError section="watch" title="collectionVideosErrorTitle" />;
  }

  const videos: WatchVideo[] = (relations ?? []).map(({ video }) => ({ ...video, collection_slug: slug }));

  const [eras, savedIds] = await Promise.all([
    getVideoEras(supabase, videos),
    getFavoriteVideoIds(videos.map((video) => video.id)),
  ]);

  return <WatchCollectionPage slug={slug} collection={collection} videos={videos} eras={eras} savedIds={savedIds} />;
}
