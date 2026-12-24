import * as m from "motion/react-m";
import type { CSSProperties, ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../agency/fans";
import { getWallCopy } from "../content/fan-wall";
import { hypeName } from "../content/launch-copy";
import { getP4Copy } from "../content/p4-copy";
import { getRoadWindows, songSheet } from "../content/road-copy";
import type { GameState } from "../engine";
import { faceOf } from "../face";
import { IconCheck, IconLock, IconSparkle } from "../icons";
import { SPRING } from "../motion-tokens";
import { daysToEval, EVAL_GOAL } from "../phase1";
import { isDebuted } from "../launch";
import { shortName } from "../phone";
import { judged } from "../plot";
import { fandomReady, fanTones, groupNameFixed, HYPE_STEPS, hypeOf, hypeStep, isCooling, roadOf, songStep, VIDEO_GOAL, videoBlocked, videoInEdit, videosOut } from "../road";
import type { Copy } from "../ui/shared";
import { getP4ExtraCopy } from "./p4-extra-copy";
import { AgencyFacade, HallFacade, KioskFacade, RecordFacade, ScreensFacade, Van } from "./road/facades";
import FinalStop from "./road/FinalStop";
import { bgUrl } from "./road/IdeaSet";
import Said from "./road/Said";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** Hype 0 to 100 on the street, from the first lamp to the last meters. */
const at = (hype: number) => 5 + hype * 0.86;

/** The road to the debut: one street with six houses, and the hype is how far the van already went (package P4). */
export default function Road({ game, locale, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
}) {
  const p = getP4Copy(locale).road, x = getP4ExtraCopy(locale).road, road = roadOf(game), song = road.song, step = hypeStep(game), hype = hypeOf(game), tones = fanTones(game);
  const edit = videoInEdit(game), made = songStep(game), next = HYPE_STEPS[step + 1], cold = isCooling(game);
  const canFilm = game.trainees.some((t) => videoBlocked(game, t) === null), out = videosOut(game), evals = game.evals ?? [], days = daysToEval(game);
  // Who still has no video, for the dark screens.
  const videos = [...road.videos].sort((a, b) => Number(Boolean(b.out)) - Number(Boolean(a.out))), waiting = game.trainees.filter((t) => !road.videos.some((v) => v.who.id === t.id)).map((t) => faceOf(t.look));
  const readyFans = fandomReady(game), title = isDebuted(game) ? getWallCopy(locale).road : p.title;
  const stops: StopProps[] = [
    { id: "road-group", title: p.group, text: road.groupName ?? p.groupEmpty, cta: road.groupName ? p.change : p.go, ready: !road.groupName, done: groupNameFixed(game), onClick: groupNameFixed(game) ? undefined : () => onOpen({ id: "groupName" }), art: <AgencyFacade name={road.groupName} empty="? ? ?" />, tall: 0.86, size: 1 },
    { id: "road-video", title: p.videos, text: edit ? p.editing(shortName(edit.who.name), edit.outDay - game.day) : p.videosCount(Math.min(out, 99), VIDEO_GOAL), extra: edit ? p.videosCount(out, VIDEO_GOAL) : undefined, cta: p.go, ready: canFilm && out < VIDEO_GOAL, done: out >= VIDEO_GOAL, onClick: () => onOpen({ id: "film" }), art: <ScreensFacade videos={videos.slice(0, 7)} faces={waiting} />, tall: 0.94, size: 1.55 },
    { id: "road-song", title: p.song, text: song && made !== "free" ? `${p.songSteps[made]}${made === "recording" ? ` · ${getP4Copy(locale).studio.recording(song.readyDay - game.day)}` : ""}` : p.songSteps[made], extra: song ? `“${songSheet(locale, song.genre, song.theme, song.killing).title}”` : undefined, cta: p.go, ready: made === "ready" || made === "free", done: made === "out", onClick: () => onOpen(made === "studio" ? { id: "works", work: "studio" } : { id: "studio" }), art: <RecordFacade song={song} group={road.groupName ?? "?"} locale={locale} open={made !== "studio"} />, tall: 1, size: 1.1 },
    { id: "road-fandom", title: p.fandom, text: road.fandom?.name ?? (readyFans ? p.fandomReady : p.fandomEmpty), cta: p.go, ready: readyFans, done: Boolean(road.fandom), locked: !road.fandom && !readyFans, onClick: readyFans ? () => onOpen({ id: "fandom" }) : undefined, art: <KioskFacade tones={tones} open={Boolean(road.fandom) || readyFans} />, tall: 0.8, size: 1 },
    { id: "road-evals", title: p.evaluations, text: x.evals(Math.min(evals.length, 99), EVAL_GOAL), extra: !judged(game, game.day + days).length ? undefined : evals.length ? x.nextEval(days) : x.evalsNone, done: evals.length >= EVAL_GOAL, art: <HallFacade done={evals.length} goal={EVAL_GOAL} grade={evals.at(-1)?.grade} />, tall: 0.92, size: 1 },
  ];
  return (
    <SheetFrame id="road" label={title} onClose={onClose} className="bg-[#160c30]">
      <Night />
      <SheetHead title={title} hint={isDebuted(game) ? undefined : <span className="hidden lg:inline">{p.hint}</span>} onClose={onClose}><Meter name={hypeName(locale, game)} className="hidden lg:flex" hype={hype} step={step} p={p} next={next} cold={cold} /></SheetHead>
      {/* PC: the houses stand on the street. Phone: the street is on top and the houses come down the road. */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <Meter name={hypeName(locale, game)} className="mx-3 mt-1.5 lg:hidden" hype={hype} step={step} p={p} next={next} cold={cold} />
        <div className="relative order-1 h-[10.4rem] shrink-0 lg:order-2 lg:h-[25dvh]">
          <Street game={game} said={getRoadWindows(locale).street[step]} step={step} hype={hype} names={p.steps} here={x.here} tones={tones} group={road.groupName} />
        </div>
        <div className="relative order-2 min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#2a1c4e] lg:order-1 lg:overflow-visible lg:bg-transparent">
          <Winding />
          <ol className="relative flex flex-col gap-4 px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 lg:h-full lg:flex-row lg:items-end lg:gap-[0.9vw] lg:px-6 lg:pb-0 lg:pt-3">
            {stops.map((s, i) => <Stop key={s.id} {...s} n={i} readyText={x.ready} />)}
            <FinalStop game={game} locale={locale} n={stops.length} />
          </ol>
        </div>
      </div>
    </SheetFrame>
  );
}

type StopProps = { id: string; title: string; text: string; extra?: string; cta?: string; ready?: boolean; done?: boolean; locked?: boolean; onClick?: () => void; art: ReactNode; tall: number; size: number };
/** One house. On the PC it stands on the sidewalk; on the phone it leans to one side of the road. */
function Stop({ id, title, text, extra, cta, ready, done, locked, onClick, art, tall, size, n, readyText }: StopProps & { n: number; readyText: string }) {
  const inside = (
    <>
      <span className="relative block w-[43%] shrink-0 self-stretch overflow-hidden border-[#160c28] group-odd/stop:border-r-4 group-even/stop:border-l-4 lg:min-h-0 lg:w-full lg:flex-1 lg:self-auto lg:!border-x-0 lg:border-b-4">
        <span className="absolute inset-0 block transition-transform duration-500 group-hover:scale-[1.05]">{art}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-3 lg:h-[9.6rem] lg:flex-none xl:h-[7.8rem] lg:p-3.5">
        <b className="font-display text-xl font-normal leading-tight text-white lg:text-[1.55rem]">{title}</b>
        <span className={`mt-1 block text-sm font-semibold leading-snug [overflow-wrap:anywhere] lg:text-base ${locked ? "text-zinc-300" : "text-[#ffe9a3]"}`}>{text}</span>
        {extra ? <span className="mb-2 mt-0.5 block text-[0.78rem] leading-snug text-zinc-200 lg:mb-0 lg:text-sm">{extra}</span> : null}
        {onClick && cta ? <span className={`mt-auto inline-flex min-h-9 items-center gap-1.5 self-start rounded-full px-3.5 text-sm font-extrabold lg:absolute lg:-top-5 lg:right-3 lg:mt-0 lg:min-h-10 lg:text-base ${ready ? "bg-[#e01b74] text-white shadow-[0_0_1.2rem_rgba(255,46,136,0.7)]" : "bg-white text-[#3a1450]"}`}>{cta}<svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></span> : null}
      </span>
      {ready ? <span className="ms-badge absolute -top-2.5 left-3 z-10 flex items-center gap-1 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 text-xs font-extrabold text-[#4a3000] lg:-top-4 lg:px-3 lg:py-1 lg:text-base"><IconSparkle size={15} duo={false} />{readyText}</span>
        : done ? <span className="absolute left-2.5 top-2.5 group-even/stop:left-auto group-even/stop:right-2.5 lg:!left-2.5 lg:!right-auto z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-emerald-600 text-white lg:h-10 lg:w-10"><IconCheck size={19} strokeWidth={3.200} /></span>
          : locked ? <span className="absolute left-2.5 top-2.5 group-even/stop:left-auto group-even/stop:right-2.5 lg:!left-2.5 lg:!right-auto z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-white/60 bg-[#160c28] text-white lg:h-10 lg:w-10"><IconLock size={17} duo={false} /></span> : null}
    </>
  );
  const look = `group relative flex h-full min-h-[9.4rem] w-[91%] rounded-[1.1rem] border-4 border-[#160c28] bg-[#241345] text-left shadow-[0_0.9rem_1.8rem_rgba(6,0,20,0.55)] group-odd/stop:mr-auto group-even/stop:ml-auto group-even/stop:flex-row-reverse lg:!m-0 lg:min-h-0 lg:w-full lg:!flex-col lg:rounded-b-none lg:rounded-t-[1.2rem] lg:border-b-0`;
  return (
    <m.li initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.05 * n } }} className="group/stop lg:h-[var(--tall)] lg:min-w-0 lg:flex-[var(--wide)_1_0%]" style={{ "--tall": `${tall * 100}%`, "--wide": size } as CSSProperties}>
      {onClick ? <button type="button" data-testid={id} onClick={onClick} className={`${look} transition-transform hover:-translate-y-1.5`}>{inside}</button> : <div data-testid={id} className={look}>{inside}</div>}
    </m.li>
  );
}

