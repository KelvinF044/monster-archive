import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import { dateOf, type GameState } from "../../engine";
import { debutOf, finalGoals, nextFinalDay } from "../../final";
import { IconCheck, IconLock, IconSparkle } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { getP5ExtraCopy } from "../p5-extra-copy";
import { bgUrl } from "./IdeaSet";
import Person from "./person";

const dateText = (day: number, locale: Locale) => dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * The end of the road: the hall of the final evaluation. One spotlight for each goal, the sign counts the days, and
 * once the seven are chosen they stand there with the date of the debut (packages P4 and P5).
 */
export default function FinalStop({ game, locale, n }: { game: GameState; locale: Locale; n: number }) {
  const p5 = getP5Copy(locale), x = getP5ExtraCopy(locale).road, p = p5.goals, debut = debutOf(game), goals = finalGoals(game), met = goals.filter((g) => g.done).length;
  const days = nextFinalDay(game) - game.day, ready = !debut && met === goals.length, open = goals.find((g) => !g.done), lit = (i: number) => Boolean(debut) || goals[i].done;
  return (
    <m.li initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.05 * n } }} className="group/stop lg:h-full lg:min-w-0 lg:flex-[2.1_1_0%]">
      <div data-testid="road-final" data-state={debut ? "passed" : ready ? "ready" : "open"} className={`relative flex h-full w-full flex-col rounded-[1.1rem] border-4 border-[#160c28] bg-[#241345] text-left lg:rounded-b-none lg:rounded-t-[1.2rem] lg:border-b-0 ${ready || debut ? "shadow-[0_0_2.4rem_rgba(255,200,90,0.45)]" : "shadow-[0_0.9rem_1.8rem_rgba(6,0,20,0.55)]"}`}>
        <span aria-hidden="true" className="relative block h-[13.5rem] shrink-0 overflow-clip rounded-t-[0.85rem] border-b-4 border-[#160c28] bg-[#120a2c] [container-type:size] lg:h-auto lg:min-h-0 lg:flex-1">
          <i className={`absolute inset-0 bg-cover bg-[36%_60%] ${debut ? "brightness-110" : ready ? "" : "brightness-[0.62] saturate-[0.8]"}`} style={{ backgroundImage: bgUrl("hall") }} />
          {goals.map((g, i) => (
            <i key={g.id} className="absolute inset-y-0 block w-[34%] -translate-x-1/2" style={{ left: `${14 + i * 24}%`, opacity: lit(i) ? 1 : 0.1 }}>
              <i className={`absolute inset-0 origin-top bg-[linear-gradient(rgba(255,236,170,0.8),rgba(255,120,190,0.12)_80%,transparent)] [clip-path:polygon(44%_0,56%_0,92%_100%,8%_100%)] ${lit(i) ? "ms-softlight" : ""}`} style={{ rotate: `${(1.5 - i) * -7}deg`, animationDelay: `${-i * 0.8}s` }} />
            </i>
          ))}
          <i className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#160c28]/85 to-transparent" />
          {/* The lamps on the rail: one for each goal. */}
          <i className="absolute inset-x-0 top-0 block h-[3.5cqh] bg-[#160c28]" />
          {goals.map((g, i) => <svg key={g.id} viewBox="0 0 40 40" className="absolute top-[1.5cqh] w-[clamp(1.4rem,8cqw,2.6rem)] -translate-x-1/2" style={{ left: `${14 + i * 24}%`, rotate: `${(1.5 - i) * -7}deg` }}><path d="M8 4h24l5 22H3Z" fill="#3b2a66" stroke="#160c28" strokeWidth="5" strokeLinejoin="round" /><ellipse cx="20" cy="27" rx="16" ry="7" fill={lit(i) ? "#fff3b8" : "#5a4a80"} stroke="#160c28" strokeWidth="4" /></svg>)}
          {debut ? (
            <>
              {Array.from({ length: 16 }, (_, i) => <i key={i} className="ms-twinkle absolute block h-[2.2cqh] w-[1.3cqh]" style={{ left: `${(i * 61.8 + 4) % 98}%`, top: `${8 + ((i * 37) % 46)}%`, rotate: `${i * 47}deg`, background: ["#ffe27a", "#ff5fa2", "#7ad0ff", "#b394ff"][i % 4], animationDelay: `${-i * 0.4}s` }} />)}
              {debut.cast.map((c, i) => ({ c, i })).sort((a, b) => Math.abs(b.i - 3) - Math.abs(a.i - 3)).map(({ c, i }) => <Person key={c.id} face={c.face} expression={i % 2 ? "excited" : "happy"} x={11 + i * 13} y={58 - (3 - Math.abs(i - 3)) * 1.5} half="min(12cqh, 8.6cqw)" move="ms-breathe" />)}
            </>
          ) : (
            <span className="absolute left-1/2 top-[56%] block -translate-x-1/2 -translate-y-1/2 -rotate-2 rounded-2xl border-4 border-[#160c28] bg-[#fffaf2] px-[1.1em] py-[0.35em] text-center text-[#160c28] shadow-[0_0.4rem_0_#160c28]" style={{ fontSize: "clamp(0.8rem, 5cqh, 1.2rem)" }}>
              <b className={`block font-display text-[3.4em] font-normal leading-none ${ready ? "text-[#d3125f]" : ""}`}>{days === 0 ? <IconSparkle size="1em" duo={false} className="mx-auto" /> : days}</b>
              <span className="block font-extrabold leading-tight">{days === 0 ? x.ready : getP5ExtraCopy(locale).days(days).replace(/^\d+\s*/, "")}</span>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-col p-3.5 lg:min-h-[7.8rem] lg:flex-none lg:p-4">
          <span className="flex flex-wrap items-baseline gap-x-3"><b className="font-display text-xl font-normal leading-tight text-white lg:text-[1.55rem]">{debut ? p.passed : p.night(days)}</b>
            {debut ? <span className="text-sm font-semibold text-[#ffe9a3] lg:text-base">{x.passed(dateText(debut.date, locale))}</span> : null}</span>
          {debut ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">{debut.cast.map((c) => <li key={c.id} className="rounded-full border border-white/30 bg-[#3a2168] px-2.5 py-0.5 text-[0.8rem] font-semibold text-white lg:text-sm"><b className="text-[#ffe27a]">{shortName(c.name)}</b> · {p5.positions[c.position].name}</li>)}</ul>
          ) : (
            <>
              <ul className="mt-2 grid gap-1.5 xl:grid-cols-2">
                {goals.map((g) => (
                  <li key={g.id} data-goal={g.id} data-done={g.done || undefined} className={`relative flex min-h-9 items-center gap-2 lg:max-xl:min-h-7 lg:max-xl:text-xs overflow-clip rounded-xl border-2 px-2 py-1 text-[0.82rem] font-semibold leading-tight lg:text-sm ${g.done ? "border-emerald-300/70 bg-emerald-800 text-white" : "border-white/25 bg-[#160c30] text-zinc-100"}`}>
                    {g.done ? null : <i aria-hidden="true" className="absolute inset-0 origin-left bg-[#e01b74]/45" style={{ transform: `scaleX(${g.current / g.target})` } as CSSProperties} />}
                    <span className="relative grid size-6 shrink-0 place-items-center rounded-full border-2 border-white/80 lg:max-xl:size-5 bg-[#160c28]">{g.done ? <IconCheck size={14} strokeWidth={3.4} /> : <IconLock size={12} duo={false} />}</span>
                    <span className="relative min-w-0 flex-1">{p.items[g.id]}</span><b className="relative shrink-0 tabular-nums">{g.current}/{g.target}</b>
                  </li>
                ))}
              </ul>
              <span className={`mt-2 block text-[0.82rem] font-semibold leading-snug lg:text-sm ${ready ? "text-[#ffe27a]" : "text-zinc-200"}`}>{open ? p.missing[open.id](open.target - open.current) : p.ready}</span>
            </>
          )}
        </span>
        <span className="absolute -top-3 left-3 z-10 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 text-xs font-extrabold text-[#4a3000] lg:-top-4 lg:px-3 lg:py-1 lg:text-base">{debut ? x.stage : ready && days === 0 ? x.ready : x.place(met, goals.length)}</span>
      </div>
    </m.li>
  );
}
