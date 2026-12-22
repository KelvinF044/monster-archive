import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { mvTitle } from "@/lib/charts/youtube";
import { ESSENTIALS } from "@/lib/start/content";

export type EssentialVideo = {
  youtubeId: string;
  title: string;
  kindPt: string;
  kindEn: string;
  whyPt: string;
  whyEn: string;
  href: string;
  thumbnailUrl: string | null;
};

type Row = {
  slug: string; title: string; youtube_video_id: string; thumbnail_url: string | null;
  watch_video_collections: { watch_collections: { slug: string } }[];
};

const COLUMNS = "slug, title, youtube_video_id, thumbnail_url, watch_video_collections!inner(watch_collections!inner(slug, is_active))";
const hrefOf = (row: Row, collection = row.watch_video_collections[0].watch_collections.slug) => `/watch/${encodeURIComponent(collection)}/${encodeURIComponent(row.slug)}`;

/** The hand-picked videos that are published in the archive, plus the newest M/V when it is not one of them. */
export async function loadEssentials(db: SupabaseClient): Promise<EssentialVideo[]> {
  const [picked, newest] = await Promise.all([
    db.from("watch_videos").select(COLUMNS).eq("status", "published").eq("watch_video_collections.watch_collections.is_active", true)
      .in("youtube_video_id", ESSENTIALS.map((item) => item.youtubeId)),
    db.from("watch_videos").select(COLUMNS).eq("status", "published").eq("watch_video_collections.watch_collections.is_active", true)
      .eq("watch_video_collections.watch_collections.slug", "music-videos").not("published_at", "is", null)
      .order("published_at", { ascending: false }).limit(1),
  ]);
  if (picked.error) throw picked.error;
  const byId = new Map(((picked.data ?? []) as unknown as Row[]).map((row) => [row.youtube_video_id, row]));
  const videos: EssentialVideo[] = ESSENTIALS.flatMap((item) => {
    const row = byId.get(item.youtubeId);
    return row ? [{
      youtubeId: item.youtubeId, title: item.name, kindPt: item.kind.pt, kindEn: item.kind.en, whyPt: item.why.pt, whyEn: item.why.en,
      href: hrefOf(row), thumbnailUrl: row.thumbnail_url,
    }] : [];
  });
  const latest = ((newest.data ?? []) as unknown as Row[])[0];
  if (latest && !byId.has(latest.youtube_video_id)) {
    videos.push({
      youtubeId: latest.youtube_video_id, title: mvTitle(latest.title), kindPt: "MV mais novo", kindEn: "Newest M/V",
      whyPt: "O lançamento mais recente do grupo no arquivo. Este muda sozinho a cada comeback.", whyEn: "The group's latest release in the archive. This one changes by itself with every comeback.",
      href: hrefOf(latest), thumbnailUrl: latest.thumbnail_url,
    });
  }
  return videos;
}
