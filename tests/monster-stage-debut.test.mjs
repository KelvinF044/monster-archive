/** Fase 2, package 1: the concept, the single, the seven on the stage, the rehearsals, and what is saved. */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { debutAgency, passDays, storyAgency } from "../scripts/monster-stage-story-save.mjs";
import * as D from "../src/app/games/monster-stage/debut.ts";
import { singleSheet } from "../src/app/games/monster-stage/content/debut-songs.ts";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { clone, dateOf } from "../src/app/games/monster-stage/engine.ts";
import { debutDate } from "../src/app/games/monster-stage/final.ts";
import * as G from "../src/app/games/monster-stage/guide.ts";
import { upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";
import { breathOf, buildChart } from "../src/app/games/monster-stage/stage/chart.ts";
import { hitWindow } from "../src/app/games/monster-stage/stage/judge.ts";
import { buildSong } from "../src/app/games/monster-stage/stage/music/song.ts";
import * as S from "../src/app/games/monster-stage/stage/seven.ts";

const STYLES = ["ballad", "dance", "hiphop"], PLAY = (accuracy, mode = "play") => ({ mode, level: "normal", accuracy, maxCombo: 9, perfect: 9, good: 9, miss: 1 });
const PARTS = D.PARTS, name = Object.fromEntries(PARTS.map((p) => [p, p]));
const edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const r = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(r.ok, "the save opens"); return r.game; };
const ready = debutAgency({ at: "ready" }), chosen = debutAgency();
/* ------------------------------------------------------------------ music */

test("songs of before: byte by byte the same (seeds 1 to 300 of each style)", () => {
  const before = {
    ballad: "a2c7dccadc725922a09645e9f6ff2637769bd4935b3e434f7e0dddc4410496b8",
    dance: "68fd14e756ec6aafefa45020db240aa0ecdae0a76ce963dd83c484e628760577",
    hiphop: "3fc043af2f457205d20930b199350b84b3c9cc92a879741e23afb718d5026156",
  };
  for (const style of STYLES) {
    const hash = createHash("sha256");
    for (let seed = 1; seed <= 300; seed += 1) hash.update(JSON.stringify(buildSong(style, seed)));
    assert.equal(hash.digest("hex"), before[style], style);
  }
});

test("single: 60 to 75 s, every section, one written line for each line of words, the same song every time", () => {
  for (const style of STYLES) for (const concept of D.CONCEPTS) for (const seed of [1, 97, 4242]) {
    const song = buildSong(style, seed, "single", concept), where = `${style} ${concept} ${seed}`;
    assert.deepEqual(song, buildSong(style, seed, "single", concept), where);
    assert.ok(song.duration >= 60 && song.duration <= 75, `${where}: ${song.duration}`);
    assert.deepEqual(new Set(song.sections.map((x) => x.id)), new Set(["intro", "verse", "rap", "pre", "chorus", "bridge", "killing", "outro"]), where);
    song.sections.slice(1).forEach((x, i) => assert.ok(Math.abs(x.start - song.sections[i].end) < 1e-6, `${where}: a hole before ${x.id}`));
    const sheet = singleSheet("pt-BR", concept, style);
    for (const x of song.sections) {
      const part = S.PART_OF[x.id];
      assert.equal(x.lines?.length ?? 0, part ? sheet.lines[part].length : 0, `${where}: lines of ${x.id}`);
      for (const line of x.lines ?? []) assert.ok(line.start >= x.start - 1e-6 && line.end <= x.end + 1e-6 && line.end > line.start, `${where}: a line out of ${x.id}`);
    }
  }
});

test("single: the concept changes the tempo or the band of every style", () => {
  for (const style of STYLES) {
    const all = D.CONCEPTS.map((c) => buildSong(style, 7, "single", c));
    assert.ok(new Set(all.map((x) => x.bpm)).size >= 3, `${style}: ${all.map((x) => x.bpm)}`);
    const bands = all.map((x) => [...new Set(x.score.notes.map((n) => n.inst))].sort().join());
    assert.ok(new Set(bands).size >= 4, `${style}: the same band in most concepts`);
  }
});

/* ------------------------------------------------------------------ seven on the stage */

