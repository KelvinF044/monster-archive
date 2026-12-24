import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { HORN_STAR } from "../../agency/fans";
import { getLaunchCopy } from "../../content/launch-copy";
import { theSeven } from "../../debut";
import type { GameState } from "../../engine";
import type { Expression } from "../../expressions";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconSkip } from "../../icons";
import { useSfx } from "../../sfx/useSfx";
import { useWide, type Rows } from "../../sheets/debut/place";
import Person from "../../sheets/road/person";
import { getDebutExtra } from "./extra-copy";
import { Glow, Head, INK, Mentor, NightFrame, Painting, range, SKIP, Snow, useTurn } from "./night-parts";

/** Seconds that are left when the night opens, and how long the clock waits after midnight before the song goes out alone. */
const FROM = 24, WAIT = 4;
const two = (n: number) => String(n).padStart(2, "0");
const clockOf = (left: number) => (left > 0 ? `23:59:${two(60 - left)}` : `00:00:${two(-left)}`);
const ROWS: Record<"wide" | "phone", Rows> = {
  wide: [[27, 50, 1], [38, 24, 0.9], [89, 31, 0.9], [11, 31, 0.9], [73, 50, 1], [50, 46, 1.04], [62, 24, 0.9]],
  phone: [[20, 53, 1], [34, 25, 0.9], [88, 29, 0.9], [12, 29, 0.9], [80, 53, 1], [50, 49, 1.04], [65, 25, 0.9]],
};
const MOODS: Expression[] = ["happy", "excited", "normal", "excited", "happy", "excited", "normal"];

/**
 * The last seconds before midnight. The camera comes from the street to the window where the seven are, and the clock runs in
 * the sky. There is no wrong moment: pressing early turns the clock at once, and after midnight the song goes out by itself.
 */
