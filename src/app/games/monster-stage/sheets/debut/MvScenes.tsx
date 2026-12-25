import * as m from "motion/react-m";
import { useState } from "react";

import { getMvCopy } from "../../content/mv-copy";
import { debutWork, theSeven } from "../../debut";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { ATTR_ICONS, IconCheck, IconHeart, IconSparkle } from "../../icons";
import { CAMERAS, CONCEPT_SETS, SET, sceneEnergy, SETS, type MvSet } from "../../mv";
import { SET_LIGHT } from "../../mv/scene/look";
import { useSfx } from "../../sfx/useSfx";
import { givenName } from "../../stage/cast";
import Person from "../road/person";
import { getMvExtraCopy } from "./extra-copy";
import { CameraArt, EnergyBars, Says, smallSet } from "./mv-parts";
import { Strip, type StepProps } from "./MvStudio";
import { Arrow, PINK } from "./ui";

/** Step 1: the place, who is in it and how the camera moves, for each one of the four scenes. The studio answers at once. */
export default function MvScenes({ game, locale, plan, at, setAt, change, go, warn, onSuggest }: StepProps & { onSuggest: () => void }) {
  const copy = getMvCopy(locale), c = copy.studio, x = getMvExtraCopy(locale), { play } = useSfx(), [calm] = useState(prefersReducedMotion);
  const concept = debutWork(game).concept!, seven = theSeven(game), scene = plan.scenes[at], cast = scene.cast ?? [], loved: readonly MvSet[] = CONCEPT_SETS[concept], attr = scene.set ? SET[scene.set].attr : null, Icon = attr ? ATTR_ICONS[attr] : null;
  const top = attr ? seven.reduce((a, b) => (b.attrs[attr] > a.attrs[attr] ? b : a)).id : null, missing = seven.filter((t) => !plan.scenes.some((s) => s.cast?.includes(t.id))), whole = (i: number) => { const s = plan.scenes[i]; return Boolean(s.set && s.camera && s.cast?.length); };
  const left = plan.scenes.filter((_, i) => !whole(i)).length, all = cast.length === seven.length, nothing = plan.scenes.every((s) => !s.set && !s.cast && !s.camera), front = seven.find((t) => t.id === cast[0]);
  const tap = (id: string) => {
    play("tick");
    // With the seven on the set a tap says who is in front. Without them: in or out, three at most (the first one leaves).
    if (all) change(at, { cast: [id, ...cast.filter((q) => q !== id)] });
    else if (cast.includes(id)) change(at, { cast: cast.filter((q) => q !== id) });
    else change(at, { cast: cast.length >= 3 ? [...cast.slice(1), id] : [...cast, id] });
  };
  const next = () => { if (!left) { go("shoot"); return; } play("click"); setAt([1, 2, 3, 0].map((k) => (at + k) % 4).find((i) => !whole(i)) ?? at); };
  const line = scene.set ? copy.sets[scene.set].line : c.director.plan[(at + game.day) % c.director.plan.length];
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      {/* Over the studio: the director and the film. */}
      <div className="relative flex h-[36%] shrink-0 flex-col justify-end lg:h-auto lg:w-[63%]">
        <Says name={scene.set ? copy.sets[scene.set].name : c.director.name} line={line} testId="mv-said" className="mb-0.5 ml-1.5 mr-2 [@media(max-height:700px)]:max-lg:hidden lg:absolute lg:bottom-[clamp(7rem,15dvh+2.2rem,11.2rem)] lg:left-3 lg:mb-0 lg:w-[23%] lg:!flex-col-reverse lg:!items-start lg:!gap-0 lg:[&>p]:!mb-1 lg:[&>p]:!text-base lg:[&>svg]:!h-[9.4rem] lg:[&>svg]:!w-[8.700rem]" />
        <Strip game={game} locale={locale} plan={plan} at={at} onPick={(i) => { play("click"); setAt(i); }} className="relative z-10 lg:mx-4 lg:mb-4 lg:rounded-xl" mark={(i) => (whole(i) ? <IconCheck size={15} strokeWidth={4} className="absolute right-1 top-1 rounded-full border-2 border-[#160c28] bg-emerald-600 text-white lg:h-6 lg:w-6" /> : null)} />
      </div>
      {/* The back of a wooden flat: everything there is to choose. */}
      <div className="ms-flat relative flex min-h-0 flex-1 flex-col lg:border-l-[6px] lg:border-[#160c28] lg:pt-[4.6rem]">
        <div className="flex min-h-0 flex-1 flex-col justify-start gap-2.5 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2.5 lg:justify-evenly lg:gap-2 lg:px-5 lg:pb-2">
          {warn ? <p data-testid="mv-warn" className="rounded-xl border-[3px] border-[#160c28] bg-[#ffd9a0] px-3 py-1.5 text-sm font-bold leading-snug text-[#4a2400] lg:text-base">{warn}</p> : null}
          <fieldset className="min-w-0">
            <legend className="mb-1.5 flex w-full items-center gap-2 text-base font-extrabold leading-none text-white lg:text-xl"><span className="rounded-md bg-[#ffe27a] px-2 py-1 font-display font-normal text-[#3a2400]">{c.scene(at + 1)}</span>{c.pickSet}<span className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-[#ffd3e6] lg:text-sm"><IconHeart size={16} duo={false} className="text-[#ff6fae] [&_path]:fill-current" />{c.loved}</span></legend>
            <div className="grid grid-cols-4 gap-1.5 lg:gap-2">
              {[...loved, ...SETS.filter((s) => !loved.includes(s))].map((s) => {
                const on = scene.set === s, by = plan.scenes.findIndex((q) => q.set === s), AttrIcon = ATTR_ICONS[SET[s].attr];
                return (
                  <button key={s} type="button" data-testid={`mv-set-${s}`} aria-pressed={on} title={by >= 0 && !on ? x.used(c.scene(by + 1)) : undefined} onClick={() => { play("click"); change(at, { set: s }); }} className={`group relative min-w-0 overflow-hidden rounded-lg border-[3px] text-left transition-transform active:scale-95 lg:rounded-xl ${on ? "border-[#ffe27a] shadow-[0_0_1.2rem_rgba(255,226,122,0.7)]" : "border-[#160c28] hover:border-white"}`}>
                    <span className="relative block h-[3.1rem] overflow-hidden lg:h-[clamp(3.6rem,10dvh,7rem)]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a small picture of the game */}
                      <img src={smallSet(s)} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <i className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: `linear-gradient(transparent, ${SET_LIGHT[s].ink}cc)` }} />
                      {loved.includes(s) ? <span className="absolute right-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-[#160c28] bg-white text-[#e01b74] lg:right-1 lg:top-1 lg:h-7 lg:w-7"><IconHeart size={13} duo={false} className="[&_path]:fill-current" /></span> : null}
                      {by >= 0 ? <b className={`absolute left-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-md border-2 border-[#160c28] font-display text-sm font-normal leading-none lg:left-1 lg:top-1 lg:h-7 lg:min-w-7 lg:text-lg ${on ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white text-[#3a1450]"}`}>{by + 1}</b> : null}
                      <span className="absolute bottom-0.5 left-0.5 flex items-center lg:left-1"><EnergyBars level={SET[s].energy} className="h-4 w-5 lg:h-6 lg:w-7" dim /></span><span className="absolute bottom-0.5 right-0.5 grid h-5 w-5 place-items-center rounded-full bg-[#160c28]/85 text-white lg:bottom-1 lg:right-1 lg:h-6 lg:w-6"><AttrIcon size={14} /></span>
                    </span>
                    <span className={`flex min-h-[2.1rem] items-center justify-center px-0.5 text-center text-xs font-extrabold leading-[1.05] tracking-tight lg:min-h-[2.2rem] lg:text-sm ${on ? "bg-[#ffe27a] text-[#3a2400]" : "bg-[#fffaf0] text-[#2a1636]"}`}>{copy.sets[s].name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-1.5 flex w-full items-center gap-2 text-base font-extrabold leading-none text-white lg:text-xl">{c.pickCast}<span className="min-w-0 flex-1 text-xs font-semibold leading-tight text-[#e6d6ff] lg:text-sm">{front && cast.length > 1 ? x.front(givenName(front)) : c.castSizes}</span>
              <button type="button" data-testid="mv-member-all" aria-pressed={all} onClick={() => { play("tick"); change(at, { cast: all ? cast.slice(0, 1) : [...cast, ...seven.map((t) => t.id).filter((id) => !cast.includes(id))] }); }} className={`-my-1 flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-[#160c28] px-3 text-sm font-extrabold lg:min-h-10 lg:px-4 lg:text-base ${all ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white text-[#3a1450] hover:bg-[#ffe9f3]"}`}>{all ? <IconCheck size={15} strokeWidth={4} /> : null}{x.all}</button></legend>
            <div className="grid grid-cols-7 gap-1 lg:gap-1.5">
              {seven.map((t) => {
                const on = cast.includes(t.id), lead = cast[0] === t.id, alone = missing.includes(t);
                return (
                  <button key={t.id} type="button" data-testid={`mv-member-${t.id}`} aria-pressed={on} aria-label={`${givenName(t)}${attr ? `, ${Math.round(t.attrs[attr])}` : ""}${lead ? `. ${x.front(givenName(t))}` : ""}`} onClick={() => tap(t.id)} className={`relative h-[4.6rem] min-w-0 overflow-hidden rounded-lg border-[3px] transition-transform active:scale-95 lg:h-[clamp(4.6rem,12.500dvh,8rem)] lg:rounded-xl ${lead ? "border-[#ffe27a] shadow-[0_0_1rem_rgba(255,226,122,0.7)]" : on ? "border-white" : "border-[#160c28] hover:border-white/70"}`} style={{ background: on ? "linear-gradient(#ffb0d6, #a83a86)" : "linear-gradient(#7a62b8, #35235f)" }}>
                    <span aria-hidden="true" className={`absolute inset-0 block [container-type:size] ${on ? "" : "brightness-[0.78]"}`}><Person face={faceOf(t.look)} outfit={concept} expression={on ? "happy" : "normal"} y={42} half="min(22cqh, 34cqw)" move={on ? "ms-breathe" : ""} /></span>
                    {Icon ? <span aria-hidden="true" className={`absolute left-0 top-0 inline-flex items-center rounded-br-md px-1 text-xs font-extrabold tabular-nums lg:text-sm ${top === t.id ? "bg-[#ffe27a] text-[#3a2400]" : "bg-[#160c28]/80 text-white"}`}>{Math.round(t.attrs[attr!])}</span> : null}
                    {alone && !nothing ? <i aria-hidden="true" className="ms-softlight absolute right-1 top-1 block h-3 w-3 rounded-full border-2 border-[#160c28] bg-[#ff9a3a]" /> : null}
                    <b className={`absolute inset-x-0 bottom-0 block truncate px-0.5 py-0.5 text-center text-xs font-extrabold leading-tight tracking-tight lg:text-sm ${lead ? "bg-[#ffe27a] text-[#3a2400]" : on ? "bg-white text-[#3a1450]" : "bg-[#160c28]/85 text-white"}`}>{givenName(t)}</b>
                  </button>
                );
              })}
            </div>
            <p data-testid="mv-missing" className="mt-1 flex min-h-[1.1rem] items-center gap-1.5 text-xs font-bold leading-tight text-[#ffd3a0] lg:text-sm">{nothing ? null : missing.length ? <><i aria-hidden="true" className="block h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#160c28] bg-[#ff9a3a]" />{c.missing(missing.map(givenName).join(", "))}</> : <span className="flex items-center gap-1 text-[#8df0bd]"><IconCheck size={14} strokeWidth={4} />{copy.premiere.pieces.everyone}</span>}</p>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-1.5 flex w-full items-center gap-2 text-base font-extrabold leading-none text-white lg:text-xl">{c.pickCamera}<span className="min-w-0 flex-1 text-xs font-semibold leading-tight text-[#e6d6ff] lg:text-sm">{scene.camera ? copy.cameras[scene.camera].hint : null}</span></legend>
            <div className="grid grid-cols-3 gap-1.5 lg:gap-2">
              {CAMERAS.map((k) => { const on = scene.camera === k, energy = scene.set ? sceneEnergy({ set: scene.set, camera: k }) : 0; return (
                <button key={k} type="button" data-testid={`mv-camera-${k}`} aria-pressed={on} onClick={() => { play("click"); change(at, { camera: k }); }} className={`flex min-h-[3.4rem] min-w-0 items-center gap-1 overflow-hidden rounded-xl border-[3px] px-1 text-left transition-transform active:scale-95 lg:min-h-[clamp(3.6rem,8.500dvh,5.600rem)] lg:gap-1.5 lg:px-1.5 ${on ? "border-[#ffe27a] bg-[#6a3fc0] shadow-[0_0_1rem_rgba(255,226,122,0.6)]" : "border-[#160c28] bg-[#4a3488] hover:border-white"}`}>
                  <CameraArt camera={k} on={on && !calm} className="h-8 w-8 shrink-0 lg:h-12 lg:w-[3.8rem]" /><span className="min-w-0"><b className="block text-[0.75rem] font-extrabold leading-tight tracking-tighter text-white lg:text-sm lg:tracking-tight">{copy.cameras[k].name}</b>{energy ? <EnergyBars level={energy} className="h-4 w-5 lg:h-5 lg:w-6" dim /> : null}</span>
                </button>
              ); })}
            </div>
          </fieldset>
        </div>
        <div className="flex shrink-0 gap-2 border-t-[3px] border-[#160c28] bg-[#1d1036] px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-5 lg:pb-4 lg:pt-3">
          <button type="button" data-testid="mv-suggest" onClick={onSuggest} className={`flex min-h-14 min-w-0 items-center justify-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#ffe9a3] px-3 text-sm font-extrabold leading-tight text-[#4a3000] hover:bg-white lg:px-5 lg:text-base ${nothing ? "flex-[1.4]" : "flex-1"}`}><IconSparkle size={20} duo={false} className="shrink-0" />{c.suggest}</button>
          <m.button type="button" data-testid="mv-next" data-ready={!left} onClick={next} animate={{ scale: left ? 1 : [1, 1.05, 1], transition: { duration: 0.4 } }} className={`${PINK} min-w-0 flex-[1.4] !px-4 ${left ? "!bg-[#8a3a6e] !shadow-none" : ""}`}><span className="min-w-0 text-balance text-center text-base leading-tight lg:text-lg">{left ? x.scenesLeft(left) : c.next}</span><Arrow /></m.button>
        </div>
      </div>
    </div>
  );
}
