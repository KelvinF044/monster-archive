"use client";

import type { Locale } from "@/lib/i18n/config";

import { getDailyCopy } from "../content/daily-copy";

/** The audition of the day. `inside` = in a window of the agency (no header, no link to the game). `day` is only for tests. */
export default function DailyGame({ locale }: { locale: Locale; inside?: boolean; day?: string }) {
  return <p className="p-4">{getDailyCopy(locale).pitch}</p>;
}