export default function Midnight({ game, locale, held, onRelease }: { game: GameState; locale: Locale; /** Somebody is explaining something: the clock waits. */ held: boolean; onRelease: (how: "pressed" | "late" | "skipped") => void }) {
  const c = getLaunchCopy(locale).eve, x = getDebutExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion);
  const [left, setLeft] = useState(FROM), [turning, setTurning] = useState(false), gone = useRef(false), line = useTurn(c.mentor.length, 5200);
  const release = useRef(onRelease), sound = useRef(play);
  useEffect(() => { release.current = onRelease; sound.current = play; });
  const end = (how: "pressed" | "late" | "skipped") => { if (gone.current) return; gone.current = true; release.current(how); };

  // Second by second. Pressed early: the seconds that are left run at once.
  useEffect(() => {
    if (held && !turning) return;
    const id = window.setInterval(() => { if (!document.hidden) setLeft((n) => (turning && n <= 0 ? n : n - 1)); }, turning ? 42 : 1000);
    return () => window.clearInterval(id);
  }, [held, turning]);
  useEffect(() => {
    if (gone.current) return;
    if (turning) { if (left <= 0) end("pressed"); return; }
    if (left <= -WAIT) { end("late"); return; }
    if (left < FROM && left <= 10) sound.current(left === 0 ? "reveal" : "tick");
  }, [left, turning]);
  const press = () => { if (gone.current || turning) return; play("click"); if (calm || left <= 0) end("pressed"); else setTurning(true); };

  const near = left <= 10, text = clockOf(left), clock = (
    <div role="timer" aria-label={c.clock} data-testid="launch-clock" data-left={left} className="relative grid place-items-center text-center">
      {/* One ring of light for each second. */}
      {near && !calm ? <i key={left} aria-hidden="true" className="ms-nightring absolute left-1/2 top-1/2 block aspect-square w-[78%] rounded-full border-[0.3rem] border-[#ffe9a8]" /> : null}
      <b className={`relative block font-display font-normal leading-none tabular-nums [-webkit-text-stroke:0.4rem_#160c28] [paint-order:stroke_fill] ${left <= 0 ? "text-[#ff8fc6]" : near ? "text-[#ffe27a]" : "text-white"} text-[min(17.500vw,4.6rem)] lg:text-[min(7.6vw,8.500rem)]`} style={{ textShadow: `0 0 2.4rem ${near ? "rgba(255,190,90,0.95)" : "rgba(170,120,255,0.95)"}` }}>{text.split("").map((ch, i) => <span key={i} className={`inline-block text-center ${ch === ":" ? "w-[0.26em]" : "w-[0.5em]"}`}>{ch}</span>)}</b>
      <span aria-live={left === 10 || left === 0 ? "polite" : "off"} className="relative mt-0.5 block text-sm font-extrabold text-[#ffe9ff] [text-shadow:0_1px_4px_#000,0_0_10px_#000] lg:mt-1.5 lg:text-xl">{left > 0 ? c.seconds(left) : c.late.split(/(?<=[.!])\s/)[0]}</span>
    </div>
  );
  const button = (
    <span className="relative block h-[6.6rem] w-[6.6rem] shrink-0 lg:h-[min(23vh,11.500rem)] lg:w-[min(23vh,11.500rem)]">
      {/* What moves with the clock is around the button; the button itself stays still under the finger. */}
      <i aria-hidden="true" className="ms-softlight absolute -inset-[34%] block rounded-full bg-[radial-gradient(closest-side,rgba(255,60,150,0.75),transparent)]" />
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90"><circle cx="50" cy="50" r="46" fill="none" stroke={INK} strokeWidth="8" /><circle cx="50" cy="50" r="46" fill="none" stroke="#5a3a9c" strokeWidth="4.500" /><circle cx="50" cy="50" r="46" fill="none" stroke="#ffe27a" strokeWidth="4.500" strokeLinecap="round" strokeDasharray="289" strokeDashoffset={289 * Math.max(0, left / FROM)} style={{ transition: turning || calm ? "none" : "stroke-dashoffset 1s linear" }} /></svg>
      <button type="button" data-testid="launch-press" onClick={press} aria-disabled={turning} className="absolute inset-[9%] flex flex-col items-center justify-center rounded-full border-4 border-white bg-[radial-gradient(circle_at_35%_28%,#ff7ab8,#e01b74_58%,#a80f55)] font-display text-xl font-normal leading-none text-white shadow-[0_0.35rem_0_#160c28] transition-transform hover:scale-[1.04] active:scale-95 lg:text-[min(4.6vh,2.300rem)]"><svg viewBox="0 0 24 24" aria-hidden="true" className="mb-0.5 h-7 w-7 lg:h-[34%] lg:w-[34%]"><path d="M7 4l13 8-13 8Z" fill="#fff" stroke={INK} strokeWidth="1.500" strokeLinejoin="round" /></svg>{c.press}</button>
    </span>
  );
  const skip = <button type="button" data-testid="launch-skip" onClick={() => { play("click"); end("skipped"); }} className={SKIP}><IconSkip size={18} duo={false} />{x.skip}</button>;
  return (
    <NightFrame part="midnight" label={c.title} className="bg-[#1a1040]">
      <div className="absolute inset-0 [container-type:size]"><Painting name="midnight" x={wide ? 0.51 : 0.7} y={wide ? 0.36 : 0} zoom={wide ? 1.6 : 1.15}><Glow x={905} y={260} r={260} c="rgba(200,130,255,0.55)" />{SKY.map(([sx, sy], i) => <i key={i} className="ms-twinkle absolute block h-1 w-1 rounded-full bg-white shadow-[0_0_6px_#fff] lg:h-1.5 lg:w-1.5" style={{ left: `${sx / 13.44}%`, top: `${sy / 7.68}%`, animationDelay: `${-i * 0.7}s` }} />)}</Painting></div>
      <Snow n={wide ? 26 : 14} />
      {/* The wall of the building, with the window of the lounge. */}
      <div aria-hidden="true" className="ms-nightwall absolute inset-x-0 bottom-0 top-[31%] border-t-[5px] border-[#160c28] lg:inset-y-0 lg:right-[36%] lg:border-r-[6px] lg:border-t-0">
        <Edge wide={wide} />
      </div>
      <Lounge game={game} wide={wide} calm={calm} near={near} className="left-[4%] right-[4%] top-[35.500%] bottom-[11.8rem] lg:bottom-[9%] lg:left-[3%] lg:right-[40%] lg:top-[19.500%]" />
      {calm ? null : <Arrival />}
      <Snow n={wide ? 16 : 10} className="z-[3]" />

      <i aria-hidden="true" className="absolute inset-x-0 top-0 block h-24 bg-[linear-gradient(rgba(12,5,34,0.82),transparent)] lg:h-28" />
      <Head title={c.title} hint={<span className="max-lg:[@media(max-height:45rem)]:hidden">{c.hint}</span>}>{skip}</Head>
      {wide ? (
        <div className="absolute bottom-[3%] right-[1.5%] top-[14%] z-10 flex w-[33%] flex-col items-center justify-between">{clock}{button}<Mentor key={line} className="w-full">{c.mentor[line]}</Mentor></div>
      ) : (<>
        <div className="absolute inset-x-0 top-[17.500%] z-10">{clock}</div>
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end gap-3 bg-[linear-gradient(transparent,rgba(16,8,40,0.94)_30%)] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10"><Mentor key={line} className="min-w-0 flex-1">{c.mentor[line]}</Mentor>{button}</div>
      </>)}
    </NightFrame>
  );
}
const SKY = [[820, 60], [874, 212], [930, 40], [1000, 132], [1042, 60], [850, 330], [1062, 208], [890, 118]];

