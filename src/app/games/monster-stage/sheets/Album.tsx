"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getMemoryText } from "../content/memories-copy";
import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { IconDownload } from "../icons";
import { MEMORY_IDS, seeMemories, type Memory, type MemoryId } from "../memories";
import { captionOf } from "../memories/caption";
import { HAND } from "../memories/hand";
import MemoryPhoto from "../memories/MemoryPhoto";
import { renderMemory } from "../memories/save-image";
import { sceneOf } from "../memories/scenes";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { shortName } from "../phone";
import { useSfx } from "../sfx/useSfx";
import { shareOrDownload } from "../share-card";
import { getP3ExtraCopy } from "./p3-extra-copy";
import { getP4ExtraCopy } from "./p4-extra-copy";
import { ChatFace } from "./phone/Face";
import SheetFrame, { SheetHead } from "./SheetFrame";

/** The first 15 belong to Fase 0, the next 11 to Fase 1, the last 5 to the road to the debut (package P4). */
const CHAPTERS: readonly (readonly MemoryId[])[] = [MEMORY_IDS.slice(0, 15), MEMORY_IDS.slice(15, 26), MEMORY_IDS.slice(26)];
const TABS = ["bg-[#c22a78]", "bg-[#6b46c9]", "bg-[#0f6f86]"];
/** An open book shows two pages with up to four photos each: 8 and 7 in the first chapter, 6 and 5 in the second, all 5 at once in the third. */
const SPREADS = CHAPTERS.flatMap((ids, chapter) => {
  const half = Math.ceil(ids.length / 2);
  return (ids.length < 7 ? [ids] : [ids.slice(0, half), ids.slice(half)]).map((list) => ({ chapter, pages: [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))] }));
});
const spreadOf = (id: MemoryId) => SPREADS.findIndex((s) => s.pages.some((ids) => ids.includes(id)));

const TURN = [-3, 2.2, 1.6, -2.4, 2.8, -1.6, -2, 3], TAPE = ["#ff8fc4", "#8bd8ff", "#ffe07a", "#b9a2ff", "#9be8b4"];
const PAPER: CSSProperties = { backgroundColor: "#f9eddb", backgroundImage: "radial-gradient(rgba(150,90,150,0.22) 1.1px, transparent 1.4px)", backgroundSize: "1.15rem 1.15rem" };

const WIDE = "(min-width: 1024px)";
const useWide = () => useSyncExternalStore((f) => { const q = window.matchMedia(WIDE); q.addEventListener("change", f); return () => q.removeEventListener("change", f); }, () => window.matchMedia(WIDE).matches, () => false);

