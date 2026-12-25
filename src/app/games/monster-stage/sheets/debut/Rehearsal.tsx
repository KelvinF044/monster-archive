import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../../backdrops";
import { getDebutCopy } from "../../content/debut-copy";
import { hypeName } from "../../content/launch-copy";
import { PARTS, REHEARSAL, REHEARSAL_PIECES, debutWork, rehearsalBlock, rehearsalGain, rehearsalWait, rehearse, type Rehearsal as RehearsalRecord } from "../../debut";
import type { GameState, Rank } from "../../engine";
import { expressionOf } from "../../expressions";
import { faceOf } from "../../face";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconMic, IconSparkle } from "../../icons";
import { SPRING } from "../../motion-tokens";
import Portrait from "../../portrait";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { givenName } from "../../stage/cast";
import type { StagePerformance, StageSceneHandle } from "../../stage/contract";
import { buildSong } from "../../stage/music/song";
import { loadStagePrefs } from "../../stage/prefs";
import StageScene from "../../stage/scene/StageScene";
import { CONCEPT_PALETTES } from "../../stage/scene/palette";
import { sevenShow, trioOf, type SevenShow } from "../../stage/seven";
import { getSevenCopy } from "../../stage/seven-copy";
import { DebutCover } from "../../stage/SingleCover";
import { accuracyBand, getStageCopy } from "../../stage/stage-copy";
import StageFlow from "../../stage/StageFlow";
import RankBadge from "../../ui/RankBadge";
import type { Copy } from "../../ui/shared";
import Person from "../road/person";
import { SheetHead } from "../SheetFrame";
import { coverFaces, groupOf, single as singleOf } from "./data";

/** Left edge, colour, and the two angles each light swings between (like StageRoom, in the colours of the concept). */
const BEAMS: [string, string, string, string][] = [["4%", "--ms-c1", "-34deg", "-6deg"], ["30%", "--ms-c3", "16deg", "-14deg"], ["58%", "--ms-c2", "-12deg", "18deg"], ["86%", "--ms-c1", "32deg", "4deg"]];
/**
 * Where the seven stand: x and middle of the face in percent of their row, and half of the head (a CSS length). In the
 * order of the parts. The four of the first ones stand on a riser, which hides how much of each one was drawn.
 */
type Row = "back" | "front";
const SPOTS: [Row, number][] = [["back", 38], ["back", 14], ["back", 86], ["back", 62], ["front", 26], ["front", 74], ["front", 50]];
const ROWS: Record<Row, { y: number; half: string; box: string }> = {
  back: { y: 61, half: "min(17.4cqh, 5.8cqw + 0.4rem)", box: "h-[66%] brightness-[0.78]" }, front: { y: 68, half: "min(14.4cqh, 7cqw + 0.5rem)", box: "h-full" },
};
const HYPE: Record<Rank, number> = { D: 0.15, C: 0.3, B: 0.5, A: 0.7, S: 0.88, SS: 1 };
const moodOf = (grade: Rank) => (grade === "D" || grade === "C" ? "low" : grade === "B" || grade === "A" ? "mid" : "high");

/**
 * The full rehearsal: who can go, the Stage with the seven, and what it was worth. Nothing is written in the save before
 * the end of the song: leaving in the middle, or reloading the page, comes back to the start and costs nothing.
 */
export default function Rehearsal({ game, setGame, locale, onClose }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void }) {
  const [at, setAt] = useState<"prepare" | "stage" | "result">("prepare");
  /** Score to beat, from before this song. */
  const [before, setBefore] = useState<number | null>(null);
  const made = singleOf(game, locale), names = useMemo(() => { const { parts } = getDebutCopy(locale).single; return Object.fromEntries(PARTS.map((p) => [p, parts[p].name])) as SevenShow["parts"]; }, [locale]);
  // The same object while the song plays: the Stage starts again when it changes.
  const live = useMemo(() => (made ? sevenShow(game, made.sheet, names, true) : null), [game, made, names]), [show, setShow] = useState<SevenShow | null>(null);
  if (!made || !live) return null;

  const done = (performance: StagePerformance) => {
    const next = rehearse(game, performance);
    if (next === game) { setAt("prepare"); return; }
    setBefore(debutWork(game).best?.score ?? null);
    setGame(next);
    setAt("result");
  };
  const go = () => { setShow(live); setAt("stage"); };
  const last = debutWork(game).rehearsals[0];
  return (
    <>
      {at === "result" && last ? <Result game={game} locale={locale} show={show ?? live} record={last} before={before} onAgain={() => setAt("prepare")} onDone={onClose} />
        : <Prepare game={game} locale={locale} show={live} still={at === "stage"} onGo={go} onClose={onClose} />}
      {at === "stage" && show ? (
        <StageFlow trainees={[]} style={made.single.style} seed={made.single.seed} venue="hall" seven={show} sticks={fanTones(game)} onBack={() => setAt("prepare")} onDone={done} />
      ) : null}
    </>
  );
}

