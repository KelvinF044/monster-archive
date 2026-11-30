import Link from "next/link";
import type { Event, MemberCatalog } from "@/lib/editorial/data";
import type { Celebration } from "@/lib/editorial/birthdays";
import type { Locale } from "@/lib/i18n/config";
import { calendarDays, displayDate, editorialHref, localText, occursOn, shiftMonth, type Filters } from "@/lib/editorial/model";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { button, panel } from "./Shared";
import { EventCategory, eventVisual } from "./EventVisual";
import CelebrationCard from "./CelebrationCard";

function CalendarEvent({ event, locale, compact }: { event: Event; locale: Locale; compact: boolean }) {
  const title = localText(event.title_pt, event.title_en, locale);
  const visual = eventVisual(event.category);
  const status = event.event_status !== "confirmed" ? label(event.event_status, locale) : "";
  return <Link href={`/schedule/${event.slug}`} className={`group block min-w-0 space-y-0.5 rounded-lg border focus-visible:outline-2 focus-visible:outline-purple-300 ${visual.surface} ${compact ? "px-2 py-1.5" : "p-2"}`}>
    <span className="block text-[11px] leading-tight"><EventCategory category={event.category} locale={locale}/></span>
    <span className="block wrap-break-word text-xs font-bold leading-snug group-hover:underline">{title}</span>
    {status && <span className="block text-[11px] leading-tight text-zinc-300">{status}</span>}
  </Link>;
}

export default function Calendar({ f, events, celebrations, members, locale, today }: {
  f: Filters;
  events: Event[];
  celebrations: Celebration[];
  members: MemberCatalog[];
  locale: Locale;
  today: string;
}) {
  const c = editorialCopy(locale);
  const pt = locale === "pt-BR";
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(f.month + "-01T00:00:00Z"));
  return <section className={panel + " mb-8 overflow-hidden"} aria-label={c.calendar}>
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      {f.month > "1900-01" ? <Link aria-label={c.previous} className={button} href={editorialHref("schedule", f, { month: shiftMonth(f.month, -1), page: 1 })}>← <span className="ml-1 hidden sm:inline">{c.previous}</span></Link> : <span/>}
      <h2 className="text-lg font-black capitalize md:text-2xl">{month}</h2>
      {f.month < "9998-12" ? <Link aria-label={c.next} className={button} href={editorialHref("schedule", f, { month: shiftMonth(f.month, 1), page: 1 })}><span className="mr-1 hidden sm:inline">{c.next}</span> →</Link> : <span/>}
    </div>
    <p className="px-4 pb-3 text-xs text-zinc-400 lg:hidden">{pt ? "Deslize para ver todos os dias da semana." : "Swipe to see all days of the week."}</p>
    <div tabIndex={0} role="region" aria-label={month} className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-purple-300">
      <div className="min-w-[840px]">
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
                <time aria-current={day === today ? "date" : undefined} aria-label={displayDate(day, locale)} dateTime={day} className={`text-xs font-black ${day === today ? "text-purple-200" : "text-zinc-300"}`}>{Number(day.slice(-2))}</time>
                <div className="mt-1.5 space-y-1.5">
                  {occasions.map(item => <CelebrationCard key={item.slug} item={item} members={members} locale={locale} calendar/>)}
                  {matches.map(event => <CalendarEvent key={event.id} event={event} locale={locale} compact={compact}/>)}
                </div>
              </>}
            </div>;
          })}
        </div>
      </div>
    </div>
  </section>;
}
