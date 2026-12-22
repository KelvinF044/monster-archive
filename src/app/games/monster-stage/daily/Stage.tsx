"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import type { DailyCopy } from "../content/daily-copy";
import { SPRING } from "../motion-tokens";
import type { DailyExtra } from "./extra-copy";
import { MARK_LOOK, SPOT_LOOK, faceUrl, light } from "./look";
import { DAILY_SPOTS, givenOf, type DailyPuzzle, type Mark } from "./rules";

export type Picks = (number | null)[];

/** Three lights on the floor of the hall, one for each place. A light with somebody in it is a button to take her out; a free one takes who was tapped last. */
export default function Stage({ puzzle, picks, marks, calling, copy: c, extra: x, onSpot }: {
  puzzle: DailyPuzzle | null; picks: Picks;
  /** Answers already turned over, in order; null before a try is sent. */
  marks: Mark[] | null;
  /** Somebody waits for a place: the three lights ask for the choice. */
  calling: boolean; copy: DailyCopy; extra: DailyExtra; onSpot: (spot: number) => void;
}) {
  return (
    <div className="relative grid h-[12.6rem] grid-cols-3 lg:h-auto lg:min-h-0 lg:flex-1">
      {DAILY_SPOTS.map((spot, i) => {
        const { colour, Icon } = SPOT_LOOK[spot], who = picks[i], her = who === null || !puzzle ? null : puzzle.candidates[who], mark = marks?.[i];
        const look = mark ? MARK_LOOK[mark] : null, waiting = marks !== null && !mark;
        return (
          <button key={spot} type="button" data-testid={`daily-spot-${spot}`} data-who={who ?? undefined} onClick={() => onSpot(i)} disabled={!puzzle || marks !== null}
            data-full={her ? "" : undefined} data-lit={mark && mark !== "out" ? "" : undefined} data-dark={mark === "out" || waiting ? "" : undefined}
            aria-label={her ? `${c.spot[spot]}: ${her.name}. ${mark ? c.mark[mark] : x.takeOut(givenOf(her))}` : x.free(c.spot[spot])}
            style={light(look?.colour ?? colour)} className="ms-daily-spot group relative flex min-w-0 flex-col items-center justify-end rounded-2xl pb-1 disabled:cursor-default">
            <span aria-hidden="true" className="ms-daily-beam" style={{ "--i": i } as React.CSSProperties} />
            <Lamp />
            <span aria-hidden="true" className="ms-daily-pool" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-8 top-3 flex items-end justify-center lg:bottom-11">
              <AnimatePresence mode="popLayout" initial={false}>
                {her ? (
                  <m.span key={who} initial={{ opacity: 0, y: 26, scale: 0.92 }} animate={{ opacity: waiting ? 0.75 : 1, y: 0, scale: 1, transition: SPRING.pop }} exit={{ opacity: 0, y: 12, transition: { duration: 0.14 } }}
                    className="flex h-full max-w-full items-end justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element -- small local illustration, already loaded in her card */}
                    <img src={faceUrl(her.face, true)} alt="" draggable={false} style={{ "--i": i } as React.CSSProperties} className={`ms-daily-person ms-daily-breath h-full w-auto max-w-[118%] object-contain object-bottom transition-[filter] duration-300 ${mark === "out" ? "brightness-[0.45] saturate-50" : ""}`} />
                  </m.span>
                ) : (
                  <m.span key="free" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="mb-6 lg:mb-14">
                    <span className={`grid h-[4.6rem] w-[4.6rem] place-items-center rounded-full border-2 border-dashed bg-black/35 text-white lg:h-28 lg:w-28 ${calling || puzzle ? "ms-daily-call" : ""}`} style={{ borderColor: colour }}>
                      <Icon className="h-9 w-9 lg:h-14 lg:w-14" />
                    </span>
                  </m.span>
                )}
              </AnimatePresence>
            </span>
            {look && mark ? (
              <m.span initial={{ opacity: 0, scale: 1.7, rotate: -9 }} animate={{ opacity: 1, scale: 1, rotate: -3, transition: SPRING.pop }}
                className={`absolute bottom-10 z-10 flex max-w-[96%] items-center gap-1 rounded-lg px-2 py-1 text-left text-[0.78rem] font-bold leading-[1.1] shadow-xl lg:bottom-14 lg:gap-2 lg:px-3 lg:py-1.5 lg:text-lg ${look.chip}`}>
                <look.Icon size={20} strokeWidth={3} className="shrink-0" />{c.mark[mark]}
              </m.span>
            ) : null}
            <span className={`relative z-[1] flex max-w-full items-center gap-1.5 rounded-full border bg-[#0d0718]/90 px-2.5 py-1 text-[0.82rem] font-bold text-white transition-colors group-hover:bg-[#241440] lg:px-4 lg:py-1.5 lg:text-lg ${calling ? "ring-2 ring-white" : ""}`} style={{ borderColor: colour }}>
              <Icon size={17} duo={false} className="shrink-0" style={{ color: colour }} /><span className="truncate">{her ? givenOf(her) : c.spot[spot]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The lamp the beam comes from. */
export function Lamp({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 26" className={`absolute left-1/2 top-0 z-[1] h-5 -translate-x-1/2 lg:h-9 ${className}`}>
      <path d="M22 0h4v6h-4z" fill="#0a0612" /><path d="M13 5h22l5 14H8z" fill="#1b1230" stroke="#3b2c5c" strokeWidth="1.5" /><ellipse cx="24" cy="19.5" rx="16" ry="4.6" fill="var(--c)" /><ellipse cx="24" cy="19.5" rx="10" ry="2.6" fill="#fff" opacity="0.9" />
    </svg>
  );
}
