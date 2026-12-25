import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy, type DebutCopy } from "../../content/debut-copy";
import { singleSheet } from "../../content/debut-songs";
import { formatWon } from "../../copy";
import { debutWork, SINGLE, SINGLE_BUDGETS, singleCost, singleDemos, startSingle, voicesReady, type Concept, type SingleBudget } from "../../debut";
import type { GameState } from "../../engine";
import { IconCheck } from "../../icons";
import { DUR, EASE } from "../../motion-tokens";
import { useSfx } from "../../sfx/useSfx";
import type { SongStyle } from "../../stage/contract";
import { playDemo } from "../../stage/music/demo";
import { buildSong } from "../../stage/music/song";
import ConceptArt, { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { DebutCover } from "../../stage/SingleCover";
import { CashChip, SheetHead } from "../SheetFrame";
import { BudgetArt, ComposerArt } from "./art";
import { BackChip } from "./ConceptChooser";
import { coverFaces, groupOf } from "./data";
import { getDebutExtraCopy } from "./extra-copy";
import { whole, type Draft } from "./parts";
import { Place } from "./place";
import { Arrow, Disc, GHOST, PINK, PlayIcon } from "./ui";
import VoicesDesk from "./VoicesDesk";

const STEPS = ["demo", "voices", "budget"] as const;
type Step = (typeof STEPS)[number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Making the debut single: three demos by ear, who sings what, and how it is recorded. The room keeps the light of the concept. */
export default function SingleDesk({ game, setGame, locale, onBack, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onBack: () => void; onClose: () => void }) {
  const copy = getDebutCopy(locale), c = copy.single, x = getDebutExtraCopy(locale), { play } = useSfx();
  const concept = debutWork(game).concept!, demos = useMemo(() => singleDemos(game, concept), [game, concept]);
  const [step, setStep] = useState<Step>("demo"), [style, setStyle] = useState<SongStyle | null>(null), [draft, setDraft] = useState<Draft>({ parts: {}, extras: {} }), [budget, setBudget] = useState<SingleBudget>("full");
  const n = STEPS.indexOf(step), voices = whole(draft), ready = { demo: style !== null, voices: voices !== null && voicesReady(game, voices), budget: true }, cost = singleCost(game, budget), poor = game.money < cost;
  const to = (s: Step) => { play("click"); setStep(s); };
  const start = () => { if (!style || !voices) return; play("stamp"); setGame(startSingle(game, { style, voices, budget })); };
  return (
    <>
      <Place concept={concept} decor="edges" dim="bg-[linear-gradient(rgba(16,6,40,0.72),rgba(16,6,40,0.42)_38%,rgba(16,6,40,0.86))]" />
      <SheetHead title={c.title} hint={<span className="[@media(max-height:700px)]:hidden lg:!inline">{step === "demo" ? c.demoHint : step === "voices" ? <span className="hidden lg:inline">{c.voicesHint}</span> : ""}</span>} onClose={onClose}>
        {step === "budget" ? <CashChip money={game.money} className="lg:mt-0.5" /> : null}<span className="hidden lg:block"><BackChip onBack={onBack} label={copy.room.title} /></span>
      </SheetHead>
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2.5 lg:px-[1.8%] lg:pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={step} data-testid={`debut-step-${step}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, x: -22, transition: { duration: DUR.exit, ease: EASE.in } }} className="lg:h-full">
            {step === "demo" ? <Demos concept={concept} demos={demos} picked={style} onPick={(s) => { play("click"); setStyle(s); }} c={c} locale={locale} />
              : step === "voices" && style ? <VoicesDesk game={game} concept={concept} style={style} seed={demos.find((d) => d.style === style)!.seed} draft={draft} onDraft={setDraft} locale={locale} />
                : style ? <Budget game={game} concept={concept} style={style} budget={budget} onPick={(b) => { play("click"); setBudget(b); }} c={c} locale={locale} /> : null}
          </m.div>
        </AnimatePresence>
      </div>
      <footer className="relative z-20 flex shrink-0 flex-wrap items-center gap-2.5 border-t-4 border-[#160c28] bg-[linear-gradient(#4a3f63,#2c2342_22%,#1d1631)] px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-1rem_2.4rem_rgba(0,0,0,0.5)] lg:flex-nowrap lg:gap-6 lg:px-[1.8%] lg:pb-4 lg:pt-3.5">
        <ol className="grid w-full grid-cols-3 gap-1.5 lg:flex-1 lg:gap-3">
          {STEPS.map((s, i) => {
            const on = s === step, open = i <= n || STEPS.slice(0, i).every((k) => ready[k]), done = i < n || (ready[s] && i !== 2 && !on);
            return (
              <li key={s}><button type="button" data-testid={`debut-tab-${s}`} disabled={!open} aria-current={on ? "step" : undefined} onClick={() => to(s)} className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 px-1.5 text-xs font-extrabold leading-tight text-white disabled:opacity-60 lg:min-h-14 lg:justify-start lg:px-4 lg:text-lg ${on ? "border-[#ffe27a] bg-[#3b2d5e]" : "border-[#0c0618] bg-[#241b3b] enabled:hover:bg-[#33274f]"}`}>
                <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs [@media(max-width:350px)]:hidden lg:h-9 lg:w-9 lg:text-lg ${done ? "bg-emerald-600" : on ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white/15"}`}>{done ? <IconCheck size={16} strokeWidth={3.400} /> : i + 1}</span><span className="min-w-0">{c.steps[s]}</span></button></li>
            );
          })}
        </ol>
        <div className="flex w-full gap-2.5 lg:w-[31%]">
          <button type="button" data-testid="debut-back" onClick={n ? () => to(STEPS[n - 1]) : onBack} className={GHOST}>{c.back}</button>
          {step === "budget" ? <button type="button" data-testid="debut-record" disabled={poor || !voices} onClick={start} className={`${PINK} min-w-0 flex-1`}><i aria-hidden="true" className="ms-reclight h-3.5 w-3.5 shrink-0 rounded-full bg-current" /><span className={`min-w-0 ${poor ? "text-sm leading-tight lg:text-lg" : ""}`}>{poor ? c.poor : c.start}</span></button>
            : <button type="button" data-testid="debut-next" disabled={!ready[step]} onClick={() => to(STEPS[n + 1])} className={`${PINK} min-w-0 flex-1`}>{step === "voices" && !ready.voices ? x.shareWait(10 - Object.values(draft.parts).length - Object.values(draft.extras).length) : c.next}{ready[step] ? <Arrow /> : null}</button>}
        </div>
      </footer>
    </>
  );
}

