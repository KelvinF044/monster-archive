"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFacilitiesCopy, HARMONY_LEVELS, harmonyLevel, type HarmonyLevel } from "../content/facilities-copy";
import { traitsRevealed, type GameState, type Trainee } from "../engine";
import CountUp from "../fx/CountUp";
import { IconCheck, IconFame, IconFlame, IconHeart, IconHelp, IconMood, IconScribble, IconSparkle, IconTrainees, IconVan, IconRest, type IconComponent } from "../icons";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { harmonyBonus, harmonyOf, knownPairs, type GroupSession } from "../routine";
import { givenName } from "../stage/cast";
import { colourOf, roomUrl } from "./look";
import { fill } from "./scene-lines";
import { getSheetCopy } from "./sheet-copy";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

type Pair = GroupSession["pairs"][number];
const UP_ICONS: IconComponent[] = [IconTrainees, IconSparkle, IconHeart, IconMood];
const DOWN_ICONS: IconComponent[] = [IconRest, IconFlame, IconScribble, IconVan];

/** How well they work together: the threads of sound, the level, and who gets along with whom. */
export default function Harmony({ game, locale, onClose, onOpen }: { game: GameState; locale: Locale; onClose: () => void; onOpen: (s: Sheet) => void }) {
  const f = getFacilitiesCopy(locale), c = f.harmony, x = getSheetCopy(locale);
  const value = harmonyOf(game), level = harmonyLevel(value);
  const { pairs, hidden } = knownPairs(game);
  const [focus, setFocus] = useState<{ a: string; b?: string } | null>(null);
  const people = game.trainees;
  const lit = (p: Pair) => !focus || (focus.b ? p.a === focus.a && p.b === focus.b : p.a === focus.a || p.b === focus.a);
  const shown = pairs.filter(lit);
  const find = (id: string) => people.find((t) => t.id === id)!;

  return (
    <SheetFrame id="harmony" label={c.title} onClose={onClose}>
      <div aria-hidden="true" className="absolute inset-0 scale-105 bg-cover bg-center blur-[4px]" style={{ backgroundImage: roomUrl("rest-night") }} />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_22%,rgba(30,10,70,0.55),rgba(9,4,24,0.93)_70%)]" />
      <SheetHead title={c.title} hint={c.hint} onClose={onClose} />
      <div className="relative min-h-0 flex-1 overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))] lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-8 lg:overflow-hidden lg:px-6 lg:pb-5">
        <div className="lg:flex lg:min-h-0 lg:min-w-0 lg:flex-col lg:justify-between">
          <div className="relative h-52 overflow-hidden lg:h-auto lg:min-h-40 lg:flex-1" data-testid="harmony-meter">
            <Threads people={people} value={value} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <b className="font-display font-normal text-7xl leading-none text-white [text-shadow:0_0_1.4rem_rgba(9,4,24,0.95),0_2px_8px_#090418] lg:text-8xl"><CountUp value={Math.round(value)} duration={0.9} /></b>
            </div>
          </div>
          <div className="px-3 text-center lg:px-0">
            <p data-testid="harmony-level" className="font-display text-3xl leading-tight text-white lg:text-4xl">{c.levels[level].name}</p>
            <p className="mx-auto mt-0.5 max-w-[26rem] text-balance text-sm text-zinc-200 lg:text-base">{c.levels[level].line}</p>
            <Track value={value} level={level} names={(id) => c.levels[id].name} />
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#fff2a8] px-4 py-1.5 text-sm font-bold text-[#4a3200]"><IconFame size={17} />{fill(c.bonus, { n: harmonyBonus(game).toLocaleString(locale, { maximumFractionDigits: 1 }) })}</span>
          </div>
          <div className="mt-4 hidden grid-cols-2 gap-3 lg:grid"><Reasons title={c.upTitle} list={c.up} icons={UP_ICONS} good /><Reasons title={c.downTitle} list={c.down} icons={DOWN_ICONS} /></div>
        </div>

        <div className="mt-5 px-3 lg:mt-0 lg:flex lg:min-h-0 lg:min-w-0 lg:flex-col lg:px-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-normal text-xl text-white lg:text-2xl">{c.chemistryTitle}</h3>
            {hidden ? <span className="flex items-center gap-1.5 rounded-full border border-dashed border-white/40 px-3 py-1 text-xs font-semibold text-zinc-100"><IconHelp size={15} duo={false} />{x.secret(hidden)}</span> : null}
          </div>
          <PeopleMap people={people} pairs={pairs} focus={focus} lit={lit} day={game.day} onFocus={setFocus} hiddenText={c.chemistryHidden} />
          <ul className="-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-2 pt-1 [scrollbar-width:none] lg:mx-0 lg:px-0" data-testid="harmony-pairs">
            <AnimatePresence initial={false}>
              {shown.map((p) => {
                const ok = p.kind === "click";
                return (
                  <m.li key={p.a + p.b} layout="position" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: SPRING.layout }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="w-[16.5rem] shrink-0 snap-start">
                    <button type="button" onClick={() => setFocus(focus?.b === p.b && focus.a === p.a ? null : { a: p.a, b: p.b })} className={`flex min-h-[5.4rem] w-full items-center gap-2.5 rounded-2xl p-2.5 text-left ${ok ? "bg-[#ffe1ee] text-[#6d0c3b]" : "bg-[#ffeccb] text-[#5e3300]"}`}>
                      <span className="relative flex shrink-0"><Portrait look={find(p.a).look} title={find(p.a).name} className="h-12 w-12 rounded-full border-2 border-white bg-violet-200" /><Portrait look={find(p.b).look} title={find(p.b).name} className="-ml-3.5 h-12 w-12 rounded-full border-2 border-white bg-violet-200" /></span>
                      <span className="min-w-0 flex-1 text-[0.8rem] leading-snug"><b className={`mb-0.5 flex items-center gap-1 text-[0.8rem] ${ok ? "text-[#c2145f]" : "text-[#a85600]"}`}>{ok ? <IconHeart size={15} /> : <IconScribble size={16} />}{ok ? c.clickBadge : c.clashBadge}</b>{c.chemistry[p.id]}</span>
                    </button>
                  </m.li>
                );
              })}
            </AnimatePresence>
            {!shown.length ? <li className="flex min-h-[5.4rem] w-full items-center gap-3 rounded-2xl border border-dashed border-white/35 bg-black/30 px-4 text-sm text-zinc-200"><IconHelp size={26} className="shrink-0 text-[#fff2a8]" />{c.chemistryHidden}</li> : null}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2 lg:hidden"><Reasons title={c.upTitle} list={c.up} icons={UP_ICONS} good /><Reasons title={c.downTitle} list={c.down} icons={DOWN_ICONS} /></div>
          <button type="button" data-testid="harmony-group" onClick={() => onOpen({ id: "group" })} className="mt-3 flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white hover:bg-[#ff4d9b]"><IconTrainees size={20} />{f.group.title}</button>
        </div>
      </div>
    </SheetFrame>
  );
}

