"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getIdeasCopy, getNewsIdeas } from "../content/bm-ideas";
import { BM_NEWS, getBmNews, type NewsView } from "../content/bm-news";
import type { SceneLine } from "../content/phase1-scenes";
import { hypeName } from "../content/launch-copy";
import { getP5Copy } from "../content/p5-copy";
import type { GameState, Trainee } from "../engine";
import type { Expression } from "../expressions";
import { faceOf } from "../face";
import { IconHeart, IconMood } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { ideaDays, ideasTaken, newsCast, NEWS_MOOD, plotOf, seeNews, STARS, starsLit, takeIdea } from "../plot";
import type { Body } from "../screens/scene/body";
import { GainChip, gainsOf } from "../screens/scene/gains";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import Broadcast, { lightOf, PhoneSet, themeOf, TvSet } from "./news/Broadcast";
import Couch, { type Sitting } from "./news/Couch";
import Room, { hourOf, Star } from "./news/Room";
import Shelf, { longDay } from "./news/Shelf";
import { getP5ExtraCopy } from "./p5-extra-copy";
import SheetFrame, { SheetHead } from "./SheetFrame";

const MENTOR: Body = { key: "mentor", name: "Han Seol", art: "mentor", tag: "#8a4b00" };
/** What the news does to them before anybody speaks; everything else makes them happy. */
const MOOD: Record<string, [Expression, Expression]> = {
  "last-evaluation-teaser": ["sad", "normal"], "last-evaluation": ["normal", "sad"], "november-plan": ["normal", "happy"], "debut-date": ["normal", "excited"], pharita: ["happy", "happy"], rora: ["happy", "normal"], haram: ["happy", "excited"],
};
const faceFor = (id: string, i: number, line: SceneLine | undefined, speaks: boolean): Expression => {
  const base = (MOOD[id] ?? ["excited", "happy"])[i % 2];
  if (!speaks || !line) return base;
  if (/!/.test(line[1]) || /[A-ZÀ-Ý]{4,}/.test(line[1])) return "excited";
  if (/^\s*(\.\.\.|…)/.test(line[1])) return base === "excited" ? "normal" : base;
  return /\?/.test(line[1]) && base === "excited" ? "happy" : base;
};

/** Lines that need somebody who is not here are skipped; with one trainee she takes the lines of the other. */
function linesFor(locale: Locale, id: string, cast: Trainee[]): SceneLine[] {
  const raw = BM_NEWS.find((v) => v.id === id)?.text[locale].reaction ?? [], [t, o = t] = cast;
  return raw.filter(([who, line]) => (cast.length || (who !== "t" && who !== "o" && !/\{[no]\}/.test(line))) && !(cast.length === 1 && line.includes("{n}") && line.includes("{o}")))
    .map(([who, line]) => [who, line.replaceAll("{n}", t ? givenName(t) : "").replaceAll("{o}", o ? givenName(o) : "")]);
}

