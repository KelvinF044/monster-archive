"use client";

import Link from "@/components/SiteLink";

import { useLanguage } from "@/components/LanguageProvider";
import CardFrame from "./CardFrame";
import { useSeason } from "./SeasonProvider";

/** Home greeting during the Christmas theme. */
export default function ChristmasCard() {
  const season = useSeason();
  const { t } = useLanguage();
  return (
    <CardFrame
      title={t("Boas festas, MONSTIEZ!", "Happy holidays, MONSTIEZ!")}
      tone="border-white/10 from-violet-950/80 via-[#120d1f] to-[#07060b]"
      decoration={<>
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />
        <SnowCap />
      </>}
      art={<GiftIcon className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />}
      action={
        <Link
          href="/watch/music-videos"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-black text-black transition hover:bg-violet-100"
        >
          <span aria-hidden="true">▶</span>
          {t("Maratona de MVs", "MV marathon")}
        </Link>
      }
    >
      <p className="mt-2 text-sm leading-6 text-zinc-300">
        {t("Obrigado por fazer parte do arquivo em {year}. Que tal uma maratona de MVs?", "Thanks for being part of the archive in {year}. Up for an MV marathon?", { year: season?.year ?? "" })}
      </p>
    </CardFrame>
  );
}

function GiftIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="xmas-gift" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#ff2e88" />
        </linearGradient>
      </defs>
      <path d="M32 6l1.6 3.4 3.7.5-2.7 2.6.7 3.7L32 14.4l-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z" fill="#fde68a" />
      <circle cx="12" cy="14" r="1.6" fill="#e0f2fe" opacity=".8" />
      <circle cx="53" cy="20" r="1.2" fill="#e0f2fe" opacity=".7" />
      <rect x="12" y="30" width="40" height="27" rx="4" fill="url(#xmas-gift)" />
      <rect x="9" y="24" width="46" height="9" rx="3" fill="#a78bfa" />
      <rect x="28.5" y="24" width="7" height="33" fill="#f8fafc" opacity=".92" />
      <path d="M32 24c-3-6-10-8-11.5-4.5S26 24 32 24Zm0 0c3-6 10-8 11.5-4.5S38 24 32 24Z" fill="none" stroke="#f8fafc" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

const SNOW_CAP_PATH = "M0 0H200V4c-3.6 0-3.6 7-6 7s-2.4-7-6-7c-3 0-3 8-5 8s-2-8-5-8c-4.8 0-4.8 6-8 6s-3.2-6-8-6c-3 0-3 5-5 5s-2-5-5-5c-3 0-3 8-5 8s-2-8-5-8c-4.2 0-4.2 5-7 5s-2.8-5-7-5c-3.6 0-3.6 9-6 9s-2.4-9-6-9c-4.2 0-4.2 7-7 7s-2.8-7-7-7c-3.6 0-3.6 5-6 5s-2.4-5-6-5c-4.2 0-4.2 6-7 6s-2.8-6-7-6c-3 0-3 7-5 7s-2-7-5-7c-4.2 0-4.2 6-7 6s-2.8-6-7-6c-3.6 0-3.6 7-6 7s-2.4-7-6-7c-4.2 0-4.2 7-7 7s-2.8-7-7-7c-3 0-3 9-5 9s-2-9-5-9c-4.2 0-4.2 8-7 8s-2.8-8-7-8c-.6 0-.6 6-1 6s-.4-6-1-6V0Z";

/** Snow resting on the top edge of the card. */
function SnowCap() {
  return (
    <svg viewBox="0 0 200 13" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-3.5 w-full">
      <defs>
        <linearGradient id="xmas-snow-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbeafe" />
        </linearGradient>
      </defs>
      <path d={SNOW_CAP_PATH} fill="url(#xmas-snow-cap)" opacity=".92" />
    </svg>
  );
}
