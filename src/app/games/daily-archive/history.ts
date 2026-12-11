import "server-only";

import { createClient } from "@/lib/supabase/server";

import { rankingConfigured } from "./ranking";
import { ensureCatalog, getVideoTitle } from "./round";
import type { ArchiveWin } from "./stats";

/**
 * Wins saved on the player's account (rounds started while signed in), so stats
 * follow them to any device. Null when the player is signed out or it fails.
 */
export async function getAccountWins(): Promise<ArchiveWin[] | null> {
  if (!rankingConfigured()) return null;
  try {
    const [db] = await Promise.all([createClient(), ensureCatalog()]);
    const { data, error } = await db.rpc("daily_archive_my_history");
    if (error) {
      if (error.code !== "42883") console.error("Daily Archive account history failed:", error.code);
      return null;
    }
    return ((data ?? []) as { play_date: string; attempts: number; solved: boolean; video_slug: string | null }[])
      .filter((row) => row.solved)
      .map((row) => ({ day: row.play_date, title: getVideoTitle(row.video_slug) ?? "—", attempts: row.attempts }));
  } catch {
    return null;
  }
}
