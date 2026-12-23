"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDailyCopy } from "../content/daily-copy";
import { getCopy } from "../copy";
import { prefersReducedMotion } from "../fx/reduced";
import { IconSparkle } from "../icons";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import "./daily.css";
import { getDailyExtra } from "./extra-copy";
import { Board, HowTo, Lineup, Notes } from "./Pieces";
import Result from "./Result";
import { DAILY_SPOTS, DAILY_TRIES, cluesShown, givenOf, judge, type Guess, type Mark } from "./rules";
import Stage, { type Picks } from "./Stage";
import { useDaily } from "./useDaily";

const EMPTY: Picks = [null, null, null];
/** Milliseconds: the hall goes dark, one light at a time, and a breath before Han Seol speaks. */
const REVEAL = { first: 520, each: 720, rest: 1150 } as const;
/** The same version for everybody on the same day and try. */
const version = <T,>(list: T[], n: number) => list[((n % list.length) + list.length) % list.length];

/**
 * The audition of the day: the hall, three lights and six candidates. `inside` = in a window of the agency (no
 * link to the game). `header` goes over the hall and gets the number of the audition. `day` opens another day, only for tests.
 */
export default function DailyGame({ locale, inside = false, day: fixed, header }: { locale: Locale; inside?: boolean; day?: string; header?: (badge: ReactNode) => ReactNode }) {
  const c = getDailyCopy(locale), x = getDailyExtra(locale), game = getCopy(locale);
  const { puzzle, record, fresh, open, send, learn } = useDaily(fixed);
  const { play } = useSfx();
  const [picks, setPicks] = useState<Picks>(EMPTY);
  /** Tapped last: she goes to the next free light that is tapped, or waits for a place when the three are taken. */
  const [hand, setHand] = useState<number | null>(null);
  const [reveal, setReveal] = useState<{ guess: Guess; marks: Mark[]; step: number } | null>(null);
  /** The day ended on this screen, so the end has lights and confetti. */
  const [just, setJust] = useState(false);
  const [said, setSaid] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  // While the lights turn, the board and the notes still show the moment before.
  const guesses = reveal ? record.guesses.slice(0, -1) : record.guesses;
  const over = record.done !== null && !reveal, clues = puzzle ? cluesShown(puzzle, { ...record, guesses, done: reveal ? null : record.done }) : [];
  const chosen = picks.filter((p) => p !== null).length, repeated = chosen === 3 && guesses.some((g) => g.every((who, i) => who === picks[i]));
  const ready = chosen === 3 && !repeated && !reveal && !over;
  const last = puzzle && guesses.length ? judge(puzzle.answer, guesses[guesses.length - 1]).filter((k) => k === "right").length : -1;
  const seed = (puzzle?.number ?? 0) + guesses.length;
  const thought = last >= 0 && last < 3 ? version(c.after[last], seed) : null;
  const how = puzzle !== null && !record.how && !record.guesses.length && !record.done;

  const place = (who: number, spot: number) => { setPicks((now) => now.map((p, i) => (i === spot ? who : p === who ? null : p))); setHand(who); };
  const takeOut = (who: number) => { setPicks((now) => now.map((p) => (p === who ? null : p))); setHand(null); };
  const onPick = (who: number) => {
    if (!puzzle || reveal) return;
    if (picks.includes(who)) { takeOut(who); return; }
    const free = picks.indexOf(null);
    if (free < 0) { setHand(hand === who ? null : who); setSaid(x.whose(givenOf(puzzle.candidates[who]))); return; }
    place(who, free);
    setSaid(`${puzzle.candidates[who].name} ${x.in(c.spot[DAILY_SPOTS[free]])}`);
  };
  const waiting = hand !== null && !picks.includes(hand);
  const onSpot = (spot: number) => {
    const there = picks[spot];
    if (hand !== null && (waiting || there === null)) { place(hand, spot); if (waiting) setHand(null); return; }
    if (there !== null) takeOut(there);
  };

  const submit = () => {
    if (!puzzle || !ready) return;
    const guess = picks as Guess, marks = judge(puzzle.answer, guess), still = prefersReducedMotion();
    setHand(null);
    setReveal({ guess, marks, step: still ? 3 : 0 });
    // Saved at once: closing the page in the middle of the lights does not give the try back.
    send(guess);
    scroller.current?.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  const finish = () => {
    if (!reveal || !puzzle) return;
    const { guess, marks } = reveal, done = record.done !== null;
    const places = guess.map((who, i) => `${c.spot[DAILY_SPOTS[i]]}, ${puzzle.candidates[who].name}: ${c.mark[marks[i]]}`).join("; ");
    const next = done ? null : puzzle.clues[record.guesses.length];
    setSaid([x.said(c.try(record.guesses.length, DAILY_TRIES), places), next ? x.newClue(c.clue(next, puzzle.candidates)) : ""].join(" "));
    // Who is in the right light stays there; the others go back to the line.
    setPicks(done ? EMPTY : guess.map((who, i) => (marks[i] === "right" ? who : null)));
    setReveal(null);
    if (done) { setJust(true); play(record.done === "won" ? "fanfare" : "week"); }
  };
  const end = useRef(finish);
  useEffect(() => { end.current = finish; });

  // One light at a time.
  const step = reveal?.step ?? -1, marks = reveal?.marks;
  useEffect(() => {
    if (step < 0 || !marks) return;
    if (step > 0) { const mark = marks[step - 1]; play(mark === "right" ? "hire" : mark === "near" ? "reveal" : "tick"); }
    const wait = step === 0 ? REVEAL.first : step < 3 ? REVEAL.each : REVEAL.rest;
    const timer = window.setTimeout(() => (step < 3 ? setReveal((r) => (r ? { ...r, step: r.step + 1 } : r)) : end.current()), wait);
    return () => window.clearTimeout(timer);
  }, [step, marks, play]);

  const openFresh = () => { if (!fresh) return; open(fresh); setPicks(EMPTY); setHand(null); setJust(false); setSaid(""); scroller.current?.scrollTo({ top: 0 }); };
  const button = repeated ? c.repeated : chosen < 3 ? c.missing(3 - chosen) : c.send;

  return (
    <section data-phase={reveal ? "reveal" : over ? "over" : "play"} data-day={puzzle?.day} aria-label={c.title} className="ms-daily relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#12081f] text-white">
      <Room over={over} won={record.done === "won"} />
      {header?.(puzzle ? <NumberTag text={c.number(puzzle.number)} /> : null)}
      <p className="sr-only" role="status">{said}</p>
      <div ref={scroller} data-testid="daily-scroll" className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        {/* The light of the last place is wider than a phone: cut here, so nothing scrolls sideways. */}
        <div className="flex min-h-full flex-col overflow-x-clip lg:h-full">
        {puzzle && over ? (
          <Result puzzle={puzzle} record={record} just={just} says={record.done === "won" ? version(c.won(record.guesses.length), puzzle.number) : version(c.lost, puzzle.number)}
            locale={locale} copy={c} extra={x} fresh={fresh !== null} onFresh={openFresh}>
            {inside ? null : <div className="lg:hidden"><PlayLink text={c.play} /></div>}
          </Result>
        ) : (
          <div className="mx-auto flex w-full max-w-[34rem] grow flex-col gap-2 px-3 pb-3 md:max-w-[42rem] lg:h-full lg:max-w-[118rem] lg:grid lg:grid-cols-[22rem_minmax(0,1fr)_25rem] lg:grid-rows-[minmax(0,1fr)_auto_minmax(0,15.5rem)] lg:gap-x-7 lg:gap-y-3 lg:px-7 lg:pb-6">
            {/* A tap on the stage while the lights turn shows everything at once. */}
            <div onClick={reveal ? finish : undefined} className="relative flex shrink-0 flex-col lg:col-start-2 lg:row-start-1 lg:min-h-0">
              <Stage puzzle={puzzle} picks={reveal ? reveal.guess : picks} marks={reveal ? reveal.marks.slice(0, reveal.step) : null} calling={waiting} copy={c} extra={x} onSpot={onSpot} />
            </div>
            <div data-quiet="" className="shrink-0 rounded-2xl bg-[#1a0d33]/88 p-1.5 pb-2 lg:col-start-3 lg:row-start-1 lg:self-center lg:p-4">
              {puzzle ? <Board puzzle={puzzle} guesses={guesses} picks={reveal ? reveal.guess : picks} copy={c} extra={x} /> : <div className="h-28" />}
            </div>
            <div data-quiet="" className="shrink-0 pt-1.5 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:flex lg:min-h-0 lg:flex-col lg:justify-between lg:pt-6">
              {puzzle ? <Notes puzzle={puzzle} clues={clues} says={thought} copy={c} /> : null}
              <Mentor says={thought ?? c.pitch} />
            </div>
            <div data-quiet="" className="shrink-0 lg:col-span-2 lg:col-start-2 lg:row-start-3 lg:min-h-0">
              {puzzle ? <Lineup puzzle={puzzle} guesses={guesses} picks={reveal ? reveal.guess : picks} hand={hand} busy={reveal !== null} copy={c} extra={x} game={game} onPick={onPick} /> : null}
            </div>
            {inside ? null : <div data-quiet="" className="order-last pb-1 lg:hidden"><PlayLink text={c.play} /></div>}
            <div className="sticky bottom-0 z-20 -mx-3 mt-auto bg-gradient-to-t from-[#0d0519] via-[#0d0519]/92 to-transparent px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:col-start-2 lg:row-start-2 lg:mx-auto lg:mt-0 lg:w-full lg:max-w-[34rem] lg:bg-none lg:p-0">
              {waiting && puzzle && hand !== null ? <p className="ms-fade mx-auto mb-1.5 w-fit text-balance rounded-2xl bg-[#fff2a8] px-4 py-1.5 text-center text-[0.86rem] font-semibold leading-tight text-[#3d2a00] shadow-lg lg:text-lg">{x.whose(givenOf(puzzle.candidates[hand]))}</p> : null}
              <button type="button" data-testid="daily-send" aria-disabled={!ready} onClick={submit}
                className={`flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full px-5 text-lg font-bold transition-[background-color,transform,color] duration-150 lg:min-h-15 lg:text-2xl ${ready ? "bg-[#ff2e88] text-white shadow-[0_0.6rem_1.6rem_-0.3rem_rgba(255,46,136,0.75)] hover:bg-[#ff4d9b] active:scale-[0.98]" : "bg-[#2b1d45] text-zinc-200"}`}>
                <span className="tabular-nums opacity-85">{Math.min(DAILY_TRIES, guesses.length + 1)}/{DAILY_TRIES}</span><i aria-hidden="true" className="h-5 w-px bg-current opacity-40" />{button}
              </button>
            </div>
          </div>
        )}
        </div>
      </div>
      {fresh && !over ? (
        <div role="status" className="relative z-20 flex shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5 bg-[#fff2a8] px-3 py-2 text-sm font-semibold text-[#3d2a00] lg:text-lg">
          {x.fresh}<button type="button" data-testid="daily-next" onClick={openFresh} disabled={reveal !== null} className="flex min-h-11 items-center gap-1.5 rounded-full bg-[#3d2a00] px-4 font-bold text-white"><IconSparkle size={18} />{x.freshAction}</button>
        </div>
      ) : null}
      <AnimatePresence>{how ? <HowTo key="how" copy={c} onStart={learn} /> : null}</AnimatePresence>
    </section>
  );
}

/** Number of the audition, on a paper tag like the ones of the candidates. */
function NumberTag({ text }: { text: string }) {
  return <span data-testid="daily-number" className="grid h-8 shrink-0 rotate-3 place-items-center whitespace-nowrap rounded-md border-t-[5px] border-[#ff2e88] bg-white px-2 font-display text-base leading-none text-[#2a1246] shadow-lg lg:h-12 lg:border-t-8 lg:px-3 lg:text-2xl">{text}</span>;
}

/** The audition hall; when the day is over, the stage of the trio. */
function Room({ over, won }: { over: boolean; won: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="ms-daily-room" style={{ backgroundImage: "url(/games/monster-stage/bg/hall.webp)" }} />
      <div className="ms-daily-room" data-off={over ? undefined : ""} style={{ backgroundImage: `url(/games/monster-stage/bg/${won ? "showcase" : "city"}.webp)`, backgroundPosition: "72% 30%" }} />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,8,42,0.8),rgba(24,8,48,0.22)_20%,rgba(24,8,48,0.3)_36%,rgba(18,7,36,0)_56%)] lg:bg-[linear-gradient(to_bottom,rgba(20,8,42,0.8),rgba(24,8,48,0.3)_24%,rgba(18,7,36,0.55)_60%,rgba(11,4,22,0.9))]" />
      <div className="ms-daily-dark" />
      {over ? null : [[12, 58, 0], [31, 44, 2.4], [52, 62, 5.1], [71, 40, 3.3], [86, 56, 6.8], [44, 34, 7.7]].map(([left, top, d]) => <i key={left} className="ms-daily-mote" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${-d}s` }} />)}
    </div>
  );
}

/** Han Seol by her notes, on computers: she waits, and thinks out loud after each try. */
function Mentor({ says }: { says: string }) {
  return (
    <div className="relative hidden min-h-0 flex-1 items-end lg:flex">
      <Portrait look="mentor" cutout crop="full" title="Han Seol" className="ms-daily-person ms-daily-breath -ml-4 h-[min(19rem,100%)] w-auto shrink-0 object-contain object-bottom" />
      <p key={says} className={`ms-fade absolute bottom-[min(13rem,68%)] left-[9.5rem] max-w-[12.5rem] rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 font-semibold leading-snug text-[#3a1a5e] shadow-xl ${says.length > 50 ? "text-base" : "text-lg"}`}>{says}</p>
    </div>
  );
}

function PlayLink({ text }: { text: string }) {
  return <Link href="/games/monster-stage" className="flex min-h-[max(3rem,44px)] items-center justify-center gap-2 rounded-full text-base font-bold text-[#ffc2dd] underline decoration-2 underline-offset-4 hover:text-white lg:text-xl">{text} ▸</Link>;
}