/** First the whole building from the street, then closer and closer to the window with the light on. */
const Arrival = () => (
  <m.div aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.55, delay: 2.1 } }} className="pointer-events-none absolute inset-0 z-[4] overflow-hidden [container-type:size]">
    <m.div initial={{ scale: 1 }} animate={{ scale: 3.4, transition: { duration: 1.9, delay: 0.7, ease: [0.6, 0, 0.7, 0.4] } }} className="absolute inset-0 [transform-origin:50%_38%]">
      <Painting name="midnight" x={0.4725} y={0.33}>{WINDOWS.map(([wx, wy, r], i) => <Glow key={i} x={wx} y={wy} r={r} c="rgba(255,206,120,0.85)" d={i * 0.7} />)}</Painting>
    </m.div>
  </m.div>
);
const WINDOWS = [[648, 148, 60], [745, 148, 60], [634, 252, 76], [746, 252, 66], [634, 360, 66], [746, 360, 66], [634, 464, 66], [746, 464, 66], [634, 572, 66], [509, 268, 90]];

/** Snow on the edge of the wall, the pipe and the marks of the bricks. */
function Edge({ wide }: { wide: boolean }) {
  return wide ? <>
    <i className="absolute inset-y-0 right-[1.8%] block w-4 border-x-[3px] border-[#160c28] bg-[linear-gradient(90deg,#4a2136,#7d3a4e_40%,#4a2136)]" />{[22, 66].map((y) => <i key={y} className="absolute right-[1.2%] block h-3.5 w-7 rounded-sm border-[3px] border-[#160c28] bg-[#8f4a5c]" style={{ top: `${y}%` }} />)}
  </> : <svg viewBox="0 0 400 34" preserveAspectRatio="none" className="absolute inset-x-0 -top-5 h-9 w-full"><path d="M-4 30V20C20 6 40 14 66 10 100 2 122 16 156 10 196 2 214 14 250 9 290 2 306 16 340 10 372 4 388 12 404 16V30C360 24 330 34 290 28 240 22 200 34 150 28 90 22 60 34 -4 30Z" fill="#e6ecff" stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>;
}

