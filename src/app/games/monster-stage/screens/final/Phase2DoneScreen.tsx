import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT } from "../../agency/fans";
import { getFeedbackCopy } from "../../content/feedback-copy";
import { getMeetingCopy } from "../../content/meeting-copy";
import { getPromoCopy } from "../../content/promo-copy";
import { formatDate, formatWon } from "../../copy";
import { debutWork, theSeven } from "../../debut";
import { dateOf, type GameState } from "../../engine";
import { faceOf } from "../../face";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconDownload, IconFans, IconLock, IconMic, IconMoney, IconTrophy } from "../../icons";
import { MEMORY_IDS, type Memory, type MemoryId } from "../../memories";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { SPRING } from "../../motion-tokens";
import { closePhase2 } from "../../phase2";
import { stagesDone, trophies } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { shareOrDownload } from "../../share-card";
import { groupOf } from "../../sheets/debut/data";
import { useWide } from "../../sheets/debut/place";
import { NightFrame, PaperRain, range, roll } from "../debut/night-parts";
import { getMeetingExtra } from "../meeting/extra-copy";
import { CeilingBeams, Trophy } from "../promo/promo-parts";
import { CARD_H, CARD_W, renderOfficial } from "./official-card";

/** The photos of the Fase that tell it best come first; the strip shows them in the order they happened. The official one is on the wall. */
const FROM = MEMORY_IDS.indexOf("concept"), BEST: MemoryId[] = ["trophy", "fanMeeting", "firstStage", "signing", "mvSet", "corridor", "firstShow", "secretFriend", "countdown", "firstSun", "snowShoot", "seollal", "midnight"], STRIP = 14;
function filmOf(all: Memory[]) {
  const rank = (id: MemoryId) => { const i = BEST.indexOf(id); return i < 0 ? BEST.length : i; };
  return all.filter((x) => MEMORY_IDS.indexOf(x.id) >= FROM && x.id !== "officialPhoto").sort((a, b) => rank(a.id) - rank(b.id)).slice(0, STRIP).sort((a, b) => a.day - b.day);
}
/** The lamp and its light, in the pixels of the painting. */
const Lamp = ({ x, d }: { x: number; d: number }) => <i className="absolute" style={{ left: `${x / 13.44}%`, top: "15%", width: "30%", height: "70%", translate: "-50% 0" }}><i className="ms-softlight absolute inset-0 bg-[radial-gradient(50%_70%_at_50%_0,rgba(255,226,150,0.75),transparent)]" style={{ animationDelay: `${-d}s` }} /></i>;

/**
 * End of Fase 2: the official photo hangs on the wall of the debut room, under the two lamps, with the numbers of the Fase on
 * one side and what stayed (trophies, photos and a door that is still closed) on the other. The photo is the picture that is saved.
 */
