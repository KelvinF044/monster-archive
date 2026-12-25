import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getMvCopy } from "../../content/mv-copy";
import { debutWork } from "../../debut";
import type { GameState } from "../../engine";
import Confetti from "../../fx/Confetti";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconSkip } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { MV_BUDGETS, MV, MV_MAX, MV_PIECES, mvOf, mvStep, watchVideo } from "../../mv";
import { buildFilm } from "../../mv/film";
import { mvPreviewOf } from "../../mv/scene";
import { FILM_LOOK } from "../../mv/scene/look";
import { shareFile } from "../../mv/share";
import { useMv } from "../../mv/useMv";
import Portrait from "../../portrait";
import { useSfx } from "../../sfx/useSfx";
import { SheetHead } from "../SheetFrame";
import Audience from "./Audience";
import { BackChip } from "./ConceptChooser";
import type { DebutPlace } from "./DebutRoom";
import { getMvExtraCopy } from "./extra-copy";
import { INK, range } from "./mv-parts";
import { useWide } from "./place";
import { mvPoster } from "./share-mv";
import { PINK, PlayIcon } from "./ui";

const TOP = Math.max(...MV_BUDGETS.map((b) => MV[b].points));
const BTN = "flex min-h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl border-[3px] border-[#160c28] px-3 text-center text-base font-extrabold leading-tight lg:text-lg";

