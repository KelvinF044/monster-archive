import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type PointerEvent as Pointer } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getTeaserCopy, teaserCaption } from "../../content/teaser-copy";
import { debutWork, LAUNCH_BUILT } from "../../debut";
import type { GameState } from "../../engine";
import { debutOf } from "../../final";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconCheck, IconFans, IconFlame, IconHeart, IconLock, IconSparkle, sparklePath } from "../../icons";
import { SPRING } from "../../motion-tokens";
import Portrait from "../../portrait";
import { useSfx } from "../../sfx/useSfx";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { countdownOf, countdownResult, countdownStarted, placeDay, placeOpen, PLACES, planCountdown, planTeaser, REVEAL, risesAfter, suggestCountdown, TEASERS, teaserNeeds, type Posted, type Teaser } from "../../teasers";
import { SheetHead } from "../SheetFrame";
import { dateText, groupOf } from "./data";
import type { DebutPlace } from "./DebutRoom";
import { getMvExtraCopy } from "./extra-copy";
import { INK, range } from "./mv-parts";
import { useWide } from "./place";
import Street from "./Street";
import TeaserArt from "./Teaser";
import { Arrow, Gauge, PlayIcon } from "./ui";
import { useSnippet } from "./useSnippet";

type Step = "rises" | "flat" | "empty" | "none";
/** The curiosity place by place: what went out counts as it was, what is planned as it would be. */
function curveOf(s: GameState): { step: Step; at: number }[] {
  const { plan, posted, cold } = countdownOf(s), started = countdownStarted(s);
  let last: Teaser | null = null, at = 0;
  return PLACES.map((_, i) => {
    const out = posted.find((p) => p.place === i), t = out?.teaser ?? plan[i];
    let step: Step = "none";
    if (t) { step = out ? (out.rises ? "rises" : "flat") : risesAfter(last, t) ? "rises" : "flat"; last = t; } else if (cold?.includes(i) || (started && !placeOpen(s, i))) step = "empty";
    at = Math.max(0, at + (step === "rises" ? 3 : step === "flat" ? 1.5 : step === "empty" ? -1 : 0));
    return { step, at: at / 21 };
  });
}
const TONE: Record<Step, string> = { rises: "#5dffb0", flat: "#ffc83d", empty: "#7fc4ff", none: "#8a7fb8" };

