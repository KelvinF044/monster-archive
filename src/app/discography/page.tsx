import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import DiscographyView from "@/components/discography/DiscographyView";
import { PageSkeleton } from "@/components/Skeletons";
import { RELEASES, SONGS } from "@/lib/discography/content";
import { loadStreams, NO_STREAMS } from "@/lib/discography/data";
import { releaseCard, songRow } from "@/lib/discography/model";
import { getLocale } from "@/lib/i18n/server";
import { archiveToday } from "@/lib/on-this-day/model";
import { localizedImage, pageMetadata } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const pt = locale === "pt-BR";
  return pageMetadata({
    title: pt ? "Discografia do BABYMONSTER: álbuns, singles e músicas" : "BABYMONSTER discography: albums, singles and songs",
    description: pt
      ? "Todos os álbuns, singles e músicas do BABYMONSTER, com faixas, versões, quem escreveu cada música e onde ouvir."
      : "Every BABYMONSTER album, single and song, with tracks, versions, who wrote each song and where to listen.",
    path: "/discography",
    image: localizedImage("/discography/og", locale),
    locale,
  });
}

export default function DiscographyPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DiscographyContent />
    </Suspense>
  );
}

async function DiscographyContent() {
  await connection();
  const streams = await loadStreams(createStatelessAuthClient()).catch((error) => { console.error("Could not load the Spotify plays:", error.message); return NO_STREAMS; });
  return <DiscographyView releases={RELEASES.map(releaseCard)} songs={SONGS.map((song) => songRow(song, streams.byTrack))} readOn={streams.readOn} today={archiveToday(new Date())} />;
}
