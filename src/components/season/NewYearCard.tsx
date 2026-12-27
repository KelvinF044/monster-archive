"use client";

import Link from "@/components/SiteLink";

import LiveCountdown from "@/components/editorial/LiveCountdown";
import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { newYearMidnight, useNewYearPhase } from "@/lib/design/new-year";
import CardFrame from "./CardFrame";
import { useSeason, type ActiveSeason } from "./SeasonProvider";

/** Home card of the New Year theme: counts down to midnight where the visitor is, then turns into the greeting. */
export default function NewYearCard() {
  const season = useSeason();
  return season ? <Greeting season={season} /> : null;
}

const BUTTON = "inline-flex min-h-10 items-center gap-2 rounded-full bg-amber-200 px-4 text-sm font-black text-black transition hover:bg-amber-100";

function Greeting({ season }: { season: ActiveSeason }) {
  const { t } = useLanguage();
  const { year, forced } = season;
  const arrived = useNewYearPhase(season) !== "before";
  return (
    <CardFrame
      title={arrived ? t("Feliz {year}, MONSTIEZ!", "Happy {year}, MONSTIEZ!", { year }) : t("{year} está chegando, MONSTIEZ!", "{year} is almost here, MONSTIEZ!", { year })}
      tone="border-amber-200/25 from-[#2b1a08] via-[#1a0f24] to-[#07060b]"
      decoration={<>
        <span aria-hidden="true" className="pointer-events-none absolute -left-12 -top-16 h-52 w-52 rounded-full bg-amber-400/15 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-20 h-48 w-48 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-7 right-3 select-none font-display text-[7rem] leading-none text-amber-100/[0.06] sm:-bottom-9 sm:text-[10rem]">{year}</span>
      </>}
      art={<PartyMonster className="h-20 w-24 shrink-0 sm:h-24 sm:w-28" />}
      action={arrived ? (
        <Link href="/schedule" className={BUTTON}><Icon name="calendar" />{t("Ver agenda", "View schedule")}</Link>
      ) : (
        <Link href="/watch/music-videos" className={BUTTON}><Icon name="play" />{t("Maratona de MVs", "MV marathon")}</Link>
      )}
    >
      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-300">
        {arrived
          ? t("Obrigado por começar mais um ano com a gente. Veja o que já está marcado para o BABYMONSTER.", "Thanks for starting another year with us. See what is already on BABYMONSTER's schedule.")
          : t("Obrigado por fazer parte do arquivo em {year}. Que tal fechar o ano com uma maratona de MVs?", "Thanks for being part of the archive in {year}. How about ending the year with an MV marathon?", { year: year - 1 })}
      </p>
      {!arrived && (
        <p className="mt-2 flex min-h-8 flex-wrap items-baseline gap-x-2.5 text-xs font-bold text-amber-100/80">
          {t("Meia-noite no seu horário em", "Midnight in your time zone in")}
          <LiveCountdown target={new Date(newYearMidnight(year, forced)).toISOString()} className="text-xl text-amber-200" />
        </p>
      )}
    </CardFrame>
  );
}

/** The archive monster with a party hat, blowing a party horn. Our own drawing. */
function PartyMonster({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 102" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="ny-monster" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset=".5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#ff2e88" />
        </linearGradient>
        <linearGradient id="ny-hat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <g transform="translate(2 18) scale(4.4)">
        <path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z" fill="url(#ny-monster)" />
        <path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z" fill="url(#ny-monster)" />
        <circle cx="10" cy="12.5" r="6.4" fill="url(#ny-monster)" />
        <g transform="rotate(-6 10 7)">
          <path d="M10-2.6 6.7 6.9c2 .9 4.6.9 6.6 0Z" fill="url(#ny-hat)" />
          <path d="M8.9.6l2.9 1.2.5 1.5-4.2-1Zm-1 3 5 1.9.4 1.4c-.4.2-.9.3-1.4.4l-4.6-1.8Z" fill="#ff2e88" />
          <circle cx="10" cy="-2.8" r="1.2" fill="#fff" />
        </g>
        <path d="M6.6 12c.4-.9 1.5-.9 1.9 0M11.3 12c.4-.9 1.5-.9 1.9 0" fill="none" stroke="#1e1b2e" strokeWidth=".75" strokeLinecap="round" />
        <circle cx="6.3" cy="13.9" r=".9" fill="#ff7ab8" opacity=".75" />
      </g>
      <g className="ny-blower">
        <path d="M58 79 106 66l2.6 8.6L60 84Z" fill="#fde68a" />
        <path d="m66 76.8 9-2.4 1.8 6.4-8.8 1.8ZM84 72l9-2.4 2.2 7.2-9 1.8Z" fill="#ff2e88" />
        <circle cx="108" cy="70" r="5.4" fill="none" stroke="#fde68a" strokeWidth="3.6" />
      </g>
      <circle cx="58.5" cy="81" r="3.4" fill="#fbbf24" />
      <g fill="#fbbf24"><path d="m92 30 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" /><rect x="8" y="16" width="4" height="8" rx="1" transform="rotate(28 10 20)" /><circle cx="110" cy="48" r="2" /></g>
      <g fill="#ff2e88"><rect x="76" y="14" width="4" height="8" rx="1" transform="rotate(-24 78 18)" /><circle cx="22" cy="8" r="2.2" /></g>
      <g fill="#7dd3fc"><circle cx="100" cy="14" r="2.2" /><rect x="2" y="44" width="4" height="7" rx="1" transform="rotate(-18 4 47)" /></g>
    </svg>
  );
}
