import { test } from "node:test";
import assert from "node:assert/strict";
import { activeTheme, isThemeOverride, readTheme, seasonExcluded } from "../src/lib/season.ts";

test("Christmas runs until the end of Dec 26 in Brasília, every year", () => {
  assert.equal(activeTheme(new Date("2026-12-19T12:00:00-03:00")), null);
  assert.equal(activeTheme(new Date("2026-12-20T00:00:00-03:00")), "christmas-2026");
  assert.equal(activeTheme(new Date("2026-12-26T23:59:59-03:00")), "christmas-2026");
  // 01:00 UTC on Dec 27 is still Dec 26 in Brasília.
  assert.equal(activeTheme(new Date("2026-12-27T01:00:00Z")), "christmas-2026");
  assert.equal(activeTheme(new Date("2026-12-27T00:00:00-03:00")), null);
  assert.equal(activeTheme(new Date("2027-12-24T12:00:00-03:00")), "christmas-2027");
});

test("New Year runs from Dec 30 to the end of Jan 2 and is named after the year that begins", () => {
  assert.equal(activeTheme(new Date("2026-12-29T23:59:59-03:00")), null);
  assert.equal(activeTheme(new Date("2026-12-30T00:00:00-03:00")), "new-year-2027");
  assert.equal(activeTheme(new Date("2026-12-31T23:59:59-03:00")), "new-year-2027");
  assert.equal(activeTheme(new Date("2027-01-01T00:00:00-03:00")), "new-year-2027");
  assert.equal(activeTheme(new Date("2027-01-02T23:59:59-03:00")), "new-year-2027");
  assert.equal(activeTheme(new Date("2027-01-03T00:00:00-03:00")), null);
  assert.deepEqual(readTheme("new-year-2027"), { id: "new-year-2027", season: "new-year", year: 2027 });
  assert.deepEqual(readTheme("christmas-2026"), { id: "christmas-2026", season: "christmas", year: 2026 });
});

test("preview overrides", () => {
  assert.equal(activeTheme(new Date("2026-12-22T12:00:00-03:00"), "off"), null);
  assert.equal(activeTheme(new Date("2027-03-01T12:00:00-03:00"), "christmas"), "christmas-2027");
  assert.equal(activeTheme(new Date("2027-03-01T12:00:00-03:00"), "new-year"), "new-year-2027");
  assert.equal(activeTheme(new Date("2027-11-01T12:00:00-03:00"), "new-year-midnight"), "new-year-2028");
  assert.equal(activeTheme(new Date("2027-03-01T12:00:00-03:00"), "bogus"), null);
  for (const value of ["christmas", "new-year", "new-year-midnight", "off"]) assert.equal(isThemeOverride(value), true);
  for (const value of ["auto", "bogus", "", null]) assert.equal(isThemeOverride(value), false);
});

test("admin and games never get a theme", () => {
  assert.equal(seasonExcluded("/admin"), true);
  assert.equal(seasonExcluded("/admin/review"), true);
  assert.equal(seasonExcluded("/games/daily-archive"), true);
  assert.equal(seasonExcluded("/"), false);
  assert.equal(seasonExcluded("/gamesx"), false);
});
