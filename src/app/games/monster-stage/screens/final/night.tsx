import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import { DEBUT_SIZE, RANKS, type Rank } from "../../engine";
import type { Expression } from "../../expressions";
import { FINAL_MIN, type FinalEntry } from "../../final";
import { EASE, SPRING } from "../../motion-tokens";
import { gradeOf, type EvalType } from "../../phase1";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";
import RankBadge from "../../ui/RankBadge";
import { BodyArt, Bust, TEACHER_NAME, reachOf, type ArtId, type Body } from "../scene/body";

/** Pieces of the night of the final evaluation (package P5): the panel with its plates, the climb to the debut line and the board. */

/** Where the debut line is, in points: always the one of the rules. */
export const LINE = Array.from({ length: 101 }, (_, n) => n).find((n) => RANKS.indexOf(gradeOf(n)) >= RANKS.indexOf(FINAL_MIN)) ?? 42;
const TOP = 84;
export const INK = "#160c28";
/** How a grade feels. */
export const FELT: Record<Rank, Expression> = { SS: "excited", S: "excited", A: "excited", B: "happy", C: "normal", D: "sad" };
export const TONE: Record<Rank, string> = { SS: "#ffe27a", S: "#ffd23d", A: "#ff9fd0", B: "#9fd8ff", C: "#c4f0d3", D: "#e0d6ee" };

export type Judge = { id: ArtId; type: EvalType; name: string; tone: string };
export const JUDGES: Judge[] = [
  { id: "vocal", type: "vocal", name: TEACHER_NAME.vocal, tone: "#0f766e" }, { id: "mentor", type: "free", name: "Han Seol", tone: "#8a4b00" },
  { id: "dance", type: "dance", name: TEACHER_NAME.dance, tone: "#b4361e" }, { id: "rap", type: "rap", name: TEACHER_NAME.rap, tone: "#15803d" },
];
const bodyOf = (j: Judge): Body => ({ key: j.id, name: j.name, art: j.id as "mentor", tag: j.tone });

/** Each one has an opinion, and the four plates always make exactly the score. */
const OPINIONS = [[2, -1, 1, -2], [-3, 2, 0, 1], [1, 3, -2, -2], [0, -2, 4, -2], [-1, 1, -3, 3], [3, 0, -1, -2]];
export function platesOf(score: number, k: number): number[] {
  const o = OPINIONS[k % OPINIONS.length];
  return o.some((d) => score + d < 0 || score + d > 100) ? [score, score, score, score] : o.map((d) => score + d);
}

