import { test } from "node:test";
import assert from "node:assert/strict";
import { activeSeason, seasonExcluded } from "../src/lib/season.ts";

test("Christmas runs until the end of Dec 26 in Brasília", () => {
  assert.equal(activeSeason(new Date("2026-12-19T12:00:00-03:00")), null);
  assert.equal(activeSeason(new Date("2026-12-20T00:00:00-03:00")), "christmas");
  assert.equal(activeSeason(new Date("2026-12-26T23:59:59-03:00")), "christmas");
  // 01:00 UTC on Dec 27 is still Dec 26 in Brasília.
  assert.equal(activeSeason(new Date("2026-12-27T01:00:00Z")), "christmas");
  assert.equal(activeSeason(new Date("2026-12-27T00:00:00-03:00")), null);
});

test("preview overrides", () => {
  assert.equal(activeSeason(new Date("2026-12-22T12:00:00-03:00"), "off"), null);
  assert.equal(activeSeason(new Date("2027-03-01T12:00:00-03:00"), "christmas"), "christmas");
  assert.equal(activeSeason(new Date("2027-03-01T12:00:00-03:00"), "bogus"), null);
});

test("admin and games never get a theme", () => {
  assert.equal(seasonExcluded("/admin"), true);
  assert.equal(seasonExcluded("/admin/review"), true);
  assert.equal(seasonExcluded("/games/daily-archive"), true);
  assert.equal(seasonExcluded("/"), false);
  assert.equal(seasonExcluded("/gamesx"), false);
});
