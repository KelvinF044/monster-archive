import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { getMeetingCopy, quizText } from "../../content/meeting-copy";
import { debutWork, theSeven } from "../../debut";
import { faceOf } from "../../face";
import { finishMeetingGame, meetingQuiz } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { useSfx } from "../../sfx/useSfx";
import { useWide } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Person from "../../sheets/road/person";
import { range } from "../debut/night-parts";
import { HeartsUp } from "../promo/promo-parts";
import { FanFace } from "../promo/signing-parts";
import type { FanId } from "../promo/signing-parts";
import { getMeetingExtra } from "./extra-copy";
import Room, { Dock, MAIN, type PartProps } from "./room";

const ASK: FanId[] = ["glasses", "camera", "beanie", "phone", "student"];

/** "Which of us?": somebody in the audience asks and three of the seven come forward. A wrong answer only makes everybody laugh. */
export default function Quiz({ game, setGame, locale }: PartProps) {
  const c = getMeetingCopy(locale).day, x = getMeetingExtra(locale), { play } = useSfx(), wide = useWide(), [quiz] = useState(() => meetingQuiz(game)), [at, setAt] = useState(0), [hits, setHits] = useState(0), [said, setSaid] = useState<string | null>(null);
  const q = quiz[at], seven = theSeven(game), concept = debutWork(game).concept ?? "elegant", nameOf = (id: string) => shortName(seven.find((t) => t.id === id)?.name ?? "");
  // 1, 2 and 3 answer from the keyboard, besides the buttons.
  const pick = useRef<(i: number) => void>(() => {});
  useEffect(() => { pick.current = (i) => { const id = q?.options[i]; if (id) answer(id); }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && ["1", "2", "3"].includes(e.key)) pick.current(Number(e.key) - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  if (!q) return null;
  const right = said === q.answer, end = at === quiz.length - 1, question = quizText(locale, game, q);
  function answer(id: string) { if (said || !q) return; const ok = id === q.answer; play(ok ? "evalGood" : "click"); setSaid(id); if (ok) setHits(hits + 1); }
  const next = () => { play("click"); if (end) setGame(finishMeetingGame(game, hits)); else { setAt(at + 1); setSaid(null); } };
  return (
    <Room game={game} locale={locale} part="game" state={`${at}-${said ? "after" : "ask"}`} light="party" hold={said && right ? "sticks" : "cards"} data={{ "data-question": q.kind, "data-hits": hits }}
      over={
        <div role="group" aria-label={question} className="absolute inset-x-1 bottom-[max(17.6rem,41%)] top-[4.6rem] z-[6] mx-auto grid max-w-[74rem] grid-cols-3 gap-1 lg:bottom-[16.4rem] lg:top-[6.2rem] lg:gap-6">
          {q.options.map((id, i) => {
            const t = seven.find((s) => s.id === id); if (!t) return null;
            const good = said !== null && id === q.answer, off = said !== null && !good;
            return (
              <m.button key={`${at}-${id}`} type="button" data-testid={`meeting-quiz-${id}`} data-right={said ? good : undefined} aria-pressed={said === id} disabled={said !== null} onClick={() => answer(id)} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.1 + i * 0.09 } }}
                className="group relative min-w-0 rounded-3xl outline-offset-[-4px] focus-visible:outline-4 focus-visible:outline-[#ffe27a]">
                {/* A light from the ceiling for each of them; the right one keeps it. */}
                <i aria-hidden="true" className={`absolute inset-x-[-6%] bottom-[8%] top-[-30%] block mix-blend-screen transition-opacity duration-500 [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)] ${off ? "opacity-0" : good ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`} style={{ background: `linear-gradient(${good ? "#ffe27a" : "#e2ccff"}, transparent 92%)` }} />
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-[1.6rem] top-0 block overflow-hidden transition-[filter,transform] duration-300 [container-type:size] lg:bottom-[2.4rem] ${off ? "brightness-[0.55] saturate-75" : "group-hover:-translate-y-1"} ${good ? "ms-hop" : ""}`}><Person face={faceOf(t.look)} outfit={concept} expression={good ? "excited" : off && said === id ? "happy" : off ? "normal" : "happy"} y={40} half={wide ? "min(23cqh,24cqw)" : "min(24cqh,37cqw)"} move="ms-breathe" /></span>
                {good ? <HeartsUp n={7} className="inset-x-[10%] bottom-[30%] top-0 z-[2]" /> : null}
                <span className={`absolute inset-x-1 bottom-0 z-[3] block truncate rounded-2xl border-[3px] border-[#160c28] px-1.5 py-1.5 text-center font-display text-[1.05rem] font-normal leading-tight shadow-[0_3px_0_#160c28] transition-colors lg:inset-x-4 lg:py-2 lg:text-[1.9rem] ${good ? "bg-[#23b26d] text-white" : off ? (said === id ? "bg-[#7a68a6] text-white" : "bg-[#bfb0d8] text-[#3a2266]") : "bg-[#ffe27a] text-[#2a1636] group-hover:bg-white"}`}>{shortName(t.name)}</span>
              </m.button>
            );
          })}
        </div>
      }
      dock={
        <Dock color={said ? (right ? "#23b26d" : "#7c5cff") : "#e01b74"}>
          <div className="flex items-center gap-3 lg:gap-6">
            <span aria-hidden="true" className="relative shrink-0"><FanFace key={at} who={[ASK[at % ASK.length]]} className="ms-rise h-14 w-14 lg:h-24 lg:w-24" /><svg viewBox="0 0 40 40" className="ms-stick absolute -right-3 -top-4 h-8 w-8 lg:h-12 lg:w-12"><path d="M20 4a12 12 0 1 1-6 22l-8 4 3-9A12 12 0 0 1 20 4Z" fill="#fff" stroke="#160c28" strokeWidth="3" strokeLinejoin="round" /><path d="M16 13c0-6 9-6 9 0 0 4-5 4-5 8M20 25v.5" fill="none" stroke="#e01b74" strokeWidth="3.4" strokeLinecap="round" /></svg></span>
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#a3125a] lg:text-[1.1rem]"><span>{c.quiz.ask}</span><span className="sr-only">{x.question(at + 1, quiz.length)}</span></p>
              <p className="min-h-[2.75em] text-[0.98rem] font-extrabold leading-snug lg:min-h-0 lg:text-[1.5rem]">{question}</p>
            </div>
          </div>
          <div className="mt-2.5 flex min-h-[3.25rem] flex-wrap items-center justify-between gap-x-3 gap-y-2 lg:mt-4 lg:min-h-[4.2rem]">
            {said ? <><p role="status" className={`ms-fade min-w-0 flex-1 text-[0.92rem] max-[359px]:basis-full max-[359px]:text-center font-bold leading-snug lg:text-[1.3rem] ${right ? "text-[#0d6b3e]" : "text-[#4b2f86]"}`}>{right ? c.quiz.right(nameOf(q.answer)) : c.quiz.wrong(nameOf(q.answer))}</p><button type="button" autoFocus data-testid="meeting-next" onClick={next} className={`${MAIN} shrink-0 !px-5 max-[359px]:w-full lg:!px-10`}>{c.next}<Arrow /></button></>
              : <Beads n={quiz.length} at={at} hits={hits} label={x.question(at + 1, quiz.length)} />}
          </div>
        </Dock>
      } />
  );
}

/** How far the game went, one bead for each question or round. */
export const Beads = ({ n, at, hits, label }: { n: number; at: number; hits: number; label: string }) => (
  <span className="flex w-full items-center justify-between gap-3 text-[0.86rem] font-extrabold text-[#5a4166] lg:text-[1.15rem]"><span>{label}</span><span aria-hidden="true" className="flex gap-1.5 lg:gap-2">{range(n).map((i) => <i key={i} className={`block h-3.5 w-3.5 rounded-full border-[2.5px] border-[#160c28] lg:h-5 lg:w-5 ${i < hits ? "bg-[#23b26d]" : i < at ? "bg-[#b9a7d8]" : i === at ? "bg-[#ffe27a]" : "bg-white"}`} />)}</span></span>
);