test("seven: whoever sings stands in the middle, nobody is in two lanes, and everybody gets the front", () => {
  const { single } = D.debutWork(ready), cast = S.singlePerformers(ready), fronts = S.frontsOf(single.voices);
  assert.deepEqual(cast.map((p) => p.id), PARTS.map((p) => single.voices.parts[p]));
  for (const [section, trio] of Object.entries(fronts)) {
    assert.equal(new Set(trio).size, 3, section);
    if (S.PART_OF[section]) assert.equal(cast[trio[1]].id, single.voices.parts[S.PART_OF[section]], section);
  }
  assert.equal(cast[fronts.outro[1]].id, single.voices.extras.final);
  assert.equal(new Set(Object.values(fronts).flat()).size, 7);
});

test("seven: a hole in the voices is covered, and no part stays silent", () => {
  const { single } = D.debutWork(ready), left = edit(ready, (s) => { s.trainees = s.trainees.filter((t) => t.id !== single.voices.parts.rap); });
  const voices = S.coveredVoices(left, single.voices), here = new Set(left.trainees.map((t) => t.id));
  assert.ok([...Object.values(voices.parts), ...Object.values(voices.extras)].every((id) => here.has(id)));
  const cast = S.singlePerformers(left);
  assert.equal(cast.length, 6);
  for (const trio of Object.values(S.frontsOf(voices))) { assert.equal(new Set(trio).size, 3); assert.ok(trio.every((i) => i >= 0 && i < 6)); }
  assert.equal(S.coveredVoices(ready, single.voices), single.voices, "with the seven at home nothing changes");
});

test("seven: the window is the one of whoever is on that lane when the note comes", () => {
  const { single } = D.debutWork(ready), song = buildSong(single.style, single.seed, "single", "retro");
  const show = S.sevenShow(edit(ready, (s) => { s.trainees.forEach((t, i) => { t.energy = 30 + i * 10; }); }), singleSheet("en", "retro", single.style), name);
  const windowOf = S.sevenWindows(song, show, false);
  for (const x of song.sections) for (const lane of [0, 1, 2]) assert.deepEqual(windowOf({ t: x.start, lane }), hitWindow(show.performers[show.fronts[x.id][lane]], false), x.id);
});

test("seven: every written word is sung, in order, by the clock", () => {
  for (const style of STYLES) for (const concept of D.CONCEPTS) for (const locale of ["pt-BR", "en"]) {
    const song = buildSong(style, 11, "single", concept), { lines } = singleSheet(locale, concept, style), out = S.singleLyrics(song, lines);
    const written = song.sections.flatMap((x) => (S.PART_OF[x.id] ? lines[S.PART_OF[x.id]] : []));
    assert.deepEqual(out.map((l) => l.words.map((w) => w.text).join(" ").replace(/\s+/g, " ").trim()), written.map((t) => t.replace(/\s+/g, " ").trim()), `${style} ${concept} ${locale}`);
    let last = -1;
    for (const line of out) for (const w of line.words) { assert.ok(w.t >= last - 1e-6, `${style} ${concept}: ${w.text} is early`); last = w.t; }
  }
});

test("seven: the notes are fair when the places change", () => {
  for (const style of STYLES) for (const concept of D.CONCEPTS) for (const level of ["easy", "normal"]) {
    const song = buildSong(style, 5, "single", concept), chart = buildChart(song, level);
    assert.ok(chart.length > 30, `${style} ${concept} ${level}: ${chart.length}`);
    // The hands rest while the trio changes, and the star is for whoever has the killing part (in the middle).
    for (const x of song.sections.slice(0, -1)) assert.ok(chart.every((n) => n.t < x.end - breathOf(song) + 1e-6 || n.t >= x.end - 1e-6), `${style} ${concept} ${level}: a note while ${x.id} ends`);
    assert.ok(chart.some((n) => n.kind === "star") && chart.every((n) => n.kind !== "star" || n.lane === 1));
    for (const n of chart) assert.equal(S.sectionAt(song, n.t)?.id, S.sectionAt(song, n.t + (n.dur ?? 0) * 0.98)?.id, `${style} ${concept} ${level}: a long note crosses into another trio at ${n.t}`);
  }
});

/* ------------------------------------------------------------------ rules */

