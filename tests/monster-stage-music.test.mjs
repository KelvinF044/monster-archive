import test from "node:test";
import assert from "node:assert/strict";

import { WRITTEN_LINES, buildSong, lineBars } from "../src/app/games/monster-stage/stage/music/song.ts";
import { SCALES, fitLine, inScale, mod12, readChords, readLine } from "../src/app/games/monster-stage/stage/music/theory.ts";
import { COUNT_IN_BEATS, createStagePlayer } from "../src/app/games/monster-stage/stage/music/player.ts";
import { LYRIC_EARLY, lineAt, lyricLines } from "../src/app/games/monster-stage/stage/lyrics.ts";
import { chorusOf, playDemo } from "../src/app/games/monster-stage/stage/music/demo.ts";

const STYLES = ["ballad", "dance", "hiphop"];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance;
const eachSong = (check) => { for (const style of STYLES) for (const seed of SEEDS) check(buildSong(style, seed), `${style} ${seed}`); };
const leadOf = (song) => song.score.notes.filter((n) => n.inst === "lead");
const at = (list, t) => list.filter((x) => x.start <= t + 1e-6).at(-1);

test("the same style and seed always give the same song, and seeds change it", () => {
  for (const style of STYLES) {
    for (const seed of [1, 2, 77]) assert.deepEqual(buildSong(style, seed), buildSong(style, seed));
    const tunes = new Set(SEEDS.map((seed) => leadOf(buildSong(style, seed)).map((n) => `${n.midi}@${n.t.toFixed(2)}`).join(" ")));
    assert.ok(tunes.size > 100, `${style}: only ${tunes.size} different melodies in 200 seeds`);
  }
  assert.deepEqual(buildSong("dance"), buildSong("dance", 1));
  assert.ok(buildSong("dance", NaN).cues.length && buildSong("dance", -3.5).cues.length && buildSong("dance", 2 ** 31).cues.length);
});

test("songs last 30 to 40 seconds and their sections follow each other", () => {
  eachSong((song, name) => {
    assert.ok(song.duration >= 30 && song.duration <= 40, `${name}: ${song.duration}`);
    assert.ok(near(song.beat, 60 / song.bpm));
    assert.equal(song.sections[0].start, 0);
    song.sections.forEach((s, i) => { if (i) assert.ok(near(s.start, song.sections[i - 1].end), name); assert.ok(s.end > s.start); });
    assert.ok(near(song.sections.at(-1).end, song.duration), name);
    const ids = song.sections.map((s) => s.id);
    assert.deepEqual(ids, song.style === "ballad" ? ["intro", "verse", "chorus", "killing", "chorus", "outro"] : ["intro", "verse", "pre", "chorus", "killing", "chorus", "outro"]);
  });
});

test("cues are sorted, inside the song, on the 16th grid, and match what is played", () => {
  eachSong((song, name) => {
    const step = song.beat / 4;
    const played = new Set(song.score.notes.map((n) => `${n.t.toFixed(4)}`));
    song.cues.forEach((c, i) => {
      if (i) assert.ok(c.t >= song.cues[i - 1].t, name);
      assert.ok(c.t >= 0 && c.t < song.duration, `${name}: cue at ${c.t}`);
      assert.ok(near(c.t / step, Math.round(c.t / step), 1e-4), `${name}: cue off the grid at ${c.t}`);
      assert.ok(c.strength > 0 && c.strength <= 1, name);
      assert.ok(played.has(c.t.toFixed(4)), `${name}: nothing sounds at ${c.t}`);
      if (c.kind === "melody") assert.ok(c.dur > 0 && c.pitch >= 48 && c.pitch <= 100 && c.t + c.dur <= song.duration + 1e-6, `${name}: ${JSON.stringify(c)}`);
    });
    assert.equal(new Set(song.cues.map((c) => `${c.kind}@${c.t.toFixed(4)}`)).size, song.cues.length, `${name}: repeated cue`);
    for (const s of song.sections) assert.ok(song.cues.some((c) => c.t >= s.start - 1e-6 && c.t < s.end - 1e-6), `${name}: ${s.id} has no cues`);
    // The last hit: everybody together at the start of the outro.
    const end = song.sections.at(-1).start;
    for (const kind of ["kick", "melody", "accent"]) assert.ok(song.cues.some((c) => near(c.t, end) && c.kind === kind), `${name}: no ${kind} in the last hit`);
  });
});

