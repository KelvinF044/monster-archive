import assert from "node:assert/strict";
import { test } from "node:test";
import { searchAllEvents } from "../src/lib/admin/schedule/discovery-batch.ts";
import { fujiScheduleDays, parseFujiSchedule } from "../src/lib/admin/schedule/fuji-schedule.ts";
import { blankEvent, parseEvent } from "../src/lib/admin/schedule/model.ts";
import { likelyAppearance, parseStructuredAnnouncements } from "../src/lib/admin/schedule/official-announcements.ts";

test("Fuji TV dates use Tokyo time and distinguish the program window from the segment", () => {
  const now = new Date("2026-12-07T15:30:00Z");
  assert.equal(fujiScheduleDays(now)[0].url, "https://www.fujitv.co.jp/bangumi/json/timetable_20261208.js");
  assert.equal(fujiScheduleDays(now, true).at(-1).date, "2026-12-07");
  assert.equal(fujiScheduleDays(now).length, 7);

  const data = {
    title: "ノンストップ！▽エンタメ",
    overview: "ベイビーモンスターの特集",
    pgmid: "300806", start: "2026-12-08T09:00:00W2", end: "2026-12-08T11:30:00W2",
  };
  const [event, ...extra] = parseFujiSchedule({contents:{item:[
    data,
    {...data, pgmid:"12", overview:"出演中止 ベイビーモンスター"},
    {...data, pgmid:"13", overview:"別の出演者"},
    {...data, pgmid:"14", start:"2026-12-07T09:00:00W1"},
  ]}}, "2026-12-08");
  assert.equal(extra.length, 0);
  assert.equal(event.title_en, "BABYMONSTER on NONSTOP! · Fuji TV");
  assert.equal(event.starts_on, "2026-12-08");
  assert.equal(event.timezone, "Asia/Tokyo");
  assert.equal(event.time_kind, "time_tba");
  assert.equal(event.start_time, "");
  assert.match(event.summary_pt, /09:00–11:30/);
  assert.equal(event.official_event_url, "https://www.fujitv.co.jp/timetable/daily/index.html?day=20261208");
  assert.equal(parseEvent(event).ok, true);
});

test("official sources can suggest Japanese and other international broadcasts", () => {
  assert(likelyAppearance("ベイビーモンスター出演"));
  assert(likelyAppearance("BABYMONSTER no programa da emissora"));
  const broadcast = {
    "@type":"BroadcastEvent", name:"Entrevista musical", actor:{name:"ＢＡＢＹＭＯＮＳＴＥＲ"},
    startDate:"2026-12-12T19:00:00-03:00", scheduleTimezone:"America/Sao_Paulo",
  };
  const html = content => `<script type="application/ld+json">${JSON.stringify(content)}</script>`;
  const [brazil] = parseStructuredAnnouncements(html(broadcast), "https://example.com/agenda");
  assert.equal(brazil.category, "broadcast");
  assert.equal(brazil.start_time, "19:00:00");
  const [japan] = parseStructuredAnnouncements(html({
    ...broadcast, actor:{name:"ベイビーモンスター"}, startDate:"2026-12-09T20:00:00+09:00", scheduleTimezone:"",
    location:{address:{addressCountry:"JP"}},
  }), "https://example.jp/schedule");
  assert.equal(japan.timezone, "Asia/Tokyo");
  assert.equal(japan.time_kind, "timed");
});

test("all searches integrated providers and active official registrations and keeps partial results", async () => {
  const records = [
    {id:"tv-br",name:"Emissora brasileira",homepage_url:"https://example.org/programacao",source_kind:"official_broadcaster",is_active:true},
    {id:"active-feed",name:"TV com feed",homepage_url:"https://example.net/",feed_url:"https://example.net/feed",source_kind:"official_broadcaster",is_active:true},
    {id:"inactive",name:"Inativa",homepage_url:"https://example.tv/",feed_url:"https://example.tv/feed",source_kind:"official_broadcaster",is_active:false},
    {id:"press",name:"Jornal",homepage_url:"https://example.com/",feed_url:"https://example.com/feed",source_kind:"trusted_press",is_active:true},
  ];
  const jobs = [];
  const event = (slug, date, fields = {}, existingId = null) => ({fields:{...blankEvent(),slug,starts_on:date,...fields},existingId});
  const result = await searchAllEvents(records,false,async job => {
    jobs.push(job);
    if (job.provider === "sbs") throw new Error("Unavailable");
    if (job.provider === "yg-schedule") return { suggestions:[event("tour", "2027-03-09")] };
    if (job.provider === "choom") return { suggestions:[event("tour", "2027-03-09", {}, "registered")] };
    if (job.provider === "fuji-tv") return { suggestions:[event("fuji", "2026-12-08")] };
    return { suggestions:[] };
  });
  assert.deepEqual(jobs.filter(job=>job.provider==="official").map(job=>job.sourceId), ["tv-br","active-feed"]);
  assert.deepEqual(result.suggestions.map(item=>[item.fields.slug,item.existingId]), [["fuji",null],["tour","registered"]]);
  assert.deepEqual(result.unavailable.map(job=>job.provider), ["sbs"]);
  assert.equal(result.incomplete, true);
});
