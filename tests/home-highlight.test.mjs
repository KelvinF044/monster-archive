import { test } from "node:test";
import assert from "node:assert/strict";
import { currentHighlight } from "../src/lib/home/highlight.ts";
import { HAND_COUNTS } from "../src/lib/charts/by-hand.ts";
import { songBySlug } from "../src/lib/discography/model.ts";

test("the opening leaves before the New Year theme and the card a few days later", () => {
  const at = (day, time = "12:00:00") => currentHighlight(new Date(`${day}T${time}-03:00`));
  assert.equal(at("2026-12-26", "23:59:59"), null);
  assert.equal(at("2026-12-27", "00:00:00").intro, true);
  assert.equal(at("2026-12-29", "23:59:59").intro, true);
  assert.equal(at("2026-12-30", "00:00:00").intro, false);
  assert.equal(at("2027-01-10", "23:59:59").highlight.id, "spotify-3b");
  assert.equal(at("2027-01-11", "00:00:00"), null);
});

test("the songs of the card have a page, are over 100 million and come from the most to the least played", () => {
  const { songs } = currentHighlight(new Date("2026-12-28T12:00:00-03:00")).highlight;
  for (const song of songs) {
    assert.ok(songBySlug(song.slug), song.slug);
    assert.ok(song.plays > 100_000_000, song.slug);
  }
  assert.deepEqual(songs.map((song) => song.plays), songs.map((song) => song.plays).toSorted((a, b) => b - a));
  assert.equal(songs.find((song) => song.slug === "batter-up").plays, HAND_COUNTS.find((count) => count.songSlug === "batter-up").total);
});
