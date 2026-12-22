import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getTranslate } from "@/lib/i18n/server";
import { localizedImage, pageMetadata } from "@/lib/seo";
import { getSessionClaims } from "@/lib/auth/session";

import "./game.css";

import { getArchiveCopy } from "./copy";
import { getArchiveClock, getPreviousDay } from "./clock";
import DailyArchiveGame from "./game";
import { getAccountWins } from "./history";
import { getRankedSlugs, rankingConfigured } from "./ranking";
import {
  getEraOrder, getPastDays, getPreviousVideo, getRoundProgress, getScheduledRounds, isPlayableDay,
  getVideoOptions, progressCookie, readSavedSlugs,
} from "./round";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  const { locale } = t;
  const copy = getArchiveCopy(t);

  return pageMetadata({
    title: copy.name,
    description: copy.intro,
    path: "/games/daily-archive",
    image: localizedImage("/games/daily-archive/og", locale),
    robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
    locale,
  });
}

export default async function DailyArchivePage({ searchParams }: { searchParams: Promise<{ dia?: string | string[] }> }) {
  await connection();

  const { day: today, rolloverAt } = getArchiveClock();
  const { dia } = await searchParams;
  const practiceDay = isPlayableDay(dia, today) ? dia : null;
  const day = practiceDay ?? today;
  const previousDay = getPreviousDay(today);
  const rankingEnabled = rankingConfigured();
  const [schedule, cookieStore, claims, eraOrder, pastDays] = await Promise.all([
    getScheduledRounds(practiceDay ? [practiceDay] : [today, previousDay]),
    cookies(),
    rankingEnabled ? getSessionClaims() : null,
    getEraOrder(),
    getPastDays(today),
  ]);
  const round = schedule.find(({ play_date }) => play_date === day);
  const previous = practiceDay ? undefined : schedule.find(({ play_date }) => play_date === previousDay);
  const [ranked, accountWins] = await Promise.all([
    round && claims && !practiceDay ? getRankedSlugs(day).catch(() => null) : null,
    claims ? getAccountWins() : null,
  ]);
  const slugs = practiceDay ? [] : ranked ?? readSavedSlugs(cookieStore.get(progressCookie)?.value, day);

  return (
    <DailyArchiveGame
      key={day}
      day={day}
      today={today}
      practice={Boolean(practiceDay)}
      pastDays={pastDays}
      accountWins={accountWins}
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