/** The empty hall in the colours of the concept. */
function Hall({ show, still = false, testId, children }: { show: SevenShow; still?: boolean; testId: string; children: ReactNode }) {
  const { beams, led } = CONCEPT_PALETTES[show.concept];
  return (
    <section data-testid={testId} data-still={still || loadStagePrefs().light ? "" : undefined} style={{ "--ms-c1": beams[0], "--ms-c2": beams[1], "--ms-c3": beams[2], "--ms-ink": led[0], "--ms-deep": led[1] } as CSSProperties}
      className="ms-room relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b0716]">
      <div className="absolute inset-0 scale-105 blur-[3px]"><Backdrop id="showcase" /></div>
      <div aria-hidden="true" className="ms-room-wash absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {BEAMS.map(([left, colour, from, to], i) => <i key={left} className="ms-room-beam" style={{ left, "--c": `var(${colour})`, "--from": from, "--to": to, animationDuration: `${7 + i * 1.6}s` } as CSSProperties} />)}
      </div>
      {children}
    </section>
  );
}

function Prepare({ game, locale, show, still, onGo, onClose }: { game: GameState; locale: Locale; show: SevenShow; still: boolean; onGo: () => void; onClose: () => void }) {
  const c = getDebutCopy(locale).rehearsal, x = getSevenCopy(locale), { away, tired, open } = rehearsalBlock(game), gain = rehearsalGain(game), { rehearsals, best } = debutWork(game);
  const seven = PARTS.flatMap((part, i) => { const t = game.trainees.find((p) => p.id === show.performers[show.sings[i]]?.id); return t ? [{ part, t }] : []; });
  const isAway = (id: string) => away.some((t) => t.id === id), isTired = (id: string) => tired.some((t) => t.id === id);
  const stop = away.length ? c.away(new Intl.ListFormat(locale, { type: "conjunction" }).format(away.map(givenName))) : tired.length ? c.tired : null;
  const line = (row: Row) => (
    <div aria-hidden="true" className={`absolute inset-x-0 top-0 overflow-hidden [container-type:size] ${ROWS[row].box}`}>
      {seven.map(({ part, t }, i) => {
        const [mine, x] = SPOTS[PARTS.indexOf(part)], { y, half } = ROWS[row];
        if (mine !== row) return null;
        // Whoever is out on a job left her light on the floor.
        if (isAway(t.id)) return <i key={part} className="ms-softlight absolute bottom-[4%] block h-[9%] w-[13%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.75),transparent)]" style={{ left: `${x}%` }} />;
        return <Person key={part} face={faceOf(t.look)} outfit={show.concept} expression={expressionOf(t)} x={x} y={y} half={part === "killing" ? `calc(${half} * 1.08)` : half} move={i % 2 ? "ms-breathe" : "ms-live-idle"} />;
      })}
    </div>
  );
  return (
    <Hall show={show} still={still} testId="rehearsal">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex h-[38%] min-h-0 shrink-0 flex-col lg:h-auto lg:flex-1">
          <SheetHead title={c.title} hint={c.hint} onClose={onClose} />
          <div className="relative min-h-0 flex-1">
            <i aria-hidden="true" className="ms-floor" />
            {line("back")}
            <i aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-[34%] border-t-[3px] border-[var(--ms-c3)] bg-[linear-gradient(var(--ms-deep),#07040f)] shadow-[0_-0.6rem_2rem_-0.4rem_var(--ms-c1)]" />
            {line("front")}
            <i aria-hidden="true" className="ms-floor-edge" />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col border-t border-white/10 bg-[#0d0817]/88 lg:w-[29rem] lg:flex-none lg:border-l lg:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto p-3 lg:flex lg:flex-col lg:justify-center lg:p-5">
            <div className="flex items-center gap-3">
              <DebutCover concept={show.concept} title={show.title} group={groupOf(game)} faces={coverFaces(game)} className="ms-rise w-16 shrink-0 rounded-xl shadow-[0_0_2rem_-0.4rem_var(--ms-c1)] lg:w-24" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xl leading-tight text-white lg:text-3xl">{show.title}</p>
                {best ? (
                  <p data-testid="rehearsal-best" className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-zinc-200">{c.best}: <b className="tabular-nums text-amber-200">{best.score}</b><RankBadge rank={best.grade} /></p>
                ) : <p className="mt-1 text-sm text-zinc-300">{x.none}</p>}
              </div>
              {rehearsals.length > 1 ? (
                <ol title={x.last} aria-label={x.last} className="hidden h-14 items-end gap-1 min-[360px]:flex">
                  {[...rehearsals].reverse().map((r, i) => <li key={i} title={x.score(r.score)} aria-label={x.score(r.score)} className={`w-2 rounded-t ${r.counted ? "bg-[var(--ms-c1)]" : "bg-white/35"}`} style={{ height: `${Math.max(8, r.score)}%` }} />)}
                </ol>
              ) : null}
            </div>
            <ul className="mt-3 space-y-1">
              {seven.map(({ part, t }, i) => {
                const gone = isAway(t.id), low = isTired(t.id), energy = Math.round(t.energy);
                return (
                  <li key={part} data-testid="rehearsal-singer" data-trainee-id={t.id} data-part={part} data-state={gone ? "away" : low ? "tired" : "ready"} style={{ animationDelay: `${i * 0.04}s` }}
                    className={`ms-rise flex h-11 items-center gap-2.5 rounded-xl border px-2 ${gone || low ? "border-amber-300/60 bg-amber-400/15" : "border-white/10 bg-white/5"}`}>
                    <Portrait look={t.look} expression={expressionOf(t)} title={t.name} className="h-9 w-9 shrink-0 rounded-full" />
                    <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-sm text-white">{givenName(t)}</b><span className={`flex items-center gap-1 text-xs ${part === "killing" ? "text-amber-200" : "text-zinc-300"}`}>{part === "killing" ? <IconSparkle size={11} duo={false} className="shrink-0" /> : null}<span className="truncate">{show.parts[part]}</span></span></span>
                    <span className="w-24 shrink-0 text-right text-xs font-semibold tabular-nums lg:w-32">
                      <span className={gone || low ? "text-amber-200" : "text-zinc-200"}>{x.energy} {energy}</span>
                      <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-black/50"><i className={`block h-full rounded-full ${energy < REHEARSAL.minEnergy ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${energy}%` }} /></span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <footer className="shrink-0 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-5 lg:pb-5">
            <p role="status" data-testid="rehearsal-status" data-gain={gain} className={`text-pretty text-sm ${stop ? "text-amber-200" : "text-zinc-100"}`}>{stop ?? (gain ? c.gain : c.wait(rehearsalWait(game)))}</p>
            <button type="button" data-testid="rehearsal-go" disabled={!open} onClick={onGo}
              className={`mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#e01b74] text-lg font-semibold text-white enabled:hover:bg-[#f0338a] disabled:bg-white/10 disabled:text-zinc-400 ${open ? "ms-ready" : ""}`}><IconMic size={18} />{rehearsals.length ? c.again : c.go}</button>
          </footer>
        </div>
      </div>
    </Hall>
  );
}

/** The song is over and the lights are still on: the score, where it came from, and the best one so far. */
function Result({ game, locale, show, record, before, onAgain, onDone }: { game: GameState; locale: Locale; show: SevenShow; record: RehearsalRecord; before: number | null; onAgain: () => void; onDone: () => void }) {
  const c = getDebutCopy(locale).rehearsal, x = getSevenCopy(locale), t = getStageCopy(locale).result, { single, best, rehearsals } = debutWork(game), { play } = useSfx();
  const scene = useRef<StageSceneHandle>(null), sound = useRef(play);
  const [still] = useState(prefersReducedMotion), [light] = useState(() => loadStagePrefs().light);
  const [clock] = useState(() => { const from = window.performance.now() - 8000; return () => (window.performance.now() - from) / 1000; });
  const [beat] = useState(() => buildSong(single!.style, single!.seed, "single", show.concept).beat);
  const { grade, score, performance } = record, pieces = record.pieces ?? {}, good = grade !== "D" && grade !== "C", top = before === null || score > before, lines = c.lines[moodOf(grade)];
  const STAMP = still ? 0 : 1.5;
  useEffect(() => { sound.current = play; });
  useEffect(() => {
    scene.current?.setSection("chorus");
    scene.current?.setHype(HYPE[grade]);
    const timer = window.setTimeout(() => { scene.current?.finale(good); sound.current("stamp"); if (good) sound.current("fanfare"); }, STAMP * 1000);
    return () => window.clearTimeout(timer);
  }, [grade, good, STAMP]);
  const most = Math.max(1, ...REHEARSAL_PIECES.map((p) => Math.abs(pieces[p] ?? 0)));
  const shown = REHEARSAL_PIECES.filter((p) => p === "training" || p === "stage" || (pieces[p] ?? 0) !== 0), played = performance?.mode === "play" ? performance : null;
  const { beams, led } = CONCEPT_PALETTES[show.concept];
  return (
    <section data-testid="rehearsal-result" data-grade={grade} data-score={score} data-counted={record.counted ? "true" : "false"} style={{ "--ms-c1": beams[0], "--ms-c2": beams[1], "--ms-c3": beams[2], "--ms-ink": led[0], "--ms-deep": led[1] } as CSSProperties}
      className="ms-room relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#07040f]">
      <div className="ms-curtain absolute inset-x-0 top-0 h-[44%] lg:inset-y-0 lg:left-0 lg:right-[29rem] lg:h-auto">
        <StageScene ref={scene} venue="hall" style={single!.style} beat={beat} performers={show.performers} laneOf={trioOf(show, "chorus")} killing={show.fronts.killing?.[1] ?? 0} fronts={show.fronts} concept={show.concept} empty={show.empty} time={clock} paused={false} sticks={fanTones(game)} light={light} />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(7,4,15,0.35),transparent_18%,transparent_70%,#07040f)] lg:bg-[linear-gradient(to_top,rgba(7,4,15,0.85),transparent_30%),linear-gradient(to_left,#07040f,transparent_16%)]" />
      </div>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row lg:items-stretch">
        <div className="flex h-[34%] shrink-0 items-end p-3 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-6">
          <div className="ms-rise flex max-w-full items-center gap-3 rounded-2xl border border-white/15 bg-black/65 p-1.5 pr-4">
            <DebutCover concept={show.concept} title={show.title} group={groupOf(game)} faces={coverFaces(game)} className="h-12 w-12 shrink-0 rounded-xl lg:h-16 lg:w-16" />
            <span className="min-w-0"><b className="block truncate font-display text-lg leading-tight text-white lg:text-2xl">{show.title}</b><span className="block truncate text-xs text-zinc-300 lg:text-sm">{groupOf(game)}</span></span>
          </div>
        </div>
        <m.div initial={still ? false : { opacity: 0, y: 44 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.2 } }} className="flex min-h-0 flex-1 flex-col rounded-t-3xl border-t border-white/15 bg-[#0d0817]/92 lg:w-[29rem] lg:flex-none lg:rounded-none lg:border-l lg:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex min-h-full flex-col justify-center gap-2.5 p-3.5 lg:p-5">
              <div className="text-center">
                <h2 className="text-sm font-semibold text-[#ff9cc9]">{c.result}</h2>
                <div className="mt-0.5 flex items-center justify-center gap-4">
                  <span className="font-display text-6xl leading-none text-white lg:text-7xl"><CountUp value={score} instant={still} duration={0.9} delay={0.5} /></span>
                  <span className="relative flex h-14 w-14 items-center justify-center">
                    {still ? null : <i aria-hidden="true" className="ms-stamp-ring" style={{ animationDelay: `${STAMP}s` }} />}
                    <m.span initial={still ? false : { scale: 3, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -6, transition: { ...SPRING.pop, delay: STAMP } }} className="ms-grade"><RankBadge rank={grade} /></m.span>
                  </span>
                </div>
                <p className="mt-1.5 text-sm">
                  {top ? <b data-testid="rehearsal-record" className="ms-rise inline-block rounded-full bg-amber-300 px-3 py-0.5 text-[#3a2400]" style={{ animationDelay: `${STAMP}s` }}>{x.newBest}</b>
                    : best ? <span className="text-zinc-300">{c.best}: <b className="tabular-nums text-amber-200">{best.score}</b> ({best.grade})</span> : null}
                </p>
              </div>
              <section aria-label={x.piecesTitle} data-testid="rehearsal-pieces" className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                <h3 className="font-semibold text-violet-200">{x.piecesTitle}</h3>
                <dl className="mt-1.5 space-y-1">
                  {shown.map((p, i) => {
                    const n = pieces[p] ?? 0;
                    return (
                      <div key={p} data-testid={`rehearsal-piece-${p}`} data-value={n} className="grid grid-cols-[8.6rem_1fr_2.2rem] items-center gap-2">
                        <dt className="truncate text-zinc-200">{x.pieces[p]}{p === "stage" && !played ? <span className="text-zinc-400"> ({x.auto})</span> : null}</dt>
                        <dd aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-black/50"><m.i initial={still ? false : { scaleX: 0 }} animate={{ scaleX: 1, transition: { duration: 0.35, delay: still ? 0 : 0.5 + i * 0.08 } }} className={`block h-full origin-left rounded-full ${p === "stage" ? "bg-[#ff2e88]" : n < 0 ? "bg-zinc-500" : p === "training" ? "bg-violet-500" : "bg-sky-400"}`} style={{ width: `${(Math.abs(n) / most) * 100}%` }} /></dd>
                        <dd className={`text-right font-semibold tabular-nums ${n < 0 ? "text-zinc-300" : p === "stage" ? "text-pink-200" : "text-white"}`}>{p === "training" ? n : n < 0 ? `−${-n}` : `+${n}`}</dd>
                      </div>
                    );
                  })}
                </dl>
                {played ? <p className="mt-1.5 text-zinc-200">{t.accuracy}: <b className="tabular-nums">{Math.round(played.accuracy * 100)}%</b> · {t.maxCombo}: <b className="tabular-nums">{played.maxCombo}</b> · {t.performanceLine[accuracyBand(played.accuracy)]}</p> : null}
                <p className="mt-1 text-zinc-400">{x.piecesHint} {x.panelHint}</p>
              </section>
              <p data-testid="rehearsal-gains" className={`rounded-xl px-3 py-2 text-center text-sm font-semibold ${record.counted ? "bg-emerald-400/15 text-emerald-100" : "bg-white/5 text-zinc-200"}`}>{record.counted ? x.counted(REHEARSAL.harmony, REHEARSAL.hype, hypeName(locale, game)) : x.free}</p>
              <div className="flex items-center gap-2.5 text-sm">
                <Portrait look="mentor" title="Han Seol" className="h-10 w-10 shrink-0 rounded-full border border-white/40 bg-violet-300" />
                <p className="min-w-0 rounded-2xl rounded-bl-sm bg-white px-3 py-2 leading-snug text-violet-950">{lines[(game.day + rehearsals.length) % lines.length]}</p>
              </div>
            </div>
          </div>
          <footer className="flex shrink-0 gap-2 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:px-4">
            <button type="button" data-testid="rehearsal-again" onClick={onAgain} className="h-12 min-w-0 flex-1 rounded-full border border-white/25 px-3 text-sm font-semibold hover:bg-white/10 lg:text-base">{c.again}</button>
            <button type="button" data-testid="rehearsal-done" autoFocus onClick={onDone} className="h-12 min-w-0 flex-1 rounded-full bg-[#e01b74] px-3 font-semibold text-white hover:bg-[#f0338a]">{c.done}</button>
          </footer>
        </m.div>
      </div>
    </section>
  );
}