/** The office TV (or somebody's phone) with the BABYMONSTER news that already came out, and who watches it from the couch. */
export default function News({ game, setGame, locale, first, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; first?: string; onClose: () => void }) {
  const c = getP5Copy(locale).news, x = getP5ExtraCopy(locale), kept = plotOf(game).news, { play } = useSfx();
  const views = new Map(getBmNews(locale).map((v) => [v.id, v]));
  const list = kept.flatMap((n) => views.get(n.id) ?? []).sort((a, b) => b.date.localeCompare(a.date)), unseen = new Set(kept.filter((n) => !n.seen).map((n) => n.id));
  const [open, setOpen] = useState<string | undefined>(() => (first && kept.some((n) => n.id === first) ? first : (kept.find((n) => !n.seen) ?? kept.find((n) => ideaDays(game, n.id) !== null) ?? kept[0])?.id));
  /** 0: the news itself. After that, one line of the reaction each time. */
  const [step, setStep] = useState(0), [won, setWon] = useState<string | null>(null);
  const item = open ? views.get(open) : undefined;
  const cast = open ? newsCast(game, open) : game.trainees.slice(0, 2), lines = open ? linesFor(locale, open, cast) : [];
  if (open && !lines.length) lines.push(["mentor", x.tv.aloneLine]);
  // After the last line, what our group does with it: two ideas to choose from, or the one that was chosen.
  const words = getIdeasCopy(locale), taken = kept.find((n) => n.id === open)?.choice, left = open ? ideaDays(game, open) : null;
  const ideas = open && cast.length && (left !== null || taken !== undefined || unseen.has(open)) ? getNewsIdeas(locale, open, { n: givenName(cast[0]), o: cast[1] && givenName(cast[1]) }) : null;
  const last = lines.length + (ideas ? 1 : 0), asking = Boolean(ideas) && step === last, [lit, setLit] = useState<string | null>(null), hype = hypeName(locale, game);
  const line = step && !asking ? lines[step - 1] : undefined, ended = step >= last, next = list.find((v) => unseen.has(v.id) && v.id !== open);

  // Watched to the last line: the game hears about it once.
  const pay = () => { if (!open || !unseen.has(open)) return; if (cast.length) setWon(open); play("reveal"); setGame(seeNews(game, open)); };
  const go = () => {
    if (!ended) { setStep(step + 1); play("tick"); if (step + 1 >= lines.length) pay(); return; }
    if (next) return put(next.id);
    setStep(0); setWon(null); play("click");
  };
  const choose = (k: 0 | 1) => {
    if (!open || left === null) return;
    const after = takeIdea(game, open, k);
    if (starsLit(after) > starsLit(game)) setLit(open);
    play("stamp"); setWon(null); setGame(after);
  };
  const put = (id: string) => { setOpen(id); setStep(0); setWon(null); play("click"); };

  const theme = item ? themeOf(item.id) : "social", light = lightOf(theme), hour = hourOf(item?.id), Set_ = item?.screen === "phone" ? PhoneSet : TvSet;
  const sitting: Sitting[] = cast.map((t, i) => {
    const speaks = line?.[0] === (i ? "o" : "t") || (cast.length === 1 && line?.[0] === "o"), body: Body = { key: t.id, name: givenName(t), face: faceOf(t.look), tag: i ? "#7c3aed" : "#d81b78" };
    return { body, speaks, expression: won === open && !speaks ? "happy" : open ? faceFor(open, i, line, speaks) : i ? "happy" : "normal" };
  });
  const mentor = line?.[0] === "mentor" || !cast.length ? { body: MENTOR, expression: "normal" as const, speaks: line?.[0] === "mentor" } : null;
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [open]);

  return (
    <SheetFrame id="news" label={c.title} onClose={onClose}>
      <Room hour={hour} light={light} />
      <SheetHead title={c.title} onClose={onClose} />
      <div ref={scroller} className="relative z-[1] min-h-0 flex-1 overflow-y-auto overflow-x-hidden lg:overflow-visible">
        <div className="relative mx-auto flex h-full min-h-[25rem] w-full max-w-[112rem] flex-col lg:min-h-0 lg:flex-row lg:items-end">
          {/* What is on. */}
          <div className={`relative z-[2] mx-auto shrink-0 ${asking ? "max-lg:[@media(max-height:700px)]:hidden" : ""} ${item?.screen === "phone" ? "pt-2" : "pt-[3.2rem]"} lg:mx-0 lg:mb-0 lg:ml-[5.5vw] lg:pt-0 ${item?.screen === "phone" ? "w-[min(92vw,calc(74dvh-13rem))] lg:mb-[7dvh] lg:w-[min(46vw,80dvh)]" : "w-[min(86vw,calc(54dvh-8.500rem))] lg:w-[min(42vw,66dvh)]"}`}>
            <i aria-hidden="true" className="ms-tv absolute inset-[-22%] hidden rounded-full lg:block" style={{ background: `radial-gradient(closest-side, ${light}, transparent)` }} />
            <Set_ className={item?.screen === "phone" ? "lg:-rotate-2" : "[&>svg:last-child]:max-lg:hidden"}>
              {item ? (
                <span key={item.id} className="ms-turnon absolute inset-0">
                  <Broadcast theme={theme}>
                    <span className="absolute inset-x-0 bottom-0 block bg-[linear-gradient(transparent,rgba(14,4,34,0.9)_34%)] px-[4%] pb-[3.5%] pt-[11%]">
                      <span className="ms-rise mb-[1.5%] inline-flex items-center gap-1.5 rounded-md border-2 border-[#160c28] bg-[#ffe27a] px-2 text-[clamp(0.72rem,3.1cqw,1.15rem)] font-extrabold leading-[1.5] text-[#3a1b00]"><i aria-hidden="true" className="ms-reclight block h-[0.55em] w-[0.55em] rounded-full bg-[#d8102e]" />{longDay(item.date, locale)}</span>
                      <b data-testid="news-headline" className="ms-rise block font-display text-[clamp(1.15rem,6.3cqw,2.9rem)] font-normal leading-[1.08] tracking-wide text-white [animation-delay:0.12s] [text-shadow:0_2px_0_#160c28]">{item.headline}</b>
                    </span>
                  </Broadcast>
                </span>
              ) : <Waiting text={x.tv.waiting} />}
            </Set_>
            {item?.screen === "phone" ? null : <Cabinet />}
          </div>

          {/* Who watches, and what is said. */}
          <div className="relative flex min-h-0 flex-1 flex-col lg:h-full lg:pr-[2vw]">
            <div aria-live="polite" className="relative z-[4] mx-3 mt-2 flex min-h-[7rem] items-end justify-center lg:mx-0 lg:mt-[3dvh] lg:min-h-[13rem] lg:pl-[2vw]">
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={`${open}-${step}${asking && taken !== undefined ? "-done" : ""}`} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.pop }} exit={{ opacity: 0, transition: { duration: DUR.tap, ease: EASE.in } }} className="w-full">
                  {asking && ideas ? (
                    <Ideas ideas={ideas} words={words} taken={taken} left={left} lit={lit === open} stars={starsLit(game)} count={ideasTaken(game)} hype={hype} locale={locale} onChoose={choose} />
                  ) : line ? <Said line={line} people={sitting} /> : <Story item={item} empty={c.empty} />}
                </m.div>
              </AnimatePresence>
            </div>
            <div className="relative min-h-[8.500rem] flex-1">
              <Couch people={sitting} mentor={mentor} light={light}>
                <AnimatePresence>
                  {won && won === open ? (
                    <m.p key="won" data-testid="news-mood" role="status" initial={{ opacity: 0, y: 24, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { ...SPRING.pop, delay: 0.25 } }} exit={{ opacity: 0 }}
                      className="absolute inset-x-2 bottom-[5%] z-[5] lg:bottom-[34%] mx-auto flex w-fit items-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#b9f5c9] px-3.5 py-1.5 text-sm font-extrabold text-[#0b3d20] shadow-[0_3px_0_#160c28] lg:px-6 lg:py-2.5 lg:text-xl"><IconMood size="1.35em" duo={false} />{x.news.mood(NEWS_MOOD)}{[0, 1, 2].map((i) => <i key={i} aria-hidden="true" className="ms-floatup absolute bottom-full text-[#ff5fa2]" style={{ left: `${18 + i * 30}%`, animationDelay: `${i * 0.5}s` }}><IconHeart size={i === 1 ? 26 : 19} /></i>)}</m.p>
                  ) : null}
                </AnimatePresence>
              </Couch>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 shrink-0">
      {item ? (
        <div className="relative z-[11] flex shrink-0 items-center justify-between gap-2 bg-[linear-gradient(transparent,rgba(18,6,40,0.88)_55%)] px-3 pb-2 pt-1.5 lg:absolute lg:bottom-[calc(100%+0.9rem)] lg:right-[2.4vw] lg:justify-end lg:gap-4 lg:bg-none lg:p-0">
          <a data-testid="news-source" href={item.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-full border-2 border-white/60 bg-[#1b0f33]/90 px-3.5 text-[0.82rem] font-bold text-white outline-offset-2 hover:bg-[#3a2266] focus-visible:outline-[3px] focus-visible:outline-[#ffe27a] lg:min-h-12 lg:px-6 lg:text-lg">
            <span className="min-w-0 leading-tight">{c.source}: <span className="underline underline-offset-2">{item.outlet}</span></span><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 lg:h-5 lg:w-5" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M14 5h5v5M19 5l-9 9M10 6H6v12h12v-4" /></svg><span className="sr-only">({x.tv.opensTab})</span>
          </a>
          <button type="button" data-testid="news-next" onClick={go} hidden={asking && taken === undefined && !next} className={`inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-[#160c28] px-5 text-base font-extrabold shadow-[0_3px_0_#160c28] outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-white active:translate-y-0.5 lg:min-h-14 lg:px-9 lg:text-xl ${ended && !next ? "bg-white text-[#3a1450] hover:bg-[#ffe9f5]" : "bg-[#e01b74] text-white hover:bg-[#f02a86]"}`}>
            {ended && next ? <Star className="h-5 w-5 text-[#ffe27a]" /> : null}{ended ? (next ? x.tv.nextNews : x.news.again) : step === lines.length && ideas ? words.go : step === 0 && cast.length ? c.watch : x.news.next}
          </button>
        </div>
      ) : null}
        <Shelf list={list} unseen={unseen} waits={new Set(kept.filter((n) => ideaDays(game, n.id) !== null).map((n) => n.id))} waitsLabel={words.waits} open={open} locale={locale} x={x} real={c.real} onOpen={put} />
      </div>
    </SheetFrame>
  );
}

