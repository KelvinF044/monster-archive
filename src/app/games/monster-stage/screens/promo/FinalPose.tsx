import * as m from "motion/react-m";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { getPromoCopy } from "../../content/promo-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconSparkle } from "../../icons";
import { SPRING } from "../../motion-tokens";
import Portrait from "../../portrait";
import { autoPose, EXPRESSIONS, finishShow, poseNote, posePoints, poseViral, type Expression, type ShowId } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { useWide } from "../../sheets/debut/place";
import Person from "../../sheets/road/person";
import { givenName } from "../../stage/cast";
import { Glow, GO, NightFrame, Painting, range, SKIP } from "../debut/night-parts";
import { CeilingBeams, HeartsUp, PosePerson, SET_EYE, SET_LAMPS, setOf, SLOT_LOOK } from "./promo-parts";

/** One turn of the focus, in seconds, and the moment of it in which the light of the camera goes on. */
const TURN = 2.2, CLICK = 0.72, NEAR = 0.3, HOLD = 1700;
/** 0..1: how close to the light. */
const timingAt = (phase: number) => Math.max(0, Math.min(1, 1.12 - Math.abs(phase - CLICK) / NEAR));
/** Where the other six stand, far behind her: x, y, size. */
const FAR = [[8, 46, 0.46], [24, 41, 0.4], [92, 46, 0.46], [76, 41, 0.4], [36, 38, 0.34], [64, 38, 0.34]];

