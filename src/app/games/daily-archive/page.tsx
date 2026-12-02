import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { getLocale } from "@/lib/i18n/server";

import "./game.css";

import { getArchiveCopy } from "./copy";
import { getArchiveClock, getPreviousDay } from "./clock";
import DailyArchiveGame from "./game";
import {
  archivePreviewEnabled, getPreviousVideo, getRoundProgress, getScheduledRounds,
  getVideoOptions, progressCookie, readSavedSlugs,
} from "./round";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getArchiveCopy(await getLocale());

  return {
    title: copy.name,
    description: copy.intro,
    robots: { index: false, follow: false },
  };
}

export default async function DailyArchivePage() {
  await connection();
  if (!archivePreviewEnabled) notFound();

  const { day, rolloverAt } = getArchiveClock();
  const previousDay = getPreviousDay(day);
  const [schedule, cookieStore] = await Promise.all([getScheduledRounds([day, previousDay]), cookies()]);
  const round = schedule.find(({ play_date }) => play_date === day);
  const previous = schedule.find(({ play_date }) => play_date === previousDay);
  const slugs = readSavedSlugs(cookieStore.get(progressCookie)?.value, day);

  return (
    <DailyArchiveGame
      key={day}
      day={day}
      rolloverAt={rolloverAt}
      available={Boolean(round)}
      videos={getVideoOptions()}
      previousVideo={getPreviousVideo(previous)}
      initialProgress={getRoundProgress(round, slugs)}
    />
  );
}
