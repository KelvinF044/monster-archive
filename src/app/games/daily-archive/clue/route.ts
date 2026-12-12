import { cookies } from "next/headers";
import { connection } from "next/server";
import sharp from "sharp";

import { getSessionClaims } from "@/lib/auth/session";

import { getArchiveClock } from "../clock";
import { getRankedSlugs, rankingConfigured } from "../ranking";
import {
  getAnswerVideo, getRoundProgress, getScheduledRounds, isPlayableDay, progressCookie, readSavedSlugs,
} from "../round";

// Width (in blocks) of the mosaic for each miss. More misses, more detail.
const levels = [0, 5, 8, 12, 18, 26, 38];
const width = 320;
const height = 180;

async function todayProgress(round: Parameters<typeof getRoundProgress>[0], day: string) {
  const claims = rankingConfigured() ? await getSessionClaims() : null;
  const ranked = claims ? await getRankedSlugs(day).catch(() => null) : null;
  const slugs = ranked ?? readSavedSlugs((await cookies()).get(progressCookie)?.value, day);
  const { guesses } = getRoundProgress(round, slugs);
  return {
    solved: Boolean(guesses[0]?.watchUrl),
    misses: guesses.filter(({ watchUrl }) => !watchUrl).length,
  };
}

/**
 * Picture clue: the day's thumbnail as a coarse mosaic that gets sharper with
 * each wrong guess. The image is built here so the video id never reaches the
 * browser before the round is solved.
 */
export async function GET(request: Request) {
  await connection();

  const { day: today } = getArchiveClock();
  const params = new URL(request.url).searchParams;
  const requested = params.get("d");
  const practiceDay = isPlayableDay(requested, today) ? requested : null;
  const day = practiceDay ?? today;
  const [round] = await getScheduledRounds([day]);
  const answer = getAnswerVideo(round);
  if (!round || !answer) return new Response(null, { status: 404 });

  // Past days are practice only (no stats, no leaderboards), so the requested level is trusted there.
  const practiceMisses = Math.max(0, Math.min(99, Number.parseInt(params.get("m") ?? "0", 10) || 0));
  const { solved, misses } = practiceDay
    ? { solved: false, misses: practiceMisses }
    : await todayProgress(round, day);
  if (!solved && misses === 0) return new Response(null, { status: 403 });

  const source = await fetch(`https://i.ytimg.com/vi/${answer.youtubeId}/mqdefault.jpg`, { cache: "force-cache" });
  if (!source.ok) return new Response(null, { status: 502 });

  const input = Buffer.from(await source.arrayBuffer());
  const blocks = solved ? 0 : levels[Math.min(misses, levels.length - 1)];
  const image = blocks
    ? await sharp(await sharp(input).resize(blocks, Math.round(blocks * 9 / 16), { fit: "cover" }).toBuffer())
      .resize(width, height, { kernel: "nearest" })
      .jpeg({ quality: 80 })
      .toBuffer()
    : await sharp(input).resize(width, height, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer();

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-store",
    },
  });
}
