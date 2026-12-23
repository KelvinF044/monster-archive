import test from "node:test";
import assert from "node:assert/strict";

import { getDailyCopy } from "../src/app/games/monster-stage/content/daily-copy.ts";
import { getDailyExtra } from "../src/app/games/monster-stage/daily/extra-copy.ts";
import {
  DAILY_CANDIDATES, DAILY_KEY, DAILY_SPOTS, DAILY_START, DAILY_TRIES, NO_RECORD, TRIOS, cluesShown, dailyNumber, dailyPuzzle, givenOf, holds, judge, knownAbout, onDay,
  playTry, possible, readRecord, shareGrid, timeLeft,
} from "../src/app/games/monster-stage/daily/rules.ts";
import { FACE_COUNT, TRAITS } from "../src/app/games/monster-stage/engine.ts";
import { TRAINEE_NAMES } from "../src/app/games/monster-stage/names.ts";

/** `n` days after the first audition, as text. */
const dayAt = (n) => new Date(Date.parse(`${DAILY_START}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const TWO_YEARS = Array.from({ length: 730 }, (_, i) => dailyPuzzle(dayAt(i)));
const same = (a, b) => a.every((x, i) => x === b[i]);

/* ------------------------------------------------------------------ */
/* The puzzle of 730 days in a row                                     */
/* ------------------------------------------------------------------ */

test("730 days: six different people with a face, a name of their country, an age and a personality", () => {
  assert.equal(TRIOS.length, 120);
  TWO_YEARS.forEach((p, i) => {
    assert.equal(p.number, i + 1);
    assert.equal(p.candidates.length, DAILY_CANDIDATES);
    assert.equal(new Set(p.candidates.map((c) => c.face)).size, DAILY_CANDIDATES, p.day);
    assert.equal(new Set(p.candidates.map((c) => c.name)).size, DAILY_CANDIDATES, p.day);
    // On the cards only the given name is written.
    assert.equal(new Set(p.candidates.map(givenOf)).size, DAILY_CANDIDATES, p.day);
    for (const c of p.candidates) {
      assert.ok(Number.isInteger(c.face) && c.face >= 0 && c.face < FACE_COUNT);
      assert.ok(c.age >= 15 && c.age <= 22 && TRAITS.includes(c.trait));
      const pool = TRAINEE_NAMES[c.origin], given = givenOf(c), family = c.name.replace(given, "").trim();
      assert.ok(pool.given.includes(given) && pool.family.includes(family), `${p.day} ${c.name} (${c.origin})`);
    }
    assert.equal(new Set(p.answer).size, 3);
    assert.ok(p.answer.every((w) => w >= 0 && w < DAILY_CANDIDATES));
  });
});

test("730 days: every clue is true, helps, and only the last one closes the case", () => {
  for (const p of TWO_YEARS) {
    assert.equal(p.clues.length, DAILY_TRIES, p.day);
    let left = TRIOS;
    p.clues.forEach((clue, i) => {
      assert.ok(holds(clue, p.answer, p.candidates), `${p.day}: clue ${i + 1} is false`);
      const next = left.filter((t) => holds(clue, t, p.candidates));
      assert.ok(next.length < left.length, `${p.day}: clue ${i + 1} says nothing new`);
      if (i < DAILY_TRIES - 1) assert.ok(next.length > 1, `${p.day}: clue ${i + 1} gives the answer by itself`);
      left = next;
    });
    assert.deepEqual(left, [p.answer], `${p.day}: exactly one trio fits everything`);
  }
});

test("730 days: the faces and the mix of clues change every day, and no kind of clue is forgotten", () => {
  const kinds = {}, mixes = new Set(), first = new Set();
  TWO_YEARS.forEach((p, i) => {
    const mix = p.clues.map((c) => c.kind).sort().join();
    assert.equal(new Set(p.clues.map((c) => c.kind)).size, DAILY_TRIES, `${p.day}: two clues of the same kind`);
    mixes.add(mix);
    first.add(p.clues[0].kind);
    for (const c of p.clues) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
    if (i === 0) return;
    const before = TWO_YEARS[i - 1];
    assert.ok(!before.candidates.some((c) => p.candidates.some((d) => d.face === c.face)), `${p.day}: a face from the day before`);
    assert.notEqual(before.clues.map((c) => c.kind).sort().join(), mix, `${p.day}: the mix of the day before`);
  });
  assert.equal(mixes.size, 56);
  assert.equal(Object.keys(kinds).length, 8);
  assert.ok(Math.min(...Object.values(kinds)) > 300, JSON.stringify(kinds));
  assert.ok(first.size >= 5, [...first].join());
  // The answer is not hidden always in the same corner.
  for (let spot = 0; spot < 3; spot += 1) for (let who = 0; who < DAILY_CANDIDATES; who += 1) {
    const times = TWO_YEARS.filter((p) => p.answer[spot] === who).length;
    assert.ok(times > 80 && times < 170, `candidate ${who} in place ${spot}: ${times} days`);
  }
});

/** The longest game of somebody who only plays trios that fit what is known, whatever they pick each time. */
function longest(p) {
  const right = p.answer, memo = new Map();
  const go = (turn, alive) => {
    if (turn > DAILY_TRIES) return turn;
    const key = `${turn}:${alive.map((t) => t.join("")).join()}`;
    if (memo.has(key)) return memo.get(key);
    let worst = turn;
    for (const guess of alive) {
      if (same(guess, right)) continue;
      const marks = judge(right, guess), clue = p.clues[turn];
      worst = Math.max(worst, go(turn + 1, alive.filter((t) => same(judge(t, guess), marks) && (!clue || holds(clue, t, p.candidates)))));
    }
    memo.set(key, worst);
    return worst;
  };
  return go(1, TRIOS.filter((t) => holds(p.clues[0], t, p.candidates)));
}

test("730 days: any trio that fits what is known, even the unluckiest choice each time, wins within 5 tries", () => {
  const ends = {};
  for (const p of TWO_YEARS) { const n = longest(p); ends[n] = (ends[n] ?? 0) + 1; }
  assert.ok(Object.keys(ends).every((n) => Number(n) <= DAILY_TRIES), JSON.stringify(ends));
});

test("the date is all it needs: the same day is always the same, before the first one too", () => {
  assert.deepEqual(dailyPuzzle("2027-05-09"), dailyPuzzle("2027-05-09"));
  assert.notDeepEqual(dailyPuzzle("2027-05-09").candidates, dailyPuzzle("2027-05-10").candidates);
  assert.equal(dailyNumber(DAILY_START), 1);
  assert.equal(dailyNumber("2027-12-23"), 366);
  const early = dailyPuzzle("2026-12-01");
  assert.equal(early.number, -21);
  assert.deepEqual(possible(early, early.clues, []), [early.answer]);
});

test("possible: what the screen knows after each try never loses the right trio", () => {
  const p = TWO_YEARS[10], wrong = TRIOS.filter((t) => !same(t, p.answer)).slice(0, 4);
  for (let n = 0; n <= 4; n += 1) assert.ok(possible(p, p.clues.slice(0, n + 1), wrong.slice(0, n)).some((t) => same(t, p.answer)));
});

/* ------------------------------------------------------------------ */
/* Marks and what is known                                             */
/* ------------------------------------------------------------------ */

test("marks: right place, right person in another place, not today", () => {
  assert.deepEqual(judge([0, 1, 2], [0, 2, 5]), ["right", "near", "out"]);
  assert.deepEqual(judge([3, 4, 5], [3, 4, 5]), ["right", "right", "right"]);
  const p = { answer: [0, 1, 2] };
  assert.deepEqual(knownAbout(p, [[2, 3, 4], [0, 2, 5]], 2), { mark: "near" });
  assert.deepEqual(knownAbout(p, [[2, 3, 4], [0, 2, 5]], 0), { mark: "right", spot: "vocal" });
  assert.deepEqual(knownAbout(p, [[2, 3, 4]], 3), { mark: "out" });
  assert.equal(knownAbout(p, [[2, 3, 4]], 1), null);
});

test("share grid: one line per try, no name in it", () => {
  assert.equal(shareGrid([[0, 2, 5], [1, 0, 2], [0, 1, 2]], [0, 1, 2]), "🟩🟨⬛\n🟨🟨🟩\n🟩🟩🟩");
  assert.equal(shareGrid([], [0, 1, 2]), "");
});

/* ------------------------------------------------------------------ */
/* The record of this device                                           */
/* ------------------------------------------------------------------ */

const win = (record, p) => playTry(record, p, p.answer);
const lose = (record, p) => TRIOS.filter((t) => !same(t, p.answer)).slice(0, DAILY_TRIES).reduce((r, t) => playTry(r, p, t), record);

test("record: a clue for each miss, a try is not repeated, the day ends once", () => {
  const p = TWO_YEARS[0], wrong = TRIOS.filter((t) => !same(t, p.answer));
  let r = onDay(NO_RECORD, p.day);
  assert.equal(cluesShown(p, r).length, 1);
  r = playTry(r, p, wrong[0]);
  assert.equal(cluesShown(p, r).length, 2);
  assert.equal(playTry(r, p, wrong[0]), r, "the same trio again");
  assert.equal(playTry(r, p, [0, 0, 1]), r, "the same person twice");
  assert.equal(playTry(r, p, [0, 1, 6]), r, "nobody has the number 6");
  assert.equal(r.played, 0, "an open day is not a played day yet");
  r = win(r, p);
  assert.deepEqual([r.done, r.played, r.won, r.streak, r.best, r.lastWin], ["won", 1, 1, 1, 1, p.day]);
  assert.deepEqual(r.spread, [0, 1, 0, 0, 0]);
  assert.equal(cluesShown(p, r).length, 2);
  assert.equal(playTry(r, p, wrong[1]), r, "the day is over");
  const lost = lose(NO_RECORD, p);
  assert.deepEqual([lost.done, lost.guesses.length, lost.played, lost.won, lost.streak], ["lost", 5, 1, 0, 0]);
  assert.equal(cluesShown(p, lost).length, 5);
});

test("streak: only wins on days in a row count, and the best one stays", () => {
  let r = NO_RECORD;
  for (const i of [0, 1, 2]) r = win(r, TWO_YEARS[i]);
  assert.deepEqual([r.streak, r.best], [3, 3]);
  // The next day it is still alive, the day after it is not.
  assert.equal(onDay(r, dayAt(3)).streak, 3);
  assert.equal(onDay(r, dayAt(4)).streak, 0);
  assert.equal(win(r, TWO_YEARS[4]).streak, 1, "a day without playing");
  const fell = lose(r, TWO_YEARS[3]);
  assert.deepEqual([fell.streak, fell.best], [0, 3]);
  assert.equal(win(fell, TWO_YEARS[4]).streak, 1, "a day lost");
  // Across the end of a month and of a year.
  const eve = dailyPuzzle("2026-12-31"), next = dailyPuzzle("2027-01-01");
  assert.equal(win(win(NO_RECORD, eve), next).streak, 2);
});

test("record: another day opens a clean board and keeps the numbers", () => {
  const r = { ...lose(win(NO_RECORD, TWO_YEARS[0]), TWO_YEARS[1]), how: true }, next = onDay(r, dayAt(2));
  assert.deepEqual([next.day, next.guesses, next.done], [dayAt(2), [], null]);
  assert.deepEqual([next.played, next.won, next.best, next.how], [2, 1, 1, true]);
});

test("record: it survives the trip to the storage, and broken data never breaks the day", () => {
  assert.equal(DAILY_KEY, "monster-stage:daily");
  const r = { ...win(NO_RECORD, TWO_YEARS[5]), how: true };
  assert.deepEqual(readRecord(JSON.stringify(r)), r);
  for (const bad of [null, "", "{", "null", "7", "[]", '"x"', '{"day":5,"guesses":"no","spread":{},"streak":"9"}']) assert.deepEqual(readRecord(bad), NO_RECORD, String(bad));
  const half = readRecord(JSON.stringify({ day: "2027-01-05", guesses: [[0, 1, 2], [0, 0, 9]], done: "maybe", played: 3, won: 9, streak: 50, best: -4, lastWin: "yesterday", spread: [1, "x", 2.5, 4] }));
  assert.deepEqual(half, { day: "2027-01-05", guesses: [], done: null, played: 3, won: 3, streak: 3, best: 3, lastWin: null, spread: [1, 0, 0, 4, 0] });
  assert.equal(readRecord(JSON.stringify({ guesses: Array(40).fill([0, 1, 2]) })).guesses.length, DAILY_TRIES);
});

test("time to the next day: midnight in São Paulo", () => {
  assert.equal(timeLeft("2026-12-22", Date.parse("2026-12-22T12:00:00-03:00")), "12:00:00");
  assert.equal(timeLeft("2026-12-22", Date.parse("2026-12-22T23:59:59-03:00")), "00:00:01");
  assert.equal(timeLeft("2026-12-23", Date.parse("2026-12-23T00:00:05-03:00")), "23:59:55");
});

/* ------------------------------------------------------------------ */
/* Texts                                                               */
/* ------------------------------------------------------------------ */

test("texts: every clue of two years fits, in PT and EN, with no hole in it", () => {
  for (const locale of ["pt-BR", "en"]) {
    const c = getDailyCopy(locale), x = getDailyExtra(locale);
    for (const p of TWO_YEARS) for (const clue of p.clues) {
      const text = c.clue(clue, p.candidates);
      assert.ok(text.length <= 80 && !/undefined|null|NaN/.test(text), text);
    }
    for (const spot of DAILY_SPOTS) assert.ok(c.spot[spot].length <= 8);
    assert.equal(c.how.steps.length, 3);
    assert.ok(c.shareLine(12, null, 5).includes("X/5") && c.shareLine(12, 3, 5).includes("3/5"));
    assert.ok(!Object.values(x).some((v) => v === ""));
  }
});
