import test from "node:test";
import assert from "node:assert/strict";

import {
  ECONOMY, M, RANKS, advanceDay, hireCandidates, newGame, rollFirstAudition,
} from "../src/app/games/monster-stage/engine.ts";
import {
  SHOWCASE_DAY, STREET_ENERGY, STREET_EVERY, STREET_FIRST_DAY, STREET_MIN_ENERGY, STREET_PRIZE, runShowcase, runStreetStage, stageResult, storyTick,
  streetDay, streetOpen,
} from "../src/app/games/monster-stage/phase0.ts";
import { upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";
import { CHART_RULES, FIRST_NOTE, LAST_NOTE_REST, breathOf, buildChart, firstPart, rand } from "../src/app/games/monster-stage/stage/chart.ts";
import { AUTO_ACCURACY, hitWindow, judge, judgeRelease, stageFactor, windowScale } from "../src/app/games/monster-stage/stage/judge.ts";
import { laneAt, notePosition, stageLayout } from "../src/app/games/monster-stage/stage/stage-layout.ts";
import { buildSong } from "../src/app/games/monster-stage/stage/music/song.ts";
import { STAGE_PREFS, clampOffset, readStagePrefs } from "../src/app/games/monster-stage/stage/prefs.ts";
import { createRun } from "../src/app/games/monster-stage/stage/run.ts";

const STYLES = ["ballad", "dance", "hiphop"];
const LEVELS = ["easy", "normal"];

/* ------------------------------------------------------------------ */
/* Songs to test with                                                  */
/* ------------------------------------------------------------------ */

/** A busy made-up song: 16th notes, long melody notes, uneven sections, cues off the grid. */
function wildSong(seed) {
  const r = rand(seed * 31 + 5);
  const bpm = 70 + Math.floor(r() * 110);
  const beat = 60 / bpm;
  const names = ["intro", "verse", "pre", "chorus", "killing", "chorus", "outro"];
  const sections = [];
  let bar = 0;
  for (const id of names) {
    const n = 1 + Math.floor(r() * 5);
    sections.push({ id, start: bar * 4 * beat, end: (bar + n) * 4 * beat });
    bar += n;
  }
  const duration = bar * 4 * beat;
  const cues = [];
  for (let s = 0; s < bar * 16; s += 1) {
    const t = (s * beat) / 4;
    if (s % 4 === 0) cues.push({ t, kind: s % 8 ? "snare" : "kick", strength: s % 16 ? 0.7 : 1 });
    if (r() < 0.45) cues.push({ t: t + (r() < 0.2 ? (r() - 0.5) * 0.04 : 0), kind: "melody", strength: 0.3 + r() * 0.7, dur: r() * 3, pitch: 55 + Math.floor(r() * 24) });
    if (r() < 0.1) cues.push({ t, kind: "accent", strength: 0.9 });
  }
  cues.sort((a, b) => a.t - b.t);
  return { style: STYLES[seed % 3], seed, bpm, beat, duration, sections, cues: cues.filter((c) => c.t >= 0) };
}

function* everySong() {
  for (const style of STYLES) for (let seed = 1; seed <= 40; seed += 1) {
    const song = buildSong(style, seed);
    yield song;
    yield firstPart(song);
  }
  for (let seed = 1; seed <= 200; seed += 1) { yield wildSong(seed); yield firstPart(wildSong(seed)); }
}

/**
 * Can two thumbs play it? Tries every way of sharing the notes between them (left never right of
 * the right one). Written apart from the builder, so one mistake is not hidden by the other.
 */
function playable(notes, rules) {
  const moments = [];
  for (const n of notes) {
    const last = moments.at(-1);
    if (last && last[0].t === n.t) last.push(n); else moments.push([n]);
  }
  let states = new Map([["start", { L: { lane: 0, free: -9 }, R: { lane: 2, free: -9 } }]]);
  const can = (th, n) => th.free + (th.lane === n.lane ? rules.lane : rules.move) <= n.t + 1e-6;
  const after = (n) => ({ lane: n.lane, free: n.t + (n.dur ?? 0) });
  for (const group of moments) {
    const next = new Map();
    const add = (L, R) => next.set(`${L.lane},${L.free},${R.lane},${R.free}`, { L, R });
    for (const { L, R } of states.values()) {
      if (group.length === 1) {
        const [n] = group;
        if (n.lane < 2 && can(L, n)) add(after(n), R);
        if (n.lane > 0 && can(R, n)) add(L, after(n));
      } else if (group.length === 2) {
        const [a, b] = [...group].sort((x, y) => x.lane - y.lane);
        if (a.lane < b.lane && a.lane < 2 && b.lane > 0 && can(L, a) && can(R, b)) add(after(a), after(b));
      }
    }
    if (!next.size) return group[0].t;
    states = next;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

test("chart: two thumbs can always play it, on every style, level, seed and star lane", () => {
  let songs = 0;
  for (const song of everySong()) for (const level of LEVELS) for (const star of [0, 1, 2]) {
    const notes = buildChart(song, level, star);
    const where = `${song.style} seed ${song.seed} ${level} star ${star} (${song.duration.toFixed(1)} s)`;
    songs += 1;
    assert.equal(playable(notes, CHART_RULES[level]), null, `${where}: impossible at this time`);
    const rules = CHART_RULES[level];
    for (const lane of [0, 1, 2]) {
      const mine = notes.filter((n) => n.lane === lane);
      for (let i = 1; i < mine.length; i += 1) {
        const free = mine[i - 1].t + (mine[i - 1].dur ?? 0);
        assert.ok(mine[i].t - free >= rules.lane - 1e-6, `${where}: lane ${lane} too tight at ${mine[i].t}`);
      }
    }
    for (const n of notes) {
      const now = notes.filter((o) => o.t <= n.t && n.t <= o.t + (o.dur ?? 0));
      assert.ok(now.length <= 2, `${where}: ${now.length} notes at ${n.t}`);
      if (level === "easy") assert.equal(now.length, 1, `${where}: easy asks for two hands at ${n.t}`);
    }
  }
  assert.ok(songs > 3000);
});

test("chart: notes sit on cues, start after 2 s, end before the song and rest at section changes", () => {
  for (const song of everySong()) for (const level of LEVELS) {
    const notes = buildChart(song, level);
    const times = new Set(song.cues.map((c) => c.t));
    const breath = breathOf(song);
    for (const n of notes) {
      assert.ok(times.has(n.t), `note off the music at ${n.t}`);
      assert.ok(n.t >= FIRST_NOTE);
      const end = n.t + (n.dur ?? 0);
      assert.ok(end <= song.duration - LAST_NOTE_REST + 1e-6);
      const i = song.sections.findIndex((s) => n.t >= s.start - 1e-6 && n.t < s.end - 1e-6);
      const s = song.sections[i];
      if (i < song.sections.length - 1 && s.end - s.start > breath * 2) assert.ok(end <= s.end - breath + 1e-6, `no breath before ${s.end}`);
      if (n.kind === "star") assert.equal(s.id, "killing");
      assert.equal(n.kind === "hold", Boolean(n.dur));
      if (n.dur) assert.ok(song.cues.some((c) => c.kind === "melody" && Math.abs(c.t - n.t) < 0.03 && (c.dur ?? 0) >= n.dur - 1e-6), "hold without a long melody");
    }
    assert.deepEqual(notes.map((n) => n.id), notes.map((_, k) => k));
    assert.deepEqual(notes, buildChart(song, level), "same song, same chart");
  }
});

test("chart: easy is part of normal and lighter; the chorus is denser; stars go to the killing performer", () => {
  for (const style of STYLES) for (let seed = 1; seed <= 20; seed += 1) {
    const song = buildSong(style, seed);
    const easy = buildChart(song, "easy");
    const normal = buildChart(song, "normal");
    assert.ok(easy.length >= 12, `${style} ${seed}: only ${easy.length} easy notes`);
    assert.ok(normal.length > easy.length);
    const times = new Set(normal.map((n) => n.t));
    // A thumb may skip a moment of the busier chart, so nearly all (not all) of them are shared.
    assert.ok(easy.filter((n) => times.has(n.t)).length / easy.length > 0.9);
    const stars = buildChart(song, "normal", 2).filter((n) => n.kind === "star");
    assert.ok(stars.length >= 2, `${style} ${seed}: ${stars.length} stars`);
    assert.ok(stars.every((n) => n.lane === 2));
    for (const lane of [0, 1, 2]) assert.ok(normal.filter((n) => n.lane === lane).length >= normal.length * 0.15, `${style} ${seed}: lane ${lane} forgotten`);
  }
  let verse = 0, chorus = 0;
  for (let seed = 1; seed <= 100; seed += 1) {
    const song = wildSong(seed);
    const notes = buildChart(song, "normal");
    const rate = (id) => {
      const ss = song.sections.filter((s) => s.id === id);
      return notes.filter((n) => ss.some((s) => n.t >= s.start && n.t < s.end)).length / ss.reduce((a, s) => a + s.end - s.start, 0);
    };
    verse += rate("verse"); chorus += rate("chorus");
  }
  assert.ok(chorus > verse * 1.15, `chorus ${chorus} verse ${verse}`);
});

test("chart: long melodies become holds, and an empty or strange song does not break it", () => {
  let holds = 0;
  for (let seed = 1; seed <= 50; seed += 1) holds += buildChart(wildSong(seed), "normal").filter((n) => n.kind === "hold").length;
  assert.ok(holds > 100, `${holds} holds`);
  const song = buildSong("dance", 1);
  assert.deepEqual(buildChart({ ...song, cues: [] }, "normal"), []);
  assert.deepEqual(buildChart({ ...song, sections: [] }, "easy"), []);
});

test("street song: the first part, verse and chorus, about 20 s, cut on a bar line", () => {
  for (const style of STYLES) for (let seed = 1; seed <= 20; seed += 1) {
    const song = buildSong(style, seed);
    const part = firstPart(song);
    assert.ok(part.duration >= 16 && part.duration <= 27, `${style}: ${part.duration} s`);
    const bars = part.duration / (part.beat * 4);
    assert.ok(Math.abs(bars - Math.round(bars)) < 1e-6);
    assert.ok(part.sections.some((s) => s.id === "verse") && part.sections.some((s) => s.id === "chorus"));
    assert.ok(!part.sections.some((s) => s.id === "killing"));
    assert.equal(part.sections.at(-1).end, part.duration);
    assert.ok(part.cues.every((c) => c.t < part.duration));
    assert.equal(song.sections.length > part.sections.length, true, "the whole song is not touched");
  }
});

/* ------------------------------------------------------------------ */
/* Judgement                                                           */
/* ------------------------------------------------------------------ */

test("judge: windows grow with strength, shrink with exhaustion, stay within 25%, touch is wider", () => {
  assert.ok(windowScale({ strength: 90, energy: 80 }) > windowScale({ strength: 30, energy: 80 }));
  assert.ok(windowScale({ strength: 50, energy: 10 }) < windowScale({ strength: 50, energy: 60 }));
  for (let s = -20; s <= 140; s += 5) for (const energy of [0, 19, 20, 100]) {
    const k = windowScale({ strength: s, energy });
    assert.ok(k >= 0.75 && k <= 1.25);
    // Two notes in a lane never compete for the same tap.
    for (const touch of [true, false]) assert.ok(hitWindow({ strength: s, energy }, touch).good < CHART_RULES.normal.lane);
  }
  const p = { strength: 50, energy: 80 };
  assert.ok(hitWindow(p, true).good > hitWindow(p, false).good);
  const w = { perfect: 0.06, good: 0.15 };
  assert.equal(judge(0.05, w), "perfect");
  assert.equal(judge(-0.1, w), "good");
  assert.equal(judge(0.2, w), null);
  assert.equal(judgeRelease(0.4, w), "perfect");
  assert.equal(judgeRelease(-0.1, w), "good");
  assert.equal(judgeRelease(-0.5, w), "miss");
});

const W = { perfect: 0.06, good: 0.15 };
const run = (notes, mode = "play") => createRun(notes.map((n, id) => ({ id, kind: n.dur ? "hold" : "tap", ...n })), [W, W, W], mode, "normal");

test("run: taps, misses, combo and accuracy", () => {
  const r = run([{ t: 2, lane: 0 }, { t: 3, lane: 1 }, { t: 4, lane: 2 }, { t: 5, lane: 0 }]);
  assert.equal(r.press(0, 1.5), null, "too early: nothing happens");
  assert.equal(r.press(1, 2), null, "another lane");
  assert.equal(r.press(0, 2.02).judgement, "perfect");
  assert.equal(r.press(1, 3.1).judgement, "good");
  assert.deepEqual(r.tick(4.1), []);
  assert.equal(r.tick(4.2)[0].judgement, "miss");
  assert.equal(r.tally.combo, 0);
  assert.equal(r.press(0, 5).combo, 1);
  assert.deepEqual(r.result(), { mode: "play", level: "normal", accuracy: 0.65, maxCombo: 2, perfect: 2, good: 1, miss: 1 });
});

test("run: a hold counts for its head and its end", () => {
  const hold = [{ t: 2, lane: 0, dur: 1 }];
  const kept = run(hold);
  assert.equal(kept.press(0, 2).judgement, "perfect");
  assert.deepEqual(kept.tick(2.9), []);
  assert.deepEqual(kept.tick(3.01).map((h) => [h.judgement, h.tail]), [["perfect", true]]);
  assert.equal(kept.release(0, 3.2), null, "already finished");
  assert.equal(kept.result().accuracy, 1);
  const early = run(hold);
  early.press(0, 2);
  assert.equal(early.release(0, 2.4).judgement, "miss");
  assert.equal(early.result().accuracy, 0.5);
  const lost = run(hold);
  lost.tick(2.5);
  assert.deepEqual([lost.result().accuracy, lost.result().miss], [0, 2]);
});

test("run: automatic mode is always 0.5; finishing in automatic counts as automatic", () => {
  const notes = [{ t: 2, lane: 0 }, { t: 3, lane: 1 }, { t: 4, lane: 2, dur: 1 }];
  const auto = run(notes, "auto");
  assert.equal(auto.press(0, 2), null);
  for (let t = 0; t < 6; t += 0.016) auto.tick(t);
  assert.ok(auto.notes.every((n) => n.state === "hit"), "the notes play themselves");
  assert.deepEqual(auto.result(), { mode: "auto", level: "normal", accuracy: AUTO_ACCURACY, maxCombo: 0, perfect: 0, good: 0, miss: 0 });
  const half = run(notes);
  half.press(0, 2);
  half.press(1, 3);
  half.goAuto();
  for (let t = 3; t < 6; t += 0.016) half.tick(t);
  assert.ok(half.notes.every((n) => n.state === "hit"));
  assert.deepEqual(half.result(), auto.result());
});

test("run: a player who is always on time gets 100% on every real chart", () => {
  for (const style of STYLES) for (const level of LEVELS) for (let seed = 1; seed <= 10; seed += 1) {
    const chart = buildChart(buildSong(style, seed), level);
    const r = createRun(chart, [W, W, W], "play", level);
    for (const n of chart) { r.tick(n.t); assert.ok(r.press(n.lane, n.t), `${style} ${seed} ${level}: note at ${n.t}`); }
    r.tick(999);
    assert.equal(r.result().accuracy, 1);
  }
});

/* ------------------------------------------------------------------ */
/* Layout and preferences                                              */
/* ------------------------------------------------------------------ */

test("layout: rings inside thumb reach on a phone, notes land on them, touch areas around them", () => {
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1440, 900], [2560, 1440]]) {
    const l = stageLayout(w, h);
    assert.ok(l.x[0] - l.r > 0 && l.x[2] + l.r < w, `${w}x${h}`);
    assert.ok(l.y > h * 0.55 && l.y + l.r < h - 30, `${w}x${h}: ring at ${l.y}`);
    for (const lane of [0, 1, 2]) {
      const p = notePosition(l, lane, 1);
      assert.deepEqual([Math.round(p.x), Math.round(p.y), Math.round(p.r)], [Math.round(l.x[lane]), Math.round(l.y), Math.round(l.r)]);
      assert.equal(laneAt(l, l.x[lane]), lane);
      assert.ok(notePosition(l, lane, 0).y < h * 0.3);
    }
    assert.equal(laneAt(l, 0), 0);
    assert.equal(laneAt(l, w), 2);
  }
});