/** The two weeks before the debut: seven places, seven teasers, and the big screen of the crossing showing the one that is chosen. */
export default function CountdownWall({ game, setGame, locale, onGo, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  const c = getTeaserCopy(locale), x = getMvExtraCopy(locale), { play } = useSfx(), wide = useWide();
  const { concept, single } = debutWork(game), { plan, posted, closed } = countdownOf(game), look = concept ? CONCEPT_LOOK[concept] : null, days = Math.max(0, (debutOf(game)?.date ?? game.day) - game.day);
  const over = Boolean(closed) || PLACES.every((_, i) => !placeOpen(game, i)), curve = curveOf(game), filled = plan.filter((t, i) => t && placeOpen(game, i)).length + posted.length;
  /** `shown`: on the billboard. `held`: a card waiting for a place. `place`: a place waiting for a card. */
  const [shown, setShown] = useState<Teaser | null>(posted.at(-1)?.teaser ?? null), [held, setHeld] = useState<Teaser | null>(null), [place, setPlace] = useState<number | null>(null), [warn, setWarn] = useState<{ text: string; n: number } | null>(null), [said, setSaid] = useState("");
  const snippet = useSnippet(single && concept ? { style: single.style, seed: single.seed, concept } : null);
  const out = (t: Teaser) => posted.find((p) => p.teaser === t), lastOpen = PLACES.reduce((n, _, i) => (placeOpen(game, i) ? i : n), -1);
  /** Why it can't go out on any day that is left. */
  const lockOf = (t: Teaser) => (!concept ? ("concept" as const) : out(t) ? null : teaserNeeds(game, t, lastOpen >= 0 ? placeDay(game, lastOpen) : game.day)), fits = (t: Teaser, i: number) => placeOpen(game, i) && !teaserNeeds(game, t, placeDay(game, i));
  const show = (t: Teaser | null) => { if (t !== shown) snippet.stop(); setShown(t); };
  const no = (text: string) => { play("stamp"); setWarn((w) => ({ text, n: (w?.n ?? 0) + 1 })); setSaid(text); };

  const put = (i: number, t: Teaser) => {
    const need = lockOf(t) ?? (placeOpen(game, i) ? teaserNeeds(game, t, placeDay(game, i)) : null);
    show(t);
    if (need) { no(`${c.list[t].name}: ${c.needs[need]}`); return; }
    if (!placeOpen(game, i) || out(t)) return;
    play("stamp"); setGame(planTeaser(game, i, t)); setHeld(null); setPlace(null); setWarn(null); setSaid(`${c.place(PLACES[i])}: ${c.list[t].name}`);
  };
  const tapPlace = (i: number) => {
    if (just.current) { just.current = false; return; }
    const gone = posted.find((p) => p.place === i), mine = gone?.teaser ?? plan[i];
    if (held && placeOpen(game, i)) { put(i, held); return; }
    play("click"); setHeld(null); setWarn(null); if (mine) show(mine);
    setPlace(placeOpen(game, i) && place !== i ? i : null);
  };
  const tapCard = (t: Teaser) => {
    if (just.current) { just.current = false; return; }
    if (place !== null && !out(t)) { put(place, t); return; }
    const lock = lockOf(t);
    play("click"); show(t); setPlace(null); setHeld(lock || out(t) || held === t ? null : t);
    setWarn(lock ? { text: c.needs[lock], n: (warn?.n ?? 0) + 1 } : null);
  };
  const clear = () => { if (place === null) return; play("tick"); setGame(planTeaser(game, place, null)); setSaid(`${c.place(PLACES[place])}: ${c.empty}`); };
  const suggest = () => { play("evalGood"); const next = suggestCountdown(game); setGame(planCountdown(game, next)); setHeld(null); setPlace(null); setWarn(null); show(next.find((t, i) => t && placeOpen(game, i)) ?? shown); };

  /* Dragging a card, or a teaser that is already on the calendar. */
  const drag = useRef<{ t: Teaser; x: number; y: number; moved: boolean } | null>(null), ghost = useRef<HTMLSpanElement>(null), just = useRef(false), [moving, setMoving] = useState<Teaser | null>(null), [above, setAbove] = useState<number | null>(null);
  const under = (e: Pointer) => { const n = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-day]")?.dataset.day; return n === undefined ? null : Number(n); };
  const follow = (e: Pointer) => { if (ghost.current) ghost.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%) rotate(-4deg)`; };
  const grab = (t: Teaser | null) => ({
    onPointerDown: (e: Pointer) => { just.current = false; if (e.button || !t || out(t) || lockOf(t)) return; drag.current = { t, x: e.clientX, y: e.clientY, moved: false }; },
    onPointerMove: (e: Pointer<HTMLElement>) => { const d = drag.current; if (!d) return; if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return; d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); setMoving(d.t); setHeld(null); setPlace(null); show(d.t); play("click"); } follow(e); setAbove(under(e)); },
    onPointerUp: (e: Pointer) => { const d = drag.current; drag.current = null; if (!d?.moved) return; just.current = true; setMoving(null); setAbove(null); const to = under(e); if (to !== null) put(to, d.t); },
    onPointerCancel: () => { drag.current = null; setMoving(null); setAbove(null); },
  });

  const hand = moving ?? held, glow = look ? (shown ? look.lamp : look.hot) : "#c9a6ff", post = shown ? out(shown) : undefined, seed = game.debutRoom?.single?.seed ?? 1;
  const mentor = c.mentor[over ? "over" : posted.length ? "running" : filled ? "planned" : "empty"], first = PLACES[0], wait = days - first;
  const screen = (
    <AnimatePresence initial={false}>
      <m.div key={shown ?? "days"} initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.3 } }} className="absolute inset-0">
        {shown ? <TeaserArt game={game} locale={locale} teaser={shown} big heard={shown === "snippet" ? snippet.heard : null} /> : <Waiting text={x.opening(days)} days={days} group={groupOf(game)} look={look} />}
      </m.div>
    </AnimatePresence>
  );
  const lights = <Comments key={shown} list={post && shown ? c.list[shown].comments : []} from={seed} wide={wide} />;

  const calendar = (
    <div role="group" aria-label={c.title} className="relative shrink-0">
      <Curve curve={curve} label={wide ? x.curve : `${x.curve} · ${over ? c.over : posted.length ? x.postedCount(posted.length, PLACES.length) : x.plannedCount(filled, PLACES.length)}`} />
      <div className="grid grid-cols-7 gap-1 lg:gap-2.5">
        {PLACES.map((d, i) => {
          const gone = posted.find((p) => p.place === i), t = gone?.teaser ?? plan[i], open = placeOpen(game, i), today = placeDay(game, i) === game.day, state = gone ? "posted" : t ? "planned" : open ? "free" : "cold", needs = !gone && t && open ? teaserNeeds(game, t, placeDay(game, i)) : null, good = hand ? fits(hand, i) : false, on = place === i || above === i;
          return (
            <m.button key={d} type="button" data-testid={`teaser-place-${i}`} data-day={i} data-teaser={t ?? ""} data-state={state} data-needs={needs ?? undefined} aria-pressed={place === i} aria-label={`${c.place(d)}, ${dateText(placeDay(game, i), locale)}: ${t ? c.list[t].name : state === "cold" ? c.cold : c.empty}${gone ? `. ${c.posted}. ${gone.rises ? c.rises : c.flat}` : ""}${needs ? `. ${c.needs[needs]}` : ""}`} onClick={() => tapPlace(i)} {...grab(gone ? null : t ?? null)}
              initial={{ y: -22, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { ...SPRING.modal, delay: 0.05 * i } }}
              className={`relative flex min-w-0 flex-col overflow-hidden rounded-lg border-[3px] text-left transition-[border-color,box-shadow,scale] [touch-action:none] lg:rounded-xl ${on ? "scale-[1.05] border-[#ffe27a] shadow-[0_0_1.4rem_rgba(255,226,122,0.85)]" : good ? "border-[#5dffb0] shadow-[0_0_1rem_rgba(93,255,176,0.6)]" : shown && t === shown ? "border-white" : "border-[#160c28] hover:border-white/70"} ${hand && !good && !gone ? "opacity-60" : ""} ${state === "cold" ? "bg-[#27406e]" : "bg-[#fffaf0]"}`}>
              <span className={`flex h-6 shrink-0 items-center justify-center gap-1 border-b-[3px] border-[#160c28] px-1 text-white lg:h-8 lg:justify-between lg:px-2.5 ${gone ? "bg-[#1c7a4e]" : state === "cold" ? "bg-[#1c2f56]" : today ? "bg-[#e01b74]" : "bg-[#5a3a9c]"}`}><b className="font-display text-base font-normal leading-none tabular-nums lg:text-xl">{x.days(d)}</b><span className="hidden min-w-0 truncate text-sm font-bold lg:inline">{today ? c.today : dateText(placeDay(game, i), locale)}</span></span>
              <span className="relative block h-[4.1rem] w-full overflow-hidden lg:h-[clamp(4.6rem,14dvh,9rem)]">
                {t ? <m.span key={t} initial={{ scale: 1.5, rotate: 8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1, transition: SPRING.pop }} className={`absolute inset-0 block ${needs ? "brightness-50 grayscale" : ""}`}><TeaserArt game={game} locale={locale} teaser={t} /></m.span>
                  : state === "cold" ? <Frost /> : <span className="absolute inset-[7%] grid place-items-center rounded-md border-[3px] border-dashed border-[#b79bdc] text-[#7a4fb8]"><svg viewBox="0 0 24 24" aria-hidden="true" className={`h-6 w-6 lg:h-9 lg:w-9 ${on || good ? "ms-hop" : ""}`} fill="none" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>}
                {gone ? <span className={`absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-[#160c28] lg:h-8 lg:w-8 ${gone.rises ? "bg-[#5dffb0]" : "bg-[#ffc83d]"}`}>{gone.rises ? <Up /> : <i className="block h-[3px] w-[55%] rounded bg-[#160c28]" />}</span> : null}
                {needs ? <span className="absolute inset-0 grid place-items-center text-[#ffd9a0]"><IconLock size={wide ? 34 : 22} /></span> : null}
              </span>
              <span className={`hidden h-7 shrink-0 items-center justify-center truncate border-t-[3px] border-[#160c28] px-1 text-sm font-extrabold leading-none lg:flex ${state === "cold" ? "text-[#cfe4ff]" : "text-[#2a1636]"}`}>{t ? c.list[t].name : state === "cold" ? x.silent : c.empty}</span>
            </m.button>
          );
        })}
      </div>
    </div>
  );
  const deck = (
    <div role="group" aria-label={c.plan} className="grid shrink-0 grid-cols-4 gap-1.5 lg:gap-2.5">
      {TEASERS.map((t, i) => {
        const lock = lockOf(t), gone = out(t), on = held === t, used = !gone && plan.includes(t);
        return (
          <m.button key={t} type="button" data-testid={`teaser-${t}`} data-locked={lock ?? undefined} data-out={gone ? "1" : undefined} aria-pressed={on} aria-label={`${c.list[t].name}. ${c.reveal}: ${c.revealOf[REVEAL[t]]}. ${gone ? c.posted : lock ? c.needs[lock] : used ? x.planned : ""}`} onClick={() => tapCard(t)} {...grab(t)}
            initial={{ y: 30, opacity: 0, rotate: 0 }} animate={{ y: on ? -6 : 0, opacity: 1, rotate: wide ? [-1.6, 0.8, -0.6, 1.8, 1.2, -1, 0.8][i] : 0, transition: { ...SPRING.modal, delay: on ? 0 : 0.03 * i } }}
            className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border-[3px] bg-[#fffaf0] text-left text-[#2a1636] [touch-action:none] lg:rounded-2xl ${on ? "border-[#ffe27a] shadow-[0_0_1.5rem_rgba(255,226,122,0.9)]" : shown === t ? "border-white shadow-[0_0_1rem_rgba(255,255,255,0.5)]" : "border-[#160c28] shadow-[0_0.5rem_1rem_rgba(6,0,20,0.5)] hover:border-white/80"} ${lock || gone ? "" : "cursor-grab active:cursor-grabbing"}`}>
            <span className={`relative block h-[4.3rem] w-full overflow-hidden border-b-[3px] border-[#160c28] lg:h-[clamp(5rem,14.5dvh,10rem)] ${lock ? "brightness-[0.45] saturate-[0.35]" : gone ? "brightness-75" : ""}`}><TeaserArt game={game} locale={locale} teaser={t} /></span>
            {lock ? <span className="absolute inset-x-0 top-[0.9rem] grid place-items-center text-white lg:top-[1.8rem]"><IconLock size={wide ? 36 : 28} /></span> : null}
            {gone || used ? <span className={`absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-[#160c28] text-white lg:h-8 lg:w-8 ${gone ? "bg-emerald-600" : "bg-[#8a4fe0]"}`}>{gone ? <IconCheck size={14} strokeWidth={4} /> : <b className="text-[0.62rem] font-extrabold leading-none tabular-nums lg:text-xs">{PLACES[plan.indexOf(t)]}</b>}</span> : null}
            <span className="flex min-h-[2.3rem] flex-1 flex-col justify-center px-1 py-0.5 lg:px-2 lg:py-1"><b className="block truncate text-center text-[0.76rem] font-extrabold leading-tight tracking-tight [@media(max-width:350px)]:text-[0.68rem] [@media(max-width:350px)]:tracking-tighter lg:text-[0.95rem]">{c.list[t].name}</b><Dots n={REVEAL[t]} /></span>
          </m.button>
        );
      })}
      {over ? null : <button type="button" data-testid="teaser-suggest" onClick={suggest} disabled={!concept} className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-[3px] border-[#160c28] bg-[#ffe27a] px-1 text-center text-sm font-extrabold leading-tight text-[#3a2400] [@media(max-width:350px)]:text-[0.7rem] shadow-[0_0.5rem_1rem_rgba(6,0,20,0.5)] hover:bg-[#fff0b0] disabled:bg-[#8a7f5c] lg:rounded-2xl lg:text-base"><IconSparkle size={wide ? 34 : 26} />{c.suggest}</button>}
    </div>
  );
  const say = (
    <div className="flex items-end gap-2 lg:gap-3"><Portrait look="mentor" className="h-12 w-12 shrink-0 rounded-full border-[3px] border-white bg-violet-300 lg:h-16 lg:w-16" title="Han Seol" /><p className="ms-bubble mb-1 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-sm font-medium leading-snug text-[#2a1636] lg:px-4 lg:py-2 lg:text-lg"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">Han Seol</b>{mentor[game.day % mentor.length]}</p></div>
  );
  const feed = posted.length ? <Feed locale={locale} posted={posted} shown={shown} text={(p) => teaserCaption(locale, p.teaser, concept, seed)} copy={c} onShow={(t) => { play("click"); show(t); setHeld(null); setPlace(null); }} listen={shown === "snippet" && snippet.ready ? { on: snippet.heard !== null, toggle: snippet.toggle, label: snippet.heard !== null ? x.stop : x.listen } : null} /> : null;
  const info = (
    <div data-testid="teaser-info" data-teaser={shown ?? ""} className="flex flex-col gap-2 max-lg:shrink-0 lg:min-h-0 lg:gap-2.5">
      {warn ? <p key={warn.n} role="alert" data-testid="teaser-warn" className="ms-bubble flex items-center gap-2 rounded-xl border-[3px] border-[#160c28] bg-[#ffd9a0] px-3 py-1.5 text-sm font-extrabold leading-snug text-[#4a2400] lg:text-base"><IconLock size={18} className="shrink-0" />{warn.text}</p> : null}
      {shown && !post ? (
        <section className="rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-3 py-2 text-[#2a1636] shadow-[0_0.8rem_1.6rem_rgba(6,0,20,0.5)] lg:rounded-3xl lg:px-5 lg:py-3.5">
          <span className="flex items-center justify-between gap-2"><b className="font-display text-xl font-normal leading-tight lg:text-3xl">{c.list[shown].name}</b><span className="flex items-center gap-1.5 text-right text-xs font-bold leading-tight text-[#6a3f66] lg:text-sm"><span>{c.revealOf[REVEAL[shown]]}</span><Dots n={REVEAL[shown]} big /></span></span>
          <p className="mt-0.5 text-sm font-medium leading-snug lg:mt-1.5 lg:text-lg">{c.list[shown].line}</p>
          <p className="mt-2 hidden border-l-4 border-[#e01b74] pl-3 text-base font-semibold italic leading-snug text-[#6a2a5a] lg:block">{teaserCaption(locale, shown, concept, seed)}</p>
          {shown === "snippet" && snippet.ready ? <button type="button" data-testid="teaser-listen" aria-pressed={snippet.heard !== null} onClick={() => { play("click"); snippet.toggle(); }} className="mt-2 flex min-h-11 items-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-4 text-base font-extrabold text-white hover:bg-[#f0338a]"><PlayIcon on={snippet.heard !== null} className="h-5 w-5" />{snippet.heard !== null ? x.stop : x.listen}</button> : null}
        </section>
      ) : null}
      {place !== null ? <div className="flex items-center gap-2"><p className="min-w-0 flex-1 text-sm font-extrabold leading-snug text-[#ffe27a] [text-shadow:0_1px_4px_#000] lg:text-lg">{x.pickPlace(c.place(PLACES[place]))}</p>{plan[place] ? <button type="button" data-testid="teaser-clear" onClick={clear} className="min-h-11 shrink-0 rounded-full border-2 border-white/70 bg-black/60 px-4 text-sm font-bold text-white hover:bg-black/85 lg:text-base">{c.clear}</button> : null}</div> : null}
      {wide || over ? feed : null}
      {!shown && !posted.length && place === null ? <><p className="rounded-2xl border-[3px] border-[#160c28] bg-[#160c28]/88 px-3 py-2 text-sm font-semibold leading-snug text-white lg:px-4 lg:py-3 lg:text-lg">{!concept ? c.needs.concept : wait > 0 ? <><b className="block font-extrabold text-[#ffe27a]">{c.notYet(wait)}</b>{c.hint}</> : c.hint}</p>{say}</> : null}
    </div>
  );
  const count = <b className="flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/25 bg-black/60 px-3 py-1 text-sm font-extrabold tabular-nums text-[#ffe27a] lg:px-4 lg:text-lg">{over ? c.over : posted.length ? x.postedCount(posted.length, PLACES.length) : x.plannedCount(filled, PLACES.length)}</b>;
  /** The night itself still has to come (package 3). */
  const night = <span data-testid="teaser-night" className="flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-3 py-0.5 text-xs font-extrabold leading-5 text-[#3a2400] lg:px-4 lg:py-1 lg:text-base"><svg viewBox="-12 -12 24 24" aria-hidden="true" className="h-4 w-4 lg:h-5 lg:w-5"><path d={sparklePath(0, 0, 11, 0.42)} fill="#e01b74" stroke="#160c28" strokeWidth="2" /></svg>{x.night}: {dateText(debutOf(game)?.date ?? game.day, locale)}{LAUNCH_BUILT ? "" : ` · ${getDebutCopy(locale).room.soon}`}</span>;
  const head = (
    <SheetHead title={c.title} onClose={onClose} className="!items-center">
      {wide ? <>{night}{count}</> : null}
      <button type="button" data-testid="teaser-back" onClick={() => onGo("wall")} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3.5 text-sm font-bold text-white hover:bg-black/85 lg:h-12 lg:px-5 lg:text-base"><Arrow back className="h-4 w-4" /><span className="max-lg:sr-only">{c.back}</span></button>
    </SheetHead>
  );
  const result = over ? <Gauge value={countdownResult(game)} label={x.curve} testId="teaser-result" className="rounded-2xl border-[3px] border-[#160c28] bg-[#241345]/92 px-4 py-2.5" /> : null;
  return (
    <>
      <p className="sr-only" aria-live="polite">{said}</p>
      <div data-testid="teaser-wall" data-over={over || undefined} className="contents">
        {wide ? (
          <>
            <Street at={[0.5, 0.375]} width={0.42} height={0.62} glow={glow} screen={screen} className="absolute inset-0"><i className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,4,32,0.72),transparent_31%,transparent_69%,rgba(12,4,32,0.72)),linear-gradient(rgba(12,4,32,0.7),transparent_16%,transparent_60%,rgba(12,4,32,0.72)_82%)]" /></Street>
            <div className="relative z-20">{head}</div>
            <div className="absolute left-[1.600%] top-[13%] z-10 w-[28.500%]">{over ? <div className="flex flex-col gap-4">{result}{say}</div> : deck}</div>
            <div className="absolute bottom-[calc(clamp(4.6rem,14dvh,9rem)+8.200rem)] right-[1.600%] top-[13%] z-10 flex w-[27.500%] flex-col overflow-y-auto overflow-x-hidden pr-0.5">{info}</div>
            <div className="pointer-events-none absolute left-[33%] top-[14%] z-10 h-[46%] w-[34%]">{lights}</div>
            <div className="absolute inset-x-[1.600%] bottom-[1.8%] z-10">{calendar}</div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col">
            <div className="relative h-[clamp(12.500rem,36dvh,21rem)] shrink-0"><Street at={[0.5, 0.58]} width={0.96} height={0.74} glow={glow} screen={screen} crowd className="absolute inset-0"><i className="absolute inset-0 bg-[linear-gradient(rgba(12,4,32,0.72),transparent_26%,transparent_84%,#1d1038)]" /></Street><div className="relative z-20">{head}</div><div className="pointer-events-none absolute inset-x-3 bottom-1 top-16 z-10">{lights}</div></div>
            <div className="relative flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden bg-[linear-gradient(#1d1038,#2c1a56_40%,#1b0f38)] px-2.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-1">{calendar}{night}{info}{over ? <>{result}{say}</> : <>{deck}{feed}</>}</div>
          </div>
        )}
      </div>
      {moving ? <span ref={ghost} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] block h-24 w-24 overflow-hidden rounded-xl border-4 border-white shadow-[0_1rem_2rem_rgba(0,0,0,0.6)] lg:h-36 lg:w-36" style={{ transform: "translate(-999px,-999px)" }}><TeaserArt game={game} locale={locale} teaser={moving} /></span> : null}
    </>
  );
}

