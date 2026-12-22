import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import TrophyRoom from "@/components/trophies/TrophyRoom";
import { loadTrophies } from "@/lib/trophies/data";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { getTranslate } from "@/lib/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return pageMetadata({
    title: t("Sala de Troféus", "Trophy Room"),
    description: t("Vitórias em music shows, prêmios e certificações do BABYMONSTER, cada um com a sua fonte.", "BABYMONSTER's music show wins, awards and certifications, each one with its source."),
    path: "/status/trophies",
    locale: t.locale,
  });
}

export default function TrophiesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TrophiesContent />
    </Suspense>
  );
}

async function TrophiesContent() {
  await connection();
  const db = await createClient();
  const trophies = await loadTrophies(db).catch((error) => {
    console.error("Could not load trophies:", error);
    return [];
  });
  return <TrophyRoom trophies={trophies} />;
}
