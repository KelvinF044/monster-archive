"use client";

import { useState } from "react";
import type { Event, MemberCatalog } from "@/lib/editorial/data";
import type { Celebration } from "@/lib/editorial/birthdays";
import type { Locale } from "@/lib/i18n/config";
import { calendarDays, displayDate, occursOn } from "@/lib/editorial/model";
import { editorialCopy } from "@/lib/editorial/copy";
import { eventVisual } from "./EventVisual";
import EventRow from "./EventRow";
import CelebrationCard from "./CelebrationCard";

/** Phone calendar: a compact month grid with colored dots; tapping a day lists that day's events below. */
export default function MobileCalendar({ month, events, celebrations, members, locale, today }: {
  month: string;
  events: Event[];
  celebrations: Celebration[];
  members: MemberCatalog[];
  locale: Locale;
  today: string;
}) {
  const c = editorialCopy(locale);
  const pt = locale === "pt-BR";
  const days = calendarDays(month);
  const firstBusy = days.find(day => day && (events.some(e => occursOn(e, day)) || celebrations.some(x => x.date === day)));
  const [selected, setSelected] = useState<string | null>(today.startsWith(month) ? today : firstBusy ?? null);
  const dayEvents = selected ? events.filter(e => occursOn(e, selected)) : [];
  const dayCelebrations = selected ? celebrations.filter(x => x.date === selected) : [];

  return <div>
    <div className="grid grid-cols-7 px-2 pb-1">
      {c.days.map(day => <div key={day} className="py-1 text-center text-[10px] font-bold uppercase tracking-wider text-zinc-400">{day.slice(0, 3)}</div>)}
    </div>
    <div className="grid grid-cols-7 gap-1 px-2 pb-3">
      {days.map((day, index) => {
        if (!day) return <div key={`blank-${index}`} />;
        const matches = events.filter(e => occursOn(e, day));
        const party = celebrations.some(x => x.date === day);
        const dots = [...new Set(matches.map(e => eventVisual(e.category).dot))].slice(0, 3);
        const isToday = day === today, isSelected = day === selected;
        const count = matches.length + (party ? 1 : 0);
        return <button
          key={day}
          type="button"
          onClick={() => setSelected(day)}
          aria-pressed={isSelected}
          aria-current={isToday ? "date" : undefined}
          aria-label={`${displayDate(day, locale)}${count ? ` · ${count} ${pt ? (count > 1 ? "itens" : "item") : (count > 1 ? "items" : "item")}` : ""}`}
          className={`flex aspect-square min-h-11 flex-col items-center justify-center gap-1 rounded-xl text-sm font-bold transition ${isSelected ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-900/40" : isToday ? "bg-violet-500/15 text-violet-100 ring-1 ring-inset ring-violet-300/50" : count ? "bg-white/[0.05] text-white" : "text-zinc-400"}`}
        >
          <span className="leading-none tabular-nums">{Number(day.slice(-2))}</span>
          <span className="flex h-1.5 items-center gap-0.5">
            {dots.map(dot => <span key={dot} className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-white" : dot}`} />)}
            {party && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-white" : "bg-hot"}`} />}
          </span>
        </button>;
      })}
    </div>
    <div className="border-t border-white/10 p-3" aria-live="polite">
      {selected ? <>
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-zinc-400">{displayDate(selected, locale)}</p>
        {dayEvents.length + dayCelebrations.length ? <div className="space-y-2">
          {dayCelebrations.map(item => <CelebrationCard key={item.slug} item={item} members={members} locale={locale} calendar />)}
          {dayEvents.map(event => <EventRow key={event.id} event={event} locale={locale} />)}
        </div> : <p className="px-1 py-3 text-sm text-zinc-400">{pt ? "Nada marcado neste dia." : "Nothing scheduled on this day."}</p>}
      </> : <p className="px-1 py-3 text-sm text-zinc-400">{pt ? "Toque em um dia para ver os eventos." : "Tap a day to see its events."}</p>}
    </div>
  </div>;
}
