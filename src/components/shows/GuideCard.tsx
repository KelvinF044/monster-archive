"use client";

import Link from "@/components/SiteLink";

import { useLanguage } from "@/components/LanguageProvider";
import type { GuideCardData } from "@/lib/shows/data";
import { nextDate } from "@/lib/shows/model";
import Icon from "@/components/Icon";

/** Link to a show guide, for the Home, the agenda and the event pages. */
export default function GuideCard({ guide, now, className = "" }: { guide: GuideCardData; now: string; className?: string }) {
  const { t } = useLanguage();
  const next = nextDate(guide, new Date(now));
  const setlist = guide.dates.some((date) => date.setlist.length > 0);
  const text = next
    ? t("Horários, como chegar, o que pode entrar e o que levar.", "Times, how to get there, what is allowed in and what to bring.")
    : setlist ? t("Veja as músicas de cada noite.", "See the songs of each night.")
      : t("O guia continua aqui, com tudo sobre o show.", "The guide is still here, with everything about the show.");

  return (
    <Link
      href={`/shows/${guide.slug}`}
      className={`group flex items-center gap-4 rounded-3xl border border-fuchsia-300/25 bg-gradient-to-r from-fuchsia-950/60 via-[#140d22] to-[#0a0810] p-4 transition hover:border-fuchsia-300/50 focus-visible:outline-2 focus-visible:outline-purple-400 sm:p-5 ${className}`}
    >
      <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fuchsia-500/20 text-fuchsia-200"><Icon name="mic" className="size-6" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-200">
          {t("Guia do show", "Show guide")}
          {next ? <span className="chip chip-hot font-display text-[13px] tracking-wide">{next.days === 0 ? "D-DAY" : `D-${next.days}`}</span> : null}
        </span>
        <span className="mt-1 block font-display text-2xl uppercase leading-none tracking-wide text-white">{t.pick({ pt: guide.titlePt, en: guide.titleEn })}</span>
        <span className="mt-1.5 block text-sm leading-snug text-zinc-300">{text}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 text-xl text-fuchsia-200 transition group-hover:translate-x-1">→</span>
    </Link>
  );
}
