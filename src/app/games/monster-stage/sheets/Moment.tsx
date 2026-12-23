"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFacilitiesCopy } from "../content/facilities-copy";
import type { GameState, Trainee } from "../engine";
import { IconHeart, IconScribble } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { spokenLines, type SpokenLine } from "./scene-lines";

type Card = { key: string; click: boolean; n: Trainee; o: Trainee; lines: SpokenLine[] };
/** Long enough to read two or three short lines without hurry. */
const STAY_MS = 9000;

/** Two trainees clicked or clashed: a note over the agency. The clock goes on; it leaves by itself or with a tap. */
export default function Moment({ game, setGame, locale, quiet }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; quiet: boolean }) {
  const c = getFacilitiesCopy(locale).harmony;
  const now = game.moment ?? null;
  const key = now ? `${now.day}-${now.n}-${now.o}-${now.kind}-${now.version}` : null;
  const [seen, setSeen] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  // Kept here once it opens: the day can change (and the rules forget the moment) while it is being read.
  if (now && key && key !== seen) {
    setSeen(key);
    const find = (v: string) => game.trainees.find((t) => t.id === v || t.name === v);
    const n = find(now.n), o = find(now.o), list = now.kind === "click" ? c.clicks : c.clashes;
    if (n && o) setCard({ key, click: now.kind === "click", n, o, lines: spokenLines(list[now.version % list.length], { n, o }) });
  }
  const id = card?.key;
  useEffect(() => {
    if (!id || quiet) return;
    const t = window.setTimeout(() => setCard(null), STAY_MS);
    return () => window.clearTimeout(t);
  }, [id, quiet]);
  // Over the building, where it happened: away from the notices (bottom right) and from the thumb.
  const spot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = spot.current, place = (document.querySelector("[data-testid=building] .ms-agency") ?? document.querySelector("[data-testid=building]"))?.getBoundingClientRect();
    if (!id || !el || !place) return;
    const wide = window.innerWidth >= 1024;
    el.style.top = wide ? "auto" : `${Math.round(place.bottom - 96)}px`;
    el.style.bottom = wide ? "4.75rem" : "auto";
    el.style.left = wide ? `${Math.round(place.left + 14)}px` : "0.5rem";
  }, [id, quiet]);
  const close = () => { setCard(null); if (game.moment) setGame({ ...game, moment: null }); };

  return (
    <div ref={spot} className="pointer-events-none fixed inset-x-2 bottom-20 z-[35] flex justify-center lg:right-auto" aria-live="polite">
      <AnimatePresence>
        {card && !quiet ? (
          <m.button key={card.key} type="button" data-testid="moment-card" data-kind={card.click ? "click" : "clash"} onClick={close}
            initial={{ opacity: 0, y: 40, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, y: 20, transition: { duration: DUR.exit, ease: EASE.in } }}
            className={`pointer-events-auto relative w-full max-w-[26rem] overflow-hidden rounded-3xl lg:w-[24rem] border-[3px] border-white p-3 text-left shadow-[0_0.8rem_2rem_rgba(5,0,20,0.6)] ${card.click ? "bg-[#ffe1ee] text-[#5b0b33]" : "bg-[#ffeccb] text-[#4f2b00]"}`}>
            <span className="flex items-center gap-2.5">
              <span className="relative flex shrink-0 items-center">
                <Portrait look={card.n.look} title={card.n.name} expression={card.click ? "excited" : "sad"} className="h-14 w-14 rounded-full border-[3px] border-white bg-violet-200" />
                <m.i initial={{ scale: 0 }} animate={{ scale: 1, rotate: card.click ? 0 : -12, transition: { ...SPRING.pop, delay: 0.25 } }} className={`z-10 -mx-2.5 grid h-8 w-8 place-items-center rounded-full border-2 border-white text-white ${card.click ? "bg-[#ff2e88]" : "bg-[#f08a00]"}`}>{card.click ? <IconHeart size={17} duo={false} /> : <IconScribble size={19} />}</m.i>
                <Portrait look={card.o.look} title={card.o.name} expression={card.click ? "happy" : "sad"} className="h-14 w-14 rounded-full border-[3px] border-white bg-violet-200" />
              </span>
              <b className="font-display font-normal text-xl leading-tight">{card.click ? c.clickBadge : c.clashBadge}</b>
            </span>
            <span className="mt-2 block space-y-1 text-[0.86rem] leading-snug">
              {card.lines.map((l, i) => (
                <m.span key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out, delay: 0.35 + i * 0.7 } }} className={`block ${l.who === "narrator" ? "italic opacity-90" : "font-medium"}`}>{l.name ? <b className={card.click ? "text-[#c2145f]" : "text-[#a85600]"}>{l.name}: </b> : null}{l.text}</m.span>
              ))}
            </span>
            <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-black/10"><i className={`ms-day block h-full ${card.click ? "bg-[#ff2e88]" : "bg-[#f08a00]"}`} style={{ animationDuration: `${STAY_MS}ms` }} /></i>
          </m.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
