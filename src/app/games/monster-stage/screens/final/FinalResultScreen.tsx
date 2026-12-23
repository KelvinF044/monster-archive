import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Fans } from "../../agency/fans";
import { finalComment, getP5Copy } from "../../content/p5-copy";
import { DEBUT_SIZE, type GameState } from "../../engine";
import type { Expression } from "../../expressions";
import { FINAL_WEIGHT, afterFinal, lastFinal, type FinalEntry, type FinalRecord } from "../../final";
import Confetti from "../../fx/Confetti";
import CountUp from "../../fx/CountUp";
import { IconFlame, IconSkip } from "../../icons";
import { EASE, SPRING } from "../../motion-tokens";
import { getPhase1Copy } from "../../phase1-copy";
import { shortName } from "../../phone";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";
import { ownSongView } from "../../stage/own-song";
import SingleCover from "../../stage/SingleCover";
import { BodyArt, reachOf, type Body } from "../scene/body";
import Company, { type Standing } from "../scene/Company";
import Place from "../scene/Place";
import { Board, Climb, FELT, JUDGES, LINE, Panel, TONE, platesOf } from "./night";

/** Seconds of each moment: she walks into the light, the plates go up, the number lands, and (fast mode) the next one. */
const SLOW = { plates: 0.85, told: 1.75 }, FAST = { plates: 0.25, told: 0.75, next: 1500 };

/**
 * The longest minute of the game (package P5): one trainee at a time in the light, from the last place to the first,
 * four plates, her comment, and the group climbing to the debut line; then the song, then the decision. A tap finishes
 * the moment, the next one goes on; fast mode goes on by itself. Nothing is decided here: it reads the record.
 */
export default function FinalResultScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const last = lastFinal(game);
  return last ? <Night game={game} last={last} locale={locale} onDone={() => setGame(afterFinal(game))} /> : null;
}

