"use server";

import { revalidatePath } from "next/cache";

import { getArchiveDay } from "@/app/games/daily-archive/clock";
import { ensureCatalog, isVideoOption } from "@/app/games/daily-archive/round";
import { addDays, buildHints, fillEmptyDays, readerKeyHash, suggestRound, type RoundDraft } from "@/app/games/daily-archive/schedule";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type ScheduleResult = { ok: boolean; message: string; created?: number };

const adminPath = "/admin/games/daily-archive";
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

async function adminDb() {
  return (await getAccount())?.role === "admin" ? createClient() : null;
}

function cleanHints(value: unknown) {
  if (!Array.isArray(value) || value.length !== 3) return null;
  const hints = value.map((hint) => (typeof hint === "string" ? hint.trim().slice(0, 240) : ""));
  return hints.every(Boolean) ? hints : null;
}

/** A new suggestion for one day (not saved). Avoids videos used in the last 60 days. */
export async function suggestDailyRound(day: string): Promise<RoundDraft | null> {
  const db = await adminDb();
  if (!db || !datePattern.test(day)) return null;
  const { data } = await db.from("daily_archive_rounds").select("video_slug")
    .gte("play_date", addDays(day, -60)).lte("play_date", addDays(day, 60));
  return suggestRound(day, new Set((data ?? []).map((row) => row.video_slug as string)));
}

export async function saveDailyRound(draft: RoundDraft, exists: boolean): Promise<ScheduleResult> {
  const db = await adminDb();
  if (!db) return { ok: false, message: "No permission." };
  await ensureCatalog();
  const today = getArchiveDay();
  const hintsPt = cleanHints(draft.hints_pt_br);
  const hintsEn = cleanHints(draft.hints_en);
  if (!datePattern.test(draft.play_date) || !isVideoOption(draft.video_slug) || !hintsPt || !hintsEn) {
    return { ok: false, message: "Choose a video and fill in the 3 clues in both languages." };
  }
  if (draft.play_date < today || (exists && draft.play_date === today)) {
    return { ok: false, message: "Today and past days can no longer be changed." };
  }

  const fields = { video_slug: draft.video_slug, hints_pt_br: hintsPt, hints_en: hintsEn };
  if (exists) {
    const { error } = await db.from("daily_archive_rounds").update(fields).eq("play_date", draft.play_date);
    if (error) return { ok: false, message: "Could not save. Try again." };
  } else {
    const hash = readerKeyHash();
    if (!hash) return { ok: false, message: "The game key is not configured in this environment." };
    const { error } = await db.from("daily_archive_rounds").insert({ play_date: draft.play_date, ...fields, reader_key_hash: hash });
    if (error) return { ok: false, message: "Could not save. Try again." };
  }
  revalidatePath(adminPath);
  return { ok: true, message: "Saved." };
}

export async function removeDailyRound(day: string): Promise<ScheduleResult> {
  const db = await adminDb();
  if (!db || !datePattern.test(day)) return { ok: false, message: "No permission." };
  if (day <= getArchiveDay()) return { ok: false, message: "Today and past days can no longer be changed." };
  const { error } = await db.from("daily_archive_rounds").delete().eq("play_date", day);
  if (error) return { ok: false, message: "Could not remove. Try again." };
  revalidatePath(adminPath);
  return { ok: true, message: "Removed." };
}

export async function fillDailyRounds(): Promise<ScheduleResult> {
  const db = await adminDb();
  if (!db) return { ok: false, message: "No permission." };
  const result = await fillEmptyDays(db, 30);
  if (result.error === "missing-key") return { ok: false, message: "The game key is not configured in this environment." };
  if (result.error) return { ok: false, message: "Could not fill the empty days. Try again." };
  revalidatePath(adminPath);
  return { ok: true, message: result.created ? "Empty days filled." : "No empty days in the next 30 days.", created: result.created };
}

/** Fresh clues for a chosen video (not saved). */
export async function hintsForVideo(slug: string) {
  if (!await adminDb()) return null;
  const catalog = await ensureCatalog();
  const video = catalog.find((item) => item.slug === slug);
  return video ? buildHints(video) : null;
}
