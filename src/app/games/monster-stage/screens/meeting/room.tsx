import * as m from "motion/react-m";
import { useEffect, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getMeetingCopy } from "../../content/meeting-copy";
import { debutWork } from "../../debut";
import type { GameState } from "../../engine";
import type { Expression } from "../../expressions";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconCheck } from "../../icons";
import { hallForecast, meetingOf } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { fanTones } from "../../road";
import { groupOf } from "../../sheets/debut/data";
import { ROWS, Seven, useWide, type Rows } from "../../sheets/debut/place";
import { NightFrame } from "../debut/night-parts";
import { GameArt, LetterArt, SongArt } from "./art";
import { getMeetingExtra } from "./extra-copy";
import HallScene, { clubOf, Curtain, type Hold, type Light } from "./hall";

/** What every part of the afternoon shares: the hall with its fans, the seven, the steps of the programme and the box at the bottom. */
export type PartProps = { game: GameState; setGame: (g: GameState) => void; locale: Locale };
export type PartId = "arrive" | "song" | "game" | "letter";

/** Seats that belong to the audience, in percent of the height: on a phone the box covers more of them. */
const BAND = { wide: 46, phone: 53 };
/** Where people stand on the stage: its lower edge is behind the heads of the last row. */
export const SLOT = "absolute inset-x-0 bottom-[45%] top-[13%] block lg:bottom-[36%] lg:left-[14%] lg:right-[14%] lg:top-[11%]";
const WIDE: Rows = [[24, 58, 1], [36, 34, 0.86], [90, 37, 0.86], [10, 37, 0.86], [76, 58, 1], [50, 60, 1.08], [64, 34, 0.86]];
const PHONE: Rows = ROWS.phone.map(([x, y, s]) => [x, y + 16, s]);
export const Group = ({ game, expression = "happy", className = "" }: { game: GameState; expression?: Expression; className?: string }) => { const wide = useWide(); return <Seven game={game} concept={debutWork(game).concept ?? "elegant"} rows={wide ? WIDE : PHONE} half={wide ? "min(14cqh, 5.8cqw)" : "min(12.5cqh, 11.5cqw)"} expression={expression} loose="all" className={`inset-0 ${className}`} />; };

/** The name of whoever is here today, written on the big screen. */
export const ScreenName = ({ game }: { game: GameState }) => { const club = clubOf(game), name = groupOf(game); return (
  <span className="absolute inset-x-[4%] top-[8%] block text-center font-display font-normal leading-[1.05] text-[#2a1636]"><b className="block truncate text-[26cqh] font-normal [paint-order:stroke_fill] [-webkit-text-stroke:2.6cqh_#fff]">{name}</b>{club && club !== name ? <b className="block truncate text-[15cqh] font-normal text-[#a3125a]">× {club}</b> : null}</span>
); };

