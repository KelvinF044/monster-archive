"use client";

import type { Event, Catalogs, Relations } from "@/lib/editorial/data";
import { localText } from "@/lib/editorial/model";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { BackLink, ExternalLink, Message, PageFrame, RelationPanel, panel } from "@/components/editorial/Shared";
import { EventBadge } from "@/components/editorial/Cards";
import AutomaticSeal from "@/components/translations/AutomaticSeal";
import EventTime from "@/components/editorial/EventTime";
import { useLanguage } from "@/components/LanguageProvider";
import { AddToCalendar } from "@/components/editorial/CalendarActions";
import StoryButton from "@/components/StoryButton";
import ShareButton from "@/components/ShareButton";
import { EventCountdown } from "@/components/editorial/EventVisual";
import GuideCard from "@/components/shows/GuideCard";
import WhereToWatch from "@/components/shows/WhereToWatch";
import type { GuideCardData, WatchLink } from "@/lib/shows/data";

export default function ScheduleEventView({ event, info, guide, watchLinks, now }: {
  event?: Event;
  info: [Catalogs, Relations] | null;
  guide?: GuideCardData;
  watchLinks: WatchLink[];
  now: string;
}) {
  const { t, locale } = useLanguage();
  const c = editorialCopy(t);
  if (!event) return <PageFrame><BackLink section="schedule"/><Message text={c.unavailable}/></PageFrame>;

  const era=info?.[0].eras.find(e=>e.id===event.era_id);
  return <PageFrame><BackLink section="schedule"/>
    <article className="mx-auto max-w-6xl">
      <header className="mb-8 max-w-4xl"><div className="flex flex-wrap items-center gap-3"><span className="text-xs font-bold uppercase tracking-widest text-purple-300">{label(event.category,t)}{era?" / "+era.name:""}</span><EventBadge status={event.event_status}/><EventCountdown event={event} now={new Date(now)}/></div>
        <h1 className="mt-5 text-4xl font-black leading-tight md:text-6xl">{localText(event.title_pt,event.title_en,t)}</h1>
        <AutomaticSeal className="mt-4" of={[event.title_en, event.summary_en]}/>
      </header>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6"><section className={panel+" grid gap-5 p-6 sm:grid-cols-2"}><EventTime event={event}/>
          {(event.venue_name||event.location)&&<div><h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-400">{c.venue}</h2><p className="font-semibold text-zinc-200">{event.venue_name}</p><p className="text-sm text-zinc-400">{event.location}</p></div>}
          {event.official_event_url&&<div className="sm:col-span-2 text-sm"><ExternalLink url={event.official_event_url}>{c.officialLink}</ExternalLink></div>}
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2"><AddToCalendar event={event}/><StoryButton src={`/schedule/${event.slug}/story`} fileName={`${event.slug}-story`}/><ShareButton path={`/schedule/${event.slug}`} title={(locale==="pt-BR"?event.title_pt||event.title_en:event.title_en||event.title_pt)??""}/></div>
          </section>
          {guide&&<GuideCard guide={guide} now={now}/>}
          <WhereToWatch links={watchLinks}/>
          <p className="whitespace-pre-wrap break-words text-lg leading-8 text-zinc-300">{localText(event.summary_pt,event.summary_en,t)}</p>
        </div>
        {info?<RelationPanel relations={info[1]} section="schedule"/>:<Message text={c.unavailable}/>}
      </div>
    </article>
  </PageFrame>;
}
