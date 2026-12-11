import "server-only";

import type { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;

export type RecentVideo = {
  id: string;
  title: string;
  href: string;
  youtube_video_id: string;
  thumbnail_url: string | null;
  published_at: string | null;
  added_at: string;
};

export type ContinueVideo = {
  id: string;
  title: string;
  href: string;
  youtube_video_id: string;
  thumbnail_url: string | null;
  position_seconds: number;
};

type Row = { id: string; slug: string; title: string; youtube_video_id: string; thumbnail_url: string | null; published_at: string | null; created_at: string };

/** Picks, for each video, the first active collection (by display order) it belongs to. */
async function collectionSlugs(db: Db, videoIds: string[]) {
  if (!videoIds.length) return new Map<string, string>();
  const links = await db.from("watch_video_collections").select("video_id, collection_id").in("video_id", videoIds);
  const ids = [...new Set((links.data ?? []).map((row) => row.collection_id as string))];
  const collections = ids.length
    ? await db.from("watch_collections").select("id, slug").eq("is_active", true).in("id", ids).order("display_order")
    : { data: [] };
  const result = new Map<string, string>();
  for (const collection of collections.data ?? []) {
    for (const link of links.data ?? []) {
      if (link.collection_id === collection.id && !result.has(link.video_id)) result.set(link.video_id, collection.slug);
    }
  }
  return result;
}

/**
 * Published videos most recently added to the archive (row creation date,
 * which is when the video was imported or registered).
 */
export async function getRecentVideos(db: Db, { limit, sinceDays }: { limit: number; sinceDays?: number }): Promise<RecentVideo[] | null> {
  let query = db.from("watch_videos")
    .select("id, slug, title, youtube_video_id, thumbnail_url, published_at, created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (sinceDays) query = query.gte("created_at", new Date(Date.now() - sinceDays * 86_400_000).toISOString());
  const { data, error } = await query;
  if (error) {
    console.error("Recent videos failed:", error.message);
    return null;
  }
  const rows = (data ?? []) as Row[];
  const slugs = await collectionSlugs(db, rows.map((row) => row.id));
  return rows.flatMap((row) => {
    const collection = slugs.get(row.id);
    return collection ? [{
      id: row.id,
      title: row.title,
      href: `/watch/${encodeURIComponent(collection)}/${encodeURIComponent(row.slug)}`,
      youtube_video_id: row.youtube_video_id,
      thumbnail_url: row.thumbnail_url,
      published_at: row.published_at,
      added_at: row.created_at,
    }] : [];
  });
}

/** Videos the signed-in fan started and did not finish, most recent first. */
export async function getContinueWatching(db: Db, userId: string, limit = 4): Promise<ContinueVideo[]> {
  const { data, error } = await db.from("community_history_cards")
    .select("video_id, video_slug, title, youtube_video_id, thumbnail_url, collection_slug, position_seconds, completed")
    .eq("user_id", userId)
    .eq("completed", false)
    .gt("position_seconds", 0)
    .order("last_watched_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("Continue watching failed:", error.message);
    return [];
  }
  return (data ?? []).map((row) => ({
    id: row.video_id,
    title: row.title,
    href: `/watch/${encodeURIComponent(row.collection_slug)}/${encodeURIComponent(row.video_slug)}?resume=1`,
    youtube_video_id: row.youtube_video_id,
    thumbnail_url: row.thumbnail_url,
    position_seconds: row.position_seconds,
  }));
}
