import { isUuid, isNewsCategory, searchText, publicUrl } from "../admin/news/model.ts";
import { isEventCategory, isEventStatus, validMonth, validDate, validTimezone, monthBounds } from "../admin/schedule/model.ts";
import type { Locale } from "../i18n/config.ts";
import { asTranslate, type Translate } from "../i18n/translate.ts";

export const PUBLIC_PAGE_SIZE = 12;
export const CALENDAR_LIMIT = 200;
export type SearchParams = Record<string, string | string[] | undefined>;
export type View = "upcoming" | "calendar" | "history";
export type Filters = { q: string; category: string; era: string; member: string; status: string; view: View; month: string; page: number };
export function parseFilters(params: SearchParams, section: "news" | "schedule", now: Date): Filters {
  const get = (k: string) => typeof params[k] === "string" ? params[k] : "";
  const category = get("category"), era = get("era"), member = get("member"), status = get("status"), month = get("month"), view = get("view"), page = get("page");
  return {
    q: searchText(get("q")),
    category: (section === "news" ? isNewsCategory(category) : isEventCategory(category)) ? category : "",
    era: isUuid(era) ? era : "", member: isUuid(member) ? member : "",
    status: section === "schedule" && isEventStatus(status) ? status : "",
    view: section === "schedule" && (view === "history" || view === "calendar") ? view : "upcoming",
    month: section === "schedule" && validMonth(month) && month >= "1900-01" && month <= "9998-12" ? month : now.toISOString().slice(0, 7),
    page: /^\d{1,5}$/.test(page) ? Math.max(1, Number(page)) : 1,
  };
}
export function hasFilters(f: Filters) { return Boolean(f.q || f.category || f.era || f.member || f.status); }
export function editorialHref(section: "news" | "schedule", f: Filters, change: Partial<Filters> = {}) {
  const merged = { ...f, ...change };
  const p = new URLSearchParams();
  for (const key of ["q", "category", "era", "member", "status"] as const) if (merged[key]) p.set(key, merged[key]);
  if (section === "schedule") {
    if (merged.view !== "upcoming") p.set("view", merged.view);
    if (merged.view === "calendar") p.set("month", merged.month);
  }
  if (merged.page > 1 && merged.view !== "calendar") p.set("page", String(merged.page));
  const query = p.toString();
  return "/" + section + (query ? "?" + query : "");
}
export const validSlug = (s: string) => s.length <= 120 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
export function localText(pt: string | null, en: string | null, who: Translate | Locale) { return asTranslate(who).pick({ pt, en }); }
export function coverUrl(value: unknown) {
  const safe = publicUrl(value);
  return safe && safe.startsWith("https://") ? safe : null;
}
export function displayDate(day: string | null, who: Translate | Locale) {
  if (!day || !validDate(day.slice(0, 10))) return "";
  return new Intl.DateTimeFormat(asTranslate(who).tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(day.slice(0, 10) + "T00:00:00Z"));
}
export function eventClock(instant: string | null, zone: string | null, who: Translate | Locale) {
  if (!instant || !zone || !validTimezone(zone) || !Number.isFinite(Date.parse(instant))) return "";
  return new Intl.DateTimeFormat(asTranslate(who).tag, {
    dateStyle: "medium", timeStyle: "short", timeZone: zone,
  }).format(new Date(instant));
}
export function shiftMonth(month: string, offset: number) {
  const d = new Date(month + "-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + offset);
  return d.toISOString().slice(0, 7);
}
export function calendarDays(month: string) {
  const bounds = monthBounds(month);
  if (!bounds) return [];
  const weekday = new Date(bounds.start + "T00:00:00Z").getUTCDay();
  const cells: (string | null)[] = Array.from({ length: weekday }, () => null);
  for (let day = 1; day <= Number(bounds.end.slice(-2)); day++) cells.push(month + "-" + String(day).padStart(2, "0"));
  while (cells.length % 7) cells.push(null);
  return cells;
}
export function occursOn(event: { starts_on: string | null; ends_on: string | null }, day: string) {
  return Boolean(event.starts_on && day >= event.starts_on && day <= (event.ends_on || event.starts_on));
}
/** Calendar date (YYYY-MM-DD) right now in a time zone; Korea when the event has none or an invalid one. */
export function localDay(now: Date, timezone: string | null | undefined) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timezone || "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  }
}
/**
 * A date-only event (no start time yet) is over once its last day has ended where it happens:
 * the Sydney show of the 13th leaves "Next up" at midnight in Sydney, a Los Angeles show stays until midnight in LA.
 */
export function dateOnlyEnded(event: { starts_on: string | null; ends_on: string | null; timezone?: string | null }, now: Date) {
  const last = event.ends_on || event.starts_on;
  return Boolean(last && localDay(now, event.timezone) > last);
}
/** Events whose own time zone disagrees with the UTC day used in the database filter (see eventTimeFilter). */
export type DayShift = { ended: string[]; live: string[] };
// Date-only items retain their calendar date rather than invent a UTC instant. The database filter uses UTC's
// calendar day; `shift` corrects the few events around today whose own time zone is already (or still) on another day.
export function eventTimeFilter(view: Exclude<View, "calendar">, now: Date, shift: DayShift = { ended: [], live: [] }) {
  const instant = now.toISOString(), day = instant.slice(0, 10);
  const ids = (list: string[]) => `(${list.join(",")})`;
  if (view === "upcoming") {
    const base = `event_status.neq.completed,or(and(time_kind.eq.timed,or(starts_at.gte.${instant},ends_at.gte.${instant})),and(time_kind.neq.timed,or(starts_on.gte.${day},ends_on.gte.${day})))`;
    const main = shift.ended.length ? `and(id.not.in.${ids(shift.ended)},${base})` : `and(${base})`;
    return shift.live.length ? `${main},and(event_status.neq.completed,id.in.${ids(shift.live)})` : main;
  }
  const base = `event_status.eq.completed,and(time_kind.eq.timed,starts_at.lt.${instant},or(ends_at.is.null,ends_at.lt.${instant})),and(time_kind.neq.timed,starts_on.lt.${day},or(ends_on.is.null,ends_on.lt.${day}))`;
  const main = shift.live.length ? `and(id.not.in.${ids(shift.live)},or(${base}))` : base;
  return shift.ended.length ? `${main},id.in.${ids(shift.ended)}` : main;
}