const TILE = 400, STEPS = 48;
/** Each trainee's own thread: how far from the others it runs depends on the harmony. */
function threadPath(i: number, n: number, apart: number) {
  const cycles = 2 + Math.round(apart * ((i * 7) % 5));
  const height = 15 + apart * (((i * 13) % 17) - 4), phase = apart * i * 1.9, lift = apart * ((i - (n - 1) / 2) / Math.max(1, n - 1)) * 62;
  let d = "";
  for (let k = 0; k <= STEPS * 2; k += 1) {
    const x = (k / STEPS) * TILE, a = (k / STEPS) * Math.PI * 2;
    const y = 50 + lift + Math.sin(a * cycles + phase) * height + apart * Math.sin(a * (cycles + 1 + (i % 3)) + i) * 5;
    d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
function Threads({ people, value }: { people: Trainee[]; value: number }) {
  const apart = Math.max(0, 1 - value / 88);
  return (
    <div aria-hidden="true" className="absolute inset-0 [mask-image:linear-gradient(90deg,transparent,#000_12%_88%,transparent)]">
      {apart < 0.45 ? <Thread d={threadPath(0, 1, 0)} colour="#fff" width={26} opacity={(0.45 - apart) * 0.35} seconds={9} /> : null}
      {people.map((t, i) => <Thread key={t.id} d={threadPath(i, people.length, apart)} colour={colourOf(i)} width={3} opacity={0.95} seconds={9 + apart * ((i * 5) % 9)} />)}
      {apart < 0.45 ? <Thread d={threadPath(0, 1, 0)} colour="#fff" width={2.5} opacity={0.9} seconds={9} /> : null}
    </div>
  );
}
function Thread({ d, colour, width, opacity, seconds }: { d: string; colour: string; width: number; opacity: number; seconds: number }) {
  return (
    <span className="ms-thread" style={{ animationDuration: `${seconds}s`, opacity }}>
      <svg viewBox={`0 0 ${TILE * 2} 100`} preserveAspectRatio="none"><path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>
    </span>
  );
}

/** The five levels, one stop each, and where the group is now. */
function Track({ value, level, names }: { value: number; level: HarmonyLevel; names: (id: HarmonyLevel) => string }) {
  return (
    <div className="relative mx-auto mt-4 h-9 max-w-[30rem]">
      <i aria-hidden="true" className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-white/15"><i className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#8b5cf6,#ff5fa2_70%,#fff2a8)]" style={{ transform: `scaleX(${Math.min(1, value / 100)})` }} /></i>
      {HARMONY_LEVELS.map(({ id, from }) => {
        const got = value >= from, now = id === level;
        return (
          <span key={id} title={names(id)} className={`ms-level-dot absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 ${now ? "h-9 w-9 border-white bg-[#ff2e88] text-white" : got ? "h-6 w-6 border-white bg-[#8b5cf6] text-white" : "h-6 w-6 border-white/40 bg-[#1c1236] text-zinc-400"}`} style={{ left: `${Math.max(3.5, from)}%` }}>
            {now ? <IconHeart size={18} /> : got ? <IconCheck size={13} strokeWidth={3} /> : <i className="h-1.5 w-1.5 rounded-full bg-current" />}
          </span>
        );
      })}
    </div>
  );
}

function Reasons({ title, list, icons, good = false }: { title: string; list: string[]; icons: IconComponent[]; good?: boolean }) {
  return (
    <section className={`rounded-2xl p-3 ${good ? "bg-emerald-400/12" : "bg-orange-400/12"}`}>
      <h4 className={`text-[0.85rem] font-bold ${good ? "text-emerald-200" : "text-orange-200"}`}>{title}</h4>
      <ul className="mt-2 space-y-2">
        {list.map((text, i) => { const Icon = icons[i % icons.length]; return <li key={text} className="flex items-start gap-2 text-[0.78rem] leading-snug text-zinc-100"><Icon size={17} className={`mt-px shrink-0 ${good ? "text-emerald-300" : "text-orange-300"}`} />{text}</li>; })}
      </ul>
    </section>
  );
}

/** Where each face stands, in % of the map: an oval, starting at the top. */
const placeOf = (i: number, n: number) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (n % 2 ? 0 : Math.PI / n); return { x: 50 + Math.cos(a) * 40, y: 47 + Math.sin(a) * 36 }; };

/** Everybody in a circle. A soft line for a pair that clicks, a scribble for one that clashes, a question for who is still a mystery. */
function PeopleMap({ people, pairs, focus, lit, day, onFocus, hiddenText }: {
  people: Trainee[]; pairs: Pair[]; focus: { a: string; b?: string } | null; lit: (p: Pair) => boolean; day: number; onFocus: (f: { a: string; b?: string } | null) => void; hiddenText: string;
}) {
  const at = new Map(people.map((t, i) => [t.id, placeOf(i, people.length)]));
  const busy = pairs.length > 7 && !focus;
  return (
    <div className="relative my-2 h-80 lg:h-auto lg:min-h-0 lg:flex-1" data-testid="harmony-map">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
        {pairs.map((p) => {
          const a = at.get(p.a)!, b = at.get(p.b)!, on = lit(p), ok = p.kind === "click";
          return (
            <g key={p.a + p.b} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={!on ? 0.12 : busy ? (ok ? 0.75 : 0.5) : 1}>
              {ok ? <path d={curve(a, b)} stroke="#ff5fa2" strokeOpacity="0.3" strokeWidth="10" vectorEffect="non-scaling-stroke" /> : null}
              <path d={ok ? curve(a, b) : scribble(a, b)} stroke={ok ? "#ff8fc0" : "#ffb648"} strokeWidth={ok ? 3 : 2.5} vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>
      {pairs.filter((p) => lit(p) && !busy).map((p) => {
        const mid = middle(at.get(p.a)!, at.get(p.b)!), ok = p.kind === "click";
        return <i key={p.a + p.b} aria-hidden="true" className={`absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white ${ok ? "bg-[#ff2e88] text-white" : "bg-[#ffb648] text-[#4a2800]"}`} style={{ left: `${mid.x}%`, top: `${mid.y}%` }}>{ok ? <IconHeart size={15} duo={false} /> : <IconScribble size={16} />}</i>;
      })}
      {people.map((t, i) => {
        const { x, y } = at.get(t.id)!, known = traitsRevealed(t, day), on = focus?.a === t.id || focus?.b === t.id;
        return (
          <button key={t.id} type="button" data-testid={`harmony-who-${t.id}`} aria-pressed={on} aria-label={known ? t.name : `${t.name}. ${hiddenText}`} title={known ? t.name : hiddenText} onClick={() => onFocus(focus?.a === t.id && !focus.b ? null : { a: t.id })}
            className="absolute flex w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center lg:w-20" style={{ left: `${x}%`, top: `${y}%` }}>
            <span className="ms-float relative block" style={{ "--d": i * 1.3 } as CSSProperties}>
              <span className={`block h-14 w-14 overflow-hidden rounded-full border-[3px] bg-[#2a1a52] transition-transform lg:h-16 lg:w-16 ${on ? "scale-110" : ""} ${known ? "" : "border-dashed"}`} style={{ borderColor: known ? colourOf(i) : "rgba(255,255,255,0.6)" }}>
                <Portrait look={t.look} className={`h-full w-full ${known ? "" : "opacity-50 grayscale"}`} />
              </span>
              {known ? null : <b aria-hidden="true" className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[#fff2a8] text-sm font-black text-[#4a3200]">?</b>}
            </span>
            <span className={`mt-0.5 max-w-full truncate rounded-full px-2 text-xs font-semibold leading-5 ${on ? "bg-white text-violet-950" : "bg-black/60 text-white"}`}>{givenName(t)}</span>
          </button>
        );
      })}
    </div>
  );
}

type P = { x: number; y: number };
const bend = (a: P, b: P): P => ({ x: (a.x + b.x) / 2 + (50 - (a.x + b.x) / 2) * 0.35, y: (a.y + b.y) / 2 + (47 - (a.y + b.y) / 2) * 0.35 });
const curve = (a: P, b: P) => { const c = bend(a, b); return `M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`; };
const on = (a: P, b: P, t: number): P => { const c = bend(a, b), u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; };
const middle = (a: P, b: P) => on(a, b, 0.5);
/** The same line drawn by a nervous hand. */
function scribble(a: P, b: P) {
  const len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(6, Math.round(len / 4)), nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
  let d = `M${a.x} ${a.y}`;
  for (let i = 1; i < n; i += 1) { const p = on(a, b, i / n), s = i % 2 ? 1.3 : -1.3; d += `L${(p.x + nx * s).toFixed(2)} ${(p.y + ny * s).toFixed(2)}`; }
  return `${d}L${b.x} ${b.y}`;
}
