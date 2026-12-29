import type { Event } from "./data";
import type { ShowStory } from "@/components/story/show-story";
import type { Lang } from "@/lib/i18n/config";
import { daysUntilEvent, tourName } from "./agenda-presentation.ts";

export type StoryEvent = Pick<Event, "category" | "title_pt" | "title_en" | "location" | "venue_name" | "starts_on" | "ends_on" | "timezone" | "event_status" | "era_id">;
type Era = { id: string; slug: string; name: string };

/** Festival named in the English title ("BABYMONSTER at Coachella"). The card cuts its big line at a comma, so a name with one is left out. */
function festivalName(event: StoryEvent) {
  if (event.category !== "festival" || !event.location) return null;
  return event.title_en?.trim().match(/^BABYMONSTER\s+(?:at|—)\s+([^,]+)$/i)?.[1] ?? null;
}

/** What the story card says about one event. The era color and picture are added by the route. */
export function eventStory(event: StoryEvent, lang: Lang, now: Date): Omit<ShowStory, "image" | "accent"> {
  const title = (lang === "pt-BR" ? event.title_pt || event.title_en : event.title_en || event.title_pt) ?? "";
  const isShow = Boolean(event.location) && (event.category === "concert" || event.category === "festival");
  const festival = festivalName(event);
  let date = event.starts_on?.slice(0, 10) ?? null;
  let days = daysUntilEvent(event, now);
  if (event.event_status === "completed") days = -1;
  else if (date && days !== null && days < 0) {
    // On the second day onwards of a longer event, the card is about today.
    const left = daysUntilEvent({ starts_on: event.ends_on, timezone: event.timezone }, now);
    if (left !== null && left >= 0) {
      date = new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);
      days = 0;
    }
  }
  return {
    lang, title, isShow, date, days,
    // The fan knows the festival by its name, so it takes the big line and the city joins the venue.
    city: festival ?? event.location,
    venue: festival ? [event.venue_name, event.location].filter(Boolean).join(" · ") : event.venue_name,
    tour: festival ? "BABYMONSTER" : isShow ? tourName(event) : null,
    status: event.event_status === "postponed" || event.event_status === "cancelled" ? event.event_status : null,
  };
}

/** Era linked to the event or, without a link, the one named between brackets in the title ("WORLD TOUR [CHOOM]"). */
export function eventEra(event: Pick<StoryEvent, "era_id" | "title_pt" | "title_en">, eras: Era[]) {
  const linked = eras.find((era) => era.id === event.era_id);
  if (linked) return linked;
  const names = [...`${event.title_en ?? ""} ${event.title_pt ?? ""}`.matchAll(/\[([^\]]+)\]/g)].map((match) => match[1].trim().toUpperCase());
  return eras.find((era) => names.includes(era.name.trim().toUpperCase())) ?? null;
}
