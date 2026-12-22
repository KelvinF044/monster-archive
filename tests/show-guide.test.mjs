import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { toShowGuide } from "../src/lib/shows/data.ts";
import { guideToForm, readGuide, setlistLines } from "../src/lib/shows/form.ts";
import { clock, daysUntil, guideIsCurrent, nextDate, pairLines, parseSetlist, readSection, readSources, sectionToForm, songVideos } from "../src/lib/shows/model.ts";
import { ENGLISH, PORTUGUESE } from "../src/lib/i18n/translate.ts";

const guide = {
  timezone: "America/Sao_Paulo",
  dates: ["2027-03-18", "2027-03-19"].map((startsOn) => ({ eventId: startsOn, eventSlug: startsOn, startsOn, setlist: [], setlistSourceUrl: null })),
};

test("setlist lines: songs are numbered, solos keep the member and titles have both languages", () => {
  assert.deepEqual(parseSetlist(["CHOOM", "", "# Depois dos solos | After the solos", "Havana | RORA", "# Encore", "#"]), [
    { kind: "song", number: 1, title: "CHOOM", member: null },
    { kind: "heading", pt: "Depois dos solos", en: "After the solos" },
    { kind: "song", number: 2, title: "Havana", member: "RORA" },
    { kind: "heading", pt: "Encore", en: "Encore" },
  ]);
});

test("songs link to the MV first, then to the performance video; solos and other videos do not", () => {
  const videos = [
    { title: "BABYMONSTER - '춤 (CHOOM)' M/V", href: "/choom" },
    { title: "BABYMONSTER - 'BILLIONAIRE' PERFORMANCE VIDEO", href: "/billionaire" },
    { title: "BABYMONSTER - ‘WE GO UP’ PERFORMANCE VIDEO", href: "/we-go-up-performance" },
    { title: "BABYMONSTER - ‘WE GO UP’ M/V", href: "/we-go-up" },
    { title: "BABYMONSTER - 'WILD' BEHIND THE SCENES", href: "/wild-behind" },
    { title: "BABYMONSTER - 'BATTER UP' M/V", href: "/batter-up" },
    { title: "BABYMONSTER - 'Havana' M/V", href: "/havana" },
  ];
  assert.deepEqual(songVideos(["WE GO UP", "CHOOM", "BILLIONAIRE", "WILD", "Havana | RORA", "BATTER UP (Remix)"], videos), {
    "WE GO UP": "/we-go-up", CHOOM: "/choom", BILLIONAIRE: "/billionaire", "BATTER UP (Remix)": "/batter-up",
  });
});

test("countdown follows the day at the venue, not UTC", () => {
  assert.equal(daysUntil("2027-03-18", guide.timezone, new Date("2027-03-18T02:30:00Z")), 1); // 17/03 23:30 in São Paulo
  assert.equal(nextDate(guide, new Date("2027-03-19T02:30:00Z")).days, 0); // still the 18th there
  assert.equal(nextDate(guide, new Date("2027-03-19T12:00:00Z")).date.startsOn, "2027-03-19");
  assert.equal(nextDate(guide, new Date("2027-03-20T12:00:00Z")), null);
});

test("the Home card shows from 30 days before until 5 days after", () => {
  const shows = (day) => guideIsCurrent(guide, new Date(`${day}T15:00:00Z`), 30, 5);
  assert.equal(shows("2026-12-22"), false);
  assert.equal(shows("2027-02-16"), true);
  assert.equal(shows("2027-03-24"), true);
  assert.equal(shows("2027-03-25"), false);
  assert.equal(guideIsCurrent({ ...guide, dates: [] }, new Date(), 365), false);
});

test("times in each language", () => {
  assert.equal(clock("17:30", PORTUGUESE), "17h30");
  assert.equal(clock("19:00", PORTUGUESE), "19h");
  assert.equal(clock("17:30", ENGLISH), "5:30 PM");
  assert.equal(clock("00:05", ENGLISH), "12:05 AM");
});

