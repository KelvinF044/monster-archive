import assert from "node:assert/strict";
import test from "node:test";

import { kstDay, liveStreak, previousDay, timeLeft, toggleMark, voteState } from "../src/lib/votes/time.ts";
import { ENGLISH, PORTUGUESE } from "../src/lib/i18n/translate.ts";

test("the voting day follows Korea: noon in Brasília starts a new day", () => {
  assert.equal(kstDay(new Date("2026-12-21T14:59:00Z")), "2026-12-21"); // 11:59 BRT
  assert.equal(kstDay(new Date("2026-12-21T15:00:00Z")), "2026-12-22"); // 12:00 BRT = 00:00 KST
  assert.equal(previousDay("2027-01-01"), "2026-12-31");
});

test("vote state and time left", () => {
  const now = new Date("2026-12-21T17:00:00Z");
  assert.equal(voteState("2026-12-18T02:00:00Z", "2026-12-30T14:59:00Z", now), "open");
  assert.equal(voteState("2026-12-31T02:00:00Z", "2027-01-14T14:59:00Z", now), "upcoming");
  assert.equal(voteState("2026-12-01T00:00:00Z", "2026-12-10T00:00:00Z", now), "closed");
  assert.equal(timeLeft("2026-12-30T14:59:00Z", now, PORTUGUESE), "8 dias");
  assert.equal(timeLeft("2026-12-22T02:00:00Z", now, ENGLISH), "9 h");
  assert.equal(timeLeft("2026-12-21T17:30:00Z", now, PORTUGUESE), "30 min");
});

test("I voted today: streak of consecutive Korean days, undo and expiry", () => {
  let marks = {};
  marks = toggleMark(marks, "a", "2026-12-20");
  marks = toggleMark(marks, "a", "2026-12-21");
  assert.deepEqual(marks.a, { day: "2026-12-21", streak: 2 });
  assert.equal(liveStreak(marks, "a", "2026-12-22"), 2); // yesterday still counts until you vote today
  assert.equal(liveStreak(marks, "a", "2026-12-23"), 0); // a day was missed
  marks = toggleMark(marks, "a", "2026-12-21"); // undo today
  assert.deepEqual(marks.a, { day: "2026-12-20", streak: 1 });
  marks = toggleMark(marks, "a", "2026-12-21");
  marks = toggleMark(marks, "a", "2026-12-23"); // gap -> starts again
  assert.deepEqual(marks.a, { day: "2026-12-23", streak: 1 });
  assert.equal(toggleMark({ b: { day: "2026-12-23", streak: 1 } }, "b", "2026-12-23").b, undefined);
});

test("admin times are typed in Korea time", async () => {
  const { fromKstInput, toKstInput } = await import("../src/lib/votes/time.ts");
  assert.equal(fromKstInput("2026-12-30T23:59"), "2026-12-30T14:59:00.000Z");
  assert.equal(toKstInput("2026-12-30T14:59:00.000Z"), "2026-12-30T23:59");
  assert.equal(fromKstInput("2026-12-30 23:59"), null);
});
