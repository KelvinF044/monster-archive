import type { Event, HomeEventItem } from "./data";
import { validDate, validTimezone } from "../admin/schedule/model.ts";

export function daysUntilEvent(event: Pick<HomeEventItem, "starts_on" | "timezone">, now: Date) {
  if (!event.starts_on || !validDate(event.starts_on)) return null;
  const zone = event.timezone && validTimezone(event.timezone) ? event.timezone : "UTC";
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  return Math.round((Date.parse(event.starts_on) - Date.parse(today)) / 86_400_000);
}

/** "BABYMONSTER WORLD TOUR [CHOOM]" out of "BABYMONSTER WORLD TOUR [CHOOM] in HONG KONG". */
export function tourName(event: Pick<Event, "title_en" | "title_pt">) {
  return [event.title_en, event.title_pt].map(title => title?.match(/^(.+?\bWORLD TOUR\s*\[[^\]]+\])/i)?.[1]).find(Boolean) ?? null;
}

type TourGroup ={ tour: string | null; events: Event[] };
export function groupSchedule(events: Event[]) {
  const months: { month: string; groups: TourGroup[] }[] = [];
  for (const event of events) {
    const month = event.starts_on?.slice(0, 7) ?? "";
    const tour = event.category === "concert" ? tourName(event) : null;
    let monthGroup = months.at(-1);
    if (monthGroup?.month !== month) {
      monthGroup = { month, groups: [] };
      months.push(monthGroup);
    }
    const preceding = monthGroup.groups.at(-1);
    if (tour && preceding?.tour === tour) preceding.events.push(event);
    else monthGroup.groups.push({ tour, events: [event] });
  }
  return months;
}
