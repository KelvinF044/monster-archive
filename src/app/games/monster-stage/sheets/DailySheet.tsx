"use client";

import type { Locale } from "@/lib/i18n/config";

import { getDailyCopy } from "../content/daily-copy";
import DailyGame from "../daily/DailyGame";
import SheetFrame, { SheetHead } from "./SheetFrame";

/** The audition of the day inside the agency: the same game of /games/monster-stage/daily. */
export default function DailySheet({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const c = getDailyCopy(locale);
  return (
    <SheetFrame id="daily" label={c.title} onClose={onClose}>
      <SheetHead title={c.title} onClose={onClose} />
      <div className="relative min-h-0 flex-1 overflow-y-auto"><DailyGame locale={locale} inside /></div>
    </SheetFrame>
  );
}