/** The news, on a card that came out of the screen. */
const Story = ({ item, empty }: { item?: NewsView; empty: string }) => (
  <div className="relative mx-auto max-w-[44rem] rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf2] px-4 py-2.5 text-[#26123d] shadow-[0_4px_0_#160c28] lg:rounded-[1.6rem] lg:px-7 lg:py-5">
    <p data-testid="news-body" className="text-[0.95rem] font-semibold leading-snug lg:text-[1.45rem]">{item ? item.body : empty}</p>
    {item?.note ? <p className="mt-1.5 w-fit rounded-lg bg-[#ffe27a] px-2.5 py-0.5 text-[0.8rem] font-bold leading-snug text-[#4a2a00] lg:text-lg">{item.note}</p> : null}
  </div>
);

/** What our group does with the news: two buttons with what each one gives and takes, or what came of the one chosen, and the stars. */
function Ideas({ ideas: { effects, ideas }, words, taken, left, lit, stars, count, hype, locale, onChoose }: { ideas: NonNullable<ReturnType<typeof getNewsIdeas>>; words: ReturnType<typeof getIdeasCopy>; taken?: 0 | 1; left: number | null; lit: boolean; stars: number; count: number; hype: string; locale: Locale; onChoose: (k: 0 | 1) => void }) {
  const chips = (k: 0 | 1) => <span className="mt-1.5 flex flex-wrap gap-1 lg:mt-2.5 lg:gap-1.5">{gainsOf(effects[k], locale, hype).map((g) => <GainChip key={g.key} gain={g} locale={locale} />)}</span>;
  return (
    <div data-testid="news-ideas" data-taken={taken} className="relative mx-auto max-w-[52rem] rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf2] px-3 py-2.5 text-[#26123d] shadow-[0_4px_0_#160c28] lg:rounded-[1.6rem] lg:px-6 lg:py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-[0.95rem] font-extrabold leading-snug text-[#a3125a] lg:text-[1.35rem]">{taken === undefined ? words.ask : words.did}</p>
        <span role="img" aria-label={words.stars(stars, STARS.all)} title={words.starHint(STARS.each, STARS.harmony)} className="flex gap-0.5 text-[#d9c9b4]">{Array.from({ length: STARS.all }, (_, i) => <Star key={i} className={`h-4 w-4 lg:h-6 lg:w-6 ${i < stars ? "text-[#f2a400]" : ""} ${lit && i === stars - 1 ? "ms-badge" : ""}`} />)}</span>
      </div>
      {taken === undefined ? (
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:mt-3 lg:gap-3">{ideas.map((idea, k) => (
          <button key={idea.label} type="button" data-testid={`news-idea-${k}`} onClick={() => onChoose(k as 0 | 1)} className={`rounded-2xl border-[3px] border-[#160c28] px-3 py-2 text-left shadow-[0_3px_0_#160c28] outline-offset-2 transition-transform hover:-translate-y-0.5 focus-visible:outline-[3px] focus-visible:outline-[#e01b74] active:translate-y-0.5 lg:px-4 lg:py-3 ${k ? "bg-[#dcd2ff] hover:bg-[#e8e0ff]" : "bg-[#ffd3e6] hover:bg-[#ffe2ef]"}`}>
            <b className="block text-base font-extrabold leading-tight lg:text-[1.35rem]">{idea.label}</b>{chips(k as 0 | 1)}
          </button>
        ))}</div>
      ) : (
        <div role="status" className="mt-1">
          <p className="text-base font-extrabold leading-tight lg:text-[1.35rem]">{ideas[taken].label}</p>
          <p data-testid="news-idea-after" className="mt-1 text-[0.95rem] font-semibold leading-snug lg:text-[1.3rem]">{ideas[taken].after}</p>
          {chips(taken)}
          {lit ? <p data-testid="news-star" className="mt-2 flex w-fit items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-3 py-1 text-sm font-extrabold lg:text-lg"><Star className="ms-badge h-5 w-5 text-[#e01b74]" />{words.star(STARS.harmony)}</p> : null}
        </div>
      )}
      <p className={`${taken === undefined ? "max-lg:[@media(max-height:700px)]:hidden" : ""} mt-1.5 text-xs font-semibold leading-snug text-[#6b4a63] lg:mt-2.5 lg:text-base`}>{taken === undefined && left !== null ? `${words.open(left)}. ` : ""}{count < STARS.each * STARS.all && !lit ? words.starHint(STARS.each, STARS.harmony) : ""}</p>
    </div>
  );
}

