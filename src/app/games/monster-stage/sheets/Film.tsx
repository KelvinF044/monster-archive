import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState, type Ref } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy, type P4Copy } from "../content/p4-copy";
import { getRoadCopy } from "../content/road-copy";
import { formatWon } from "../copy";
import { ATTRS, type Attr, type GameState, type Trainee } from "../engine";
import { expressionOf, type Expression } from "../expressions";
import { faceOf } from "../face";
import { prefersReducedMotion } from "../fx/reduced";
import { ATTR_ICONS, IconCheck, IconEnergy, IconLock, IconSparkle } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";

import { autoTakes, judgeTake, planTakes, takeWindow, TAKE_SECONDS, TAKES, type Take, type TakePlan } from "../road/filming";
import { filmSeed, finishVideo, VIDEO, videoBlocked, videoFit, videoInEdit, type VideoFit } from "../road";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import type { Copy } from "../ui/shared";
import { getP4ExtraCopy, type P4ExtraCopy } from "./p4-extra-copy";
import { VideoCover } from "./road/Clip";
import IdeaSet, { IDEA_INK } from "./road/IdeaSet";
import Person, { faceTop } from "./road/person";
import SheetFrame, { CashChip, SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

type Step = "who" | "idea" | "set" | "cover" | "sent";
const FIT_LOOK: Record<VideoFit, string> = { match: "bg-[#ffe27a] text-[#4a3000]", other: "bg-[#d9f2ff] text-[#0a4460]", weak: "bg-[#ffd3e4] text-[#7a0f42]" };
const PINK = "flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-[#e01b74] px-7 text-lg font-extrabold text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] hover:bg-[#f0338a]";
/** The clap takes this long before the take begins (seconds). */
const CLAP = 0.6;
/** Where her face is on the set, in percent. */
const FACE_AT = { x: 50, y: 41, half: "min(13cqh, 21cqw)" };

/** Filming an introduction video: who, which idea, three takes in a real set, the cover (package P4). Nothing is charged before the end. */
export default function Film({ game, setGame, locale, onClose, onOpen, first }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
  /** Opens with her already chosen. */
  first?: string;
}) {
  const p = getP4Copy(locale), c = p.film, x = getP4ExtraCopy(locale);
  const { play } = useSfx();
  const starts = game.trainees.find((t) => t.id === first && videoBlocked(game, t) === null)?.id ?? null;
  const [who, setWho] = useState<string | null>(starts);
  const [step, setStep] = useState<Step>(starts ? "idea" : "who");
  const [format, setFormat] = useState<Attr | null>(null);
  const [takes, setTakes] = useState<Take[]>([]);
  const [cover, setCover] = useState(0);
  const her = game.trainees.find((t) => t.id === who) ?? null;
  const plans = useMemo(() => (who ? planTakes(filmSeed(game, who)) : []), [who, game]);
  const cost = c.cost(formatWon(VIDEO.cost, locale), VIDEO.energy, VIDEO.days);

  const wrapped = (list: Take[]) => {
    setTakes(list);
    const best = list.findIndex((t) => t.mark === "perfect");
    setCover(best >= 0 ? best : Math.max(0, list.findIndex((t) => t.mark === "good")));
    setStep("cover");
  };
  const finish = () => {
    if (!who || !format) return;
    play("stamp");
    setGame(finishVideo(game, who, format, takes, cover));
    setStep("sent");
  };
  // The tape goes to the editing room; then the road again, where the days are counted.
  const leave = useRef(onOpen);
  useEffect(() => { leave.current = onOpen; });
  useEffect(() => {
    if (step !== "sent") return;
    const id = window.setTimeout(() => leave.current({ id: "road" }), 2300);
    return () => window.clearTimeout(id);
  }, [step]);

  const back = step === "idea" && !first ? () => setStep("who") : step === "set" ? () => setStep("idea") : null;
  return (
    <SheetFrame id="film" label={c.title} onClose={onClose}>
      {step === "who" || !her ? <Who game={game} c={c} p={p} x={x} locale={locale} cost={cost} onClose={onClose} onPick={(id) => { setWho(id); setStep("idea"); play("click"); }} />
        : step === "idea" ? <Ideas her={her} c={c} locale={locale} cost={cost} money={game.money} onClose={onClose} onBack={back} onPick={(a) => { setFormat(a); setTakes([]); setStep("set"); play("click"); }} />
          : format && step === "set" ? <Set key={format} her={her} format={format} plans={plans} c={c} x={x} locale={locale} cost={cost} onClose={onClose} onBack={() => setStep("idea")} onDone={wrapped} />
            : format ? <Covers her={her} format={format} takes={takes} cover={cover} c={c} x={x} cost={cost} money={game.money} sent={step === "sent"} onClose={step === "sent" ? () => onOpen({ id: "road" }) : onClose} onCover={(n) => { setCover(n); play("tick"); }} onFinish={finish} /> : null}
    </SheetFrame>
  );
}

