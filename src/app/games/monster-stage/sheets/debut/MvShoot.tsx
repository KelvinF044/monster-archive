import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState, type Ref } from "react";

import { getMvCopy } from "../../content/mv-copy";
import { getP4Copy } from "../../content/p4-copy";
import { debutWork } from "../../debut";
import type { Expression } from "../../expressions";
import { prefersReducedMotion } from "../../fx/reduced";
import { ATTR_ICONS, IconCheck } from "../../icons";
import { DUR, EASE, SPRING } from "../../motion-tokens";
import { mvAuto, mvTake, SET, takeLevel, type ScenePlan } from "../../mv";
import type { SetScene, SetView } from "../../mv/scene/set-view";
import { judgeTake, TAKE_SECONDS, takeWindow, type Take } from "../../road/filming";
import { useSfx } from "../../sfx/useSfx";
import { givenName } from "../../stage/cast";
import { getMvExtraCopy } from "./extra-copy";
import { range, Says } from "./mv-parts";
import { Strip, type StepProps } from "./MvStudio";
import SetCanvas from "./SetCanvas";
import { Arrow, GHOST, PINK } from "./ui";

/** The clap takes this long before the take begins (seconds). */
const CLAP = 0.6;
const MARK: Record<Take["mark"], { dot: string; text: string }> = { perfect: { dot: "bg-[#ffc83d]", text: "text-[#ffe27a]" }, good: { dot: "bg-[#4fc98a]", text: "text-[#a6ffcb]" }, miss: { dot: "bg-[#b0a6c4]", text: "text-white" } };

