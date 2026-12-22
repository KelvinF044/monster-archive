"use client";

import { useLanguage } from "@/components/LanguageProvider";

import MotionRoot from "../ui/MotionRoot";
import DailyGame from "./DailyGame";

/** The page around the audition of the day. */
export default function DailyPage({ day }: { day?: string }) {
  const { locale } = useLanguage();
  return (
    <MotionRoot>
      <main data-testid="daily-page" className="min-h-dvh bg-[#0b0716] text-zinc-100"><DailyGame locale={locale} day={day} /></main>
    </MotionRoot>
  );
}
