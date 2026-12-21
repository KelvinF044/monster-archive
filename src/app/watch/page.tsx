
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import WatchPageError from "@/components/WatchPageError";

import WatchCatalog from "@/components/WatchCatalog";
import { eraTimeline } from "@/lib/watch/era-timeline";

export default async function WatchPage() {
  await connection();

  const supabase = await createClient();

  const [collectionsResult, heroResult, timeline] = await Promise.all([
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

    supabase
      .from("site_assets")
      .select("image_url")
      .eq("asset_key", "home_hero")
      .maybeSingle(),

    eraTimeline(supabase).catch(() => []),
  ]);

  if (collectionsResult.error) {
    console.error("Watch page could not be read:", collectionsResult.error.message);
    return <WatchPageError section="watch" title="errorTitle" />;
  }

  if (heroResult.error) {
    console.error(
      "Error loading Watch hero image:",
      heroResult.error.message
    );
  }

  return (
    <WatchCatalog
      collections={collectionsResult.data ?? []}
      heroImageUrl={heroResult.data?.image_url ?? null}
      timeline={timeline}
    />
  );
}
