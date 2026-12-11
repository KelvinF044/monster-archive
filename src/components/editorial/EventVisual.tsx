import type { Event, HomeEventItem } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { label } from "@/lib/editorial/copy";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";

const eventStyles: Record<Event["category"], { icon: string; color: string; surface: string; dot: string }> = {
  concert: { icon: "🎤", color: "text-sky-300", surface: "border-sky-400/25 bg-sky-400/[0.08]", dot: "bg-sky-400" },
  festival: { icon: "🎪", color: "text-fuchsia-300", surface: "border-fuchsia-400/25 bg-fuchsia-400/[0.08]", dot: "bg-fuchsia-400" },
  music_show: { icon: "🎵", color: "text-pink-300", surface: "border-pink-400/25 bg-pink-400/[0.08]", dot: "bg-pink-400" },
  broadcast: { icon: "📻", color: "text-cyan-300", surface: "border-cyan-400/25 bg-cyan-400/[0.08]", dot: "bg-cyan-400" },
  interview: { icon: "🎙️", color: "text-emerald-300", surface: "border-emerald-400/25 bg-emerald-400/[0.08]", dot: "bg-emerald-400" },
  release: { icon: "💿", color: "text-violet-300", surface: "border-violet-400/25 bg-violet-400/[0.08]", dot: "bg-violet-400" },
  awards: { icon: "🏆", color: "text-amber-300", surface: "border-amber-400/25 bg-amber-400/[0.08]", dot: "bg-amber-400" },
  promotion: { icon: "✨", color: "text-lime-300", surface: "border-lime-400/25 bg-lime-400/[0.08]", dot: "bg-lime-400" },
  other: { icon: "📅", color: "text-zinc-200", surface: "border-white/15 bg-white/[0.04]", dot: "bg-zinc-300" },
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
  // K-pop style countdown ("D-3", "D-DAY"); the full sentence stays available to screen readers.
  const badge = days === 0 ? "D-DAY" : `D-${days}`;
  return <span className="chip chip-hot shrink-0 font-display text-[13px] tracking-wide" title={text}><span aria-hidden="true">{badge}</span><span className="sr-only">{text}</span></span>;
}

export function EventLocation({ event }: { event: Pick<Event, "venue_name" | "location"> }) {
  const location = [event.venue_name, event.location].filter(Boolean).join(" · ");
  return location ? <p className="flex items-baseline gap-1.5 text-xs leading-relaxed text-zinc-300"><span aria-hidden="true">📍</span><span className="wrap-break-word">{location}</span></p> : null;
}
