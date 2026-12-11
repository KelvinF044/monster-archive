import "server-only";

import type { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;

export type ContextVideo = {
  id: string;
  title: string;
  href: string;
  published_at: string | null;
  youtube_video_id: string;
  thumbnail_url: string | null;
};

export type VideoContext = {
  era: { name: string; slug: string; release: string | null; href: string } | null;
  members: { name: string; slug: string; image_url: string | null }[];
  previous: ContextVideo | null;
  next: ContextVideo | null;
  related: ContextVideo[];
  news: { href: string; title_pt: string | null; title_en: string | null; date: string | null }[];
  events: { href: string; title_pt: string | null; title_en: string | null; date: string | null }[];
};

const RELATED_LIMIT = 8;
const videoFields = "id, slug, title, published_at, youtube_video_id, thumbnail_url, era_id";

type VideoRow = {
  id: string;
  slug: string;
  title: string;
  published_at: string | null;
  youtube_video_id: string;
  thumbnail_url: string | null;
  era_id: string | null;
};

const empty: VideoContext = { era: null, members: [], previous: null, next: null, related: [], news: [], events: [] };

function time(value: string | null) {
  const parsed = value ? Date.parse(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Everything around a video page: its campaign, members, neighbours in the
 * collection (by original date), related videos and linked news/events.
 * Each part fails soft so the player page never breaks because of it.
 */
export async function getVideoContext(
  db: Db,
  video: { id: string; era_id: string | null; published_at: string | null },
  collection: { id: string; slug: string }
): Promise<VideoContext> {
  try {
    const now = new Date().toISOString();
    const [era, memberLinks, collectionLinks, newsLinks, eventLinks] = await Promise.all([
      video.era_id
        ? db.from("watch_eras").select("name, slug, is_active, release:watch_releases(name)").eq("id", video.era_id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      db.from("watch_video_members").select("member_id").eq("video_id", video.id),
      db.from("watch_video_collections").select("video_id").eq("collection_id", collection.id),
      db.from("news_article_videos").select("article_id").eq("video_id", video.id),
      db.from("agenda_event_videos").select("event_id").eq("video_id", video.id),
    ]);

    const memberIds = (memberLinks.data ?? []).map((row) => row.member_id as string);
    const collectionVideoIds = (collectionLinks.data ?? []).map((row) => row.video_id as string);
    const articleIds = (newsLinks.data ?? []).map((row) => row.article_id as string);
    const eventIds = (eventLinks.data ?? []).map((row) => row.event_id as string);

    // Videos that share the campaign or a member are candidates for "related".
    const [members, siblings, sameEra, sameMembers, news, events] = await Promise.all([
      memberIds.length
        ? db.from("members").select("name, slug, image_url").eq("is_active", true).in("id", memberIds).order("display_order")
        : Promise.resolve({ data: [], error: null }),
      collectionVideoIds.length
        ? db.from("watch_videos").select(videoFields).eq("status", "published").in("id", collectionVideoIds)
        : Promise.resolve({ data: [], error: null }),
      video.era_id
        ? db.from("watch_videos").select(videoFields).eq("status", "published").eq("era_id", video.era_id).neq("id", video.id)
            .order("published_at", { ascending: false, nullsFirst: false }).limit(RELATED_LIMIT * 2)
        : Promise.resolve({ data: [], error: null }),
      memberIds.length
        ? db.from("watch_video_members").select("video_id").in("member_id", memberIds).neq("video_id", video.id).limit(200)
        : Promise.resolve({ data: [], error: null }),
      articleIds.length
        ? db.from("public_news_feed").select("slug, title_pt, title_en, display_date").in("id", articleIds).order("display_date", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      eventIds.length
        ? db.from("agenda_events").select("slug, title_pt, title_en, starts_on").eq("status", "published").lte("published_at", now).in("id", eventIds).order("starts_on", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
    ]);

    // Previous/next follow the original publication date inside this collection.
    const ordered = ((siblings.data ?? []) as VideoRow[])
      .filter((row) => time(row.published_at) !== null)
      .sort((a, b) => (time(a.published_at)! - time(b.published_at)!) || a.id.localeCompare(b.id));
    const position = ordered.findIndex((row) => row.id === video.id);
    const older = position > 0 ? ordered[position - 1] : null;
    const newer = position >= 0 && position < ordered.length - 1 ? ordered[position + 1] : null;

    // Related: same campaign first, then videos with the same members (most shared first).
    const related = new Map<string, VideoRow>();
    for (const row of (sameEra.data ?? []) as VideoRow[]) if (related.size < RELATED_LIMIT) related.set(row.id, row);
    if (related.size < RELATED_LIMIT && sameMembers.data?.length) {
      const counts = new Map<string, number>();
      for (const row of sameMembers.data) counts.set(row.video_id as string, (counts.get(row.video_id as string) ?? 0) + 1);
      const ids = [...counts.keys()].filter((id) => !related.has(id) && id !== older?.id && id !== newer?.id)
        .sort((a, b) => counts.get(b)! - counts.get(a)!).slice(0, 40);
      if (ids.length) {
        const rows = await db.from("watch_videos").select(videoFields).eq("status", "published").in("id", ids);
        const byId = new Map(((rows.data ?? []) as VideoRow[]).map((row) => [row.id, row]));
        for (const id of ids) {
          const row = byId.get(id);
          if (row && related.size < RELATED_LIMIT) related.set(id, row);
        }
      }
    }
    for (const id of [older?.id, newer?.id]) if (id) related.delete(id);

    // Every related video opens under one of its active collections.
    const relatedIds = [...related.keys()];
    const links = relatedIds.length
      ? await db.from("watch_video_collections").select("video_id, collection_id").in("video_id", relatedIds)
      : { data: [] };
    const linkCollectionIds = [...new Set((links.data ?? []).map((row) => row.collection_id as string))];
    const collections = linkCollectionIds.length
      ? await db.from("watch_collections").select("id, slug").eq("is_active", true).in("id", linkCollectionIds).order("display_order")
      : { data: [] };
    const collectionSlug = (videoId: string) => {
      const ids = new Set((links.data ?? []).filter((row) => row.video_id === videoId).map((row) => row.collection_id));
      if (ids.has(collection.id)) return collection.slug;
      return (collections.data ?? []).find((item) => ids.has(item.id))?.slug ?? null;
    };

    const card = (row: VideoRow, slug: string | null): ContextVideo | null => slug ? {
      id: row.id,
      title: row.title,
      href: `/watch/${encodeURIComponent(slug)}/${encodeURIComponent(row.slug)}`,
      published_at: row.published_at,
      youtube_video_id: row.youtube_video_id,
      thumbnail_url: row.thumbnail_url,
    } : null;

    const eraRow = era.data as { name: string; slug: string; is_active: boolean; release: { name: string } | { name: string }[] | null } | null;
    const releaseName = Array.isArray(eraRow?.release) ? eraRow?.release[0]?.name : eraRow?.release?.name;

    return {
      era: eraRow?.is_active ? {
        name: eraRow.name,
        slug: eraRow.slug,
        release: releaseName && releaseName !== eraRow.name ? releaseName : null,
        href: `/watch/${encodeURIComponent(collection.slug)}?era=${encodeURIComponent(eraRow.slug)}`,
      } : null,
      members: (members.data ?? []) as VideoContext["members"],
      previous: older ? card(older, collection.slug) : null,
      next: newer ? card(newer, collection.slug) : null,
      related: relatedIds.flatMap((id) => {
        const item = card(related.get(id)!, collectionSlug(id));
        return item ? [item] : [];
      }),
      news: (news.data ?? []).map((row) => ({ href: `/news/${encodeURIComponent(row.slug)}`, title_pt: row.title_pt, title_en: row.title_en, date: row.display_date })),
      events: (events.data ?? []).map((row) => ({ href: `/schedule/${encodeURIComponent(row.slug)}`, title_pt: row.title_pt, title_en: row.title_en, date: row.starts_on })),
    };
  } catch (error) {
    console.error("Video context failed:", error);
    return empty;
  }
}
