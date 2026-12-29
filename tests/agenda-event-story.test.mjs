import { test } from "node:test";
import assert from "node:assert/strict";
import { eventEra, eventStory } from "../src/lib/editorial/event-story.ts";

const show = {
  category: "concert", title_en: "BABYMONSTER WORLD TOUR [CHOOM] in HONG KONG", title_pt: "BABYMONSTER WORLD TOUR [CHOOM] em HONG KONG",
  location: "HONG KONG", venue_name: "ASIAWORLD-ARENA", starts_on: "2027-01-09", ends_on: null, timezone: "Asia/Hong_Kong", event_status: "confirmed", era_id: null,
};
const now = new Date("2026-12-30T12:00:00Z");
const card = (changes, at = now, lang = "pt-BR") => eventStory({ ...show, ...changes }, lang, at);

test("a show becomes a ticket with the tour name; anything else is a poster", () => {
  const ticket = card({});
  assert.deepEqual([ticket.isShow, ticket.tour, ticket.days, ticket.status], [true, "BABYMONSTER WORLD TOUR [CHOOM]", 10, null]);
  assert.equal(card({ category: "tv" }).isShow, false);
  assert.equal(card({ location: null }).isShow, false);
});

test("the title follows the card's language and falls back to the other one", () => {
  const festival = { category: "festival", title_en: "BABYMONSTER at Coachella", title_pt: "BABYMONSTER no Coachella" };
  assert.equal(card(festival).title, "BABYMONSTER no Coachella");
  assert.equal(card(festival, now, "en").title, "BABYMONSTER at Coachella");
  assert.equal(card({ ...festival, title_pt: null }).title, "BABYMONSTER at Coachella");
});

test("Korean and Japanese cards start from the English title and keep the names of shows and cities", () => {
  for (const lang of ["ko", "ja"]) {
    const ticket = card({}, now, lang);
    assert.deepEqual([ticket.lang, ticket.title, ticket.tour, ticket.city], [lang, show.title_en, "BABYMONSTER WORLD TOUR [CHOOM]", "HONG KONG"]);
    assert.equal(card({ title_en: null }, now, lang).title, show.title_pt);
  }
});

test("a festival shows its name in the big line, with the venue and the city below", () => {
  const lines = (changes, lang) => { const { tour, city, venue } = card({ category: "festival", location: "Indio, California", venue_name: null, ...changes }, now, lang); return [tour, city, venue]; };
  for (const lang of ["pt-BR", "en", "ko", "ja"]) assert.deepEqual(lines({ title_en: "BABYMONSTER at Coachella" }, lang), ["BABYMONSTER", "Coachella", "Indio, California"]);
  assert.deepEqual(lines({ title_en: "BABYMONSTER at 2026 SBS Gayo Daejeon", venue_name: "Arena", location: "City" }), ["BABYMONSTER", "2026 SBS Gayo Daejeon", "Arena · City"]);
  assert.equal(lines({ title_en: "BABYMONSTER — SUMMER SONIC 2026 @TOKYO" })[1], "SUMMER SONIC 2026 @TOKYO");
});

test("without the festival pattern, and in concerts, the city stays in the big line", () => {
  const lines = (changes) => { const { tour, city, venue } = card(changes); return [tour, city, venue]; };
  for (const title_en of ["Coachella 2027", "BABYMONSTER at Rock, Pop", null]) assert.deepEqual(lines({ category: "festival", title_en, title_pt: null }), [null, "HONG KONG", "ASIAWORLD-ARENA"]);
  assert.deepEqual(lines({ title_en: "BABYMONSTER at Coachella", title_pt: null }), [null, "HONG KONG", "ASIAWORLD-ARENA"]);
});

test("a completed event has no countdown and only postponed or cancelled are announced", () => {
  assert.ok(card({ event_status: "completed" }).days < 0);
  assert.equal(card({ event_status: "completed" }).status, null);
  assert.equal(card({ event_status: "postponed" }).status, "postponed");
  assert.equal(card({ event_status: "cancelled" }).status, "cancelled");
  assert.equal(card({ starts_on: null }).days, null);
});

test("an event of several days is today's until its last day ends where it happens", () => {
  const long = { ends_on: "2027-01-11" };
  const at = (instant) => { const { date, days } = card(long, new Date(instant)); return [date, days]; };
  assert.deepEqual(at("2027-01-08T12:00:00Z"), ["2027-01-09", 1]);
  assert.deepEqual(at("2027-01-10T12:00:00Z"), ["2027-01-10", 0]);
  assert.deepEqual(at("2027-01-11T15:59:00Z"), ["2027-01-11", 0]);
  assert.deepEqual(at("2027-01-11T16:01:00Z"), ["2027-01-09", -3]);
});

test("the era comes from the link, then from the brackets of the title, and is never guessed", () => {
  const eras = [{ id: "1", slug: "drip", name: "DRIP" }, { id: "2", slug: "choom", name: "CHOOM" }];
  assert.equal(eventEra({ ...show, era_id: "1" }, eras).slug, "drip");
  assert.equal(eventEra(show, eras).slug, "choom");
  assert.equal(eventEra({ ...show, title_en: "BABYMONSTER WORLD TOUR [NEW] in CHOOM", title_pt: null }, eras), null);
});