test("the melody stays in the scale, lands on chord tones and never jumps more than an octave", () => {
  eachSong((song, name) => {
    const lead = leadOf(song), bar = song.beat * 4;
    assert.ok(lead.length > 30, `${name}: ${lead.length} notes`);
    lead.forEach((n, i) => {
      assert.ok(inScale(n.midi, at(song.score.keys, n.t)), `${name}: ${n.midi} at ${n.t.toFixed(2)} is outside the scale`);
      const half = (n.t % (bar / 2)) / song.beat;
      if (near(half, 0, 1e-4) || near(half, 2, 1e-4)) assert.ok(at(song.score.chords, n.t).pcs.includes(mod12(n.midi)) || crosses(song, n), `${name}: ${n.midi} on a strong beat at ${n.t.toFixed(2)} is not in the chord`);
      const prev = lead[i - 1];
      if (prev) {
        assert.ok(Math.abs(n.midi - prev.midi) <= 12, `${name}: leap of ${n.midi - prev.midi}`);
        assert.ok(n.t >= prev.t + prev.dur - 1e-6, `${name}: two lead notes at once`);
      }
    });
    const range = lead.map((n) => n.midi);
    assert.ok(Math.min(...range) >= 55 && Math.max(...range) <= 86, `${name}: range ${Math.min(...range)}-${Math.max(...range)}`);
  });
});
/** A note that starts just before a chord change belongs to the next chord. */
const crosses = (song, n) => song.score.chords.some((c) => c.start > n.t + 1e-6 && c.start < n.t + n.dur && c.pcs.includes(mod12(n.midi)));

test("held lead notes never rub against the chord", () => {
  eachSong((song, name) => {
    for (const n of leadOf(song)) {
      if (n.dur < song.beat * 0.7) continue;
      for (const c of song.score.chords.filter((x) => x.start < n.t + n.dur - 0.05 && x.end > n.t + 0.05)) {
        const pc = mod12(n.midi);
        assert.ok(c.pcs.includes(pc) || !c.pcs.includes(mod12(pc - 1)), `${name}: ${n.midi} against ${c.pcs} at ${n.t.toFixed(2)}`);
      }
    }
  });
});

test("the drums leave in the killing part and the last chorus is fuller than the first", () => {
  eachSong((song, name) => {
    const count = (s, insts) => song.score.notes.filter((n) => n.t >= s.start - 1e-6 && n.t < s.end - 1e-6 && insts.includes(n.inst)).length / (s.end - s.start);
    const killing = song.sections.find((s) => s.id === "killing"), [first, last] = song.sections.filter((s) => s.id === "chorus");
    assert.equal(count(killing, ["kick"]), 0, name);
    assert.ok(count(killing, ["lead"]) > 0, name);
    assert.ok(count(last, ["harmony", "choir", "pluck", "saws", "strings", "brass"]) >= count(first, ["harmony", "choir", "pluck", "saws", "strings", "brass"]) - 0.5, name);
  });
});

test("every written line fills its bars exactly", () => {
  for (const [name, { bars, lines }] of Object.entries(WRITTEN_LINES)) lines.forEach((line, i) => assert.deepEqual(lineBars(line), Array(bars).fill(1), `${name} ${i}`));
});

test("a line bends to the harmony without losing its rhythm", () => {
  const key = { tonic: 60, mode: "major" };
  const chords = readChords("I . | III7 .", 0, () => key);
  const notes = fitLine("4:8 2:2 3:6 | 5:4 1:4 5:8", 0, chords);
  assert.deepEqual(notes.map((n) => [n.step, n.len]), readLine("4:8 2:2 3:6 | 5:4 1:4 5:8").tokens.map((t) => [t.step, t.len]));
  assert.ok(notes.every((n) => SCALES.major.includes(mod12(n.midi))));
  assert.notEqual(notes[0].midi, 65, "F held over C is moved");
  assert.ok([4, 11, 2].includes(mod12(notes.at(-1).midi)), "G over an E major chord is moved");
});

test("without an AudioContext the player is a silent clock that counts in, pauses and resumes exactly", async () => {
  assert.equal(typeof globalThis.AudioContext, "undefined");
  const song = buildSong("dance", 1), player = createStagePlayer(song, { muted: false, volume: 0.8 });
  const first = -COUNT_IN_BEATS * song.beat, sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  assert.ok(near(player.time(), first));
  await player.start();
  await sleep(60);
  const t = player.time();
  assert.ok(t > first + 0.04 && t < first + 0.4, `${t}`);
  player.hit("perfect", 1); player.setCrowd(0.5); player.setMuted(true); player.setVolume(0.3);
  player.pause();
  const paused = player.time();
  await sleep(40);
  assert.equal(player.time(), paused);
  await player.resume();
  const back = player.time();
  assert.ok(back >= paused && back < paused + 0.03, `${paused} -> ${back}`);
  await sleep(30);
  assert.ok(player.time() > back);
  player.stop(); player.stop();
  const end = player.time();
  await sleep(20);
  assert.equal(player.time(), end);
});

