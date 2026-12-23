"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../content/p5-copy";
import { sceneText } from "../content/scene-text";
import { dateOf, type GameState } from "../engine";
import { EASE } from "../motion-tokens";
import type { SceneDone } from "../plot";
import Player from "../screens/scene/Player";
import { useSfx } from "../sfx/useSfx";
import { PictureLeaf, RULED, StoryLeaf } from "./diary/Leaf";
import { pagesOf, presentIn, sceneBg, sceneMonthStart, type Page } from "./diary/pages";
import { getP3ExtraCopy } from "./p3-extra-copy";
import { getP5ExtraCopy } from "./p5-extra-copy";
import SheetFrame, { SheetHead } from "./SheetFrame";

/**
 * The diary of the agency (package P5): a notebook on the desk, one spread for each scene lived (its place, who was
 * there, the answer) and blank pages for the months that did not come yet. "Read again" plays the lines once more in
 * the same scene, and nothing in the game changes.
 */
export default function Diary({ game, locale, onClose }: { game: GameState; locale: Locale; onClose: () => void }) {
  const c = getP5Copy(locale).diary, x = getP5ExtraCopy(locale), turn = getP3ExtraCopy(locale).album, { play } = useSfx();
  const pages = pagesOf(game);
  const [[at, forward], setAt] = useState<[number, boolean]>(() => [Math.max(0, pages.findLastIndex((p) => p.done)), true]);
  const [reading, setReading] = useState<SceneDone | null>(null);
  const page = pages[Math.min(at, pages.length - 1)], people = page.done ? presentIn(game, page.done, locale) : [];
  const scroller = useRef<HTMLDivElement>(null), index = useRef<HTMLDivElement>(null), start = useRef<[number, number] | null>(null);

  const go = (to: number) => { if (to === at || !pages[to]) return; setAt([to, to > at]); play("tick"); scroller.current?.scrollTo({ top: 0 }); };
  const flip = useRef(go);
  useEffect(() => { flip.current = reading ? () => {} : go; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") flip.current(at + 1); if (e.key === "ArrowLeft") flip.current(at - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at]);
  useEffect(() => {
    const root = index.current, on = root?.querySelector<HTMLElement>("[aria-current=true]");
    if (root && on) root.scrollTo({ left: on.offsetLeft - root.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  }, [at]);

  return (
    <SheetFrame id="diary" label={c.title} onClose={reading ? () => setReading(null) : onClose}>
      <Desk />
      <div inert={reading !== null} className="relative flex min-h-0 flex-1 flex-col">
        <SheetHead title={c.title} hint={<span className="max-lg:hidden">{x.book.hint}</span>} onClose={onClose}>
          <span className="flex h-11 shrink-0 items-center rounded-full bg-black/65 px-3.5 text-sm font-bold tabular-nums text-[#ffe9a3] lg:h-12 lg:px-5 lg:text-lg">{x.book.scenes(pages.filter((p) => p.done).length)}</span>
        </SheetHead>
        <div className="relative mx-auto flex min-h-0 w-full max-w-[104rem] flex-1 items-center gap-4 px-2.5 pb-2 pt-3 lg:px-5 lg:pb-3 lg:pt-4">
          <Turn back label={turn.previousPage} off={at === 0} onClick={() => go(at - 1)} className="max-lg:hidden" />
          <div className="relative h-full min-w-0 flex-1 rounded-[1.1rem] border-[3px] border-[#160c28] bg-[linear-gradient(120deg,#17827a,#0f5f7a_60%,#254a9a)] p-1.5 shadow-[0_1.6rem_3.4rem_rgba(8,2,25,0.75)] lg:rounded-[1.6rem] lg:border-4 lg:p-3 lg:[perspective:170rem]">
            <div ref={scroller} data-testid="diary-page" data-scene={page.done?.id} aria-live="polite" className="relative h-full overflow-y-auto overflow-x-hidden rounded-[0.7rem] border-2 border-[#160c28] lg:overflow-hidden lg:rounded-[1rem]" style={RULED}
              onPointerDown={(e) => { start.current = e.pointerType === "touch" ? [e.clientX, e.clientY] : null; }}
              onPointerUp={(e) => { const s = start.current; start.current = null; if (s && Math.abs(e.clientX - s[0]) > 60 && Math.abs(e.clientY - s[1]) < 50) go(at + (e.clientX < s[0] ? 1 : -1)); }}>
              <AnimatePresence initial={false} mode="popLayout">
                <m.div key={page.key} className="flex min-h-full flex-col lg:absolute lg:inset-0 lg:grid lg:grid-cols-2" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.2, delay: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.12, delay: 0.35 } }}>
                  <div className="relative h-[37dvh] shrink-0 lg:h-full"><PictureLeaf page={page} people={people} locale={locale} /></div>
                  <div className="relative min-h-0 flex-1 lg:h-full"><StoryLeaf game={game} page={page} people={people} locale={locale} onAgain={() => { if (page.done) { play("click"); setReading(page.done); } }} /></div>
                </m.div>
              </AnimatePresence>
              {/* The leaf that turns (PC). */}
              <AnimatePresence initial={false}>
                <m.div key={`leaf-${at}`} aria-hidden="true" className={`pointer-events-none absolute inset-y-0 z-10 hidden w-1/2 lg:block ${forward ? "right-0 origin-left" : "left-0 origin-right"}`} style={RULED}
                  initial={{ rotateY: 0, opacity: 1 }} animate={{ rotateY: forward ? -178 : 178, opacity: [1, 1, 1, 0], transition: { duration: 0.62, ease: EASE.inOut } }} />
              </AnimatePresence>
              <i aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-20 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(60,30,90,0.32)_50%,transparent)] lg:block" />
            </div>
            <Rings />
          </div>
          <Turn label={turn.nextPage} off={at === pages.length - 1} onClick={() => go(at + 1)} className="max-lg:hidden" />
        </div>

        {/* Every page, by month. */}
        <div className="relative z-10 flex shrink-0 items-center gap-1 bg-[linear-gradient(transparent,rgba(14,4,30,0.85)_30%)] pb-[max(0.6rem,env(safe-area-inset-bottom))] pl-2 pr-2 pt-1 lg:justify-center lg:pb-4">
          <Turn back small label={turn.previousPage} off={at === 0} onClick={() => go(at - 1)} className="lg:hidden" />
          <div ref={index} role="group" aria-label={x.diary.pages} className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-1.5 [scrollbar-width:none] lg:flex-none lg:gap-3 lg:px-3">
            {pages.map((p, i) => <Dot key={p.key} page={p} on={i === at} first={pages[i - 1]?.month !== p.month} label={p.done ? x.book.goTo(sceneText(game, p.done, locale).title) : `${monthOf(p, locale, "long")}: ${p.ahead ? c.ahead : x.diary.month}`} month={monthOf(p, locale, "short")} onClick={() => go(i)} />)}
          </div>
          <Turn small label={turn.nextPage} off={at === pages.length - 1} onClick={() => go(at + 1)} className="lg:hidden" />
        </div>
      </div>
      <AnimatePresence>
        {reading ? (
          <m.div key="reading" data-testid="diary-reading" role="group" aria-label={c.again} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: 0.2 } }} className="absolute inset-0 z-30 flex flex-col bg-[#120c24]">
            <Player game={game} now={reading} locale={locale} replay={{ choice: reading.choice, version: reading.version }} onEnd={() => setReading(null)} />
          </m.div>
        ) : null}
      </AnimatePresence>
    </SheetFrame>
  );
}

