import { test } from "node:test";
import assert from "node:assert/strict";
import { archiveAnniversaryDates, daysUntilEvent, groupSchedule } from "../src/lib/editorial/agenda-presentation.ts";
import { scheduleCelebrations } from "../src/lib/editorial/birthdays.ts";
import { parseFilters } from "../src/lib/editorial/model.ts";

const now = new Date("2026-11-30T16:00:00Z");

test("counts calendar days in the venue's zone without inventing an event time", () => {
  assert.equal(daysUntilEvent({ starts_on: "2026-12-08", timezone: "Pacific/Auckland" }, now), 7);
  assert.equal(daysUntilEvent({ starts_on: "2026-12-08", timezone: "America/Sao_Paulo" }, now), 8);
  assert.equal(daysUntilEvent({ starts_on: "2026-12-01", timezone: "Pacific/Auckland" }, now), 0);
  assert.equal(daysUntilEvent({ starts_on: null, timezone: null }, now), null);
});

test("groups successive dates on the same tour without moving another event", () => {
  const event = (starts_on, id, city, category = "concert") => ({
    id, starts_on, title_en: `BABYMONSTER WORLD TOUR [CHOOM] in ${city}`, category,
  });
  const items = [
    event("2026-12-08", 1, "AUCKLAND"),
    event("2026-12-11", 2, "MELBOURNE"),
    event("2026-12-13", 3, "SEOUL", "festival"),
    event("2026-12-14", 4, "SYDNEY"),
    event("2027-01-09", 5, "HONG KONG"),
  ];
  assert.deepEqual(groupSchedule(items).map(({ month, groups }) => [month, groups.map(group => [group.tour, group.events.map(e => e.id)])]), [
    ["2026-12", [["BABYMONSTER WORLD TOUR [CHOOM]", [1, 2]], [null, [3]], ["BABYMONSTER WORLD TOUR [CHOOM]", [4]]]],
    ["2027-01", [["BABYMONSTER WORLD TOUR [CHOOM]", [5]]]],
  ]);
});

test("uses the full-group debut and limits member filters to the selected birthday", () => {
  const calendar = parseFilters({ view: "calendar", month: "2027-04" }, "schedule", now);
  const next = scheduleCelebrations(calendar, "2026-11-30");
  assert.equal(next[0].date, "2027-04-01");
  assert.equal(next[0].years, 3);
  assert.equal(next[0].memberSlugs.length, 7);
  const asa = next.find(occasion => occasion.slug === "asa");
  assert.equal(asa.kind, "birthday");
  assert.equal(asa.years, 21);
  assert.deepEqual(scheduleCelebrations({ ...calendar, member: "selected-id" }, "2026-11-30", "asa").map(item => item.slug), ["asa"]);
  assert.equal(scheduleCelebrations({ ...calendar, month: "2024-04" }, "2026-11-30").some(item => item.kind === "debut"), false);
});

test("finds only prior occurrences of the current calendar day, including leap days", () => {
  assert.deepEqual(archiveAnniversaryDates("2026-11-30"), ["2025-11-30", "2024-11-30", "2023-11-30"]);
  assert.deepEqual(archiveAnniversaryDates("2028-02-29"), ["2024-02-29"]);
});