/** One line: the bubble of whoever speaks points at her; the narrator writes on the dark. */
function Said({ line: [who, text], people }: { line: SceneLine; people: Sitting[] }) {
  if (who === "narrator") return <p className="mx-auto max-w-[44rem] rounded-2xl border-2 border-white/25 bg-[#1b0f33]/92 px-4 py-3 text-center text-[0.98rem] font-medium italic leading-snug text-white lg:px-8 lg:py-5 lg:text-[1.5rem]">{text}</p>;
  const i = people.findIndex((p) => p.speaks), body = i < 0 ? MENTOR : people[i].body, at = i < 0 ? (people.length === 1 ? 74 : 50) : people.length === 1 ? 42 : 29 + i * 42;
  return (
    <div className={`relative w-fit max-w-[94%] rounded-[1.4rem] border-[3px] border-[#160c28] bg-white px-4 pb-3 pt-4 text-[#26123d] shadow-[0_4px_0_#160c28] lg:max-w-[88%] lg:rounded-[2rem] lg:px-8 lg:pb-6 lg:pt-8 ${at > 60 ? "ml-auto" : at < 45 ? "mr-auto" : "mx-auto"}`}>
      <b className="absolute -top-3.5 left-4 rounded-full border-2 border-[#160c28] px-3 text-[0.82rem] font-extrabold leading-[1.55] text-white lg:-top-5 lg:left-7 lg:px-5 lg:text-xl" style={{ background: body.tag }}>{body.name}</b>
      <p className="text-[1.02rem] font-bold leading-snug lg:text-[1.55rem]">{text}</p>
      <svg viewBox="0 0 40 30" aria-hidden="true" className={`absolute top-[calc(100%-4px)] h-5 w-7 lg:h-8 lg:w-11 ${at > 60 ? "right-[22%]" : at < 45 ? "left-[22%]" : "left-1/2 -translate-x-1/2"}`}><path d="M4 0C8 12 14 22 22 28 24 18 28 8 36 0Z" fill="#fff" stroke="#160c28" strokeWidth="4" strokeLinejoin="round" /><path d="M0 0H40V3H0Z" fill="#fff" /></svg>
    </div>
  );
}

