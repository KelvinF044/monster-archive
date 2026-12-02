import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { getLocale } from "@/lib/i18n/server";

import "./game.css";

import { getArchiveCopy } from "./copy";
import DailyArchiveGame from "./game";
import { archivePreviewEnabled, getPreviousVideo, getVideoOptions } from "./round";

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

  return <DailyArchiveGame videos={getVideoOptions()} previousVideo={getPreviousVideo()} />;
}
