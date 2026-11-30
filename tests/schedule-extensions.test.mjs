import test from "node:test";
import assert from "node:assert/strict";
import {
  parseSbsAnnouncement, parseStructuredAnnouncements, sameOfficialHost, sbsSearchUrls,
} from "../src/lib/admin/schedule/official-announcements.ts";
import { birthdayDay, birthdayHighlights, birthdayProfiles } from "../src/lib/editorial/birthdays.ts";
import { parseFilters } from "../src/lib/editorial/model.ts";
import { ygScheduleMonths } from "../src/lib/admin/schedule/yg-schedule.ts";

test("SBS live search accepts appearance candidates and dates only the day with the group", () => {
  const url = sbsSearchUrls({ news_sbs: [
    { DOCID:"N1008837439", DATE:"20261109", TITLE:"SBS 가요대전 최종 라인업", REDUCE_CONTENTS:"<!HS>베이비몬스터<!HE> 출연" },
    { DOCID:"N1001234567", DATE:"20261004", TITLE:"투자 소식", REDUCE_CONTENTS:"베이비몬스터 출연" },
  ] }, "2026-08-01")[0];
  const html = `<h1>SBS 가요대전 최종 라인업</h1>
    <p class="change">'2026 SBS 가요대전' 최종 라인업을 공개했다. 일산 킨텍스.</p>
    <p class="change">12월 24일(목) DAY 1에는 다른 가수가 출격한다.</p>
    <p class="change">12월 25일(금) DAY 2에는 베이비몬스터가 공연할 예정이다.</p>`;
  const results = parseSbsAnnouncement(html, url);
  assert.equal(results.length, 1);
  assert.equal(results[0].starts_on, "2026-12-25");
  assert.equal(results[0].venue_name, "KINTEX");
  assert.equal(results[0].timezone, "Asia/Seoul");
  assert.equal(results[0].time_kind, "time_tba");
});

test("registered organizers can supply unrelated events with structured appearance dates", () => {
  const url = "https://venue.example/december-festival";
  const item = {
    "@type": "MusicEvent",
    name: "December Festival",
    startDate: "2026-12-15T18:30:00+09:00",
    performer: { "@type": "MusicGroup", name: "BABYMONSTER" },
    location: { name: "Arena", address: { addressCountry: "KR", addressLocality: "Busan" } },
  };
  const html = items => `<script type="application/ld+json">${JSON.stringify({ "@graph": items })}</script>`;
  const unrelated = { ...item, performer: {name:"Another group"}, description:"Mentions BABYMONSTER" };
  const result = parseStructuredAnnouncements(html([unrelated,item]),url);
  assert.equal(result.length,1);
  assert.equal(result[0].start_time,"18:30:00");
  assert.equal(result[0].official_event_url,url);
  assert.equal(result[0].venue_name,"Arena");
  assert.equal(parseStructuredAnnouncements(html([{...item, startDate:"2026-12-15T18:30:00+08:00"}]),url)[0].time_kind,"time_tba");
  assert.equal(sameOfficialHost("https://calendar.venue.example/show","https://www.venue.example"),true);
  assert.equal(sameOfficialHost("https://venue.example.unrelated.example/show","https://venue.example"),false);
});

test("historical YG discovery includes the date window across a year boundary", () => {
  const now = new Date("2027-01-01T00:00:00Z");
  assert.deepEqual(ygScheduleMonths(now, -6, 7).map(item=>item.period),
    ["2026-07","2026-08","2026-09","2026-10","2026-11","2026-12","2027-01"]);
});

test("member birthdays recur annually, support member filters, and start at midnight in Seoul", () => {
  const before = new Date("2027-04-16T14:59:59Z");
  const start = new Date("2027-04-16T15:00:00Z");
  const end = new Date("2027-04-17T15:00:00Z");
  assert.equal(birthdayDay(before), "2027-04-16");
  assert.equal(birthdayDay(start), "2027-04-17");
  assert.equal(birthdayDay(end), "2027-04-18");
  assert.equal(birthdayProfiles.length,7);
  const calendar = parseFilters({view:"calendar",month:"2028-04"},"schedule",start);
  assert.deepEqual(birthdayHighlights(calendar,birthdayDay(start)).map(item=>[item.name,item.date]),[["AHYEON","2028-04-11"],["ASA","2028-04-17"]]);
  assert.equal(birthdayHighlights({...calendar,member:"id"},birthdayDay(start),"asa").length,1);
  const upcoming = parseFilters({},"schedule",end);
  assert.equal(birthdayHighlights(upcoming,birthdayDay(end)).find(item=>item.slug==="asa").date,"2028-04-17");
  assert.deepEqual(birthdayHighlights({...calendar,category:"concert"},birthdayDay(start)),[]);
});
