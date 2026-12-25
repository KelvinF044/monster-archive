import * as m from "motion/react-m";
import { useState } from "react";

import { getMeetingCopy } from "../../content/meeting-copy";
import { formatWon } from "../../copy";
import { debutWork, theSeven } from "../../debut";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconFans, IconHeart, IconMoney } from "../../icons";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { closeMeeting, HALLS, MEETING_MAX, MEETING_PIECES, meetingOf } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { useWide } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Echo from "../scene/Echo";
import { Head, NightFrame, PaperRain } from "../debut/night-parts";
import { Gifts, PieceArt } from "./art";
import { getMeetingExtra } from "./extra-copy";
import HallScene, { clubOf } from "./hall";
import { photoOf } from "./LetterPart";
import { MAIN, ScreenName, type PartProps } from "./room";

const TONE = { SS: "#ffe27a", S: "#ffd23d", A: "#ff9fd0", B: "#9fd8ff", C: "#c4f0d3", D: "#e0d6ee" } as const;

/** How the afternoon went: the photo, everything the grade is made of, and what it brought home. */
export default function Result({ game, setGame, locale }: PartProps) {
  const copy = getMeetingCopy(locale), c = copy.result, x = getMeetingExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), now = meetingOf(game)!, r = now.result!, [out, setOut] = useState(false);
  const writer = theSeven(game).find((t) => t.id === now.plan.writer), mood = r.score >= 80 ? "high" : r.score >= 55 ? "mid" : "low", tones = fanTones(game);
  const photo = <m.span initial={calm ? false : { opacity: 0, y: -60, rotate: -14 }} animate={{ opacity: 1, y: 0, rotate: -3, transition: { ...SPRING.modal, delay: 0.1 } }} className="relative mx-auto block w-[min(17rem,72%)] lg:w-[min(27rem,54dvh)]"><i aria-hidden="true" className="absolute -top-3 left-1/2 z-10 block h-6 w-24 -translate-x-1/2 -rotate-3 bg-[#ffe27a]/90 lg:h-9 lg:w-36" /><MemoryPhoto memory={photoOf(game)} locale={locale} /></m.span>;
  const line = <p className="relative rounded-2xl border-[3px] border-[#160c28] bg-white px-4 py-2.5 text-center text-[0.98rem] font-bold leading-snug text-[#2a1636] shadow-[0_0.25rem_0_#160c28] lg:px-6 lg:py-4 lg:text-[1.35rem]">{c.lines[mood]}</p>;
  const grade = (
    <section aria-label={`${c.title}: ${r.grade}, ${r.score} ${x.points}`} data-grade={r.grade} data-score={r.score} className="overflow-hidden rounded-3xl border-[3px] border-[#160c28] bg-[#fffaf0] text-[#2a1636] shadow-[0_0.9rem_2rem_rgba(6,0,20,0.55)] lg:border-4">
      <header className="flex items-center gap-3 border-b-[3px] border-[#160c28] bg-[linear-gradient(100deg,#e01b74,#7c3fd0)] px-4 py-1.5 lg:gap-5 lg:border-b-4 lg:px-6 lg:py-2">
        <m.b initial={calm ? false : { scale: 2.6, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -5, transition: { ...SPRING.pop, delay: calm ? 0 : 0.5 } }} className="font-display text-6xl font-normal leading-[1.05] [-webkit-text-stroke:0.36rem_#160c28] [paint-order:stroke_fill] lg:text-[5rem]" style={{ color: TONE[r.grade] }}>{r.grade}</m.b>
        <span className="min-w-0 flex-1 text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"><b className="block text-sm font-extrabold leading-tight lg:text-xl">{c.people(r.people.toLocaleString(locale))}</b><b className="block font-display text-3xl font-normal leading-none tabular-nums lg:text-5xl"><CountUp value={r.score} instant={calm} duration={1} delay={0.2} /><span className="text-base lg:text-2xl"> {x.points}</span></b></span>
      </header>
      <ul className="grid gap-x-7 gap-y-1.5 px-3.5 py-3 lg:gap-y-2.5 lg:px-6 lg:py-4 short:grid-cols-2 short:gap-y-3">
        {MEETING_PIECES.map((p, i) => { const of = p === "house" ? Math.max(MEETING_MAX.house, r.pieces.house) : MEETING_MAX[p], part = Math.max(0, Math.min(1, r.pieces[p] / of)); return (
          <li key={p} data-testid={`meeting-piece-${p}`} data-points={r.pieces[p]} className="flex items-center gap-3 lg:gap-5"><PieceArt piece={p} plan={now.plan} className="h-10 w-[3.4rem] shrink-0 lg:h-[3.4rem] lg:w-[4.6rem] short:w-[3.8rem]" />
            <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2 text-[0.92rem] font-extrabold leading-tight lg:text-[1.2rem]"><span>{c.pieces[p].name}</span><b className="shrink-0 tabular-nums">{r.pieces[p]}<span className="font-semibold text-[#7a5f78]">/{of}</span></b></span>
              <span aria-hidden="true" className="my-0.5 block h-2.5 overflow-hidden rounded-full border-2 border-[#160c28] bg-[#e4d5ee] lg:h-3.5"><m.i initial={calm ? false : { scaleX: 0 }} animate={{ scaleX: part, transition: { duration: 0.6, delay: calm ? 0 : 0.5 + i * 0.13, ease: "easeOut" } }} className="block h-full origin-left" style={{ background: part >= 0.8 ? "#23b26d" : part >= 0.5 ? "#f2a900" : "#8f6fe0" }} /></span>
              <span className="block text-xs font-semibold leading-snug text-[#5a4166] lg:text-[0.98rem]">{c.pieces[p].text}</span></span></li>
        ); })}
      </ul>
    </section>
  );
  const button = <button type="button" autoFocus data-testid="meeting-done" onClick={() => { play("click"); if (writer) setOut(true); else setGame(closeMeeting(game)); }} className={`${MAIN} w-full lg:w-auto lg:whitespace-nowrap lg:px-6 lg:text-[1.35rem]`}>{c.done}<Arrow /></button>;
  const home = (
    <section aria-label={x.balance} className="rounded-3xl border-[3px] border-[#160c28] bg-[#fff3c9] px-3.5 py-3 text-[#2a1636] shadow-[0_0.9rem_2rem_rgba(6,0,20,0.45)] lg:border-4 lg:px-6 lg:py-4">
      <div className="flex items-center gap-5">
      <dl className="grid flex-1 grid-cols-2 gap-2 lg:flex lg:justify-between lg:gap-3">
        {([[c.fans, <IconFans key="f" size={24} />, <span key="n">+<CountUp locale={locale} value={r.fans} instant={calm} duration={1.1} delay={0.7} /></span>], [c.income, <IconMoney key="m" size={24} />, `+${formatWon(r.income, locale)}`]] as const).map(([name, icon, value]) => <div key={name} className="flex min-w-0 items-center gap-2 lg:gap-3"><span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[3px] border-[#160c28] bg-[#e01b74] text-white lg:h-12 lg:w-12">{icon}</span><span className="min-w-0"><dt className="text-xs font-bold leading-tight text-[#5a4166] lg:whitespace-nowrap lg:text-base">{name}</dt><dd className="font-display whitespace-nowrap text-xl font-normal leading-tight tabular-nums lg:text-[1.9rem]">{value}</dd></span></div>)}
      </dl>{wide ? button : null}</div>
      <Gifts gift={{ ...r, fans: 0 }} c={copy.plan.gifts} locale={locale} dark className="mt-2 lg:mt-3 lg:gap-1.5" />
      {writer && r.writerFans ? <p className="mt-2 flex items-center gap-2 text-[0.86rem] font-bold leading-snug lg:mt-3 lg:text-[1.1rem]"><IconHeart size={18} className="shrink-0 text-[#e01b74]" />{c.writer(shortName(writer.name), r.writerFans.toLocaleString(locale))}</p> : null}
    </section>
  );
  // On the way home: what the fans wrote about the letter.
  if (out && writer) return <div className="relative min-h-0 flex-1"><Echo game={game} echo={`letter:${now.plan.letter}`} n={shortName(writer.name)} locale={locale} onDone={() => setGame(closeMeeting(game))} /></div>;
  return (
    <NightFrame testId="meeting-result" label={c.title} className="bg-[#2a1848]">
      <HallScene hall={now.plan.hall} full={r.people / HALLS[now.plan.hall].seats} concept={debutWork(game).concept ?? null} tones={tones} name={clubOf(game)} view={wide ? "wide" : "phone"} light="warm" hold="sticks" band={wide ? 42 : 34} tall={wide ? 100 : 60} eye={wide ? undefined : { zoom: 1.12, drop: 0.02 }} screen={<ScreenName game={game} />}></HallScene>
      <i aria-hidden="true" className="absolute inset-0 z-[4] block bg-[linear-gradient(rgba(24,8,54,0.66),rgba(24,8,54,0.4)_40%,rgba(24,8,54,0.72))]" />
      <PaperRain colors={[...(tones ?? ["#ff8fc0", "#ffe27a", "#8fd3ff"]), "#ffffff"]} n={mood === "high" ? 90 : 46} rain={mood === "high" ? 9 : 5} className="z-[5]" />
      <div className="relative z-10 flex h-full flex-col">
        <Head title={c.title} />
        {wide ? (
          <><div className="mx-auto grid min-h-0 w-full max-w-[92rem] flex-1 grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] items-center gap-10 px-8 pb-6 pt-2"><div className="space-y-5">{photo}{line}</div><div className="space-y-4">{grade}{home}</div></div></>
        ) : (
          <><div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 pb-5 pt-5">{photo}{line}{grade}{home}</div><div className="shrink-0 bg-[linear-gradient(transparent,#1b0f38_30%)] px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] pt-3">{button}</div></>
        )}
      </div>
    </NightFrame>
  );
}