test("when the browser never unlocks the sound, the game goes on with the silent clock", async () => {
  let closed = 0;
  globalThis.AudioContext = class { state = "suspended"; currentTime = 0; resume() { return new Promise(() => {}); } suspend() { return Promise.resolve(); } close() { closed += 1; return Promise.resolve(); } };
  try {
    const player = createStagePlayer(buildSong("ballad", 1), { muted: false, volume: 1 });
    await player.start();
    const t = player.time();
    await new Promise((done) => setTimeout(done, 50));
    assert.ok(player.time() > t + 0.03);
    assert.equal(closed, 1);
    player.stop();
  } finally { delete globalThis.AudioContext; }
});

/* ------------------------------------------------------------------ demo of the group's song (P4) */

test("a demo is exactly the first chorus, with the filter where it would be", () => {
  for (const style of ["ballad", "dance", "hiphop"]) for (const seed of [2, 77, 4000, 9001]) {
    const song = buildSong(style, seed), chorus = song.sections.find((s) => s.id === "chorus"), demo = chorusOf(song);
    assert.ok(near(demo.duration, chorus.end - chorus.start) && demo.duration > 7 && demo.duration < 12, `${style} ${demo.duration}`);
    assert.deepEqual(demo.sections.map((s) => s.id), ["chorus"]);
    assert.equal(demo.score.notes.length, song.score.notes.filter((n) => n.t >= chorus.start - 1e-6 && n.t < chorus.end - 1e-6).length);
    assert.ok(demo.score.notes.every((n) => n.t >= 0 && n.t < demo.duration && n.dur > 0 && n.t + n.dur < demo.duration + 0.36));
    assert.ok(demo.score.notes.some((n) => n.inst === "lead"));
    assert.ok(demo.score.keys.length >= 1 && demo.score.sweeps[0].t === 0 && demo.score.sweeps.every((p) => p.hz > 100));
  }
});

test("one demo at a time: a new one stops the other, onEnd only at the real end", async () => {
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms)), ended = [], real = performance.now.bind(performance);
  let jump = 0;
  performance.now = () => real() + jump;
  try {
    const a = playDemo("dance", 5, { muted: true, volume: 0.5, onEnd: () => ended.push("a") });
    await sleep(80);
    assert.ok(a.progress() > 0 && a.progress() < 0.2, `${a.progress()}`);
    const b = playDemo("ballad", 6, { muted: true, volume: 0.5, onEnd: () => ended.push("b") });
    await sleep(80);
    const stopped = a.progress();
    await sleep(40);
    assert.equal(a.progress(), stopped);
    jump = 60_000;
    await sleep(150);
    assert.deepEqual(ended, ["b"]);
    assert.equal(b.progress(), 1);
    a.stop(); b.stop(); b.stop();
  } finally { performance.now = real; }
});

/* The words of the group's own song (package P4). */
const CHORUS = ["one two three four five", "six seven eight", "nine ten eleven twelve", "this is the killing line"];

test("lyrics: whole lines in order, inside their sections, and the killing line only in the killing part", () => {
  for (const style of ["ballad", "dance", "hiphop"]) for (let seed = 1; seed <= 40; seed += 1) {
    const song = buildSong(style, seed), lines = lyricLines(song, CHORUS), where = `${style} ${seed}`;
    assert.deepEqual(lines.slice(0, 3).map((l) => l.words.map((w) => w.text).join(" ")), CHORUS.slice(0, 3), where);
    for (const [i, line] of lines.entries()) {
      const next = lines[i + 1];
      assert.ok(line.end - line.start > 1.2 && (!next || next.start >= line.end - 1e-6), `${where} line ${i}`);
      assert.equal(line.killing, line.words.map((w) => w.text).join(" ") === CHORUS[3], where);
      const section = song.sections.find((s) => line.start >= s.start - 1e-6 && line.start < s.end - 1e-6);
      assert.equal(section.id, line.killing ? "killing" : "chorus", where);
      assert.ok(line.words.every((w, k) => w.t >= line.start - 1e-6 && w.t < line.end && (!k || w.t >= line.words[k - 1].t)), `${where} words of line ${i}`);
    }
    assert.ok(lines.some((l) => l.killing), where);
  }
});

test("lyrics: a line shows a moment early, never over the one before", () => {
  const song = buildSong("dance", 5), lines = lyricLines(song, CHORUS), [first, second] = lines;
  assert.equal(lineAt(lines, 0), -1);
  assert.equal(lineAt(lines, first.start - LYRIC_EARLY - 0.01), -1);
  assert.equal(lineAt(lines, first.start - LYRIC_EARLY + 0.01), 0);
  assert.equal(lineAt(lines, second.start - 0.01), 0);
  assert.equal(lineAt(lines, second.start), 1);
  assert.equal(lineAt(lines, song.duration + 5), -1);
});
