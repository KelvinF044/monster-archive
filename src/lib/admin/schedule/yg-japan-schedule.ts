import { load } from "cheerio";
import { blankEvent, type EventFields, validDate } from "./model.ts";
import { YG_JAPAN_HOMEPAGE } from "./source-config.ts";
import { scheduleMonths } from "./yg-schedule.ts";

const TOKYO = "Asia/Tokyo";
const officialOrigin = new URL(YG_JAPAN_HOMEPAGE).origin;
const festivalName = /\b(20\d{2})\s*FNS歌謡祭(?:\s*第(\d+)夜)?/u;

export function ygJapanScheduleMonths(now: Date, offsetFromCurrent = 0, monthCount = 3) {
  return scheduleMonths(now, TOKYO, offsetFromCurrent, monthCount).map(period => {
    const [year, month] = period.split("-");
    const url = new URL("/schedule/media/", YG_JAPAN_HOMEPAGE);
    url.search = new URLSearchParams({ month, year }).toString();
    return { period, url: url.href };
  });
}

export function parseYgJapanSchedule(html: string, period: string): EventFields[] {
  const $ = load(html);
  const calendar = $(".c-schedule").first();
  const year = calendar.find(".c-schedule__year").first().text().trim().replace(/\.$/, "");
  const month = calendar.find(".c-schedule__month").first().text().trim().padStart(2, "0");
  if (`${year}-${month}` !== period) throw new Error("Unexpected YG Japan calendar month");

  const entries = calendar.find(".c-newsList__item");
  if (!entries.length) {
    if (/情報がありません/u.test(calendar.text())) return [];
    throw new Error("Unrecognized YG Japan calendar");
  }

  const events = new Map<string, EventFields>();
  for (const entry of entries.toArray()) {
    const item = $(entry);
    const date = (item.find("time[datetime]").first().attr("datetime") ?? "").replaceAll(".", "-");
    const title = item.find(".c-newsList__title").first().text().replace(/\s+/g, " ").trim().slice(0, 140);
    if (!validDate(date) || !date.startsWith(period + "-") || !title) continue;
    if (item.find(".c-cat").first().text().trim() !== "MEDIA" || /中止|延期|放送休止/u.test(title)) continue;
    const href = item.find("a.c-newsList__link").first().attr("href");
    if (!href) continue;
    let link: URL;
    try { link = new URL(href, YG_JAPAN_HOMEPAGE); } catch { continue; }
    const id = /^\/news\/media\/(\d+)\/?$/.exec(link.pathname)?.[1];
    if (link.origin !== officialOrigin || !id) continue;
    const source = new URL(`/news/media/${id}/`, YG_JAPAN_HOMEPAGE).href;

    const festival = festivalName.exec(title.normalize("NFKC"));
    const name = festival ? `FNS Music Festival ${festival[1]}` : title;
    const night = festival?.[2];
    const titlePt = night ? `${name} · ${night}ª noite` : name;
    const titleEn = night ? `${name} · Night ${night}` : name;
    const slug = `babymonster-yg-japan-${id}-${date}`;
    events.set(slug, {
      ...blankEvent(),
      slug,
      category: festival ? "festival" : /^(?:雑誌|新聞|書籍)/u.test(title) ? "other" : "broadcast",
      title_pt: titlePt,
      title_en: titleEn,
      summary_pt: `A agenda oficial da YG Entertainment Japan lista “${titlePt}” na programação do BABYMONSTER.`,
      summary_en: `The official YG Entertainment Japan calendar lists “${titleEn}” in BABYMONSTER’s schedule.`,
      starts_on: date,
      timezone: TOKYO,
      official_event_url: source,
    });
  }
  return [...events.values()];
}