test("concept: free to change until the recording, one memory and one line in the log", () => {
  assert.equal(D.debutTodo(chosen), "concept");
  let s = D.chooseConcept(chosen, "rebel");
  assert.equal(D.debutWork(chosen).concept, undefined, "the old state was not touched");
  assert.equal(D.chooseConcept(s, "rebel"), s);
  s = D.chooseConcept(s, "dreamy");
  assert.equal(s.money, chosen.money);
  assert.equal(s.seed, chosen.seed, "the seed never moves");
  assert.equal(s.log.filter((l) => l.key === "logConcept").length, 1);
  assert.equal(s.memories.filter((m) => m.id === "concept").length, 1);
  assert.equal(D.chooseConcept(ready, "rebel"), ready, "on the cover already");
  assert.equal(D.chooseConcept(storyAgency(), "rebel").debutRoom, undefined, "Fase 1 does not open the room");
});

test("single: charged once, only with everything filled in, and the even share is worth what the screen says", () => {
  const s = debutAgency({ at: "concept" }), voices = D.suggestVoices(s);
  assert.equal(new Set(Object.values(voices.parts)).size, 7);
  assert.equal(D.voicesResult(s, voices).fit, 100);
  const twice = { ...voices, parts: { ...voices.parts, rap: voices.parts.verse } };
  assert.equal(D.startSingle(s, { style: "dance", voices: twice, budget: "simple" }), s);
  const poor = { ...s, money: D.singleCost(s, "simple") - 1 };
  assert.equal(D.startSingle(poor, { style: "dance", voices, budget: "simple" }), poor);
  assert.equal(D.debutTodo(poor), null, "no badge for what can't be paid");
  for (const budget of D.SINGLE_BUDGETS) {
    const next = D.startSingle(s, { style: "hiphop", voices, budget });
    assert.equal(s.money - next.money, D.singleCost(s, budget));
    assert.equal(D.startSingle(next, { style: "hiphop", voices, budget }), next, "never paid twice");
    assert.equal(next.seed, s.seed);
    assert.equal(next.debutRoom.single.readyDay, s.day + D.SINGLE[budget].days);
  }
  const even = D.startSingle({ ...s, harmony: 50 }, { style: "dance", voices, budget: "simple" });
  assert.equal(even.debutRoom.single.share, "even");
  assert.equal(even.harmony, 50 + D.SHARE_HARMONY);
  const star = voices.parts.chorus, push = D.startSingle({ ...s, harmony: 50 }, { style: "dance", voices: { ...voices, extras: { echo: star, harmony: star, final: star } }, budget: "simple" });
  assert.equal(push.debutRoom.single.share, "star");
  assert.equal(push.harmony, 50);
});

test("single: demos are the same ones after a reload, and the recording ends on its day", () => {
  const s = debutAgency({ at: "recording" }), at = s.debutRoom.single.readyDay;
  assert.deepEqual(D.singleDemos(s, "retro"), D.singleDemos(load(s), "retro"));
  assert.equal(D.singleStep(s), "recording");
  assert.equal(D.rehearse(s), s);
  const near = passDays(s, at - s.day - 1);
  assert.equal(D.singleStep(near), "recording");
  assert.ok(upcomingDays(near).some((d) => d.day === at && d.markers.some((m) => m.kind === "single")));
  const done = passDays(near, 1);
  assert.equal(D.singleStep(done), "ready");
  assert.equal(done.log.filter((l) => l.key === "logSingleReady").length, 1);
  // The music video (package 2) comes first when there is money for it.
  assert.equal(D.debutTodo(done), "shoot");
  assert.equal(D.debutTodo({ ...done, money: 0 }), "rehearsal");
});

test("rehearsal: the numbers on the screen are the whole sum", () => {
  for (const accuracy of [0, 0.37, 0.5, 0.81, 1]) for (const level of [20, 60, 95, 200]) {
    const s = edit(ready, (g) => { for (const t of g.trainees) for (const k of Object.keys(t.attrs)) t.attrs[k] = Math.min(100, Math.round((t.attrs[k] * level) / 95)); });
    const { score, pieces } = D.rehearsalResult(s, accuracy);
    assert.deepEqual(Object.keys(pieces), [...D.REHEARSAL_PIECES]);
    assert.equal(Object.values(pieces).reduce((a, b) => a + b, 0), score);
    assert.ok(score >= 0 && score <= 100);
    if (score > 0 && score < 100) assert.equal(pieces.panel, -D.REHEARSAL_BAR);
  }
});

