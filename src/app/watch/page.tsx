
import { connection } from "next/server";

import type { Metadata } from "next";
import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import WatchPageError from "@/components/WatchPageError";

import WatchCatalog from "@/components/WatchCatalog";
import { eraTimeline } from "@/lib/watch/era-timeline";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return pageMetadata({
    title: t("Vídeos do BABYMONSTER", "BABYMONSTER videos"),
    description: t("MVs, apresentações, bastidores e programas do BABYMONSTER, organizados por coleção e por era.", "BABYMONSTER M/Vs, stages, behind the scenes and variety shows, organized by collection and era."),
    path: "/watch",
  });
}

export default async function WatchPage() {
  await connection();

  const supabase = await createClient();

  const [collectionsResult, timeline] = await Promise.all([
    supabase
      .from("watch_collections")
      .select(`
        id,
        slug,
        title,
        category,
        label,
        description,
        display_order,
        cover_image_url,
        cover_image_alt
      `)
      .eq("is_active", true)
      .order("display_order"),

    eraTimeline(supabase).catch(() => []),
  ]);

  if (collectionsResult.error) {
    console.error("Watch page could not be read:", collectionsResult.error.message);
    return <WatchPageError section="watch" title="errorTitle" />;
  }

  return (
    <WatchCatalog
      collections={collectionsResult.data ?? []}
      timeline={timeline}
    />
  );
}