const Back = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" data-testid="film-back" onClick={onClick} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/35 bg-black/65 pl-2.5 pr-4 text-sm font-bold text-white hover:bg-black lg:h-12"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>{label}</button>
);

/* ---------- Who ---------- */

function Who({ game, c, p, x, locale, cost, onClose, onPick }: { game: GameState; c: P4Copy["film"]; p: P4Copy; x: P4ExtraCopy; locale: Locale; cost: string; onClose: () => void; onPick: (id: string) => void }) {
  const busy = videoInEdit(game);
  // Who can film comes first; who already has a video comes last.
  const turn = (t: Trainee) => { const w = videoBlocked(game, t); return w === null ? 0 : w === "done" ? 2 : 1; };
  const list = [...game.trainees].sort((a, b) => turn(a) - turn(b));
  return (
    <>
      <IdeaSet format="visual" className="scale-105 blur-[3px]" /><i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(34,8,52,0.72),rgba(34,8,52,0.42)_40%,rgba(20,4,36,0.86))]" />
      <SheetHead title={c.pickWho} hint={cost} onClose={onClose}><CashChip money={game.money} /></SheetHead>
      <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:px-8 lg:pt-5">
        {busy ? (
          <div className="mx-auto mb-4 flex max-w-[42rem] items-center gap-3 rounded-2xl border-2 border-[#ffd86b] bg-[#1c0d2c]/90 p-2.5 lg:gap-5 lg:p-4">
            <VideoCover video={busy} className="aspect-video w-32 shrink-0 rounded-lg lg:w-52" play={false} />
            <span className="min-w-0"><b className="block text-base text-white lg:text-xl">{c.blocked.editing}</b><span className="mt-0.5 block text-sm text-[#ffe9a3] lg:text-base">{p.road.editing(givenName(game.trainees.find((t) => t.id === busy.who.id) ?? { name: busy.who.name, origin: "br" }), busy.outDay - game.day)}</span></span>
          </div>
        ) : null}
        <ul className="mx-auto grid max-w-[86rem] grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6 lg:gap-y-8">
          {list.map((t, i) => {
            const why = videoBlocked(game, t), best = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a)), Icon = ATTR_ICONS[best];
            return (
              <m.li key={t.id} initial={{ opacity: 0, y: 26, rotate: i % 2 ? 3 : -3 }} animate={{ opacity: 1, y: 0, rotate: i % 2 ? 1.2 : -1.2, transition: { ...SPRING.modal, delay: i * 0.04 } }}>
                <button type="button" data-testid={`film-pick-${t.id}`} disabled={why !== null} onClick={() => onPick(t.id)}
                  className="group relative block w-full rounded-[0.6rem] bg-[#1b1226] pb-2.5 pt-7 text-left shadow-[0_0.8rem_1.6rem_rgba(20,2,40,0.6)] ring-2 ring-[#2a1636] transition-transform enabled:hover:-translate-y-1.5 enabled:hover:rotate-1 disabled:cursor-default">
                  <Slate />
                  <span className="relative mx-2 block aspect-[4/4.6] overflow-hidden rounded-[0.3rem] bg-[linear-gradient(#ffd3e6,#ff9fca)] [container-type:size]">
                    <Person face={faceOf(t.look)} expression={expressionOf(t)} y={45} half="19cqh" className={why ? "opacity-70 grayscale-[0.7]" : "transition-transform duration-300 group-hover:scale-105"} />
                    <span className="absolute left-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-white text-[#a3125a] shadow lg:h-10 lg:w-10"><Icon size={20} /></span>
                    {why === "done" ? <span className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-emerald-600 text-white"><IconCheck size={18} strokeWidth={3} /></span> : null}
                  </span>
                  <span className="block px-2.5 pt-2"><b className="block truncate text-[0.95rem] leading-tight text-white lg:text-lg">{t.name}</b>
                    <span className={`mt-1 flex min-h-[1.15rem] items-center gap-1 text-[0.78rem] font-semibold leading-tight lg:text-sm ${why === "done" ? "text-emerald-300" : why ? "text-[#ffc9a3]" : "text-[#ffc2dc]"}`}>{why ? <>{why === "done" ? null : <IconLock size={14} duo={false} className="shrink-0" />}{c.blocked[why]}</> : <><IconEnergy size={14} duo={false} className="shrink-0" />{Math.round(t.energy)}</>}</span></span>
                </button>
              </m.li>
            );
          })}
        </ul>
        <span className="sr-only">{x.film.who} {locale}</span>
      </div>
    </>
  );
}
/** The striped arm of a clapperboard, over a card. */
const Slate = ({ shut = true }: { shut?: boolean }) => (
  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-6 origin-bottom-left overflow-hidden rounded-t-[0.6rem] border-b-2 border-[#1b1226] bg-[repeating-linear-gradient(115deg,#fff_0_0.9rem,#1b1226_0.9rem_1.8rem)] transition-transform duration-200 group-enabled:group-hover:-rotate-6 ${shut ? "" : "-rotate-12"}`} />
);

/* ---------- Which idea ---------- */

function Ideas({ her, c, locale, cost, money, onClose, onBack, onPick }: { her: Trainee; c: P4Copy["film"]; locale: Locale; cost: string; money: number; onClose: () => void; onBack: (() => void) | null; onPick: (a: Attr) => void }) {
  const videos = getRoadCopy(locale).videos, face = faceOf(her.look);
  const [near, setNear] = useState<Attr>("vocal");
  return (
    <>
      <IdeaSet key={near} format={near} className="ms-fade scale-105 blur-[5px]" /><i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(16,6,34,0.78),rgba(16,6,34,0.5)_45%,rgba(16,6,34,0.85))]" />
      <SheetHead title={c.pickIdea} hint={`${givenName(her)} · ${cost}`} onClose={onClose}><CashChip money={money} className="hidden sm:flex" />{onBack ? <Back label={c.back} onClick={onBack} /> : null}</SheetHead>
      <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:flex lg:items-center lg:px-10">
        <ul className="mx-auto grid w-full max-w-[96rem] gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {ATTRS.map((a, i) => {
            const v = videos[a], fit = videoFit(her, a), Icon = ATTR_ICONS[a];
            return (
              <m.li key={a} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: i * 0.05 } }}>
                <button type="button" data-testid={`film-idea-${a}`} data-fit={fit} onClick={() => onPick(a)} onPointerEnter={() => setNear(a)} onFocus={() => setNear(a)}
                  className={`group relative flex h-full w-full overflow-hidden rounded-2xl border-[3px] bg-[#170c26] text-left shadow-[0_0.9rem_2rem_rgba(8,0,24,0.6)] transition-transform hover:-translate-y-1 lg:block ${fit === "match" ? "border-[#ffe27a]" : "border-white/85"}`}>
                  <span className="relative block w-[7.2rem] shrink-0 overflow-hidden [container-type:size] lg:h-[29dvh] lg:w-full">
                    <IdeaSet format={a} live={false} className="transition-transform duration-500 group-hover:scale-110" /><Person face={face} expression={fit === "weak" ? "normal" : "happy"} y={46} half="min(17cqh,24cqw)" />
                    <span className="absolute bottom-1.5 left-1.5 grid h-9 w-9 place-items-center rounded-full text-white shadow-lg ring-2 ring-white lg:left-3 lg:h-11 lg:w-11" style={{ background: IDEA_INK[a] }}><Icon size={21} /></span>
                  </span>
                  <span className="min-w-0 flex-1 p-2.5 lg:block lg:p-4">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1"><b className="font-display text-[1.12rem] font-normal leading-none text-white lg:text-2xl">{v.title}</b><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold lg:text-sm ${FIT_LOOK[fit]}`}>{fit === "match" ? <IconSparkle size={13} duo={false} /> : null}{c.fit[fit]}</span></span>
                    <span className="mt-1 block text-[0.78rem] leading-snug text-zinc-100 lg:text-base">{v.idea}</span>
                    <span className="mt-1 block text-[0.72rem] font-semibold leading-snug text-[#ffc9de] lg:text-sm">{c.fitHint[fit]}</span>
                  </span>
                </button>
              </m.li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/* ---------- The set ---------- */