test("the admin form refuses a text in one language only and a part without a source", () => {
  assert.deepEqual(pairLines("a\nb\n", "c\n\nd"), [{ pt: "a", en: "c" }, { pt: "b", en: "d" }]);
  assert.equal(pairLines("a\nb", "c"), null);
  assert.deepEqual(readSources("Live Nation | https://www.livenation.com.br/x"), [{ name: "Live Nation", url: "https://www.livenation.com.br/x" }]);
  assert.equal(readSources("Live Nation | http://x.com"), null);
  assert.equal(readSources("https://x.com/a"), null);
  const form = { icon: "🚆", tone: "info", titlePt: "Como chegar", titleEn: "Getting there", itemsPt: "Trem", itemsEn: "Train", sources: "Casa | https://casa.com.br" };
  assert.deepEqual(sectionToForm(readSection(form)), form);
  assert.equal(readSection({ ...form, itemsEn: "" }), null);
  assert.equal(readSection({ ...form, sources: "" }), null);
});

const sql = readFileSync(new URL("../supabase/migrations/20261222150000_show_guides.sql", import.meta.url), "utf8");
const [sections, checklist] = [...sql.matchAll(/\$json\$([\s\S]*?)\$json\$/g)].map((match) => JSON.parse(match[1]));
const row = {
  id: "1", slug: "sao-paulo-2027", title_pt: "BABYMONSTER em São Paulo", title_en: "BABYMONSTER in São Paulo", intro_pt: "Oi", intro_en: "Hi",
  venue_name: "Suhai Music Hall", address: "Av. das Nações Unidas, 22540", doors_time: "17:30", show_time: "19:30", timezone: "America/Sao_Paulo",
  sections, checklist, tour_songs: ["CHOOM", "# Encore"], tour_songs_note_pt: null, tour_songs_note_en: null, tour_songs_source_url: "https://a.com/x",
  checked_on: "2026-12-22", is_published: false,
  show_guide_dates: [
    { event_id: "b", setlist: null, setlist_source_url: null, agenda_events: { slug: "dia-19", starts_on: "2027-03-19" } },
    { event_id: "a", setlist: null, setlist_source_url: null, agenda_events: { slug: "dia-18", starts_on: "2027-03-18" } },
    { event_id: "c", setlist: null, setlist_source_url: null, agenda_events: null },
  ],
};

test("opening and saving the São Paulo guide in the admin keeps every text of the migration", () => {
  const saved = readGuide(guideToForm(toShowGuide(row)));
  assert.ok("row" in saved, JSON.stringify(saved));
  for (const [key, value] of Object.entries(saved.row)) assert.deepEqual(value, row[key], key);
  assert.ok(sections.length >= 8 && checklist.length >= 5);
});

test("the guide lists its shows in date order and leaves out events that are not public", () => {
  assert.deepEqual(toShowGuide(row).dates.map((date) => date.eventSlug), ["dia-18", "dia-19"]);
});

test("the admin says which part of the guide needs fixing", () => {
  const form = guideToForm(toShowGuide(row));
  assert.deepEqual(readGuide({ ...form, titleEn: "" }), { invalid: "basics" });
  assert.deepEqual(readGuide({ ...form, showTime: "25:00" }), { invalid: "basics" });
  assert.deepEqual(readGuide({ ...form, sections: form.sections.map((section, index) => (index === 2 ? { ...section, itemsEn: "one line" } : section)) }), { invalid: "section:3" });
  assert.deepEqual(readGuide({ ...form, checklistEn: "one line" }), { invalid: "checklist" });
  assert.deepEqual(readGuide({ ...form, tourSongsSourceUrl: "http://a.com/x" }), { invalid: "songs" });
  assert.deepEqual(setlistLines("CHOOM\n\n Havana | RORA "), ["CHOOM", "Havana | RORA"]);
  assert.equal(setlistLines(Array(61).fill("a").join("\n")), null);
});
