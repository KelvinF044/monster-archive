"use server";

import { cookies } from "next/headers";

import { getArchiveDay } from "./clock";
import {
  archivePath, archivePreviewEnabled, getRoundProgress, getScheduledRounds,
  isVideoOption, progressCookie, readSavedSlugs,
} from "./round";

export async function submitGuess(day: string, slug: string) {
  if (!archivePreviewEnabled || typeof slug !== "string" || !isVideoOption(slug)) return null;
  if (day !== getArchiveDay()) return { status: "expired" } as const;

  const [round] = await getScheduledRounds([day]);
  if (!round) return null;

  const cookieStore = await cookies();
  const savedSlugs = readSavedSlugs(cookieStore.get(progressCookie)?.value, day);
  const slugs = savedSlugs.includes(slug) ? savedSlugs : [...savedSlugs, slug];
  const progress = getRoundProgress(round, slugs);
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
