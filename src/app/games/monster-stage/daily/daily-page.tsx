"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getDailyCopy } from "../content/daily-copy";
import { useFitRootFont } from "../hooks/useFitRootFont";
import SoundButton from "../hud/SoundButton";
import { SfxProvider, useSfx } from "../sfx/useSfx";
import MotionRoot from "../ui/MotionRoot";
import DailyGame from "./DailyGame";
import { getDailyExtra } from "./extra-copy";

/** The page around the audition of the day: opened from a link, with no game in progress. */
export default function DailyPage({ day }: { day?: string }) {
  return <SfxProvider><MotionRoot><Page day={day} /></MotionRoot></SfxProvider>;
}

function Page({ day }: { day?: string }) {
  const { locale, setLocale } = useLanguage();
  const c = getDailyCopy(locale), x = getDailyExtra(locale), { play } = useSfx();
  useFitRootFont();
  const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("button:not([aria-disabled=true]), a")) play("click"); };
  return (
    <main data-testid="daily-page" onClickCapture={onClick} className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#12081f]">
      <DailyGame locale={locale} day={day} header={(badge) => (
        <header className="relative z-10 flex shrink-0 items-center gap-1.5 px-3 pb-1 pt-[max(0.5rem,env(safe-area-inset-top))] lg:gap-3 lg:px-7 lg:pt-4">
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-4">
            <h1 className="truncate pb-1 font-display text-[1.6rem] font-normal leading-tight text-white [text-shadow:0_2px_10px_#0b0520] max-[400px]:text-[1.45rem] max-[375px]:text-[1.2rem] lg:text-5xl">{c.title}</h1>
            {badge}
          </div>
          <Link href="/games/monster-stage" data-testid="daily-play" className="mr-2 hidden min-h-[max(3rem,44px)] items-center rounded-full bg-[#ff2e88] px-6 text-lg font-bold text-white hover:bg-[#ff4d9b] lg:flex">{c.play}</Link>
          <SoundButton locale={locale} testId="daily-sound" className="!h-[max(2.75rem,44px)] !w-[max(2.75rem,44px)] bg-black/55" />
          <div role="group" aria-label={x.language} className="flex rounded-full bg-black/55 p-0">
            {(["pt-BR", "en"] as const).map((l) => (
              <button key={l} type="button" data-testid={`daily-lang-${l === "en" ? "en" : "pt"}`} aria-pressed={locale === l} lang={l} onClick={() => setLocale(l)}
                className={`h-[max(2.75rem,44px)] w-[max(2.75rem,44px)] rounded-full text-sm font-bold ${locale === l ? "bg-white text-[#2a1246]" : "text-white hover:bg-white/15"}`}>{l === "en" ? "EN" : "PT"}</button>
            ))}
          </div>
        </header>
      )} />
    </main>
  );
}
