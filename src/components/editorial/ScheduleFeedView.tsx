"use client";

import { useDisplayToday } from "@/lib/editorial/useTimeMode";
import type { Catalogs, eventFeed, TourStop } from "@/lib/editorial/data";
import TourMap from "./TourMap";
import type { Celebration } from "@/lib/editorial/birthdays";
import { editorialHref, CALENDAR_LIMIT, type Filters, type View } from "@/lib/editorial/model";
import { editorialCopy } from "@/lib/editorial/copy";
import Link from "next/link";
import { FilterForm, Heading, Message, PageFrame, Pagination } from "@/components/editorial/Shared";
import Calendar from "@/components/editorial/Calendar";
import { SubscribeCalendar } from "@/components/editorial/CalendarActions";
import { useLanguage } from "@/components/LanguageProvider";
import { groupSchedule } from "@/lib/editorial/agenda-presentation";
import CelebrationCard from "./CelebrationCard";
import EventRow from "./EventRow";
import NextEventHero from "./NextEventHero";
import TimeModeToggle from "./TimeModeToggle";
import GuideCard from "@/components/shows/GuideCard";
import type { GuideCardData } from "@/lib/shows/data";

const views: View[] = ["upcoming", "calendar", "history"];

export default function ScheduleFeedView({ result, tour, guides = [], f, celebrations, now, today: serverToday }: {
  result: [Catalogs, Awaited<ReturnType<typeof eventFeed>>] | null;
  tour?: { name: string; stops: TourStop[] } | null;
  guides?: GuideCardData[];
  f: Filters;
  celebrations: Celebration[];
  now: string;
  today: string;
}) {
  // "Today" follows the chosen clock (your time or KST), not the server's Korean date.
  const today = useDisplayToday(serverToday);
  const { locale } = useLanguage();
  const c = editorialCopy(locale);
  const pt = locale === "pt-BR";
  const nowDate = new Date(now);
  const events = result?.[1].events ?? [];
  const filtered = Boolean(f.q || f.category || f.era || f.member || f.status);
  const hero = f.view === "upcoming" && f.page === 1 && !filtered ? events[0] : undefined;
  const listEvents = hero ? events.slice(1) : events;

  return <PageFrame><Heading section="schedule" locale={locale}/>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label={c.schedule} className="inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
        {views.map(view => <Link key={view} href={editorialHref("schedule", f, { view, page: 1 })} aria-current={view === f.view ? "page" : undefined}
          className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${view === f.view ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-900/40" : "text-zinc-300 hover:text-white"}`}>{c[view]}</Link>)}
      </nav>
      <TimeModeToggle locale={locale}/>
    </div>

    {hero && <NextEventHero event={hero} locale={locale} now={nowDate}/>}

    {!filtered && guides.map(guide => <GuideCard key={guide.slug} guide={guide} now={now} className="mb-7"/>)}

    {f.view === "upcoming" && celebrations.length > 0 && <section className="mb-7" aria-labelledby="upcoming-celebrations">
      <h2 id="upcoming-celebrations" className="mb-3 font-sans text-sm font-bold uppercase tracking-widest text-zinc-300">{pt ? "Próximas celebrações" : "Upcoming celebrations"}</h2>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {celebrations.slice(0, 3).map(item => <li key={item.slug} className="w-[72%] shrink-0 snap-start sm:w-auto">
          <CelebrationCard item={item} members={result?.[0].members ?? []} locale={locale}/>
        </li>)}
      </ul>
    </section>}

    {f.view === "upcoming" && tour && <TourMap tour={tour} locale={locale} now={now}/>}

    {!result ? <>{f.view === "calendar" && <Calendar f={f} events={[]} celebrations={celebrations} members={[]} locale={locale} today={today}/>}<Message text={c.unavailable}/></> : <>
      <FilterForm section="schedule" f={f} catalog={result[0]} locale={locale}/>
      {f.view === "calendar" && <>
        <Calendar f={f} events={events} celebrations={celebrations} members={result[0].members} locale={locale} today={today}/>
        {result[1].total > CALENDAR_LIMIT && <p className="mb-5 text-sm text-amber-300">{c.calendarLimit}</p>}
      </>}
      <div className={f.view === "calendar" ? "hidden lg:block" : undefined}>
        <div id="event-list" className="mb-4 flex scroll-mt-24 items-center justify-between gap-3 border-b border-white/10 pb-3">
          <h2 className="font-sans text-xs font-bold uppercase tracking-widest">{hero ? (pt ? "Depois disso" : "After that") : c[f.view]}</h2>
          <span className="text-xs text-zinc-400">{result[1].total} {c.eventCount}</span>
        </div>
        {listEvents.length ? <div className="space-y-6">
          {groupSchedule(listEvents).map(({ month, groups }) => <div key={month} className="space-y-2">
            {f.view !== "calendar" && <h3 className="pt-1 font-display text-xl uppercase tracking-wide text-zinc-200">{month ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(month + "-01T00:00:00Z")) : c.dateTba}</h3>}
            {groups.map(({ tour, events: group }) => {
              const rows = group.map(event => <EventRow key={event.id} event={event} locale={locale} now={f.view === "upcoming" ? nowDate : undefined}/>);
              return tour && group.length > 1
                ? <div key={group[0].id} className="space-y-2 rounded-3xl border border-sky-300/20 bg-sky-300/[0.03] p-2"><p className="px-2 py-1 text-xs font-black text-sky-300"><span aria-hidden="true">🎤 </span>{tour}</p>{rows}</div>
                : rows;
            })}
          </div>)}
        </div> : !hero && <Message text={c.emptyEvents} hint={c.emptyHint}/>}
        {f.view !== "calendar" && <Pagination section="schedule" f={f} total={result[1].total} locale={locale}/>}
      </div>
      <p className="mt-8 text-xs leading-5 text-zinc-400">{c.calendarNote}</p>
    </>}
    <div className="mt-6"><SubscribeCalendar locale={locale}/></div>
  </PageFrame>;
}
