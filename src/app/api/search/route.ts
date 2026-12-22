import { NextRequest, NextResponse } from "next/server";

import { searchText } from "@/lib/admin/news/model";
import { searchMusic } from "@/lib/discography/model";
import { isSearchable } from "@/lib/search-term";
import { createStatelessAuthClient } from "@/lib/supabase/server";

export type PublicSearchResult = {
  kind: "video" | "news" | "event" | "song" | "release";
  id: string;
  href: string;
  title: string;
  title_en?: string | null;
  date: string | null;
  thumbnail: string | null;
};

const VIDEO_LIMIT = 8;
const EDITORIAL_LIMIT = 5;

/**
 * Public search used by the header search box.
 * Only reads published content with the public (anon) role, never the visitor's session.
 */
export async function GET(request: NextRequest) {
  const term = searchText(request.nextUrl.searchParams.get("q"));
  if (!term || !isSearchable(term)) return NextResponse.json({ results: [] });

  const pattern = `%${term}%`;
  const now = new Date().toISOString();
  const db = createStatelessAuthClient();

  // A campaign (Era) name like "DRIP" also finds the videos of that campaign.
  const eras = await db.from("watch_eras").select("id").eq("is_active", true).ilike("name", pattern).limit(10);
  const eraIds = (eras.data ?? []).map((era) => era.id as string);
  const videoFilter = [`title.ilike.${pattern}`, ...(eraIds.length ? [`era_id.in.(${eraIds.join(",")})`] : [])].join(",");

  const [videos, news, events, members] = await Promise.all([
    db.from("watch_videos")
      .select("id, slug, title, published_at, youtube_video_id, thumbnail_url")
      .eq("status", "published")
      .or(videoFilter)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(VIDEO_LIMIT),
    db.from("public_news_feed")
      .select("id, slug, title_pt, title_en, display_date, cover_image_url")
      .or(`title_pt.ilike.${pattern},title_en.ilike.${pattern}`)
      .order("display_date", { ascending: false })
      .limit(EDITORIAL_LIMIT),
    db.from("agenda_events")
      .select("id, slug, title_pt, title_en, starts_on")
      .eq("status", "published")
      .lte("published_at", now)
      .or(`title_pt.ilike.${pattern},title_en.ilike.${pattern}`)
      .order("starts_on", { ascending: false, nullsFirst: false })
      .limit(EDITORIAL_LIMIT),
    // Member photos for the member results that the search box matches on its own.
    db.from("members").select("slug, image_url").eq("is_active", true),
  ]);

  if (videos.error || news.error || events.error) {
    console.error("Public search failed:", videos.error?.message ?? news.error?.message ?? events.error?.message);
    return NextResponse.json({ error: "search_unavailable" }, { status: 500 });
  }

  // Each video page lives under one of its active collections.
  const videoIds = (videos.data ?? []).map((video) => video.id as string);
  const links = videoIds.length
    ? await db.from("watch_video_collections").select("video_id, collection_id").in("video_id", videoIds)
    : { data: [], error: null };
  const collectionIds = [...new Set((links.data ?? []).map((link) => link.collection_id as string))];
  const collections = collectionIds.length
    ? await db.from("watch_collections").select("id, slug").eq("is_active", true).in("id", collectionIds).order("display_order")
    : { data: [], error: null };

  const videoResults: PublicSearchResult[] = (videos.data ?? []).flatMap((video) => {
    const collection = (collections.data ?? []).find((item) =>
      (links.data ?? []).some((link) => link.video_id === video.id && link.collection_id === item.id)
    );
    if (!collection) return [];
    return [{
      kind: "video" as const,
      id: video.id,
      href: `/watch/${encodeURIComponent(collection.slug)}/${encodeURIComponent(video.slug)}`,
      title: video.title,
      date: video.published_at,
      thumbnail: video.thumbnail_url || (video.youtube_video_id ? `https://i.ytimg.com/vi/${video.youtube_video_id}/mqdefault.jpg` : null),
    }];
  });

  const results: PublicSearchResult[] = [
    ...searchMusic(term).map((item) => ({
      kind: item.kind, id: item.slug, href: item.kind === "song" ? `/songs/${item.slug}` : `/discography/${item.slug}`, title: item.title, date: item.date,
      thumbnail: item.videoId ? `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg` : null,
    })),
    ...videoResults,
    ...(news.data ?? []).map((item) => ({
      kind: "news" as const,
      id: item.id,
      href: `/news/${encodeURIComponent(item.slug)}`,
      title: item.title_pt || item.title_en,
      title_en: item.title_en,
      date: item.display_date,
      thumbnail: item.cover_image_url,
    })),
    ...(events.data ?? []).map((item) => ({
      kind: "event" as const,
      id: item.id,
      href: `/schedule/${encodeURIComponent(item.slug)}`,
      title: item.title_pt || item.title_en,
      title_en: item.title_en,
      date: item.starts_on,
      thumbnail: null,
    })),
  ];

  return NextResponse.json(
    { results, memberImages: Object.fromEntries((members.data ?? []).filter((m) => m.image_url).map((m) => [m.slug, m.image_url])) },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
  );
}
