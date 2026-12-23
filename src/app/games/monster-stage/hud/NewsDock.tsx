"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getBmNews } from "../content/bm-news";
import { getP5Copy } from "../content/p5-copy";
import type { GameState } from "../engine";
import { sparklePath } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { isPhase1 } from "../phase1";
import { unseenNews } from "../plot";
import { useSfx } from "../sfx/useSfx";
import Broadcast, { themeOf } from "../sheets/news/Broadcast";
import { getP5ExtraCopy } from "../sheets/p5-extra-copy";
import type { Sheet } from "../sheets/Sheets";

const INK = "#2a1636";
/** Time to read a headline. */
const HEADLINE_MS = 7000;

/**
 * On the roof of the building (package P5), between the road and the phone: the little TV of the news and the diary.
 * When news arrives the TV wakes up and the headline slides out of it. The clock never stops, and with something else on
 * screen (`quiet`) it waits for its turn.
 */
export default function NewsDock({ game, locale, quiet, onOpen }: { game: GameState; locale: Locale; quiet: boolean; onOpen: (s: Sheet) => void }) {
  const c = getP5Copy(locale), x = getP5ExtraCopy(locale), { play } = useSfx();
  const fresh = unseenNews(game), latest = fresh[0]?.id;
  /** Already announced, or already there when the agency opened. */
  const [told, setTold] = useState(latest), [held, setHeld] = useState(false);
  const now = !quiet && !game.moment && latest && latest !== told ? latest : null;
  useEffect(() => { if (now) play("reveal"); }, [now, play]);
  useEffect(() => {
    if (!now || held) return;
    const id = window.setTimeout(() => setTold(now), HEADLINE_MS);
    return () => window.clearTimeout(id);
  }, [now, held]);
  if (!isPhase1(game)) return null;
  const item = now ? getBmNews(locale).find((n) => n.id === now) : null, on = fresh.length > 0;
  const watch = () => { setHeld(false); setTold(latest); onOpen({ id: "news", ...(latest ? { item: latest } : {}) }); };
  return (
    // The same box as the building (and the other docks), so both stand on the roof at any window size.
    <div className="ms-news-dock pointer-events-none absolute inset-2 z-[21] flex items-center justify-center [container-type:size] lg:inset-3">
      <div className="relative" style={{ width: "min(100cqw, 160cqh)", aspectRatio: "16 / 10" }}>
        <button type="button" data-testid="open-news" data-new={fresh.length} onClick={watch} title={on ? c.news.fresh : c.news.title} aria-label={on ? `${c.news.title}. ${x.tv.openNew(fresh.length)}` : c.news.title}
          className="pointer-events-auto absolute left-[15%] top-[12.4%] block h-[2.9rem] w-[3.1rem] -translate-y-full rounded-xl outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-white lg:left-[16%] lg:h-[4.3rem] lg:w-[4.7rem]">
          <span className="ms-dock relative block h-full w-full">
            <i aria-hidden="true" className={`absolute inset-[-24%] rounded-full bg-[radial-gradient(closest-side,rgba(120,220,255,0.85),transparent)] ${on ? "ms-twinkle" : "opacity-0"}`} />
            <span key={now ?? "still"} className={`relative block h-full w-full ${now ? "ms-buzz" : ""}`}><TvArt on={on} /></span>
            {on ? <m.span key={fresh.length} initial={{ scale: 0.4 }} animate={{ scale: 1, transition: SPRING.pop }} aria-hidden="true" className="absolute -right-1.5 top-[8%] grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[#d81b78] px-1 text-[0.7rem] font-extrabold leading-none tabular-nums text-white lg:h-7 lg:min-w-7 lg:text-sm">{fresh.length}</m.span> : null}
          </span>
        </button>
        <button type="button" data-testid="open-diary" onClick={() => onOpen({ id: "diary" })} title={c.diary.title} aria-label={x.diary.open}
          className="pointer-events-auto absolute right-[14%] top-[12.4%] block h-[2.8rem] w-[2.8rem] -translate-y-full rounded-xl outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-white lg:right-[9.4%] lg:h-[4.1rem] lg:w-[4.1rem]">
          <span className="ms-dock block h-full w-full"><DiaryArt /></span>
        </button>
        <div aria-live="polite">
          <AnimatePresence>
            {item ? (
              <m.button key={item.id} type="button" data-testid="news-pop" onClick={watch} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
                initial={{ opacity: 0, y: -26, scale: 0.55 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, y: -22, scale: 0.7, transition: { duration: DUR.exit, ease: EASE.in } }}
                className="pointer-events-auto absolute left-[1.5%] top-[15%] flex w-[min(16.500rem,100cqw-9.700rem)] origin-[24%_0] flex-col rounded-2xl border-[3px] border-[#2a1636] bg-[#1b0f4a] text-left text-white shadow-[0_0_0_2px_#fff,0_0.8rem_1.8rem_rgba(10,2,30,0.65)] outline-offset-4 focus-visible:outline-[3px] focus-visible:outline-white lg:left-[14%] lg:w-[21rem]">
                <svg viewBox="0 0 40 24" aria-hidden="true" className="absolute -top-[1.05rem] left-[24%] h-[1.15rem] w-8"><path d="M4 24L22 3l14 21Z" fill="#1b0f4a" stroke="#fff" strokeWidth="7" strokeLinejoin="round" /><path d="M4 26L22 3l14 23Z" fill="#1b0f4a" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></svg>
                <span className="relative block h-[3.6rem] w-full overflow-hidden rounded-t-[0.75rem] lg:h-[6.4rem]"><span className="ms-turnon absolute inset-0"><Broadcast theme={themeOf(item.id)} /></span><span className="absolute bottom-1.5 left-2 flex items-center gap-1.5 rounded-md border-2 border-[#2a1636] bg-[#ffe27a] px-1.5 text-[0.72rem] font-extrabold leading-[1.5] text-[#3a1b00] lg:px-2.5 lg:text-base"><i aria-hidden="true" className="ms-reclight h-2 w-2 rounded-full bg-[#d8102e]" />{c.news.fresh}</span></span>
                <b className="block border-t-[3px] border-[#2a1636] px-2.5 pb-2 pt-1.5 text-[0.92rem] font-extrabold leading-[1.2] lg:px-4 lg:pb-3 lg:pt-2.5 lg:text-[1.35rem]">{item.headline}</b>
              </m.button>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** A sticker of the office TV: asleep with a dark screen, or awake with a star on it. */
const TvArt = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 78 72" aria-hidden="true" className="h-full w-full overflow-visible drop-shadow-[0_0.3rem_0.35rem_rgba(10,2,30,0.6)]" strokeLinejoin="round" strokeLinecap="round">
    <g stroke="#fff" strokeWidth="8"><path d="M38 20L24 4M40 20L56 3" /><rect x="6" y="18" width="66" height="44" rx="11" fill="#fff" /><path d="M20 62l-3 7M58 62l3 7" /></g>
    <path d="M38 20L24 4M40 20L56 3" stroke={INK} strokeWidth="4.500" /><circle cx="24" cy="4" r="4" fill="#ffe27a" stroke={INK} strokeWidth="2.200" /><circle cx="56" cy="3" r="4" fill="#ff7ab8" stroke={INK} strokeWidth="2.200" /><path d="M20 62l-3 7M58 62l3 7" stroke={INK} strokeWidth="5" />
    <rect x="6" y="18" width="66" height="44" rx="11" fill="#f0609f" stroke={INK} strokeWidth="2.600" /><path d="M13 25q3-3 8-3h16" stroke="#ffc2dc" strokeWidth="3" fill="none" />
    <rect x="12" y="24" width="43" height="32" rx="7" fill={on ? "#35bdf0" : "#2b1f4e"} stroke={INK} strokeWidth="2.400" />
    {on ? <><path d="M13.500 44l41-14v18a7 7 0 0 1-7 7h-28a7 7 0 0 1-6-7Z" fill="#7a4be8" /><g className="ms-beatdot" style={{ transformBox: "fill-box", transformOrigin: "center" }}><path d={sparklePath(33.500, 40, 13)} fill="#ffe27a" stroke={INK} strokeWidth="2" /></g></> : <><path d="M17 47l12-19M22 50l9-14" stroke="#fff" strokeWidth="3" opacity="0.2" /><path d="M26 41q3 3 6 0M37 41q3 3 6 0" stroke="#a893e0" strokeWidth="2.400" fill="none" /></>}
    <circle cx="63.500" cy="31" r="3.800" fill="#ffe27a" stroke={INK} strokeWidth="2" /><circle cx="63.500" cy="42" r="3.800" fill={on ? "#8ff0b8" : "#b98aa8"} stroke={INK} strokeWidth="2" /><path d="M60 51h7M60 54.500h7" stroke={INK} strokeWidth="1.800" />
  </svg>
);

/** The notebook of the agency, with somebody's cat behind it. */
const DiaryArt = () => (
  <svg viewBox="0 0 72 72" aria-hidden="true" className="h-full w-full overflow-visible drop-shadow-[0_0.3rem_0.35rem_rgba(10,2,30,0.6)]" strokeLinejoin="round" strokeLinecap="round">
    <g className="ms-breathe lg:hidden" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}><path d="M40 20V4l7 6h8l7-6v16Z" fill="#1c1530" stroke="#fff" strokeWidth="2" /><circle cx="47" cy="14" r="2" fill="#ffe27a" /><circle cx="56" cy="14" r="2" fill="#ffe27a" /></g>
    <g transform="rotate(-5 36 42)">
      <rect x="9" y="17" width="54" height="50" rx="7" fill="#fff" stroke="#fff" strokeWidth="6" /><path d="M15 20h45a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H15Z" fill="#fff6e0" stroke={INK} strokeWidth="2.200" />
      <rect x="9" y="17" width="51" height="46" rx="6" fill="#17827a" stroke={INK} strokeWidth="2.600" /><path d="M9 23a6 6 0 0 1 6-6h4v46h-4a6 6 0 0 1-6-6Z" fill="#0d5f62" stroke={INK} strokeWidth="2.200" />
      <path d="M25 26h28v14H25Z" fill="#fff6e0" stroke={INK} strokeWidth="2" /><path d="M29 31h19M29 35.500h12" stroke="#8a6fb0" strokeWidth="2.200" /><path d="M39 57c-9-6-8-11-4.500-11.500 2.500 0 4.500 3 4.500 3s2-3 4.500-3C47 46 48 51 39 57Z" fill="#ff7ab8" stroke={INK} strokeWidth="2" />
      <path d="M52 17v17l-3.500-3-3.500 3V17Z" fill="#ff4f7d" stroke={INK} strokeWidth="2" />
    </g>
  </svg>
);