/** Nothing on yet: the test pattern of our own TV, breathing. */
const Waiting = ({ text }: { text: string }) => (
  <Broadcast theme="reveal" still>
    <span className="absolute inset-0 grid place-items-center bg-[#1b0f4a]/80 [container-type:size]">
      <span className="flex h-full w-full" aria-hidden="true">{["#ff5f8f", "#ffb14a", "#ffe27a", "#5fe0b0", "#5fd4ff", "#a98bff"].map((c, i) => <i key={c} className="ms-softlight block h-full flex-1" style={{ background: c, animationDelay: `${-i * 0.5}s`, opacity: 0.6 }} />)}</span>
      <b className="absolute rounded-2xl border-[3px] border-[#160c28] bg-white px-5 py-2 font-display text-xl font-normal tracking-wide text-[#3a1450] lg:text-4xl">{text}</b>
    </span>
  </Broadcast>
);

/** Where the TV stands: a low cabinet with records, a plant and the cat of the bakery. PC only. */
const Cabinet = () => (
  <svg viewBox="0 0 640 86" aria-hidden="true" className="relative -mx-[9%] -mt-1 hidden w-[118%] max-w-none lg:block" strokeLinejoin="round">
    <path d="M10 4H630V26H10Z" fill="#c07a45" stroke="#160c28" strokeWidth="6" /><path d="M28 26H612V90H28Z" fill="#8f5230" stroke="#160c28" strokeWidth="6" /><path d="M214 26V90M426 26V90" stroke="#160c28" strokeWidth="6" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${46 + i * 12} ${40 + (i % 3) * 3}h9v50h-9Z`} fill={["#ff5f8f", "#ffe27a", "#5fd4ff", "#b394ff", "#fff2dd"][i % 5]} stroke="#160c28" strokeWidth="2.500" />)}
    <path d="M280 90c-4-30 14-40 40-40s46 10 42 40Z" fill="#2a1a2e" /><path d="M298 52l-4-14 14 8ZM342 52l4-14-14 8Z" fill="#2a1a2e" /><circle cx="310" cy="62" r="3.500" fill="#ffe27a" /><circle cx="330" cy="62" r="3.500" fill="#ffe27a" />
    <path d="M452 46h64v44h-64Z" fill="#ffd9a0" stroke="#160c28" strokeWidth="4" /><path d="M530 58h62v32h-62Z" fill="#7ad0c0" stroke="#160c28" strokeWidth="4" /><path d="M452 62h64" stroke="#160c28" strokeWidth="3" />
  </svg>
);
