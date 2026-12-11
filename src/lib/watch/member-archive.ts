import "server-only";

import type { createClient } from "@/lib/supabase/server";
import type { WatchVideo } from "@/components/WatchVideoGrid";
import { memberArchiveCategories, type MemberArchiveCategory } from "./member-archive-categories";

export async function getMemberArchiveVideos(
  supabase: Awaited<ReturnType<typeof createClient>>,
  memberId: string,
  category: MemberArchiveCategory,
  limit?: number
): Promise<WatchVideo[]> {
  const { collections } = memberArchiveCategories[category];
  const query = supabase
    .from("watch_videos")
    .select(`
      id, slug, title, description, published_at, youtube_video_id,
      source_name, source_url, thumbnail_url, thumbnail_alt, era, era_id,
      watch_video_members!inner(),
      watch_video_collections!inner(watch_collections!inner(slug))
    `)
    .eq("status", "published")
    .eq("watch_video_members.member_id", memberId)
    .eq("watch_video_members.show_on_profile", true)
    .eq("watch_video_collections.watch_collections.is_active", true)
    .in("watch_video_collections.watch_collections.slug", collections)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("id");

  if (limit !== undefined) query.limit(limit);

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  return (data ?? []).flatMap(({ watch_video_collections, ...video }) => {
    const linkedCollections = watch_video_collections.flatMap(({ watch_collections }) => watch_collections);
    const collectionSlug = collections.find((slug) =>
      linkedCollections.some((collection) => collection.slug === slug)
    );

    return collectionSlug ? [{ ...video, collection_slug: collectionSlug }] : [];
  });
}

export type MemberHighlights = {
  latest: { id: string; title: string; href: string; youtube_video_id: string; thumbnail_url: string | null; published_at: string | null }[];
  events: { href: string; title_pt: string | null; title_en: string | null; date: string | null; status: string }[];
  news: { href: string; title_pt: string | null; title_en: string | null; date: string | null; image: string | null }[];
};

/** Newest videos, upcoming events and latest news linked to one member. Fails soft. */
export async function getMemberHighlights(
  supabase: Awaited<ReturnType<typeof createClient>>,
  memberId: string,
  today: string
): Promise<MemberHighlights> {
  const [videos, eventLinks, newsLinks] = await Promise.all([
    supabase
      .from("watch_videos")
      .select(`
        id, slug, title, published_at, youtube_video_id, thumbnail_url,
        watch_video_members!inner(),
        watch_video_collections!inner(watch_collections!inner(slug, display_order))
      `)
      .eq("status", "published")
      .eq("watch_video_members.member_id", memberId)
      .eq("watch_video_members.show_on_profile", true)
      .eq("watch_video_collections.watch_collections.is_active", true)
      .not("published_at", "is", null)
      .order("published_at", { ascending: false })
      .order("id")
      .limit(4),
    supabase.from("agenda_event_members").select("event_id").eq("member_id", memberId).limit(500),
    supabase.from("news_article_members").select("article_id").eq("member_id", memberId).limit(500),
  ]);

  const eventIds = (eventLinks.data ?? []).map((row) => row.event_id as string);
  const articleIds = (newsLinks.data ?? []).map((row) => row.article_id as string);
  const [events, news] = await Promise.all([
    eventIds.length
      ? supabase.from("agenda_events").select("slug, title_pt, title_en, starts_on, event_status")
          .eq("status", "published").lte("published_at", new Date().toISOString())
          .in("id", eventIds).gte("starts_on", today).order("starts_on").limit(4)
      : Promise.resolve({ data: [], error: null }),
    articleIds.length
      ? supabase.from("public_news_feed").select("slug, title_pt, title_en, display_date, cover_image_url")
          .in("id", articleIds).order("display_date", { ascending: false }).limit(4)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (videos.error) console.error("Member latest videos failed:", videos.error.message);

  return {
    latest: (videos.data ?? []).flatMap(({ watch_video_collections, ...video }) => {
      const collection = watch_video_collections
        .flatMap(({ watch_collections }) => watch_collections)
        .sort((a, b) => a.display_order - b.display_order)[0];
      return collection ? [{
        id: video.id,
        title: video.title,
        href: `/watch/${encodeURIComponent(collection.slug)}/${encodeURIComponent(video.slug)}`,
        youtube_video_id: video.youtube_video_id,
        thumbnail_url: video.thumbnail_url,
        published_at: video.published_at,
      }] : [];
    }),
    events: (events.data ?? []).map((row) => ({ href: `/schedule/${encodeURIComponent(row.slug)}`, title_pt: row.title_pt, title_en: row.title_en, date: row.starts_on, status: row.event_status })),
    news: (news.data ?? []).map((row) => ({ href: `/news/${encodeURIComponent(row.slug)}`, title_pt: row.title_pt, title_en: row.title_en, date: row.display_date, image: row.cover_image_url })),
  };
}
