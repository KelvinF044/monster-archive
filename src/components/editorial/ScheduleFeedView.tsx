"use client";

import type { Catalogs, eventFeed } from "@/lib/editorial/data";
import type { Celebration } from "@/lib/editorial/birthdays";
import { editorialHref, CALENDAR_LIMIT, type Filters, type View } from "@/lib/editorial/model";
import { editorialCopy } from "@/lib/editorial/copy";
import Link from "next/link";
import { button, FilterForm, Heading, Message, PageFrame, Pagination } from "@/components/editorial/Shared";
import { EventCard } from "@/components/editorial/Cards";
import Calendar from "@/components/editorial/Calendar";
import { SubscribeCalendar } from "@/components/editorial/CalendarActions";
import { useLanguage } from "@/components/LanguageProvider";
import { groupSchedule } from "@/lib/editorial/agenda-presentation";
import CelebrationCard from "./CelebrationCard";

const views: View[] = ["upcoming", "calendar", "history"];

export default function ScheduleFeedView({ result, f, celebrations, now, today }: {
  result: [Catalogs, Awaited<ReturnType<typeof eventFeed>>] | null;
  f: Filters;
  celebrations: Celebration[];
  now: string;
  today: string;
}) {
  const { locale } = useLanguage();
  const c = editorialCopy(locale);
  return <PageFrame><Heading section="schedule" locale={locale}/>
    <SubscribeCalendar locale={locale}/>
    <nav aria-label={c.schedule} className="mb-6 flex flex-wrap gap-2">{views.map(view=><Link key={view} href={editorialHref("schedule",f,{view,page:1})} aria-current={view===f.view?"page":undefined} className={button+(view===f.view?" border-purple-500 bg-purple-600 text-white hover:text-white":"")}>{c[view]}</Link>)}</nav>
    {f.view==="upcoming"&&celebrations.length>0&&<section className="mb-7" aria-labelledby="upcoming-celebrations">
      <h2 id="upcoming-celebrations" className="mb-3 text-base font-black">{locale==="pt-BR"?"Próximas celebrações":"Upcoming celebrations"}</h2>
      <ul className="grid gap-2 sm:grid-cols-3">{celebrations.slice(0,3).map(item=><li key={item.slug}>
        <CelebrationCard item={item} members={result?.[0].members??[]} locale={locale}/>
      </li>)}</ul>
    </section>}
    {!result?<>{f.view==="calendar"&&<Calendar f={f} events={[]} celebrations={celebrations} members={[]} locale={locale} today={today}/>}<Message text={c.unavailable}/></>:<>
      <FilterForm section="schedule" f={f} catalog={result[0]} locale={locale}/>
      <p className="mb-5 text-sm leading-6 text-zinc-400">{c.calendarNote}</p>
      {f.view==="calendar"&&<><Calendar f={f} events={result[1].events} celebrations={celebrations} members={result?.[0].members??[]} locale={locale} today={today}/>{result[1].total>CALENDAR_LIMIT&&<p className="mb-5 text-sm text-amber-300">{c.calendarLimit}</p>}</>}
      <div id="event-list" className="mb-5 flex scroll-mt-24 flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4"><h2 className="text-xs font-bold uppercase tracking-widest">{c[f.view]}</h2><span className="text-xs text-zinc-400">{result[1].total} {c.eventCount}</span></div>
      {result[1].events.length ? <div className="space-y-7">
        {groupSchedule(result[1].events).map(({month,groups})=><div key={month} className="space-y-3">
          {f.view!=="calendar" && <h2 className="text-lg font-black capitalize">{month ? new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(month+"-01T00:00:00Z")) : c.dateTba}</h2>}
          {groups.map(({tour,events})=>{
            const cards=events.map(event=><EventCard key={event.id} event={event} locale={locale} catalog={result[0]} now={f.view==="upcoming" ? new Date(now) : undefined}/>);
            return tour && events.length>1
              ? <div key={events[0].id} className="space-y-2 rounded-2xl border border-sky-300/20 bg-sky-300/[0.03] p-2 md:p-3"><p className="px-2 py-1 text-xs font-black text-sky-300"><span aria-hidden="true">🎤 </span>{tour}</p>{cards}</div>
              : cards;
          })}
        </div>)}
      </div> : <Message text={c.emptyEvents} hint={c.emptyHint}/>}
      {f.view!=="calendar"&&<Pagination section="schedule" f={f} total={result[1].total} locale={locale}/>}
    </>}
  </PageFrame>;
}
