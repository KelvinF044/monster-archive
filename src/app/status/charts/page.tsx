import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import ChartsView from "@/components/charts/ChartsView";
import { loadSpotifyCharts } from "@/lib/charts/data";
import { loadYouTubeCharts } from "@/lib/charts/youtube";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { getTranslate } from "@/lib/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return pageMetadata({
    title: t("Charts", "Charts"),
    description: t("BABYMONSTER no Spotify e no YouTube: streams totais e diários por música e álbum, ouvintes mensais e mais, atualizados todos os dias.", "BABYMONSTER on Spotify and YouTube: total and daily streams per song and album, monthly listeners and more, updated every day."),
    path: "/status/charts",
    locale: t.locale,
  });
}

export default function ChartsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ChartsContent />
    </Suspense>
  );
}

async function ChartsContent() {
  await connection();
  const db = await createClient();
  const [spotify, youtube] = await Promise.all([
    loadSpotifyCharts(db).catch((error) => {
      console.error("Could not load Spotify charts:", error);
      return null;
    }),
    loadYouTubeCharts(db).catch((error) => {
      console.error("Could not load YouTube charts:", error);
      return null;
    }),
  ]);
  return <ChartsView spotify={spotify} youtube={youtube} />;
}
