import assert from "node:assert/strict";
import test from "node:test";

import { rankingItems, SONG_PLACES } from "../src/lib/ranking/items.ts";
import { rankingState, shuffled } from "../src/lib/ranking/sorter.ts";

/** Plays every duel for a fan whose favorite is the lowest number. */
function play(items, keep) {
  const answers = [];
  let state = rankingState(items, answers, keep), promised = state.left;
  while (state.duel) {
    assert.ok(answers.length < 200);
    answers.push(state.duel.challenger < state.duel.rival);
    state = rankingState(items, answers, keep);
    assert.ok(state.left < promised, "the end gets closer at every duel");
    promised = state.left;
  }
  return { ranked: state.ranked, duels: answers.length };
}

test("the duels put the seven members in the fan's order, in 14 duels at most", () => {
  assert.equal(rankingState([1, 2, 3, 4, 5, 6, 7], []).left, 14);
  for (let round = 0; round < 200; round += 1) {
    const { ranked, duels } = play(shuffled([1, 2, 3, 4, 5, 6, 7]));
    assert.deepEqual(ranked, [1, 2, 3, 4, 5, 6, 7]);
    assert.ok(duels <= 14);
  }
});

test("the top 5 is right whatever number of songs enters", () => {
  for (let count = 5; count <= 12; count += 1) {
    const songs = Array.from({ length: count }, (_, index) => index);
    for (let round = 0; round < 50; round += 1) assert.deepEqual(play(shuffled(songs), SONG_PLACES).ranked, [0, 1, 2, 3, 4]);
  }
});

test("dropping the last answer goes back to the same duel", () => {
  const items = [3, 1, 2, 4], before = rankingState(items, [true]);
  assert.deepEqual(rankingState(items, [true, false].slice(0, -1)), before);
});

test("the lists have the seven members and every song but the intro", () => {
  assert.equal(rankingItems("members").length, 7);
  const songs = rankingItems("songs");
  assert.ok(songs.length >= 25);
  assert.ok(!songs.some((song) => song.slug === "monsters-intro"));
  for (const slug of ["sheesh", "drip", "clik-clak", "choom", "deserve"]) assert.ok(songs.find((song) => song.slug === slug)?.videoId, slug);
  // The album DRIP must not lend its M/V to the other songs on it.
  assert.equal(songs.find((song) => song.slug === "love-maybe").videoId, null);
});
