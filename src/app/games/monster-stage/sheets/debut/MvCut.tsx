import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getMvCopy } from "../../content/mv-copy";
import { debutWork } from "../../debut";
import type { GameState } from "../../engine";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconCheck } from "../../icons";
import { MOMENTS, mvOf } from "../../mv";
import { SheetHead } from "../SheetFrame";
import { BackChip } from "./ConceptChooser";
import type { DebutPlace } from "./DebutRoom";
import { INK, range, Says, SceneThumb } from "./mv-parts";
import { useWide } from "./place";
import { Arrow, PINK } from "./ui";

/** After the last button: the editing room. The film runs over the desk and the four pieces close one by one, day after day. */
export default function MvCut({ game, locale, onGo, onClose }: { game: GameState; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  const copy = getMvCopy(locale), c = copy.studio, video = mvOf(game)!, concept = debutWork(game).concept!, left = Math.max(0, video.readyDay - game.day), whole = Math.max(1, video.readyDay - video.startDay), done = 1 - left / whole;
  const wide = useWide(), [shot, setShot] = useState(0), [calm] = useState(prefersReducedMotion);
  // The big screen goes from piece to piece, like whoever is cutting it.
  useEffect(() => { if (calm) return; const id = window.setInterval(() => { if (!document.hidden) setShot((n) => n + 1); }, 1700); return () => window.clearInterval(id); }, [calm]);
  const now = shot % 4, line = c.director.sent[game.day % c.director.sent.length], ready = left === 0;
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[linear-gradient(#1b1038,#2c1a56_55%,#150b2c)]">
        {/* Acoustic foam, shelves with cans of film, and the glow of the screen. */}
        <i className="absolute inset-0 bg-[repeating-conic-gradient(rgba(255,255,255,0.05)_0_25%,rgba(0,0,0,0.16)_0_50%)] bg-[length:5rem_5rem]" />
        <i className="ms-tv absolute left-1/2 top-[4%] block h-[70%] w-[96%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(190,150,255,0.65),transparent)]" />
        {[0, 1].map((k) => <svg key={k} viewBox="0 0 200 460" className={`absolute top-[14%] hidden h-[62%] lg:block ${k ? "right-[1.500%]" : "left-[1.500%]"}`} strokeLinejoin="round">{range(3).map((r) => <g key={r}>{range(3).map((i) => { const cx = 36 + i * 62, cy = 96 + r * 150; return (i + r + k) % 4 === 3 ? <path key={i} d={`M${cx - 24} ${cy + 22}V${cy - 40}h14V${cy + 22}M${cx - 8} ${cy + 22}V${cy - 52}h16V${cy + 22}M${cx + 10} ${cy + 22}V${cy - 36}h13V${cy + 22}`} fill={["#ff8fc0", "#5fd4ff", "#ffe27a"][r]} stroke={INK} strokeWidth="5" /> : <g key={i}><circle cx={cx} cy={cy - 6} r="28" fill={["#8a7fc0", "#b9a6e6", "#6a5aa8"][(i + r) % 3]} stroke={INK} strokeWidth="6" /><circle cx={cx} cy={cy - 6} r="6" fill={INK} />{range(3).map((q) => <circle key={q} cx={cx + Math.round(Math.cos(q * 2.1 + r) * 15)} cy={cy - 6 + Math.round(Math.sin(q * 2.1 + r) * 15)} r="5.500" fill={INK} />)}</g>; })}<path d={`M0 ${118 + r * 150}H200V${132 + r * 150}H0Z`} fill="#6b4a8c" stroke={INK} strokeWidth="6" /></g>)}</svg>)}
      </div>
      <SheetHead title={c.title} onClose={onClose}><BackChip onBack={() => onGo("wall")} label={wide ? getDebutCopy(locale).room.title : c.back} /></SheetHead>
      <div data-testid="mv-editing" data-left={left} className="relative z-10 flex min-h-0 flex-1 flex-col">
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pt-2 lg:pb-2">
          {/* The screen. */}
          <div className="relative aspect-video w-full max-w-[min(100%,58dvh*1.78)] overflow-hidden rounded-2xl border-[6px] border-[#0c0618] bg-black shadow-[0_0_4rem_rgba(190,140,255,0.6)] ring-4 ring-[#7a62b8] lg:h-[96%] lg:w-auto lg:rounded-3xl">
            <SceneThumb key={shot} game={game} scene={video.scenes[now]} concept={concept} face={video.scenes[now].take.expression} className="ms-turnon" />
            <span className="absolute left-3 top-3 rounded-lg border-[3px] border-[#160c28] bg-white px-2.5 py-0.5 text-sm font-extrabold text-[#3a1450] lg:text-xl">{copy.moments[MOMENTS[now]].name}</span>
            <i aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(rgba(0,0,0,0.14)_0_2px,transparent_2px_4px)]" /><i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.18),transparent_26%)]" />
          </div>
          <Says name={c.director.name} line={line} low={ready} testId="mv-said" className="absolute bottom-0 left-2 right-2 z-10 lg:left-[3%] lg:right-auto lg:w-[33%]" />
        </div>
        {/* The desk: the film, how much is cut, and the days. */}
        <div className="relative z-20 flex shrink-0 flex-col gap-3 border-t-4 border-[#0c0618] bg-[linear-gradient(#5a4584,#34235e_16%,#1d1236)] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:flex-row lg:items-center lg:gap-8 lg:px-[5%] lg:pb-5">
          <div className="ms-film relative flex min-w-0 flex-1 gap-1.5 rounded-xl px-1.5">
            {video.scenes.map((s, i) => { const on = done * 4 >= i + 1 || ready, half = !on && done * 4 > i; return (
              <span key={i} className={`relative h-20 min-w-0 flex-1 overflow-hidden rounded-md border-[3px] lg:h-[clamp(5.4rem,16dvh,10rem)] ${now === i ? "border-[#ffe27a]" : "border-white/60"}`}><SceneThumb game={game} scene={s} concept={concept} live={half} face={s.take.expression} className={on ? "" : half ? "saturate-[0.6]" : "brightness-[0.55] grayscale"} />
                {on ? <IconCheck size={18} strokeWidth={4} className="absolute right-1 top-1 rounded-full border-2 border-[#160c28] bg-emerald-600 text-white lg:h-7 lg:w-7" /> : half ? <Scissors /> : null}
                <span className="absolute inset-x-0 bottom-0 block truncate bg-[#160c28]/85 px-1 py-0.5 text-center text-xs font-bold text-white lg:text-sm">{copy.sets[s.set].name}</span></span>
            ); })}
            {ready ? null : <m.i aria-hidden="true" initial={{ left: "0%" }} animate={{ left: `${done * 100}%`, transition: { duration: 0.9, ease: "easeOut" } }} className="absolute inset-y-0 z-10 block w-1 bg-[#ff5f7a] shadow-[0_0_0.8rem_#ff5f7a]" />}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3 lg:w-[25%] lg:flex-col lg:items-stretch lg:gap-2.5"><b data-testid="mv-days" className="font-display text-2xl font-normal leading-tight text-white lg:text-center lg:text-4xl">{ready ? copy.premiere.ready : c.editing(left)}</b>
            {ready ? <button type="button" data-testid="mv-go-premiere" onClick={() => onGo("premiere")} className={PINK}>{copy.premiere.play}<Arrow /></button> : null}</div>
        </div>
      </div>
    </>
  );
}
const Scissors = () => <svg viewBox="0 0 60 60" aria-hidden="true" className="ms-lampswing absolute inset-0 m-auto h-9 w-9 lg:h-14 lg:w-14" strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="5"><path d="M18 40L46 8l4 8L24 44ZM42 40L14 8l-4 8L36 44Z" fill="#fff" /><circle cx="16" cy="48" r="8" fill="#ff5f7a" /><circle cx="44" cy="48" r="8" fill="#ff5f7a" /></svg>;
