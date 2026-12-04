import "server-only";

import { getSessionClaims } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type RankingRow = {
  handle: string;
  attempts: number;
  position: number;
  wins?: number;
};

export type RankingBoards = {
  daily: RankingRow[];
  weekly: RankingRow[];
  myDaily: number | null;
  myWeekly: number | null;
  weekStart: string;
  weekEnd: string;
  signedIn: boolean;
  canPublish: boolean;
  eligible: boolean;
  published: boolean;
};

export function rankingConfigured() {
  const url = process.env.DAILY_ARCHIVE_SUPABASE_URL;
  return Boolean(url && url === process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.DAILY_ARCHIVE_READ_KEY);
}

function createRankingClient() {
  const key = process.env.DAILY_ARCHIVE_READ_KEY;
  return key && rankingConfigured() ? createClient({ "x-daily-archive-key": key }) : null;
}

export async function getRankedSlugs(day: string, slug: string | null = null, start = false): Promise<string[] | null> {
  if (!rankingConfigured() || !await getSessionClaims()) return null;
  const db = await createRankingClient();
  if (!db) return null;

  const { data, error } = await db.rpc("daily_archive_rank_progress", {
    p_day: day, p_slug: slug, p_start: start, p_auto_publish: true,
  });
  if (error) {
    console.error("Daily Archive ranked progress failed:", error.code);
    throw new Error("Ranked progress unavailable");
  }
  return data;
}

export async function readRankingBoards(day: string): Promise<RankingBoards | null> {
  const db = await createRankingClient();
  if (!db) return null;
  const { error, data } = await db.rpc("daily_archive_rank_boards", { p_day: day });
  if (error) console.error("Daily Archive leaderboards failed:", error.code);
  return error ? null : data;
}

export async function writeRankingPublication(day: string, publish: boolean) {
  if (!await getSessionClaims()) return false;
  const db = await createRankingClient();
  if (!db) return false;
  const { data, error } = await db.rpc("daily_archive_rank_publish", { p_day: day, p_publish: publish });
  if (error) console.error("Daily Archive ranking publication failed:", error.code);
  return !error && data === true;
}
