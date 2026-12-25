import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { getMeetingCopy, letterText } from "../../content/meeting-copy";
import { debutWork, theSeven } from "../../debut";
import type { Expression } from "../../expressions";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconHeart } from "../../icons";
import type { Memory } from "../../memories";
import { HAND } from "../../memories/hand";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { finishMeeting, meetingOf, meetingResult } from "../../meeting";
import { EASE } from "../../motion-tokens";
import { shortName } from "../../phone";
import { useSfx } from "../../sfx/useSfx";
import { useWide } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Person from "../../sheets/road/person";
import { range } from "../debut/night-parts";
import { LetterArt } from "./art";
import Room, { Dock, Door, Group, MAIN, type PartProps } from "./room";

/** The photo of the afternoon before the album has it: the same recipe and the same people. */
export function photoOf(game: PartProps["game"]): Memory {
  const own = game.memories?.find((x) => x.id === "fanMeeting"), seven = theSeven(game), writer = seven.find((t) => t.id === meetingOf(game)?.plan.writer);
  return own ?? { id: "fanMeeting", day: game.day, seen: true, vars: { concept: debutWork(game).concept ?? "elegant", grade: meetingResult(game).grade }, cast: (writer ? [writer, ...seven.filter((t) => t !== writer)] : seven).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) })) } as Memory;
}

