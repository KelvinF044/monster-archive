import "server-only";

import { getLibraryFavorites } from "@/lib/favorites/data";
import { getLibraryLists } from "@/lib/lists/data";
import { createClient } from "@/lib/supabase/server";
import { getMemberHighlights, type MemberHighlights } from "@/lib/watch/member-archive";
import { getContinueWatching, type ContinueVideo } from "@/lib/watch/recent";

export type AccountOverview = {
  continueWatching: ContinueVideo[];
  favorites: { id: string; title: string; href: string; youtube_video_id: string; thumbnail_url: string | null }[];
  lists: { id: string; title: string; is_public: boolean }[];
  bias: { name: string; slug: string; highlights: MemberHighlights } | null;
};

/** Everything the personal overview shows. Each part degrades to empty on its own. */
export async function getAccountOverview(userId: string, biasMemberId: string | null): Promise<AccountOverview> {
  const db = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [continueWatching, favorites, lists, member] = await Promise.all([
    getContinueWatching(db, userId, 8).catch(() => []),
    getLibraryFavorites(userId, 1).catch(() => null),
    getLibraryLists(userId, 1, 6).catch(() => null),
    biasMemberId
      ? db.from("members").select("id,name,slug").eq("id", biasMemberId).eq("is_active", true).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const biasRow = member.data as { id: string; name: string; slug: string } | null;
  const highlights = biasRow ? await getMemberHighlights(db, biasRow.id, today).catch(() => null) : null;

  return {
    continueWatching,
    favorites: (favorites?.cards ?? []).slice(0, 8).map((card) => ({
      id: card.video_id,
      title: card.title,
      href: `/watch/${encodeURIComponent(card.collection_slug)}/${encodeURIComponent(card.video_slug)}`,
      youtube_video_id: card.youtube_video_id,
      thumbnail_url: card.thumbnail_url,
    })),
    lists: (lists?.cards ?? []).slice(0, 6).map((list) => ({ id: list.id, title: list.title, is_public: list.is_public })),
    bias: biasRow && highlights ? { name: biasRow.name, slug: biasRow.slug, highlights } : null,
  };
}