function Night({ game, last, locale, onDone }: { game: GameState; last: FinalRecord; locale: Locale; onDone: () => void }) {
  const c = getP5Copy(locale).final, x = getP5ExtraCopy(locale).final, { play } = useSfx();
  const n = last.entries.length, order = [...last.entries].reverse(), SONG = n, END = n + 1;
  const [at, setAt] = useState(0), [told, setTold] = useState(-1), [fast, setFast] = useState(false), [skipped, setSkipped] = useState(false);
  const known = told >= at, time = fast ? FAST : SLOW, box = useRef<HTMLElement>(null), over = useRef(false);

  const top = order.filter((e) => e.place <= DEBUT_SIZE), rough = top.reduce((sum, e) => sum + e.score, 0) / DEBUT_SIZE;
  // Each solo is worth its part of the average on the screen, so the climb ends exactly in the numbers of the verdict.
  const worth = (e: FinalEntry) => (e.place <= DEBUT_SIZE ? ((e.score / DEBUT_SIZE) * FINAL_WEIGHT.solo * last.solo) / Math.max(1, rough) : 0);
  const done = known ? at + 1 : at, points = done > SONG ? last.average : order.slice(0, Math.min(done, n)).reduce((sum, e) => sum + worth(e), 0);
  const entry = at < n ? order[at] : null, gain = entry ? worth(entry) : last.average - last.solo * FINAL_WEIGHT.solo;

  // The number lands: how it feels depends on it.
  useEffect(() => {
    if (known) return;
    const id = window.setTimeout(() => {
      setTold(at);
      play(at === END ? (last.passed ? "fanfare" : "evalBad") : at === SONG ? "reveal" : entry && ["S", "SS", "A"].includes(entry.grade) ? "rankHigh" : "stamp");
    }, (at === END ? (fast ? 0.9 : 1.9) : time.told) * 1000);
    return () => window.clearTimeout(id);
  }, [at, known, time.told, fast, play, last.passed, entry, SONG, END]);
  useEffect(() => {
    if (!fast || !known || at >= END) return;
    const id = window.setTimeout(() => setAt(at + 1), FAST.next);
    return () => window.clearTimeout(id);
  }, [fast, known, at, END]);

  const next = () => { if (at >= END) return known ? undefined : setTold(at); if (known) setAt(at + 1); else setTold(at); };
  const skip = () => { setSkipped(true); setTold(END); setAt(END); play(last.passed ? "fanfare" : "evalBad"); };
  const leave = () => { if (over.current) return; over.current = true; onDone(); };
  const act = useRef(next);
  useEffect(() => { act.current = next; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const on = document.activeElement as HTMLElement | null;
      if (on && on !== document.body && !box.current?.contains(on) && !on.contains(box.current)) return;
      if (e.key === "ArrowRight" || ((e.key === "Enter" || e.key === " ") && !on?.closest("button, a, input"))) { e.preventDefault(); act.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const verdict = at === END && known, passed = verdict && last.passed, tones = fanTones(game) ?? ANY_LIGHT;
  const judge = entry ? JUDGES.find((j) => j.type === entry.type)! : null;
  const label = at + 1 < n ? x.nextOne : at + 1 === n ? x.song : x.total;
  const spoken = verdict ? `${last.passed ? c.passed : c.failed}. ${c.average}: ${last.average}, ${last.grade}.` : at === SONG ? (known ? `${c.songScore}: ${last.song.score}, ${last.song.grade}` : x.nowSong) : entry ? (known ? `${entry.name}: ${entry.score}, ${entry.grade}. ${judge!.name}: ${finalComment(locale, entry, shortName(entry.name))}` : `${x.calls} ${entry.name}`) : x.hold;

  return (
    <section ref={box} data-testid="final-result" data-passed={last.passed} data-at={at} className="relative min-h-0 flex-1 overflow-hidden bg-[#120c24] text-white supports-[overflow:clip]:overflow-clip">
      <Hall at={at} n={n} gold={passed || (known && entry?.place === 1)} warm={verdict && !last.passed} />
      <p className="sr-only" aria-live="polite">{spoken}</p>

      <div className="absolute inset-0 flex flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:gap-4 lg:p-6">
        <header className="relative z-20 flex items-center justify-between gap-2">
          <h1 className="min-w-0 rounded-xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 px-3 py-1.5 font-display text-lg font-normal leading-tight tracking-wide shadow-[0_3px_0_#160c28] lg:px-6 lg:py-2.5 lg:text-3xl">{verdict ? c.resultTitle : c.title}</h1>
          {at < END ? (
            <span className="flex shrink-0 gap-1.5 lg:gap-3">
              <button type="button" data-testid="final-fast" aria-pressed={fast} onClick={() => setFast(!fast)} className={`flex h-11 items-center gap-1 rounded-full border-[3px] border-[#160c28] px-3 text-xs font-extrabold shadow-[0_3px_0_#160c28] lg:h-14 lg:gap-2 lg:px-6 lg:text-lg ${fast ? "bg-[#ffe27a] text-[#26123d]" : "bg-[#1b0f33]/92 hover:bg-[#3a2266]"}`}><IconFlame size="1.25em" duo={false} />{x.fast}</button>
              <button type="button" data-testid="final-skip" onClick={skip} aria-label={x.skip} className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#1b0f33]/92 px-3 text-lg font-extrabold shadow-[0_3px_0_#160c28] hover:bg-[#3a2266] lg:h-14 lg:px-6"><IconSkip size="1.2em" duo={false} /><span className="max-lg:hidden">{x.skip}</span></button>
            </span>
          ) : null}
        </header>

        {at === END ? (verdict ? <Verdict last={last} locale={locale} instant={skipped} tones={tones} onDone={leave} /> : <Hush text={x.hold} onNext={next} label={x.tap} />) : (
          <div className="relative flex min-h-0 flex-1 flex-col gap-2 lg:flex-row lg:gap-5">
            <div className="relative z-20 shrink-0 max-lg:order-2"><Board entries={last.entries} shown={Math.min(done, n)} current={entry?.id ?? null} locale={locale} /></div>
            <div className="relative z-20 shrink-0 max-lg:order-1 lg:order-3"><Climb points={points} over={points >= LINE} gain={known ? gain : 0} locale={locale} instant={false} /></div>

            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col max-lg:order-3">
              <div className="relative min-h-0 flex-1">
                <AnimatePresence>
                  {entry ? <Solo key={entry.id} entry={entry} known={known} locale={locale} /> : <Song key="song" game={game} last={last} known={known} locale={locale} tones={tones} />}
                </AnimatePresence>
                <Panel key={at} plates={platesOf(entry ? entry.score : last.song.score, (entry?.line ?? 1) + at)} wait={known && told === at ? 0 : time.plates} speaker={known ? entry?.type : undefined} className="absolute inset-x-[-0.75rem] bottom-0 z-10 h-[min(34%,9.5rem)] lg:inset-x-[4%] lg:h-[34%]" />
              </div>
              <Say judge={known ? judge : null} title={at === SONG ? c.song : null} next={known ? label : x.tap}>
                {known ? (entry ? finalComment(locale, entry, shortName(entry.name)) : `${c.soloAverage}: ${last.solo} · ${c.songScore}: ${last.song.score}. ${x.sum}.`) : entry ? `${x.calls} ${entry.name}.` : `${x.nowSong}.`}
              </Say>
              <button type="button" data-testid="final-reveal-next" onClick={next} aria-label={known ? label : x.tap} className="absolute inset-x-[-0.75rem] bottom-[-0.75rem] top-0 z-10 cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_4px_#ffe27a]" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** The old hall at night: the painting, and the lamp that only looks at whoever was called. It goes dark before each answer. */
function Hall({ at, n, gold, warm }: { at: number; n: number; gold?: boolean; warm: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <Place id={at >= n && !warm ? "showcase" : "hall"} air={warm ? ["warm"] : ["night"]} />
      <i className="absolute inset-0 transition-opacity duration-1000" style={{ background: "radial-gradient(70% 62% at 50% 42%, transparent, rgba(10,4,28,0.86))", opacity: warm ? 0.45 : gold ? 0.5 : 0.95 }} />
      <span className="absolute inset-0 mx-auto w-full overflow-hidden lg:left-[5rem] lg:w-[60%]">
        <i className="ms-beam absolute -top-[6%] left-1/2 -ml-[42%] h-[104%] w-[84%] origin-top [animation-duration:13s] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]" style={{ background: `linear-gradient(${gold ? "rgba(255,214,107,0.8)" : warm ? "rgba(255,190,130,0.55)" : "rgba(226,236,255,0.62)"}, transparent 86%)` }} />
      </span>
    </div>
  );
}

const cutout = (e: { id: string; name: string; face: number }): Body => ({ key: e.id, name: e.name, face: e.face, tag: "#d81b78" });

/** She walks into the light, waits, and hears it. */
function Solo({ entry: e, known, locale }: { entry: FinalEntry; known: boolean; locale: Locale }) {
  const p = getPhase1Copy(locale), body = cutout(e), face: Expression = known ? (e.place === 1 ? "excited" : FELT[e.grade]) : "normal";
  return (
    <m.div aria-hidden="true" initial={{ opacity: 0, x: "34%" }} animate={{ opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE.out } }} exit={{ opacity: 0, x: "-34%", transition: { duration: 0.35, ease: EASE.in } }} className="absolute inset-0 [container-type:size]">
      <span className="absolute block" style={{ "--h": "min(17.5cqh, 21cqw)", left: "50%", top: `max(36cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))` } as CSSProperties}>
        <span key={known ? "told" : "waits"} className={`block ${known ? "ms-stepup" : "ms-breathe"}`}>
          <BodyArt body={body} expression={face} marks={known} />
        </span>
      </span>
      {/* Her name, and the number that lands beside her. */}
      <span className="absolute left-0 top-[2cqh] z-20 max-w-[58%] lg:left-[2%] lg:top-[6cqh]">
        <b className="block w-fit max-w-full -rotate-2 rounded-xl border-[3px] border-[#160c28] bg-[#d81b78] px-3 py-1 font-display text-xl font-normal leading-tight tracking-wide shadow-[0_3px_0_#160c28] lg:px-6 lg:py-2 lg:text-[2.4rem]">{e.name}</b>
        <span className="mt-1.5 inline-block rounded-full border-2 border-[#160c28] bg-white px-3 py-0.5 text-xs font-extrabold text-[#26123d] lg:mt-3 lg:px-5 lg:py-1 lg:text-xl">{p.types[e.type]}</span>
      </span>
      {known ? <Score score={e.score} grade={e.grade} place={p.place(e.place)} /> : null}
    </m.div>
  );
}

function Score({ score, grade, place }: { score: number; grade: FinalEntry["grade"]; place?: string }) {
  return (
    <m.span initial={{ opacity: 0, scale: 2.4, rotate: 16 }} animate={{ opacity: 1, scale: 1, rotate: 5, transition: SPRING.pop }} className="absolute right-0 top-[2cqh] z-20 grid h-[7rem] w-[7rem] place-content-center rounded-full border-[4px] border-[#160c28] text-center text-[#26123d] shadow-[0_5px_0_#160c28] lg:right-[3%] lg:top-[7cqh] lg:h-[14rem] lg:w-[14rem] lg:border-[6px]" style={{ background: TONE[grade] }}>
      <b className="font-display text-[3.3rem] font-normal leading-[0.9] tabular-nums lg:text-[6.6rem]">{score}</b>
      <span className="font-display text-xl font-normal leading-tight lg:text-[2.2rem]">{grade}{place ? <span className="ml-2 font-sans text-sm font-extrabold lg:text-xl">{place}</span> : null}</span>
    </m.span>
  );
}
/** The three who sang, on the stage of the showcase, with the cover of their song. */
function Song({ game, last, known, locale, tones }: { game: GameState; last: FinalRecord; known: boolean; locale: Locale; tones: readonly [string, string, string] }) {
  const view = ownSongView(game, locale), trio = last.song.trio.flatMap((id) => last.entries.find((e) => e.id === id) ?? []);
  return (
    <m.div aria-hidden="true" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.6, ease: EASE.out } }} exit={{ opacity: 0 }} className="absolute inset-0 [container-type:size]">
      {[0, 1, 2].map((i) => <i key={i} className="ms-beam absolute -top-[10%] h-[110%] w-[34%] origin-top [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]" style={{ left: `${i * 33}%`, background: `linear-gradient(${tones[i]}99, transparent 82%)`, animationDelay: `${-i * 3}s` }} />)}
      {trio.map((e, i) => {
        const body = cutout(e), star = i === trio.length - 1, x = trio.length === 1 ? 50 : trio.length === 2 ? [32, 68][i] : [20, 80, 50][i];
        return <span key={e.id} className="absolute block" style={{ "--h": star ? "min(15.5cqh, 16cqw)" : "min(12.5cqh, 13cqw)", left: `${x}cqw`, top: `max(${star ? 42 : 40}cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))`, zIndex: star ? 2 : 1 } as CSSProperties}><span className="ms-live-sing block" style={{ "--d": i } as CSSProperties}><BodyArt body={body} expression={known ? (last.song.grade === "D" ? "tired" : star ? "excited" : "happy") : "happy"} /></span></span>;
      })}
      {view ? (
        <span className="absolute left-0 top-[2cqh] z-20 flex max-w-[64%] items-center gap-2 rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 p-1.5 pr-3 shadow-[0_3px_0_#160c28] lg:left-[2%] lg:top-[5cqh] lg:max-w-[50%] lg:gap-4 lg:p-3 lg:pr-6">
          <SingleCover genre={view.style} theme={view.theme} title={view.title} group={view.group} faces={view.faces} className="w-14 shrink-0 rounded-lg lg:w-28" />
          <span className="min-w-0"><b className="block font-display text-lg font-normal leading-tight lg:text-[2rem]">{view.title}</b><span className="block text-xs font-bold text-[#ffc6de] lg:text-lg">{trio.map((e) => shortName(e.name)).join(", ")}</span></span>
        </span>
      ) : null}
      {known ? <Score score={last.song.score} grade={last.song.grade} /> : null}
    </m.div>
  );
}

/** The box of the words, same family as the scenes. The whole stage is the button; this only shows what a tap does. */
function Say({ judge, title, next, children }: { judge: (typeof JUDGES)[number] | null; title: string | null; next: string; children: ReactNode }) {
  const name = judge?.name ?? title, seat = judge ? JUDGES.indexOf(judge) : 0;
  return (
    <div aria-hidden="true" className="relative z-10 shrink-0">
      {name ? <span key={name} className={`ms-fade absolute -top-4 z-10 -rotate-1 rounded-xl border-[3px] border-[#160c28] px-3 py-0.5 font-display text-base font-normal leading-tight tracking-wide shadow-[0_3px_0_#160c28] lg:-top-6 lg:px-5 lg:py-1.5 lg:text-[1.6rem] ${["left-0 lg:left-[7%]", "left-[25%] lg:left-[28%]", "left-[47%] lg:left-[50%]", "right-0 lg:right-[8%]"][seat]}`} style={{ background: judge?.tone ?? "#d81b78" }}>{name}</span> : null}
      <div className="overflow-hidden rounded-[1.3rem] border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffeef4)] text-[#26123d] shadow-[0_5px_0_#160c28,0_18px_40px_rgba(5,0,20,0.6)] lg:rounded-[2rem] lg:border-4">
        <p className="min-h-[5.7rem] px-4 pb-8 pt-5 text-[1.02rem] font-semibold leading-snug lg:min-h-[8.4rem] lg:px-10 lg:pb-10 lg:pt-9 lg:text-[1.65rem]">{children}</p>
        <span className="absolute bottom-2 right-3 flex items-center gap-1.5 rounded-full bg-[#e01b74] px-3.5 py-1 text-xs font-extrabold text-white lg:bottom-4 lg:right-6 lg:px-6 lg:py-2 lg:text-lg">{next}<svg viewBox="0 0 16 20" className="w-2.5 lg:w-4"><path d="M2 2v16l12-8Z" fill="currentColor" /></svg></span>
      </div>
    </div>
  );
}

/** Two seconds in the dark: the notebooks close. */
function Hush({ text, onNext, label }: { text: string; onNext: () => void; label: string }) {
  return (
    <button type="button" data-testid="final-reveal-next" onClick={onNext} aria-label={label} className="relative flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-6 outline-none">
      <span className="flex gap-3 lg:gap-6">{JUDGES.map((j, i) => <m.span key={j.id} initial={{ rotateX: 0, y: 0 }} animate={{ y: [0, -8, 0], transition: { delay: 0.2 + i * 0.3, duration: 0.4 } }} className="block h-16 w-12 rounded-md border-[3px] border-[#160c28] shadow-[0_4px_0_#160c28] lg:h-32 lg:w-24 lg:rounded-xl lg:border-4" style={{ background: `linear-gradient(90deg, rgba(0,0,0,0.35) 14%, transparent 14%), ${j.tone}` }} />)}</span>
      <span className="ms-fade px-6 text-center font-display text-3xl font-normal leading-tight [text-shadow:0_3px_0_#160c28] lg:text-[4rem]">{text}</span>
    </button>
  );
}

/** The decision. Passed: gold, confetti and every lightstick. Not yet: the same people, a warm lamp, and how much was missing. */
function Verdict({ last, locale, instant, tones, onDone }: { last: FinalRecord; locale: Locale; instant: boolean; tones: readonly [string, string, string]; onDone: () => void }) {
  const c = getP5Copy(locale).final, x = getP5ExtraCopy(locale).final, ok = last.passed, away = Math.abs(last.average - LINE), top = last.entries.slice(0, DEBUT_SIZE);
  const [again, setAgain] = useState(0);
  useEffect(() => { if (!ok || again > 2) return; const id = window.setTimeout(() => setAgain(again + 1), 2400); return () => window.clearTimeout(id); }, [ok, again]);
  const parts = [[c.soloAverage, last.solo, "× 70%"], [c.songScore, last.song.score, "× 30%"]] as const;
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div aria-hidden="true" className={`absolute inset-x-[-0.75rem] top-[36%] lg:inset-x-[-1.5rem] ${ok ? "bottom-[11.5rem] lg:bottom-[7.5rem] lg:top-[29%] short:bottom-[6.5rem] short:top-[34%]" : "bottom-[4.5rem] lg:top-[33%] short:top-[36%]"}`}>
        <Company line people={top.map((e, i): Standing => ({ body: cutout(e), row: "back", speaks: false, lit: true, expression: ok ? (i % 3 === 1 ? "happy" : "excited") : i % 3 === 0 ? "sad" : i % 3 === 1 ? "normal" : "tired" }))} />
      </div>
      {ok ? <><Fans step={4} tones={tones} size="min(clamp(2.4rem,7dvh,4.8rem),10vw)" dark="#1a0c30" className="!bottom-[4.5rem] z-[3] lg:!bottom-[4.6rem]" /><Confetti key={again} originY={36} /></> : null}
      <i aria-hidden="true" className={`pointer-events-none absolute inset-x-[-1.5rem] bottom-[-1.5rem] ${ok ? "z-[2]" : "z-[3]"} ${ok ? "h-[11rem]" : "h-[8.5rem]"} bg-[linear-gradient(transparent,rgba(16,6,38,0.95)_45%)]`} />

      <div className="relative z-10 mx-auto w-full max-w-[62rem] text-center short:flex short:max-w-[60rem] short:flex-wrap short:items-center short:justify-center short:gap-x-6">
        <m.p initial={instant ? false : { opacity: 0, scale: ok ? 2.6 : 1.15 }} animate={{ opacity: 1, scale: 1, transition: ok ? { ...SPRING.pop, delay: 0.1 } : { duration: 0.9, ease: EASE.out } }} className={`mx-auto w-fit rounded-[1.4rem] border-[4px] border-[#160c28] px-6 py-1.5 font-display text-[clamp(3rem,15vw,8rem)] font-normal leading-none tracking-wide shadow-[0_6px_0_#160c28] lg:rounded-[2.4rem] lg:border-[6px] lg:px-14 lg:py-3 short:mx-0 short:rounded-[1.6rem] short:px-8 short:py-2 short:text-[4.4rem] ${ok ? "-rotate-2 bg-[linear-gradient(#fff3b8,#ffd23d)] text-[#8f0f4d] shadow-[0_6px_0_#160c28,0_0_6rem_rgba(255,210,90,0.7)]" : "bg-[linear-gradient(#fff3e4,#ffd9b8)] text-[#5a2a3a]"}`}>{ok ? c.passed : c.failed}</m.p>
        <div className="mx-auto mt-3 flex w-fit max-w-full items-stretch justify-center gap-1.5 lg:mt-5 lg:gap-4 short:mx-0 short:mt-0 short:gap-2.5">
          {parts.map(([label, value, weight]) => <span key={label} className="flex w-[7rem] flex-col justify-between rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/94 px-2 py-1.5 lg:w-[14rem] lg:px-4 lg:py-3 short:w-[10.5rem] short:px-3 short:py-1.5"><span className="text-[0.72rem] font-bold leading-tight text-[#ffc6de] lg:text-lg short:text-sm">{label}</span><b className="font-display text-3xl font-normal leading-none tabular-nums lg:mt-1 lg:text-[3.4rem] short:text-[2.4rem]">{value}<span className="ml-1.5 font-sans text-xs font-extrabold text-white/80 lg:text-lg">{weight}</span></b></span>)}
          <span data-testid="final-average" className="flex w-[7.4rem] flex-col justify-between rounded-2xl border-[3px] border-[#160c28] px-2 py-1.5 text-[#26123d] lg:w-[15rem] lg:px-4 lg:py-3 short:w-[10.5rem] short:px-3 short:py-1.5" style={{ background: TONE[last.grade] }}><span className="text-[0.72rem] font-extrabold leading-tight lg:text-lg short:text-sm">{c.average}</span><b className="font-display text-3xl font-normal leading-none lg:mt-1 lg:text-[3.4rem] short:text-[2.4rem]"><CountUp value={last.average} instant={instant} duration={0.9} /> {last.grade}</b></span>
        </div>
        <p className="mx-auto mt-2 max-w-[44ch] rounded-xl short:max-w-none bg-[#1b0f33]/80 px-3 py-1.5 text-sm font-bold leading-snug lg:mt-4 lg:px-6 lg:py-2.5 lg:text-xl short:mt-2.5 short:py-1.5 short:text-base">{ok ? x.passedLine(away) : x.failedLine(away)}</p>
      </div>
      <div className="relative z-10 mt-auto flex justify-center"><button type="button" autoFocus data-testid="final-result-next" onClick={onDone} className="min-h-14 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-10 text-lg font-extrabold text-white shadow-[0_4px_0_#160c28] outline-offset-4 hover:bg-[#f02a86] focus-visible:outline-4 focus-visible:outline-[#ffe27a] active:translate-y-1 active:shadow-none lg:min-h-16 lg:px-16 lg:text-2xl">{ok ? c.toLineup : c.toMentor}</button></div>
    </div>
  );
}
