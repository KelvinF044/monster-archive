import type { CSSProperties, ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { hypeName } from "../../content/launch-copy";
import { getP5Copy } from "../../content/p5-copy";
import type { SceneLine } from "../../content/phase1-scenes";
import { sceneText } from "../../content/scene-text";
import { dateOf, type GameState } from "../../engine";
import { launchOf } from "../../launch";
import { HAND } from "../../memories/hand";
import { sceneEffects } from "../../plot";
import { Bust, rollOf } from "../../screens/scene/body";
import { GainChip, gainsOf } from "../../screens/scene/gains";
import { getP5ExtraCopy } from "../p5-extra-copy";
import { sceneMonthStart, type Page, type presentIn } from "./pages";
import Picture from "./Picture";

/** Ruled paper with the red line of a school notebook. */
export const RULED: CSSProperties = { backgroundColor: "#fffaf0", backgroundImage: "linear-gradient(90deg, transparent 2.35rem, rgba(224,60,110,0.45) 2.35rem 2.48rem, transparent 2.48rem), repeating-linear-gradient(transparent 0 1.93rem, rgba(90,120,210,0.28) 1.93rem 2rem)" };
const BLANK: CSSProperties = { backgroundColor: "#fffaf0", backgroundImage: "radial-gradient(rgba(120,90,170,0.3) 1.1px, transparent 1.5px)", backgroundSize: "1.4rem 1.4rem" };
const say = (day: number, locale: Locale, o: Intl.DateTimeFormatOptions) => dateOf(day).toLocaleDateString(locale, { ...o, timeZone: "UTC" });

/** The page on the left: the picture of the place, stuck with tape. */
export function PictureLeaf({ page, people, locale }: { page: Page; people: ReturnType<typeof presentIn>; locale: Locale }) {
  if (!page.done) return <BlankLeaf page={page} locale={locale} />;
  return (
    <div className="relative h-full w-full p-3 lg:p-7" style={BLANK}>
      <div className="relative h-full w-full -rotate-[0.8deg] border-[0.45rem] border-white shadow-[0_0.5rem_1.4rem_rgba(60,20,60,0.4)] lg:border-[0.8rem]"><Picture done={page.done} people={people} /></div>
      {["-left-1 top-1 -rotate-[38deg]", "-right-1 top-1 rotate-[36deg]"].map((at, i) => <i key={at} aria-hidden="true" className={`absolute h-6 w-20 opacity-85 shadow-sm lg:h-9 lg:w-32 ${at}`} style={{ background: ["#ff8fc4", "#8bd8ff"][i], backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 0.4rem, transparent 0.4rem 0.8rem)" }} />)}
    </div>
  );
}

/** The page on the right: the day, what was answered, what came of it and who was there. */
export function StoryLeaf({ game, page, people, locale, onAgain }: { game: GameState; page: Page; people: ReturnType<typeof presentIn>; locale: Locale; onAgain: () => void }) {
  const c = getP5Copy(locale).diary, x = getP5ExtraCopy(locale);
  if (!page.done) return <Ahead page={page} locale={locale} empty={!game.plot?.done.length && page.month === "2023-01"} />;
  const d = page.done, text = sceneText(game, d, locale), roll = rollOf(game, d, text.guest), choice = d.choice === undefined ? null : text.choices?.[d.choice];
  const all = choice?.after[d.version ?? 0] ?? choice?.after[0] ?? text.lines.slice(-3), three = all.slice(0, 3);
  // Three lines when they are short: everything fits in the page.
  const after = three.reduce((n, l) => n + l[1].length, 0) < 135 ? three : three.slice(choice ? 0 : 1).slice(0, 2), gains = d.choice === undefined ? [] : gainsOf(sceneEffects(d)?.[d.choice], locale, d.day > (launchOf(game)?.day ?? Infinity) ? hypeName(locale, game) : undefined);
  return (
    <div className="relative flex min-h-full flex-col px-3 pb-4 pt-4 text-[#2f1a4a] lg:h-full lg:overflow-y-auto lg:pb-7 lg:pl-[3.6rem] lg:pr-9 lg:pt-7" style={{ ...RULED, backgroundAttachment: "local" }}>
      <p className="w-fit -rotate-1 rounded-md border-2 border-[#c2185b] px-2.5 py-0.5 text-[0.8rem] font-extrabold uppercase tracking-wide text-[#b0124f] max-lg:ml-9 lg:text-lg">{say(d.day, locale, { day: "numeric", month: "long", year: "numeric" })}</p>
      <h3 className={`${HAND} mt-1.5 text-[2.3rem] leading-[0.95] max-lg:ml-9 lg:mt-3 lg:text-[4rem]`}>{text.title}</h3>

      {text.lines[0][0] === "narrator" ? <p className="mt-1.5 text-[0.95rem] font-medium leading-snug text-[#4c3566] max-lg:ml-9 lg:mt-3 lg:text-[1.25rem]">{text.lines[0][1]}</p> : null}
      {choice ? (
        <div className="mt-3 max-lg:ml-9 lg:mt-6">
          <p className="text-[0.82rem] font-extrabold text-[#6a4a86] lg:text-lg">{c.chose}</p>
          <p className="mt-0.5"><b className={`${HAND} box-decoration-clone bg-[linear-gradient(transparent_18%,#ffe27a_18%_88%,transparent_88%)] px-1.5 text-[1.75rem] leading-[1.12] lg:text-[2.7rem]`}>{choice.label}</b></p>
          <ul className="mt-2 flex flex-wrap gap-1.5 lg:mt-3 lg:gap-2">{gains.map((g) => <li key={g.key}><GainChip gain={g} locale={locale} /></li>)}</ul>
        </div>
      ) : <p className={`${HAND} mt-3 text-[1.5rem] leading-tight text-[#6a4a86] max-lg:ml-9 lg:mt-6 lg:text-[2.2rem]`}>{x.book.noChoice}</p>}

      <div className="mt-3.5 grid gap-2 lg:mt-6 lg:gap-3">
        {after.map((l, i) => <Quote key={i} line={l} who={roll.of(l[0])} expression={people.find((p) => p.body.key === roll.of(l[0])?.key)?.expression} />)}
      </div>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4 max-lg:contents lg:pt-6">
        <div className="max-lg:mb-3 max-lg:mt-4">
          <p className="text-[0.82rem] font-extrabold text-[#6a4a86] lg:text-lg">{x.diary.with}</p>
          <ul className="mt-1 flex flex-wrap gap-1.5 lg:gap-2.5">{people.map((p) => (
            <li key={p.body.key} title={p.gone ? x.book.left : undefined} className="flex items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-white pr-2.5 text-[0.8rem] font-bold lg:pr-4 lg:text-lg">
              <Bust body={p.body} expression={p.expression} half={30} className="h-9 w-9 rounded-full bg-[linear-gradient(#ffd3e6,#cdb8ff)] lg:h-12 lg:w-12" />{p.body.name}{p.gone ? <span className="sr-only"> ({x.book.left})</span> : null}
            </li>
          ))}</ul>
        </div>
        <div className="pointer-events-none sticky bottom-0 z-10 -mx-3 -mb-4 mt-auto flex justify-end px-3 pb-3 pt-9 max-lg:bg-[linear-gradient(transparent,#fffaf0_45%)] lg:absolute lg:bottom-auto lg:right-9 lg:top-6 lg:m-0 lg:p-0">
          <button type="button" data-testid="diary-again" onClick={onAgain} className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-5 text-base font-extrabold text-white shadow-[0_3px_0_#160c28] outline-offset-2 hover:bg-[#f02a86] focus-visible:outline-[3px] focus-visible:outline-[#160c28] active:translate-y-0.5 lg:min-h-14 lg:px-7 lg:text-xl"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 lg:h-6 lg:w-6"><path d="M7 4.500v15l12.500-7.500Z" fill="currentColor" stroke="currentColor" strokeWidth="2.400" strokeLinejoin="round" /></svg>{c.again}</button>
        </div>
      </div>
    </div>
  );
}

function Quote({ line: [who, text], who: body, expression }: { line: SceneLine; who: ReturnType<ReturnType<typeof rollOf>["of"]>; expression?: Parameters<typeof Bust>[0]["expression"] }) {
  if (!body) return <p className={`text-[0.95rem] font-medium italic leading-snug text-[#4c3566] max-lg:pl-9 lg:text-[1.3rem] ${who === "news" ? "not-italic" : ""}`}>{text}</p>;
  return (
    <p className="flex items-start gap-2 lg:gap-3">
      <Bust body={body} expression={expression} half={29} className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#160c28] bg-[linear-gradient(#ffe0ee,#d8c6ff)] lg:-ml-2 lg:h-16 lg:w-16" />
      <span className="min-w-0 rounded-2xl rounded-tl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-[0.95rem] font-semibold leading-snug lg:px-5 lg:py-2.5 lg:text-[1.3rem]"><b className="block text-[0.78rem] leading-tight lg:text-base" style={{ color: body.tag }}>{body.name}</b>{text}</span>
    </p>
  );
}

const monthName = (page: Page, locale: Locale) => { const s = say(sceneMonthStart(page.month), locale, { month: "long" }); return s[0].toUpperCase() + s.slice(1); };
/** A month that waits: the pencil already drew the frame. */
const BlankLeaf = ({ page, locale }: { page: Page; locale: Locale }) => (
  <div className="relative h-full w-full p-3 lg:p-7" style={BLANK}>
    <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className="h-full w-full" fill="none" stroke="#9a86b8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <rect x="22" y="20" width="356" height="280" rx="6" strokeDasharray="12 10" />
      <g opacity="0.75">{SKETCH[Number(page.month.slice(5)) % SKETCH.length]}</g>
    </svg>
    <span className={`${HAND} absolute bottom-[19%] left-1/2 -translate-x-1/2 -rotate-2 text-[1.7rem] leading-none text-[#6a4a86] lg:bottom-[13%] lg:text-[3rem]`}>{monthName(page, locale)}</span>
    <svg viewBox="0 0 120 120" aria-hidden="true" className="ms-breathe absolute bottom-[4%] right-[4%] w-16 lg:w-28" strokeLinejoin="round"><path d="M22 98l8-28L84 16l20 20L50 90Z" fill="#ffc83d" stroke="#160c28" strokeWidth="5" /><path d="M84 16l20 20 8-8c5-5 5-10 0-15l-5-5c-5-5-10-5-15 0Z" fill="#ff7ab8" stroke="#160c28" strokeWidth="5" /><path d="M22 98l8-28 20 20Z" fill="#ffe9c9" stroke="#160c28" strokeWidth="5" /><path d="M22 98l4-13 9 9Z" fill="#160c28" /></svg>
  </div>
);
/** Pencil drawings for the months that did not come yet: a stage, a house on the hills, a window with rain, a road. */
const SKETCH: ReactNode[] = [
  <g key="stage"><path d="M60 230h280M90 230v-26h220v26M120 204c0-70 40-110 80-110s80 40 80 110" /><path d="M200 94V60M150 106l-20-34M250 106l20-34" /><circle cx="200" cy="160" r="16" /><path d="M200 176v28M184 188h32" /></g>,
  <g key="hills"><path d="M236 92c-14 0-20-18-6-24 0-20 28-26 36-10 14-8 30 4 24 18 12 6 6 16-6 16ZM92 78c-9 0-13-12-4-16 0-13 18-17 24-7 9-5 20 3 16 12 8 4 4 11-4 11Z" /><path d="M50 230c50-50 100-50 150-8s100 34 150-14M90 230v-60l34-26 34 26v50M112 226v-26h22v24" /></g>,
  <g key="rain"><rect x="110" y="60" width="180" height="150" rx="8" /><path d="M200 60v150M110 135h180" /><path d="M136 82l-8 20M166 90l-8 20M230 80l-8 20M262 92l-8 20M140 156l-8 20M176 160l-8 20M236 158l-8 20M268 162l-8 20" /></g>,
  <g key="road"><path d="M60 230C150 230 120 150 200 150S260 80 340 80" strokeWidth="5" /><path d="M334 46l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2Z" /><path d="M70 196v-40h40v40M86 156v-18h26" /></g>,
];
function Ahead({ page, locale, empty }: { page: Page & { ahead?: boolean }; locale: Locale; empty: boolean }) {
  const c = getP5Copy(locale).diary, x = getP5ExtraCopy(locale), ahead = !page.done && page.ahead;
  return (
    <div className="flex min-h-full flex-col items-start px-3 pb-6 pt-6 text-[#2f1a4a] lg:h-full lg:justify-center lg:pb-10 lg:pl-[3.6rem] lg:pr-9" style={RULED}>
      <h3 className={`${HAND} text-[2.4rem] leading-none text-[#6a4a86] max-lg:ml-9 lg:text-[4.4rem]`}>{empty ? c.empty : ahead ? c.ahead : x.diary.month}</h3>
      <p className={`${HAND} mt-3 text-[1.5rem] leading-tight text-[#6a4a86] max-lg:ml-9 lg:mt-5 lg:text-[2.3rem]`}>{ahead ? x.book.soon : x.book.blankPast}</p>
    </div>
  );
}
