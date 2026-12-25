import { useEffect, useRef } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { NewsView } from "../../content/bm-news";
import { dateOf, dayOf } from "../../engine";
import type { P5ExtraCopy } from "../p5-extra-copy";
import Broadcast, { themeOf } from "./Broadcast";
import { Star } from "./Room";

/** Every piece of news kept, newest first, one box of the shelf for each month. A tap puts it on. */
export default function Shelf({ list, unseen, waits, waitsLabel, open, locale, x, real, onOpen }: { list: NewsView[]; unseen: Set<string>; /** Watched, and our group did not choose an idea yet. */ waits: Set<string>; waitsLabel: string; open?: string; locale: Locale; x: P5ExtraCopy; real: string; onOpen: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = box.current, on = root?.querySelector<HTMLElement>("[aria-current=true]");
    if (!root || !on) return;
    const left = on.offsetLeft - 12, right = on.offsetLeft + on.offsetWidth + 12;
    if (left < root.scrollLeft || right > root.scrollLeft + root.clientWidth) root.scrollTo({ left: Math.max(0, left - 40), behavior: "smooth" });
  }, [open]);
  const months = [...new Set(list.map((v) => v.date.slice(0, 7)))];
  return (
    <section aria-label={x.news.archive} className="relative z-10 shrink-0 border-t-[5px] border-[#160c28] bg-[linear-gradient(#7c4a2d,#53291a)] pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-0.6rem_1.6rem_rgba(10,2,30,0.5)] lg:pb-3">
      <div className="flex items-baseline justify-between gap-3 px-3 pb-1 pt-1.5 lg:px-6 lg:pt-2.5">
        <h3 className="shrink-0 font-display text-base font-normal tracking-wide text-[#ffe9c4] lg:text-2xl">{x.news.archive}{unseen.size ? <span className="ml-2 rounded-full bg-[#ffe27a] px-2 py-0.5 align-middle font-sans text-xs font-extrabold tracking-normal text-[#4a2400] lg:text-sm">{x.tv.unseen(unseen.size)}</span> : null}</h3>
        <p className="min-w-0 text-right text-[0.7rem] font-medium leading-tight text-[#ffe3cc] lg:text-base">{real}</p>
      </div>
      <div ref={box} className="relative flex gap-2.5 overflow-x-auto overscroll-x-contain px-3 pb-1.5 [scrollbar-color:#d99a6c_transparent] [scrollbar-width:thin] lg:gap-4 lg:px-6">
        {months.map((month) => (
          <div key={month} role="group" aria-label={monthName(month, locale)} className="flex shrink-0 gap-2 rounded-xl border-[3px] border-[#160c28] bg-[#3a1b12] p-1.5 shadow-[inset_0_0.4rem_0.8rem_rgba(0,0,0,0.5)] lg:gap-3 lg:p-2">
            <span aria-hidden="true" className="grid w-6 shrink-0 place-items-center rounded-md bg-[#ffe9c4] lg:w-9"><b className="font-display text-sm font-normal uppercase tracking-wider text-[#53291a] [writing-mode:vertical-rl] [transform:rotate(180deg)] lg:text-xl">{monthName(month, locale, true)}</b></span>
            {list.filter((v) => v.date.startsWith(month)).map((v) => {
              const on = v.id === open, fresh = unseen.has(v.id);
              return (
                <button key={v.id} type="button" data-testid="news-item" data-id={v.id} data-new={fresh || undefined} aria-current={on} onClick={() => onOpen(v.id)}
                  aria-label={`${dayName(v.date, locale)}. ${v.headline}${fresh ? `. ${x.news.unread}` : waits.has(v.id) ? `. ${waitsLabel}` : ""}`}
                  className={`relative flex w-[7.6rem] flex-col rounded-lg border-[3px] text-left outline-offset-2 transition-transform focus-visible:outline-[3px] focus-visible:outline-white lg:w-[12.4rem] ${on ? "-translate-y-0.5 border-[#ffe27a] bg-[#fff6dd]" : "border-[#160c28] bg-[#f3dfc0] hover:-translate-y-1"}`}>
                  <span className="relative block h-[3.1rem] w-full overflow-hidden rounded-t-[0.3rem] lg:h-[5.4rem]"><Broadcast theme={themeOf(v.id)} still /><b className="absolute bottom-0.5 left-0.5 rounded bg-[#160c28]/90 px-1.5 text-[0.7rem] leading-[1.15rem] text-white lg:text-sm">{dayName(v.date, locale)}</b></span>
                  <span className="line-clamp-2 min-h-[2.05rem] px-1.5 py-0.5 text-[0.72rem] font-bold leading-[1.2] text-[#3a1b12] lg:min-h-[3.1rem] lg:px-2.5 lg:py-1.5 lg:text-[1.02rem]">{v.headline}</span>
                  {fresh ? <span aria-hidden="true" className="ms-badge absolute -right-2 -top-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[#160c28] bg-[#e01b74] text-white lg:h-8 lg:w-8"><Star className="h-3.5 w-3.5 lg:h-5 lg:w-5" /></span> : waits.has(v.id) ? <span aria-hidden="true" className="ms-badge absolute -right-2 -top-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[#160c28] bg-[#ffe27a] text-sm font-black text-[#160c28] lg:h-8 lg:w-8 lg:text-lg">?</span> : null}
                </button>
              );
            })}
          </div>
        ))}
        {/* An empty archive is a shelf that waits. */}
        {list.length ? null : <div className="flex gap-2.5 lg:gap-4">{[0, 1, 2, 3, 4].map((i) => <span key={i} aria-hidden="true" className="block h-[5.4rem] w-[7.6rem] rounded-lg border-[3px] border-dashed border-[#d99a6c]/70 bg-[#3a1b12] lg:h-[8.8rem] lg:w-[12.4rem]" />)}</div>}
      </div>
    </section>
  );
}

const say = (date: string, locale: Locale, o: Intl.DateTimeFormatOptions) => dateOf(dayOf(date)).toLocaleDateString(locale, { ...o, timeZone: "UTC" });
const monthName = (month: string, locale: Locale, short = false) => (short ? say(`${month}-01`, locale, { month: "short" }).replace(".", "") : say(`${month}-01`, locale, { month: "long", year: "numeric" }));
export const dayName = (date: string, locale: Locale) => say(date, locale, { day: "numeric", month: "short" }).replace(/ de /g, " ").replace(".", "");
export const longDay = (date: string, locale: Locale) => say(date, locale, { day: "numeric", month: "long", year: "numeric" });