/** Step 2: one take of each scene, through the lens. The same gesture as the introduction videos: press when her face is right. */
export default function MvShoot({ game, locale, plan, at, setAt, setPlan, go, view, warn }: StepProps & { view: SetScene; onClose: () => void }) {
  const copy = getMvCopy(locale), c = copy.studio, x = getMvExtraCopy(locale), marks = getP4Copy(locale).film.marks, { play } = useSfx(), [calm] = useState(prefersReducedMotion);
  const work = debutWork(game), scene = plan.scenes[at] as ScenePlan & { take?: Take; n: number }, take = scene.take, lead = game.trainees.find((t) => t.id === scene.cast[0])!, level = takeLevel(game, scene), shot = mvTake(game, scene.n, plan.again[at]), attr = SET[scene.set].attr, Icon = ATTR_ICONS[attr];
  const [rolling, setRolling] = useState(false), [lamp, setLamp] = useState(0), [fresh, setFresh] = useState(0);
  const done = plan.scenes.filter((s) => s.take).length, next = plan.scenes.findIndex((s) => !s.take);
  const api = useRef<SetView | null>(null), onView = useCallback((v: SetView | null) => { api.current = v; }, []), from = useRef(0), ring = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null), code = useRef<HTMLElement>(null);
  const end = useRef<(at: number | null) => void>(() => {});
  const keep = (i: number, t: Take | undefined) => setPlan((p) => ({ ...p, scenes: p.scenes.map((s, k) => (k === i ? { ...s, take: t } : s)) }));
  useEffect(() => {
    end.current = (t) => {
      if (!rolling) return;
      const now = judgeTake(shot, t, level);
      keep(at, now); setRolling(false); setLamp(0); setFresh((n) => n + 1); api.current?.face(now.expression);
      play(now.mark === "perfect" ? "rankHigh" : now.mark === "good" ? "evalGood" : "stamp");
    };
  });
  const press = () => end.current((performance.now() - from.current) / 1000);
  // Out of a take, the canvas has the face that was kept.
  const shown: Expression = take?.expression ?? "normal";
  useEffect(() => { if (!rolling) api.current?.face(shown); }, [shown, rolling, at]);

  useEffect(() => {
    if (!rolling) return;
    let id = 0, face: Expression = "normal", lamp0 = 0;
    const w = takeWindow(level), { moment, beats } = shot;
    const tick = () => {
      const t = (performance.now() - from.current) / 1000;
      if (t >= TAKE_SECONDS) { end.current(null); return; }
      const now = [...beats].reverse().find((b) => b.t <= t)?.expression ?? "normal";
      if (now !== face) { face = now; api.current?.face(now); }
      const away = moment.t - t, lit = away > 0.9 ? 0 : away > 0.6 ? 1 : away > 0.3 ? 2 : away > w.perfect ? 3 : away >= -w.perfect ? 4 : 0, green = Math.abs(away) <= w.perfect;
      if (lit !== lamp0) { lamp0 = lit; setLamp(lit); }
      if (button.current) { if (green) button.current.dataset.go = "1"; else delete button.current.dataset.go; }
      if (ring.current) {
        const s = calm ? 1 : 1 + Math.max(0, away) * 1.15;
        ring.current.style.transform = `translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${calm ? 0 : (Math.max(0, away) * 24).toFixed(1)}deg)`;
        ring.current.style.opacity = away > 1.3 || t < 0 || away < -0.35 ? "0" : calm && !green ? "0" : String(Math.min(1, 1.5 - Math.max(0, away)));
        ring.current.dataset.go = green ? "1" : "0";
      }
      if (code.current) code.current.textContent = `00:0${Math.max(0, Math.floor(t))}:${String(Math.floor((Math.max(0, t) % 1) * 24)).padStart(2, "0")}`;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    // Space and Enter anywhere.
    button.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.code !== "Space" && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); };
    window.addEventListener("keydown", onKey, true);
    return () => { cancelAnimationFrame(id); window.removeEventListener("keydown", onKey, true); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- one take: what it needs doesn't change while it runs
  }, [rolling]);

  const roll = () => { keep(at, undefined); from.current = performance.now() + CLAP * 1000; api.current?.face("normal"); setRolling(true); play("stamp"); };
  const again = () => { setPlan((p) => ({ ...p, again: p.again.map((n, i) => (i === at ? n + 1 : n)), scenes: p.scenes.map((s, k) => (k === at ? { ...s, take: undefined } : s)) })); setFresh(0); from.current = performance.now() + CLAP * 1000; play("stamp"); setRolling(true); };
  const auto = () => { play("evalGood"); setPlan((p) => ({ ...p, scenes: p.scenes.map((s) => ({ ...s, take: s.take ?? mvAuto(game, s.n) })) })); setFresh(0); };
  const pick = (i: number) => { if (rolling) return; play("click"); setFresh(0); setAt(i); };
  const d = c.director, pool = rolling ? d.rolling : take ? d[take.mark] : d.rolling, line = pool[(at * 3 + plan.again[at] + game.day) % pool.length];
  return (
    <div data-testid="mv-set" data-phase={rolling ? "rolling" : take ? "cut" : "ready"} data-scene={at + 1} className="absolute inset-0 overflow-hidden bg-black [container-type:size] supports-[overflow:clip]:overflow-clip">
      <div className={`absolute inset-0 ${rolling && !calm ? "ms-handheld" : ""}`}><SetCanvas concept={work.concept!} style={work.single!.style} scene={view} onView={onView} className="absolute inset-0 block h-full w-full" /></div>
      <i aria-hidden="true" className={`absolute inset-0 bg-[#0a0518] transition-opacity duration-500 ${rolling || take ? "opacity-0" : "opacity-45"}`} /><i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(8,2,20,0.78),transparent_24%,transparent_52%,rgba(8,2,20,0.92))]" />
      <Finder rolling={rolling} code={code} label={x.ready} />
      <span aria-hidden="true" className="absolute left-1/2 top-[36%] lg:top-[42%]"><Corners className={`text-white transition-opacity duration-300 ${rolling ? "opacity-90" : "opacity-0"}`} /><Corners ref={ring} className={`ms-focus text-[#ffe27a] ${rolling ? "" : "invisible"}`} thick /></span>
      {take && fresh && !rolling ? <Cut key={fresh} take={take} text={marks[take.mark]} /> : null}
      {take && !rolling ? null : <Clapper key={`${at}-${plan.again[at]}`} open={!rolling} title={copy.sets[scene.set].name} name={givenName(lead)} scene={at + 1} take={plan.again[at] + 1} />}

      {/* The director watches from the corner. */}
      <Says low={take?.mark === "perfect" && !rolling} name={d.name} line={line} testId="mv-said" className={`${rolling || take ? "" : "[@media(max-height:700px)]:max-lg:hidden"} absolute bottom-[17.4rem] left-1.5 z-20 max-w-[92%] lg:bottom-3 lg:left-4 lg:w-[27%] lg:max-w-none`} />
      <div className={`absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 pb-[max(0.8rem,env(safe-area-inset-bottom))] lg:gap-3 lg:pb-4 ${rolling ? "" : "lg:left-[27%] lg:right-[2%]"}`}>
        {rolling ? (
          <div className="flex h-[12.2rem] flex-col items-center justify-center gap-2.5 lg:h-auto"><Lamps lit={lamp} />
            <button ref={button} type="button" data-testid="mv-press" onPointerDown={(e) => { e.preventDefault(); press(); }} onClick={press} className="ms-shutter relative grid h-[6.4rem] w-[6.4rem] touch-manipulation place-items-center rounded-full border-[0.4rem] border-white bg-[#e01b74] font-display text-xl text-white shadow-[0_0.5rem_2rem_rgba(0,0,0,0.6)] lg:h-32 lg:w-32 lg:text-2xl">{c.cut}</button></div>
        ) : (<>
          <div className="flex w-full items-center justify-center gap-3 px-3 lg:px-0"><span className="flex min-w-0 items-center gap-1.5 rounded-full border-2 border-white/40 bg-[#160c28]/85 px-3 py-1 text-sm font-bold leading-tight text-white lg:px-4 lg:text-lg"><Icon size={18} className="shrink-0" /><span className="min-w-0 truncate">{x.front(givenName(lead))}</span></span><b data-testid="mv-filmed" className="shrink-0 rounded-full bg-[#ffe27a] px-3 py-1 text-sm font-extrabold leading-tight text-[#3a2400] lg:text-lg">{x.filmed(done)}</b></div>
          <Strip game={game} locale={locale} plan={plan} at={at} onPick={pick} className="w-full lg:rounded-xl" mark={(i) => { const t = plan.scenes[i].take; return t ? <i className={`absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-[#160c28] text-[#160c28] lg:h-7 lg:w-7 ${MARK[t.mark].dot}`}><IconCheck size={14} strokeWidth={4} /></i> : null; }} />
          {warn ? <p className="px-3 text-center text-sm font-bold text-[#ffd9a0]">{warn}</p> : null}
          <div className="flex w-full items-stretch justify-center gap-2 px-3 lg:gap-3 lg:px-0">
            {take ? <button type="button" data-testid="mv-again" onClick={again} className={`${GHOST} min-w-0 flex-1 !shrink !px-3 text-center leading-tight lg:max-w-[16rem]`}>{c.again}</button>
              : <button type="button" data-testid="mv-auto" onClick={auto} className={`${GHOST} min-w-0 flex-1 !shrink !px-3 text-center leading-tight lg:max-w-[18rem]`}>{c.shootAll}</button>}
            {take ? <button type="button" data-testid="mv-next" onClick={() => { if (next < 0) go("edit"); else pick(next); }} className={`${PINK} min-w-0 flex-[1.3] !px-4 lg:max-w-[20rem]`}><span className="min-w-0 truncate">{next < 0 ? c.steps.edit : c.scene(next + 1)}</span><Arrow /></button>
              : <button type="button" data-testid="mv-shoot" onClick={roll} className={`${PINK} min-w-0 flex-[1.3] !px-4 lg:max-w-[20rem]`}><i aria-hidden="true" className="ms-reclight h-3.5 w-3.5 shrink-0 rounded-full bg-white" />{c.action}</button>}
          </div>
          {take ? null : <p className="px-3 text-center text-sm font-semibold leading-snug text-zinc-100 [text-shadow:0_1px_4px_#000] lg:text-base">{x.how} <span className="hidden text-zinc-300 lg:inline">{x.keys}</span></p>}
        </>)}
      </div>
      <span role="status" className="sr-only">{take && !rolling ? marks[take.mark] : ""}</span>
    </div>
  );
}

