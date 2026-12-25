import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { getMeetingCopy } from "../../content/meeting-copy";
import { debutWork, theSeven } from "../../debut";
import { faceOf } from "../../face";
import { finishMeetingGame, meetingSteps, MOVES, type Move } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { useSfx } from "../../sfx/useSfx";
import { ROWS, useWide } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Person from "../../sheets/road/person";
import { HeartsUp } from "../promo/promo-parts";
import { MOVE_TONE, MoveArt } from "./art";
import { getMeetingExtra } from "./extra-copy";
import { Beads } from "./Quiz";
import Room, { Dock, MAIN, type PartProps } from "./room";

/** Each move is shown for this long, and then a breath, so two equal pads never look like one. */
const SHOW = 620, BREATH = 210;
const KEYS: Record<string, Move> = { ArrowLeft: "left", ArrowRight: "right", ArrowDown: "spin", ArrowUp: "hands", 1: "left", 2: "right", 3: "spin", 4: "hands" };

/** "Follow the steps": the fans call the moves, the seven dance them and the player repeats. One slip ends the round, and it is the funniest part. */
export default function Steps({ game, setGame, locale }: PartProps) {
  const c = getMeetingCopy(locale).day.steps, day = getMeetingCopy(locale).day, x = getMeetingExtra(locale), { play } = useSfx(), [rounds] = useState(() => meetingSteps(game)), [at, setAt] = useState(0), [hits, setHits] = useState(0);
  const [phase, setPhase] = useState<"watch" | "repeat" | "after">("watch"), [shown, setShown] = useState(-1), [mine, setMine] = useState<Move[]>([]), [now, setNow] = useState<{ move: Move; n: number } | null>(null);
  const round = rounds[at], good = phase === "after" && mine.length === round.length && mine.every((v, i) => v === round[i]), end = at === rounds.length - 1;

  // The sequence: one move at a time, on the big screen, on the pads and on stage.
  useEffect(() => {
    if (phase !== "watch") return;
    const ids = round.flatMap((move, i) => [window.setTimeout(() => { setShown(i); setNow({ move, n: i }); play("tick"); }, 900 + i * (SHOW + BREATH)), window.setTimeout(() => setNow(null), 900 + i * (SHOW + BREATH) + SHOW)]);
    ids.push(window.setTimeout(() => { setShown(-1); setPhase("repeat"); }, 900 + round.length * (SHOW + BREATH)));
    return () => ids.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one clock for each time the fans show it
  }, [phase, at]);
  const off = useRef(0);
  useEffect(() => () => window.clearTimeout(off.current), []);
  const press = (move: Move) => {
    if (phase !== "repeat") return;
    const list = [...mine, move], ok = move === round[mine.length], full = list.length === round.length;
    setMine(list); setNow({ move, n: 100 + list.length });
    window.clearTimeout(off.current); off.current = window.setTimeout(() => setNow(null), 420);
    play(!ok ? "click" : full ? "evalGood" : "tick");
    if (!ok || full) { setPhase("after"); if (ok) setHits(hits + 1); }
  };
  const next = () => { play("click"); if (end) setGame(finishMeetingGame(game, hits)); else { setAt(at + 1); setMine([]); setNow(null); setPhase("watch"); } };
  const act = useRef(press);
  useEffect(() => { act.current = press; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const move = KEYS[e.key]; if (!move || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); act.current(move); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const label = phase === "watch" ? c.watch : phase === "repeat" ? c.repeat : good ? c.good : c.almost;
  return (
    <Room game={game} locale={locale} part="game" state={`${at}-${phase}`} light="party" hold="sticks" data={{ "data-round": at + 1, "data-hits": hits }}
      screen={<span className="absolute inset-0 grid place-items-center" style={now ? { background: `linear-gradient(${MOVE_TONE[now.move][0]}, ${MOVE_TONE[now.move][1]})` } : undefined}>{now ? <MoveArt move={now.move} className="mb-[16cqh] h-[62cqh]" /> : null}</span>}
      stage={<><Dancers game={game} now={now} mood={good ? "excited" : phase === "after" ? "happy" : "excited"} />{good ? <HeartsUp n={9} className="inset-x-[12%] bottom-[20%] top-0" /> : null}</>}
      over={
        <AnimatePresence>
          {now && phase !== "after" ? <m.span key={`${at}-${now.n}`} aria-hidden="true" initial={{ opacity: 0, scale: 0.4, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0, transition: SPRING.pop }} exit={{ opacity: 0, scale: 1.25, transition: { duration: 0.16 } }} className="pointer-events-none absolute left-1/2 top-[4.4rem] z-[8] -ml-10 grid h-20 w-20 place-items-center rounded-full border-4 border-[#160c28] shadow-[0_5px_0_#160c28,0_0_2.4rem_rgba(255,255,255,0.45)] lg:top-[1rem] lg:-ml-[3.6rem] lg:h-[7.2rem] lg:w-[7.2rem]" style={{ background: MOVE_TONE[now.move][0] }}><MoveArt move={now.move} className="h-[58%]" /></m.span> : null}
        </AnimatePresence>
      }
      dock={
        <Dock color={phase === "after" ? (good ? "#23b26d" : "#7c5cff") : "#e01b74"}>
          <Beads n={rounds.length} at={at} hits={hits} label={x.round(at + 1, rounds.length)} />
          <p aria-live="polite" className={`mt-1 text-center font-display text-[1.45rem] font-normal leading-tight lg:text-[2.2rem] ${phase === "after" ? (good ? "text-[#0d6b3e]" : "text-[#4b2f86]") : "text-[#a3125a]"}`}>{label}<span className="sr-only">{phase === "watch" && shown >= 0 ? ` ${shown + 1}: ${c.moves[round[shown]]}` : ""}</span></p>
          <ol aria-hidden="true" className="my-2 flex justify-center gap-1.5 lg:my-3 lg:gap-2.5">
            {round.map((move, i) => { const mark = phase === "watch" ? (i <= shown ? move : null) : phase === "repeat" ? mine[i] ?? null : move, wrong = phase === "after" && mine[i] !== undefined && mine[i] !== move; return (
              <li key={i} className={`grid h-9 w-9 place-items-center rounded-xl border-[2.5px] border-[#160c28] transition-transform lg:h-14 lg:w-14 ${wrong ? "-translate-y-1 rotate-6 outline-[3px] outline-offset-1 outline-[#7c5cff]" : ""} ${mark ? "" : "border-dashed bg-white/70"}`} style={mark ? { background: MOVE_TONE[mark][0] } : undefined}>{mark ? <MoveArt move={mark} className="h-[62%]" /> : null}</li>
            ); })}
          </ol>
          {phase === "after" ? <button type="button" autoFocus data-testid="meeting-next" onClick={next} className={`${MAIN} mx-auto w-full lg:w-auto`}>{day.next}<Arrow /></button> : (
            <div role="group" aria-label={c.title} className="grid grid-cols-4 gap-1.5 max-[359px]:-mx-2 max-[359px]:gap-1 lg:gap-4">
              {MOVES.map((move) => (
                <button key={move} type="button" data-testid={`meeting-move-${move}`} aria-disabled={phase !== "repeat"} onClick={() => press(move)} className={`flex min-h-[4.4rem] min-w-0 touch-manipulation flex-col items-center justify-center gap-1 rounded-2xl border-[3px] border-[#160c28] text-white transition-[transform,opacity] active:translate-y-1 lg:min-h-[6rem] lg:flex-row lg:gap-3 ${phase === "repeat" ? "shadow-[0_4px_0_#160c28] hover:-translate-y-0.5" : now?.move === move ? "scale-105 shadow-[0_0_0_3px_#fff,0_0_1.6rem_#fff]" : "opacity-55"}`} style={{ background: `linear-gradient(${MOVE_TONE[move][0]}, ${MOVE_TONE[move][1]})` }}><MoveArt move={move} className="h-8 lg:h-12" /><b className="max-w-full truncate px-0.5 text-xs max-[359px]:px-0 max-[359px]:tracking-tight font-extrabold leading-tight [text-shadow:0_1px_2px_#160c28,0_0_3px_#160c28] lg:text-[1.35rem]">{c.moves[move]}</b></button>
              ))}
            </div>
          )}
        </Dock>
      } />
  );
}

/** The seven, each one around her own middle, a blink after the one beside her. */
function Dancers({ game, now, mood }: { game: PartProps["game"]; now: { move: Move; n: number } | null; mood: "excited" | "happy" }) {
  const wide = useWide(), concept = debutWork(game).concept ?? "elegant", rows = wide ? ROWS.wide.map(([x, y, s]) => [x, y + 8, s]) : ROWS.phone.map(([x, y, s]) => [x, y + 16, s]);
  return (
    <span aria-hidden="true" className="absolute inset-0 block [container-type:size]">
      {theSeven(game).map((t, i) => ({ t, i })).sort((a, b) => Number([0, 4, 5].includes(a.i)) - Number([0, 4, 5].includes(b.i))).map(({ t, i }) => { const [x, y, s] = rows[i]; return (
        <span key={t.id} className="ms-move absolute inset-0 block" data-move={now?.move} style={{ transformOrigin: `${x}% 90%`, transitionDelay: `${i * 22}ms`, animationDelay: `${i * 22}ms` }}><Person face={faceOf(t.look)} outfit={concept} expression={mood} x={x} y={y} loose half={`calc(${wide ? "min(14cqh, 5.8cqw)" : "min(12.5cqh, 11.5cqw)"} * ${s})`} move={i % 2 ? "ms-breathe" : "ms-live-idle"} style={{ maskImage: "linear-gradient(to top, transparent 2%, #000 22%)" }} /></span>
      ); })}
    </span>
  );
}
