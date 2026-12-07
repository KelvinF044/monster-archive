import { readObject } from "../news/model.ts";
import { blankEvent, type EventFields, validTime } from "./model.ts";
import { mentionsGroup } from "./official-announcements.ts";
import { FUJI_HOMEPAGE } from "./source-config.ts";
import { calendarDay } from "./yg-schedule.ts";

const TOKYO = "Asia/Tokyo";

export function fujiScheduleDays(now: Date, past = false) {
  const today = Date.parse(calendarDay(now, TOKYO) + "T00:00:00Z");
  const firstDay = past ? -7 : 0;
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + (firstDay + index) * 86400000).toISOString().slice(0, 10);
    return { date, url: new URL("/bangumi/json/timetable_" + date.replaceAll("-", "") + ".js", FUJI_HOMEPAGE).href };
  });
}

export function parseFujiSchedule(payload: unknown, date: string): EventFields[] {
  const entries = readObject(readObject(payload)?.contents)?.item;
  if (!Array.isArray(entries)) throw new Error("Unrecognized Fuji TV timetable");

  const source = new URL("/timetable/daily/index.html", FUJI_HOMEPAGE);
  source.searchParams.set("day", date.replaceAll("-", ""));
  return entries.flatMap(value => {
    const row = readObject(value);
    if (!row || typeof row.title !== "string" || typeof row.start !== "string"
      || !row.start.startsWith(date + "T") || typeof row.pgmid !== "string" || !/^\d{1,20}$/.test(row.pgmid)) return [];
    const description = [row.title, row.subtitle, row.overview, row.intro, row.cast]
      .filter(value => typeof value === "string").join(" ");
    if (!mentionsGroup(description) || /放送中止|出演中止|出演キャンセル/u.test(description)) return [];

    const show = row.title.split(/[▽▼／]/u, 1)[0].replace(/\s+/g, " ").trim().slice(0, 110);
    if (!show) return [];
    const name = /ノンストップ|\bNONSTOP\b/iu.test(show) ? "NONSTOP!" : show;
    const clock = row.start.slice(11, 16);
    const end = typeof row.end === "string" && row.end.startsWith(date + "T") ? row.end.slice(11, 16) : "";
    const slot = validTime(clock) ? clock + (validTime(end) && end > clock ? "–" + end : "") : "";
    const suffixPt = slot ? ` A grade indica ${slot} (horário do Japão) para o programa. O horário do segmento fica a confirmar.` : "";
    const suffixEn = slot ? ` The program is listed at ${slot} Japan time. The segment time is to be confirmed.` : "";

    return [{
      ...blankEvent(),
      slug: `babymonster-fuji-tv-${row.pgmid}-${date}`,
      category: "broadcast" as const,
      title_pt: `BABYMONSTER no ${name} · Fuji TV`,
      title_en: `BABYMONSTER on ${name} · Fuji TV`,
      summary_pt: `A programação oficial da Fuji TV cita o BABYMONSTER no episódio de ${name}.${suffixPt}`,
      summary_en: `Fuji TV's official schedule mentions BABYMONSTER in this episode of ${name}.${suffixEn}`,
      starts_on: date,
      timezone: TOKYO,
      official_event_url: source.href,
    }];
  });
}
