import type { Event, HomeEventItem } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { validTimezone } from "@/lib/admin/schedule/model";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";

const eventStyles: Record<Event["category"], { icon: string; color: string; surface: string }> = {
  concert: { icon: "🎤", color: "text-sky-300", surface: "border-sky-400/25 bg-sky-400/[0.08]" },
  festival: { icon: "🎪", color: "text-fuchsia-300", surface: "border-fuchsia-400/25 bg-fuchsia-400/[0.08]" },
  music_show: { icon: "🎵", color: "text-pink-300", surface: "border-pink-400/25 bg-pink-400/[0.08]" },
  broadcast: { icon: "📻", color: "text-cyan-300", surface: "border-cyan-400/25 bg-cyan-400/[0.08]" },
  interview: { icon: "🎙️", color: "text-emerald-300", surface: "border-emerald-400/25 bg-emerald-400/[0.08]" },
  release: { icon: "💿", color: "text-violet-300", surface: "border-violet-400/25 bg-violet-400/[0.08]" },
  awards: { icon: "🏆", color: "text-amber-300", surface: "border-amber-400/25 bg-amber-400/[0.08]" },
  promotion: { icon: "✨", color: "text-lime-300", surface: "border-lime-400/25 bg-lime-400/[0.08]" },
  other: { icon: "📅", color: "text-zinc-200", surface: "border-white/15 bg-white/[0.04]" },
};

export function eventVisual(category: Event["category"]) {
  return eventStyles[category];
}

export function EventCategory({ category, locale }: { category: Event["category"]; locale: Locale }) {
  const { icon, color } = eventVisual(category);
  return <span className={`inline-flex items-center gap-1.5 font-bold ${color}`}><span aria-hidden="true">{icon}</span>{label(category, locale)}</span>;
}

export function EventCountdown({ event, locale, now }: { event: HomeEventItem; locale: Locale; now: Date }) {
  if (event.event_status !== "confirmed" && event.event_status !== "rescheduled") return null;
  const days = daysUntilEvent(event, now);
  if (days === null || days < 0 || (event.starts_at && Date.parse(event.starts_at) <= now.getTime())) return null;
  const pt = locale === "pt-BR";
  const text = days === 0 ? (pt ? "Hoje" : "Today")
    : days === 1 ? (pt ? "Falta 1 dia" : "In 1 day")
    : pt ? `Faltam ${days} dias` : `In ${days} days`;
  return <span className="inline-flex shrink-0 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-xs font-bold text-white">{text}</span>;
}

export function EventLocation({ event }: { event: Pick<Event, "venue_name" | "location"> }) {
  const location = [event.venue_name, event.location].filter(Boolean).join(" · ");
  return location ? <p className="flex items-baseline gap-1.5 text-xs leading-relaxed text-zinc-300"><span aria-hidden="true">📍</span><span className="wrap-break-word">{location}</span></p> : null;
}

export function EventCalendarTime({ event, locale }: { event: HomeEventItem; locale: Locale }) {
  const c = editorialCopy(locale);
  if (event.time_kind === "timed" && event.starts_at && event.timezone && validTimezone(event.timezone) && Number.isFinite(Date.parse(event.starts_at))) {
    const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: event.timezone, timeZoneName: "short" });
    return event.ends_at && Number.isFinite(Date.parse(event.ends_at))
      ? clock.formatRange(new Date(event.starts_at), new Date(event.ends_at))
      : clock.format(new Date(event.starts_at));
  }
  return event.time_kind === "all_day" ? c.allDay : c.timeTba;
}
