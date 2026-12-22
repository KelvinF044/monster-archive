"use client";

import type { Event, HomeEventItem } from "@/lib/editorial/data";
import { label } from "@/lib/editorial/copy";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";
import { useLanguage } from "@/components/LanguageProvider";
import Icon, { type IconName } from "@/components/Icon";

const eventStyles: Record<Event["category"], { icon: IconName; color: string; surface: string; dot: string }> = {
  concert: { icon: "mic", color: "text-sky-300", surface: "border-sky-400/25 bg-sky-400/[0.08]", dot: "bg-sky-400" },
  festival: { icon: "tent", color: "text-fuchsia-300", surface: "border-fuchsia-400/25 bg-fuchsia-400/[0.08]", dot: "bg-fuchsia-400" },
  music_show: { icon: "note", color: "text-pink-300", surface: "border-pink-400/25 bg-pink-400/[0.08]", dot: "bg-pink-400" },
  broadcast: { icon: "radio", color: "text-cyan-300", surface: "border-cyan-400/25 bg-cyan-400/[0.08]", dot: "bg-cyan-400" },
  interview: { icon: "bubble", color: "text-emerald-300", surface: "border-emerald-400/25 bg-emerald-400/[0.08]", dot: "bg-emerald-400" },
  release: { icon: "disc", color: "text-violet-300", surface: "border-violet-400/25 bg-violet-400/[0.08]", dot: "bg-violet-400" },
  awards: { icon: "trophy", color: "text-amber-300", surface: "border-amber-400/25 bg-amber-400/[0.08]", dot: "bg-amber-400" },
  promotion: { icon: "megaphone", color: "text-lime-300", surface: "border-lime-400/25 bg-lime-400/[0.08]", dot: "bg-lime-400" },
  other: { icon: "calendar", color: "text-zinc-200", surface: "border-white/15 bg-white/[0.04]", dot: "bg-zinc-300" },
};

export function eventVisual(category: Event["category"]) {
  return eventStyles[category];
}

export function EventCategory({ category }: { category: Event["category"] }) {
  const { t } = useLanguage();
  const { icon, color } = eventVisual(category);
  return <span className={`inline-flex items-center gap-1.5 font-bold ${color}`}><Icon name={icon} />{label(category, t)}</span>;
}

export function EventCountdown({ event, now }: { event: HomeEventItem; now: Date }) {
  const { t } = useLanguage();
  if (event.event_status !== "confirmed" && event.event_status !== "rescheduled") return null;
  const days = daysUntilEvent(event, now);
  if (days === null || days < 0 || (event.starts_at && Date.parse(event.starts_at) <= now.getTime())) return null;
  const text = days === 0 ? t("Hoje", "Today")
    : days === 1 ? t("Falta 1 dia", "In 1 day")
    : t("Faltam {days} dias", "In {days} days", { days });
  // K-pop style countdown ("D-3", "D-DAY"); the full sentence stays available to screen readers.
  const badge = days === 0 ? "D-DAY" : `D-${days}`;
  return <span className="chip chip-hot shrink-0 font-display text-[13px] tracking-wide" title={text}><span aria-hidden="true">{badge}</span><span className="sr-only">{text}</span></span>;
}

export function EventLocation({ event }: { event: Pick<Event, "venue_name" | "location"> }) {
  const location = [event.venue_name, event.location].filter(Boolean).join(" · ");
  return location ? <p className="flex items-baseline gap-1.5 text-xs leading-relaxed text-zinc-300"><Icon name="pin" className="translate-y-0.5" /><span className="wrap-break-word">{location}</span></p> : null;
}