const Up = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[70%] w-[70%]" fill="none" stroke="#160c28" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V5M5 12l7-7 7 7" /></svg>;
/** How much it shows, 1 to 4: an eye that opens would lie, four lamps don't. */
const Dots = ({ n, big = false }: { n: number; big?: boolean }) => <span aria-hidden="true" className={`flex justify-center ${big ? "gap-1" : "mt-0.5 gap-0.5 lg:gap-1"}`}>{range(4).map((i) => <i key={i} className={`block rounded-full border-2 border-[#160c28] ${big ? "h-3.5 w-3.5 lg:h-4 lg:w-4" : "h-2.5 w-2.5 lg:h-3 lg:w-3"} ${i < n ? "bg-[#ff5fa2]" : "bg-[#e4d5ee]"}`} />)}</span>;
const Frost = () => <svg viewBox="0 0 80 80" aria-hidden="true" className="absolute inset-0 m-auto h-[70%] w-[70%]" fill="none" stroke="#bfe0ff" strokeWidth="4" strokeLinecap="round">{range(3).map((i) => <g key={i} transform={`rotate(${i * 60} 40 40)`}><path d="M40 8V72M30 16l10 9 10-9M30 64l10-9 10 9" /></g>)}</svg>;

/** The string of lights over the calendar: it climbs with the curiosity. */
function Curve({ curve, label }: { curve: { step: Step; at: number }[]; label: string }) {
  const y = (k: number) => 34 - k * 28, pts = curve.map((p, i) => [((i + 0.5) / 7) * 700, y(p.at)] as const);
  return (
    <div className="relative h-9 lg:h-12">
      <svg viewBox="0 0 700 40" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round"><path d={`M0 34L${pts.map((p) => p.join(" ")).join("L")}V44H0Z`} fill="rgba(93,255,176,0.14)" /><path d={`M0 34L${pts.map((p) => p.join(" ")).join("L")}`} stroke={INK} strokeWidth="8" vectorEffect="non-scaling-stroke" />{pts.map((p, i) => <path key={i} d={`M${i ? pts[i - 1].join(" ") : "0 34"}L${p.join(" ")}`} stroke={TONE[curve[i].step]} strokeWidth="4" strokeDasharray={curve[i].step === "none" ? "2 8" : undefined} vectorEffect="non-scaling-stroke" />)}</svg>
      {pts.map((p, i) => <i key={i} aria-hidden="true" className={`absolute block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#160c28] transition-[top] duration-500 lg:h-5 lg:w-5 ${curve[i].step === "rises" ? "ms-twinkle" : ""}`} style={{ left: `${p[0] / 7}%`, top: `${(p[1] / 40) * 100}%`, background: TONE[curve[i].step], boxShadow: curve[i].step === "rises" ? `0 0 0.9rem ${TONE.rises}` : undefined, animationDelay: `${-i * 0.6}s` }} />)}
      <span className="absolute left-0 top-0 rounded-full bg-[#160c28]/80 px-2 text-xs font-extrabold leading-5 text-[#c9ffe4] lg:text-sm lg:leading-6">{label}</span>
    </div>
  );
}

