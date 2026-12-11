import type { SupabaseClient } from "@supabase/supabase-js";

export type TimelineEra = {
  slug: string;
  name: string;
  year: number | null;
  count: number;
  cover: { youtube_video_id: string; thumbnail_url: string | null } | null;
  href: string;
};

type VideoRow = { id: string; era_id: string | null; published_at: string | null; title: string; youtube_video_id: string; thumbnail_url: string | null };

/** Eras in release order, each with its first year, video count, a cover (its M/V when there is one) and where to watch it. */
export async function eraTimeline(db: SupabaseClient): Promise<TimelineEra[]> {
  const [eras, videos] = await Promise.all([
    db.from("watch_eras").select("id, slug, name, display_order").eq("is_active", true).order("display_order"),
    db.from("watch_videos").select("id, era_id, published_at, title, youtube_video_id, thumbnail_url").eq("status", "published").not("era_id", "is", null).limit(3000),
  ]);
  if (eras.error || videos.error) return [];

  const rows = (videos.data ?? []) as VideoRow[];
  const links = rows.length
    ? await db.from("watch_video_collections").select("video_id, collection:watch_collections!inner(slug, is_active, display_order)").in("video_id", rows.map((row) => row.id))
    : { data: [], error: null };
  const collectionOf = new Map<string, { slug: string; order: number }[]>();
  for (const link of (links.data ?? []) as { video_id: string; collection: { slug: string; is_active: boolean; display_order: number } | { slug: string; is_active: boolean; display_order: number }[] }[]) {
    const collection = Array.isArray(link.collection) ? link.collection[0] : link.collection;
    if (!collection?.is_active) continue;
    collectionOf.set(link.video_id, [...(collectionOf.get(link.video_id) ?? []), { slug: collection.slug, order: collection.display_order }]);
  }

  return (eras.data ?? []).flatMap((era) => {
    const own = rows.filter((row) => row.era_id === era.id);
    if (!own.length) return [];
    const dates = own.map((row) => row.published_at).filter(Boolean).sort() as string[];
    const mv = own.find((row) => /M\/V|MV\b/i.test(row.title)) ?? own[0];
    const tally = new Map<string, number>();
    for (const row of own) for (const collection of collectionOf.get(row.id) ?? []) tally.set(collection.slug, (tally.get(collection.slug) ?? 0) + 1);
    const preferred = (collectionOf.get(mv.id) ?? [])[0]?.slug ?? [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!preferred) return [];
    return [{
      slug: era.slug as string,
      name: era.name as string,
      year: dates[0] ? new Date(dates[0]).getUTCFullYear() : null,
      count: own.length,
      cover: { youtube_video_id: mv.youtube_video_id, thumbnail_url: mv.thumbnail_url },
      href: `/watch/${encodeURIComponent(preferred)}?era=${encodeURIComponent(era.slug as string)}`,
    }];
  });
}