/** The premiere: a small cinema for the seven, the film on the whole window, and then what it was worth. */
export default function MvPremiere({ game, setGame, locale, onGo, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  const copy = getMvCopy(locale), c = copy.premiere, x = getMvExtraCopy(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion);
  const video = mvOf(game), concept = debutWork(game).concept!, ready = mvStep(game) === "ready", look = FILM_LOOK[concept];
  // The film is the one of the save: marking it as watched doesn't make another.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only what is filmed matters
  const film = useMemo(() => (ready ? buildFilm(game, locale) : null), [video?.startDay, video?.score, ready, locale]);
  const canvas = useRef<HTMLCanvasElement>(null), mv = useMv(film, canvas, mvPreviewOf(locale));
  const [full, setFull] = useState(false), [seen, setSeen] = useState(Boolean(video?.watched)), [fresh, setFresh] = useState(false), [quiet, setQuiet] = useState(false), [file, setFile] = useState<File | null>(null), [note, setNote] = useState("");
  const [poster, setPoster] = useState<{ file: File; url: string } | null>(null), [failed, setFailed] = useState(false);
  const wake = useRef(0), score = seen && !full;

  // The last picture: the lights come on.
  const [ended, setEnded] = useState(false);
  if (mv.done !== ended) { setEnded(mv.done); if (mv.done) { setFull(false); setSeen(true); setFresh(true); } }
  useEffect(() => { if (!mv.done) return; mv.stop(); play((video?.score ?? 0) >= 75 ? "rankHigh" : "evalGood"); if (!video?.watched) setGame(watchVideo(game)); // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it ends
  }, [mv.done]);
  // The poster is drawn when the score is on the screen, so the tap that shares it finds it ready.
  useEffect(() => {
    if (!score || !film || mv.saving) return;
    let gone = false, url = "";
    const id = window.setTimeout(() => { mvPoster(game, locale, film).then((f) => { if (!f || gone) return; url = URL.createObjectURL(f); setPoster({ file: f, url }); }).catch(() => { if (!gone) setFailed(true); }); }, 700);
    return () => { gone = true; window.clearTimeout(id); if (url) { URL.revokeObjectURL(url); setPoster(null); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the poster doesn't change with the rest of the game
  }, [score, film, locale]);

  // The controls go away while the film plays, and come back with any touch.
  const stir = () => { setQuiet(false); window.clearTimeout(wake.current); wake.current = window.setTimeout(() => setQuiet(true), 2600); };
  useEffect(() => () => window.clearTimeout(wake.current), []);
  const start = () => { play("click"); setFull(true); setNote(""); stir(); if (mv.done || !mv.on) mv.restart(); else mv.play(); };
  const toggle = () => { stir(); if (mv.on && !mv.paused) mv.pause(); else mv.play(); };
  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => { if (e.code !== "Space" || (e.target as HTMLElement)?.closest?.("button")) return; e.preventDefault(); toggle(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const leave = () => { play("click"); mv.stop(); setFull(false); };
  const record = async () => {
    if (!mv.save || mv.saving) return;
    play("click"); setNote("");
    const made = await mv.save();
    if (made) { setFile(made.file); play("evalGood"); } else setNote(x.failed);
  };
  const keep = async () => { if (!file) return; play("click"); const how = await shareFile(file); if (how !== "cancelled") setNote(c.saved); };
  const share = async () => { if (!poster || !film) return; play("click"); await shareFile(poster.file, `${c.shareText(film.title, film.group)} ${film.site}`); };
  if (!video || !film) return null;

  const running = mv.on && !mv.paused, line = c.lines[video.score >= 80 ? "high" : video.score >= 60 ? "mid" : "low"], said = line[video.startDay % line.length];
  const box = full ? "inset-0 z-40" : score ? "left-3 right-3 top-[4.6rem] z-10 aspect-video lg:left-[3%] lg:right-auto lg:top-[14%] lg:w-[54%]" : "left-3 right-3 top-[18%] z-10 aspect-video lg:left-1/2 lg:right-auto lg:top-[13%] lg:h-[56%] lg:-translate-x-1/2";
  return (
    <>
      <Room look={look} side={score && wide} />
      <div className="relative z-30"><SheetHead title={c.title} onClose={onClose}><BackChip onBack={() => onGo("wall")} label={wide ? getDebutCopy(locale).room.title : copy.studio.back} /></SheetHead></div>
      <div data-testid="mv-premiere" data-phase={mv.saving ? "saving" : full ? "film" : score ? "score" : "cinema"} className="contents">
        {/* The screen. It is always the same canvas: only its size changes. */}
        <div className={`absolute ${box} ${full ? "bg-black" : "rounded-lg border-[5px] border-[#0c0618] bg-black shadow-[0_0_5rem_rgba(255,255,255,0.32)] ring-2 ring-white/25 lg:rounded-xl lg:border-[7px]"}`} onPointerMove={full ? stir : undefined}>
          <canvas ref={canvas} data-testid="mv-canvas" role="img" aria-label={`${film.title}, ${film.group}`} onClick={full ? stir : undefined} className={`block h-full w-full ${full ? "" : "rounded-[0.2rem] lg:rounded-md"}`} />
          {full ? <i key="cut" aria-hidden="true" className="ms-lightsoff pointer-events-none absolute inset-0 bg-black" /> : null}
          {full || mv.saving ? null : <button type="button" data-testid="mv-play" aria-label={seen ? c.again : c.play} onClick={start} className="group absolute inset-0 flex items-end justify-center pb-[4%]"><span className={`flex items-center gap-3 rounded-full border-4 border-white bg-[#e01b74] font-display text-white shadow-[0_0_2.4rem_rgba(255,46,136,0.8)] transition-transform group-hover:scale-105 ${score ? "px-4 py-2 text-lg lg:text-2xl" : "ms-badge px-5 py-2 text-xl lg:mb-[3%] lg:px-9 lg:py-3 lg:text-3xl"}`}><PlayIcon on={false} className={score ? "h-6 w-6" : "h-6 w-6 lg:h-9 lg:w-9"} />{seen ? c.again : c.play}</span></button>}
          {mv.saving ? <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-[#160c28]/85 px-3 py-2 text-sm font-extrabold text-white lg:px-5 lg:text-lg"><i aria-hidden="true" className="ms-reclight h-3.5 w-3.5 shrink-0 rounded-full bg-[#ff2638]" /><span className="min-w-0 flex-1">{c.saving}</span><b className="tabular-nums">{x.percent(Math.round(mv.progress * 100))}</b></span> : null}
          {full ? (
            <div className={`absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-[linear-gradient(transparent,rgba(6,2,16,0.86))] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-16 transition-opacity duration-300 focus-within:opacity-100 lg:px-[4%] lg:pb-5 ${quiet && running ? "opacity-0" : "opacity-100"}`}>
              <span role="progressbar" aria-label={x.seek} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(mv.progress * 100)} className="relative block h-2.5 overflow-hidden rounded-full bg-white/30"><i className="absolute inset-0 block origin-left rounded-full" style={{ background: look.hot, transform: `scaleX(${mv.progress})` }} />{film.shots.map((s) => <i key={s.start} aria-hidden="true" className="absolute inset-y-0 block w-0.5 bg-black/45" style={{ left: `${(s.start / film.duration) * 100}%` }} />)}</span>
              <span className="flex items-center gap-3 text-white"><button type="button" data-testid={running ? "mv-pause" : "mv-play"} aria-label={running ? c.pause : c.play} onClick={toggle} className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] border-white bg-[#e01b74] lg:h-16 lg:w-16"><PlayIcon on={running} /></button>
                <span className="min-w-0 flex-1"><b className="block truncate font-display text-xl font-normal leading-tight lg:text-2xl">{film.title}</b><span className="block truncate text-sm font-semibold text-white/85 lg:text-base">{film.group}</span></span>
                <button type="button" data-testid="mv-restart" aria-label={c.again} onClick={() => { stir(); mv.restart(); }} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-white/60 bg-black/50 hover:bg-black/80"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12a7 7 0 1 0 2.400-5.300M8 2.500L7 7l4.500 1" /></svg></button>
                <button type="button" data-testid="mv-leave" aria-label={x.leave} onClick={leave} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-white/60 bg-black/50 hover:bg-black/80"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg></button></span>
            </div>
          ) : null}
        </div>

        {full ? null : <Audience game={game} concept={concept} happy={fresh && score && !calm} rows={wide ? [7] : [4, 3]} className={score ? "bottom-[-4%] left-[2%] hidden h-[30%] w-[56%] lg:block" : "inset-x-0 bottom-0 z-20 h-[44%] lg:inset-x-[11%] lg:h-[39%]"} />}
        {!full && !score ? <Ticket title={film.title} group={film.group} ticket={x.ticket} cinema={x.cinema} /> : null}

        <AnimatePresence>
          {score ? (
            <m.div key="score" initial={{ opacity: 0, x: wide ? 60 : 0, y: wide ? 0 : 40 }} animate={{ opacity: 1, x: 0, y: 0, transition: { ...SPRING.modal, delay: fresh ? 0.25 : 0 } }} className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2.5 overflow-y-auto overflow-x-hidden px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-1 max-lg:top-[calc(5.2rem+(100vw-1.5rem)*0.5625)] lg:bottom-[3%] lg:left-auto lg:right-[2.5%] lg:top-[13%] lg:w-[37.500%] lg:justify-center lg:gap-3 lg:px-0 lg:pb-0">
              <section data-testid="mv-score" data-score={video.score} aria-label={c.score} className="relative shrink-0 overflow-hidden rounded-3xl border-4 border-[#160c28] bg-[#fffaf0] text-[#2a1636] shadow-[0_1.2rem_2.4rem_rgba(6,0,20,0.6)]">
                <header className="relative flex items-center gap-3 overflow-hidden border-b-4 border-[#160c28] px-4 py-2 lg:py-2.5" style={{ background: `linear-gradient(100deg, ${look.ink}, ${look.shade} 60%, ${look.leaks[0]})` }}>
                  <m.b initial={fresh ? { scale: 2.4, opacity: 0, rotate: -18 } : false} animate={{ scale: 1, opacity: 1, rotate: -5, transition: { ...SPRING.pop, delay: 0.7 } }} className="font-display text-6xl font-normal leading-[1.05] text-[#ffe27a] [-webkit-text-stroke:0.5rem_#160c28] [paint-order:stroke_fill] lg:text-7xl">{video.grade}</m.b>
                  <span className="min-w-0 flex-1 text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]"><b className="block text-sm font-extrabold leading-tight lg:text-lg">{c.score}</b><b className="block font-display text-4xl font-normal leading-none tabular-nums lg:text-5xl"><CountUp value={video.score} instant={!fresh || calm} duration={1.1} delay={0.3} /></b></span>
                </header>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-4 py-2.5 lg:gap-y-2.5 lg:py-3.5">
                  {MV_PIECES.map((k, i) => { const n = video.pieces[k], of = k === "budget" ? TOP : MV_MAX[k], part = Math.max(0, Math.min(1, n / of)); return (
                    <li key={k} className="min-w-0"><span className="flex items-baseline justify-between gap-2 text-sm font-bold leading-tight lg:text-base"><span className="min-w-0 truncate">{c.pieces[k]}</span><b className="shrink-0 font-extrabold tabular-nums">{n}<span className="font-semibold text-[#7a5f78]">/{of}</span></b></span>
                      <span aria-hidden="true" className="mt-1 block h-3 overflow-hidden rounded-full border-2 border-[#160c28] bg-[#e4d5ee] lg:h-3.5"><m.i initial={fresh ? { scaleX: 0 } : false} animate={{ scaleX: part, transition: { duration: 0.6, delay: 0.5 + i * 0.12, ease: "easeOut" } }} className="block h-full origin-left" style={{ background: part >= 0.8 ? "#23b26d" : part >= 0.5 ? "#f2a900" : "#f0567a" }} /></span></li>
                  ); })}
                  {video.snow ? <li data-testid="mv-snow" className="col-span-2 flex items-baseline justify-between gap-2 text-sm font-bold leading-tight lg:text-base"><span>{c.snow}</span><b className="shrink-0 font-extrabold tabular-nums text-[#0b6b3a]">+{video.snow}</b></li> : null}
                </ul>
              </section>
              <div className="grid shrink-0 pl-1.5 grid-cols-[5.6rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 lg:grid-cols-[8rem_minmax(0,1fr)] lg:gap-x-4">
                {/* The poster comes out of the printer when it is ready. */}
                <span className="relative block aspect-[4/5] w-full rounded-md border-[3px] border-dashed border-white/40 bg-black/30 lg:row-span-2">{poster ? <m.span initial={{ rotate: 8, y: -24, opacity: 0 }} animate={{ rotate: -3, y: 0, opacity: 1, transition: SPRING.modal }} className="absolute -inset-1 block overflow-hidden rounded-md border-[3px] border-white shadow-[0_0.6rem_1.2rem_rgba(0,0,0,0.55)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a picture made here, in the browser */}
                  <img src={poster.url} alt={x.poster} className="block h-full w-full object-cover" /></m.span> : null}</span>
              <div className="flex min-w-0 items-end gap-2 lg:gap-3"><Portrait look="mentor" className="h-12 w-12 shrink-0 rounded-full border-[3px] border-white bg-violet-300 lg:h-[4rem] lg:w-[4rem]" title="Han Seol" /><p className="ms-bubble mb-1 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-2 text-sm font-medium leading-snug text-[#2a1636] lg:px-4 lg:text-lg"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">Han Seol</b>{said}</p></div>
              <div className="col-span-2 flex gap-2 lg:col-span-1 lg:gap-3">
                {mv.save ? file ? <button type="button" data-testid="mv-save" data-ready="1" onClick={keep} className={`${BTN} bg-[#5dffb0] text-[#06341d] shadow-[0_0_1.4rem_rgba(93,255,176,0.7)] hover:bg-[#8affc8]`}><span className="ms-hop"><Down /></span>{x.saveReady}</button>
                  : <button type="button" data-testid="mv-save" disabled={mv.saving} onClick={record} className={`${BTN} relative overflow-hidden bg-white text-[#3a1450] enabled:hover:bg-[#ffe9f3]`}>{mv.saving ? <i aria-hidden="true" className="absolute inset-0 origin-left bg-[#ffc4dd]" style={{ transform: `scaleX(${mv.progress})` }} /> : <Down />}<span className="relative min-w-0">{mv.saving ? `${c.saving} ${x.percent(Math.round(mv.progress * 100))}` : c.save}</span></button> : null}
                <button type="button" data-testid="mv-share" disabled={!poster || mv.saving} onClick={share} className={`${BTN} bg-[#ffe27a] text-[#3a2400] enabled:hover:bg-[#fff0b0] disabled:bg-[#cdbd86]`}><svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7.500 7L12 2.800 16.500 7M5 12v8h14v-8" /></svg><span className="min-w-0">{poster ? c.share : failed ? x.failed : x.making}</span></button>
              </div>
              </div>
              {note || !mv.save ? <p role="status" className="rounded-xl bg-[#160c28]/85 px-3 py-1.5 text-center text-sm font-bold text-white lg:text-base">{note || c.cantSave}</p> : null}
              <button type="button" data-testid="mv-done" disabled={mv.saving} onClick={() => onGo("wall")} className={`${PINK} shrink-0`}>{c.done}</button>
              {fresh && video.score >= 60 ? <Confetti light={video.score < 80} delay={0.9} originY={30} /> : null}
            </m.div>
          ) : null}
        </AnimatePresence>
        {/* Whoever doesn't want to watch it now goes straight to the score. */}
        {!full && !score ? <button type="button" data-testid="mv-skip" onClick={() => { play("click"); setSeen(true); setFresh(true); setGame(watchVideo(game)); }} className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-30 flex min-h-12 items-center gap-2 rounded-full border-2 border-white/60 bg-black/70 px-4 text-base font-bold text-white hover:bg-black/90 lg:right-[2.5%] lg:text-lg"><IconSkip size={20} duo={false} />{c.score}</button> : null}
      </div>
    </>
  );
}

const Down = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="relative h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7.500 11l4.500 4.500 4.500-4.500M4 20h16" /></svg>;

/** The ticket of the only showing. */
const Ticket = ({ title, group, ticket, cinema }: { title: string; group: string; ticket: string; cinema: string }) => (
  <m.div initial={{ y: -30, rotate: -14, opacity: 0 }} animate={{ y: 0, rotate: -7, opacity: 1, transition: { ...SPRING.modal, delay: 0.2 } }} className="absolute left-[2.2%] top-[24%] z-20 hidden w-[17%] rounded-lg border-[3px] border-[#160c28] bg-[#ffe9b0] text-[#3a1a1a] shadow-[0_1rem_2rem_rgba(0,0,0,0.55)] lg:block">
    <span className="block border-b-[3px] border-dashed border-[#160c28] bg-[#d3125f] px-3 py-1 text-sm font-extrabold text-white">{cinema}</span><b className="block px-3 pt-2 font-display text-2xl font-normal leading-tight">{title}</b><span className="block px-3 text-base font-extrabold text-[#8a2560]">{group}</span><span className="block px-3 pb-2.5 pt-1 text-sm font-semibold">{ticket}</span>
    <i aria-hidden="true" className="absolute -left-2.5 top-[1.300rem] h-5 w-5 rounded-full border-[3px] border-[#160c28] bg-[#1a0f30]" /><i aria-hidden="true" className="absolute -right-2.5 top-[1.300rem] h-5 w-5 rounded-full border-[3px] border-[#160c28] bg-[#1a0f30]" />
  </m.div>
);

/** The room: folds of the curtain, lamps on the walls, the light of the projector with its dust, and steps with small lights. */
function Room({ look, side }: { look: (typeof FILM_LOOK)[keyof typeof FILM_LOOK]; side: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[linear-gradient(#0b0618,#1c1034_55%,#0d0720)]">
      <i className="absolute inset-x-0 top-0 block h-[74%]" style={{ background: `repeating-linear-gradient(90deg, color-mix(in srgb, ${look.shade} 55%, #12081f) 0 1.1rem, color-mix(in srgb, ${look.shade} 80%, #2a1440) 1.1rem 1.9rem, color-mix(in srgb, ${look.shade} 40%, #0a0416) 1.9rem 2.6rem)` }} />
      <i className="absolute inset-x-0 top-0 block h-[74%] bg-[radial-gradient(60%_70%_at_50%_45%,transparent,rgba(6,2,16,0.78))]" />
      {/* The swag on top. */}
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[13%] w-full">{range(8).map((i) => <g key={i}><path d={`M${i * 150 - 4} 0H${i * 150 + 154}C${i * 150 + 146} 78 ${i * 150 + 110} 104 ${i * 150 + 75} 104S${i * 150 + 4} 78 ${i * 150 - 4} 0Z`} fill={`color-mix(in srgb, ${look.shade} 78%, #3a1440)`} stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" /><path d={`M${i * 150 + 20} 0C${i * 150 + 30} 50 ${i * 150 + 56} 78 ${i * 150 + 75} 80S${i * 150 + 120} 50 ${i * 150 + 130} 0`} fill="none" stroke={INK} strokeWidth="3" opacity="0.5" vectorEffect="non-scaling-stroke" /></g>)}</svg>
      <i className="ms-tv absolute top-[2%] block h-[84%] w-[96%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.3),transparent)]" style={{ left: side ? "30%" : "50%" }} />
      {/* Projector light, coming from over the seats. */}
      {side ? null : <><i className="ms-softlight absolute left-1/2 top-[20%] block h-[96%] w-[70%] -translate-x-1/2 bg-[linear-gradient(rgba(255,255,255,0.05),rgba(255,255,255,0.2))] [clip-path:polygon(0_0,100%_0,54%_100%,46%_100%)]" />{range(16).map((i) => <i key={i} className="ms-mote absolute block rounded-full bg-white" style={{ left: `${30 + ((i * 61.8) % 40)}%`, top: `${26 + ((i * 37.7) % 56)}%`, width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`, animationDelay: `${-i * 1.1}s` }} />)}</>}
      {[0, 1].map((k) => <span key={k} className={`absolute top-[40%] hidden lg:block ${k ? "right-[1.600%]" : "left-[1.600%]"}`}><i className="ms-softlight absolute -inset-x-16 -top-28 bottom-[-7rem] block bg-[radial-gradient(closest-side,rgba(255,205,120,0.5),transparent)]" /><svg viewBox="0 0 60 80" className="relative h-20 w-14" strokeLinejoin="round"><path d="M10 10H50L42 52H18Z" fill="#ffe0a0" stroke={INK} strokeWidth="5" /><path d="M24 52H36V72H24Z" fill="#a9803a" stroke={INK} strokeWidth="5" /></svg></span>)}
      <i className="absolute inset-x-0 bottom-0 block h-[27%] border-t-4 border-[#0a0416] bg-[linear-gradient(#2c1850,#120a26)]" />
      {range(10).map((i) => <i key={i} className="ms-twinkle absolute bottom-[24.500%] block h-1.5 w-4 rounded-full bg-[#ffd98a]" style={{ left: `${3 + i * 10.4}%`, animationDelay: `${-i * 0.5}s` }} />)}
    </div>
  );
}