/** Nothing chosen yet: the screen counts the days. */
const Waiting = ({ text, days, group, look }: { text: string; days: number; group: string; look: (typeof CONCEPT_LOOK)[keyof typeof CONCEPT_LOOK] | null }) => (
  <span className="absolute inset-0 grid place-items-center overflow-hidden text-center [container-type:size]" style={{ background: look ? `radial-gradient(80% 90% at 50% 40%, ${look.wall}, ${look.a} 60%, ${look.ink})` : "radial-gradient(80% 90% at 50% 40%, #7a4fc0, #2a1b5c 60%, #120a26)" }}>
    <i className="ms-spinslow absolute left-1/2 top-1/2 block aspect-square h-[190cqmax] -translate-x-1/2 -translate-y-1/2 bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.09)_0_7cqmin,transparent_7cqmin_16cqmin)]" />
    <span className="relative"><b className="block truncate px-[4cqw] text-[8cqh] font-extrabold uppercase leading-tight tracking-[0.2em] text-white/90">{group}</b><b className="ms-badge block font-display text-[56cqh] font-normal leading-[0.98] tabular-nums text-white [-webkit-text-stroke:1.6cqh_#160c28] [paint-order:stroke_fill]">{days}</b><b className="block font-display text-[11cqh] font-normal leading-tight" style={{ color: look?.lamp ?? "#ffe27a" }}>{text}</b></span>
  </span>
);