test("rehearsal: training is worth more than reflexes, and the automatic mode is never punished", () => {
  const less = edit(ready, (s) => { for (const t of s.trainees) for (const k of Object.keys(t.attrs)) t.attrs[k] = Math.round(t.attrs[k] * 0.75); });
  assert.ok(D.rehearsalResult(ready, 0).score > D.rehearsalResult(less, 1).score, "trained and missing beats untrained and perfect");
  const auto = D.rehearse(ready), half = D.rehearse(ready, PLAY(0.5)), none = D.rehearse(ready, PLAY(0));
  assert.equal(auto.debutRoom.best.score, half.debutRoom.best.score);
  assert.ok(auto.debutRoom.best.score > none.debutRoom.best.score);
  assert.equal(auto.harmony, D.rehearse(ready, PLAY(1)).harmony, "what they gain does not depend on the hands");
});

test("rehearsal: one every five days makes them better, the others are free fun, and the best one stays", () => {
  let s = D.rehearse(edit(ready, (g) => { g.harmony = 40; }), PLAY(1));
  const { score } = s.debutRoom.best;
  assert.equal(s.harmony, 40 + D.REHEARSAL.harmony);
  assert.ok(s.debutRoom.rehearsals[0].counted);
  assert.ok(D.theSeven(s).every((t) => t.energy === ready.trainees.find((x) => x.id === t.id).energy - D.REHEARSAL.energy));
  assert.equal(s.memories.filter((m) => m.id === "firstRehearsal").length, 1);
  assert.equal(D.rehearsalWait(s), D.REHEARSAL.every);
  assert.equal(D.debutTodo({ ...s, money: 0 }), null);
  const again = D.rehearse(s, PLAY(0));
  assert.equal(again.harmony, s.harmony);
  assert.deepEqual(D.theSeven(again).map((t) => t.energy), D.theSeven(s).map((t) => t.energy));
  assert.equal(again.debutRoom.rehearsals.length, 2);
  assert.ok(!again.debutRoom.rehearsals[0].counted);
  assert.equal(again.debutRoom.best.score, score, "a worse one never erases the best");
  assert.equal(again.log.filter((l) => l.key === "logRehearsal").length, 1);
  for (let i = 0; i < 9; i += 1) s = D.rehearse(s, PLAY(0));
  assert.equal(s.debutRoom.rehearsals.length, D.REHEARSALS_KEPT);
  assert.equal(s.debutRoom.best.score, score);
  assert.equal(D.rehearsalGain({ ...s, day: s.day + D.REHEARSAL.every }), true);
});

test("rehearsal: somebody at a job or without energy closes the stage, and being tired is no problem for fun", () => {
  const id = D.theSeven(ready)[2].id, who = (fn) => edit(ready, (s) => fn(s.trainees.find((t) => t.id === id)));
  const away = who((t) => { t.activity = { kind: "job", jobId: "x", until: 999 }; }), tired = who((t) => { t.energy = 5; });
  assert.deepEqual([D.rehearsalBlock(away).away.length, D.rehearsalBlock(away).open], [1, false]);
  assert.equal(D.rehearse(away), away);
  assert.deepEqual([D.rehearsalBlock(tired).tired.length, D.rehearsalBlock(tired).open], [1, false]);
  assert.equal(D.debutTodo(tired), null, "no badge for a closed stage");
  const fun = edit(tired, (s) => { s.debutRoom.gainDay = s.day - 1; });
  assert.ok(D.rehearsalBlock(fun).open);
  assert.equal(D.rehearse(fun).trainees.find((t) => t.id === id).energy, 5);
});

