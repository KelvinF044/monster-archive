"use client";

import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Fans, Lightstick } from "../agency/fans";
import { getP4Copy } from "../content/p4-copy";
import { chartBand, getRoadWindows, songSheet } from "../content/road-copy";
import { formatWon } from "../copy";
import type { GameState, Rank } from "../engine";
import Confetti from "../fx/Confetti";
import CountUp from "../fx/CountUp";
import { prefersReducedMotion } from "../fx/reduced";
import { IconFame, IconMoney } from "../icons";
import { SPRING } from "../motion-tokens";
import { fanTones, hypeStep, roadOf } from "../road";
import { renderSingleCard } from "../road/single-card";
import { useSfx } from "../sfx/useSfx";
import { shareOrDownload } from "../share-card";
import { getP4ExtraCopy } from "../sheets/p4-extra-copy";
import { bgUrl } from "../sheets/road/IdeaSet";
import Person from "../sheets/road/person";
import SingleCover, { COVER_LOOK } from "../stage/SingleCover";
import StageBreakdown from "../stage/StageBreakdown";
import type { Copy } from "../ui/shared";

const GRADE: Record<Rank, string> = { SS: "#ffe27a", S: "#ffd23d", A: "#ff9fd0", B: "#9fd8ff", C: "#b9f0cf", D: "#e0d6ee" };
/** When the cover has landed and the numbers may start (seconds). */
const LAND = 0.75;