/** What people answer, going up in front of the screen. */
function Comments({ list, from, wide }: { list: string[]; from: number; wide: boolean }) {
  const [n, setN] = useState(0), [calm] = useState(prefersReducedMotion), turns = list.length > 0;
  useEffect(() => { if (!turns || calm) return; const id = window.setInterval(() => { if (!document.hidden) setN((k) => k + 1); }, wide ? 2600 : 5200); return () => window.clearInterval(id); }, [turns, calm, wide]);
  if (!turns) return null;
  const at = (wide ? [0, 1] : [0]).map((k) => n - k).filter((k) => k >= 0);
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {at.map((k) => <span key={k} className={`ms-comment absolute flex items-start gap-2 rounded-2xl border-2 border-[#160c28] bg-white/95 px-3 py-1.5 text-sm font-medium leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.5)] max-lg:max-w-[72%] max-lg:text-xs lg:max-w-[62%] lg:text-base ${k % 2 ? "right-0 rounded-br-sm" : "left-0 rounded-bl-sm"}`} style={{ bottom: k % 2 ? (wide ? "34%" : "36%") : "4%" }}><IconHeart size={18} className="mt-0.5 shrink-0 text-[#e01b74]" /><span>{list[(k + from) % list.length]}</span></span>)}
      {calm ? null : range(5).map((i) => <i key={i} className="ms-ember absolute bottom-0 block text-[#ff5fa2]" style={{ left: `${12 + i * 19}%`, animationDelay: `${-i * 1.3}s`, animationDuration: "6s" }}><IconHeart size={i % 2 ? 26 : 18} /></i>)}
    </div>
  );
}