test("the date: always a Saturday ahead, for an old save, a late final and an unfinished single", () => {
  assert.equal(dateOf(chosen.plot.debut.date).getUTCDay(), 6);
  assert.equal(chosen.plot.debut.date, debutDate(chosen.day));
  const old = load(edit(chosen, (s) => { delete s.debutRoom; s.day = s.plot.debut.date + 40; }));
  assert.ok(old.plot.debut.date > old.day);
  assert.equal(old.plot.debut.date, debutDate(old.day), "nothing prepared: the whole time again");
  const late = edit(ready, (s) => { s.day = s.plot.debut.date - 1; }), moved = passDays(late, 1);
  assert.ok(moved.plot.debut.date >= moved.day + 14 && moved.plot.debut.date <= moved.day + 20);
  assert.equal(dateOf(moved.plot.debut.date).getUTCDay(), 6);
  assert.equal(moved.debutRoom.moved, 1);
  assert.equal(moved.log.filter((l) => l.key === "logDebutMoved").length, 1);
  assert.deepEqual(load(moved).plot.debut, moved.plot.debut, "loading does not move it again");
  assert.ok(upcomingDays(late).some((d) => d.markers.some((m) => m.kind === "debut")));
  assert.ok(upcomingDays(storyAgency()).every((d) => d.markers.every((m) => m.kind !== "debut" && m.kind !== "single")));
});

test("texts: every line of the log and of the news has words in both languages", () => {
  const s = passDays(edit(D.rehearse(ready), (g) => { g.day = g.plot.debut.date - 1; }), 1);
  const lines = [...s.log, ...ready.log, { key: "eventSingleReady" }, { key: "eventDebutMoved", vars: { day: s.plot.debut.date } }].filter((l) => /Concept|Single|Rehearsal|DebutMoved/.test(l.key));
  assert.ok(new Set(lines.map((l) => l.key)).size >= 7);
  for (const locale of ["pt-BR", "en"]) for (const l of lines) {
    const text = debutText(locale, l, (n) => `₩${n}`);
    assert.ok(text && !/[{}]|undefined|NaN/.test(text), `${locale} ${l.key}: ${text}`);
  }
});

test("goals and guide: three steps of package 1, and the pages that open with the seven", () => {
  const done = (s) => ["concept", "single", "rehearsal"].map((id) => D.debutGoals(s).find((g) => g.id === id).done);
  assert.deepEqual(done(chosen), [false, false, false]);
  assert.deepEqual(done(ready), [true, true, false]);
  assert.deepEqual(done(D.rehearse(ready)), [true, true, true]);
  const later = G.GUIDE.filter((t) => !t.open(storyAgency()) && t.open(ready));
  // Five for the room and one for the night (package 3); the other three of the package wait for the debut.
  assert.equal(later.length, 6);
  assert.ok(later.every((t) => t.chapter === "road"));
});

/* ------------------------------------------------------------------ save */

test("save: the room survives a reload and an export", async () => {
  const s = D.rehearse(ready, PLAY(0.8)), back = await importSave(await exportCode(s));
  assert.ok(back.ok);
  assert.deepEqual(back.game.debutRoom, s.debutRoom);
  assert.deepEqual(load(s).debutRoom, s.debutRoom);
  assert.equal(load(storyAgency()).debutRoom, undefined);
});

test("save: a broken piece goes alone, and what was paid stays paid", () => {
  const s = D.rehearse(ready, PLAY(0.8)), broken = (fn) => load(edit(s, (g) => fn(g.debutRoom)));
  const noVoice = broken((d) => { d.single.voices.parts.rap = "nobody"; });
  assert.equal(noVoice.debutRoom.single, undefined);
  assert.equal(noVoice.debutRoom.concept, s.debutRoom.concept);
  assert.equal(noVoice.money, s.money);
  const mended = broken((d) => { d.single.budget = "gold"; d.single.fit = "x"; d.single.voices.extras.echo = 3; });
  assert.equal(D.singleStep(mended), "ready", "a broken number does not cost the recording");
  assert.ok(D.voicesReady(mended, mended.debutRoom.single.voices));
  assert.ok(Number.isFinite(mended.debutRoom.single.fit));
  const list = broken((d) => { d.rehearsals = [null, { day: "x" }, ...d.rehearsals]; });
  assert.equal(list.debutRoom.rehearsals.length, 1);
  assert.equal(broken((d) => { delete d.best; }).debutRoom.best.score, s.debutRoom.best.score);
  const gain = broken((d) => { delete d.gainDay; });
  assert.equal(D.rehearsalGain(gain), false, "the same day never counts twice");
  assert.equal(load(edit(s, (g) => { g.debutRoom = "junk"; })).debutRoom, undefined);
  assert.equal(load(edit(s, (g) => { delete g.plot.debut; })).debutRoom, undefined, "without the seven there is no room");
});