/** How many people talk about them: the number, the name of the step and what is missing for the next one. */
function Meter({ name, hype, step, p, next, cold, className }: { /** What it is called now: it changes with the debut. */ name: string; hype: number; step: number; p: ReturnType<typeof getP4Copy>["road"]; next?: number; cold: boolean; className: string }) {
  const far = 138.2;
  return (
    <div data-testid="road-hype" className={`items-center gap-3 rounded-2xl border-2 border-white/25 bg-[#1b0d36]/90 p-2 pr-3 lg:gap-4 lg:p-2.5 lg:pr-5 ${className.includes("flex") ? "" : "flex"} ${className}`}>
      <span className="relative block h-14 w-14 shrink-0 lg:h-[4.6rem] lg:w-[4.6rem]"><svg viewBox="0 0 52 52" aria-hidden="true" className="h-full w-full -rotate-90"><circle cx="26" cy="26" r="22" fill="none" stroke="#ffffff33" strokeWidth="6" /><circle cx="26" cy="26" r="22" fill="none" stroke="#ff5fa2" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(hype / 100) * far} ${far}`} /></svg><b className="absolute inset-0 grid place-items-center font-display text-xl font-normal text-white lg:text-3xl">{Math.floor(hype)}</b></span>
      <span className="min-w-0 lg:max-w-[27rem]">
        <span className="block text-[0.72rem] font-bold leading-tight text-[#ffb8d8] lg:text-sm">{name}</span>
        <b className="block font-display text-xl font-normal leading-tight text-white lg:text-2xl">{p.steps[step]}</b>
        <span className={`block text-xs leading-snug lg:text-sm ${cold ? "font-semibold text-[#ffd86b]" : "text-zinc-100"}`}>{cold ? p.cold : `${p.stepLines[step]} ${next ? `${p.next(Math.ceil(next - hype))}.` : `${p.full}.`}`}</span>
      </span>
    </div>
  );
}

/** The street outside: five lamps, the van where the hype is, and the people who wait. */
function Street({ game, said, step, hype, names, here, tones, group }: { game: GameState; said: readonly (readonly [string, string])[]; step: number; hype: number; names: readonly string[]; here: string; tones?: [string, string, string]; group?: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden border-t-4 border-[#160c28] bg-[linear-gradient(#6f5b8e_0_20%,#4d3d6d_20%_23%,#33264f_23%)] lg:border-t-[6px]">
      <span aria-hidden="true" className="absolute inset-x-0 top-[20%] block h-[3%] bg-[#1c1233]" />
      {/* What is already behind is lit. */}
      <m.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1, transition: { duration: 1.1, ease: "easeOut" } }} className="absolute left-0 top-[23%] block h-[77%] origin-left bg-[linear-gradient(90deg,rgba(255,95,162,0.12),rgba(255,95,162,0.5))]" style={{ width: `${at(hype)}%` }} />
      <span aria-hidden="true" className="absolute inset-x-0 top-[56%] block h-1 bg-[repeating-linear-gradient(90deg,#ffe9a8_0_2.4rem,transparent_2.4rem_4.4rem)] lg:h-1.5" />
      {HYPE_STEPS.map((from, i) => {
        const on = i <= step;
        return (
          <span key={from} className="absolute top-[2%] block h-[36%] w-0" style={{ left: `${at(from)}%` }}>
            {on ? <i aria-hidden="true" className="ms-softlight absolute -left-10 top-[-6%] block h-[200%] w-20 bg-[linear-gradient(rgba(255,226,122,0.75),transparent)] [clip-path:polygon(38%_0,62%_0,100%_100%,0_100%)] lg:-left-20 lg:w-40" /> : null}
            <svg viewBox="0 0 40 60" aria-hidden="true" className="absolute -left-4 top-0 h-full w-8 overflow-visible lg:-left-6 lg:w-12" strokeLinejoin="round"><path d="M17 18h6v42h-6Z" fill="#160c28" /><circle cx="20" cy="12" r="11" fill={on ? "#ffe27a" : "#4a3a68"} stroke="#160c28" strokeWidth="4" />{on ? <circle cx="20" cy="12" r="5" fill="#fff" /> : null}</svg>
            <b className={`absolute left-6 top-[6%] hidden whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-bold lg:block ${i === step ? "bg-[#ffe27a] text-[#3a2400]" : on ? "bg-[#160c28]/85 text-[#ffe9a3]" : "bg-[#160c28]/85 text-zinc-300"}`}>{from ? `${from} · ` : ""}{names[i]}</b>
          </span>
        );
      })}
      <m.span initial={{ x: "-60vw" }} animate={{ x: 0, transition: { duration: 1.1, ease: "easeOut" } }} className="absolute top-[30%] z-[2] block w-[5.6rem] lg:top-[29%] lg:w-[9.4rem]" style={{ left: `clamp(0.4rem, calc(${at(hype)}% - 2.8rem), calc(100% - 9rem))` }}><Van game={game} className="w-full" /><span className="sr-only">{here}</span></m.span>
      <Fans step={step} tones={tones} name={group} size="clamp(1.900rem, 4.3vw, 4.2rem)" className="z-[3]" />
      <Said testId="road-said" key={step} lines={said} start={game.day} className={`absolute top-2 z-[4] flex w-[62%] ${hype > 40 ? "left-2" : "right-2 justify-end"} lg:bottom-3 lg:left-[34%] lg:right-auto lg:top-auto lg:w-[34rem] lg:justify-start`} />
    </div>
  );
}

/** Sky, moon and the city behind the houses. */
const Night = () => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
    <i className="absolute inset-x-0 top-0 h-[82%] bg-cover bg-bottom" style={{ backgroundImage: bgUrl("city") }} /><i className="absolute inset-0 bg-[linear-gradient(rgba(20,8,52,0.88),rgba(58,20,88,0.55)_45%,rgba(120,40,110,0.4)_75%,#160c30)]" />
    <svg viewBox="0 0 100 100" className="absolute right-[26%] top-[9%] w-14 lg:right-[44%] lg:top-[4%] lg:w-24"><circle cx="50" cy="50" r="48" fill="#fff3c4" opacity="0.18" /><circle cx="50" cy="50" r="33" fill="#fff3c4" /><circle cx="40" cy="42" r="6" fill="#ecd99a" /><circle cx="60" cy="60" r="8" fill="#ecd99a" /></svg>
    {Array.from({ length: 26 }, (_, i) => <i key={i} className="ms-softlight absolute block h-1 w-1 rounded-full bg-white" style={{ left: `${(i * 61.8) % 100}%`, top: `${(i * 23.7) % 40}%`, animationDelay: `${-(i * 0.7) % 6}s` }} />)}
  </div>
);

/** Phone: the road that goes down from house to house. */
const Winding = () => (
  <svg viewBox="0 0 390 1080" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-0 h-[86rem] w-full lg:hidden"><path d="M195 -10C420 80 420 180 195 250S-20 420 195 500 420 660 195 740-20 900 195 980 300 1060 300 1100" fill="none" stroke="#160c28" strokeWidth="98" /><path d="M195 -10C420 80 420 180 195 250S-20 420 195 500 420 660 195 740-20 900 195 980 300 1060 300 1100" fill="none" stroke="#4b3a70" strokeWidth="86" /><path d="M195 -10C420 80 420 180 195 250S-20 420 195 500 420 660 195 740-20 900 195 980 300 1060 300 1100" fill="none" stroke="#ffe9a8" strokeWidth="5" strokeDasharray="22 20" /></svg>
);