/** The last seconds of the song. One of the seven, one face, one click: the picture that everybody is going to remember. */
export default function FinalPose({ game, setGame, locale, show }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; show: ShowId }) {
  const copy = getPromoCopy(locale), c = copy.show, { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), look = SLOT_LOOK[show], seven = theSeven(game), concept = debutWork(game).concept ?? "elegant";
  const [first] = useState(() => autoPose(game)), [who, setWho] = useState(seven[0]?.id ?? ""), [face, setFace] = useState<Expression>("smile"), [shot, setShot] = useState<{ who: string; face: Expression; timing?: number } | null>(null);
  const her = seven.find((t) => t.id === (shot?.who ?? who)) ?? seven[0], now = shot?.face ?? face, note = poseNote(game, her.id, now), eye = SET_EYE[show][wide ? "wide" : "phone"];
  const lens = useRef<HTMLDivElement>(null), start = useRef(0);

  // The ring closes on her, again and again: nobody loses the picture by being late.
  useEffect(() => {
    const el = lens.current;
    if (!el || shot) return;
    let id = 0;
    start.current = performance.now();
    const step = (t: number) => {
      id = requestAnimationFrame(step);
      const phase = (((t - start.current) / 1000) % TURN) / TURN, near = timingAt(phase);
      el.dataset.light = near >= 0.85 ? "on" : "off";
      if (calm) return;
      const size = phase < CLICK ? 2.3 - 1.3 * (phase / CLICK) : 1 - 0.32 * ((phase - CLICK) / (1 - CLICK));
      el.style.setProperty("--ring", size.toFixed(3)); el.style.setProperty("--ring-a", (phase < 0.08 ? phase / 0.08 : phase > 0.88 ? (1 - phase) / 0.12 : 1).toFixed(2));
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [shot, calm]);

  const done = useRef(false);
  const close = useCallback((s: { who: string; face: Expression; timing?: number }) => { if (done.current) return; done.current = true; setGame(finishShow(game, s.who, s.face, s.timing)); }, [game, setGame]);
  useEffect(() => { if (!shot) return; const id = window.setTimeout(() => close(shot), HOLD); return () => window.clearTimeout(id); }, [shot, close]);
  const press = () => {
    if (shot) return;
    const timing = Number(timingAt((((performance.now() - start.current) / 1000) % TURN) / TURN).toFixed(2));
    play("reveal"); setShot({ who, face, timing });
  };
  const auto = () => { const best = first ?? { who, expression: face }; play("reveal"); setShot({ who: best.who, face: best.expression }); };
  // Space and Enter are the shutter, from anywhere that is not a button.
  const onKey = useEffectEvent((e: KeyboardEvent) => { if ((e.key !== " " && e.key !== "Enter") || e.repeat || (e.target instanceof Element && e.target.closest("button"))) return; e.preventDefault(); if (shot) close(shot); else press(); });
  useEffect(() => { const on = (e: KeyboardEvent) => onKey(e); window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on); }, []);

  const points = shot ? posePoints(game, shot.who, shot.face, shot.timing) : posePoints(game, her.id, now, 1), viral = shot ? poseViral(game, shot.who, shot.face, shot.timing) : false;
  const click = !shot ? "" : shot.timing === undefined ? c.click.auto : shot.timing >= 0.85 ? c.click.perfect : shot.timing >= 0.45 ? c.click.good : c.click.soft;
  const others = seven.filter((t) => t.id !== her.id);

  return (
    <NightFrame part="pose" testId="show" data-show={show} data-shot={shot ? 1 : undefined} label={c.pose} className="flex flex-col bg-[#12082a] lg:block">
      {/* What the camera sees. */}
      <div ref={lens} data-light="off" className="group/lens relative min-h-0 flex-1 overflow-hidden [container-type:size] lg:absolute lg:inset-y-0 lg:left-0 lg:w-[62%]">
        <m.div className="absolute inset-0" animate={{ scale: shot ? 1.07 : 1 }} transition={{ duration: calm ? 0 : shot ? 0.12 : 0.5 }}>
          <Painting name={setOf(show)} x={eye[0]} y={eye[1]} zoom={eye[2] * 1.1}>{SET_LAMPS[show].map(([x, y, r, tone], i) => <Glow key={i} x={x} y={y} r={r} c={tone} a={0.6} d={(i * 0.8) % 4} />)}</Painting>
          <CeilingBeams colors={[look.c, "#ffffff", look.b]} n={5} />
          <i aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(transparent 40%, ${look.a}cc)` }} />
          <div aria-hidden="true" className="absolute inset-0 brightness-[0.62] saturate-[0.85]">{others.map((t, i) => <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression="happy" x={FAR[i][0]} y={FAR[i][1]} half={`calc(min(19cqh, 24cqw) * ${FAR[i][2]})`} move={i % 2 ? "ms-breathe" : "ms-live-idle"} loose />)}</div>
          <i aria-hidden="true" className="ms-softlight absolute left-1/2 top-[2%] block h-[96%] w-[96%] -translate-x-1/2 mix-blend-screen" style={{ background: `radial-gradient(closest-side, ${look.c}88, transparent)` }} />
          <m.div key={`${her.id}${now}`} aria-hidden="true" initial={calm ? false : { opacity: 0.4, scale: 0.97 }} animate={{ opacity: 1, scale: 1, transition: SPRING.pop }} className="absolute inset-0 origin-[50%_60%]"><PosePerson face={faceOf(her.look)} outfit={concept} pose={now} y={wide ? 41 : 44} half={wide ? "min(18.5cqh, 21cqw)" : "min(20cqh, 23cqw)"} move={shot ? "" : "ms-breathe"} /></m.div>
          {now === "heart" ? <HeartsUp className="inset-x-[14%] bottom-[26%] h-1" /> : null}
          <Fans step={4} tones={fanTones(game)} size="min(13cqw, 13cqh)" dark="#140828" className="!bottom-[-3cqh]" />
        </m.div>
        {/* The viewfinder. */}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity ${shot ? "opacity-0" : ""}`}>
          <i className="absolute inset-0 bg-[radial-gradient(75%_75%_at_50%_45%,transparent_60%,rgba(12,4,30,0.55))]" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-[4%] h-[92%] w-[92%]" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">{["M0 9V0H7", "M93 0H100V9", "M100 91V100H93", "M7 100H0V91"].map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}</svg>
          <span className="absolute left-1/2 top-[41%] block aspect-square w-[min(47cqh,56cqw)] -translate-x-1/2 -translate-y-1/2 max-lg:top-[44%]">
            <i className="absolute inset-0 rounded-full border-[3px] border-dashed border-white/90" />
            <i className="absolute inset-0 rounded-full border-[5px] border-[#ffe27a] opacity-0 transition-opacity duration-75 group-data-[light=on]/lens:opacity-100 group-data-[light=on]/lens:shadow-[0_0_2rem_#ffe27a,inset_0_0_2rem_rgba(255,226,122,0.6)]" />
            {calm ? null : <i className="absolute inset-0 rounded-full border-[4px] border-[#ff5fa2]" style={{ transform: "scale(var(--ring, 2))", opacity: "var(--ring-a, 0)" }} />}
          </span>
          <i className="absolute right-[7%] top-[7%] block h-5 w-5 rounded-full border-[3px] border-[#160c28] bg-[#5a1a2c] group-data-[light=on]/lens:bg-[#ff3f5a] group-data-[light=on]/lens:shadow-[0_0_1.2rem_0.3rem_#ff3f5a] lg:h-7 lg:w-7" />
        </div>
        <header className={`absolute inset-x-0 top-0 z-10 bg-[linear-gradient(rgba(12,4,30,0.8),transparent)] px-3 pb-8 pt-3 transition-opacity lg:px-6 lg:pt-4 ${shot ? "opacity-0" : ""}`}><h1 className="font-display text-2xl font-normal leading-tight [text-shadow:0_2px_0_#160c28] lg:text-4xl">{c.pose}</h1><p className="mr-8 max-w-[34rem] text-[0.8rem] font-semibold leading-snug [text-shadow:0_1px_4px_#000] lg:text-lg lg:leading-snug">{c.poseHint}</p></header>
        {/* The picture. */}
        {shot ? (<>
          {calm ? null : <i aria-hidden="true" className="ms-shutter pointer-events-none absolute inset-0 z-20 bg-white" style={{ animationName: "ms-flashout" }} />}
          <m.button type="button" autoFocus data-testid="show-pose-done" onClick={() => close(shot)} initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} className="absolute inset-0 z-10 flex flex-col items-center justify-end border-[0.7rem] border-white pb-0 text-center lg:border-[1rem]">
            <span role="status" className="block w-full bg-white px-3 pb-1 pt-2 text-[#2a1636]"><b className="block font-display text-2xl font-normal leading-tight text-[#e01b74] lg:text-4xl">{click}</b><span className="block text-sm font-bold leading-snug lg:text-lg">{viral ? c.viral(givenName(her)) : c.photo(givenName(her))}</span></span>
            <m.span initial={calm ? false : { scale: 2.2, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -7, transition: { ...SPRING.pop, delay: 0.3 } }} className="absolute right-[6%] top-[7%] rounded-2xl border-4 border-[#160c28] bg-[#ffe27a] px-4 py-1 font-display text-4xl font-normal leading-tight text-[#2a1636] lg:text-6xl">+{points}</m.span>
          </m.button>
        </>) : null}
      </div>
      {/* The choices. */}
      <div className={`relative z-10 flex shrink-0 flex-col gap-2 border-t-4 border-[#160c28] bg-[linear-gradient(#4a2a7c,#2a1450)] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 transition-opacity lg:absolute lg:inset-y-0 lg:right-0 lg:w-[38%] lg:justify-between lg:border-l-4 lg:border-t-0 lg:px-5 lg:py-4 ${shot ? "pointer-events-none opacity-60" : ""}`} inert={shot !== null}>
        <fieldset className="min-w-0"><legend className="mb-1 text-sm font-extrabold lg:text-lg">{c.poseWho}<span aria-hidden="true" className="ml-1.5 text-[#ffe27a] lg:hidden">{givenName(her)}</span></legend>
          <div className="grid grid-cols-7 gap-1 lg:grid-cols-4 lg:gap-2">
            {seven.map((t) => { const on = t.id === who; return (
              <button key={t.id} type="button" data-testid={`show-pose-who-${t.id}`} aria-pressed={on} aria-label={givenName(t)} onClick={() => { play("click"); setWho(t.id); }} className={`flex min-w-0 flex-col items-center rounded-xl border-[3px] border-[#160c28] p-0.5 transition-transform lg:rounded-2xl ${on ? "-translate-y-0.5 bg-[#ffe27a] text-[#2a1636]" : "bg-[#fffaf0] text-[#2a1636] hover:bg-white"}`}>
                <Portrait look={t.look} expression={on ? "happy" : "normal"} className="aspect-square w-full max-w-[3.6rem] rounded-lg border-2 border-[#160c28] bg-[#cdb9f2] short:max-w-[3.3rem]" /><span className="hidden max-w-full truncate font-extrabold leading-tight lg:block lg:text-[0.92rem]">{givenName(t)}</span></button>
            ); })}
          </div>
        </fieldset>
        <fieldset className="min-w-0"><legend className="mb-1 text-sm font-extrabold lg:text-lg">{c.poseFace}</legend>
          <div className="grid grid-cols-4 gap-1.5 lg:gap-2">
            {EXPRESSIONS.map((e) => { const on = e === face; return (
              <button key={e} type="button" data-testid={`show-pose-${e}`} aria-pressed={on} title={c.faceHints[e]} onClick={() => { play("click"); setFace(e); }} className={`min-w-0 overflow-hidden rounded-xl border-[3px] border-[#160c28] transition-transform lg:rounded-2xl ${on ? "-translate-y-0.5 bg-[#ffe27a] text-[#2a1636]" : "bg-[#fffaf0] text-[#2a1636] hover:bg-white"}`}>
                <span aria-hidden="true" className="relative block h-[3.9rem] overflow-hidden border-b-[3px] border-[#160c28] [container-type:size] lg:h-[5.6rem] short:h-[4.8rem]" style={{ background: `linear-gradient(${look.c}, ${look.b})` }}><PosePerson face={faceOf(her.look)} outfit={concept} pose={e} y={e === "heart" ? 38 : 48} half={e === "heart" ? "25cqh" : "33cqh"} loose /></span>
                <span className="block whitespace-nowrap py-0.5 text-xs font-extrabold leading-snug tracking-tighter max-[359px]:flex max-[359px]:min-h-[1.85rem] max-[359px]:items-center max-[359px]:justify-center max-[359px]:whitespace-normal max-[359px]:leading-none lg:tracking-normal lg:text-[0.92rem]">{c.expressions[e]}</span></button>
            ); })}
          </div>
        </fieldset>
        <p role="status" className="flex min-h-8 flex-wrap items-center justify-center gap-x-2 text-center text-[0.82rem] font-bold leading-snug lg:text-base"><b className="rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 font-extrabold text-[#3a2400]">{c.worth(points)}</b>{note ? <span className="flex items-center gap-1">{note === "fits" ? <IconSparkle size={16} duo={false} className="text-[#ffe27a]" /> : null}{c.note[note]}</span> : null}</p>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button type="button" data-testid="show-pose-press" onPointerDown={(e) => { if (e.button === 0) press(); }} onClick={press} className={`${GO} touch-manipulation !min-h-[3.8rem] !text-2xl lg:!min-h-[4.6rem] lg:!text-3xl`}><Shutter />{c.press}</button>
          <button type="button" data-testid="show-pose-auto" onClick={auto} className={`${SKIP} !min-h-[3.8rem] max-w-[8.5rem] !px-3 text-center leading-tight`}>{c.poseAuto}</button>
        </div>
      </div>
    </NightFrame>
  );
}
/** The six blades of the lens. */
const Shutter = () => <svg viewBox="0 0 40 40" aria-hidden="true" className="h-8 w-8 lg:h-10 lg:w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="20" cy="20" r="16" />{range(6).map((i) => <path key={i} d="M20 12L33 12" transform={`rotate(${i * 60} 20 20)`} />)}</svg>;