/** The scrapbook of the agency, open on the desk: a book with pages to turn on a computer, one long page on a phone. */
export default function Album({ game, setGame, locale, first, onClose }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; first?: MemoryId; onClose: () => void;
}) {
  const c = getP3Copy(locale).album, x = getP3ExtraCopy(locale).album, wide = useWide();
  const { play } = useSfx();
  const list = game.memories ?? [], find = (id: MemoryId) => list.find((v) => v.id === id) ?? null;
  // "New" stays on while the album is open, even though the game already knows they were seen.
  const [fresh] = useState(() => new Set(list.filter((v) => !v.seen).map((v) => v.id)));
  const [open, setOpen] = useState<MemoryId | null>(first && find(first) ? first : null);
  const [[at, forward], setAt] = useState<[number, boolean]>(() => { const id = first ?? [...list].reverse().find((v) => !v.seen)?.id ?? list.at(-1)?.id; return [id ? Math.max(0, spreadOf(id)) : 0, true]; });
  const spread = SPREADS[at], scroller = useRef<HTMLDivElement>(null);
  const seen = useRef(() => {});
  useEffect(() => { seen.current = () => setGame(seeMemories(game)); });
  useEffect(() => { seen.current(); }, []);

  const go = (to: number) => { if (to === at || !SPREADS[to]) return; setAt([to, to > at]); play("tick"); scroller.current?.scrollTo({ top: 0 }); };
  const flip = useRef(go);
  useEffect(() => { flip.current = open ? () => {} : go; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") flip.current(at + 1); if (e.key === "ArrowLeft") flip.current(at - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at]);

  const cell = (id: MemoryId, i: number) => {
    const memory = find(id);
    return memory ? <Pasted key={id} memory={memory} locale={locale} i={i} fresh={fresh.has(id) ? c.fresh : null} onOpen={() => { setOpen(id); play("reveal"); }} /> : <Empty key={id} text={getMemoryText(locale, id).hint} label={c.locked} i={i} />;
  };
  const shown = open ? find(open) : null;
  const tabs = (
    <div role="group" aria-label={x.chapters} className="flex gap-1 lg:gap-2">
      {CHAPTERS.map((ids, i) => {
        const on = spread.chapter === i;
        return (
          <button key={i} type="button" data-testid={`album-chapter-${i}`} aria-pressed={on} onClick={() => go(SPREADS.findIndex((s) => s.chapter === i))}
            className={`${HAND} min-h-12 whitespace-nowrap rounded-t-xl px-2.5 pb-1.5 pt-1 text-[1.05rem] lg:pb-0 leading-none transition-transform lg:px-6 lg:text-2xl ${on ? "bg-[#f9eddb] text-[#3a2148]" : `translate-y-1 text-white hover:translate-y-0 ${TABS[i]}`}`}>
            {c.phase[i] ?? getP4ExtraCopy(locale).album.chapter} <span className="opacity-75 max-lg:mt-0.5 max-lg:block max-lg:text-[0.95rem]">{ids.filter(find).length}/{ids.length}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <SheetFrame id="album" label={c.title} onClose={shown ? () => setOpen(null) : onClose}>
      <Desk />
      <div inert={shown !== null} className="relative flex min-h-0 flex-1 flex-col">
        <SheetHead title={c.title} hint={c.hint} onClose={onClose}>
          <span data-testid="album-count" className="flex h-11 shrink-0 items-center rounded-full bg-black/65 px-3.5 text-sm font-bold tabular-nums text-[#ffe9a3] lg:h-12 lg:px-5 lg:text-lg">{c.count(list.length, MEMORY_IDS.length)}</span>
        </SheetHead>
        {wide ? (
          <div className="relative flex min-h-0 flex-1 items-center justify-center gap-4 px-5 pb-5 pt-2">
            <Turn label={x.previousPage} testId="album-previous" back off={at === 0} onClick={() => go(at - 1)} />
            <div className="flex h-full max-w-[100rem] flex-1 flex-col">
              <div className="ml-10">{tabs}</div>
              <div className="relative min-h-0 flex-1 rounded-[1rem] bg-[linear-gradient(100deg,#c22a78,#7a35c4_60%,#5b3bc0)] p-3 shadow-[0_2rem_4rem_rgba(10,2,25,0.75)] [perspective:160rem]">
                <div className="relative h-full overflow-hidden rounded-[0.5rem] shadow-[0_0_0_2px_#e6d3b8,0_0_0_5px_#fff7ea,0_0_0_7px_#dcc6a8]" style={PAPER}>
                  <AnimatePresence initial={false}>
                    <m.div key={at} className="absolute inset-0 grid grid-cols-2" style={PAPER}
                      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.18, delay: 0.24 } }} exit={{ opacity: 0, transition: { duration: 0.1, delay: 0.45 } }}>
                      {spread.pages.map((ids, p) => (
                        <div key={p} className={`relative grid min-h-0 min-w-0 grid-cols-2 grid-rows-2 gap-2 p-6 ${ids.length === 3 ? (p ? "[&>div:first-of-type]:col-span-2" : "[&>div:last-of-type]:col-span-2") : ids.length === 2 ? "[&>div]:col-span-2" : ""}`}>
                          <Doodles seed={at * 2 + p} />
                          {ids.map((id, i) => cell(id, i + p * 4))}
                        </div>
                      ))}
                    </m.div>
                  </AnimatePresence>
                  {/* The leaf that turns over the spine. */}
                  <AnimatePresence initial={false}>
                    <m.div key={`leaf-${at}`} aria-hidden="true" className={`pointer-events-none absolute inset-y-0 w-1/2 ${forward ? "right-0 origin-left" : "left-0 origin-right"}`} style={PAPER}
                      initial={{ rotateY: 0, opacity: 1 }} animate={{ rotateY: forward ? -178 : 178, opacity: [1, 1, 1, 0], transition: { duration: 0.62, ease: EASE.inOut } }} />
                  </AnimatePresence>
                  <i aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-28 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(90,40,80,0.10)_30%,rgba(70,25,65,0.42)_50%,rgba(90,40,80,0.10)_70%,transparent)]" />
                </div>
              </div>
              <p className="mt-2 text-center text-sm font-semibold text-zinc-200" aria-live="polite">{x.page(at + 1, SPREADS.length)}</p>
            </div>
            <Turn label={x.nextPage} testId="album-next" off={at === SPREADS.length - 1} onClick={() => go(at + 1)} />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-2 pt-3">
            {tabs}
            <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto rounded-t-lg shadow-[0_0_0_3px_#fff7ea]" style={PAPER}>
              <div className="relative grid grid-cols-2 gap-x-1 gap-y-3 px-2 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 [&>div:last-child:nth-child(odd)]:col-span-2 [&>div:last-child:nth-child(odd)]:mx-auto [&>div:last-child:nth-child(odd)]:w-1/2">{CHAPTERS[spread.chapter].map(cell)}</div>
            </div>
          </div>
        )}
      </div>
      <AnimatePresence>
        {shown ? <Large key="large" memory={shown} all={MEMORY_IDS.filter((id) => find(id))} game={game} locale={locale} onGo={(id) => { setOpen(id); setAt([spreadOf(id), true]); }} onBack={() => setOpen(null)} /> : null}
      </AnimatePresence>
    </SheetFrame>
  );
}

const Tape = ({ i, className = "" }: { i: number; className?: string }) => (
  <i aria-hidden="true" className={`absolute z-10 h-[1.15rem] w-[4.2rem] opacity-85 shadow-[0_1px_3px_rgba(60,20,70,0.3)] lg:h-6 lg:w-[5.6rem] ${className}`}
    style={{ backgroundColor: TAPE[i % TAPE.length], backgroundImage: i % 2 ? "radial-gradient(rgba(255,255,255,0.75) 22%, transparent 26%)" : "repeating-linear-gradient(115deg, rgba(255,255,255,0.45) 0 5px, transparent 5px 12px)", backgroundSize: i % 2 ? "0.7rem 0.7rem" : undefined, clipPath: "polygon(0 0,3% 25%,0 50%,3% 75%,0 100%,100% 100%,97% 75%,100% 50%,97% 25%,100% 0)" }} />
);

/** A photo on the page: as big as its place allows, whatever its shape. */
function Pasted({ memory, locale, i, fresh, onOpen }: { memory: Memory; locale: Locale; i: number; fresh: string | null; onOpen: () => void }) {
  const ratio = (sceneOf(memory).h / 1000) * 0.9 + 0.05;
  return (
    <div className="grid min-h-0 min-w-0 place-items-center lg:[container-type:size]">
      <m.button type="button" data-testid="album-photo" data-memory={memory.id} onClick={onOpen}
        initial={false} animate={{ rotate: TURN[i % 8] }} whileHover={{ rotate: 0, scale: 1.05, zIndex: 5, transition: SPRING.pop }} whileFocus={{ rotate: 0, scale: 1.05 }} whileTap={{ scale: 0.97 }}
        className="relative block w-[94%] rounded-[0.2rem] outline-offset-4 focus-visible:outline-3 focus-visible:outline-[#d81b78] lg:w-[var(--w)]" style={{ "--w": `min(90cqw, calc((95cqh - 3.4rem) / ${ratio.toFixed(3)}))` } as CSSProperties}>
        <MemoryPhoto memory={memory} locale={locale} />
        <Tape i={i} className={i % 3 === 0 ? "-left-3 -top-1.5 -rotate-[32deg]" : i % 3 === 1 ? "left-1/2 -top-2.5 -translate-x-1/2 rotate-2" : "-right-3 -top-1.5 rotate-[30deg]"} />
        {fresh ? <span className="absolute -right-2 bottom-8 z-10 rotate-6 rounded-full border-2 border-white bg-[#d81b78] px-2.5 py-0.5 text-xs font-extrabold text-white shadow-lg lg:text-sm">{fresh}</span> : null}
      </m.button>
    </div>
  );
}

/** A place kept for something that has not happened yet: pencil lines, somebody without a face, and a hint. */
function Empty({ text, label, i }: { text: string; label: string; i: number }) {
  return (
    <div data-testid="album-locked" className="grid min-h-0 min-w-0 place-items-center lg:[container-type:size]">
      <div className="relative flex aspect-[1/1.12] w-[88%] flex-col items-center justify-end overflow-hidden rounded-md border-[2.5px] border-dashed border-[#8a5f94]/55 bg-white/35 text-center lg:w-[min(80cqw,80cqh)]" style={{ rotate: `${TURN[(i + 3) % 8] * 0.6}deg` }}>
        <svg viewBox="0 0 200 224" aria-hidden="true" className="absolute inset-0 h-full w-full">
          <g fill="#8a5f94" opacity="0.26">
            {[<path key="long" d="M100 34c-38 0-50 27-50 62 0 32-6 62-12 84h124c-6-22-12-52-12-84 0-35-12-62-50-62Z" />,
              <g key="buns"><circle cx="56" cy="50" r="20" /><circle cx="144" cy="50" r="20" /><path d="M100 36c-36 0-48 24-47 52 1 20 6 30 12 38h70c6-8 11-18 12-38 1-28-11-52-47-52Z" /></g>,
              <path key="tail" d="M100 36c-36 0-48 24-47 54 1 18 6 28 12 34h70c5-5 9-13 11-25 20 14 20 46 8 68 34-20 38-84-4-98-9-21-25-33-50-33Z" />,
              <path key="bob" d="M100 34c-42 0-54 30-53 62 0 22 2 34 6 44h94c4-10 6-22 6-44 1-32-11-62-53-62Z" />][i % 4]}
          </g>
          <path d="M20 224c4-40 36-52 58-58 6-2 7-8 4-13-15-11-22-29-20-50 3-27 18-40 38-40s35 13 38 40c2 21-5 39-20 50-3 5-2 11 4 13 22 6 54 18 58 58" fill="#f4e6df" stroke="rgba(138,95,148,0.5)" strokeWidth="3" strokeLinecap="round" />
          <path d="M90 98c1-10 21-11 21 2 0 10-10 9-10 20M101 133v1" fill="none" stroke="rgba(138,95,148,0.7)" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <p className={`${HAND} relative w-full bg-[#f9eddb]/85 px-2 py-2 text-[1.1rem] leading-[1.05] text-[#5b3a68] lg:text-[1.35rem]`}><span className="sr-only">{label}. </span>{text}</p>
      </div>
    </div>
  );
}

/** Pen drawings in the corners of a page, never under a photo that can be touched. */
function Doodles({ seed }: { seed: number }) {
  const pen = ["#d81b78", "#6b46c9", "#1b7fb0", "#b9791a"][seed % 4];
  const draw: ReactNode[] = [
    <path key="s" d="M20 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" />, <path key="h" d="M20 34C-2 20 4 4 14 8c4 1 6 5 6 8 0-3 2-7 6-8 10-4 16 12-6 26Z" />,
    <path key="n" d="M12 30V8l18-4v21M12 30a5 4 0 1 1-10 0 5 4 0 0 1 10 0ZM30 25a5 4 0 1 1-10 0 5 4 0 0 1 10 0Z" />, <path key="w" d="M2 20q5-12 9 0t9 0 9 0 9 0" />, <path key="f" d="M20 20m-5 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0M20 15q-6-13 0-13t0 13M25 20q13-6 13 0t-13 0M20 25q6 13 0 13t0-13M15 20q-13 6-13 0t13 0" />,
  ];
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {["left-[48%] top-[47%]", seed % 2 ? "right-3 top-3" : "left-3 top-3", seed % 2 ? "right-4 bottom-3" : "left-4 bottom-3", "left-[47%] top-3"].map((at, i) => (
        <svg key={at} viewBox="0 0 40 40" className={`absolute h-9 w-9 opacity-60 ${at}`} style={{ rotate: `${((seed + i) * 37) % 40 - 20}deg` }} fill="none" stroke={pen} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{draw[(seed + i * 2) % draw.length]}</svg>
      ))}
    </span>
  );
}

function Turn({ label, testId, back = false, off, onClick }: { label: string; testId: string; back?: boolean; off: boolean; onClick: () => void }) {
  return (
    <button type="button" data-testid={testId} aria-label={label} title={label} disabled={off} onClick={onClick}
      className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-white/80 bg-[#d81b78] text-white shadow-xl transition-transform hover:scale-110 disabled:opacity-25 disabled:hover:scale-100">
      <Arrow back={back} />
    </button>
  );
}
const Arrow = ({ back = false }: { back?: boolean }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round"><path d={back ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>;

/** One photo in the hand, with what the manager wrote about it. */
function Large({ memory, all, game, locale, onGo, onBack }: { memory: Memory; all: MemoryId[]; game: GameState; locale: Locale; onGo: (id: MemoryId) => void; onBack: () => void }) {
  const c = getP3Copy(locale).album, x = getP3ExtraCopy(locale).album;
  const { title, caption, date } = captionOf(memory, game, locale), h = sceneOf(memory).h, i = all.indexOf(memory.id);
  const [save, setSave] = useState<{ id: MemoryId; is: "saving" | "saved" | "failed" } | null>(null);
  const state = save?.id === memory.id ? save.is : null, box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  const jump = useRef((step: number) => { void step; });
  useEffect(() => { jump.current = (step) => { const id = all[i + step]; if (id) onGo(id); }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") jump.current(1); if (e.key === "ArrowLeft") jump.current(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const download = async () => {
    setSave({ id: memory.id, is: "saving" });
    try {
      const done = await shareOrDownload(await renderMemory(memory, game, locale), locale, { name: `monster-stage-${memory.id}.png`, text: `${title} · ${game.agencyName}` });
      setSave(done === "cancelled" ? null : { id: memory.id, is: "saved" });
    } catch { setSave({ id: memory.id, is: "failed" }); }
  };
  const round = "grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-white/80 bg-[#d81b78] text-white shadow-xl disabled:opacity-25";
  return (
    <m.div ref={box} tabIndex={-1} data-testid="memory-view" data-memory={memory.id} role="group" aria-label={title} className="absolute inset-0 z-30 overflow-y-auto bg-[rgba(20,6,34,0.93)] outline-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.ui } }} exit={{ opacity: 0, transition: { duration: DUR.exit } }}>
      <button type="button" data-testid="memory-back" onClick={onBack} className="fixed left-3 top-3 z-10 flex h-11 items-center gap-1.5 rounded-full border border-white/40 bg-black/70 pl-2.5 pr-4 text-sm font-bold text-white hover:bg-black lg:left-6 lg:top-6 lg:h-12"><Arrow back />{x.back}</button>
      <div className="flex min-h-full flex-col items-center justify-center gap-4 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[4.5rem] lg:flex-row lg:gap-10 lg:px-24 lg:py-10">
        <m.div key={memory.id} initial={{ opacity: 0, scale: 0.86, rotate: 5 }} animate={{ opacity: 1, scale: 1, rotate: -1.4, transition: SPRING.modal }} className="relative w-full shrink-0 bg-[#fffdf8] p-2.5 shadow-[0_2rem_4rem_rgba(0,0,0,0.6)] lg:w-[var(--w)] lg:p-4"
          style={{ "--w": `min(54vw, calc(80dvh * ${(1000 / h).toFixed(3)}))`, maxWidth: `calc(58dvh * ${(1000 / h).toFixed(3)} + 1.25rem)` } as CSSProperties}>
          <MemoryPhoto memory={memory} locale={locale} size="large" />
          <Tape i={0} className="-left-5 -top-2 -rotate-[34deg]" /><Tape i={1} className="-right-5 -top-2 rotate-[32deg]" />
        </m.div>
        <m.div key={`note-${memory.id}`} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.12 } }} className="relative w-full max-w-[30rem] rounded-[0.3rem] px-5 pb-5 pt-5 text-[#3a2148] shadow-[0_1.2rem_2.6rem_rgba(0,0,0,0.5)] lg:rotate-1 lg:px-8 lg:pb-7 lg:pt-8" style={PAPER}>
          <Tape i={3} className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
          <h3 className={`${HAND} text-[2.1rem] leading-none lg:text-[3rem]`}>{title}</h3>
          <p className="mt-1 text-sm font-bold text-[#8a2a68]">{date}</p>
          <p data-testid="memory-caption" className={`${HAND} mt-3 text-[1.55rem] leading-[1.12] lg:text-[2rem]`}>{caption}</p>
          {memory.cast.length ? (
            <div className="mt-4"><p className="text-xs font-bold text-[#6d5078]">{x.inPhoto}</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5">{memory.cast.map((p, k) => <li key={p.id} className="flex items-center gap-1.5 text-sm font-bold"><ChatFace face={p.face} expression="normal" colour={TAPE[k % TAPE.length]} size="h-8 w-8" />{shortName(p.name)}</li>)}</ul></div>
          ) : null}
          <div className="mt-5 flex items-center gap-2.5">
            <button type="button" aria-label={c.previous} title={c.previous} data-testid="memory-previous" disabled={i <= 0} onClick={() => onGo(all[i - 1])} className={round}><Arrow back /></button>
            <button type="button" data-testid="memory-save" disabled={state === "saving"} onClick={() => void download()} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#3a2148] px-4 text-sm font-bold text-white hover:bg-[#54306a] lg:text-base"><IconDownload size={20} duo={false} /><span aria-live="polite">{state ? x[state] : c.save}</span></button>
            <button type="button" aria-label={c.next} title={c.next} data-testid="memory-next" disabled={i >= all.length - 1} onClick={() => onGo(all[i + 1])} className={round}><Arrow /></button>
          </div>
        </m.div>
      </div>
    </m.div>
  );
}

/** The manager's desk at the end of the day: the office behind, a lamp over the album, dust in the light. */
function Desk() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#2a1230]">
      <div className="absolute inset-0 scale-110 bg-cover bg-[50%_70%] blur-[5px]" style={{ backgroundImage: "url(/games/monster-stage/rooms/office-night.webp)" }} />
      <div className="absolute inset-0 bg-[radial-gradient(75%_80%_at_50%_30%,rgba(255,190,120,0.42),transparent_70%),linear-gradient(rgba(38,10,48,0.35),rgba(38,10,48,0.8))]" />
      {[[6, 30], [12, 62], [94, 26], [90, 70], [50, 8], [30, 6], [74, 5]].map(([x, y], i) => <i key={x} className="ms-twinkle absolute h-1.5 w-1.5 rounded-full bg-[#ffe6a6] shadow-[0_0_0.6rem_0.2rem_rgba(255,214,140,0.7)]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.8}s` }} />)}
    </div>
  );
}