type Phase = "ready" | "rolling" | "cut";
function Set({ her, format, plans, c, x, locale, cost, onClose, onBack, onDone }: {
  her: Trainee; format: Attr; plans: TakePlan[]; c: P4Copy["film"]; x: P4ExtraCopy; locale: Locale; cost: string; onClose: () => void; onBack: () => void; onDone: (takes: Take[]) => void;
}) {
  const { play } = useSfx();
  const idea = getRoadCopy(locale).videos[format], face = faceOf(her.look), level = her.attrs[format];
  const [takes, setTakes] = useState<Take[]>([]);
  const [phase, setPhase] = useState<Phase>("ready");
  const [look, setLook] = useState<Expression>("normal");
  const [lamp, setLamp] = useState(0);
  const [calm] = useState(prefersReducedMotion);
  const n = takes.length - (phase === "cut" ? 1 : 0), plan = plans[Math.min(n, TAKES - 1)], last = takes.at(-1);
  const middle = faceTop(face, FACE_AT.y, FACE_AT.half);
  const from = useRef(0), ring = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null), code = useRef<HTMLElement>(null), action = useRef<HTMLButtonElement>(null);
  const shot = useRef<(at: number | null) => void>(() => {});
  useEffect(() => {
    shot.current = (at) => {
      if (phase !== "rolling") return;
      const take = judgeTake(plan, at, level);
      setTakes([...takes, take]); setLook(take.expression); setPhase("cut"); setLamp(0);
      delete button.current?.dataset.go;
      play(take.mark === "perfect" ? "rankHigh" : take.mark === "good" ? "evalGood" : "stamp");
    };
  });
  const press = () => shot.current((performance.now() - from.current) / 1000);

  // The take runs on its own clock: her face, the focus closing on it and the four lamps.
  useEffect(() => {
    if (phase !== "rolling") return;
    let id = 0, face0: Expression = "normal", lamp0 = 0;
    const w = takeWindow(level), { moment, beats } = plan;
    const tick = () => {
      const t = (performance.now() - from.current) / 1000;
      if (t >= TAKE_SECONDS) { shot.current(null); return; }
      const now = [...beats].reverse().find((b) => b.t <= t)?.expression ?? "normal";
      if (now !== face0) { face0 = now; setLook(now); }
      const away = moment.t - t, lit = away > 0.9 ? 0 : away > 0.6 ? 1 : away > 0.3 ? 2 : away > w.perfect ? 3 : away >= -w.perfect ? 4 : 0;
      if (lit !== lamp0) { lamp0 = lit; setLamp(lit); }
      const go = Math.abs(away) <= w.perfect;
      if (button.current) { if (go) button.current.dataset.go = "1"; else delete button.current.dataset.go; }
      if (ring.current) {
        const s = calm ? 1 : 1 + Math.max(0, away) * 1.15;
        ring.current.style.transform = `translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${calm ? 0 : (Math.max(0, away) * 24).toFixed(1)}deg)`;
        ring.current.style.opacity = away > 1.3 || t < 0 || away < -0.35 ? "0" : calm && !go ? "0" : String(Math.min(1, 1.5 - Math.max(0, away)));
        ring.current.dataset.go = go ? "1" : "0";
      }
      if (code.current) code.current.textContent = `00:0${Math.max(0, Math.floor(t))}:${String(Math.floor((Math.max(0, t) % 1) * 24)).padStart(2, "0")}`;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [phase, plan, level, calm]);

  // Space and Enter anywhere on the set.
  useEffect(() => {
    if (phase !== "rolling") return;
    button.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.code !== "Space" && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [phase]);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    if (phase !== "cut") return;
    const id = window.setTimeout(() => { if (takes.length >= TAKES) done.current(takes); else { setPhase("ready"); setLook("normal"); } }, 1500);
    return () => window.clearTimeout(id);
  }, [phase, takes]);
  useEffect(() => { if (phase === "ready" && takes.length) action.current?.focus({ preventScroll: true }); }, [phase, takes.length]);

  const roll = () => { from.current = performance.now() + CLAP * 1000; setLook("normal"); setPhase("rolling"); play("stamp"); };
  return (
    <div data-testid="film-set" data-phase={phase} data-take={n + 1} className="absolute inset-0 overflow-hidden supports-[overflow:clip]:overflow-clip bg-black [container-type:size]">
      <div className={`absolute inset-0 ${phase === "rolling" && !calm ? "ms-handheld" : ""}`}>
        <IdeaSet format={format} beat={Math.min(2, n)} live={phase !== "cut"} />
        <Person face={face} expression={look} x={FACE_AT.x} y={FACE_AT.y} half={FACE_AT.half} name={her.name} move={phase === "cut" ? "" : phase === "rolling" ? "ms-breathe" : "ms-live-idle"} />
      </div>
      {/* The lights of the set go up with the word. */}
      <i aria-hidden="true" className={`absolute inset-0 bg-[#0a0518] transition-opacity duration-500 ${phase === "ready" ? "opacity-55" : "opacity-0"}`} />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(8,2,20,0.72),transparent_20%,transparent_58%,rgba(8,2,20,0.88))]" />

      <Finder rolling={phase === "rolling"} code={code} take={c.take(Math.min(n + 1, TAKES), TAKES)} x={x} />
      {/* The focus: four corners that close on her face. When they fit, it is the moment. */}
      <span aria-hidden="true" className="absolute" style={{ left: `${FACE_AT.x}%`, top: middle }}>
        <Corners className={`text-white transition-opacity duration-300 ${phase === "rolling" ? "opacity-90" : "opacity-0"}`} />
        <Corners ref={ring} className={`ms-focus text-[#ffe27a] ${phase === "rolling" ? "" : "invisible"}`} thick />
      </span>
      {phase === "cut" && last ? <Cut key={takes.length} take={last} c={c} middle={middle} /> : null}
      {phase !== "cut" ? <Clapper key={`c${takes.length}`} open={phase === "ready"} title={idea.title} name={givenName(her)} take={n + 1} label={x.film.clap} /> : null}

      <div className="absolute inset-x-0 top-0 z-20"><SheetHead title={idea.title} hint={phase === "ready" ? undefined : givenName(her)} onClose={onClose}>{phase === "ready" && !takes.length ? <Back label={c.back} onClick={onBack} /> : null}</SheetHead></div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:gap-4 lg:pb-7">
        <div className="flex items-end gap-2 lg:gap-3" aria-label={c.take(Math.min(n + 1, TAKES), TAKES)} role="img">
          {Array.from({ length: TAKES }, (_, i) => <Frame key={i} take={takes[i]} face={face} format={format} n={i + 1} now={i === n} />)}
        </div>
        {phase === "ready" ? (
          <div key="ready" className="ms-rise flex w-full max-w-[44rem] flex-col items-center gap-2.5">
            {takes.length ? null : <p className="text-balance text-center text-[0.95rem] font-semibold leading-snug text-white drop-shadow-[0_1px_4px_#000] lg:text-lg">{c.how} <span className="block text-xs font-medium text-zinc-200 lg:text-sm">{cost} · {x.film.keys}</span></p>}
            <div className="flex w-full items-stretch justify-center gap-2.5">
              {takes.length ? null : <button type="button" data-testid="film-auto" onClick={() => { play("click"); onDone(autoTakes(plans)); }} className="min-h-14 flex-1 rounded-[1.75rem] border-2 border-white/70 bg-black/70 px-3 py-1 text-sm font-bold leading-tight text-white hover:bg-black lg:max-w-[17rem] lg:text-base"><span className="block">{c.auto}</span><span className="block text-[0.68rem] font-medium leading-tight text-zinc-200 lg:text-xs">{c.autoHint}</span></button>}
              <button ref={action} type="button" data-testid="film-action" onClick={roll} className={`${PINK} flex-1 lg:max-w-[17rem]`}><span aria-hidden="true" className="ms-reclight h-3.5 w-3.5 rounded-full bg-white" />{c.action}</button>
            </div>
          </div>
        ) : (
          <div key="roll" className="flex flex-col items-center gap-2.5">
            <Lamps lit={phase === "cut" ? 0 : lamp} />
            <button ref={button} type="button" data-testid="film-press" disabled={phase !== "rolling"} onPointerDown={(e) => { e.preventDefault(); press(); }} onClick={press}
              className="ms-shutter relative grid h-[6.2rem] w-[6.2rem] touch-manipulation place-items-center rounded-full border-[0.4rem] border-white bg-[#e01b74] font-display text-xl text-white shadow-[0_0.5rem_2rem_rgba(0,0,0,0.6)] disabled:opacity-60 lg:h-28 lg:w-28 lg:text-2xl">{c.press}</button>
          </div>
        )}
      </div>
      <span role="status" className="sr-only">{phase === "cut" && last ? `${c.cut} ${c.marks[last.mark]}` : ""}</span>
    </div>
  );
}

