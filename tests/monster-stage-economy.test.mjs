import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";

import {
  ECONOMY, JOB_REFRESH_DAYS, JOB_SLOTS, M, RANKS, advanceDay, billsCost, jobFameBoost, newGame, refreshJobs,
} from "../src/app/games/monster-stage/engine.ts";
import { PHASE0_FANS_GOAL, TEAM_GOAL, phase0GoalMet, phase0Goals } from "../src/app/games/monster-stage/phase0.ts";
import { SFX_BASE, SFX_FILES, SFX_GAIN } from "../src/app/games/monster-stage/sfx/sounds.ts";

/** Many fresh offers at a given fame, grouped by rank. */
function offersByRank(fame) {
  const by = Object.fromEntries(RANKS.map((r) => [r, []]));
  for (let seed = 1; seed <= 400; seed += 1) {
    const g = refreshJobs({ ...newGame(), seed, fame, jobs: [] });
    for (const j of g.jobs) if (j.kind !== "cover") by[j.rank].push(j); // covers are tiny by design
  }
  return by;
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

test("R3 · jobs pay again: a good offer is worth a few million, more for higher ranks", () => {
  const by = offersByRank(0);
  const avgPay = Object.fromEntries(RANKS.map((r) => [r, by[r].length ? mean(by[r].map((j) => j.pay)) : 0]));
  for (let i = 1; i < RANKS.length; i += 1) {
    if (by[RANKS[i]].length) assert.ok(avgPay[RANKS[i]] > avgPay[RANKS[i - 1]], `${RANKS[i]} pays more than ${RANKS[i - 1]}`);
  }
  assert.ok(avgPay.B >= 1 * M && avgPay.B <= 2.5 * M, `B average ${avgPay.B / M} mi`);
  assert.ok(avgPay.A >= 2 * M && avgPay.A <= 4 * M, `A average ${avgPay.A / M} mi`);
  // The best A offers pay a few million (before the fit bonus).
  const bestA = Math.max(...by.A.map((j) => j.pay));
  assert.ok(bestA >= 3.5 * M, `best A ${bestA / M} mi`);
  for (const r of RANKS) for (const j of by[r]) assert.ok(j.pay >= 0.1 * M);
});

test("R3 · fame raises job pay by at most +50%", () => {
  assert.equal(jobFameBoost(0), 1);
  assert.equal(jobFameBoost(100), 1.25);
  assert.equal(jobFameBoost(200), 1.5);
  assert.equal(jobFameBoost(1000), 1.5);
});

test("R3 · taking every offer does not bring new ones before the refresh day", () => {
  let g = { ...newGame(), seed: 3, step: "hub", day: 1 };
  assert.equal(g.jobs.length, JOB_SLOTS);
  g = { ...g, jobs: [] };
  for (let day = 2; day < JOB_REFRESH_DAYS; day += 1) {
    g = advanceDay(g).state;
    assert.equal(g.jobs.length, 0, `day ${g.day}`);
  }
  g = advanceDay(g).state;
  assert.equal(g.day % JOB_REFRESH_DAYS, 0);
  assert.equal(g.jobs.length, JOB_SLOTS);
});

test("R3 · the bills of the 1st: rent ₩23 mi, ₩2.5 mi per trainee, ₩2.5 mi per teacher", () => {
  assert.equal(ECONOMY.rent, 23 * M);
  assert.equal(ECONOMY.allowance, 2.5 * M);
  assert.equal(ECONOMY.teacherSalary, 2.5 * M);
  const trainee = { id: "t1" };
  const teacher = { salary: ECONOMY.teacherSalary };
  const g = { ...newGame(), trainees: Array(7).fill(trainee), teachers: [teacher, teacher] };
  assert.equal(billsCost(g), 45.5 * M);
});

test("R3 · the Fase 0 goal also asks for fans", () => {
  const trainees = Array.from({ length: TEAM_GOAL }, (_, i) => ({ id: `t${i}` }));
  const g = { ...newGame(), trainees, seen: ["showcase"], fans: PHASE0_FANS_GOAL - 1 };
  assert.equal(phase0GoalMet(g), false);
  assert.deepEqual(phase0Goals(g).fans, { done: false, current: PHASE0_FANS_GOAL - 1, target: PHASE0_FANS_GOAL });
  assert.equal(phase0GoalMet({ ...g, fans: PHASE0_FANS_GOAL }), true);
  assert.equal(phase0GoalMet({ ...g, fans: PHASE0_FANS_GOAL, seen: [] }), false);
  assert.equal(phase0GoalMet({ ...g, fans: PHASE0_FANS_GOAL, trainees: trainees.slice(1) }), false);
});

test("every sound has a small OGG and MP3 file and a gain (R3 keys included)", () => {
  for (const key of ["reveal", "rankHigh", "stamp", "tick", "fanfare"]) assert.ok(key in SFX_FILES, key);
  for (const [name, file] of Object.entries(SFX_FILES)) {
    assert.ok(SFX_GAIN[name] > 0 && SFX_GAIN[name] <= 1, name);
    for (const ext of ["ogg", "mp3"]) {
      const path = new URL(`../public${SFX_BASE}${file}.${ext}`, import.meta.url);
      assert.ok(existsSync(path), `${file}.${ext}`);
      assert.ok(statSync(path).size < 12_000, `${file}.${ext} is ${statSync(path).size} bytes`);
    }
  }
});
