"use client";

import * as m from "motion/react-m";
import { useEffect, useRef } from "react";

import type { DailyCopy } from "../content/daily-copy";
import type { Copy } from "../ui/shared";
import { IconRap } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import type { DailyExtra } from "./extra-copy";
import { MARK_LOOK, SPOT_LOOK, faceUrl, light } from "./look";
import { DAILY_SPOTS, DAILY_TRIES, givenOf, judge, knownAbout, type DailyClue, type DailyPuzzle, type Guess } from "./rules";
import type { Picks } from "./Stage";

/** The five tries, side by side: one line per place, the marks with colour and sign. The column of now shows who is in the lights. */
export function Board({ puzzle, guesses, picks, over = false, copy: c, extra: x, className = "" }: {
  puzzle: DailyPuzzle; guesses: Guess[]; picks: Picks; over?: boolean; copy: DailyCopy; extra: DailyExtra; className?: string;
}) {
  return (
    <div role="group" aria-label={x.tries} className={`grid grid-cols-[1.4rem_repeat(5,minmax(0,1fr))] gap-x-1.5 gap-y-1 lg:gap-x-2 lg:gap-y-1.5 ${className}`}>
      <span className="flex flex-col gap-1 pt-5 lg:gap-1.5 lg:pt-7">
        {DAILY_SPOTS.map((spot) => { const { Icon, colour } = SPOT_LOOK[spot]; return <span key={spot} title={c.spot[spot]} className="grid h-7 place-items-center lg:h-11" style={{ color: colour }}><Icon size={19} duo={false} className="lg:h-6 lg:w-6" /></span>; })}
      </span>
      {Array.from({ length: DAILY_TRIES }, (_, n) => {
        const guess = guesses[n], now = !over && n === guesses.length, marks = guess ? judge(puzzle.answer, guess) : null;
        const words = guess && marks ? guess.map((who, i) => `${c.spot[DAILY_SPOTS[i]]}, ${puzzle.candidates[who].name}: ${c.mark[marks[i]]}`).join("; ") : "";
        return (
          <span key={n} role="img" data-testid={guess ? "daily-try" : undefined} data-marks={marks?.join(" ")} aria-label={guess ? x.said(c.try(n + 1, DAILY_TRIES), words) : x.open(n + 1)}
            className={`flex min-w-0 flex-col gap-1 rounded-xl lg:gap-1.5 ${now ? "bg-white/12 outline outline-2 outline-offset-1 outline-white/55" : ""}`}>
            <b className={`h-4 text-center text-xs leading-4 tabular-nums lg:h-5.5 lg:text-sm ${guess ? "text-white" : now ? "text-white" : "text-white/45"}`}>{n + 1}</b>
            {DAILY_SPOTS.map((spot, i) => {
              const who = guess ? guess[i] : now ? picks[i] : null, look = marks ? MARK_LOOK[marks[i]] : null;
              return (
                <m.span key={spot} initial={false} animate={look ? { rotateX: [90, 0] } : {}} transition={{ duration: DUR.panel, delay: i * 0.08, ease: EASE.out }}
                  className={`flex h-7 items-center justify-center gap-1 rounded-lg lg:h-11 lg:gap-1.5 ${look ? look.chip : now ? "border border-dashed border-white/60" : "border border-dashed border-white/20"}`}>
                  {who !== null && who !== undefined ? <Face face={puzzle.candidates[who].face} className="h-6 w-6 lg:h-9 lg:w-9" /> : null}
                  {look ? <look.Icon size={18} strokeWidth={3} className="shrink-0 lg:h-6 lg:w-6" /> : null}
                </m.span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
}

export function Face({ face, className = "" }: { face: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small local illustration
  return <img src={faceUrl(face)} alt="" draggable={false} className={`shrink-0 rounded-full bg-violet-200 object-cover object-[50%_18%] ${className}`} />;
}

/** Han Seol's sheet: the clues arrive one by one and none leaves. On phones what she thinks of the last try takes the place of the title. */
export function Notes({ puzzle, clues, says, copy: c, className = "" }: { puzzle: DailyPuzzle; clues: DailyClue[]; says: string | null; copy: DailyCopy; className?: string }) {
  return (
    <section aria-label={c.clueTitle} className={`ms-daily-paper -rotate-[0.6deg] rounded-md px-3 pb-2 pt-2 lg:px-5 lg:pb-4 lg:pt-3 ${className}`}>
      <div className="flex min-h-7 items-center gap-2">
        <Portrait look="mentor" className="h-8 w-8 shrink-0 rounded-full border-2 border-white bg-violet-300 shadow lg:hidden" title="Han Seol" />
        <h3 className={`font-display text-lg font-normal leading-7 text-[#5a2a86] lg:text-2xl ${says ? "max-lg:sr-only" : ""}`}>{c.clueTitle}</h3>
        {says ? <p key={says} className="ms-fade min-w-0 flex-1 text-balance py-0.5 text-[0.86rem] font-bold italic leading-tight text-[#b3135f] lg:hidden">{says}</p> : null}
      </div>
      <ol className="mt-0.5">
        {clues.map((clue, i) => (
          <m.li key={i} data-testid="daily-clue" initial={i ? { opacity: 0, x: -14, rotate: -1.5 } : false} animate={{ opacity: 1, x: 0, rotate: 0, transition: { ...SPRING.modal, delay: i ? 0.15 : 0 } }}
            className="flex gap-2 text-[0.86rem] font-semibold leading-[1.85rem] lg:text-lg lg:leading-[1.85rem]">
            <span aria-hidden="true" className="w-4 shrink-0 text-right font-display font-normal text-[#c2145f]">{i + 1}</span>
            <span className="min-w-0 leading-snug [padding-block:0.3rem]"><span className={i === clues.length - 1 ? "ms-daily-marker box-decoration-clone px-0.5" : ""}>{c.clue(clue, puzzle.candidates)}</span></span>
          </m.li>
        ))}
      </ol>
    </section>
  );
}

/** The six of today, with their number on the chest like in a real audition. */
export function Lineup({ puzzle, guesses, picks, hand, busy, copy: c, extra: x, game, onPick }: {
  puzzle: DailyPuzzle; guesses: Guess[]; picks: Picks; hand: number | null; busy: boolean; copy: DailyCopy; extra: DailyExtra; game: Copy; onPick: (who: number) => void;
}) {
  return (
    <ul aria-label={x.line} className="grid grid-cols-3 gap-2 lg:h-full lg:grid-cols-6 lg:gap-3">
      {puzzle.candidates.map((p, who) => {
        const at = picks.indexOf(who), spot = at < 0 ? null : DAILY_SPOTS[at], known = knownAbout(puzzle, guesses, who);
        const mark = known ? MARK_LOOK[known.mark] : null, place = spot ? SPOT_LOOK[spot] : null, held = hand === who && !spot;
        const label = [p.name, x.years(p.age), game.origins[p.origin], game.traitNames[p.trait], spot ? x.in(c.spot[spot]) : "", known ? `${c.mark[known.mark]}${known.spot ? ` (${c.spot[known.spot]})` : ""}` : ""].filter(Boolean).join(", ");
        return (
          <m.li key={who} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.05 * who } }} className="min-w-0">
            <button type="button" data-testid="daily-candidate" data-who={who} aria-pressed={spot !== null} aria-label={label} disabled={busy} onClick={() => onPick(who)} style={light(place?.colour ?? "#ffffff")}
              className={`group relative block h-[7.9rem] w-full overflow-hidden rounded-2xl bg-[#2a1b4a] text-left shadow-[0_0.6rem_1.2rem_-0.5rem_rgba(0,0,0,0.8)] transition-transform duration-150 hover:-translate-y-1 active:scale-[0.97] lg:h-full lg:min-h-[13rem] ${place ? "ring-[3px] ring-[var(--c)]" : held ? "-translate-y-1.5 ring-[3px] ring-white" : "ring-1 ring-white/25"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small local illustration */}
              <img src={faceUrl(p.face)} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover object-[50%_52%] lg:object-[50%_20%] transition-[filter,scale] duration-300 group-hover:scale-105 ${known?.mark === "out" ? "brightness-[0.55] saturate-[0.15]" : place ? "brightness-75" : ""}`} />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t from-[#0d0620] via-[#0d0620]/75 to-transparent" />
              <span aria-hidden="true" className="absolute left-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-[0.3rem] bg-white px-1 font-display text-sm leading-none text-[#2a1246] shadow lg:h-8 lg:min-w-8 lg:text-lg">{who + 1}</span>
              {place ? (
                <m.span aria-hidden="true" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: SPRING.pop }} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-[var(--c)] text-[#1a0b2e] shadow-lg lg:h-10 lg:w-10"><place.Icon size={18} duo={false} strokeWidth={2.2} className="lg:h-6 lg:w-6" /></m.span>
              ) : mark ? (
                <span aria-hidden="true" className={`absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full shadow-lg lg:h-9 lg:w-9 ${mark.chip}`}><mark.Icon size={17} strokeWidth={3} /></span>
              ) : null}
              <span aria-hidden="true" className="absolute inset-x-2 bottom-1.5 block lg:inset-x-3 lg:bottom-2.5">
                <span className="block truncate font-display text-[1.12rem] leading-tight text-white lg:text-2xl">{givenOf(p)}</span>
                <span className="block truncate text-[0.78rem] font-semibold leading-snug text-[#ffd9ea] lg:text-base">{p.age} · {game.origins[p.origin]}</span>
                <span className="block truncate text-[0.78rem] leading-snug text-zinc-100 lg:text-base">{game.traitNames[p.trait]}</span>
              </span>
            </button>
          </m.li>
        );
      })}
    </ul>
  );
}

/** First visit: three lines and a button. */
export function HowTo({ copy: c, onStart }: { copy: DailyCopy; onStart: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  const signs = [<IconRap key="0" size={24} />, <span key="1" className="flex gap-0.5">{(["right", "near", "out"] as const).map((k) => { const l = MARK_LOOK[k]; return <i key={k} className={`grid h-4.5 w-4.5 place-items-center rounded ${l.chip}`}><l.Icon size={13} strokeWidth={3.4} /></i>; })}</span>, <b key="2" className="font-display text-2xl font-normal">{DAILY_TRIES}</b>];
  return (
    <m.div data-testid="daily-how" role="dialog" aria-modal="true" aria-labelledby="daily-how-title" data-ms-m="" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.ui } }} exit={{ opacity: 0, transition: { duration: DUR.exit } }}
      onKeyDown={(e) => { if (e.key === "Tab") { e.preventDefault(); button.current?.focus(); } if (e.key === "Escape") { e.stopPropagation(); onStart(); } }}
      className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-[#08030f]/72 p-4">
      <m.div initial={{ y: 26, scale: 0.96 }} animate={{ y: 0, scale: 1, transition: SPRING.modal }} className="relative w-full max-w-[25rem] pt-32 lg:max-w-[32rem] lg:pt-44">
        <Portrait look="mentor" cutout crop="full" className="ms-daily-breath absolute left-1/2 top-0 h-44 w-auto -translate-x-1/2 object-contain lg:h-60" />
        <div className="ms-daily-paper rounded-lg px-5 pb-5 pt-4 lg:px-7 lg:pb-7">
          <h2 id="daily-how-title" className="font-display text-3xl font-normal text-[#5a2a86] lg:text-4xl">{c.how.title}</h2>
          <ol className="mt-1.5 space-y-2.5">
            {c.how.steps.map((text, i) => <li key={i} className="flex items-center gap-3 text-[0.95rem] font-semibold leading-snug lg:text-xl"><span aria-hidden="true" className="grid h-11 w-16 shrink-0 place-items-center rounded-lg bg-[#5a2a86] text-white">{signs[i]}</span><span>{text}</span></li>)}
          </ol>
          <button ref={button} type="button" data-testid="daily-start" onClick={onStart} className="mt-4 h-13 w-full rounded-full bg-[#e0246f] text-lg font-bold text-white shadow-lg hover:bg-[#f0377f] lg:text-xl">{c.how.start}</button>
        </div>
      </m.div>
    </m.div>
  );
}