const Corners = ({ className = "", thick = false, ref }: { className?: string; thick?: boolean; ref?: Ref<HTMLElement> }) => (
  <i ref={ref} className={`absolute block h-[min(38cqh,60cqw)] w-[min(38cqh,60cqw)] ${className}`} style={{ transform: "translate(-50%, -50%)" }}>
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth={thick ? 3.600 : 1.600} strokeLinecap="round" strokeLinejoin="round"><path d="M2 24V8Q2 2 8 2H24M76 2H92Q98 2 98 8V24M98 76V92Q98 98 92 98H76M24 98H8Q2 98 2 92V76" /></svg>
  </i>
);

/** What the camera writes over the picture. */
function Finder({ rolling, code, take, x }: { rolling: boolean; code: Ref<HTMLElement>; take: string; x: P4ExtraCopy }) {
  return (
    <div aria-hidden="true" className="absolute inset-x-3 bottom-[17.5rem] top-[4.8rem] lg:inset-x-8 lg:bottom-8 lg:top-24">
      <svg className="absolute inset-0 h-full w-full text-white/80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">{(["0,0", "100%,0", "0,100%", "100%,100%"]).map((at, i) => { const [a, b] = at.split(","); return <svg key={at} x={a} y={b} className="overflow-visible"><path d={["M2 26V2H26", "M-2 26V2H-26", "M2 -26V-2H26", "M-2 -26V-2H-26"][i]} /></svg>; })}</svg>
      <span className="absolute left-3 top-2.5 flex items-center gap-2 text-sm font-extrabold tracking-wider text-white drop-shadow-[0_1px_3px_#000] lg:left-5 lg:top-4 lg:text-lg"><i className={`h-3 w-3 rounded-full lg:h-3.5 lg:w-3.5 ${rolling ? "ms-reclight bg-[#ff3b4e]" : "bg-white/50"}`} />{rolling ? x.film.rec : x.film.ready}</span>
      <b ref={code} className="absolute right-3 top-2.5 font-mono text-sm font-bold tabular-nums text-white drop-shadow-[0_1px_3px_#000] lg:right-5 lg:top-4 lg:text-lg">00:00:00</b>
      <span className="absolute right-3 top-9 rounded bg-black/55 px-2 py-0.5 text-xs font-bold text-white lg:right-5 lg:top-14 lg:text-sm">{take}</span>
      {/* Light and sound. */}
      <span className="absolute left-3 top-10 hidden gap-1 lg:left-5 lg:top-14 lg:flex">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} className="flex h-9 w-1.5 items-end overflow-hidden rounded bg-black/50"><i className={`block h-full w-full origin-bottom ${rolling ? "ms-eq" : "scale-y-[0.15]"} ${i > 4 ? "bg-[#ff5f7a]" : "bg-[#7ee787]"}`} style={{ animationDuration: `${3.600 + i * 0.4}s` }} /></i>)}</span>
    </div>
  );
}