test("stage preferences: anything broken falls back to safe values", () => {
  assert.deepEqual(readStagePrefs(null), STAGE_PREFS);
  assert.deepEqual(readStagePrefs("{oops"), STAGE_PREFS);
  assert.deepEqual(readStagePrefs("null"), STAGE_PREFS);
  assert.deepEqual(readStagePrefs('{"level":"insane","mode":"auto","offset":900,"killing":7}'), { level: "easy", mode: "auto", killing: null, offset: 200, played: false, light: false });
  assert.equal(clampOffset(-3), 0);
  assert.equal(clampOffset(-999), -200);
});

/* ------------------------------------------------------------------ */
/* Showcase and street rules                                           */
/* ------------------------------------------------------------------ */

/** A hub game with `n` trainees and a full bank. */
function agency(n, seed = 5) {
  let g = { ...newGame(), seed, step: "hub", agencyName: "T", managerName: "T" };
  while (g.trainees.length < n) {
    g = rollFirstAudition(g);
    g = hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  return { ...g, money: 10 * ECONOMY.startMoney };
}
const perf = (accuracy) => ({ mode: "play", level: "normal", accuracy, maxCombo: 10, perfect: 5, good: 3, miss: 1 });

test("showcase: training is the base, the performance adds at most 22%", () => {
  assert.ok(Math.abs(stageFactor(AUTO_ACCURACY) - 1.01) < 1e-9, "automatic = average of the old luck");
  for (let seed = 1; seed <= 60; seed += 1) for (const song of STYLES) {
    const g = agency(3, seed);
    const ids = g.trainees.map((t) => t.id);
    const score = (p) => runShowcase(g, ids, song, p).showcase;
    const [none, auto, zero, full] = [score(), score(perf(0.5)), score(perf(0)), score(perf(1))];
    assert.equal(none.score, auto.score, "no performance = automatic");
    assert.equal(none.performance, undefined);
    assert.ok(zero.score <= auto.score && auto.score <= full.score);
    assert.ok(full.score <= 100 && full.score <= zero.score * 1.25 + 1);
    const { power } = stageResult(g.trainees, song);
    assert.equal(zero.score, Math.round(Math.min(100, power * 0.9)));
    assert.equal(zero.score, zero.training, "every note missed: only the training counts");
    for (const r of [none, zero, full]) assert.ok(r.training >= (r.score - r.training) * 3, "training matters most");
    assert.equal(full.performance.accuracy, 1);
    // Same input, same score: there is no luck left.
    assert.deepEqual(score(perf(0.8)), score(perf(0.8)));
  }
});

test("showcase: waits a day when every trainee is away on a job", () => {
  const g = { ...agency(3), day: SHOWCASE_DAY, seen: ["vanta", "invite"], nextEventDay: 999 };
  assert.equal(storyTick(g).step, "showcase-setup");
  const away = structuredClone(g);
  for (const t of away.trainees) t.activity = { kind: "job", jobId: "j", daysLeft: 1 };
  assert.equal(storyTick(away).step, "hub");
});

test("street stage: from day 14, again 14 days after each one, and it waits when ignored", () => {
  const g = agency(3);
  const ids = g.trainees.map((t) => t.id);
  assert.equal(streetOpen({ ...g, day: STREET_FIRST_DAY - 1 }), false);
  assert.equal(runStreetStage({ ...g, day: 5 }, ids, "dance").street, undefined);
  for (const day of [STREET_FIRST_DAY, 40, 200]) assert.ok(streetOpen({ ...g, day }), `day ${day}`);
  assert.equal(streetOpen({ ...g, day: 20, step: "scene-vanta" }), false);
  const played = runStreetStage({ ...g, day: 40 }, ids, "dance");
  assert.equal(streetDay(played), 40 + STREET_EVERY);
  assert.equal(streetOpen(played), false);
  assert.equal(runStreetStage(played, ids, "dance"), played, "not twice in a row");
  assert.ok(streetOpen({ ...played, day: 54, phase: 1, phaseDone: true }), "Fase 1 too");
  assert.equal(runStreetStage({ ...played, day: 54 }, ids.slice(0, 1), "ballad").street.times, 2);
});

test("street stage: 1 to 3 free trainees with energy 30, small reward, no fame, no paid-job goal", () => {
  const g = { ...agency(5), day: 20, week: { index: 2, start: 14, train: 0, jobs: 0, exhausted: 0 } };
  const ids = g.trainees.map((t) => t.id);
  assert.equal(runStreetStage(g, [], "dance"), g);
  assert.equal(runStreetStage(g, ids.slice(0, 4), "dance"), g);
  assert.equal(runStreetStage(g, ["nobody"], "dance"), g);
  const tired = structuredClone(g);
  tired.trainees[0].energy = STREET_MIN_ENERGY - 1;
  assert.equal(runStreetStage(tired, [ids[0]], "dance"), tired);
  tired.trainees[0].energy = STREET_MIN_ENERGY;
  assert.notEqual(runStreetStage(tired, [ids[0]], "dance"), tired);
  const busy = structuredClone(g);
  busy.trainees[1].activity = { kind: "job", jobId: "j", daysLeft: 1 };
  assert.equal(runStreetStage(busy, ids.slice(0, 2), "dance"), busy);

  const next = runStreetStage(g, ids.slice(0, 2), "hiphop", perf(1));
  assert.equal(next.fame, g.fame);
  assert.deepEqual(next.week, g.week);
  assert.equal(next.objectives.job, false);
  assert.ok(next.fans > g.fans && next.fans - g.fans <= STREET_PRIZE.SS.fans);
  assert.ok(next.money - g.money <= 0.5 * M);
  for (const i of [0, 1]) {
    assert.equal(next.trainees[i].energy, g.trainees[i].energy - STREET_ENERGY);
    assert.ok(next.trainees[i].mood > g.trainees[i].mood);
  }
  assert.deepEqual(next.trainees[2], g.trainees[2]);
  assert.equal(next.log[0].key, "logStreet");
  assert.equal(next.street.performance.accuracy, 1);
  // A better grade is never worth less.
  for (let i = 1; i < RANKS.length; i += 1) for (const k of ["fans", "money", "mood"]) assert.ok(STREET_PRIZE[RANKS[i]][k] >= STREET_PRIZE[RANKS[i - 1]][k]);
});

test("street stage: marked in the 7-day strip only on the day it opens", () => {
  const g = agency(3);
  const marked = (s) => upcomingDays(s, 7).filter((d) => d.markers.some((m) => m.kind === "street")).map((d) => d.day);
  assert.deepEqual(marked({ ...g, day: 7 }), []);
  assert.deepEqual(marked({ ...g, day: 10 }), [14]);
  assert.deepEqual(marked({ ...g, day: 14 }), [14]);
  assert.deepEqual(marked({ ...g, day: 15 }), []);
  assert.deepEqual(marked({ ...g, day: 26, street: { day: 15, times: 1 } }), [29]);
});

/* ------------------------------------------------------------------ */
/* Saves                                                               */
/* ------------------------------------------------------------------ */

test("saves: old ones load without stage data, new ones keep it, broken records are dropped", async () => {
  let g = agency(3);
  for (let i = 0; i < 20; i += 1) g = advanceDay(g).state;
  const ids = g.trainees.map((t) => t.id);
  const old = { ...g, showcase: { lineup: ids, song: "dance", score: 61, grade: "A", money: 50 * M, fans: 300, fame: 18 } };
  const loaded = migrateGame(old);
  assert.ok(loaded.ok);
  assert.deepEqual(loaded.game, old);
  assert.ok(streetOpen(loaded.game), "an old save past day 14 can go to the street at once");

  let now = runStreetStage(g, ids, "ballad", perf(0.7));
  now = runShowcase(now, ids, "dance", perf(0.9));
  const back = await importSave(await exportCode(now));
  assert.ok(back.ok);
  assert.deepEqual(back.game, now);

  const broken = migrateGame({ ...now, street: { day: "soon" }, showcase: { ...now.showcase, performance: "great" } });
  assert.ok(broken.ok);
  assert.equal(broken.game.street, undefined);
  assert.equal(broken.game.showcase.performance, undefined);
  assert.equal(broken.game.showcase.score, now.showcase.score);
});
