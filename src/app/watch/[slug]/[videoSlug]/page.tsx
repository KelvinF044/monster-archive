import WatchVideoPage from "@/components/WatchVideoPage";
import WatchPageError from "@/components/WatchPageError";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getListChoices } from "@/lib/lists/data";
import { getFavoriteVideoIds } from "@/lib/favorites/data";
import { getAccount } from "@/lib/auth/session";
import { getWatchHistoryContext } from "@/lib/history/data";
import { getVideoContext } from "@/lib/watch/video-context";
import { loadVideoMilestone } from "@/lib/milestones/youtube";
import { watchVideos } from "@/data/watch";
import { headers } from "next/headers";
import { connection } from "next/server";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { songOfVideo } from "@/lib/discography/model";
import { SITE_URL, babymonster, describe, localizedImage, pageMetadata, youtubeThumbnail } from "@/lib/seo";
import { getTranslate } from "@/lib/i18n/server";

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
  const t = await getTranslate();
  const { locale } = t;
  const fallback = t("Assista \"{title}\" na coleção {collection} do arquivo de fãs do BABYMONSTER.", "Watch \"{title}\" in the {collection} collection of the BABYMONSTER fan archive.", { title: video.title, collection: t.en(collection.title) });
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

  // Coleção ativa e vídeo publicado, buscados ao mesmo tempo. O vídeo traz as
  // coleções dele para confirmar que pertence à coleção acessada.
  const [{ data: collection, error: collectionError }, { data: video, error: videoError }] = await Promise.all([
    supabase
      .from("watch_collections")
      .select("id, slug, title")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("watch_videos")
      .select("id, slug, title, description, published_at, youtube_video_id, source_name, source_url, era_id, links:watch_video_collections(collection_id)")
      .eq("slug", videoSlug)
      .eq("status", "published")
      .maybeSingle(),
  ]);

  if (collectionError) {
    console.error("Watch page could not be read:", collectionError.message);
    return <WatchPageError section="videoPage" title="collectionErrorTitle" />;
  }
  if (videoError) {
    console.error("Watch page could not be read:", videoError.message);
    return <WatchPageError section="videoPage" title="videoErrorTitle" />;
  }
  if (!collection || !video?.links.some((link) => link.collection_id === collection.id)) notFound();

  const [account, savedIds, { resume }, context, milestone] = await Promise.all([
    getAccount(),
    getFavoriteVideoIds([video.id]),
    searchParams,
    getVideoContext(supabase, video, collection),
    loadVideoMilestone(supabase, video.id).catch((error) => { console.error("Could not load the view count:", error.message); return null; }),
  ]);
  const [history, listChoices] = account ? await Promise.all([
    getWatchHistoryContext(account.claims.sub, video.id, resume === "1"),
    getListChoices(account.claims.sub),
  ]) : [null, null];
  const song = songOfVideo(video.title);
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
      milestone={milestone}
      song={song ? { slug: song.slug, title: song.title } : null}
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
