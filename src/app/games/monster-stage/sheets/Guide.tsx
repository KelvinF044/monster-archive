"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getGuideCopy } from "../content/guide-copy";
import type { GameState } from "../engine";
import { GUIDE, GUIDE_CHAPTERS, guideNew, guideRead, guideVars, readGuide, type GuideChapter, type GuideGo, type GuideId, type GuideTopic } from "../guide";
import { IconAgency, IconGoals, IconHeart, IconLock, IconMic, IconRest, type IconComponent } from "../icons";
import { EASE, SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import { fill } from "./scene-lines";
import SheetFrame, { SheetHead } from "./SheetFrame";

const url = (picture: string) => `url(/games/monster-stage/${picture}.webp)`;
const LOOK: Record<GuideChapter, { tone: string; Icon: IconComponent }> = {
  house: { tone: "#7c3aed", Icon: IconRest }, agency: { tone: "#0f766e", Icon: IconAgency }, stage: { tone: "#d81b78", Icon: IconMic },
  road: { tone: "#b45309", Icon: IconGoals }, stories: { tone: "#1d4ed8", Icon: IconHeart },
};

/**
 * Han Seol's guide (package P6): she stands in the place she talks about, with a page of her notebook for each part of
 * the agency. Topics that did not open yet say when they do. "Show me" goes to the real thing.
 */
export default function Guide({ game, setGame, locale, first, onClose, onGo }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; first?: GuideId; onClose: () => void; onGo: (go: GuideGo) => void;
}) {
  const c = getGuideCopy(locale), vars = guideVars(locale), { play } = useSfx();
  // Opens on something new, or where it all starts.
  const [[id, forward], setAt] = useState<[GuideId, boolean]>(() => [first ?? guideNew(game)[0]?.id ?? "time", true]);
  const at = GUIDE.findIndex((t) => t.id === id), topic = GUIDE[at], text = c.topicsText[id], open = topic.open(game), look = LOOK[topic.chapter];
  const list = GUIDE.filter((t) => t.chapter === topic.chapter), unread = guideNew(game).length;
  const scroller = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null), tabs = useRef<HTMLElement>(null), start = useRef<[number, number] | null>(null);

  const go = (to: number) => { const next = GUIDE[to]; if (!next || next.id === id) return; setAt([next.id, to > at]); play("tick"); scroller.current?.scrollTo({ top: 0 }); };
  // A page counts as read once it was on screen for a moment, not when someone is just passing by.
  const keep = useRef(() => {});
  useEffect(() => { keep.current = () => { if (open) setGame(readGuide(game, id)); }; });
  useEffect(() => { const timer = window.setTimeout(() => keep.current(), 900); return () => window.clearTimeout(timer); }, [id]);
  const step = useRef(go);
  useEffect(() => { step.current = go; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step.current(at + 1); if (e.key === "ArrowLeft") step.current(at - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at]);
  useEffect(() => {
    // On phones the chapters and the pages are wider than the screen: the one in use comes to the middle.
    for (const root of [strip.current, tabs.current]) {
      const on = root?.querySelector<HTMLElement>("[aria-current=true], [aria-pressed=true]");
      if (root && on) root.scrollTo({ left: on.offsetLeft - root.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
    }
  }, [id]);

  return (
    <SheetFrame id="guide" label={c.title} onClose={onClose}>
      <Backdrop topic={topic} open={open} />
      <SheetHead title={c.title} hint={<span className="max-lg:hidden">{c.hint}</span>} onClose={onClose}>
        {unread ? <span data-testid="guide-unread" className="flex h-11 shrink-0 items-center rounded-full bg-black/65 px-3.5 text-sm font-bold text-[#ffe9a3] lg:h-12 lg:px-5 lg:text-lg"><span className="lg:hidden">{c.unreadShort(unread)}</span><span className="max-lg:hidden">{c.unread(unread)}</span></span> : null}
      </SheetHead>

      <nav ref={tabs} aria-label={c.topics} className="relative z-10 mt-2 flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] lg:mt-3 lg:justify-center lg:gap-3 lg:px-6">
        {GUIDE_CHAPTERS.map((ch) => {
          const { tone, Icon } = LOOK[ch], on = ch === topic.chapter, fresh = GUIDE.some((t) => t.chapter === ch && t.open(game) && !guideRead(game, t.id));
          return (
            <button key={ch} type="button" data-testid={`guide-chapter-${ch}`} aria-pressed={on} onClick={() => go(GUIDE.findIndex((t) => t.chapter === ch))}
              className={`relative flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 text-[0.85rem] font-bold text-white outline-offset-2 transition-transform focus-visible:outline-[3px] focus-visible:outline-white lg:gap-2 lg:px-5 lg:text-lg ${on ? "border-white shadow-[0_3px_0_rgba(0,0,0,0.5)]" : "border-white/25 bg-black/60 hover:border-white/70"}`} style={on ? { background: tone } : undefined}>
              <Icon size={20} duo={false} />{c.chapters[ch]}
              {fresh ? <i className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#160c28] bg-[#ffe27a]"><span className="sr-only">{c.fresh}</span></i> : null}
            </button>
          );
        })}
      </nav>

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[96rem] flex-1 items-stretch gap-6 px-3 pb-2 pt-2 lg:px-8 lg:pb-3 lg:pt-4">
        {/* Han Seol, in the place she is talking about. */}
        <div className="relative hidden w-[26%] shrink-0 lg:block">
          <m.div key={topic.chapter} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1, transition: SPRING.modal }} className="absolute inset-x-0 -bottom-24 top-[24%] flex justify-center short:top-[20%]">
            <span className="ms-breathe block h-full w-full"><Portrait look="mentor" crop="full" cutout className="h-full w-full !object-contain !object-bottom" title="Han Seol" /></span>
          </m.div>
          <AnimatePresence mode="wait">
            <m.p key={id} initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0, transition: SPRING.pop }} exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute inset-x-0 top-0 rounded-3xl border-[3px] border-[#160c28] bg-white px-5 py-3.5 text-lg font-semibold leading-snug text-[#26123d] shadow-[0_5px_0_#160c28] short:px-4 short:py-2.5 short:text-base">
              {text.says}<i aria-hidden="true" className="absolute -bottom-3 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-[#160c28] bg-white" />
            </m.p>
          </AnimatePresence>
        </div>

        {/* The page. */}
        <div ref={scroller} data-testid="guide-page" data-topic={id} data-open={open} aria-live="polite" className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden rounded-3xl"
          onPointerDown={(e) => { start.current = e.pointerType === "touch" ? [e.clientX, e.clientY] : null; }}
          onPointerUp={(e) => { const s = start.current; start.current = null; if (s && Math.abs(e.clientX - s[0]) > 60 && Math.abs(e.clientY - s[1]) < 50) go(at + (e.clientX < s[0] ? 1 : -1)); }}>
          <AnimatePresence mode="wait" initial={false}>
            <m.article key={id} initial={{ opacity: 0, x: forward ? 70 : -70, rotate: forward ? 1.2 : -1.2 }} animate={{ opacity: 1, x: 0, rotate: 0, transition: SPRING.modal }} exit={{ opacity: 0, x: forward ? -50 : 50, transition: { duration: 0.13, ease: EASE.in } }}
              className="flex min-h-full flex-col overflow-hidden rounded-3xl border-[3px] border-[#160c28] bg-[#fffaf2] text-[#26123d] shadow-[0_6px_0_#160c28] lg:flex-row">
              <div className="relative h-32 shrink-0 overflow-hidden border-b-[3px] border-[#160c28] lg:h-auto lg:w-[38%] lg:border-b-0 lg:border-r-[3px]">
                <m.i aria-hidden="true" initial={{ scale: 1.18 }} animate={{ scale: 1.04, transition: { duration: 5, ease: "easeOut" } }} className={`absolute inset-0 bg-cover bg-center ${open ? "" : "grayscale-[0.75] brightness-[0.55]"}`} style={{ backgroundImage: url(topic.picture) }} />
                <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,6,34,0.88),transparent_70%)]" />
                {open ? null : <span className="absolute inset-0 grid place-items-center pb-8"><span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-white/80 bg-black/70 text-white lg:h-24 lg:w-24"><IconLock size="55%" duo={false} /></span></span>}
                <h3 className="absolute inset-x-4 bottom-2.5 font-display text-[1.9rem] font-normal leading-none text-white [text-shadow:0_3px_0_#160c28] lg:inset-x-5 lg:bottom-5 lg:text-[2.7rem] short:text-[2.2rem]">{text.title}</h3>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5 lg:justify-center lg:gap-4 lg:p-7 short:gap-3 short:p-5">
                <p className="flex items-center gap-2.5 lg:hidden"><Portrait look="mentor" className="h-12 w-12 shrink-0 rounded-full border-2 border-[#160c28] bg-violet-200" title="Han Seol" /><span className="text-[0.92rem] font-semibold italic leading-snug">{text.says}</span></p>
                {open ? null : <p data-testid="guide-locked" className="flex items-center gap-2 rounded-2xl bg-[#fde68a] px-3.5 py-2.5 text-[0.95rem] font-bold lg:text-lg"><IconLock size={20} duo={false} className="shrink-0" /><span>{c.locked}. {text.when}</span></p>}
                <ol className="grid gap-2 lg:gap-3 short:gap-2">
                  {text.points.map((p, i) => (
                    <m.li key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.12 + i * 0.09 } }} className="flex items-start gap-3 rounded-2xl border-2 border-[#160c28]/15 bg-white px-3 py-2.5 lg:gap-4 lg:px-4 lg:py-3 short:py-2">
                      <b aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-lg font-normal leading-none text-white lg:h-9 lg:w-9 lg:text-xl" style={{ background: look.tone }}>{i + 1}</b>
                      <span className="text-[0.95rem] font-medium leading-snug lg:text-[1.15rem] short:text-[1.05rem]">{fill(p, vars)}</span>
                    </m.li>
                  ))}
                </ol>
                {open && topic.go ? <button type="button" data-testid="guide-go" onClick={() => onGo(topic.go!)} className="min-h-12 self-start rounded-full border-[3px] border-[#160c28] bg-[#d81b78] px-7 text-base font-extrabold text-white shadow-[0_3px_0_#160c28] outline-offset-2 transition-transform hover:-translate-y-0.5 focus-visible:outline-[3px] focus-visible:outline-[#7c3aed] max-lg:self-stretch lg:text-lg">{c.show} ▸</button> : null}
              </div>
            </m.article>
          </AnimatePresence>
        </div>
      </div>

      {/* The pages of this chapter. */}
      <div className="relative z-10 flex shrink-0 items-center gap-1.5 px-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] lg:justify-center lg:gap-4 lg:pb-4">
        <Turn back label={c.previous} off={at === 0} onClick={() => go(at - 1)} />
        <div ref={strip} className="relative flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1.5 [scrollbar-width:none] lg:flex-initial lg:gap-3">
          {list.map((t) => {
            const on = t.id === id, free = t.open(game), fresh = free && !guideRead(game, t.id);
            return (
              <button key={t.id} type="button" data-testid={`guide-topic-${t.id}`} aria-current={on} onClick={() => go(GUIDE.indexOf(t))}
                className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-2xl border-[3px] text-left outline-offset-2 transition-transform hover:-translate-y-1 focus-visible:outline-[3px] focus-visible:outline-white lg:h-20 lg:w-40 short:h-16 ${on ? "border-[#ffe27a] shadow-[0_0_1.2rem_rgba(255,226,122,0.6)]" : "border-white/60"}`}>
                <i aria-hidden="true" className={`absolute inset-0 bg-cover bg-center ${free ? "" : "grayscale brightness-50"}`} style={{ backgroundImage: url(t.picture) }} />
                <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,4,28,0.95),rgba(12,4,28,0.15))]" />
                <span className="absolute inset-x-2 bottom-1 text-[0.8rem] font-bold leading-tight text-white lg:inset-x-2.5 lg:bottom-1.5 lg:text-[0.95rem]">{c.topicsText[t.id].title}</span>
                {free ? null : <span className="absolute right-1.5 top-1.5 text-white"><IconLock size={18} duo={false} /></span>}
                {fresh ? <span className="absolute right-1 top-1 rounded-full bg-[#ffe27a] px-1.5 text-[0.7rem] font-extrabold text-[#26123d]">{c.isNew}</span> : null}
              </button>
            );
          })}
        </div>
        <Turn label={c.next} off={at === GUIDE.length - 1} onClick={() => go(at + 1)} />
      </div>
    </SheetFrame>
  );
}

function Turn({ label, back = false, off, onClick }: { label: string; back?: boolean; off: boolean; onClick: () => void }) {
  return (
    <button type="button" data-testid={back ? "guide-previous" : "guide-next"} aria-label={label} title={label} disabled={off} onClick={onClick}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white/80 bg-[#d81b78] text-white shadow-xl outline-offset-2 transition-transform hover:scale-110 focus-visible:outline-[3px] focus-visible:outline-white disabled:opacity-25 disabled:hover:scale-100 lg:h-14 lg:w-14">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d={back ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>
    </button>
  );
}

/** The place of the topic, soft and dark, with dust in the light. */
function Backdrop({ topic, open }: { topic: GuideTopic; open: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#1b1030]">
      <AnimatePresence initial={false}>
        <m.i key={topic.picture} initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1.03, transition: { duration: 0.7, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: 0.6 } }} className={`absolute inset-[-2%] bg-cover bg-center ${open ? "" : "grayscale-[0.6]"}`} style={{ backgroundImage: url(topic.picture) }} />
      </AnimatePresence>
      <i className="absolute inset-0 bg-[linear-gradient(rgba(18,6,40,0.82),rgba(30,10,60,0.42)_38%,rgba(14,4,30,0.86))]" />
      <i className="ms-lamp absolute inset-0 bg-[radial-gradient(50%_70%_at_18%_60%,rgba(255,190,120,0.35),transparent_75%)]" />
      {[[6, 30], [15, 62], [27, 20], [46, 12], [64, 84], [83, 26], [94, 58], [72, 9]].map(([x, y], i) => <i key={x} className="ms-mote absolute block h-1.5 w-1.5 rounded-full bg-[#ffe6a6]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 1.1}s` }} />)}
    </div>
  );
}