export default function Phase2DoneScreen({ game, setGame, locale, openFeedback }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; openFeedback?: () => void }) {
  const c = getMeetingCopy(locale).end, x = getMeetingExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), done = useRef(false);
  const [card, setCard] = useState<{ blob: Blob; url: string } | "failed" | null>(null), [share, setShare] = useState<"idle" | "busy" | "done" | "failed">("idle"), [tries, setTries] = useState(0);
  const group = groupOf(game), seven = theSeven(game), tones = fanTones(game) ?? ANY_LIGHT, concept = debutWork(game).concept ?? "elegant", won = trophies(game), film = filmOf(game.memories ?? []), shows = getPromoCopy(locale).shows;

  // Painted once for each language: the save does not change on this screen.
  const paint = useRef(() => renderOfficial({ concept, group: "", caption: "", date: "", footer: "", cast: [] }));
  useEffect(() => { paint.current = () => renderOfficial({ concept, group, caption: c.caption, date: formatDate(dateOf(game.day), locale), footer: [game.agencyName, "Monster Stage"].filter(Boolean).join(" · "), cast: seven.map((t) => ({ name: t.name, face: faceOf(t.look) })) }); });
  useEffect(() => {
    let gone = false, url = "";
    paint.current().then((blob) => { if (gone) return; url = URL.createObjectURL(blob); setCard({ blob, url }); }).catch(() => { if (!gone) setCard("failed"); });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [locale, tries]);
  const ready = card && card !== "failed" ? card : null;
  const send = async () => {
    if (share === "busy") return;
    play("click"); setShare("busy");
    try {
      const how = await shareOrDownload(ready?.blob ?? await paint.current(), locale, { name: "monster-stage-official.png", text: `${group} · ${c.caption}` });
      if (!ready) setTries((n) => n + 1);
      setShare(how === "cancelled" ? "idle" : "done");
    } catch { setShare("failed"); }
  };
  const keep = () => { if (done.current) return; done.current = true; play("click"); setGame(closePhase2(game)); };
  const enter = (i: number) => ({ initial: calm ? false as const : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0, transition: { ...SPRING.modal, delay: calm ? 0 : 0.7 + i * 0.1 } } });

  const title = (
    <header className="text-center lg:text-left">
      <h1 className="font-display text-[2.3rem] font-normal leading-none tracking-wide [text-shadow:0_3px_0_#160c28,0_4px_14px_#000] lg:text-[3.7rem] short:text-[2.9rem]">{c.title}</h1>
      <p className="mx-auto mt-2 max-w-[25rem] text-[0.98rem] font-semibold leading-snug [text-shadow:0_1px_4px_#000] lg:mx-0 lg:mt-3 lg:max-w-none lg:text-[1.3rem] short:text-[1.1rem]">{c.text}</p>
    </header>
  );
  const stats: [string, ReactNode, ReactNode][] = [
    [c.stats.fans, <IconFans key="f" size="100%" />, <CountUp key="n" locale={locale} value={game.fans} instant={calm} delay={1.1} duration={1.3} />],
    [c.stats.stages, <IconMic key="s" size="100%" />, <CountUp key="n" value={stagesDone(game)} instant={calm} delay={1.2} duration={0.8} />],
    [c.stats.trophies, <IconTrophy key="t" size="100%" />, <CountUp key="n" value={won.length} instant={calm} delay={1.3} duration={0.6} />],
    [c.stats.money, <IconMoney key="m" size="100%" />, formatWon(game.money, locale)],
  ];
  const numbers = (
    <ul className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
      {stats.map(([label, icon, value], i) => (
        <m.li key={label} {...enter(i)} className="relative min-w-0 rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(#fff3c9,#ffd98a)] text-[#2a1636] shadow-[0_4px_0_#160c28] [container-type:inline-size]">
          <i aria-hidden="true" className="absolute right-1.5 top-1.5 block h-2 w-2 rounded-full border-2 border-[#160c28] bg-[#c98d3a]" />
          {/* Sized by the card (cqw), not by the screen: the longest number and the longest word always fit in it. */}
          <span className="flex items-center gap-[4cqw] px-[5cqw] py-2 lg:py-3 short:py-2">
            <span aria-hidden="true" className="grid h-[clamp(1.7rem,17cqw,3.4rem)] w-[clamp(1.7rem,17cqw,3.4rem)] shrink-0 place-items-center text-[#a3125a]">{icon}</span>
            <span className="min-w-0"><b className="block whitespace-nowrap font-display text-[clamp(1.1rem,13.500cqw,2.4rem)] font-normal leading-tight tabular-nums">{value}</b><span className="block text-[clamp(0.75rem,7.500cqw,1.2rem)] font-bold leading-tight text-[#5a3a4e]">{label}</span></span>
          </span>
        </m.li>
      ))}
    </ul>
  );
  const picture = (
    <m.figure initial={calm ? false : { y: "-70vh", scale: 1.06 }} animate={{ y: 0, scale: 1, transition: { ...SPRING.modal, delay: 0.2 } }} className="relative mx-auto w-[min(78vw,22rem)] pt-10 lg:w-auto lg:pt-12 short:pt-9">
      <svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" className="absolute inset-x-[24%] top-0 h-11 w-[52%] overflow-visible lg:h-14 short:h-10"><path d="M4 60L100 8L196 60" fill="none" stroke="#160c28" strokeWidth="5" vectorEffect="non-scaling-stroke" /><path d="M4 60L100 8L196 60" fill="none" stroke="#e9c28f" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
      <i aria-hidden="true" className="absolute left-1/2 top-0 block h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a]" />
      <span className="ms-hang relative block" style={{ animationDelay: "0.75s" }}>
        <span className="relative block rounded-[0.6rem] border-[3px] border-[#160c28] bg-[linear-gradient(135deg,#ffe9a8,#d99a3a_30%,#fff0bd_50%,#c07f28_74%,#ffdf8f)] p-2.5 shadow-[0_0.5rem_0_rgba(22,12,40,0.55),0_1.6rem_3rem_rgba(0,0,0,0.6)] lg:p-3.5">
          <span className="relative block overflow-hidden border-[3px] border-[#160c28] bg-[#fffaf0] lg:h-[min(66dvh,54vw)] short:h-[min(62dvh,54vw)]" style={{ aspectRatio: `${CARD_W} / ${CARD_H}` }}>
            {ready ? (
              // eslint-disable-next-line @next/next/no-img-element -- painted here, a local blob
              <img data-testid="done-photo" src={ready.url} width={CARD_W} height={CARD_H} draggable={false} className="ms-fade h-full w-full" alt={`${c.poster}: ${group}. ${seven.map((t) => t.name).join(", ")}.`} />
            ) : <span className="grid h-full w-full place-items-center p-6 text-center text-lg font-bold text-[#5a4166]">{card === "failed" ? <button type="button" onClick={() => { setCard(null); setTries((v) => v + 1); }} className="min-h-12 rounded-full bg-[#e01b74] px-6 text-base font-extrabold text-white">{x.failed}</button> : x.saving}</span>}
            {ready && !calm ? <m.i aria-hidden="true" initial={{ x: "-130%" }} animate={{ x: "130%", transition: { duration: 1.5, delay: 1.4, ease: "easeInOut" } }} className="ms-sheen absolute inset-0" /> : null}
          </span>
        </span>
        <figcaption className="relative mx-auto mt-2.5 w-fit rounded-lg border-[3px] border-[#160c28] bg-[#ffd98a] px-4 py-1 text-sm font-extrabold leading-tight text-[#2a1636] shadow-[0_3px_0_#160c28] lg:px-6 lg:text-[1.1rem]">{c.poster}</figcaption>
      </span>
    </m.figure>
  );
  const shelf = won.length ? (
    <m.section {...enter(3)} aria-label={`${won.length} ${c.stats.trophies}`}>
      <ul className="flex h-[5.4rem] items-end justify-center gap-2 px-3 lg:h-[7.4rem] lg:gap-4 short:h-[5.6rem]">
        {won.slice(-6).map((w, i) => <li key={`${w.day}-${i}`} title={shows[w.show].name} className="relative flex h-full items-end"><i aria-hidden="true" className="ms-softlight absolute inset-[-14%] block bg-[radial-gradient(closest-side,rgba(255,232,160,0.75),transparent)]" style={{ animationDelay: `${-i * 0.9}s` }} /><Trophy show={w.show} className="relative h-full" /><span className="sr-only">{shows[w.show].name}</span></li>)}
      </ul>
      <i aria-hidden="true" className="-mt-0.5 block h-4 rounded-md border-[3px] border-[#160c28] bg-[linear-gradient(#d99a5a,#a9683a)] shadow-[0_5px_0_rgba(22,12,40,0.6)] lg:h-5" />
    </m.section>
  ) : null;
  const strip = film.length ? <m.section {...enter(4)}><FilmStrip title={c.film} film={film} locale={locale} /></m.section> : null;
  const door = (
    <m.section {...enter(5)} className="flex items-center gap-3.5 rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 p-3 shadow-[0_4px_0_#160c28] lg:gap-5 lg:p-4 short:p-2.5">
      <Door label={x.fase} />
      <p className="min-w-0 flex-1 text-[0.95rem] font-semibold leading-snug text-[#ffe4f0] lg:text-[1.15rem] short:text-[1rem]">{c.next}</p>
    </m.section>
  );
  const tell = openFeedback ? getFeedbackCopy(locale).open : "";
  return (
    <NightFrame testId="phase2-done" label={c.title} data-concept={concept} data-trophies={won.length} className="bg-[#2a1448]">
      <div aria-hidden="true" className="ms-paint" data-place="wall" style={{ "--fx": 0.5, "--fy": 0.42, "--zoom": wide ? 1.06 : 1.12 } as React.CSSProperties}><Lamp x={558} d={0} /><Lamp x={790} d={2.4} />{range(16).map((i) => <i key={i} className="ms-mote absolute rounded-full bg-[#ffe6b0]" style={{ left: `${30 + roll(i, 1) * 42}%`, top: `${18 + roll(i, 2) * 60}%`, width: `${0.2 + roll(i, 3) * 0.3}%`, aspectRatio: "1", animationDelay: `${-roll(i, 4) * 9}s` }} />)}</div>
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,6,46,0.78),rgba(20,6,46,0.12)_36%_64%,rgba(20,6,46,0.78))] max-lg:bg-[linear-gradient(rgba(20,6,46,0.5),rgba(20,6,46,0.2)_30%,rgba(20,6,46,0.82))]" />
      <CeilingBeams colors={tones} n={4} className="opacity-45" />
      <PaperRain colors={[...tones, "#ffe27a", "#ffffff"]} delay={0.9} n={70} rain={7} />
      <div className="relative z-10 flex h-full flex-col">
        {wide ? (
          <div className="mx-auto grid min-h-0 w-full max-w-[132rem] flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1.08fr)] items-center gap-12 px-12 short:gap-9 short:px-9"><div className="space-y-7 short:space-y-5">{title}{numbers}</div>{picture}<div className="min-w-0 space-y-6 short:space-y-3.5">{shelf}{strip}{door}</div></div>
        ) : (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-6 pt-5">{title}{picture}{numbers}{shelf}{strip}{door}{openFeedback ? <p className="text-center"><button type="button" data-testid="phase2-done-feedback-phone" onClick={openFeedback} className="min-h-11 px-3 text-sm font-bold text-[#ffe27a] underline underline-offset-4">{tell}</button></p> : null}</div>
        )}
        <footer className="shrink-0 border-t-[3px] border-[#160c28] bg-[#1b0f33]/95 px-4 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-2.5 lg:flex lg:justify-center lg:py-3 short:py-2">
          <div className="flex gap-2.5 lg:gap-4">
            <button type="button" data-testid="phase2-done-share" aria-busy={share === "busy"} onClick={() => void send()} className="flex min-h-[3.2rem] flex-1 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-3 text-[0.95rem] font-extrabold leading-tight text-[#26123d] shadow-[0_3px_0_#160c28] hover:bg-[#fff0b0] lg:min-h-14 lg:whitespace-nowrap lg:px-8 lg:text-xl"><IconDownload size="1.3em" duo={false} className="shrink-0" />{share === "busy" ? x.saving : share === "done" ? x.saved : share === "failed" ? x.failed : c.share}</button>
            <button type="button" data-testid="phase2-done-keep" onClick={keep} className="min-h-[3.2rem] flex-[1.25] rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-3 text-[0.95rem] font-extrabold leading-tight text-white shadow-[0_3px_0_#160c28] hover:bg-[#f02a86] lg:min-h-14 lg:px-12 lg:text-xl">{c.keep}</button>
            {openFeedback ? <button type="button" data-testid="phase2-done-feedback" onClick={openFeedback} className="hidden min-h-14 rounded-full border-2 border-white/60 px-6 text-lg font-bold hover:bg-white/10 lg:block">{tell}</button> : null}
          </div>
        </footer>
      </div>
      <span role="status" className="sr-only">{share === "done" ? x.saved : share === "failed" ? x.failed : ""}</span>
    </NightFrame>
  );
}

