import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEvent } from "../src/lib/admin/schedule/model.ts";
import { isEventProvider } from "../src/lib/admin/schedule/discovery.ts";
import { parseYgJapanSchedule, ygJapanScheduleMonths } from "../src/lib/admin/schedule/yg-japan-schedule.ts";

const page = (entries, year = "2026.", month = "12") => `
  <section class="c-schedule">
    <span class="c-schedule__year">${year}</span><span class="c-schedule__month">${month}</span>
    ${entries}
  </section>`;
const row = (date, title, url, category = "MEDIA") => `
  <li class="c-newsList__item"><a class="c-newsList__link" href="${url}">
    <time datetime="${date}"></time><span class="c-cat">${category}</span>
    <h2 class="c-newsList__title">${title}</h2>
  </a></li>`;

test("requests calendar months using Tokyo time and accepts the new provider", () => {
  const now = new Date("2026-11-30T15:30:00Z");
  assert.equal(isEventProvider("yg-japan"), true);
  assert.deepEqual(ygJapanScheduleMonths(now, -1, 3), [
    { period: "2026-11", url: "https://yg-babymonster-official.jp/schedule/media/?month=11&year=2026" },
    { period: "2026-12", url: "https://yg-babymonster-official.jp/schedule/media/?month=12&year=2026" },
    { period: "2027-01", url: "https://yg-babymonster-official.jp/schedule/media/?month=01&year=2027" },
  ]);
});

test("imports FNS as a confirmed date with the official link and time to be confirmed", () => {
  const html = page(row("2026.12.02", "フジテレビ系列「2026 FNS歌謡祭 第1夜」", "/news/media/2830/"));
  const [fns] = parseYgJapanSchedule(html, "2026-12");
  assert.equal(fns.title_pt, "FNS Music Festival 2026 · 1ª noite");
  assert.equal(fns.title_en, "FNS Music Festival 2026 · Night 1");
  assert.equal(fns.starts_on, "2026-12-02");
  assert.equal(fns.event_status, "confirmed");
  assert.equal(fns.timezone, "Asia/Tokyo");
  assert.equal(fns.time_kind, "time_tba");
  assert.equal(fns.start_time, "");
  assert.equal(fns.category, "festival");
  assert.equal(fns.official_event_url, "https://yg-babymonster-official.jp/news/media/2830/");
  assert.equal(parseEvent(fns).ok, true);
});

test("preserves dates sharing an announcement and rejects unrelated links or entries", () => {
  const repeat = "/news/media/3000/";
  const html = page(
    row("2026.12.08", "ラジオ番組", repeat) + row("2026.12.08", "ラジオ番組", repeat) +
    row("2026.12.22", "ラジオ番組", repeat) + row("2026.12.22", "放送中止", "/news/media/3001/") +
    row("2026.12.28", "非公式", "https://example.com/news/media/3002/") +
    row("2026.12.28", "新作", "/news/release/3003/", "RELEASE") +
    row("2027.01.02", "翌月", "/news/media/3004/")
  );
  const events = parseYgJapanSchedule(html, "2026-12");
  assert.deepEqual(events.map(event => event.slug), [
    "babymonster-yg-japan-3000-2026-12-08", "babymonster-yg-japan-3000-2026-12-22",
  ]);
  assert(events.every(event => event.category === "broadcast" && parseEvent(event).ok));
  assert.deepEqual(parseYgJapanSchedule(page("情報がありません"), "2026-12"), []);
  assert.throws(() => parseYgJapanSchedule(html, "2027-01"), /Unexpected/);
  assert.throws(() => parseYgJapanSchedule("<h1>Unavailable</h1>", "2026-12"), /Unexpected/);
});
