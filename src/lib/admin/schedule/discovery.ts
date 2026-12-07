import type { EventFields } from "./model.ts";

export const AGENDA_BATCH_LIMIT = 100;
export const EVENT_PROVIDERS = ["yg-schedule", "yg-japan", "choom", "coachella", "sbs", "fuji-tv", "official"] as const;
export type EventProvider = typeof EVENT_PROVIDERS[number];
export type EventSuggestion = { fields: EventFields; existingId: string | null; sourceId?: string };
export type EventSearchSource = { provider: EventProvider; sourceId?: string; name?: string };
export type EventDiscoveryResult = { suggestions: EventSuggestion[]; incomplete?: boolean; unavailable?: EventSearchSource[] };

export function compareDiscoveredDates(a: EventFields, b: EventFields, past: boolean) {
  return Number(!a.starts_on) - Number(!b.starts_on)
    || (past ? b.starts_on.localeCompare(a.starts_on) : a.starts_on.localeCompare(b.starts_on))
    || a.start_time.localeCompare(b.start_time)
    || a.slug.localeCompare(b.slug);
}

export const EVENT_SOURCE_URLS = {
  "yg-schedule": "https://ygfamily.com/ko/artists/babymonster/schedule",
  choom: "https://artist.ygfamily.co.kr/ARTISTS/BABYMONSTER/concert/worldtourchoom/index.html",
  coachella: "https://ygfamily.com/en/news/report/7601",
} as const;

export function isEventProvider(value: unknown): value is EventProvider {
  return EVENT_PROVIDERS.some(provider => provider === value);
}