/**
 * The photos of the Fase on a strip of film. A finger scrolls it; with a mouse it is dragged, turned with the wheel or moved
 * with the two arrows, and the dark ends say that there is more on that side.
 */
function FilmStrip({ title, film, locale }: { title: string; film: Memory[]; locale: Locale }) {
  const words = locale === "pt-BR" ? { back: "Fotos anteriores", more: "Próximas fotos" } : { back: "Previous photos", more: "Next photos" };
  const box = useRef<HTMLUListElement>(null), grab = useRef<{ x: number; left: number } | null>(null), [ends, setEnds] = useState({ left: false, right: false }), [held, setHeld] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const look = () => { const left = el.scrollLeft > 4, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4; setEnds((e) => (e.left === left && e.right === right ? e : { left, right })); };
    // The wheel of a mouse only goes down: over the film it goes sideways, until the film ends.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !(e.deltaY > 0 ? el.scrollLeft + el.clientWidth < el.scrollWidth - 1 : el.scrollLeft > 0)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    look();
    const size = new ResizeObserver(look);
    size.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { size.disconnect(); el.removeEventListener("scroll", look); el.removeEventListener("wheel", wheel); };
  }, [film.length]);
  const move = (way: 1 | -1) => { const el = box.current; el?.scrollBy({ left: way * el.clientWidth * 0.8, behavior: prefersReducedMotion() ? "auto" : "smooth" }); };
  const drop = () => { grab.current = null; setHeld(false); };
  const arrow = (way: 1 | -1, on: boolean) => (
    <button type="button" data-testid={way > 0 ? "film-more" : "film-back"} aria-label={way > 0 ? words.more : words.back} disabled={!on} onClick={() => move(way)}
      className={`absolute top-1/2 z-[2] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] text-[#26123d] shadow-[0_3px_0_#160c28] outline-offset-2 transition-opacity hover:bg-[#fff0b0] focus-visible:outline-[3px] focus-visible:outline-white disabled:pointer-events-none disabled:opacity-0 lg:h-14 lg:w-14 short:h-12 short:w-12 ${way > 0 ? "right-1.5" : "left-1.5"}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-1/2 w-1/2 ${way > 0 ? "" : "-scale-x-100"}`} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
    </button>
  );
  return (
    <>
      <h2 id="phase2-film" className="font-display text-xl font-normal tracking-wide text-[#ffe27a] [text-shadow:0_2px_4px_#000] lg:text-[1.6rem] short:text-[1.35rem]">{title}</h2>
      <div className="relative mt-1 overflow-hidden rounded-xl border-[3px] border-[#160c28] bg-[#0b0616] shadow-[0_3px_0_#160c28]">
        <i aria-hidden="true" className={HOLES} />
        <ul ref={box} data-testid="film" tabIndex={0} aria-labelledby="phase2-film"
          onPointerDown={(e) => { if (e.pointerType !== "mouse" || e.button) return; grab.current = { x: e.clientX, left: e.currentTarget.scrollLeft }; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); }}
          onPointerMove={(e) => { if (grab.current) e.currentTarget.scrollLeft = grab.current.left - (e.clientX - grab.current.x); }}
          onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop} onDragStart={(e) => e.preventDefault()}
          className={`relative flex select-none items-center gap-2.5 overflow-x-auto overscroll-x-contain px-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${ends.left || ends.right ? (held ? "cursor-grabbing" : "cursor-grab") : ""}`}>{film.map((f) => <li key={f.id} className="w-[8rem] shrink-0 lg:w-[10.5rem] short:w-[8.4rem]"><MemoryPhoto memory={f} locale={locale} /></li>)}</ul>
        <i aria-hidden="true" className={HOLES} />
        <i aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-0 block w-20 bg-[linear-gradient(90deg,#0b0616_10%,transparent)] transition-opacity ${ends.left ? "" : "opacity-0"}`} />
        <i aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 block w-20 bg-[linear-gradient(270deg,#0b0616_10%,transparent)] transition-opacity ${ends.right ? "" : "opacity-0"}`} />
        {arrow(-1, ends.left)}{arrow(1, ends.right)}
      </div>
    </>
  );
}

/** The holes on both sides of a strip of film. */
const HOLES = "block h-2 opacity-80 [margin-block:0.3rem] bg-[repeating-linear-gradient(90deg,transparent_0_0.55rem,#fff7e8_0.55rem_1.15rem,transparent_1.15rem_1.7rem)]";

/** The next Fase: a door still closed, with light under it. */
const Door = ({ label }: { label: string }) => (
  <span className="relative block h-[5.4rem] w-[4.6rem] shrink-0 lg:h-[7rem] lg:w-[6rem] short:h-[5.4rem] short:w-[4.8rem]">
    <i aria-hidden="true" className="ms-softlight absolute -inset-x-3 -bottom-2 block h-8 bg-[radial-gradient(closest-side,rgba(255,214,120,0.95),transparent)]" />
    <span aria-hidden="true" className="absolute inset-0 block rounded-t-lg border-[3px] border-[#160c28] bg-[linear-gradient(90deg,#7a3fd0,#5a2aa8)] shadow-[inset_0_-0.35rem_0_#ffe27a]"><i className="absolute inset-x-2 bottom-3 top-[52%] block rounded border-2 border-[#160c28]/70 bg-white/10" /><i className="absolute right-1.5 top-[46%] block h-2.5 w-2.5 rounded-full border-2 border-[#160c28] bg-[#ffe27a]" /></span>
    <b className="absolute inset-x-1.5 top-2 rounded-md border-2 border-[#160c28] bg-[#fffaf0] px-0.5 py-1 text-center text-[0.76rem] font-extrabold leading-tight text-[#2a1636] lg:text-[0.95rem] short:text-[0.88rem]">{label}</b>
    <span aria-hidden="true" className="absolute inset-x-0 bottom-3.5 grid place-items-center text-[#ffe27a]"><IconLock size={18} /></span>
  </span>
);
