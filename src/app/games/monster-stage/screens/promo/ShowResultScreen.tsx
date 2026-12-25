import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { getPromoCopy } from "../../content/promo-copy";
import { formatWon } from "../../copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconFame, IconFans, IconFlame, IconHeart, IconMic, IconMoney, IconSkip } from "../../icons";
import { closePromo } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { FILM_LOOK } from "../../mv/scene/look";
import { lastShow, SHOW_PIECES, trophies, type ShowPiece, type ShowRecord } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { groupOf } from "../../sheets/debut/data";
import { Seven, useWide, type Rows } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import { givenName } from "../../stage/cast";
import { Glow, GO, Mentor, NightFrame, Painting, PaperRain, range, SKIP } from "../debut/night-parts";
import Encore from "./Encore";
import { getPromoExtra } from "./extra-copy";
import { ActEmblem, CeilingBeams, HeartsUp, Medal, MEDAL, PosePerson, SET_EYE, SET_LAMPS, setOf, SLOT_LOOK, smallBg, Trophy } from "./promo-parts";

/** Each part of the score has its own colour on the bar and on its label. */
const PIECE: Record<ShowPiece, string> = { stage: "#ff5fa2", taste: "#ffc83d", practice: "#5fd6a0", team: "#58c4ff", pose: "#b48bff" };
const WIDE: Rows = [[24, 47, 1], [37, 25, 0.86], [91, 29, 0.86], [9, 29, 0.86], [76, 47, 1], [50, 50, 1.08], [63, 25, 0.86]];
const PHONE: Rows = [[20, 52, 1], [36, 24, 0.9], [88, 29, 0.9], [12, 29, 0.9], [80, 52, 1], [50, 56, 1.08], [64, 24, 0.9]];

/** With the trophy in front, the one in the middle stands a little higher. */
const lift = (rows: Rows, y: number): Rows => rows.map((r, i) => (i === 5 ? [r[0], y, r[2]] : r)) as Rows;

/** The photo, then the board that fills piece by piece beside the other two, a held breath, and the place. Any tap on "skip" goes to the end. */
export default function ShowResultScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const last = lastShow(game);
  return last ? <Result key={last.day} game={game} setGame={setGame} locale={locale} last={last} /> : null;
}