/* ---------- The demos, by ear ---------- */

function Demos({ concept, demos, picked, onPick, c, locale }: { concept: Concept; demos: { style: SongStyle; seed: number }[]; picked: SongStyle | null; onPick: (s: SongStyle) => void; c: DebutCopy["single"]; locale: Locale }) {
  const { muted, volume } = useSfx(), look = CONCEPT_LOOK[concept];
  const [on, setOn] = useState<SongStyle | null>(null), [heard, setHeard] = useState<SongStyle[]>([]);
  const handle = useRef<ReturnType<typeof playDemo> | null>(null), needle = useRef<HTMLSpanElement>(null);
  const stop = useCallback(() => { handle.current?.stop(); handle.current = null; setOn(null); }, []);
  useEffect(() => () => { handle.current?.stop(); }, []);
  useEffect(() => { const hide = () => { if (document.hidden) stop(); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [stop]);
  const listen = (style: SongStyle, seed: number) => {
    const again = on === style;
    stop();
    if (again) return;
    handle.current = playDemo(style, seed, { muted, volume, onEnd: () => { handle.current = null; setOn(null); } }, "single", concept);
    setOn(style); setHeard((h) => (h.includes(style) ? h : [...h, style]));
  };
  useEffect(() => {
    if (!on) return;
    let id = 0;
    const tick = () => { if (needle.current && handle.current) needle.current.style.transform = `translateX(${(handle.current.progress() * 100).toFixed(2)}%)`; id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on]);
  // The strength of the music in each slice of the chorus: every demo has its own drawing.
  const waves = useMemo(() => demos.map(({ style, seed }) => {
    const song = buildSong(style, seed, "single", concept), chorus = song.sections.find((s) => s.id === "chorus")!, BARS = 40, slice = (chorus.end - chorus.start) / BARS;
    return { bpm: song.bpm, beat: song.beat, bars: range(BARS).map((k) => song.cues.reduce((h, q) => { const d = Math.abs(q.t - (chorus.start + (k + 0.5) * slice)); return d < slice ? Math.max(h, q.strength * (1 - d / slice) + (q.pitch ? (q.pitch % 12) / 40 : 0)) : h; }, 0.14 + ((seed >> (k % 11)) & 1) * 0.12)) };
  }), [demos, concept]);
  return (
    <ul className="grid grid-cols-1 gap-3 lg:mx-auto lg:h-full lg:max-w-[104rem] lg:grid-cols-3 lg:gap-[2%]">
      {demos.map(({ style, seed }, i) => {
        const who = c.composers[style], playing = on === style, chosen = picked === style, sheet = singleSheet(locale, concept, style), wave = waves[i];
        const said = who.says[chosen ? "chosen" : playing ? "played" : picked ? "passed" : "played"][seed % 3], speaks = chosen || playing || (picked !== null && heard.includes(style));
        return (
          <m.li key={style} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.32, delay: i * 0.07, ease: EASE.out } }} className={`relative flex gap-3 rounded-2xl border-[3px] bg-[#1d0f3a]/92 p-2.5 shadow-[0_0.8rem_1.8rem_rgba(6,0,20,0.5)] lg:h-full lg:max-h-[46rem] lg:min-h-0 lg:flex-col lg:gap-0 lg:self-center lg:rounded-3xl lg:border-4 lg:p-4 ${chosen ? "border-[#ffe27a]" : "border-[#160c28]"}`}>
            {/* The sleeve of the demo: the thing the composer never leaves at home, in the light of the concept. */}
            <span className="relative block w-[7.2rem] shrink-0 self-start lg:mx-auto lg:min-h-0 lg:w-full lg:flex-1 lg:self-stretch lg:[container-type:size]">
              <span className="relative block aspect-square w-[92%] lg:absolute lg:left-1/2 lg:top-1/2 lg:h-[min(100cqh,72cqw)] lg:w-[min(100cqh,72cqw)] lg:-translate-x-[59%] lg:-translate-y-1/2">
                <Disc color={look.hot} on={playing} className={`inset-y-[4%] h-[92%] transition-[right] duration-500 ${playing ? "-right-[14%] lg:-right-[38%]" : "-right-[8%] lg:-right-[22%]"}`} />
                <span className="absolute inset-0 block overflow-hidden rounded-md border-[3px] border-[#160c28]"><ConceptArt concept={concept} /><i className="absolute inset-0 bg-[#160c28]/35" /><ComposerArt style={style} on={playing} />
                  <span className="absolute inset-x-0 bottom-0 hidden bg-[#160c28]/88 px-3 py-1.5 text-center lg:block"><b className="block truncate font-display text-2xl font-normal leading-tight text-white">{sheet.title}</b></span></span>
                <button type="button" data-testid={`debut-listen-${style}`} aria-pressed={playing} aria-label={`${playing ? c.stop : c.listen}: ${who.name}`} onClick={() => listen(style, seed)} className={`absolute bottom-1 right-1 grid h-12 w-12 lg:bottom-auto lg:h-20 lg:w-20 lg:-right-10 lg:top-1/2 lg:-translate-y-1/2 place-items-center rounded-full border-[3px] border-white text-white shadow-[0_0.3rem_1rem_rgba(0,0,0,0.5)] ${playing ? "bg-[#e01b74]" : "bg-[#6a2bd0] hover:bg-[#7d3fe6]"}`}>
                  {playing ? <i aria-hidden="true" className="ms-echo absolute left-1/2 top-1/2 aspect-square w-[170%] rounded-full border-[3px] border-[#ff8fc0]" /> : null}<PlayIcon on={playing} className="h-7 w-7 lg:h-10 lg:w-10" /></button>
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col lg:mt-3 lg:flex-none">
              <span className="flex flex-wrap items-baseline gap-x-2"><b className="font-display text-xl font-normal leading-tight text-white lg:text-3xl">{who.name}</b><span className="text-xs font-bold text-[#ffb8d8] lg:text-lg">{who.role} · {wave.bpm} BPM</span></span>
              <span className="block text-xs leading-snug text-zinc-100 lg:mt-0.5 lg:text-base">{speaks ? <span className="ms-fade block font-semibold text-[#ffe9a3]" data-testid={`debut-says-${style}`}>“{said}”</span> : who.line}</span>
              <span className="relative mt-1.5 block h-9 overflow-hidden rounded-lg bg-[#0c0618] lg:mt-2.5 lg:h-14" aria-hidden="true">
                <span className={`absolute inset-x-2 inset-y-1 ${playing ? "ms-wavebeat" : ""}`} style={{ animationDuration: `${wave.beat}s` }}><svg viewBox={`0 0 ${wave.bars.length * 10} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">{wave.bars.map((h, k) => <rect key={k} x={k * 10 + 2} y={50 - h * 46} width="6" height={h * 92} rx="3" fill={playing || chosen ? look.hot : "#8d7fb5"} />)}</svg></span>
                {playing ? <span ref={needle} className="absolute inset-y-0 left-0 block w-full"><i className="absolute inset-y-0 left-0 w-[3px] bg-white shadow-[0_0_0.8rem_#fff]" /></span> : null}
              </span>
              <button type="button" data-testid={`debut-demo-${style}`} aria-pressed={chosen} onClick={() => onPick(style)} className={`mt-2 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left lg:mt-2.5 lg:min-h-14 lg:px-4 ${chosen ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white/15 text-white hover:bg-white/25"}`}><span className="min-w-0"><b className="block font-display text-lg font-normal leading-tight lg:hidden">{sheet.title}</b><span className="hidden text-base font-semibold leading-tight lg:line-clamp-2">{sheet.mood}</span></span>{chosen ? <IconCheck size={24} strokeWidth={3.200} className="shrink-0" /> : <i aria-hidden="true" className="h-6 w-6 shrink-0 rounded-full border-[3px] border-current" />}</button>
            </span>
          </m.li>
        );
      })}
    </ul>
  );
}

/* ---------- How it is recorded ---------- */

function Budget({ game, concept, style, budget, onPick, c, locale }: { game: GameState; concept: Concept; style: SongStyle; budget: SingleBudget; onPick: (b: SingleBudget) => void; c: DebutCopy["single"]; locale: Locale }) {
  const sheet = singleSheet(locale, concept, style), look = CONCEPT_LOOK[concept], faces = useMemo(() => coverFaces(game), [game]);
  return (
    <div className="grid gap-3 lg:mx-auto lg:h-full lg:max-w-[108rem] lg:grid-cols-[repeat(3,1fr)_0.95fr] lg:items-center lg:gap-[1.8%]">
      {SINGLE_BUDGETS.map((b, i) => {
        const on = budget === b, cost = singleCost(game, b), poor = game.money < cost;
        return (
          <button key={b} type="button" data-testid={`debut-budget-${b}`} aria-pressed={on} onClick={() => onPick(b)} className={`relative flex min-h-[7.6rem] items-stretch overflow-hidden rounded-2xl border-[3px] bg-[#1d0f3a]/94 text-left shadow-[0_0.8rem_1.8rem_rgba(6,0,20,0.5)] transition-transform hover:-translate-y-1 lg:max-h-[30rem] lg:h-full lg:flex-col lg:rounded-3xl lg:border-4 ${on ? "border-[#ffe27a]" : "border-[#160c28]"}`}>
            <span className="relative block w-[36%] shrink-0 overflow-hidden border-r-[3px] border-[#160c28] lg:min-h-0 lg:w-full lg:flex-1 lg:border-b-4 lg:border-r-0"><BudgetArt level={i} on={on} tone={look.hot} /></span>
            <span className="min-w-0 flex-1 p-2.5 lg:flex-none lg:p-4"><b className="block font-display text-xl font-normal leading-tight text-white lg:text-3xl">{c.budget[b].name}</b><span className="block text-xs leading-snug text-zinc-100 lg:mt-1 lg:min-h-[3.900em] lg:text-base">{c.budget[b].hint}</span>
              <span className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-extrabold lg:mt-2.5 lg:text-base"><i className={`rounded-full px-2.5 py-1 not-italic ${poor ? "bg-[#ffd3e4] text-[#7a0f42]" : "bg-[#ffe9a3] text-[#4a3000]"}`}>{formatWon(cost, locale)}</i><i className="rounded-full bg-[#d9f2ff] px-2.5 py-1 not-italic text-[#0a4460]">{c.days(SINGLE[b].days)}</i><i className={`rounded-full px-2.5 py-1 not-italic ${SINGLE[b].points ? "bg-[#c9f7dc] text-[#0c4a2a]" : "bg-white/15 text-zinc-100"}`}>{c.points(SINGLE[b].points)}</i></span></span>
            {on ? <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] text-[#3a2400] lg:h-11 lg:w-11"><IconCheck size={19} strokeWidth={3.400} /></span> : null}
          </button>
        );
      })}
      <div className="mx-auto mt-1 flex w-full max-w-md items-center gap-4 lg:mt-0 lg:max-w-none lg:flex-col lg:gap-5"><span className="relative block w-32 shrink-0 rotate-2 lg:w-[80%] lg:-translate-x-[6%]"><Disc color={look.hot} className="inset-y-[4%] -right-[24%] h-[92%]" /><DebutCover concept={concept} title={sheet.title} group={groupOf(game)} faces={faces} className="rounded-md shadow-[0_0.8rem_1.8rem_rgba(0,0,0,0.55)]" /></span><span className="ml-6 min-w-0 text-sm font-semibold leading-snug text-[#ffe9a3] [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:ml-0 lg:text-center lg:text-lg">{sheet.mood}</span></div>
    </div>
  );
}