/** Release night: the cover falls into its place over the city, the grade lands, and the song climbs the chart (package P4). */
export default function SongResultScreen({ game, locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  const p = getP4Copy(locale).stage, x = getP4ExtraCopy(locale).result, { play } = useSfx();
  const road = roadOf(game), song = road.song, out = song?.out, box = useRef<HTMLDivElement>(null);
  const [share, setShare] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const grade = out?.grade;
  useEffect(() => {
    if (!grade) return;
    const a = window.setTimeout(() => play("stamp"), LAND * 1000), b = window.setTimeout(() => play(grade === "S" || grade === "SS" || grade === "A" ? "rankHigh" : "evalGood"), 1500);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the night begins
  }, [grade]);
  if (!song || !out) return <button type="button" data-testid="song-back" onClick={onDone} className="m-auto min-h-14 rounded-full bg-[#e01b74] px-8 text-lg font-extrabold text-white">{p.close}</button>;

  const sheet = songSheet(locale, song.genre, song.theme, song.killing), group = road.groupName ?? game.agencyName, look = COVER_LOOK[song.genre][song.theme], tones = fanTones(game) ?? ANY_LIGHT, said = getRoadWindows(locale).chart[chartBand(out.chart)];
  const faces = song.cast.map((t) => t.face), nf = new Intl.NumberFormat(locale), good = out.grade !== "D" && out.grade !== "C";
  const send = async () => {
    if (share === "busy") return;
    setShare("busy");
    play("click");
    try {
      const svg = box.current?.querySelector('[data-testid="single-cover"] svg');
      const blob = await renderSingleCard({
        locale, genre: song.genre, theme: song.theme, title: sheet.title, group: road.groupName ?? "", agency: game.agencyName, faces, grade: out.grade, score: out.score, scoreLabel: x.sung, chart: p.chart(out.chart),
        gains: [`+${nf.format(out.fans)} ${x.fans.toLowerCase()}`, `+${out.fame} ${x.fame.toLowerCase()}`, p.royalty(formatWon(out.royalty, locale))], kicker: `Monster Stage · ${x.tonight}`, footer: x.footer, art: svg ? new XMLSerializer().serializeToString(svg) : "<svg/>",
      });
      const how = await shareOrDownload(blob, locale, { name: "monster-stage-single.png", text: x.shareText(sheet.title) });
      setShare(how === "cancelled" ? "idle" : "done");
    } catch { setShare("failed"); }
  };
  return (
    <div ref={box} data-testid="song-result" data-grade={out.grade} className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#120828]">
      {/* The city that hears it: two screens with their faces, lights, and the people downstairs. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <i className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: bgUrl("city") }} /><i className="absolute inset-0" style={{ background: `linear-gradient(${look.ink}e6, ${look.ink}99 42%, rgba(12,4,30,0.94))` }} />
        <i className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(60% 50% at 32% 42%, ${look.b}, transparent)` }} />
        {[0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute -top-[6%] h-[120%] w-[24%] origin-top [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)]" style={{ left: `${2 + i * 25}%`, background: `linear-gradient(${tones[i % 3]}55, transparent 80%)`, animationDelay: `${-i * 2.3}s` }} />)}
        {song.cast.slice(0, 3).map((t, i) => (
          <span key={t.id} className={`absolute overflow-hidden rounded-md border-4 border-[#0c0618] shadow-[0_0_2rem_rgba(0,0,0,0.5)] [container-type:size] ${["-left-3 top-[24%] h-32 w-20 -rotate-3 lg:left-[1.5%] lg:top-[13%] lg:h-[34%] lg:w-[10%]", "-right-3 top-[14%] h-32 w-20 rotate-3 lg:right-[1.5%] lg:top-[12%] lg:h-[34%] lg:w-[10%]", "hidden lg:right-[1.5%] lg:top-[52%] lg:block lg:h-[26%] lg:w-[10%] lg:-rotate-2"][i]}`} style={{ background: `linear-gradient(${look.c}, ${look.b})` }}><Person face={t.face} expression={i === 2 ? "excited" : "happy"} y={48} half="min(20cqh, 27cqw)" /><i className="absolute inset-0 bg-[repeating-linear-gradient(transparent_0_3px,rgba(10,4,30,0.22)_3px_5px)]" /></span>
        ))}
        <Fans step={Math.max(3, hypeStep(game))} tones={tones} name={road.groupName} size="clamp(2.400rem, 5vw, 5.4rem)" />
        <i className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,rgba(12,4,30,0.92),transparent)] lg:h-32" />
      </div>
      {good ? <Confetti delay={LAND} originY={45} /> : null}

      <div className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4 lg:grid lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-[5vw] lg:overflow-hidden lg:px-[13vw] lg:pb-2 short:overflow-y-auto short:pt-2">
        <div>
          <h1 className="text-center font-display text-2xl leading-tight text-white drop-shadow-[0_2px_6px_#000] lg:text-4xl">{x.tonight}</h1>
          <m.div initial={{ y: "-90vh", rotate: -26, scale: 1.2 }} animate={{ y: 0, rotate: -3, scale: 1, transition: { duration: LAND, ease: [0.5, 0, 0.75, 0.4] } }} className="relative mx-auto mt-3 w-[min(56vw,30dvh)] lg:mt-6 lg:w-[min(30vw,56dvh)] short:mt-4 short:w-[min(28vw,52dvh)]">
            <m.span aria-hidden="true" initial={{ x: "-26%" }} animate={{ x: 0, transition: { ...SPRING.modal, delay: LAND + 0.25 } }} className="absolute inset-y-[3%] -right-[26%] block aspect-square"><span className="ms-spinslow absolute inset-0 rounded-full border-4 border-[#0c0618] bg-[repeating-radial-gradient(circle,#1c1328_0_3px,#33264a_3px_7px)]"><i className="absolute inset-[34%] rounded-full" style={{ background: look.hot }} /><i className="absolute left-1/2 top-[14%] h-3 w-3 rounded-full bg-white/70" /></span></m.span>
            <SingleCover genre={song.genre} theme={song.theme} title={sheet.title} group={group} faces={faces} className="relative rounded-md shadow-[0_1.4rem_3rem_rgba(0,0,0,0.7)]" />
            <m.b data-testid="song-grade" initial={{ scale: 3.4, opacity: 0, rotate: 20 }} animate={{ scale: 1, opacity: 1, rotate: 10, transition: { ...SPRING.pop, delay: LAND + 0.5 } }} className="absolute -left-[13%] -top-[9%] grid aspect-square w-[34%] place-items-center rounded-full border-[0.3rem] border-[#1b0a2c] font-display font-normal text-[#1b0a2c] shadow-[0_0.6rem_1.6rem_rgba(0,0,0,0.6)] [container-type:inline-size] lg:border-[0.5rem]" style={{ background: GRADE[out.grade] }}><span className="leading-none" style={{ fontSize: out.grade === "SS" ? "54cqw" : "66cqw" }}>{out.grade}</span></m.b>
          </m.div>
        </div>
        <div className="mx-auto mt-5 w-full max-w-[34rem] lg:mt-0">
          <Chart best={out.chart} said={said[(out.chart + out.day) % said.length]} label={p.chart(out.chart)} kicker={x.week} hot={look.c} />
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 lg:mt-4 lg:gap-4 short:mt-2 short:gap-2">
            <Gain i={0} label={x.fans} icon={<Lightstick tones={tones} className="h-full w-auto" />}>+<CountUp value={out.fans} delay={1.6} duration={1.1} /></Gain>
            <Gain i={1} label={x.fame} icon={<IconFame size="100%" />}>+<CountUp value={out.fame} delay={1.75} duration={0.9} /></Gain>
            <Gain i={2} label={x.hype} icon={<Flame />}>+<CountUp value={Math.round(out.hype)} delay={1.9} duration={0.9} /></Gain>
            <Gain i={3} label={x.perMonth} icon={<IconMoney size="100%" />}>+{formatWon(out.royalty, locale)}</Gain>
          </ul>
          {out.performance ? <m.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 2.4 } }} className="mt-2.5 rounded-2xl bg-[#160a2c]/88 p-2.5 lg:mt-4 lg:p-3 short:mt-2 short:p-1.5"><StageBreakdown score={out.score} training={out.training} performance={out.performance} /></m.div>
            : <p className="mt-2.5 rounded-2xl bg-[#160a2c]/88 p-3 text-center text-base font-semibold text-white lg:mt-4 lg:text-lg">{x.sung}: <b className="font-display text-2xl font-normal text-[#ffe27a]">{out.score}</b></p>}
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 items-center justify-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 lg:gap-5 lg:pb-7 short:pb-3 short:pt-1">
        <button type="button" data-testid="song-share" aria-busy={share === "busy"} onClick={() => void send()} className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full border-2 border-white bg-[#160a2c]/90 px-4 text-base font-extrabold leading-tight text-white hover:bg-[#2a1548] lg:max-w-[20rem] lg:text-lg"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" /></svg>{share === "busy" ? x.sharing : share === "done" ? x.shared : share === "failed" ? x.failed : p.share}</button>
        <button type="button" data-testid="song-back" onClick={onDone} className="min-h-14 flex-1 rounded-full bg-[#e01b74] px-4 text-base font-extrabold leading-tight text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] hover:bg-[#f0338a] lg:max-w-[20rem] lg:text-lg">{p.close}</button>
      </div>
      <span role="status" className="sr-only">{share === "done" ? x.shared : share === "failed" ? x.failed : `${sheet.title}. ${out.grade}. ${p.chart(out.chart)}`}</span>
    </div>
  );
}

const Gain = ({ i, label, icon, children }: { i: number; label: string; icon: ReactNode; children: ReactNode }) => (
  <m.li initial={{ opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { ...SPRING.modal, delay: 1.4 + i * 0.12 } }} className="flex items-center gap-2.5 rounded-2xl border-2 border-white/45 bg-[#160a2c]/88 px-2.5 py-2 lg:gap-4 lg:px-4 lg:py-3 short:py-1">
    <span aria-hidden="true" className="grid h-10 w-9 shrink-0 place-items-center text-[#ffe27a] lg:h-14 lg:w-12 short:h-10 short:w-9">{icon}</span><span className="min-w-0"><span className="block text-xs font-semibold leading-tight text-zinc-100 lg:text-base">{label}</span><b className="block font-display text-xl font-normal leading-tight tabular-nums text-white lg:text-3xl">{children}</b></span>
  </m.li>
);
const Flame = () => <svg viewBox="0 0 40 50" className="h-full w-full" strokeLinejoin="round"><path d="M20 3c3 9 15 14 15 28a15 15 0 0 1-30 0C5 23 11 20 12 12c4 2 6 5 6 9 3-5 4-11 2-18Z" fill="#ff5fa2" stroke="#1b0a2c" strokeWidth="3" /><path d="M20 24c1 5 7 7 7 13a7 7 0 0 1-14 0c0-5 5-7 7-13Z" fill="#ffe27a" /></svg>;

/** From "off the chart" to its best place: the line climbs, the number falls to one digit. */
function Chart({ best, said, label, kicker, hot }: { best: number; said: string; label: string; kicker: string; hot: string }) {
  const [calm] = useState(prefersReducedMotion), num = useRef<HTMLElement>(null), dot = useRef<HTMLElement>(null), line = useRef<SVGPathElement>(null);
  // 100th place is at the bottom of the board, the first one at the top.
  const top = 14 + ((best - 1) / 99) * 78, path = `M6 100C40 100 52 96 78 ${(100 + top) / 2 + 10}S120 ${(100 + top) / 2 + 6} 150 ${(100 + top) / 2 - 4}S220 ${top + 8} 272 ${top}`;
  useEffect(() => {
    const el = line.current;
    if (!el) return;
    const full = el.getTotalLength();
    let id = 0;
    const put = (t: number) => {
      const at = el.getPointAtLength(full * t);
      el.style.strokeDasharray = `${full * t} ${full}`;
      if (dot.current) dot.current.style.cssText = `left:${(at.x / 3).toFixed(2)}%;top:${(at.y / 1.08).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${(t * 360).toFixed(0)}deg)`;
      if (num.current) num.current.textContent = String(Math.max(best, Math.round(100 - (100 - best) * t)));
    };
    if (calm) { put(1); return; }
    const from = performance.now() + 1500;
    const tick = () => { const t = Math.max(0, Math.min(1, (performance.now() - from) / 1900)); put(1 - (1 - t) ** 3); if (t < 1) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [best, calm]);
  return (
    <m.div data-testid="song-chart" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 1.1 } }} className="relative overflow-hidden rounded-2xl border-2 border-white/60 bg-[#160a2c]/92 p-3 lg:p-5 short:px-4 short:py-2.5">
      <div className="flex items-end gap-3"><b className="font-display text-6xl font-normal leading-[0.85] tabular-nums text-white lg:text-8xl short:text-6xl"><span className="text-[0.6em]" style={{ color: hot }}>#</span><span ref={num}>100</span></b>
        <span className="min-w-0 flex-1 pb-0.5"><span className="block text-xs font-semibold text-zinc-200 lg:text-base">{kicker}</span><span className="block text-balance text-base font-extrabold leading-tight text-[#ffe27a] lg:text-2xl">{label}</span></span></div>
      <div aria-hidden="true" className="relative mt-2 h-16 lg:h-28 short:h-16"><svg viewBox="0 0 300 108" preserveAspectRatio="none" className="block h-full w-full overflow-visible"><g stroke="#ffffff2e" strokeWidth="1.200">{[14, 42, 70, 100].map((y) => <path key={y} d={`M0 ${y}H300`} />)}</g><path ref={line} d={path} fill="none" stroke={hot} strokeWidth="6" strokeLinecap="round" /></svg><i ref={dot} className="absolute block w-8 lg:w-12"><svg viewBox="-16 -16 32 32" className="w-full overflow-visible"><path d="M0-14 4-5 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-5Z" fill="#ffe27a" stroke="#1b0a2c" strokeWidth="2.500" strokeLinejoin="round" /></svg></i></div>
      <p data-testid="song-chart-line" className="mt-2 text-balance text-sm font-semibold leading-snug text-zinc-100 lg:text-lg">{said}</p>
    </m.div>
  );
}