const Corners = ({ className = "", thick = false, ref }: { className?: string; thick?: boolean; ref?: Ref<HTMLElement> }) => (
  <i ref={ref} className={`absolute block h-[min(46cqh,66cqw)] w-[min(46cqh,66cqw)] ${className}`} style={{ transform: "translate(-50%, -50%)" }}><svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth={thick ? 3.4 : 1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M2 24V8Q2 2 8 2H24M76 2H92Q98 2 98 8V24M98 76V92Q98 98 92 98H76M24 98H8Q2 98 2 92V76" /></svg></i>
);

/** What the camera writes over the picture. */
const Finder = ({ rolling, code, label }: { rolling: boolean; code: Ref<HTMLElement>; label: string }) => (
  <div aria-hidden="true" className="absolute inset-x-3 bottom-[25rem] top-[5.6rem] lg:inset-x-6 lg:bottom-[16.500rem] lg:top-24">
    <svg className="absolute inset-0 h-full w-full text-white/80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">{["0,0", "100%,0", "0,100%", "100%,100%"].map((p, i) => { const [a, b] = p.split(","); return <svg key={p} x={a} y={b} className="overflow-visible"><path d={["M2 26V2H26", "M-2 26V2H-26", "M2 -26V-2H26", "M-2 -26V-2H-26"][i]} /></svg>; })}</svg>
    <span className="absolute left-3 top-2.5 flex items-center gap-2 text-sm font-extrabold tracking-wider text-white drop-shadow-[0_1px_3px_#000] lg:left-5 lg:top-4 lg:text-lg"><i className={`h-3 w-3 rounded-full lg:h-3.5 lg:w-3.5 ${rolling ? "ms-reclight bg-[#ff3b4e]" : "bg-white/50"}`} />{rolling ? "REC" : label}</span>
    <b ref={code} className="absolute right-3 top-2.5 font-mono text-sm font-bold tabular-nums text-white drop-shadow-[0_1px_3px_#000] lg:right-5 lg:top-4 lg:text-lg">00:00:00</b>
    <span className="absolute left-5 top-14 hidden gap-1 lg:flex">{range(7).map((i) => <i key={i} className="flex h-9 w-1.5 items-end overflow-hidden rounded bg-black/50"><i className={`block h-full w-full origin-bottom ${rolling ? "ms-eq" : "scale-y-[0.15]"} ${i > 4 ? "bg-[#ff5f7a]" : "bg-[#7ee787]"}`} style={{ animationDuration: `${3.6 + i * 0.4}s` }} /></i>)}</span>
  </div>
);
/** 3, 2, 1 and the green one. */
const Lamps = ({ lit }: { lit: number }) => <span aria-hidden="true" data-lamp={lit} className="flex items-center gap-2 rounded-full border border-white/25 bg-black/70 px-3 py-1.5">{[1, 2, 3, 4].map((i) => <i key={i} className={`block rounded-full ${i === 4 ? "h-5 w-5" : "h-3.5 w-3.5"} ${lit >= i ? (lit === 4 ? "bg-[#5dff9b] shadow-[0_0_1rem_0.2rem_rgba(93,255,155,0.8)]" : "bg-[#ffc83d] shadow-[0_0_0.7rem_rgba(255,200,61,0.9)]") : "bg-white/20"}`} />)}</span>;

/** "Cut!": a flash, and the mark lands on the picture. */
const Cut = ({ take, text }: { take: Take; text: string }) => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10"><i className="ms-shot absolute inset-0 bg-white" />
    {take.mark === "perfect" ? <span className="absolute left-1/2 top-[36%] lg:top-[42%]">{range(12).map((i) => <i key={i} className="absolute block h-0 w-0" style={{ rotate: `${i * 30}deg` }}><i className="ms-ray absolute -left-1 block h-10 w-2 rounded-full bg-[#ffe27a] lg:h-14 lg:w-2.5" style={{ top: "calc(min(46cqh, 66cqw) * -0.8)" }} /></i>)}</span> : null}
    <span className="absolute inset-x-0 top-[13%] flex justify-center lg:inset-x-auto lg:right-[7%] lg:top-[24%]"><m.b initial={{ scale: 2.6, opacity: 0, rotate: -16 }} animate={{ scale: 1, opacity: 1, rotate: -6, transition: { ...SPRING.pop, delay: 0.12 } }} className={`whitespace-nowrap font-display text-[min(3.75rem,15vw)] font-normal leading-none [-webkit-text-stroke:0.5rem_#2a0f36] [paint-order:stroke] lg:text-8xl lg:[-webkit-text-stroke:0.7rem_#2a0f36] ${MARK[take.mark].text}`}>{text}</m.b></span>
  </span>
);

