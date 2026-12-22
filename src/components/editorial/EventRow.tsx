"use client";

import Link from "@/components/SiteLink";
import type { HomeEventItem } from "@/lib/editorial/data";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { localText } from "@/lib/editorial/model";
import { isBeta } from "@/lib/i18n/config";
import { useDisplayZone } from "@/lib/editorial/useTimeMode";
import { EventCategory, EventCountdown, eventVisual } from "./EventVisual";
import { useLanguage } from "@/components/LanguageProvider";
import type { Translate } from "@/lib/i18n/translate";
import Icon from "@/components/Icon";

function validZone(zone: string | null) {
  if (!zone) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); return true; } catch { return false; }
}

/** Date parts shown in the date block: the fan's own day for timed events, the listed day otherwise. */
export function dateParts(event: HomeEventItem, zone: string, t: Translate) {
  const lang = t.tag;
  const timed = event.time_kind === "timed" && event.starts_at && Number.isFinite(Date.parse(event.starts_at));
  const timeZone = timed ? (validZone(zone) ? zone : validZone(event.timezone) ? event.timezone! : "UTC") : "UTC";
  const date = timed ? new Date(event.starts_at!) : event.starts_on ? new Date(event.starts_on.slice(0, 10) + "T00:00:00Z") : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...options, timeZone }).format(date);
  const month = part({ month: "short" }).replace(".", "").toUpperCase();
  const weekday = part({ weekday: "short" }).replace(".", "");
  // Korean and Japanese write the month first, and add a word to the number of the day.
  const beta = isBeta(t.lang);
  const day = beta ? part({ day: "numeric" }).replace(/\D/g, "") : part({ day: "2-digit" });
  return {
    month, day, weekday,
    short: beta ? part({ month: "long", day: "numeric" }) : `${day} ${month}`,
    full: beta ? part({ month: "long", day: "numeric", weekday: "short" }) : `${weekday}, ${day} ${month}`,
    time: timed ? part({ hour: "2-digit", minute: "2-digit" }) : "",
  };
}

/**
 * Compact event row: date block, category, title and one line of time and place.
 * Times are shown in the fan's own time zone; the event page keeps the full details.
 */
export default function EventRow({ event, now, featured = false, nextLabel }: {
  event: HomeEventItem;
  now?: Date;
  featured?: boolean;
  nextLabel?: string;
}) {
  const { t } = useLanguage();
  const { zone, mode } = useDisplayZone();
  const c = editorialCopy(t);
  const visual = eventVisual(event.category);
  const parts = dateParts(event, zone, t);
  const place = event.location || event.venue_name;
  const when = parts?.time
    ? `${parts.time} ${mode === "kst" ? "KST" : t("(seu horário)", "(your time)")}`
    : event.time_kind === "all_day" ? c.allDay : c.timeTba;
  const status = event.event_status !== "confirmed" ? label(event.event_status, t) : "";

  return (
    <Link
      href={`/schedule/${event.slug}`}
      className={`group flex items-stretch gap-3 rounded-2xl border p-3 transition hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300 ${visual.surface} ${featured ? "ring-1 ring-inset ring-white/10 sm:p-4" : ""}`}
    >
      <div className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-black/35 py-2 text-center leading-none ${featured ? "sm:w-16" : ""}`}>
        {parts ? <>
          <span className={`text-[11px] font-bold tracking-widest ${visual.color}`}>{parts.month}</span>
          <span className={`font-display text-white ${featured ? "text-3xl" : "text-2xl"}`}>{parts.day}</span>
          <span className="text-[11px] font-semibold capitalize text-zinc-400">{parts.weekday}</span>
        </> : <span className="text-xs font-bold text-zinc-400">TBA</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="min-w-0 truncate">
            {featured && nextLabel ? <span className="mr-2 font-bold uppercase tracking-widest text-zinc-300">{nextLabel}</span> : null}
            <EventCategory category={event.category} />
          </span>
          {now && <EventCountdown event={event} now={now} />}
        </div>
        <h3 className={`mt-1 line-clamp-2 font-bold leading-snug group-hover:underline ${featured ? "text-base sm:text-lg" : "text-sm"}`}>
          {localText(event.title_pt, event.title_en, t)}
        </h3>
        <p className="mt-1 truncate text-xs text-zinc-400">
          {status && <span className="mr-1 font-bold text-amber-300">{status} ·</span>}
          {when}{place ? <> · <Icon name="pin" /> {place}</> : null}
        </p>
      </div>
    </Link>
  );
}