/** The lights go down and one of the seven reads what she wrote. At the end, the photo with everybody. */
export default function LetterPart({ game, setGame, locale }: PartProps) {
  const copy = getMeetingCopy(locale), c = copy.day, { play } = useSfx(), wide = useWide(), [lines] = useState(() => letterText(locale, game)), [at, setAt] = useState(-1), [shot, setShot] = useState(false), [calm] = useState(prefersReducedMotion);
  const { plan } = meetingOf(game)!, seven = theSeven(game), writer = seven.find((t) => t.id === plan.writer) ?? seven[0], concept = debutWork(game).concept ?? "elegant", name = shortName(writer.name), last = at >= lines.length - 1;
  const face: Expression = at < 0 ? "normal" : last ? "excited" : at === Math.floor(lines.length / 2) ? "sad" : "happy";
  const next = () => { if (shot) return; play("click"); setAt(at + 1); };
  const act = useRef({ next, last });
  useEffect(() => { act.current = { next, last }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key !== "ArrowRight" || act.current.last) return; e.preventDefault(); act.current.next(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // The flash, a moment to look at the picture, and the afternoon is over. The rules only hear about it once.
  const done = useRef(() => setGame(finishMeeting(game)));
  useEffect(() => { done.current = () => setGame(finishMeeting(game)); });
  useEffect(() => { if (!shot) return; const id = window.setTimeout(() => done.current(), calm ? 1400 : 3400); return () => window.clearTimeout(id); }, [shot, calm]);
  const others = seven.filter((t) => t !== writer);

  if (shot) return (
    <Room game={game} locale={locale} part="letter" state="photo" light="warm" hold="sticks" stage={<Group game={game} expression="excited" />}
      over={
        <div role="status" className="absolute inset-0 z-[12] grid place-items-center bg-[rgba(20,6,50,0.45)] px-6">
          <span className="ms-photoin block w-[min(21rem,82vw,58dvh)] lg:w-[min(38rem,72dvh)]" style={{ "--turn": "-3deg" } as React.CSSProperties}><MemoryPhoto memory={photoOf(game)} locale={locale} fresh /></span>
          {calm ? null : <i aria-hidden="true" className="ms-shutter pointer-events-none absolute inset-0 z-20 bg-white" style={{ animationName: "ms-flashout" }} />}
        </div>
      } />
  );
  return (
    <Room game={game} locale={locale} part="letter" state={String(at)} light="spot" hold={last ? "sticks" : "calm"} data={{ "data-line": at + 1 }}
      screen={<span className="absolute inset-0 grid place-items-center bg-[linear-gradient(#3a2266,#6a4a9e)]"><LetterArt letter={plan.letter} className="mb-[14cqh] h-[58cqh]" /></span>}
      stage={
        <span aria-hidden="true" className="absolute inset-0 block [container-type:size]">
          {/* The other six listen behind her, out of the light. */}
          <span className="absolute inset-0 block opacity-95 brightness-[0.42] saturate-[0.8]">{others.map((t, i) => <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression={at >= 0 && i % 3 === 0 ? "sad" : "happy"} loose x={wide ? [10, 24, 36.5, 63.5, 76, 90][i] : [10, 27, 40, 60, 73, 90][i]} y={(wide ? 44 : 42) + (i % 2 ? -5 : 3)} half={wide ? "min(10.5cqh,4.6cqw)" : "min(9cqh,9.6cqw)"} move="ms-breathe" style={{ maskImage: "linear-gradient(to top, transparent 2%, #000 24%)" }} />)}</span>
          <span className="absolute left-1/2 top-[-22%] block h-[124%] w-[min(86cqw,110cqh)] -translate-x-1/2"><i className="ms-follow absolute inset-0 block mix-blend-screen [clip-path:polygon(44%_0,56%_0,92%_100%,8%_100%)]" style={{ background: "linear-gradient(rgba(255,246,214,0.85), rgba(255,226,170,0.32) 70%, transparent)" }} /></span>
          <Person face={faceOf(writer.look)} outfit={concept} expression={face} x={50} y={49} loose half={wide ? "min(19cqh,8cqw)" : "min(17cqh,17cqw)"} move="ms-breathe" />
          {/* The microphone of the painting comes to her, and the paper is in her hands. */}
          <svg viewBox="0 0 120 150" className="absolute left-1/2 top-[74cqh] w-[min(30cqh,26cqw)] -translate-x-1/2 overflow-visible" strokeLinejoin="round" strokeLinecap="round" stroke="#160c28" strokeWidth="5"><g className="ms-breathe" style={{ transformBox: "fill-box" }}><path d="M14 28L58 40 104 24 108 96 60 112 10 98Z" fill="#fffaf0" /><path d="M58 40L60 112" strokeWidth="3" />{range(4).map((i) => <path key={i} d={`M24 ${46 + i * 13}L48 ${52 + i * 13}M70 ${51 + i * 13}L96 ${43 + i * 13}`} stroke="#b9a7d8" strokeWidth="3.4" />)}</g></svg>
          {range(12).map((i) => <i key={i} className="ms-mote absolute block rounded-full bg-[#fff3c9]" style={{ left: `${32 + ((i * 61.8) % 36)}%`, top: `${8 + ((i * 37.7) % 70)}%`, width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`, animationDelay: `${-i * 1.1}s` }} />)}
        </span>
      }
      dock={at < 0 ? (
        <Door title={copy.plan.letters[plan.letter].name} text={`${c.letter.by(name)}. ${c.parts.letter.text}`} art={<LetterArt letter={plan.letter} className="h-16 lg:h-28" />}><button type="button" autoFocus data-testid="meeting-next" onClick={next} className={MAIN}>{c.letter.read}<Arrow /></button></Door>
      ) : (
        <Dock color="#ff8fc0" className="!bg-[#fffaf0] bg-[repeating-linear-gradient(transparent_0_1.9rem,rgba(122,79,224,0.16)_1.9rem_2rem)] lg:bg-[repeating-linear-gradient(transparent_0_2.9rem,rgba(122,79,224,0.16)_2.9rem_3rem)]">
          <m.p key={at} aria-live="polite" initial={calm ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE.out } }} className={`${HAND} min-h-[8.2rem] max-[359px]:min-h-[7rem] text-[1.5rem] leading-[1.16] text-[#3a2148] lg:min-h-[7.4rem] lg:text-[2.35rem]`}>{lines[at]}</m.p>
          <div className="mt-2 flex items-center justify-between gap-3 max-[359px]:flex-col max-[359px]:items-stretch max-[359px]:gap-2">
            <span aria-hidden="true" className="flex justify-center gap-1.5">{lines.map((_, i) => <i key={i} className={`block h-2 rounded-full lg:h-2.5 ${i === at ? "w-5 bg-[#e01b74] lg:w-8" : "w-2 bg-[#cdb6dc] lg:w-2.5"}`} />)}</span>
            {last ? <button type="button" autoFocus data-testid="meeting-photo" onClick={() => { play("fanfare"); setShot(true); }} className={`${MAIN} !px-5 lg:!px-9`}><IconHeart size={20} duo={false} />{c.letter.photo}</button>
              : <button type="button" autoFocus data-testid="meeting-next" onClick={next} className={`${MAIN} !px-6 lg:!px-10`}>{c.next}<Arrow /></button>}
          </div>
        </Dock>
      )} />
  );
}
