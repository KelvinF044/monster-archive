import * as m from "motion/react-m";
import { useRef, useState, type KeyboardEvent, type PointerEvent as Pointer } from "react";

import { getMvCopy } from "../../content/mv-copy";
import { debutWork } from "../../debut";
import { IconCheck } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { MOMENTS, MOMENT_ENERGY, momentFit, sceneEnergy, type MvScene } from "../../mv";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { useSfx } from "../../sfx/useSfx";
import { getMvExtraCopy } from "./extra-copy";
import { energyColor, EnergyBars, range, Says, SceneThumb } from "./mv-parts";
import type { StepProps } from "./MvStudio";
import { Arrow, PINK } from "./ui";

/** Step 3: the song on top, the film below. Each moment asks for an energy and each scene has one: the link between them says if they fit. */
export default function MvEdit({ game, locale, plan, at, setAt, swap, go }: StepProps) {
  const copy = getMvCopy(locale), c = copy.studio, x = getMvExtraCopy(locale), { play } = useSfx(), { concept, single } = debutWork(game), look = CONCEPT_LOOK[concept!];
  const [held, setHeld] = useState<number | null>(null), [picked, setPicked] = useState<number | null>(null), [over, setOver] = useState<number | null>(null), [said, setSaid] = useState("");
  const drag = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null), ghost = useRef<HTMLSpanElement>(null), just = useRef(false);
  const under = (e: Pointer) => { const n = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-place]")?.dataset.place; return n === undefined ? null : Number(n); };
  const follow = (e: Pointer) => { if (ghost.current) ghost.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%) rotate(-3deg)`; };
  const change = (a: number, b: number) => { swap(a, b); setSaid(x.put(c.scene(plan.scenes[a].n + 1), copy.moments[MOMENTS[b]].name)); };
  const down = (e: Pointer, i: number) => { if (e.button) return; drag.current = { i, x: e.clientX, y: e.clientY, moved: false }; just.current = false; };
  const move = (e: Pointer<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return; d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); setHeld(d.i); setPicked(null); play("click"); }
    follow(e); setOver(under(e));
  };
  const drop = (e: Pointer, cancel = false) => { const d = drag.current; drag.current = null; if (!d?.moved) return; just.current = true; setHeld(null); setOver(null); const to = cancel ? null : under(e); if (to !== null) change(d.i, to); };
  const tap = (i: number) => {
    if (just.current) { just.current = false; return; }
    if (picked === null) { play("click"); setPicked(i); setAt(i); } else { if (picked !== i) change(picked, i); setPicked(null); }
  };
  const key = (e: KeyboardEvent, i: number) => {
    const to = e.key === "ArrowLeft" ? i - 1 : e.key === "ArrowRight" ? i + 1 : -1;
    if (to < 0 || to > 3) return;
    e.preventDefault(); change(i, to); setPicked(null);
    document.querySelector<HTMLElement>(`[data-testid="mv-slot-${MOMENTS[to]}"]`)?.focus();
  };
  const fits = plan.scenes.map((s, i) => momentFit(s as MvScene, MOMENTS[i])), hand = held !== null ? plan.scenes[held] : null, line = c.director.edit[game.day % c.director.edit.length];
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end">
      <p className="sr-only" aria-live="polite">{said}</p>
      <Says name={c.director.name} line={line} testId="mv-said" className="mx-2 mb-1 lg:mx-6 lg:mb-0 lg:max-w-[52%]" />
      <div className="relative border-t-4 border-[#160c28] bg-[linear-gradient(#32205c,#1b1038)] px-2 pb-[max(0.8rem,env(safe-area-inset-bottom))] pt-3 lg:px-[4%] lg:pb-4">
        {/* The desk: song, links and film, in four columns. */}
        <div className="relative grid grid-cols-4 gap-x-1.5 lg:gap-x-2">
          {MOMENTS.map((k, i) => {
            const need = MOMENT_ENERGY[k], fit = fits[i], word = fit >= 1 ? x.fits : fit > 0 ? x.almost : x.clash, tone = fit >= 1 ? "#3fd08a" : fit > 0 ? "#ffc83d" : "#ff6f86";
            return (
              <div key={k} data-place={i} className="flex min-w-0 flex-col">
                <div className="relative h-[4.6rem] overflow-hidden rounded-t-lg border-[3px] border-b-0 border-[#160c28] lg:h-[clamp(4.6rem,12dvh,8rem)] lg:rounded-t-xl" style={{ background: `linear-gradient(${look.b}, color-mix(in srgb, ${look.a} 60%, #160c28))` }}>
                  <Wave energy={need} seed={(single?.seed ?? 1) % 97 + i * 31} color={look.pale} />
                  <span className="absolute inset-x-0 top-0 block truncate bg-[#160c28]/85 px-1.5 py-0.5 text-sm font-extrabold leading-tight text-white [@media(max-width:350px)]:px-1 [@media(max-width:350px)]:text-xs lg:px-3 lg:font-display lg:text-xl lg:font-normal">{copy.moments[k].name}</span>
                </div>
                <div className="relative flex items-center justify-center gap-1 border-x-[3px] border-[#160c28] bg-[#160c28] px-0.5 py-1 text-xs font-bold max-lg:min-h-9 leading-tight text-white lg:justify-start lg:gap-2 lg:px-3 lg:text-base"><span className="hidden lg:inline">{x.asks}</span><EnergyBars level={need} className="h-5 w-6 shrink-0 lg:h-7 lg:w-8" dim /><span className="min-w-0 [@media(max-width:350px)]:sr-only lg:truncate" style={{ color: energyColor(need) }}>{c.energy[need]}</span></div>
                {/* The link: it holds when both have the same energy. */}
                <div aria-hidden="true" className="relative mx-auto h-9 w-full lg:h-10"><svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full"><path d={fit >= 1 ? "M36 0V40M64 0V40" : fit > 0 ? "M36 0L32 13M34 27L36 40M64 0L68 13M66 27L64 40" : "M36 0L28 9M30 32L36 40M64 0L72 9M70 32L64 40"} fill="none" stroke={tone} strokeWidth="7" vectorEffect="non-scaling-stroke" /></svg>
                  <m.span key={word} initial={{ scale: 0.6 }} animate={{ scale: 1, transition: SPRING.pop }} className="absolute inset-0 m-auto flex h-fit w-fit items-center gap-1 whitespace-nowrap rounded-full border-[3px] border-[#160c28] px-1.5 py-0.5 text-xs font-extrabold tracking-tight text-[#160c28] [@media(max-width:350px)]:px-1 [@media(max-width:350px)]:text-[0.66rem] [@media(max-width:350px)]:tracking-tighter lg:px-3 lg:text-base" style={{ background: tone }}>{fit >= 1 ? <IconCheck size={13} strokeWidth={4.500} className="hidden shrink-0 lg:block" /> : null}<span>{word}</span></m.span></div>
              </div>
            );
          })}
          <div className="ms-film col-span-4 -mx-1 grid grid-cols-4 gap-1.5 rounded-lg px-1 lg:gap-2 lg:rounded-xl">
            {plan.scenes.map((s, i) => {
              const k = MOMENTS[i], energy = sceneEnergy(s as MvScene), on = picked === i;
              return (
                <button key={s.n} type="button" data-testid={`mv-slot-${k}`} data-scene={s.n + 1} data-place={i} data-fit={fits[i]} aria-pressed={on} aria-label={`${copy.moments[k].name}: ${c.scene(s.n + 1)}, ${s.set ? copy.sets[s.set].name : ""}. ${x.has}: ${c.energy[energy as 1 | 2 | 3]}. ${fits[i] >= 1 ? x.fits : fits[i] > 0 ? x.almost : x.clash}`} onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={(e) => drop(e)} onPointerCancel={(e) => drop(e, true)} onClick={() => tap(i)} onKeyDown={(e) => key(e, i)}
                  className={`relative h-[7.4rem] min-w-0 cursor-grab touch-none select-none overflow-hidden rounded-md border-[3px] text-left transition-[transform,border-color] active:cursor-grabbing lg:h-[clamp(6.6rem,20dvh,14rem)] ${held === i ? "opacity-35" : ""} ${over === i && held !== i ? "scale-[1.04] border-[#5dff9b]" : on ? "-translate-y-1.5 border-[#ffe27a] shadow-[0_0_1.4rem_rgba(255,226,122,0.8)]" : picked !== null ? "border-[#ffe27a]/70" : i === at ? "border-white" : "border-white/60 hover:border-white"}`}>
                  <SceneThumb game={game} scene={s} concept={concept!} face={s.take?.expression} />
                  <b className={`absolute left-0 top-0 grid h-7 min-w-7 place-items-center rounded-br-md border-b-[3px] border-r-[3px] border-[#160c28] px-1 font-display text-lg font-normal leading-none lg:h-9 lg:min-w-9 lg:text-2xl ${on ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white text-[#3a1450]"}`}>{s.n + 1}</b>
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-[#160c28]/88 px-1 py-1 lg:gap-2 lg:px-3"><EnergyBars level={energy} className="h-5 w-6 shrink-0 lg:h-7 lg:w-8" dim /><span className="min-w-0 text-xs font-extrabold leading-tight [@media(max-width:350px)]:sr-only lg:truncate lg:text-base" style={{ color: energyColor(energy) }}>{c.energy[energy as 1 | 2 | 3]}</span><span className="ml-auto hidden min-w-0 truncate text-sm font-semibold text-white lg:block">{s.set ? copy.sets[s.set].name : ""}</span></span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2.5 flex flex-col gap-2 lg:mt-3 lg:flex-row lg:items-center lg:gap-6"><p data-testid="mv-edit-hint" className="min-w-0 flex-1 text-sm font-semibold leading-snug text-[#f1e4ff] lg:text-lg">{picked !== null ? <b className="font-extrabold text-[#ffe27a]">{x.pickOther(c.scene(plan.scenes[picked].n + 1))}</b> : <>{c.editHint} <span className="text-[#cdb8ff]">{x.drag}</span></>}</p>
          <button type="button" data-testid="mv-next" onClick={() => go("send")} className={`${PINK} lg:min-w-[18rem]`}>{c.next}<Arrow /></button></div>
      </div>
      {hand ? <span ref={ghost} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] block h-24 w-36 overflow-hidden rounded-lg border-4 border-white shadow-[0_1rem_2rem_rgba(0,0,0,0.6)] lg:h-36 lg:w-60" style={{ transform: "translate(-999px,-999px)" }}><SceneThumb game={game} scene={hand} concept={concept!} live={false} face={hand.take?.expression} /></span> : null}
    </div>
  );
}

/** The sound of each moment: the louder it is, the taller it draws. */
const Wave = ({ energy, seed, color }: { energy: number; seed: number; color: string }) => <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">{range(40).map((i) => { const h = (12 + ((i * 37 + seed * 23) % 41)) * (0.35 + energy * 0.32) + (i % 4 === 0 ? 7 * energy : 0); return <rect key={i} x={i * 6 + 1} y={60 - h / 2} width="3.800" height={h} rx="1.900" fill={color} opacity={0.65 + (i % 4 ? 0 : 0.35)} />; })}</svg>;