/** The clapperboard waits open; with "Action!" it shuts and leaves. */
const Clapper = ({ open, title, name, scene, take }: { open: boolean; title: string; name: string; scene: number; take: number }) => (
  <span aria-hidden="true" data-open={open} className="ms-clapper pointer-events-none absolute left-1/2 top-[31%] z-10 block w-[min(72cqw,22rem)] -translate-x-1/2 lg:left-auto lg:right-[5%] lg:top-[21%] lg:w-[23rem] lg:translate-x-0">
    <m.span initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.ui, ease: EASE.out } }} className="ms-clapper-in block">
      <span className="ms-clapper-arm relative z-10 block h-8 rounded-md border-[3px] border-[#120a1e] bg-[repeating-linear-gradient(115deg,#fff_0_1.700rem,#1b1226_1.700rem_3.400rem)] lg:h-10" /><span className="block h-6 rounded-t-sm border-[3px] border-[#120a1e] bg-[repeating-linear-gradient(65deg,#fff_0_1.700rem,#1b1226_1.700rem_3.400rem)] lg:h-8" />
      <span className="block rounded-b-lg border-[3px] border-t-0 border-[#120a1e] bg-[#241833] px-4 pb-2.5 pt-2 text-white shadow-[0_1.4rem_2.6rem_rgba(0,0,0,0.6)]"><b className="block truncate font-display text-xl font-normal leading-tight lg:text-2xl">{title}</b>
        <span className="mt-1.5 grid grid-cols-[1fr_auto] items-end gap-3 border-t-2 border-white/40 pt-1.5"><span className="truncate text-sm font-bold text-[#ffc2dc] lg:text-base">{name}</span><b className="font-display text-4xl font-normal leading-none text-[#ffe27a]">{scene}<span className="text-xl text-white/70">/{take}</span></b></span></span>
    </m.span>
  </span>
);