/** The four lamps of the operator: 3, 2, 1 and the green one. */
const Lamps = ({ lit }: { lit: number }) => (
  <span aria-hidden="true" data-lamp={lit} className="flex items-center gap-2 rounded-full border border-white/25 bg-black/70 px-3 py-1.5">
    {[1, 2, 3, 4].map((i) => <i key={i} className={`block rounded-full ${i === 4 ? "h-5 w-5" : "h-3.5 w-3.5"} ${lit >= i ? (lit === 4 ? "bg-[#5dff9b] shadow-[0_0_1rem_0.2rem_rgba(93,255,155,0.8)]" : "bg-[#ffc83d] shadow-[0_0_0.7rem_rgba(255,200,61,0.9)]") : "bg-white/20"}`} />)}
  </span>
);

/** One of the three takes, on the strip under the picture. */
const Frame = ({ take, face, format, n, now }: { take?: Take; face: number; format: Attr; n: number; now: boolean }) => (
  <span className={`relative block h-[3.6rem] w-[4.8rem] overflow-hidden rounded-md border-2 bg-black/70 [container-type:size] lg:h-[4.6rem] lg:w-[7rem] ${now ? "border-[#ffe27a]" : take ? "border-white" : "border-dashed border-white/50"}`}>
    {take ? <m.span initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: SPRING.pop }} className="absolute inset-0"><IdeaSet format={format} live={false} /><Person face={face} expression={take.expression} y={50} half="21cqh" /><i className={`absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full ring-2 ring-white ${MARK_DOT[take.mark]}`} /></m.span> : <b className="absolute inset-0 grid place-items-center font-display text-xl font-normal text-white/75">{n}</b>}
  </span>
);
const MARK_DOT: Record<Take["mark"], string> = { perfect: "bg-[#ffc83d]", good: "bg-[#4fc98a]", miss: "bg-[#b0a6c4]" };
const MARK_TEXT: Record<Take["mark"], string> = { perfect: "text-[#ffe27a]", good: "text-[#a6ffcb]", miss: "text-white" };

