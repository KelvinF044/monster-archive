import "server-only";

import { createHash } from "node:crypto";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getArchiveDay } from "./clock";
import { ensureCatalog, type ArchiveVideo } from "./round";

export type RoundDraft = { play_date: string; video_slug: string; hints_pt_br: string[]; hints_en: string[] };

const dayMs = 86_400_000;

export function addDays(day: string, amount: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + amount * dayMs).toISOString().slice(0, 10);
}

export function readerKeyHash() {
  const key = process.env.DAILY_ARCHIVE_READ_KEY;
  return key ? createHash("sha256").update(key, "utf8").digest("hex") : null;
}

/**
 * Three clues built only from the archive's own data (publication date, release
 * and Era), from vaguest to most revealing. Admins can rewrite them.
 */
export function buildHints(video: ArchiveVideo) {
  const date = video.published ? new Date(`${video.published}T00:00:00Z`) : null;
  const month = (locale: string) => date
    ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(date)
    : String(video.year);
  const first = video.era.trim().charAt(0).toUpperCase();
  const release = video.release && video.release.toUpperCase() !== video.era.toUpperCase() ? video.release : null;

  return {
    hints_pt_br: [
      date ? `Foi publicado em ${month("pt-BR")}.` : `É de ${video.year}.`,
      release ? `Faz parte do lançamento ${release}.` : `O nome da Era começa com "${first}".`,
      `É da Era ${video.era}.`,
    ],
    hints_en: [
      date ? `It came out in ${month("en-US")}.` : `It's from ${video.year}.`,
      release ? `It belongs to the ${release} release.` : `The Era's name starts with "${first}".`,
      `It's from the ${video.era} era.`,
    ],
  };
}

/** A video not used in the recent rounds, picked at random. */
export function pickVideo(catalog: ArchiveVideo[], recent: Set<string>) {
  const fresh = catalog.filter((video) => !recent.has(video.slug));
  const pool = fresh.length ? fresh : catalog;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}

export async function suggestRound(day: string, recent: Set<string>): Promise<RoundDraft | null> {
  const video = pickVideo(await ensureCatalog(), recent);
  return video ? { play_date: day, video_slug: video.slug, ...buildHints(video) } : null;
}

/**
 * Fills every empty day from today to `days` ahead. The client must be allowed
 * to read and insert rounds (an admin session or the service role).
 */
export async function fillEmptyDays(db: SupabaseClient, days = 30) {
  const hash = readerKeyHash();
  if (!hash) return { created: 0, error: "missing-key" as const };

  const today = getArchiveDay();
  const end = addDays(today, days - 1);
  const { data, error } = await db
    .from("daily_archive_rounds")
    .select("play_date, video_slug")
    .gte("play_date", addDays(today, -60))
    .lte("play_date", end);
  if (error) return { created: 0, error: "read" as const };

  const taken = new Set((data ?? []).map((row) => row.play_date as string));
  const recent = new Set((data ?? []).map((row) => row.video_slug as string));
  const catalog = await ensureCatalog();
  const rows: (RoundDraft & { reader_key_hash: string })[] = [];

  for (let offset = 0; offset < days; offset++) {
    const day = addDays(today, offset);
    if (taken.has(day)) continue;
    const video = pickVideo(catalog, recent);
    if (!video) break;
    recent.add(video.slug);
    rows.push({ play_date: day, video_slug: video.slug, ...buildHints(video), reader_key_hash: hash });
  }

  if (!rows.length) return { created: 0, error: null };
  const { error: insertError } = await db.from("daily_archive_rounds").insert(rows);
  return insertError ? { created: 0, error: "write" as const } : { created: rows.length, error: null };
}
