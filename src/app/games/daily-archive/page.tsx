import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getLocale } from "@/lib/i18n/server";
import { getSessionClaims } from "@/lib/auth/session";

import "./game.css";

import { getArchiveCopy } from "./copy";
import { getArchiveClock, getPreviousDay } from "./clock";
import DailyArchiveGame from "./game";
import { getRankedSlugs, rankingConfigured } from "./ranking";
import {
  getEraOrder, getPreviousVideo, getRoundProgress, getScheduledRounds,
  getVideoOptions, progressCookie, readSavedSlugs,
} from "./round";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getArchiveCopy(await getLocale());

  return {
    title: copy.name,
    description: copy.intro,
    robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
  };
}

export default async function DailyArchivePage() {
  await connection();

  const { day, rolloverAt } = getArchiveClock();
  const previousDay = getPreviousDay(day);
  const rankingEnabled = rankingConfigured();
  const [schedule, cookieStore, claims, eraOrder] = await Promise.all([
    getScheduledRounds([day, previousDay]),
    cookies(),
    rankingEnabled ? getSessionClaims() : null,
    getEraOrder(),
  ]);
  const round = schedule.find(({ play_date }) => play_date === day);
  const previous = schedule.find(({ play_date }) => play_date === previousDay);
  const ranked = round && claims ? await getRankedSlugs(day).catch(() => null) : null;
  const slugs = ranked ?? readSavedSlugs(cookieStore.get(progressCookie)?.value, day);

  return (
    <DailyArchiveGame
      key={day}
      day={day}
      rolloverAt={rolloverAt}
      available={Boolean(round)}
      videos={getVideoOptions()}
      previousVideo={getPreviousVideo(previous)}
      initialProgress={getRoundProgress(round, slugs, eraOrder)}
      rankingEnabled={rankingEnabled}
      signedIn={Boolean(claims)}
    />
  );
}