/** The panel at its table. `plates`: raised one after another, or null while they listen. `hush`: nobody looks at us. */
export function Panel({ plates, wait = 0, speaker, className = "" }: { plates: number[] | null; /** Seconds before the first plate. */ wait?: number; speaker?: EvalType; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute [container-type:size] ${className}`}>
      <i className="absolute inset-x-[-4%] bottom-0 h-[74%] bg-[radial-gradient(60%_100%_at_50%_100%,rgba(10,4,28,0.8),transparent)]" />
      {JUDGES.map((j, i) => {
        const body = bodyOf(j), talks = speaker === j.type, h = "min(19cqh, 7.6cqw)";
        return (
          <span key={j.id} className="absolute inset-y-0 overflow-hidden [container-type:size]" style={{ left: `${i * 25}%`, width: "25%" }}>
            <span className="absolute block transition-[filter] duration-300" style={{ "--h": h.replace("7.6cqw", "30cqw"), left: "50%", top: `max(37cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))`, filter: talks || !plates ? "drop-shadow(0 0 0.5rem rgba(20,6,50,0.7))" : "brightness(0.72)" } as CSSProperties}>
              <span className={`block ${talks ? "ms-breathe" : ""}`}><BodyArt body={body} /></span>
            </span>
            {plates ? (
              <m.span key={plates[i]} initial={{ y: "115%", rotate: i % 2 ? 9 : -9 }} animate={{ y: 0, rotate: i % 2 ? 3 : -3, transition: { ...SPRING.pop, delay: wait + i * 0.13 } }} className="absolute bottom-[14cqh] left-1/2 block h-[37cqh] w-[min(56cqw,40cqh)] -translate-x-1/2">
                <i className="absolute bottom-[-30%] left-1/2 h-[60%] w-[12%] -translate-x-1/2 rounded-b-md border-[2px] border-[#160c28] bg-[#c98a4b]" />
                <b className="absolute inset-x-0 top-0 grid h-[86%] place-items-center rounded-[24%] border-[3px] border-[#160c28] bg-[linear-gradient(#fff,#ffeef6)] font-display text-[23cqh] font-normal leading-none text-[#26123d] shadow-[0_0.25rem_0_#160c28]" style={{ boxShadow: talks ? `inset 0 0 0 0.22rem ${j.tone}, 0 0.25rem 0 ${INK}` : undefined }}>{plates[i]}</b>
              </m.span>
            ) : null}
          </span>
        );
      })}
      {/* The table. */}
      <span className="absolute inset-x-[-1%] bottom-0 grid h-[21cqh] grid-cols-4 items-center rounded-t-lg border-x-[3px] border-t-[3px] border-[#160c28] bg-[linear-gradient(#8a5a3c,#4f2f2c_34%,#33203a)] shadow-[inset_0_3px_0_#d79a6a]">
        {JUDGES.map((j) => <span key={j.id} className="mx-auto max-w-full truncate rounded-md border-2 border-[#160c28] px-1.5 text-[0.68rem] font-extrabold leading-[1.45] text-white lg:px-3 lg:text-base" style={{ background: j.tone }}>{j.name}</span>)}
      </span>
    </div>
  );
}

/** The climb: points of the group, up on a computer, to the right on a phone. The line of the debut never moves. */
export function Climb({ points, over, gain, locale, instant }: { points: number; over: boolean; /** What this moment brought. */ gain: number; locale: Locale; instant: boolean }) {
  const c = getP5Copy(locale).final, x = getP5ExtraCopy(locale).final, pct = Math.min(100, (points / TOP) * 100), line = (LINE / TOP) * 100, left = Math.max(0, Math.ceil(LINE - points));
  const move = { duration: instant ? 0 : 0.9, ease: EASE.out } as const;
  return (
    <div data-testid="final-climb" data-points={Math.round(points)} className="relative flex gap-2 rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 p-2 shadow-[0_4px_0_#160c28] max-lg:flex-col lg:h-full lg:w-[18rem] lg:flex-col lg:gap-3 lg:rounded-[1.6rem] lg:p-5">
      <p className="flex items-baseline justify-between gap-2 lg:block">
        <span className="text-xs font-extrabold text-[#ffc6de] lg:block lg:text-lg">{x.points}</span>
        <span className="flex items-baseline gap-2 lg:mt-1 lg:block"><b className="font-display text-2xl font-normal leading-none text-white tabular-nums lg:text-[4.2rem]">{Math.round(points)}</b>
          <span className={`text-xs font-extrabold lg:mt-1 lg:block lg:text-lg ${over ? "text-[#8ff0ae]" : "text-[#ffe27a]"}`}>{over ? x.over : x.needs(left)}</span></span>
      </p>
      {/* Phone. */}
      <span aria-hidden="true" className="relative mb-4 block h-5 rounded-full border-[3px] border-[#160c28] bg-[#0c0520] lg:hidden">
        <span className="absolute inset-0 overflow-hidden rounded-full"><m.i className="absolute inset-0 origin-left" initial={false} animate={{ scaleX: pct / 100 }} transition={move} style={{ background: over ? "linear-gradient(90deg,#ff5fa2,#ffd23d 60%,#7ef0a4)" : "linear-gradient(90deg,#7c5cff,#ff5fa2)" }} /></span>
        <i className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded bg-white shadow-[0_0_0_2px_#160c28]" style={{ left: `${line}%` }} /><span className="absolute top-[calc(100%+0.3rem)] w-max -translate-x-1/2 text-[0.7rem] font-extrabold leading-none text-white" style={{ left: `${line}%` }}>{c.line}</span>
      </span>
      {/* Computer. */}
      <span aria-hidden="true" className="relative hidden min-h-0 flex-1 lg:block">
        <span className="absolute inset-y-0 left-0 w-[4.6rem] overflow-hidden rounded-[1.4rem] border-4 border-[#160c28] bg-[#0c0520]">
          <m.i className="absolute inset-0 origin-bottom" initial={false} animate={{ scaleY: pct / 100 }} transition={move} style={{ background: over ? "linear-gradient(0deg,#ff5fa2,#ffd23d 60%,#7ef0a4)" : "linear-gradient(0deg,#7c5cff,#ff5fa2)" }} />
          <i className="absolute inset-y-0 left-[18%] w-[14%] rounded-full bg-white/20" />
        </span>
        {RANKS.slice(1).map((r) => { const at = Array.from({ length: 101 }, (_, n) => n).find((n) => gradeOf(n) === r) ?? 0, main = r === FINAL_MIN; return (
          <span key={r} className="absolute left-0 flex w-full translate-y-1/2 items-center gap-2" style={{ bottom: `${(at / TOP) * 100}%` }}><i className={`block rounded ${main ? "h-1.5 w-[5.4rem] -translate-x-[0.4rem] bg-white shadow-[0_0_0_2px_#160c28,0_0_1rem_#fff]" : "h-0.5 w-[4.6rem] bg-white/35"}`} />{main ? <b className="font-display text-lg font-normal leading-tight text-white">{c.line}</b> : <span className="text-base font-extrabold text-white/75">{r}</span>}</span>
        ); })}
        {gain > 0 ? <m.b key={`${points}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: instant ? 0 : 0.4 } }} className="absolute left-0 w-[4.6rem] translate-y-[120%] text-center text-[1.4rem] leading-none [text-shadow:0_2px_0_#fff8] font-black text-[#26123d]" style={{ bottom: `${pct}%` }}>+{gain.toLocaleString(locale, { maximumFractionDigits: 1 })}</m.b> : null}
      </span>
    </div>
  );
}

