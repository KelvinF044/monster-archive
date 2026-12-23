"use client";

import Link from "@/components/SiteLink";
import type { Event, MemberCatalog } from "@/lib/editorial/data";
import type { Celebration } from "@/lib/editorial/birthdays";
import { calendarDays, displayDate, editorialHref, localText, occursOn, shiftMonth, type Filters } from "@/lib/editorial/model";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { button, panel } from "./Shared";
import { EventCategory, eventVisual } from "./EventVisual";
import CelebrationCard from "./CelebrationCard";
import MobileCalendar from "./MobileCalendar";
import { calendarRange } from "@/lib/crawlers";
import { useLanguage } from "@/components/LanguageProvider";

function CalendarEvent({ event, compact }: { event: Event; compact: boolean }) {
  const { t } = useLanguage();
  const title = localText(event.title_pt, event.title_en, t);
  const visual = eventVisual(event.category);
  const status = event.event_status !== "confirmed" ? label(event.event_status, t) : "";
  return <Link href={`/schedule/${event.slug}`} className={`group block min-w-0 space-y-0.5 rounded-lg border focus-visible:outline-2 focus-visible:outline-purple-300 ${visual.surface} ${compact ? "px-2 py-1.5" : "p-2"}`}>
    <span className="block text-[11px] leading-tight"><EventCategory category={event.category}/></span>
    <span className="block wrap-break-word text-xs font-bold leading-snug group-hover:underline">{title}</span>
    {status && <span className="block text-[11px] leading-tight text-zinc-300">{status}</span>}
  </Link>;
}

export default function Calendar({ f, events, celebrations, members, today }: {
  f: Filters;
  events: Event[];
  celebrations: Celebration[];
  members: MemberCatalog[];
  today: string;
}) {
  const { t } = useLanguage();
  const c = editorialCopy(t);
  const range = calendarRange(new Date(today));
  const month = new Intl.DateTimeFormat(t.tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(f.month + "-01T00:00:00Z"));
  return <section className={panel + " mb-8 overflow-hidden rounded-3xl"} aria-label={c.calendar}>
    <div className="flex items-center justify-between gap-3 p-3 sm:p-4">
      {f.month > range.first ? <Link rel="nofollow" scroll={false} aria-label={c.previous} className={button} href={editorialHref("schedule", f, { month: shiftMonth(f.month, -1), page: 1 })}>← <span className="ml-1 hidden sm:inline">{c.previous}</span></Link> : <span/>}
      <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">{month}</h2>
      {f.month < range.last ? <Link rel="nofollow" scroll={false} aria-label={c.next} className={button} href={editorialHref("schedule", f, { month: shiftMonth(f.month, 1), page: 1 })}><span className="mr-1 hidden sm:inline">{c.next}</span> →</Link> : <span/>}
    </div>
    <div className="lg:hidden"><MobileCalendar key={f.month} month={f.month} events={events} celebrations={celebrations} members={members} today={today}/></div>
    <div tabIndex={0} role="region" aria-label={month} className="hidden focus-visible:outline-2 focus-visible:outline-purple-300 lg:block">
      <div>
        <div className="grid grid-cols-7 border-t border-white/10">
          {c.days.map(day => <div key={day} className="p-2 text-center text-xs font-bold text-zinc-400">{day}</div>)}
        </div>
        <div className="grid grid-cols-7 border-t border-white/10">
          {calendarDays(f.month).map((day, index) => {
            const matches = day ? events.filter(event => occursOn(event, day)) : [];
            const occasions = day ? celebrations.filter(item => item.date === day) : [];
            const compact = matches.length + occasions.length > 1;
            return <div key={day ?? `blank-${index}`} className={`min-h-24 min-w-0 border-b border-r border-white/10 p-2 ${day === today ? "bg-purple-400/10 ring-1 ring-inset ring-purple-300/40" : ""}`}>
              {day && <>
                <time aria-current={day === today ? "date" : undefined} aria-label={displayDate(day, t)} dateTime={day} className={`text-xs font-black ${day === today ? "text-purple-200" : "text-zinc-300"}`}>{Number(day.slice(-2))}</time>
                <div className="mt-1.5 space-y-1.5">
                  {occasions.map(item => <CelebrationCard key={item.slug} item={item} members={members} calendar/>)}
                  {matches.map(event => <CalendarEvent key={event.id} event={event} compact={compact}/>)}
                </div>
              </>}
            </div>;
          })}
        </div>
      </div>
    </div>
  </section>;
}
