"use client";
/* eslint-disable @next/next/no-img-element */

import type { CSSProperties, ReactNode } from "react";

import ItemPicture, { type Photos } from "@/components/fan-image/ItemPicture";
import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/SiteLink";
import type { RankingItem } from "@/lib/ranking/items";

const GAME_ART = "/games/monster-stage";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
const zoom = "transition duration-700 group-hover:scale-105 motion-reduce:transform-none";

/** Way to the profile of the member the visitor got. None of these links loads its page before the click: a busy quiz would cost a lot of server time. */
export function MeetMember({ item, photos }: { item: RankingItem; photos: Photos }) {
  const { t } = useLanguage();
  return (
    <Link href={`/members/${item.slug}`} prefetch={false} data-testid="quiz-meet" style={{ "--accent": item.accent } as CSSProperties}
      className={`group mt-8 flex items-stretch overflow-hidden rounded-3xl border border-(--accent)/50 bg-[linear-gradient(120deg,color-mix(in_oklab,var(--accent)_26%,#110e18),#110e18_75%)] shadow-[0_10px_44px_-14px_var(--accent)] transition hover:border-(--accent) ${focusRing}`}>
      <span className="relative min-h-44 w-32 shrink-0 overflow-hidden sm:w-44"><span className={`absolute inset-0 ${zoom}`}><ItemPicture item={item} photos={photos} width={384} lettering={false} /></span></span>
      <span className="flex min-w-0 flex-col justify-center p-4 sm:p-6">
        <span className="font-display text-2xl leading-tight text-white sm:text-3xl">{t("Agora conheça a {name} de verdade", "Now meet the real {name}", { name: item.name })}</span>
        <span className="mt-2 text-sm leading-5 text-zinc-200">{t("Curiosidades, momentos e vídeos dela, tudo no perfil.", "Fun facts, moments and videos, all on her profile.")}</span>
        <span className="mt-4 inline-flex min-h-10 items-center self-start rounded-full bg-white px-4 text-sm font-bold text-night transition group-hover:brightness-90">{t("Abrir o perfil", "Open her profile")} →</span>
      </span>
    </Link>
  );
}

function Globe() {
  return (
    <svg viewBox="0 0 160 90" className={`absolute inset-0 h-full w-full ${zoom}`} fill="none">
      <defs><radialGradient id="quiz-globe" cx="0.35" cy="0.25" r="0.9"><stop stopColor="#a78bfa" /><stop offset="0.55" stopColor="#5b21b6" /><stop offset="1" stopColor="#1e1038" /></radialGradient></defs>
      <circle cx="80" cy="72" r="58" fill="url(#quiz-globe)" />
      <g stroke="#fff" strokeOpacity="0.22" strokeWidth="0.7">
        <ellipse cx="80" cy="72" rx="20" ry="58" /><ellipse cx="80" cy="72" rx="42" ry="58" /><path d="M80 14v76M29.5 44h101M23 62h114" />
      </g>
      <path d="M50 66Q62 22 98 38M98 38Q118 34 122 62" stroke="#ff7ab8" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3.5" />
      {[[50, 66], [98, 38], [122, 62]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="5.5" fill="#ff2e88" fillOpacity="0.35" /><circle cx={x} cy={y} r="2.6" fill="#fff" /></g>)}
    </svg>
  );
}

/** Invitation to the rest of the site, below the result. */
export default function QuizNext() {
  const { t } = useLanguage();
  const doors: { href: string; title: string; text: string; art: ReactNode }[] = [
    {
      href: "/watch/music-videos", title: t("MVs", "Music videos"), text: t("Todos os clipes oficiais, para ver em sequência.", "Every official MV, to watch one after another."),
      art: <>
        <img src="https://i.ytimg.com/vi/xn8mQqz2xmM/hqdefault.jpg" alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${zoom}`} />
        <span className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full bg-black/65 text-white"><Icon name="play" className="size-6" /></span>
      </>,
    },
    { href: "/schedule", title: t("Shows e agenda", "Shows and schedule"), text: t("Onde a turnê passa e o que vem por aí.", "Where the tour goes and what comes next."), art: <Globe /> },
    {
      href: "/votes", title: t("Votações", "Votes"), text: t("Onde votar no BABYMONSTER e como fazer.", "Where to vote for BABYMONSTER and how to do it."),
      art: <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_45%,#f59e0b88,transparent_60%),radial-gradient(circle_at_100%_100%,#be185d,transparent_60%)]"><Icon name="trophy" className={`size-16 text-amber-200 ${zoom}`} /></span>,
    },
    {
      href: "/games", title: t("Jogos", "Games"), text: t("Um desafio novo por dia e uma agência só sua.", "A new challenge every day and an agency of your own."),
      art: <>
        <img src={`${GAME_ART}/bg/sunrise.webp`} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${zoom}`} />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-center">{["f13", "f30", "f09"].map((face) => <img key={face} src={`${GAME_ART}/cutouts/${face}.webp`} alt="" loading="lazy" className="-mx-1 w-[29%]" />)}</span>
      </>,
    },
  ];

  return (
    <section aria-labelledby="quiz-next" data-testid="quiz-next" className="mt-12">
      <h2 id="quiz-next" className="text-3xl leading-tight md:text-4xl">{t("Tem muito mais por aqui", "There is much more here")}</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-6 text-zinc-200">{t("O Monster Archive é um site de fãs com tudo sobre o BABYMONSTER, de graça.", "Monster Archive is a fan site with everything about BABYMONSTER, for free.")}</p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {doors.map(({ href, title, text, art }) => (
          <li key={href}>
            <Link href={href} prefetch={false} className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-night-800 transition hover:border-fuchsia-300/50 ${focusRing}`}>
              <span aria-hidden="true" className="relative block aspect-video overflow-hidden bg-[linear-gradient(150deg,#2a1450,#07060b)]">{art}</span>
              <span className="block p-3.5 sm:p-4">
                <span className="block font-display text-xl leading-tight text-white">{title}{"\u00a0"}→</span>
                <span className="mt-1.5 block text-[13px] leading-5 text-zinc-300">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/start-here" prefetch={false} className={`mt-4 flex min-h-14 items-center gap-3 rounded-2xl border border-violet-300/25 bg-violet-500/15 px-4 py-3 text-[15px] font-semibold text-white transition hover:border-violet-300/60 ${focusRing}`}>
        <Icon name="compass" className="size-6 text-violet-200" />
        <span>{t("Conhecendo o grupo agora? Comece aqui", "New to the group? Start here")} →</span>
      </Link>
    </section>
  );
}