/** "Cut!": the picture freezes and the mark lands on it. */
function Cut({ take, c, middle }: { take: Take; c: P4Copy["film"]; middle: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      <i className="ms-shot absolute inset-0 bg-white" />
      {take.mark === "perfect" ? <span className="absolute left-1/2" style={{ top: middle }}>{Array.from({ length: 12 }, (_, i) => <i key={i} className="absolute block h-0 w-0" style={{ rotate: `${i * 30}deg` }}><i className="ms-ray absolute -left-1 block h-10 w-2 rounded-full bg-[#ffe27a] lg:h-14 lg:w-2.5" style={{ top: "calc(min(38cqh, 60cqw) * -0.86)" }} /></i>)}</span> : null}
      <span className="absolute inset-x-0 top-[13%] flex flex-col items-center gap-2 lg:top-[7%]">
        <m.span initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { delay: 0.4, duration: DUR.panel, ease: EASE.out } }} className="rounded-full bg-black/75 px-5 py-1.5 text-lg font-extrabold text-white lg:text-2xl">{c.cut}</m.span>
        <m.b initial={{ scale: 2.6, opacity: 0, rotate: -16 }} animate={{ scale: 1, opacity: 1, rotate: -6, transition: { ...SPRING.pop, delay: 0.12 } }}
          className={`whitespace-nowrap font-display text-6xl font-normal leading-none [-webkit-text-stroke:0.5rem_#2a0f36] [paint-order:stroke] lg:text-8xl lg:[-webkit-text-stroke:0.7rem_#2a0f36] ${MARK_TEXT[take.mark]}`}>{c.marks[take.mark]}</m.b>
      </span>
    </span>
  );
}

