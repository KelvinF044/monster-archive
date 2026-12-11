"use client";

import Link from "next/link";
import type { Event } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { editorialCopy } from "@/lib/editorial/copy";
import { localText } from "@/lib/editorial/model";
import { googleCalendarUrl } from "@/lib/editorial/ics";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";
import { useDisplayZone } from "@/lib/editorial/useTimeMode";
import { EventCategory } from "./EventVisual";
import { dateParts } from "./EventRow";
import LiveCountdown from "./LiveCountdown";
import StoryButton from "@/components/StoryButton";

/** The next event, large: K-pop style D-day count, title, time in the chosen clock and quick actions. */
export default function NextEventHero({ event, locale, now }: { event: Event; locale: Locale; now: Date }) {
  const { zone, mode } = useDisplayZone();
  const c = editorialCopy(locale);
  const pt = locale === "pt-BR";
  const days = daysUntilEvent(event, now);
  const counting = days !== null && days >= 0 && (event.event_status === "confirmed" || event.event_status === "rescheduled");
  const parts = dateParts(event, zone, locale);
  const date = parts ? `${parts.weekday}, ${parts.day} ${parts.month}` : c.dateTba;
  const time = parts?.time ? `${parts.time} ${mode === "kst" ? "KST" : pt ? "(seu horário)" : "(your time)"}` : event.time_kind === "all_day" ? c.allDay : c.timeTba;
  const place = [event.venue_name, event.location].filter(Boolean).join(" · ");
  const action = "inline-flex min-h-10 items-center justify-center rounded-full px-4 text-xs font-bold transition";

  return (
    <section aria-label={pt ? "Próximo evento" : "Next event"} className="relative mb-6 overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-violet-600/30 via-fuchsia-600/10 to-transparent p-5 sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-hot/20 blur-3xl" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7">
        <div className="shrink-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-violet-200">{pt ? "A seguir" : "Next up"}</p>
          <p className="mt-1 bg-gradient-to-r from-white via-fuchsia-200 to-hot bg-clip-text font-display text-6xl leading-none text-transparent sm:text-7xl">
            {counting ? (days === 0 ? "D-DAY" : `D-${days}`) : parts ? `${parts.day} ${parts.month}` : "TBA"}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs"><EventCategory category={event.category} locale={locale} /></p>
          <h2 className="mt-1 font-sans text-xl font-bold leading-snug sm:text-2xl">{localText(event.title_pt, event.title_en, locale)}</h2>
          <p className="mt-2 text-sm text-zinc-200"><span className="capitalize">{date}</span> · {time}</p>
          {event.time_kind === "timed" && <LiveCountdown target={event.starts_at} locale={locale} className="mt-2 rounded-full bg-black/30 px-3 py-1 text-sm text-white" />}
          {place && <p className="mt-1 truncate text-xs text-zinc-400"><span aria-hidden="true">📍</span> {place}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/schedule/${event.slug}`} className={`${action} bg-white text-black hover:bg-violet-100`}>{c.details}</Link>
            <StoryButton src={`/schedule/${event.slug}/story`} fileName={`${event.slug}-story`} />
            {event.starts_on && event.event_status !== "cancelled" && (
              <a href={googleCalendarUrl(event, pt ? "pt" : "en")} target="_blank" rel="noopener noreferrer" className={`${action} border border-white/20 text-white hover:bg-white/10`}>
                {pt ? "+ Google Agenda" : "+ Google Calendar"}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
