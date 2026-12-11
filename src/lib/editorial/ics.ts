import type { Event } from "./data";

export const SITE_URL = "https://www.themonsterarchive.com";
export type CalendarLang = "pt" | "en";

type CalendarEvent = Pick<Event,
  "slug" | "title_pt" | "title_en" | "summary_pt" | "summary_en" | "location" | "venue_name" | "official_event_url" |
  "starts_on" | "ends_on" | "starts_at" | "ends_at" | "time_kind" | "event_status">;

const statusLabel: Record<CalendarLang, Record<string, string>> = {
  pt: { postponed: "ADIADO", cancelled: "CANCELADO", rescheduled: "REMARCADO" },
  en: { postponed: "POSTPONED", cancelled: "CANCELLED", rescheduled: "RESCHEDULED" },
};

const text = (event: CalendarEvent, lang: CalendarLang, pt: keyof CalendarEvent, en: keyof CalendarEvent) =>
  String((lang === "pt" ? event[pt] || event[en] : event[en] || event[pt]) ?? "");

export function eventTitle(event: CalendarEvent, lang: CalendarLang) {
  const title = text(event, lang, "title_pt", "title_en");
  const flag = statusLabel[lang][event.event_status];
  return flag ? `[${flag}] ${title}` : title;
}

export function eventLocation(event: CalendarEvent) {
  return [event.venue_name, event.location].filter(Boolean).join(", ");
}

export function eventDetails(event: CalendarEvent, lang: CalendarLang) {
  const lines = [text(event, lang, "summary_pt", "summary_en")];
  if (event.time_kind === "time_tba") lines.push(lang === "pt" ? "Horário a confirmar." : "Time to be announced.");
  if (event.official_event_url) lines.push(`${lang === "pt" ? "Informações oficiais" : "Official information"}: ${event.official_event_url}`);
  lines.push(`MONSTER ARCHIVE: ${SITE_URL}/schedule/${event.slug}`);
  return lines.filter(Boolean).join("\n\n");
}

const compactDate = (date: string) => date.replaceAll("-", "");
const compactUtc = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
function nextDay(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

/** Start/end in calendar format: exact UTC times for timed events, whole days otherwise. */
export function eventRange(event: CalendarEvent) {
  if (event.time_kind === "timed" && event.starts_at) {
    const end = event.ends_at && Date.parse(event.ends_at) > Date.parse(event.starts_at)
      ? event.ends_at
      : new Date(Date.parse(event.starts_at) + 2 * 3_600_000).toISOString();
    return { allDay: false, start: compactUtc(event.starts_at), end: compactUtc(end) };
  }
  const first = event.starts_on ?? "";
  const last = event.ends_on && event.ends_on >= first ? event.ends_on : first;
  return { allDay: true, start: compactDate(first), end: compactDate(nextDay(last)) };
}

export function googleCalendarUrl(event: CalendarEvent, lang: CalendarLang) {
  const range = eventRange(event);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle(event, lang),
    dates: `${range.start}/${range.end}`,
    details: eventDetails(event, lang),
  });
  const location = eventLocation(event);
  if (location) params.set("location", location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// RFC 5545: escape text and fold lines at 75 octets.
const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function fold(line: string) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    if (new TextEncoder().encode(current + char).length > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = char;
    } else current += char;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function buildCalendar(events: CalendarEvent[], lang: CalendarLang, name: string) {
  const stamp = compactUtc(new Date().toISOString());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MONSTER ARCHIVE//Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(name)}`,
    "X-PUBLISHED-TTL:PT6H",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
  ];
  for (const event of events) {
    if (!event.starts_on) continue;
    const range = eventRange(event);
    const location = eventLocation(event);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.slug}@themonsterarchive.com`,
      `DTSTAMP:${stamp}`,
      range.allDay ? `DTSTART;VALUE=DATE:${range.start}` : `DTSTART:${range.start}`,
      range.allDay ? `DTEND;VALUE=DATE:${range.end}` : `DTEND:${range.end}`,
      `SUMMARY:${escape(eventTitle(event, lang))}`,
      `DESCRIPTION:${escape(eventDetails(event, lang))}`,
      `URL:${SITE_URL}/schedule/${event.slug}`,
      ...(location ? [`LOCATION:${escape(location)}`] : []),
      `STATUS:${event.event_status === "cancelled" ? "CANCELLED" : event.event_status === "postponed" ? "TENTATIVE" : "CONFIRMED"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export const calendarLang = (value: string | null): CalendarLang => (value === "en" ? "en" : "pt");
