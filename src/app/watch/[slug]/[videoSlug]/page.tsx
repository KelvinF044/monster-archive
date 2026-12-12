import WatchVideoPage from "@/components/WatchVideoPage";
import WatchPageError from "@/components/WatchPageError";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getListChoices } from "@/lib/lists/data";
import { getFavoriteVideoIds } from "@/lib/favorites/data";
import { getAccount } from "@/lib/auth/session";
import { getWatchHistoryContext } from "@/lib/history/data";
import { getVideoContext } from "@/lib/watch/video-context";
import { watchVideos } from "@/data/watch";
import { headers } from "next/headers";
import { connection } from "next/server";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, babymonster, describe, localizedImage, pageMetadata, youtubeThumbnail } from "@/lib/seo";
import { getLocale } from "@/lib/i18n/server";

type PageProps = {
  searchParams: Promise<{ resume?: string }>;
  params: Promise<{
    slug: string;
    videoSlug: string;
  }>;
};

// Mantemos os slugs conhecidos para validação
// das rotas dinâmicas pelo Next.js.
export function generateStaticParams({
  params,
}: {
  params: { slug: string };
}) {
  const videos = watchVideos
    .filter((video) => video.collectionSlug === params.slug)
    .map((video) => ({
      videoSlug: video.slug,
    }));

  return videos.length > 0
    ? videos
    : [{ videoSlug: "__no-video-yet__" }];
}

export async function generateMetadata({ params }: Pick<PageProps, "params">): Promise<Metadata> {
  await connection();
  const { slug, videoSlug } = await params;
  const supabase = await createClient();
  const [{ data: collection }, { data: video }] = await Promise.all([
    supabase.from("watch_collections").select("title").eq("slug", slug).eq("is_active", true).maybeSingle(),
    supabase.from("watch_videos").select("title, description, youtube_video_id").eq("slug", videoSlug).eq("status", "published").maybeSingle(),
  ]);
  if (!collection || !video) return { title: "Video not found" };
  const locale = await getLocale();
  const fallback = locale === "pt-BR"
    ? `Assista "${video.title}" na coleção ${collection.title} do arquivo de fãs do BABYMONSTER.`
    : `Watch "${video.title}" in the ${collection.title} collection of the BABYMONSTER fan archive.`;
  return pageMetadata({
    title: video.title,
    description: describe(video.description) || fallback,
    path: `/watch/${slug}/${videoSlug}`,
    image: localizedImage(`/watch/${slug}/${videoSlug}/og`, locale),
    type: "video.other",
    locale,
  });
}

export default async function VideoPage({ params, searchParams }: PageProps) {
  await connection();

  const { slug, videoSlug } = await params;

  const supabase = await createClient();

  // 1. Buscar a coleção no Supabase
  const { data: collection, error: collectionError } = await supabase
    .from("watch_collections")
    .select("id, slug, title")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (collectionError) return <WatchPageError section="videoPage" title="collectionErrorTitle" detail={collectionError.message} />;

  if (!collection) notFound();

  // 2. Buscar o vídeo pelo slug
  const { data: video, error: videoError } = await supabase
    .from("watch_videos")
    .select(`
      id,
      slug,
      title,
      description,
      published_at,
      youtube_video_id,
      source_name,
      source_url,
      era_id
    `)
    .eq("slug", videoSlug)
    .eq("status", "published")
    .maybeSingle();

  if (videoError) return <WatchPageError section="videoPage" title="videoErrorTitle" detail={videoError.message} />;

  if (!video) notFound();

  // 3. Confirmar que o vídeo pertence à coleção acessada
  const { data: relationship, error: relationshipError } = await supabase
    .from("watch_video_collections")
    .select("video_id")
    .eq("video_id", video.id)
    .eq("collection_id", collection.id)
    .maybeSingle();

  if (relationshipError) return <WatchPageError section="videoPage" title="relationshipErrorTitle" detail={relationshipError.message} />;

  if (!relationship) notFound();

  const [account, savedIds, { resume }, context] = await Promise.all([
    getAccount(),
    getFavoriteVideoIds([video.id]),
    searchParams,
    getVideoContext(supabase, video, collection),
  ]);
  const [history, listChoices] = account ? await Promise.all([
    getWatchHistoryContext(account.claims.sub, video.id, resume === "1"),
    getListChoices(account.claims.sub),
  ]) : [null, null];
  const canSeeStaffDetails = account?.role === "admin" || account?.role === "moderator";
  const watchPath = `/watch/${slug}/${videoSlug}`;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const origin = host && /^(?:[a-z0-9.-]+)(?::[0-9]+)?$/i.test(host)
    ? `${requestHeaders.get("x-forwarded-proto") === "http" ? "http" : "https"}://${host}`
    : undefined;

  const videoData = video.youtube_video_id && video.published_at ? {
    "@type": "VideoObject",
    name: video.title,
    description: describe(video.description, 300) || `${video.title} — BABYMONSTER`,
    thumbnailUrl: [youtubeThumbnail(video.youtube_video_id)],
    uploadDate: video.published_at,
    embedUrl: `https://www.youtube.com/embed/${video.youtube_video_id}`,
    url: `${SITE_URL}${watchPath}`,
    isPartOf: { "@type": "CreativeWorkSeries", name: collection.title, url: `${SITE_URL}/watch/${slug}` },
    about: babymonster,
  } : null;

  return (
    <>
    {videoData && <JsonLd data={videoData} />}
    <WatchVideoPage
      video={video}
      context={context}
      slug={slug}
      watchPath={watchPath}
      origin={origin}
      resume={resume === "1"}
      account={Boolean(account)}
      savedIds={savedIds}
      history={history}
      listChoices={listChoices}
      canSeeStaffDetails={canSeeStaffDetails}
    />
    </>
  );
}