function Result({ game, setGame, locale, last }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; last: ShowRecord }) {
  const copy = getPromoCopy(locale), c = copy.result, { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), concept = debutWork(game).concept ?? "elegant", look = SLOT_LOOK[last.show], pop = FILM_LOOK[concept].pop;
  const pieces = SHOW_PIECES.filter((p) => last.pieces[p] > 0), hush = pieces.length + 1, end = hush + 1, [step, setStep] = useState(calm ? end : 0), [encore, setEncore] = useState(false);
  const over = step >= end, win = last.place === 1, eye = SET_EYE[last.show][wide ? "wide" : "phone"], sound = useRef(play);
  useEffect(() => { sound.current = play; });
  useEffect(() => {
    if (step >= end) return;
    const id = window.setTimeout(() => setStep((n) => n + 1), step === 0 ? 1900 : step === hush ? 1500 : 760);
    return () => window.clearTimeout(id);
  }, [step, end, hush]);
  useEffect(() => { if (step === 0) return; if (step < hush) sound.current("tick"); else if (step === end) sound.current(win ? "fanfare" : "evalGood"); }, [step, hush, end, win]);

  const her = theSeven(game).find((t) => t.id === last.pose.who) ?? theSeven(game)[0], now = pieces.slice(0, Math.max(0, step)).reduce((n, p) => n + last.pieces[p], 0), num = (n: number) => n.toLocaleString(locale), said = c.mentor[last.place as 1 | 2 | 3][last.day % c.mentor[last.place as 1 | 2 | 3].length];
  const firstWin = win && trophies(game).length === 1;
  const stats = [
    { id: "fans", icon: <IconFans size={22} />, text: c.fans(num(last.fans)) }, { id: "pose", icon: <IconHeart size={22} />, text: c.poseFans(givenName(her), num(last.pose.fans)) },
    { id: "hype", icon: <IconFlame size={22} />, text: c.hype(num(Math.round(last.hype))) }, { id: "fame", icon: <IconFame size={22} />, text: c.fame(num(last.fame)) }, { id: "pay", icon: <IconMoney size={22} />, text: c.pay(formatWon(last.pay, locale)) },
  ].filter((s) => (s.id !== "fame" || last.fame > 0) && (s.id !== "hype" || Math.round(last.hype) > 0));
  const photo = (
    <span className="relative block w-full overflow-hidden rounded-md border-[0.5rem] border-b-0 border-white bg-white shadow-[0_0.9rem_2rem_rgba(6,0,20,0.6)] lg:border-[0.7rem] lg:border-b-0">
      <span className="relative block aspect-[4/3.6] overflow-hidden bg-cover bg-center [container-type:size]" style={{ backgroundImage: `url(${smallBg(setOf(last.show))})` }}><i className="absolute inset-0" style={{ background: `linear-gradient(transparent 40%, ${look.a}aa)` }} /><PosePerson face={faceOf(her.look)} outfit={concept} pose={last.pose.expression} y={40} half="20cqh" loose /></span>
      <b className="block truncate py-1 text-center font-display text-lg font-normal leading-tight text-[#2a1636] lg:text-2xl">{givenName(her)} · {copy.show.expressions[last.pose.expression]}</b>
    </span>
  );

  return (
    <NightFrame testId="show-result" part={over ? "place" : "board"} data-place={last.place} data-show={last.show} data-score={last.score} label={c.title} className="flex flex-col bg-[#160a30] lg:block">
      <div className="absolute inset-x-0 top-0 h-[46%] lg:inset-0 lg:h-auto">
        <Painting name={setOf(last.show)} x={wide ? 0.32 : eye[0]} y={eye[1]} zoom={wide ? 1.12 : 1.05}>{SET_LAMPS[last.show].map(([x, y, r, tone], i) => <Glow key={i} x={x} y={y} r={r} c={tone} a={over && win ? 0.8 : 0.5} d={(i * 0.8) % 4} />)}</Painting>
        <CeilingBeams colors={over && win ? [look.c, "#ffe9a0", pop[0]] : [look.c, "#ffffff", look.b]} n={wide ? 7 : 5} className={step === hush ? "opacity-30" : "transition-opacity duration-500"} />
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(20,8,48,0.5),transparent_28%,transparent_55%,#160a30)] lg:bg-[linear-gradient(90deg,transparent_38%,rgba(16,6,40,0.8)_64%)]" />
        <i aria-hidden="true" className={`absolute inset-0 bg-[#0c0424] transition-opacity duration-500 ${step === hush ? "opacity-60" : "opacity-0"}`} />
      </div>

      {/* The picture first; when the place is known, the seven. */}
      <div className="relative z-10 h-[37dvh] shrink-0 lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[48%]">
        <AnimatePresence>{over ? (
          <m.div key="seven" initial={calm ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className="absolute inset-0">
            {win ? <i aria-hidden="true" className="ms-softlight absolute left-1/2 top-[8%] block h-[88%] w-[90%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,226,122,0.5),transparent)] mix-blend-screen" /> : null}
            <Seven game={game} concept={concept} expression={win ? "excited" : "happy"} rows={win ? (wide ? lift(WIDE, 37) : lift(PHONE, 41)) : wide ? WIDE : PHONE} half={wide ? "min(13cqh, 7.6cqw)" : "min(16.5cqh, 9cqw)"} loose="all" className="inset-x-0 bottom-0 top-[19%] lg:bottom-[4%] lg:top-[17%]" />
            {win ? <span className="ms-trophyup absolute bottom-[-2%] left-1/2 z-10 block h-[40%] -translate-x-1/2 lg:bottom-[5%] lg:h-[37%]" style={{ animationDelay: "0.25s", translate: "-50% 0" }}><i className="ms-softlight absolute -inset-x-[24%] -inset-y-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,240,170,0.8),transparent)]" /><span className="ms-float relative block h-full"><Trophy show={last.show} shine className="h-full drop-shadow-[0_0.6rem_1rem_rgba(6,0,20,0.5)]" /></span></span> : <HeartsUp n={9} tones={[pop[0], pop[1 % pop.length], "#fff"]} className="inset-x-[6%] bottom-[14%] h-1" />}
            <Fans step={4} tones={fanTones(game)} size={wide ? "3.6rem" : "1.9rem"} dark="#120722" calm={false} className="!bottom-[-1rem] lg:!bottom-[-1.6rem]" />
          </m.div>
        ) : null}</AnimatePresence>
        <m.div aria-hidden={over} initial={calm ? false : { opacity: 0, scale: 1.5, rotate: 8 }} animate={over ? { opacity: 1, scale: 0.36, rotate: -8, x: wide ? "-47%" : "-96%", y: wide ? "54%" : "-30%" } : { opacity: 1, scale: 1, rotate: -3, x: 0, y: 0 }} transition={calm ? { duration: 0 } : SPRING.modal}
          className={`absolute left-1/2 top-[16%] w-[min(60vw,27dvh)] ${last.pose.viral && !over ? "lg:top-[20%]" : "lg:top-[15%]"} lg:w-[min(28rem,58dvh)] ${over ? "z-20 max-lg:hidden" : ""}`} style={{ marginLeft: wide ? "calc(min(28rem, 58dvh) / -2)" : "calc(min(60vw, 27dvh) / -2)" }}>
          {photo}
          {last.pose.viral && !over ? <m.span initial={calm ? false : { scale: 0, rotate: 20 }} animate={{ scale: 1, rotate: 7, transition: { ...SPRING.pop, delay: 0.6 } }} className="absolute -right-6 bottom-6 flex items-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-3 py-1 text-sm font-extrabold text-[#a3145c] lg:-right-10 lg:bottom-12 lg:text-xl"><IconHeart size={20} duo={false} /><CountUp value={last.pose.fans} delay={0.7} /></m.span> : null}
        </m.div>
        <header className="absolute inset-x-0 top-0 z-20 px-3 pt-3 text-center lg:px-6 lg:pt-4">
          {over ? <m.div key="place" role="status" initial={calm ? false : { scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: SPRING.pop }}><h1 className="font-display text-[2.3rem] font-normal leading-none [-webkit-text-stroke:0.4rem_#160c28] [paint-order:stroke_fill] lg:text-[4.2rem] short:text-[3.6rem]" style={{ color: MEDAL[last.place]?.[0] }}>{win ? c.won : c.place(last.place)}</h1>{firstWin ? <p className="mx-auto mt-1 w-fit rounded-full border-2 border-[#160c28] bg-[#e01b74] px-3 py-0.5 text-sm font-extrabold lg:text-lg">{c.firstWin}</p> : null}</m.div>
            : <h1 className="font-display text-2xl font-normal leading-tight [text-shadow:0_2px_0_#160c28,0_3px_10px_rgba(0,0,0,0.8)] lg:text-4xl">{copy.shows[last.show].name}</h1>}
          {last.pose.viral && !over ? <p className="mx-auto mt-0.5 max-w-[30rem] text-sm font-bold leading-snug [text-shadow:0_1px_4px_#000] max-lg:hidden lg:text-lg lg:leading-snug">{copy.show.viral(givenName(her))}</p> : null}
        </header>
      </div>
      {over && win ? <PaperRain colors={["#ffd45c", ...pop, "#ffffff"]} rain={14} n={150} className="z-20" /> : null}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:absolute lg:inset-y-0 lg:right-0 lg:w-[52%] lg:justify-center lg:gap-3 lg:px-6 lg:py-4">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden px-3 pb-3 lg:flex-none lg:gap-3 lg:overflow-visible lg:p-0">
          <Board last={last} now={over ? last.score : now} shown={pieces.slice(0, step)} over={over} hush={step === hush} name={groupOf(game)} concept={pop[0]} calm={calm} locale={locale} />
          <ul className="grid shrink-0 grid-cols-2 gap-1.5 lg:grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] lg:gap-2">
            {pieces.map((p, i) => { const on = step > i; return (
              <li key={p} data-testid={`show-piece-${p}`} data-points={last.pieces[p]} title={c.pieceHints[p]} className={`flex min-w-0 items-center gap-2 rounded-xl border-[3px] border-[#160c28] px-2 py-1 text-[#2a1636] transition-opacity duration-300 lg:flex-col lg:items-start lg:gap-0 lg:px-2.5 ${on ? "bg-[#fffaf0]" : "bg-[#fffaf0]/50 opacity-50"}`}>
                <b className="flex shrink-0 items-center gap-1.5 font-display text-xl font-normal leading-tight tabular-nums lg:text-2xl"><i className="block h-3.5 w-3.5 rounded-full border-2 border-[#160c28]" style={{ background: PIECE[p] }} />{on ? `+${last.pieces[p]}` : "?"}</b><span className="min-w-0 text-xs font-bold leading-tight lg:text-[0.86rem]">{c.pieces[p]}</span></li>
            ); })}
          </ul>
          {over ? (<>
            <m.ul initial={calm ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.3 } }} className="flex shrink-0 flex-wrap gap-1.5 lg:gap-2">{stats.map((s) => <li key={s.id} data-testid={`show-${s.id}`} className="flex items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-white px-2.5 py-1 text-[0.82rem] font-extrabold leading-tight text-[#2a1636] lg:px-3 lg:text-[0.98rem]"><span className="shrink-0 text-[#c2126a]">{s.icon}</span>{s.text}</li>)}</m.ul>
            <Mentor className="shrink-0">{said}</Mentor>
          </>) : null}
        </div>
        <div className="shrink-0 border-t-[3px] border-[#160c28] bg-[#2a1450] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:min-h-[4.4rem] lg:border-0 lg:bg-transparent lg:p-0">
          {over ? (
            <div className="grid grid-cols-2 gap-2 lg:gap-3">
              {win ? <button type="button" data-testid="show-encore" title={c.encoreHint} onClick={() => setEncore(true)} className={`${GO} !px-3 !text-base !text-[#2a1636] lg:!text-xl`} style={{ background: "#ffe27a" }}><IconMic size={24} />{c.encore}</button> : null}
              <button type="button" data-testid="show-result-done" onClick={() => { play("click"); setGame(closePromo(game)); }} className={`${GO} !px-3 !text-base lg:!text-xl ${win ? "" : "col-span-2"}`}>{c.done}<Arrow /></button>
            </div>
          ) : <button type="button" data-testid="show-result-skip" onClick={() => { play("click"); setStep(end); }} className={`${SKIP} w-full lg:ml-auto lg:w-fit`}><IconSkip size={18} />{getPromoExtra(locale).skip}</button>}
        </div>
      </div>
      {encore ? <Encore game={game} locale={locale} show={last.show} backup={last.backup} line={c.encoreLine[last.day % c.encoreLine.length]} onClose={() => setEncore(false)} /> : null}
    </NightFrame>
  );
}

