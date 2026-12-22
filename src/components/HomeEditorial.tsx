"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import Cover from "@/components/editorial/Cover";
import EventRow from "@/components/editorial/EventRow";
import MomentCard from "@/components/on-this-day/MomentCard";
import { editorialCopy, label } from "@/lib/editorial/copy";
import type { HomeEventItem, HomeNewsItem } from "@/lib/editorial/data";
import { displayDate, localText } from "@/lib/editorial/model";
import { monthDayLabel, type Moment } from "@/lib/on-this-day/model";

const homeCopy = {
  en: {
    allNews: "View all news",
    upcomingEvents: "Upcoming events",
    fullSchedule: "View schedule",
    emptyEvents: "No upcoming events confirmed.",
    nextEvent: "Next up",
    archive: "On this day",
    archiveAll: (count: number) => (count > 3 ? `See all ${count}` : "See other days"),
  },
  "pt-BR": {
    allNews: "Ver todas as notícias",
    upcomingEvents: "Próximos eventos",
    fullSchedule: "Ver agenda",
    emptyEvents: "Nenhum próximo evento confirmado.",
    nextEvent: "A seguir",
    archive: "Neste dia",
    archiveAll: (count: number) => (count > 3 ? `Ver os ${count}` : "Ver outros dias"),
  },
};

const sectionLink = "shrink-0 rounded text-sm font-bold text-purple-300 hover:text-purple-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-300";
const cardLink = "block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-purple-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300";
const message = "rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-400";

export default function HomeEditorial({
  news,
  events,
  moments,
  momentCount,
  today,
  now,
}: {
  news: HomeNewsItem[] | null;
  events: HomeEventItem[] | null;
  moments: Moment[];
  momentCount: number;
  today: string;
  now: string;
}) {
  const { locale } = useLanguage();
  const copy = homeCopy[locale];
  const editorial = editorialCopy(locale);
  const current = new Date(now);

  return (
    <div className="border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-10 md:py-14 xl:grid-cols-[2fr_1fr]">
        <section className="min-w-0" aria-labelledby="home-latest-news">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="home-latest-news" className="text-2xl font-black md:text-3xl">{editorial.latest}</h2>
            <Link className={sectionLink} href="/news">{copy.allNews} <span aria-hidden="true">→</span></Link>
          </div>

          {news?.length ? (
            <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
              {news.map((item) => (
                <li key={item.id} className="w-[72%] shrink-0 snap-start sm:w-auto">
                  <Link className={cardLink + " group h-full"} href={`/news/${item.slug}`}>
                    <Cover url={item.cover_image_url} alt={localText(item.cover_image_alt_pt, item.cover_image_alt_en, locale)} />
                    <div className="space-y-1.5 p-3 sm:p-4">
                      <p className="text-[11px] font-bold text-purple-300">{label(item.category, locale)}</p>
                      <h3 className="line-clamp-3 break-words text-sm font-bold leading-snug group-hover:text-purple-300 sm:text-base">
                        {localText(item.title_pt, item.title_en, locale)}
                      </h3>
                      <time className="block text-xs text-zinc-400" dateTime={item.display_date ?? undefined}>
                        {displayDate(item.display_date, locale)}
                      </time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className={message}>{news ? editorial.emptyNews : editorial.unavailable}</p>}
        </section>

        <section className="min-w-0" aria-labelledby="home-upcoming-events">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="home-upcoming-events" className="text-2xl font-black md:text-3xl">{copy.upcomingEvents}</h2>
            <Link className={sectionLink} href="/schedule">{copy.fullSchedule} <span aria-hidden="true">→</span></Link>
          </div>

          {events?.length ? (
            <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
              {events.map((event, index) => (
                <li key={event.id} className={index === 0 ? "sm:col-span-2 xl:col-span-1" : ""}>
                  <EventRow event={event} locale={locale} now={current} featured={index === 0} nextLabel={copy.nextEvent} />
                </li>
              ))}
            </ul>
          ) : <p className={message}>{events ? copy.emptyEvents : editorial.unavailable}</p>}
        </section>
        {moments.length > 0 && <section aria-labelledby="home-archive-anniversary" className="min-w-0 border-t border-white/10 pt-6 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="home-archive-anniversary" className="text-2xl font-black md:text-3xl">{copy.archive}: {monthDayLabel(today.slice(5), locale === "pt-BR")}</h2>
            <Link className={sectionLink} href="/on-this-day">{copy.archiveAll(momentCount)} <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-3">
            {moments.map((moment) => <li key={moment.id}><MomentCard moment={moment} today={today} pt={locale === "pt-BR"} /></li>)}
          </ul>
        </section>}
      </div>
    </div>
  );
}
