import "server-only";

import { birthdayDay, scheduleCelebrations, type Celebration } from "@/lib/editorial/birthdays";
import { getLibraryFavorites } from "@/lib/favorites/data";
import { getLibraryLists } from "@/lib/lists/data";
import { createClient } from "@/lib/supabase/server";
import { getMemberHighlights, type MemberHighlights } from "@/lib/watch/member-archive";
import { getContinueWatching, type ContinueVideo } from "@/lib/watch/recent";
import { getArchiveDay } from "@/app/games/daily-archive/clock";
import { getWinStats } from "@/app/games/daily-archive/stats";

export type AccountOverview = {
  continueWatching: ContinueVideo[];
  favorites: { id: string; title: string; href: string; youtube_video_id: string; thumbnail_url: string | null }[];
  lists: { id: string; title: string; is_public: boolean }[];
  bias: {
    name: string; slug: string; highlights: MemberHighlights;
    celebrations: Celebration[];
    members: { id: string; slug: string; name: string; image_url: string | null }[];
  } | null;
  summary: FanSummary | null;
  game: GameSummary | null;
};

/** Daily Archive results saved on the account (rounds played while signed in). */
export type GameSummary = { wins: number; streak: number; longest: number };

async function getGameSummary(db: Awaited<ReturnType<typeof createClient>>): Promise<GameSummary | null> {
  const { data, error } = await db.rpc("daily_archive_my_history");
  if (error || !data) return null;
  const wins = (data as { play_date: string; attempts: number; solved: boolean }[])
    .filter((row) => row.solved)
    .map((row) => ({ day: row.play_date, title: "", attempts: row.attempts }));
  if (!wins.length) return null;
  const stats = getWinStats(wins, getArchiveDay());
  return { wins: stats.total, streak: stats.current, longest: stats.longest };
}

export type FanSummary = {
  watched: number;
  completed: number;
  minutes: number;
  topMember: { name: string; slug: string; count: number } | null;
  topEra: { name: string; slug: string; count: number } | null;
};

function topOf(ids: string[]) {
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;
}

/** Built only from the fan's own watch history (time is the furthest point reached in each video). */
async function getFanSummary(db: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<FanSummary | null> {
  const history = await db.from("community_watch_history").select("video_id,position_seconds,completed").eq("user_id", userId).limit(2000);
  if (history.error || !history.data?.length) return null;
  const ids = history.data.map((row) => row.video_id as string);
  const [members, videos] = await Promise.all([
    db.from("watch_video_members").select("member_id").in("video_id", ids),
    db.from("watch_videos").select("era_id").in("id", ids).not("era_id", "is", null),
  ]);
  const member = topOf((members.data ?? []).map((row) => row.member_id as string));
  const era = topOf((videos.data ?? []).map((row) => row.era_id as string));
  const [memberRow, eraRow] = await Promise.all([
    member ? db.from("members").select("name,slug").eq("id", member[0]).maybeSingle() : Promise.resolve({ data: null }),
    era ? db.from("watch_eras").select("name,slug").eq("id", era[0]).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const seconds = history.data.reduce((total, row) => total + Math.max(0, Number(row.position_seconds) || 0), 0);
  return {
    watched: history.data.length,
    completed: history.data.filter((row) => row.completed).length,
    minutes: Math.round(seconds / 60),
    topMember: member && memberRow.data ? { ...(memberRow.data as { name: string; slug: string }), count: member[1] } : null,
    topEra: era && eraRow.data ? { ...(eraRow.data as { name: string; slug: string }), count: era[1] } : null,
  };
}

/** Everything the personal overview shows. Each part degrades to empty on its own. */
export async function getAccountOverview(userId: string, biasMemberId: string | null): Promise<AccountOverview> {
  const db = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [continueWatching, favorites, lists, member, summary, game] = await Promise.all([
    getContinueWatching(db, userId, 8).catch(() => []),
    getLibraryFavorites(userId, 1).catch(() => null),
    getLibraryLists(userId, 1, 6).catch(() => null),
    biasMemberId
      ? db.from("members").select("id,name,slug").eq("id", biasMemberId).eq("is_active", true).maybeSingle()
      : Promise.resolve({ data: null }),
    getFanSummary(db, userId).catch(() => null),
    getGameSummary(db).catch(() => null),
  ]);
  const biasRow = member.data as { id: string; name: string; slug: string } | null;
  const [highlights, catalog] = biasRow
    ? await Promise.all([
      getMemberHighlights(db, biasRow.id, today).catch(() => null),
      db.from("members").select("id,slug,name,image_url").eq("is_active", true).order("display_order"),
    ])
    : [null, null];
  // Same birthdays and group anniversary the schedule shows, limited to the bias and the whole group.
  const celebrations = biasRow
    ? scheduleCelebrations({ q: "", category: "", era: "", member: "", status: "", view: "upcoming", month: today.slice(0, 7), page: 1 }, birthdayDay(new Date()))
      .filter((item) => item.kind === "debut" || item.slug === biasRow.slug)
    : [];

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
    bias: biasRow && highlights ? {
      name: biasRow.name, slug: biasRow.slug, highlights, celebrations,
      members: (catalog?.data ?? []) as { id: string; slug: string; name: string; image_url: string | null }[],
    } : null,
    summary,
    game,
  };
}
