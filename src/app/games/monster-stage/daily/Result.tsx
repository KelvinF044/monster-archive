"use client";

import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getArchiveDay } from "../../daily-archive/clock";
import type { DailyCopy } from "../content/daily-copy";
import Confetti from "../fx/Confetti";
import { IconCheck, IconCopy, IconDownload, IconFlame, IconSparkle } from "../icons";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { shareOrDownload } from "../share-card";
import type { DailyExtra } from "./extra-copy";
import { MARK_LOOK, SPOT_LOOK, faceUrl, light } from "./look";
import { DAILY_SPOTS, DAILY_TRIES, givenOf, judge, shareGrid, timeLeft, type DailyPuzzle, type DailyRecord, type Guess } from "./rules";
import { DAILY_LINK, renderDailyCard } from "./share-image";
import { Lamp } from "./Stage";

/** The end of the day: the trio under the lights, how the player did, and the way to tell a friend without telling the answer. */
export default function Result({ puzzle, record, just, says, locale, copy: c, extra: x, fresh, onFresh, children }: {
  puzzle: DailyPuzzle; record: DailyRecord;
  /** It ended now, on this screen: lights, confetti and focus. Coming back later is quiet. */
  just: boolean;
  says: string; locale: Locale; copy: DailyCopy; extra: DailyExtra; fresh: boolean; onFresh: () => void; children?: React.ReactNode;
}) {
  const won = record.done === "won", title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (just) title.current?.focus({ preventScroll: true }); }, [just]);
  const stats: [string, number, boolean?][] = [[c.stats.played, record.played], [c.stats.won, record.won], [c.stats.streak, record.streak, record.streak > 1], [c.stats.best, record.best]];
  const top = Math.max(1, ...record.spread);
  return (
    <div data-testid="daily-result" data-result={record.done} className="relative mx-auto grid w-full max-w-[34rem] gap-4 px-3 pb-4 md:max-w-[42rem] lg:h-full lg:max-w-[100rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-stretch lg:gap-10 lg:px-10 lg:pb-8">
      <section aria-label={c.answer} className="relative flex min-w-0 flex-col lg:min-h-0">
        <h2 ref={title} tabIndex={-1} className={`order-1 mt-1 text-balance text-center font-display font-normal leading-tight text-white outline-none [text-shadow:0_2px_12px_#0b0520,0_0_2.4rem_rgba(255,95,162,0.55)] lg:mt-4 ${says.length > 44 ? "text-[1.35rem] lg:text-[2.9rem]" : "text-[1.7rem] lg:text-6xl"}`}>{says}</h2>
        <div className="relative order-2 mt-2 grid h-[17rem] grid-cols-3 lg:mt-4 lg:h-auto lg:min-h-0 lg:flex-1">
          {puzzle.answer.map((who, i) => {
            const spot = DAILY_SPOTS[i], { colour, Icon } = SPOT_LOOK[spot], her = puzzle.candidates[who];
            return (
              <div key={spot} data-full="" data-lit={won ? "" : undefined} style={light(colour)} className="ms-daily-spot relative flex min-w-0 flex-col items-center justify-end">
                <span aria-hidden="true" className="ms-daily-beam" style={{ "--i": i } as React.CSSProperties} /><Lamp /><span aria-hidden="true" className="ms-daily-pool" />
                <span className={`absolute inset-x-0 bottom-12 flex items-end justify-center lg:bottom-20 ${i === 1 ? "top-3 z-[1]" : "top-9"}`}>
                  <m.img src={faceUrl(her.face, true)} alt="" draggable={false} initial={just ? { opacity: 0, y: 40 } : false} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: just ? 0.2 + i * 0.22 : 0 } }}
                    className="ms-daily-person h-full w-auto max-w-[128%] object-contain object-bottom" />
                </span>
                <span className="relative z-[2] w-full px-0.5 text-center">
                  <b className="block truncate font-display text-xl font-normal leading-tight text-white [text-shadow:0_2px_8px_#000] lg:text-4xl">{givenOf(her)}</b>
                  <span className="mt-0.5 inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8rem] font-bold text-[#190a2c] lg:px-4 lg:py-1 lg:text-lg" style={{ background: colour }}><Icon size={16} duo={false} strokeWidth={2.2} className="shrink-0" />{c.spot[spot]}</span>
                </span>
              </div>
            );
          })}
        </div>
        {won && just ? <Confetti originY={48} /> : null}
      </section>

      <section className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:justify-center lg:gap-5">
        <div className="flex items-stretch gap-3 rounded-2xl bg-[#140a26]/88 p-3 lg:gap-6 lg:p-6">
          <Grid guesses={record.guesses} answer={puzzle.answer} label={c.shareLine(puzzle.number, won ? record.guesses.length : null, DAILY_TRIES)} marks={c.mark} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-4xl leading-none text-[#fff2a8] tabular-nums lg:text-7xl">{won ? record.guesses.length : "X"}<span className="text-xl text-zinc-300 lg:text-4xl">/{DAILY_TRIES}</span></p>
            <p className="mt-0.5 text-[0.82rem] font-semibold text-zinc-200 lg:text-lg">{c.title} {c.number(puzzle.number)}</p>
            <ol className="mt-2 space-y-1" aria-label={x.tries}>
              {record.spread.map((n, i) => {
                const mine = won && i === record.guesses.length - 1;
                return (
                  <li key={i} className="flex items-center gap-1.5 text-xs font-bold tabular-nums text-zinc-200 lg:text-base">
                    <span className="w-3 shrink-0">{i + 1}</span>
                    <span className="h-3.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/10 lg:h-5"><m.i initial={just ? { scaleX: 0 } : false} animate={{ scaleX: 1, transition: { duration: 0.5, delay: 0.2 } }} className={`block h-full origin-left rounded-full ${mine ? "bg-[#34d27f]" : "bg-[#8b7ab8]"}`} style={{ width: n ? `${Math.max(12, (100 * n) / top)}%` : "0%" }} /></span>
                    <span className="w-4 shrink-0 text-right">{n}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <dl className="grid grid-cols-4 gap-2 lg:gap-3">
          {stats.map(([label, n, hot]) => (
            <div key={label} className={`flex flex-col-reverse justify-end rounded-xl px-1 py-2 text-center lg:py-3 ${hot ? "bg-[#ff7a2e] text-[#260b00]" : "bg-[#140a26]/88 text-white"}`}>
              <dt className={`text-[0.75rem] font-semibold leading-tight lg:text-base ${hot ? "" : "text-zinc-200"}`}>{label}</dt>
              <dd className="flex items-center justify-center gap-0.5 font-display text-2xl leading-none tabular-nums lg:text-5xl">{hot ? <IconFlame size={20} className="lg:h-8 lg:w-8" /> : null}{n}</dd>
            </div>
          ))}
        </dl>
        <Share puzzle={puzzle} record={record} locale={locale} copy={c} extra={x} />
        <div className="flex items-center gap-3 rounded-2xl bg-[#140a26]/88 p-2.5 lg:p-4">
          <Portrait look="mentor" className="h-12 w-12 shrink-0 rounded-full border-2 border-white/80 bg-violet-300 lg:h-16 lg:w-16" title="Han Seol" />
          {fresh ? (
            <button type="button" data-testid="daily-next" onClick={onFresh} className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#fff2a8] px-4 text-base font-bold text-[#3d2a00] hover:bg-white lg:text-xl"><IconSparkle size={20} />{x.freshAction}</button>
          ) : (
            <p className="min-w-0 text-[0.86rem] leading-snug text-zinc-200 lg:text-xl"><b className="block text-[0.98rem] tabular-nums text-white lg:text-2xl"><Countdown copy={c} /></b>{x.todayDone}</p>
          )}
        </div>
        {children}
      </section>
    </div>
  );
}

/** The tries as coloured squares with their signs, the same drawing that goes in the shared image. */
function Grid({ guesses, answer, label, marks }: { guesses: Guess[]; answer: Guess; label: string; marks: DailyCopy["mark"] }) {
  return (
    <div role="img" aria-label={`${label}. ${guesses.map((g) => judge(answer, g).map((k) => marks[k]).join(", ")).join("; ")}`} className="grid shrink-0 content-center gap-1 lg:gap-2">
      {guesses.map((g, n) => <span key={n} className="flex gap-1 lg:gap-2">{judge(answer, g).map((k, i) => { const l = MARK_LOOK[k]; return <i key={i} className={`grid h-7 w-7 place-items-center rounded-md lg:h-12 lg:w-12 lg:rounded-xl ${l.chip}`}><l.Icon size={18} strokeWidth={3} className="lg:h-8 lg:w-8" /></i>; })}</span>)}
    </div>
  );
}

function Countdown({ copy: c }: { copy: DailyCopy }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  // The digits change every second: whoever listens to the page is not interrupted by it.
  return <span role="timer" aria-live="off" data-testid="daily-next">{c.next(timeLeft(getArchiveDay(now), now))}</span>;
}

function Share({ puzzle, record, locale, copy: c, extra: x }: { puzzle: DailyPuzzle; record: DailyRecord; locale: Locale; copy: DailyCopy; extra: DailyExtra }) {
  const [state, setState] = useState<"" | "image" | "copied">("");
  const tries = record.done === "won" ? record.guesses.length : null;
  const text = `${c.shareLine(puzzle.number, tries, DAILY_TRIES)}\n${shareGrid(record.guesses, puzzle.answer)}\n${DAILY_LINK}`;
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const share = async () => {
    setState("image");
    try {
      const blob = await renderDailyCard({ copy: c, extra: x, number: puzzle.number, tries, streak: record.streak, guesses: record.guesses, answer: puzzle.answer });
      await shareOrDownload(blob, locale, { name: `monster-stage-daily-${puzzle.number}.png`, text });
    } catch { /* no canvas or no permission: the text is still there to copy */ }
    setState("");
  };
  const copyIt = async () => {
    if (!(await copyText(text))) return;
    setState("copied");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(""), 2500);
  };
  return (
    <div className="grid grid-cols-2 gap-2 lg:gap-3">
      <button type="button" data-testid="daily-share" onClick={share} aria-disabled={state === "image"} className="flex min-h-13 items-center justify-center gap-2 rounded-full bg-[#ff2e88] px-3 text-base font-bold text-white shadow-[0_0.6rem_1.4rem_-0.4rem_rgba(255,46,136,0.8)] hover:bg-[#ff4d9b] lg:min-h-16 lg:text-xl">
        <IconDownload size={20} className="shrink-0" />{state === "image" ? x.preparing : c.share}
      </button>
      <button type="button" data-testid="daily-copy" onClick={copyIt} className="flex min-h-13 items-center justify-center gap-2 rounded-full border-2 border-white/70 bg-[#140a26]/88 px-3 text-base font-bold text-white hover:bg-white/15 lg:min-h-16 lg:text-xl">
        {state === "copied" ? <IconCheck size={20} strokeWidth={3} className="shrink-0 text-[#5df0a2]" /> : <IconCopy size={20} className="shrink-0" />}<span aria-live="polite">{state === "copied" ? c.copied : x.copyText}</span>
      </button>
    </div>
  );
}

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* old browser or no permission: the old way below */ }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.cssText = "position:fixed;opacity:0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}
