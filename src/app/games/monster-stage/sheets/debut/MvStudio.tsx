import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getMvCopy } from "../../content/mv-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { DUR, EASE } from "../../motion-tokens";
import { MOMENTS, mvStep, SCENES, shootBlock, shootVideo, suggestScenes, type MvBudget, type MvScene } from "../../mv";
import type { SetScene } from "../../mv/scene/set-view";
import { useSfx } from "../../sfx/useSfx";
import { givenName } from "../../stage/cast";
import type { Copy } from "../../ui/shared";
import { CashChip, SheetHead } from "../SheetFrame";
import { BackChip } from "./ConceptChooser";
import type { DebutPlace } from "./DebutRoom";
import { getMvExtraCopy } from "./extra-copy";
import { range, SceneThumb, type Draft } from "./mv-parts";
import MvCut from "./MvCut";
import MvEdit from "./MvEdit";
import MvScenes from "./MvScenes";
import MvSend from "./MvSend";
import MvShoot from "./MvShoot";
import { useWide } from "./place";
import SetCanvas from "./SetCanvas";

export type Step = "scenes" | "shoot" | "edit" | "send";
export const STEPS: Step[] = ["scenes", "shoot", "edit", "send"];
/** `n`: number that the scene got when it was made, so it is still "Scene 2" after it changes places. */
export type Plan = { scenes: (Draft & { n: number })[]; again: number[]; budget: MvBudget };
const FRESH = (): Plan => ({ scenes: range(SCENES).map((n) => ({ n })), again: range(SCENES).map(() => 0), budget: "full" });
/** Closing the window by accident doesn't throw the four takes away. It lives as long as the page. */
let kept: { key: string; plan: Plan } | null = null;
const keyOf = (g: GameState) => `${debutWork(g).single?.seed}|${debutWork(g).concept}|${theSeven(g).map((t) => t.id).join()}`;

/** The shoot of the video in four steps, all of them inside the same studio. Nothing is paid before the last button. */
export default function MvStudio({ game, setGame, locale, onGo, onClose }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  if (mvStep(game) === "editing" || mvStep(game) === "ready") return <MvCut game={game} locale={locale} onGo={onGo} onClose={onClose} />;
  if (mvStep(game) !== "free") return null;
  return <Planning game={game} setGame={setGame} locale={locale} onGo={onGo} onClose={onClose} />;
}

