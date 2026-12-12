import type { SupabaseClient } from "@supabase/supabase-js";

import type { TrophyKind } from "@/lib/trophies/designs";

export type Trophy = {
  id: string;
  kind: TrophyKind;
  design: string;
  ceremony: string;
  plaque: string | null;
  category: string | null;
  categoryPt: string | null;
  work: string | null;
  year: number;
  date: string | null;
  sourceUrl: string;
  notesPt: string | null;
  notesEn: string | null;
  published: boolean;
};

export const TROPHY_COLUMNS = "id, kind, design, ceremony, plaque, category, category_pt, work, year, award_date, source_url, notes_pt, notes_en, is_published";

type Row = {
  id: string; kind: TrophyKind; design: string; ceremony: string; plaque: string | null; category: string | null;
  category_pt: string | null; work: string | null; year: number; award_date: string | null; source_url: string;
  notes_pt: string | null; notes_en: string | null; is_published: boolean;
};

export function toTrophy(row: Row): Trophy {
  return {
    id: row.id, kind: row.kind, design: row.design, ceremony: row.ceremony, plaque: row.plaque,
    category: row.category, categoryPt: row.category_pt, work: row.work, year: row.year, date: row.award_date,
    sourceUrl: row.source_url, notesPt: row.notes_pt, notesEn: row.notes_en, published: row.is_published,
  };
}

/** Published trophies, oldest first (the shelf fills up over time). */
export async function loadTrophies(db: SupabaseClient): Promise<Trophy[]> {
  const { data, error } = await db.from("trophies").select(TROPHY_COLUMNS).eq("is_published", true)
    .order("year").order("award_date", { nullsFirst: false }).order("created_at");
  if (error) throw error;
  return ((data ?? []) as Row[]).map(toTrophy);
}