/** The clapperboard waits open in front of her; with "Action!" it shuts and leaves. */
function Clapper({ open, title, name, take, label }: { open: boolean; title: string; name: string; take: number; label: string }) {
  return (
    <span aria-hidden="true" data-open={open} className="ms-clapper pointer-events-none absolute left-1/2 top-[44%] z-10 block w-[min(76cqw,24rem)] -translate-x-1/2 lg:w-[26rem]">
      <span className="ms-clapper-in block">
        <span className="ms-clapper-arm relative z-10 block h-9 rounded-md border-[3px] border-[#120a1e] bg-[repeating-linear-gradient(115deg,#fff_0_1.700rem,#1b1226_1.700rem_3.400rem)] lg:h-11" />
        <span className="block h-7 rounded-t-sm border-[3px] border-[#120a1e] bg-[repeating-linear-gradient(65deg,#fff_0_1.700rem,#1b1226_1.700rem_3.400rem)] lg:h-9" />
        <span className="block rounded-b-lg border-[3px] border-t-0 border-[#120a1e] bg-[#241833] px-4 pb-3 pt-2.5 text-white shadow-[0_1.4rem_2.6rem_rgba(0,0,0,0.6)]">
          <b className="block truncate font-display text-xl font-normal leading-tight lg:text-2xl">{title}</b>
          <span className="mt-2 grid grid-cols-[1fr_auto] items-end gap-3 border-t-2 border-white/40 pt-2"><span className="truncate text-sm font-bold text-[#ffc2dc] lg:text-base">{name}</span><span className="flex items-baseline gap-1.5 text-xs font-bold text-zinc-200">{label}<b className="font-display text-4xl font-normal leading-none text-[#ffe27a]">{take}</b></span></span>
        </span>
      </span>
    </span>
  );
}