/** The posts that are out, the one on the screen first: what it said, what it brought, and what the fans wrote. */
function Feed({ posted, shown, text, copy, onShow, listen, locale }: { locale: string; posted: Posted[]; shown: Teaser | null; text: (p: Posted) => string; copy: ReturnType<typeof getTeaserCopy>; onShow: (t: Teaser) => void; listen: { on: boolean; toggle: () => void; label: string } | null }) {
  const list = [...posted].reverse().sort((a, b) => Number(b.teaser === shown) - Number(a.teaser === shown));
  return (
    <ul className="flex shrink-0 flex-col gap-2">
      {list.map((p) => { const open = p.teaser === shown, t = copy.list[p.teaser]; return (
        <li key={p.teaser} data-testid={`teaser-post-${p.teaser}`} data-rises={p.rises} className={`overflow-hidden rounded-2xl border-[3px] border-[#160c28] text-[#2a1636] shadow-[0_0.6rem_1.2rem_rgba(6,0,20,0.45)] ${open ? "bg-[#fffaf0]" : "bg-[#e9dcf6]"}`}>
          <button type="button" aria-expanded={open} onClick={() => onShow(p.teaser)} className="flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left"><b className="min-w-0 flex-1 truncate font-display text-lg font-normal leading-tight lg:text-2xl">{t.name}</b>
            <span className="flex shrink-0 items-center gap-1.5 text-xs font-extrabold lg:text-sm"><span className="flex items-center gap-1 rounded-full bg-[#ffe1ee] px-2 py-0.5 text-[#8a1250]"><IconFlame size={15} /><span className="tabular-nums">{p.hype > 0 ? "+" : ""}{p.hype.toLocaleString(locale)}</span><span className="sr-only">{copy.hype(p.hype)}</span></span><span className="flex items-center gap-1 rounded-full bg-[#dff1ff] px-2 py-0.5 text-[#0a4460]"><IconFans size={15} /><span className="tabular-nums">+{p.fans}</span><span className="sr-only">{copy.fans(p.fans)}</span></span></span></button>
          {open ? <div className="border-t-2 border-dashed border-[#b79bdc] px-3 pb-2.5 pt-2"><p className="text-sm font-semibold leading-snug lg:text-lg">{text(p)}</p>
            <span className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-extrabold lg:text-sm ${p.rises ? "bg-[#c9f7dc] text-[#0c4a2a]" : "bg-[#ffedc2] text-[#5a3a00]"}`}>{p.rises ? <span className="grid h-3.5 w-3.5 place-items-center"><Up /></span> : null}{p.rises ? copy.rises : copy.flat}</span>
            {listen ? <button type="button" data-testid="teaser-listen" aria-pressed={listen.on} onClick={listen.toggle} className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-4 text-base font-extrabold text-white"><PlayIcon on={listen.on} className="h-5 w-5" />{listen.label}</button> : null}
            <ul className="mt-2 flex flex-col gap-1.5">{t.comments.slice(0, 3).map((line, i) => <li key={i} className="flex items-start gap-1.5 text-xs font-medium leading-snug text-[#4a2f5a] lg:text-sm"><IconHeart size={14} className="mt-0.5 shrink-0 text-[#e01b74]" />{line}</li>)}</ul></div> : null}
        </li>
      ); })}
    </ul>
  );
}