/** The board: everybody, from the first place, still in the dark until she is called. A row of faces on a phone. */
export function Board({ entries, shown, current, locale }: { entries: FinalEntry[]; /** How many were told, from the last place. */ shown: number; current: string | null; locale: Locale }) {
  const x = getP5ExtraCopy(locale).final, told = (e: FinalEntry) => e.place > entries.length - shown;
  return (
    <ol className="flex justify-between gap-0.5 lg:h-full lg:w-[21rem] lg:flex-col lg:justify-start lg:gap-1.5 lg:rounded-[1.6rem] lg:border-[3px] lg:border-[#160c28] lg:bg-[#1b0f33]/92 lg:p-4 lg:shadow-[0_4px_0_#160c28]">
      {entries.map((e) => {
        const open = told(e), out = e.place > DEBUT_SIZE;
        return (
          <li key={e.id} data-testid="final-entry" data-place={e.place} data-told={open} className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 lg:min-h-0 lg:max-h-[4.4rem] lg:flex-row lg:gap-2.5 lg:rounded-2xl lg:px-2.5 ${e.place === DEBUT_SIZE + 1 ? "max-lg:border-l-2 max-lg:border-dashed max-lg:border-white/50 max-lg:pl-0.5 lg:relative lg:mt-5" : ""} ${open ? "lg:bg-white/10" : "lg:bg-white/5"} ${current === e.id ? "lg:shadow-[inset_0_0_0_3px_#ffe27a]" : ""}`}>
            {e.place === DEBUT_SIZE + 1 ? <span className="absolute -top-5 left-0 hidden w-full border-t-2 border-dashed border-white/40 pt-0.5 text-center text-xs font-bold text-white/80 lg:block">{x.onlySeven}</span> : null}
            <b className="hidden w-5 shrink-0 text-center font-display text-2xl font-normal text-[#ffe27a] lg:block">{e.place}</b>
            <span className={`relative block aspect-square w-full max-w-[2.7rem] shrink-0 overflow-hidden rounded-full border-[3px] lg:w-[2.9rem] lg:max-w-none ${out ? "opacity-80" : ""}`} style={{ borderColor: open ? TONE[e.grade] : "rgba(255,255,255,0.25)" }}>
              {open ? <m.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, transition: SPRING.pop }} className="absolute inset-0 block"><Bust body={{ key: e.id, name: e.name, face: e.face, tag: "" }} expression={FELT[e.grade]} half={36} y={52} className="h-full w-full bg-[linear-gradient(#ffd3e6,#cdb8ff)]" /></m.span>
                : <span className="absolute inset-0 grid place-items-center bg-[#2a1a4a] font-display text-base font-normal text-white/70">{e.place}</span>}
            </span>
            <span className="sr-only lg:not-sr-only lg:min-w-0 lg:flex-1 lg:truncate lg:text-[1.05rem] lg:font-bold lg:text-white">{open ? e.name : "···"}</span>
            {open ? <span className="text-[0.72rem] font-extrabold leading-none text-white tabular-nums lg:text-xl">{e.score}</span> : <span aria-hidden="true" className="text-[0.72rem] leading-none text-white/50 lg:hidden">·</span>}
            {open ? <span className="max-lg:hidden"><RankBadge rank={e.grade} /></span> : null}
          </li>
        );
      })}
    </ol>
  );
}
