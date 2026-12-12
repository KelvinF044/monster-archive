"use server";

import { cookies } from "next/headers";

import { getArchiveDay } from "./clock";
import { getRankedSlugs, readRankingBoards, writeRankingPublication } from "./ranking";
import {
  archivePath, ensureCatalog, getEraOrder, getRoundProgress, getScheduledRounds,
  isPlayableDay, isVideoOption, progressCookie, readSavedSlugs,
} from "./round";

export async function submitGuess(day: string, slug: string) {
  await ensureCatalog();
  if (typeof slug !== "string" || !isVideoOption(slug)) return null;
  if (day !== getArchiveDay()) return { status: "expired" } as const;

  const [round] = await getScheduledRounds([day]);
  if (!round) return null;

  const cookieStore = await cookies();
  const savedSlugs = readSavedSlugs(cookieStore.get(progressCookie)?.value, day);
  const ranked = await getRankedSlugs(day, slug, savedSlugs.length === 0);
  if (ranked) return { status: "ok", progress: getRoundProgress(round, ranked, await getEraOrder()) } as const;

  const slugs = savedSlugs.includes(slug) ? savedSlugs : [...savedSlugs, slug];
  const progress = getRoundProgress(round, slugs, await getEraOrder());
  cookieStore.set(progressCookie, JSON.stringify({
    day,
    slugs: progress.guesses.map(({ video }) => video.slug).reverse(),
  }), {
    path: archivePath,
    maxAge: 26 * 60 * 60,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1",
  });

  return { status: "ok", progress } as const;
}

export async function loadArchiveRanking(day: string) {
  if (day !== getArchiveDay()) return null;
  return readRankingBoards(day);
}

export async function setArchiveRankingPublication(day: string, publish: boolean) {
  if (day !== getArchiveDay() || typeof publish !== "boolean") return null;
  if (!await writeRankingPublication(day, publish)) return null;
  return readRankingBoards(day);
}

/**
 * Replays a past day. Stateless: the browser keeps its own guesses for that day
 * and sends them all. Nothing here counts for stats or leaderboards.
 */
export async function evaluatePracticeGuesses(day: string, slugs: string[]) {
  if (!isPlayableDay(day, getArchiveDay()) || !Array.isArray(slugs)) return null;
  await ensureCatalog();
  const clean = [...new Set(slugs.filter((slug) => typeof slug === "string" && isVideoOption(slug)))].slice(0, 100);
  const [round] = await getScheduledRounds([day]);
  if (!round) return null;
  return getRoundProgress(round, clean, await getEraOrder());
}