/** The lit window: the lounge, the seven close together, and the light of the only screen that is on. */
function Lounge({ game, wide, calm, near, className }: { game: GameState; wide: boolean; calm: boolean; near: boolean; className: string }) {
  const seven = theSeven(game), rows = ROWS[wide ? "wide" : "phone"], front = [0, 4, 5];
  return (
    <div aria-hidden="true" className={`absolute z-[2] ${className}`}>
      {/* What the lamp throws on the wall. */}
      <i className="ms-softlight absolute -inset-[14%] block bg-[radial-gradient(closest-side,rgba(255,190,110,0.6),transparent)]" />
      <span className="absolute -inset-2.5 block rounded-md border-[3px] border-[#160c28] bg-[#a8596a] lg:-inset-4" />
      <span className="absolute -top-8 left-[-2%] right-[-2%] hidden h-5 border-[3px] border-[#160c28] bg-[repeating-linear-gradient(90deg,#8d4256_0_2rem,#160c28_2rem_2.2rem)] lg:block" />
      <div data-testid="launch-seven" className="absolute inset-0 overflow-hidden rounded-sm border-[4px] border-[#160c28] bg-[#3a2350] [container-type:size] lg:border-[6px]">
        <i className="absolute -inset-[3%] bg-[url(/games/monster-stage/rooms/rest-night.webp)] bg-cover bg-[50%_20%] blur-[2px]" />
        <i className="absolute inset-0 bg-[linear-gradient(rgba(38,14,70,0.35),rgba(30,10,60,0.55))]" />
        {[[31, 15], [41, 12], [52, 14], [63, 10], [74, 13], [85, 7]].map(([bx, by], i) => <i key={i} className="ms-bulbs absolute block h-4 w-4 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fff6cf_18%,rgba(255,200,110,0.55)_40%,transparent_70%)] lg:h-7 lg:w-7" style={{ left: `${bx}%`, top: `${by}%`, animationDelay: `${-i * 0.55}s` }} />)}
        {seven.map((t, i) => ({ t, i })).sort((a, b) => Number(front.includes(a.i)) - Number(front.includes(b.i)) || a.i - b.i).map(({ t, i }) => { const [px, py, size] = rows[i]; return (
          <span key={t.id} className={`absolute inset-0 block ${front.includes(i) ? "" : "brightness-[0.82]"}`}><Person loose face={faceOf(t.look)} expression={near ? "excited" : MOODS[i]} x={px} y={py} half={`calc(${wide ? "min(15.500cqh, 6.4cqw)" : "min(14.500cqh, 9.8cqw)"} * ${size})`} move={i % 2 ? "ms-breathe" : "ms-live-idle"} style={front.includes(i) ? undefined : { maskImage: "linear-gradient(to top, transparent 2%, #000 26%)" }} /></span>
        ); })}
        {/* The light of the screen, from below. */}
        <i className="absolute inset-0 bg-[radial-gradient(70%_78%_at_50%_96%,rgba(150,210,255,0.85),rgba(120,170,255,0.32)_52%,transparent_78%)] mix-blend-soft-light" /><i className="ms-tv absolute inset-0 bg-[radial-gradient(52%_60%_at_50%_100%,rgba(190,228,255,0.6),transparent)] mix-blend-screen" style={{ animationDuration: "7s" }} />
        <Desk />
        {/* The glass: a reflection, and the breath of whoever is inside. */}
        <i className="absolute inset-0 bg-[linear-gradient(114deg,rgba(255,255,255,0.2)_0_8%,transparent_8.4%_13%,rgba(255,255,255,0.09)_13.4%_17%,transparent_17.4%)]" />
        <i className="absolute inset-0 bg-[radial-gradient(26%_34%_at_0%_100%,rgba(230,240,255,0.7),transparent),radial-gradient(26%_34%_at_100%_100%,rgba(230,240,255,0.7),transparent),radial-gradient(20%_22%_at_100%_0%,rgba(230,240,255,0.4),transparent)]" />
        {calm ? null : range(3).map((i) => <i key={i} className="ms-nightbreath absolute bottom-[22%] block h-[26%] w-[20%] rounded-full bg-[radial-gradient(closest-side,rgba(235,244,255,0.42),transparent)]" style={{ left: `${14 + i * 26}%`, animationDelay: `${-i * 1.9}s` }} />)}
      </div>
      {/* The sill under the snow. */}
      <svg viewBox="0 0 600 46" preserveAspectRatio="none" className="absolute -bottom-9 left-[-3.500%] h-10 w-[107%] lg:-bottom-12 lg:h-14"><path d="M4 22H596V44H4Z" fill="#8d4256" stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" /><path d="M2 26C6 8 40 12 66 8 110 0 140 12 190 7 250 1 280 12 336 7 392 2 420 13 474 7 520 2 590 6 598 26 560 32 520 22 470 28 400 34 350 22 290 28 220 34 160 22 110 28 70 32 30 24 2 26Z" fill="#eaf0ff" stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" /></svg>
    </div>
  );
}
/** The table seen from the window: the back of the laptop, a mug and a bowl that nobody touched. The chopsticks lie across the rim: standing up in the food they are what is done at funerals. */
const Desk = () => (
  <svg viewBox="0 0 600 150" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[25%] w-full overflow-visible lg:h-[23%]" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-60 112H660V160H-60Z" fill="#4a2a4e" stroke={INK} strokeWidth="5" /><path d="M-60 118H660" stroke="#b06a8a" strokeWidth="3" />
    <path d="M196 22Q198 12 210 12H390Q402 12 404 22L416 112H184Z" fill="#c9c4e6" stroke={INK} strokeWidth="6" /><path d="M206 24H394" stroke="#fff" strokeWidth="4" /><path d="M170 112H430L438 126H162Z" fill="#9a93c4" stroke={INK} strokeWidth="6" /><path d={HORN_STAR} transform="translate(300 66) scale(2.600)" fill="#fff" stroke="#ff5fa2" strokeWidth="1.300" /><circle cx="300" cy="64" r="34" fill="#ffb3d6" opacity="0.4" className="ms-softlight" />
    <g transform="translate(92 70)"><path d="M-24 0H24V38Q24 48 12 48H-12Q-24 48 -24 38Z" fill="#ff8fc0" stroke={INK} strokeWidth="5" /><path d="M24 8c18-2 18 24 0 22" fill="none" stroke={INK} strokeWidth="6" /><path d="M-24 14H24" stroke="#fff" strokeWidth="5" /></g>
    <g transform="translate(508 74)"><path d="M-46 4H46C44 34 26 46 0 46S-44 34 -46 4Z" fill="#ffd76a" stroke={INK} strokeWidth="5" /><path d="M-40 3C-34 -14 -18 -8 -10 -12 4 -18 14 -6 24 -10 36 -12 40 -4 40 3Z" fill="#fff0c4" stroke={INK} strokeWidth="4.500" /><path d="M-58 2L62 -5M-56 11L64 5" stroke={INK} strokeWidth="8" /><path d="M-58 2L62 -5M-56 11L64 5" stroke="#e2574a" strokeWidth="3.500" /></g>
    <g fill="none" stroke="#fff" strokeWidth="6" opacity="0.85"><path className="ms-steam" d="M84 60c-8-10 8-16 0-28M102 60c-8-10 8-16 0-28" /><path className="ms-steam" style={{ animationDelay: "-1.6s" }} d="M490 50c-8-10 8-16 0-28" /></g>
  </svg>
);
