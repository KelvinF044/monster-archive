"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { HomeEventItem } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { localText } from "@/lib/editorial/model";
import { EventCategory, EventCountdown, eventVisual } from "./EventVisual";

const subscribe = () => () => {};
const clientZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverZone = () => "";

function validZone(zone: string | null) {
  if (!zone) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); return true; } catch { return false; }
}

/** Date parts shown in the date block: the fan's own day for timed events, the listed day otherwise. */
function dateParts(event: HomeEventItem, zone: string, locale: Locale) {
  const lang = locale === "pt-BR" ? "pt-BR" : "en-US";
  const timed = event.time_kind === "timed" && event.starts_at && Number.isFinite(Date.parse(event.starts_at));
  const timeZone = timed ? (validZone(zone) ? zone : validZone(event.timezone) ? event.timezone! : "UTC") : "UTC";
  const date = timed ? new Date(event.starts_at!) : event.starts_on ? new Date(event.starts_on.slice(0, 10) + "T00:00:00Z") : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...options, timeZone }).format(date);
  return {
    month: part({ month: "short" }).replace(".", "").toUpperCase(),
    day: part({ day: "2-digit" }),
    weekday: part({ weekday: "short" }).replace(".", ""),
    time: timed ? part({ hour: "2-digit", minute: "2-digit" }) : "",
  };
}

/**
 * Compact event row: date block, category, title and one line of time and place.
 * Times are shown in the fan's own time zone; the event page keeps the full details.
 */
export default function EventRow({ event, locale, now, featured = false, nextLabel }: {
  event: HomeEventItem;
  locale: Locale;
  now: Date;
  featured?: boolean;
  nextLabel?: string;
}) {
  const zone = useSyncExternalStore(subscribe, clientZone, serverZone);
  const c = editorialCopy(locale);
  const visual = eventVisual(event.category);
  const parts = dateParts(event, zone, locale);
  const place = event.location || event.venue_name;
  const when = parts?.time
    ? `${parts.time} ${locale === "pt-BR" ? "(seu horário)" : "(your time)"}`
    : event.time_kind === "all_day" ? c.allDay : c.timeTba;
  const status = event.event_status !== "confirmed" ? label(event.event_status, locale) : "";

  return (
    <Link
      href={`/schedule/${event.slug}`}
      className={`group flex items-stretch gap-3 rounded-2xl border p-3 transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300 ${visual.surface} ${featured ? "ring-1 ring-inset ring-white/10 sm:p-4" : ""}`}
    >
      <div className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-black/35 py-2 text-center leading-none ${featured ? "sm:w-16" : ""}`}>
        {parts ? <>
          <span className={`text-[10px] font-bold tracking-widest ${visual.color}`}>{parts.month}</span>
          <span className={`font-display text-white ${featured ? "text-3xl" : "text-2xl"}`}>{parts.day}</span>
          <span className="text-[10px] font-semibold capitalize text-zinc-400">{parts.weekday}</span>
        </> : <span className="text-xs font-bold text-zinc-400">TBA</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="min-w-0 truncate">
            {featured && nextLabel ? <span className="mr-2 font-bold uppercase tracking-widest text-zinc-300">{nextLabel}</span> : null}
            <EventCategory category={event.category} locale={locale} />
          </span>
          <EventCountdown event={event} locale={locale} now={now} />
        </div>
        <h3 className={`mt-1 line-clamp-2 font-bold leading-snug group-hover:underline ${featured ? "text-base sm:text-lg" : "text-sm"}`}>
          {localText(event.title_pt, event.title_en, locale)}
        </h3>
        <p className="mt-1 truncate text-xs text-zinc-400">
          {status && <span className="mr-1 font-bold text-amber-300">{status} ·</span>}
          {when}{place ? <> · <span aria-hidden="true">📍</span> {place}</> : null}
        </p>
      </div>
    </Link>
  );
}
