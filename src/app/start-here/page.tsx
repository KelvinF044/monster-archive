import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import StartHereView from "@/components/start/StartHereView";
import { members } from "@/data/members";
import { getLocale } from "@/lib/i18n/server";
import { localizedImage, pageMetadata } from "@/lib/seo";
import { loadGuideCards } from "@/lib/shows/data";
import { guideIsCurrent } from "@/lib/shows/model";
import { loadEssentials } from "@/lib/start/data";
import { createClient } from "@/lib/supabase/server";
import { eraTimeline } from "@/lib/watch/era-timeline";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const pt = locale === "pt-BR";
  return pageMetadata({
    title: pt ? "Comece aqui: guia para novos fãs do BABYMONSTER" : "Start here: a guide for new BABYMONSTER fans",
    description: pt
      ? "Quem são as sete integrantes, os vídeos para ver primeiro, as eras, o glossário dos fãs e como apoiar o BABYMONSTER pelos canais oficiais."
      : "Who the seven members are, the videos to watch first, the eras, the fan glossary and how to support BABYMONSTER through official channels.",
    path: "/start-here",
    image: localizedImage("/start-here/og", locale),
    locale,
  });
}

export default function StartHerePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StartHereContent />
    </Suspense>
  );
}

async function StartHereContent() {
  await connection();
  const db = await createClient();
  const now = new Date();
  const [photos, eras, videos, guides] = await Promise.all([
    db.from("members").select("slug, image_url").eq("is_active", true),
    eraTimeline(db).catch(() => []),
    loadEssentials(db).catch((error) => { console.error("Could not load the first videos:", error.message); return []; }),
    loadGuideCards(db).catch(() => []),
  ]);
  return (
    <StartHereView
      members={members.map(({ slug, name, birthday, nationality }) => ({
        slug, name, birthday, country: nationality, photo: photos.data?.find((row) => row.slug === slug)?.image_url ?? null,
      }))}
      eras={eras}
      videos={videos}
      guides={guides.filter((guide) => guideIsCurrent(guide, now, 365, 0))}
      now={now.toISOString()}
    />
  );
}
