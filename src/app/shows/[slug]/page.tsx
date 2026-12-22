import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import ShowGuideView from "@/components/shows/ShowGuideView";
import { PageSkeleton } from "@/components/Skeletons";
import { validSlug } from "@/lib/editorial/model";
import { getTranslate } from "@/lib/i18n/server";
import { describe, localizedImage, pageMetadata } from "@/lib/seo";
import { loadGuide, loadSongVideos } from "@/lib/shows/data";
import { songVideos } from "@/lib/shows/model";
import { createStatelessAuthClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };

const guideBySlug = async (slug: string) => validSlug(slug) ? loadGuide(createStatelessAuthClient(), slug) : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const t = await getTranslate();
  const { locale } = t;
  const guide = await guideBySlug(slug).catch(() => null);
  if (!guide) return { title: t("Guia do show", "Show guide"), robots: { index: false } };
  return pageMetadata({
    title: t("Guia do show: {titlePt}", "Show guide: {title}", { titlePt: guide.titlePt, title: guide.titleEn }),
    description: describe(t.pick({ pt: guide.introPt, en: guide.introEn })),
    path: `/shows/${guide.slug}`,
    image: localizedImage(`/shows/${guide.slug}/og`, locale),
    languages: ["en", "pt-BR"],
  });
}

export default function ShowGuidePage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ShowGuideContent {...props} />
    </Suspense>
  );
}

async function ShowGuideContent({ params }: Props) {
  await connection();
  const { slug } = await params;
  const guide = await guideBySlug(slug);
  if (!guide) notFound();
  // Without the videos the setlist still shows, just without the "Watch" buttons.
  const catalog = await loadSongVideos(createStatelessAuthClient()).catch((error) => { console.error("Could not load the song videos:", error); return []; });
  const videos = songVideos([...guide.tourSongs, ...guide.dates.flatMap((date) => date.setlist)], catalog);
  return <ShowGuideView guide={guide} videos={videos} now={new Date().toISOString()} />;
}