const monthOf = (p: Page, locale: Locale, month: "short" | "long") => dateOf(sceneMonthStart(p.month)).toLocaleDateString(locale, { month, timeZone: "UTC" }).replace(".", "");

/** One page in the index: a little window to the place, or a dashed circle for a blank month. */
function Dot({ page, on, first, label, month, onClick }: { page: Page; on: boolean; first: boolean; label: string; month: string; onClick: () => void }) {
  return (
    <button type="button" {...(page.done ? { "data-testid": "diary-scene", "data-scene": page.done.id } : { "data-testid": "diary-blank" })} aria-label={label} title={label} aria-current={on} onClick={onClick} className="group flex w-12 shrink-0 flex-col items-center gap-0.5 rounded-xl outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-white lg:w-[4.4rem]">
      <span className={`block h-10 w-10 rounded-full border-[3px] bg-cover bg-center transition-transform group-hover:scale-110 lg:h-14 lg:w-14 ${on ? "scale-110 border-[#ffe27a] shadow-[0_0_1rem_rgba(255,226,122,0.8)]" : page.done ? "border-white" : "border-dashed border-white/60 bg-white/10"}`} style={page.done ? { backgroundImage: `url(/games/monster-stage/bg/${sceneBg(page.done)}.webp)` } : undefined} />
      <span aria-hidden="true" className={`text-[0.72rem] font-bold leading-tight lg:text-base ${on ? "text-[#ffe27a]" : first ? "text-white" : "text-transparent"}`}>{month}</span>
    </button>
  );
}

function Turn({ label, back = false, small = false, off, onClick, className }: { label: string; back?: boolean; small?: boolean; off: boolean; onClick: () => void; className: string }) {
  return (
    <button type="button" data-testid={back ? "diary-previous" : "diary-next"} aria-label={label} title={label} disabled={off} onClick={onClick}
      className={`grid shrink-0 place-items-center rounded-full border-2 border-white/80 bg-[#d81b78] text-white shadow-xl outline-offset-2 transition-transform hover:scale-110 focus-visible:outline-[3px] focus-visible:outline-white disabled:opacity-25 disabled:hover:scale-100 ${small ? "h-11 w-11" : "h-14 w-14"} ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round"><path d={back ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>
    </button>
  );
}

/** The spiral: down the middle on the computer, along the top on the phone. */
const Rings = () => (
  <>
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-[4%] left-1/2 z-20 hidden w-10 -translate-x-1/2 flex-col justify-between lg:flex">{Array.from({ length: 11 }, (_, i) => <i key={i} className="block h-3 w-full rounded-full border-2 border-[#160c28] bg-[linear-gradient(#fff,#b9b4d0_60%,#8d86a8)]" />)}</span>
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-[5%] -top-2.5 z-20 flex justify-between lg:hidden">{Array.from({ length: 11 }, (_, i) => <i key={i} className="block h-6 w-2 rounded-full border-2 border-[#160c28] bg-[linear-gradient(90deg,#fff,#b9b4d0_60%,#8d86a8)]" />)}</span>
  </>
);

/** The desk of the manager at night: the painted one, with a warm lamp over the notebook. */
const Desk = () => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#1b1030]">
    <i className="absolute inset-[-3%] bg-cover bg-center" style={{ backgroundImage: "url(/games/monster-stage/bg/phone.webp)" }} />
    <i className="ms-lamp absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_45%,rgba(255,184,110,0.5),transparent_75%)]" /><i className="absolute inset-0 bg-[linear-gradient(rgba(24,10,50,0.55),rgba(30,8,40,0.25)_40%,rgba(18,6,34,0.7))]" />
    {[[5, 18], [22, 8], [40, 14], [61, 7], [79, 16], [95, 10], [3, 52], [97, 48]].map(([x, y], i) => <i key={x} className="ms-mote absolute block h-1.5 w-1.5 rounded-full bg-[#ffe6a6]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 1.1}s` }} />)}
  </div>
);
