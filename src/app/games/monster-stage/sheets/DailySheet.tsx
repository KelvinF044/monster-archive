"use client";

import type { Locale } from "@/lib/i18n/config";

import { getDailyCopy } from "../content/daily-copy";
import DailyGame from "../daily/DailyGame";
import SheetFrame, { SheetHead } from "./SheetFrame";

/** The audition of the day inside the agency: the same game of /games/monster-stage/daily, with the same record. */
export default function DailySheet({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const c = getDailyCopy(locale);
  return (
    <SheetFrame id="daily" label={c.title} onClose={onClose}>
      <DailyGame locale={locale} inside header={(badge) => <SheetHead title={c.title} onClose={onClose} className="pb-1">{badge}</SheetHead>} />
    </SheetFrame>
  );
}
