import type { SupabaseClient } from "@supabase/supabase-js";

import type { VotePlatform } from "@/lib/votes/platforms";

export type VoteCampaign = {
  id: string;
  award: string;
  category: string | null;
  categoryPt: string | null;
  stage: string | null;
  stagePt: string | null;
  platforms: VotePlatform[];
  voteUrl: string | null;
  sourceUrl: string;
  opensAt: string;
  closesAt: string;
  dailyReset: boolean;
  notesPt: string | null;
  notesEn: string | null;
  published: boolean;
};

export const VOTE_COLUMNS =
  "id, award, category, category_pt, stage, stage_pt, platforms, vote_url, source_url, opens_at, closes_at, daily_reset, notes_pt, notes_en, is_published";

type Row = {
  id: string; award: string; category: string | null; category_pt: string | null; stage: string | null; stage_pt: string | null;
  platforms: VotePlatform[] | null; vote_url: string | null; source_url: string; opens_at: string; closes_at: string;
  daily_reset: boolean; notes_pt: string | null; notes_en: string | null; is_published: boolean;
};

export function toVoteCampaign(row: Row): VoteCampaign {
  return {
    id: row.id, award: row.award, category: row.category, categoryPt: row.category_pt, stage: row.stage, stagePt: row.stage_pt,
    platforms: row.platforms ?? [], voteUrl: row.vote_url, sourceUrl: row.source_url, opensAt: row.opens_at, closesAt: row.closes_at,
    dailyReset: row.daily_reset, notesPt: row.notes_pt, notesEn: row.notes_en, published: row.is_published,
  };
}

/** Published votes that are open now or open within `aheadDays`, closing soonest first. */
export async function loadCurrentVotes(db: SupabaseClient, now: Date, aheadDays = 30): Promise<VoteCampaign[]> {
  const ahead = new Date(now.getTime() + aheadDays * 86_400_000).toISOString();
  const { data, error } = await db.from("vote_campaigns").select(VOTE_COLUMNS).eq("is_published", true)
    .gt("closes_at", now.toISOString()).lte("opens_at", ahead).order("closes_at").limit(20);
  if (error) throw error;
  return ((data ?? []) as Row[]).map(toVoteCampaign);
}

/** Published votes that already closed, newest first (history on the votes page). */
export async function loadPastVotes(db: SupabaseClient, now: Date, limit = 12): Promise<VoteCampaign[]> {
  const { data, error } = await db.from("vote_campaigns").select(VOTE_COLUMNS).eq("is_published", true)
    .lte("closes_at", now.toISOString()).order("closes_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return ((data ?? []) as Row[]).map(toVoteCampaign);
}