/* ---------- The cover ---------- */

function Covers({ her, format, takes, cover, c, x, cost, money, sent, onClose, onCover, onFinish }: {
  her: Trainee; format: Attr; takes: Take[]; cover: number; c: P4Copy["film"]; x: P4ExtraCopy; cost: string; money: number; sent: boolean; onClose: () => void; onCover: (n: number) => void; onFinish: () => void;
}) {
  const who = { id: her.id, name: her.name, face: faceOf(her.look) };
  return (
    <>
      <IdeaSet format={format} className="scale-110 blur-[6px]" /><i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_42%,rgba(255,140,190,0.3),transparent),linear-gradient(rgba(14,4,30,0.82),rgba(14,4,30,0.62)_45%,rgba(14,4,30,0.92))]" />
      <SheetHead title={sent ? x.film.sending : c.pickCover} hint={sent ? undefined : `${givenName(her)} · ${cost}`} onClose={onClose}><CashChip money={money} /></SheetHead>
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
        {/* A strip of film with the three takes. */}
        <div className={`ms-strip flex w-full items-center justify-center gap-2.5 bg-[#0c0614] px-3 py-9 shadow-[0_1.4rem_3rem_rgba(0,0,0,0.6)] lg:gap-6 lg:px-10 lg:py-14 ${sent ? "ms-strip-go" : ""}`}>
          {takes.map((t, i) => {
            const on = i === cover;
            return (
              <m.button key={i} type="button" data-testid={`film-cover-${i}`} aria-pressed={on} aria-label={`${x.film.cover(i + 1)}. ${c.marks[t.mark]}`} disabled={sent} onClick={() => onCover(i)}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: on ? 1 : 0.72, y: 0, scale: on ? 1.06 : 0.94, transition: { ...SPRING.modal, delay: 0 } }}
                className={`relative min-w-0 flex-1 overflow-hidden rounded-lg lg:max-w-[26rem] ${on ? "z-10 shadow-[0_0_0_0.3rem_#ffe27a,0_0_2.4rem_rgba(255,226,122,0.55)]" : ""}`}>
                <VideoCover video={{ who, format, takes, cover: i }} play={false} className="aspect-[3/5.6] w-full lg:aspect-[4/3.7]" />
                <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(12,4,24,0.92),transparent)] px-1 pb-2 pt-8 text-center"><span className={`inline-flex items-center gap-1.5 text-sm font-extrabold lg:text-xl ${MARK_TEXT[t.mark]}`}><i className={`h-2.5 w-2.5 rounded-full lg:h-3.5 lg:w-3.5 ${MARK_DOT[t.mark]}`} />{c.marks[t.mark]}</span></span>
                {on ? <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#ffe27a] text-[#3a2400] lg:h-10 lg:w-10"><IconCheck size={20} strokeWidth={3.400} /></span> : null}
              </m.button>
            );
          })}
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:pb-9">
        {sent ? <p data-testid="film-sent" role="status" className="ms-rise flex min-h-14 items-center gap-2.5 rounded-full bg-[#fff2a8] px-7 text-lg font-extrabold text-[#4a3200]"><IconCheck size={22} strokeWidth={3} />{c.sent(VIDEO.days)}</p>
          : <button type="button" data-testid="film-finish" onClick={onFinish} className={`${PINK} w-full max-w-[26rem]`}>{c.finish}<svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg></button>}
      </div>
    </>
  );
}