export default function Room({ game, locale, part, state = "", light = "warm", hold, curtain, screen, stage, dock, over, data }: {
  game: GameState; locale: Locale; part: PartId; /** Changes with each question or paragraph, so the focus starts from it. */ state?: string; light?: Light; hold?: Hold; /** 0 closed, 1 open; left out, there is no curtain. */ curtain?: number; screen?: ReactNode; stage?: ReactNode; dock?: ReactNode; over?: ReactNode; data?: Record<`data-${string}`, string | number | undefined>;
}) {
  const c = getMeetingCopy(locale).day, x = getMeetingExtra(locale), wide = useWide(), [calm] = useState(prefersReducedMotion), { plan } = meetingOf(game)!, full = hallForecast(game, plan.hall).full, at = ["song", "game", "letter"].indexOf(part);
  // The button that was pressed is gone: whoever plays with the keyboard goes on from the room, not from the top of the page.
  useEffect(() => { if (document.activeElement === document.body) document.querySelector<HTMLElement>('[data-testid="meeting"]')?.focus({ preventScroll: true }); }, [state]);
  return (
    <NightFrame testId="meeting" part={part} label={`${c.title}${at < 0 ? "" : `: ${c.parts[part as "song"].name}`}`} data-state={state || undefined} {...data} className="bg-[#2a1848]">
      <HallScene hall={plan.hall} full={full} concept={debutWork(game).concept ?? null} tones={fanTones(game)} name={clubOf(game)} view={wide ? "wide" : "phone"} light={light} hold={hold} band={wide ? BAND.wide : BAND.phone} tall={wide ? 100 : 60} eye={wide ? undefined : { zoom: 1.12, drop: 0.02 }} screen={screen ?? <ScreenName game={game} />}>
        <span className={`${SLOT} z-[1]`}>{stage}</span>
        {curtain === undefined ? null : <span className="absolute inset-x-0 bottom-[40%] top-0 z-[2] block lg:bottom-[33%]"><Curtain open={curtain} fast={calm} /></span>}
      </HallScene>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 lg:px-6 lg:pt-5">
        <h1 className="min-w-0 rounded-xl border-[3px] border-[#160c28] bg-[#1b0f33]/90 px-3 py-1.5 font-display text-lg font-normal leading-tight shadow-[0_3px_0_#160c28] lg:px-5 lg:py-2 lg:text-3xl">{at < 0 ? c.title : c.parts[part as "song"].name}</h1>
        <ol aria-label={x.programme} className="flex shrink-0 gap-1.5 lg:gap-2.5">
          {([["song", <SongArt key="s" song={plan.song} className="h-[62%]" />], ["game", <GameArt key="g" game={plan.game} className="h-[62%]" />], ["letter", <LetterArt key="l" letter={plan.letter} className="h-[62%]" />]] as const).map(([id, art], i) => (
            <li key={id} aria-current={i === at ? "step" : undefined} className={`relative grid h-11 w-11 place-items-center rounded-full border-[3px] border-[#160c28] shadow-[0_3px_0_#160c28] lg:h-16 lg:w-16 ${i === at ? "bg-[#ffe27a]" : i < at ? "bg-[#d3f5e0]" : "bg-[#cdbfe6]"}`}><span className="sr-only">{c.parts[id].name}</span>{art}{i < at ? <span aria-hidden="true" className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-[#160c28] bg-[#23b26d] lg:h-7 lg:w-7"><IconCheck size={13} strokeWidth={3.6} /></span> : null}</li>
          ))}
        </ol>
      </header>
      {over}
      {dock ? <div className="absolute inset-x-3 bottom-[max(0.9rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-[62rem] lg:bottom-7">{dock}</div> : null}
    </NightFrame>
  );
}

/** The box at the bottom: paper with a coloured line, like the lines of the story. */
export const Dock = ({ children, color = "#e01b74", className = "" }: { children: ReactNode; color?: string; className?: string }) => (
  <m.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className={`relative rounded-[1.4rem] border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffeef4)] px-4 pb-3.5 pt-4 text-[#2a1636] shadow-[0_5px_0_#160c28,0_18px_40px_rgba(5,0,20,0.6)] lg:rounded-[2rem] lg:border-4 lg:px-8 lg:pb-6 lg:pt-7 ${className}`}><i aria-hidden="true" className="absolute inset-x-0 top-0 block h-1.5 rounded-t-[1.2rem] lg:h-2 lg:rounded-t-[1.7rem]" style={{ background: color }} />{children}</m.div>
);
export const MAIN = "flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-6 text-lg font-extrabold leading-tight text-white max-[359px]:px-3.5 max-[359px]:text-base shadow-[0_0.25rem_0_#160c28] transition-transform hover:-translate-y-0.5 hover:bg-[#f0338a] active:translate-y-0.5 active:shadow-none lg:min-h-[4.2rem] lg:px-10 lg:text-[1.55rem]";
export const SIDE = "flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-white px-5 text-base font-extrabold leading-tight max-[359px]:px-3 max-[359px]:text-[0.95rem] text-[#3a2266] shadow-[0_0.25rem_0_#160c28] transition-transform hover:-translate-y-0.5 hover:bg-[#f3ebfb] lg:min-h-[4.2rem] lg:px-8 lg:text-[1.35rem]";

/** The door of a part: what is going to happen and the two ways to do it. */
export function Door({ title, text, art, children }: { title: string; text: string; art: ReactNode; children: ReactNode }) {
  return (
    <Dock>
      <div className="flex items-center gap-3 lg:gap-6"><span aria-hidden="true" className="ms-float shrink-0">{art}</span><div className="min-w-0 flex-1"><h2 className="font-display text-2xl font-normal leading-tight text-[#a3125a] lg:text-[2.6rem]">{title}</h2><p className="text-[0.92rem] font-semibold leading-snug lg:text-[1.3rem]">{text}</p></div></div>
      <div className="mt-3 flex gap-2.5 [&>*]:min-w-0 [&>*]:flex-1 lg:mt-5 lg:gap-4">{children}</div>
    </Dock>
  );
}