function Planning({ game, setGame, locale, onGo, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  const c = getMvCopy(locale).studio, { play } = useSfx(), wide = useWide(), concept = debutWork(game).concept!, style = debutWork(game).single!.style, key = keyOf(game);
  const [plan, setPlan] = useState<Plan>(() => (kept?.key === key ? kept.plan : FRESH())), [step, setStep] = useState<Step>("scenes"), [at, setAt] = useState(0), [back, setBack] = useState(false);
  useEffect(() => { kept = { key, plan }; }, [key, plan]);
  const { scenes } = plan, whole = (s: Draft) => Boolean(s.set && s.camera && s.cast?.length), planned = scenes.every(whole), filmed = scenes.every((s) => whole(s) && s.take), block = shootBlock(game);
  const open: Record<Step, boolean> = { scenes: true, shoot: planned, edit: filmed, send: filmed };
  const go = (s: Step) => { play("click"); setBack(STEPS.indexOf(s) < STEPS.indexOf(step)); if (s === "shoot") setAt(Math.max(0, scenes.findIndex((q) => !q.take))); setStep(s); };

  /** Another place or another person in front: that take is not of this scene any more. */
  const change = (i: number, patch: Draft) => setPlan((p) => {
    const mine = p.scenes[i], next = p.scenes.map((s) => ({ ...s }));
    const other = patch.set ? next.findIndex((s, k) => k !== i && s.set === patch.set) : -1;
    if (other >= 0) { next[other].set = mine.set; delete next[other].take; }
    next[i] = { ...next[i], ...patch };
    if ((patch.set && patch.set !== mine.set) || (patch.cast && patch.cast[0] !== mine.cast?.[0])) delete next[i].take;
    return { ...p, scenes: next, again: p.again.map((n, k) => (next[k].take ? n : 0)) };
  });
  const suggest = () => { play("stamp"); setPlan((p) => ({ ...p, scenes: suggestScenes(game).map((s, i) => ({ ...s, n: i })), again: p.again.map(() => 0) })); setAt(0); };
  const swap = (a: number, b: number) => { if (a === b) return; play("tick"); setPlan((p) => { const next = [...p.scenes], again = [...p.again]; [next[a], next[b]] = [next[b], next[a]]; [again[a], again[b]] = [again[b], again[a]]; return { ...p, scenes: next, again }; }); setAt(b); };
  const send = () => { play("moneyOut"); kept = null; setGame(shootVideo(game, { scenes: scenes.map(({ set, cast, camera, take }) => ({ set, cast, camera, take }) as MvScene), budget: plan.budget })); };

  const now = scenes[at], people = useMemo(() => (now.cast ?? []).flatMap((id) => { const t = game.trainees.find((q) => q.id === id); return t ? [{ id: t.id, face: faceOf(t.look) }] : []; }), [now.cast, game.trainees]);
  const view: SetScene = { set: now.set ?? null, people, camera: now.camera ?? null, mode: step === "shoot" ? "take" : "stage", look: step === "scenes" && wide ? [0.6, 0.58] : step === "send" && wide ? [0.4, 0.5] : step === "edit" && wide ? [0.615, 0.46] : [0.615, 0.56] };
  const names = (list: typeof block.away) => list.map(givenName).join(", "), warn = block.away.length ? c.away(names(block.away)) : block.tired.length ? c.tired(names(block.tired)) : null;
  const canvasAt = step === "scenes" ? "inset-x-0 top-0 h-[36%] lg:inset-y-0 lg:right-[37%] lg:h-full" : step === "edit" ? "inset-x-0 top-0 !h-[54%] lg:!h-[50%]" : "inset-0";
  const share = { game, locale, plan, at, setAt, setPlan, change, swap, go, warn };
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-[#150b2a]" />
      {step === "shoot" ? null : <SetCanvas concept={concept} style={style} scene={view} className={`absolute block h-full w-full ${canvasAt} ${step === "scenes" ? "!h-[36%] lg:!h-[calc(100%-clamp(6rem,15dvh+1.2rem,10.2rem))] lg:w-[63%]" : ""}`} />}
      {step === "shoot" ? null : <i aria-hidden="true" className={`absolute ${canvasAt} ${step === "scenes" ? "bg-[linear-gradient(rgba(14,5,32,0.72),transparent_34%,transparent_70%,rgba(14,5,32,0.75))]" : "bg-[linear-gradient(rgba(14,5,32,0.75),rgba(14,5,32,0.25)_30%,rgba(14,5,32,0.55)_55%,rgba(14,5,32,0.94))]"}`} />}
      <AnimatePresence mode="wait" initial={false}>
        <m.div key={step} data-testid={`mv-step-${step}`} initial={{ opacity: 0, x: back ? -40 : 40 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: DUR.exit } }} className="absolute inset-0 z-10 flex flex-col">
          {step === "scenes" ? <MvScenes {...share} onSuggest={suggest} /> : step === "shoot" ? <MvShoot {...share} view={view} onClose={onClose} /> : step === "edit" ? <MvEdit {...share} /> : <MvSend {...share} onSend={send} />}
        </m.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 [&>header>*]:pointer-events-auto">
        <SheetHead title={c.title} onClose={onClose} className="!items-center">
          {/* The four steps, as four frames of a film leader. */}
          <nav aria-label={c.title} className="hidden gap-1.5 lg:flex">{STEPS.map((s, i) => <button key={s} type="button" data-testid={`mv-step-go-${s}`} aria-current={s === step ? "step" : undefined} disabled={!open[s]} onClick={() => go(s)} className={`flex h-12 items-center gap-2 rounded-xl border-[3px] border-[#160c28] px-4 text-base font-extrabold ${s === step ? "bg-[#ffe27a] text-[#3a2400]" : open[s] ? "bg-white text-[#3a1450] hover:bg-[#ffe9f3]" : "bg-[#3b2a66] text-[#bfa9ea]"}`}><i className="font-display text-xl font-normal not-italic">{i + 1}</i>{c.steps[s]}</button>)}</nav>
          {step === "send" && wide ? <CashChip money={game.money} /> : null}
          {step === "scenes" ? <BackChip onBack={() => onGo("wall")} label={wide ? getDebutCopy(locale).room.title : c.back} /> : <button type="button" data-testid="mv-back" onClick={() => go(STEPS[STEPS.indexOf(step) - 1])} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3.5 text-sm font-bold text-white hover:bg-black/85 lg:h-12 lg:px-5 lg:text-base"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>{c.back}</button>}
        </SheetHead>
        {/* Phone: where we are, in four dots with the name of the step. */}
        <p className="mt-0.5 flex items-center gap-1.5 px-3 text-sm font-extrabold text-[#ffe27a] [text-shadow:0_1px_4px_#000] lg:hidden">{STEPS.map((s) => <i key={s} aria-hidden="true" className={`block h-2 rounded-full border border-[#160c28] ${s === step ? "w-6 bg-[#ffe27a]" : open[s] ? "w-2.5 bg-white" : "w-2.5 bg-white/35"}`} />)}<span className="ml-1">{c.steps[step]}</span>{step === "send" && !wide ? <CashChip money={game.money} className="ml-auto !h-7 [text-shadow:none]" /> : null}</p>
      </div>
    </>
  );
}

export type StepProps = {
  game: GameState; locale: Locale; plan: Plan; at: number; setAt: (n: number) => void; setPlan: (f: (p: Plan) => Plan) => void; change: (i: number, patch: Draft) => void; swap: (a: number, b: number) => void; go: (s: Step) => void;
  /** Who can't film today. */ warn: string | null;
};

/** The four scenes as a strip of film: which one is open, and what each one still needs. */
export function Strip({ game, locale, plan, at, onPick, prefix = "mv-scene", mark, className = "" }: { game: GameState; locale: Locale; plan: Plan; at: number; onPick: (i: number) => void; prefix?: string; mark?: (i: number) => React.ReactNode; className?: string }) {
  const c = getMvCopy(locale), x = getMvExtraCopy(locale), concept = debutWork(game).concept!;
  return (
    <div role="group" aria-label={x.strip} className={`ms-film flex gap-1 px-1.5 ${className}`}>
      {plan.scenes.map((s, i) => {
        const on = i === at, name = s.set ? c.sets[s.set].name : x.emptyScene, whole = s.set && s.camera && s.cast?.length;
        return (
          <button key={s.n} type="button" data-testid={`${prefix}-${i + 1}`} aria-pressed={on} aria-label={`${c.studio.scene(i + 1)}: ${name}`} onClick={() => onPick(i)} className={`relative h-[3.9rem] min-w-0 flex-1 overflow-hidden rounded-md border-[3px] transition-[border-color,transform] lg:h-[clamp(5.4rem,15dvh,9rem)] ${on ? "border-[#ffe27a] shadow-[0_0_1.2rem_rgba(255,226,122,0.75)]" : whole ? "border-white/75 hover:border-white" : "border-white/35 hover:border-white/80"}`}>
            <SceneThumb game={game} scene={s} concept={concept} face={s.take?.expression} live={on} />
            <b className={`absolute left-0 top-0 grid h-6 min-w-6 place-items-center rounded-br-md border-b-[3px] border-r-[3px] border-[#160c28] px-1 font-display text-base font-normal leading-none lg:h-8 lg:min-w-8 lg:text-xl ${on ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white text-[#3a1450]"}`}>{i + 1}</b>
            {mark?.(i)}
            <span className="absolute inset-x-0 bottom-0 hidden truncate bg-[#160c28]/85 px-2 py-0.5 text-left text-sm font-bold text-white lg:block">{s.set ? name : c.studio.pickSet}</span>
          </button>
        );
      })}
      <span className="sr-only">{MOMENTS.map((k) => c.moments[k].name).join(", ")}</span>
    </div>
  );
}