/** The scoreboard of the show: three towers with a frame of bulbs. Ours is in the middle and is built with the colours of its parts. */
function Board({ last, now, shown, over, hush, name, concept, calm, locale }: { last: ShowRecord; now: number; shown: ShowPiece[]; over: boolean; hush: boolean; name: string; concept: string; calm: boolean; locale: Locale }) {
  const copy = getPromoCopy(locale), look = SLOT_LOOK[last.show], top = Math.max(last.score, ...last.rivals.map((r) => r.points)) * 1.06, high = (n: number) => `${((n / top) * 100).toFixed(1)}%`;
  const all = [last.score, ...last.rivals.map((r) => r.points)], placeOf = (n: number, i: number) => 1 + all.filter((x, k) => x > n || (x === n && k < i)).length, pose = over ? SHOW_PIECES.filter((p) => last.pieces[p] > 0) : shown;
  const tower = (r: { act: Parameters<typeof ActEmblem>[0]["act"]; points: number }, i: number) => { const place = placeOf(r.points, i + 1); return (
    <li key={r.act} data-testid="show-rival" data-act={r.act} className="relative flex min-w-0 flex-1 flex-col">
      <span className="relative block min-h-0 flex-1"><m.span initial={calm ? false : { scaleY: 0 }} animate={{ scaleY: 1, transition: { duration: 0.8, delay: 0.2 + i * 0.15 } }} className="absolute inset-x-[12%] bottom-0 block origin-bottom rounded-t-lg border-[3px] border-b-0 border-[#160c28] bg-[linear-gradient(#8d78c4,#4d3a86)]" style={{ height: high(r.points) }} />
        <span className="absolute inset-x-0 flex flex-col items-center" style={{ bottom: `calc(${high(r.points)} - 3.4rem)` }}><ActEmblem act={r.act} className="h-11 w-11 lg:h-12 lg:w-12" /></span>{over ? <Stamp place={place} calm={calm} at={high(r.points)} /> : null}</span>
      <span className="mt-1 block text-center text-white"><b className="block font-display text-xl font-normal leading-none tabular-nums lg:text-3xl">{r.points}</b><span className="block text-xs font-bold leading-tight lg:text-[0.92rem]">{copy.acts[r.act].name}</span></span>
    </li>
  ); };
  return (
    <section aria-label={copy.result.board} className="relative shrink-0 rounded-3xl border-4 border-[#160c28] p-2.5 shadow-[0_1rem_2.2rem_rgba(6,0,20,0.6)] lg:p-3.5" style={{ background: `linear-gradient(${look.hot}, ${look.a})` }}>
      <span aria-hidden="true" className="absolute inset-x-3 top-[0.18rem] flex justify-between">{range(18).map((i) => <i key={i} className="ms-twinkle block h-1.5 w-1.5 rounded-full bg-[#fff1b8] lg:h-2 lg:w-2" style={{ animationDelay: `${-(i % 3) * 0.6}s` }} />)}</span>
      <div className="relative overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(#1c0f42,#2f1a66)] px-2 pb-2 pt-1.5">
        <i aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.05)_0_1px,transparent_1px_5px)]" />
        <h2 className="relative text-center text-sm font-extrabold text-[#e8dcff] lg:text-lg">{copy.result.board}</h2>
        <ul className="relative mt-5 flex h-[clamp(7.6rem,21dvh,10.5rem)] gap-1 lg:mt-7 lg:h-[14.5rem] short:h-[12.4rem]">
          {last.rivals.slice(0, 1).map((r) => tower(r, 0))}
          <li data-testid="show-us" data-score={now} className="relative flex min-w-0 flex-[1.25] flex-col">
            <span className="relative block min-h-0 flex-1">
              <span className={`absolute inset-x-[8%] bottom-0 flex h-full flex-col-reverse ${hush ? "ms-hush" : ""}`}>{pose.map((p) => <m.i key={p} initial={calm ? false : { scaleY: 0 }} animate={{ scaleY: 1, transition: { duration: 0.45, ease: "easeOut" } }} className="block shrink-0 origin-bottom border-x-[3px] border-t-[3px] border-[#160c28] last:rounded-t-lg" style={{ height: high(last.pieces[p]), background: `linear-gradient(90deg, #fff6, transparent 30%), ${PIECE[p]}` }} />)}</span>
              {over ? <Stamp place={last.place} calm={calm} big at={high(last.score)} /> : null}
            </span>
            <span className="mt-1 block text-center"><b className="block font-display text-3xl font-normal leading-none tabular-nums text-[#ffe27a] lg:text-5xl short:text-4xl">{hush ? <span className="ms-hush">? ? ?</span> : <CountUp value={now} instant={calm} duration={0.4} />}</b><span className="block truncate text-xs font-extrabold leading-tight lg:text-[1rem]" style={{ color: `color-mix(in srgb, ${concept} 40%, #fff)` }}>{name}</span></span>
          </li>
          {last.rivals.slice(1).map((r) => tower(r, 1))}
        </ul>
      </div>
    </section>
  );
}
const Stamp = ({ place, calm, big = false, at }: { place: number; calm: boolean; big?: boolean; at: string }) => <m.span initial={calm ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0, transition: { ...SPRING.pop, delay: big ? 0 : 0.15 } }} className="absolute left-1/2 z-10 block" style={{ bottom: `calc(${at} - ${big ? "1.9rem" : "0.6rem"})`, marginLeft: big ? "-1.6rem" : "-1.1rem" }}><Medal place={place} className={big ? "h-[3.2rem] w-[3.2rem]" : "h-9 w-9"} /></m.span>;
