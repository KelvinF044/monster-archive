/** Fase 2, package 2: the cut of the single, the film, the rules of the shoot, the countdown, and what is saved. */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { calm, debutAgency, passDays, storyAgency } from "../scripts/monster-stage-story-save.mjs";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import * as D from "../src/app/games/monster-stage/debut.ts";
import { clone, dateOf } from "../src/app/games/monster-stage/engine.ts";
import { upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import * as V from "../src/app/games/monster-stage/mv.ts";
import { NO_GROUP, SHOTS, SITE, buildFilm, filmOf } from "../src/app/games/monster-stage/mv/film.ts";
import { withDuration } from "../src/app/games/monster-stage/mv/webm.ts";
import { TAKE_POINTS, judgeTake } from "../src/app/games/monster-stage/road/filming.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";
import { CUT_SECONDS, cutSingle } from "../src/app/games/monster-stage/stage/music/cut.ts";
import { buildSong } from "../src/app/games/monster-stage/stage/music/song.ts";
import * as T from "../src/app/games/monster-stage/teasers.ts";

const STYLES = ["ballad", "dance", "hiphop"], LOCALES = ["pt-BR", "en"], near = (a, b) => Math.abs(a - b) < 1e-3;
const edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const r = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(r.ok, "the save opens"); return r.game; };
const ready = debutAgency({ at: "ready" }), filmed = debutAgency({ at: "filmed" }), mv = debutAgency({ at: "mv" }), counting = debutAgency({ at: "countdown" });
/** The plan of the house with one take each. */
const plan = (s, mark = "good") => V.suggestScenes(s).map((x) => ({ ...x, take: { mark, expression: "happy" } }));

/* ------------------------------------------------------------------ the song */

test("cut: the single is only read (the same songs as before the package)", () => {
  // Written with the code of package 1: 60 songs of each concept.
  const before = {
    ballad: "3206c62d5235934720f4afe011f9315cecce804cf78e98ee59ec1f80c12a7447",
    dance: "76d246b57d719b97cd905cb982cddeabecca9551403aec84d2fed7f8fd328a8c",
    hiphop: "f7b8942176905634f44bd0a12f0245c66632a5cbf5190876dcd93e7f7f916569",
  };
  for (const style of STYLES) {
    const hash = createHash("sha256");
    for (const concept of D.CONCEPTS) for (let seed = 1; seed <= 60; seed += 1) {
      const song = buildSong(style, seed, "single", concept);
      if (seed <= 6) { cutSingle(song); cutSingle(song, ["bridge"]); }
      hash.update(JSON.stringify(song));
    }
    assert.equal(hash.digest("hex"), before[style], style);
  }
});

test("cut: 28 to 34 s, whole bars, the four moments in order, and it ends with room to ring", () => {
  for (const style of STYLES) for (const concept of D.CONCEPTS) for (const seed of [1, 97, 4242, 77001]) {
    const single = buildSong(style, seed, "single", concept), { song, pieces } = cutSingle(single), bar = song.beat * 4, where = `${style} ${concept} ${seed}`;
    assert.ok(song.duration >= CUT_SECONDS.min && song.duration <= CUT_SECONDS.max, `${where}: ${song.duration}`);
    assert.deepEqual([...new Set(pieces.map((p) => p.moment))], [...V.MOMENTS], where);
    pieces.forEach((p, i) => {
      assert.ok(near(p.start, i ? pieces[i - 1].end : 0), `${where}: a hole before ${p.id}`);
      const bars = (p.end - p.start) / bar - (i === pieces.length - 1 ? 0.5 : 0);
      assert.ok(near(bars, Math.round(bars)), `${where}: ${p.id} has ${bars} bars`);
    });
    assert.ok(near(pieces.at(-1).end, song.duration), where);
    assert.ok(song.score.notes.every((n, i, all) => n.t >= 0 && n.t < song.duration && (!i || n.t >= all[i - 1].t)), where);
    // A cut that nobody hears: at each new piece a drum or a chord starts on its first beat, and nothing is silent for a whole bar.
    for (const p of pieces) assert.ok(song.score.notes.some((n) => Math.abs(n.t - p.start) < 0.03), `${where}: nothing starts ${p.id}`);
    for (let t = 0; t < song.duration - bar; t += bar) assert.ok(song.score.notes.some((n) => n.t < t + bar && n.t + n.dur > t), `${where}: silence at ${t}`);
    assert.deepEqual(cutSingle(single), { song, pieces }, where);
  }
});

/* ------------------------------------------------------------------ the film */

test("film: every shot is cut on a beat, they cover the song, sizes change, and two shots in a row are never the same", () => {
  for (const style of STYLES) for (const concept of D.CONCEPTS) for (const swap of [false, true]) {
    const s = debutAgency({ at: "recording", style, concept }), scenes = plan(s);
    if (swap) scenes.reverse();
    const film = filmOf({ game: s, locale: "pt-BR", scenes, budget: "full" }), { shots, song } = film, where = `${style} ${concept} ${swap}`;
    assert.ok(shots.length >= SHOTS.min && shots.length <= SHOTS.max, `${where}: ${shots.length} shots`);
    shots.forEach((x, i) => {
      const before = shots[i - 1];
      assert.ok(near(x.start, before ? before.end : 0) && x.end > x.start, `${where}: a hole before shot ${i}`);
      assert.ok(near(x.start / song.beat, Math.round(x.start / song.beat)), `${where}: shot ${i} is off the beat`);
      assert.deepEqual([x.set, x.camera, V.MOMENTS[x.scene]], [scenes[x.scene].set, scenes[x.scene].camera, x.moment], where);
      assert.ok(x.people.length && x.people.every((p) => scenes[x.scene].cast.includes(p.id)), where);
      if (x.size === "close") assert.equal(x.people.length, 1, where);
      if (before?.scene === x.scene) assert.ok(before.size !== x.size || before.people[0].id !== x.people[0].id, `${where}: shot ${i} is the one before`);
    });
    assert.ok(near(shots.at(-1).end, film.duration), where);
    assert.equal(new Set(shots.map((x) => x.size)).size, 3, `${where}: every size is used`);
    assert.ok(film.title_.end > film.title_.start && near(film.credits.end, film.duration), where);
    assert.ok(film.lines.length >= 4 && film.lines.every((l) => l.text && l.name && l.end > l.start && l.end <= film.duration), where);
  }
});

test("film: whoever sings is on screen when she is in the scene, and the face of each take is seen", () => {
  const s = edit(filmed, (g) => { g.debutRoom.video.scenes.forEach((x, i) => { x.take = { mark: "perfect", expression: ["excited", "sad", "tired", "excited"][i] }; }); }), film = buildFilm(s, "en"), { voices } = s.debutRoom.single, chorus = voices.parts.chorus;
  assert.ok(film.shots.filter((x) => x.moment === "chorus" && x.people.some((p) => p.id === chorus && p.sings)).length >= 2);
  s.debutRoom.video.scenes.forEach((scene, i) => assert.ok(film.shots.some((x) => x.scene === i && x.people.some((p) => p.id === scene.cast[0] && p.expression === scene.take.expression)), `scene ${i} lost its take`));
  assert.ok(film.shots.flatMap((x) => x.people).every((p) => p.name && Number.isInteger(p.face)));
});

test("film: the same save gives the same film; words change with the language and the cuts don't", () => {
  const pt = buildFilm(mv, "pt-BR"), en = buildFilm(load(mv), "en");
  assert.deepEqual(buildFilm(load(mv), "pt-BR"), pt);
  assert.deepEqual(en.shots, pt.shots);
  assert.notDeepEqual(en.lines.map((l) => l.text), pt.lines.map((l) => l.text));
  assert.equal(buildFilm(ready, "en"), null, "nothing before the shoot");
});

test("film: the video carries the group and the address of the game, never the agency nor who plays", () => {
  const film = buildFilm(mv, "pt-BR"), text = JSON.stringify({ ...film, song: 0 });
  assert.equal(film.group, mv.road.groupName);
  assert.equal(film.site, SITE);
  assert.ok(!text.includes(mv.agencyName) && !text.includes(mv.managerName));
  assert.equal(buildFilm(edit(mv, (s) => { delete s.road.groupName; }), "en").group, NO_GROUP);
});

test("film: a preview of one scene plays only its part, with no cards", () => {
  const [, scene] = plan(ready), film = filmOf({ game: ready, locale: "en", scenes: [scene], moments: ["chorus"] });
  assert.ok(film.duration < 16 && film.shots.length >= 2);
  assert.ok(film.shots.every((x) => x.moment === "chorus" && x.scene === 0));
  assert.equal(film.title_.end, 0);
  assert.equal(film.credits.start, film.credits.end);
});

/* ------------------------------------------------------------------ the shoot */

test("shoot: charged once, only at the button, with everything filled in", () => {
  const scenes = plan(ready);
  assert.ok(V.scenesReady(ready, scenes));
  for (const budget of V.MV_BUDGETS) {
    const next = V.shootVideo(ready, { scenes, budget }), cost = V.mvCost(ready, budget);
    assert.equal(ready.money - next.money, cost);
    assert.equal(V.shootVideo(next, { scenes, budget }), next, "never paid twice");
    assert.equal(next.seed, ready.seed);
    assert.equal(next.debutRoom.video.readyDay, ready.day + V.MV[budget].days);
    assert.ok(D.theSeven(next).every((t) => t.energy === 90 - V.SHOOT.energy), "all seven go to the set");
    const poor = { ...ready, money: cost - 1 };
    assert.equal(V.shootVideo(poor, { scenes, budget }), poor);
  }
  const bad = [scenes.slice(1), scenes.map((x) => ({ ...x, set: scenes[0].set })), edit(scenes, (x) => { x[0].cast = []; }), edit(scenes, (x) => { x[0].cast = D.theSeven(ready).slice(0, 5).map((t) => t.id); }), edit(scenes, (x) => { x[2].cast = ["nobody"]; }), edit(scenes, (x) => { delete x[3].take; })];
  for (const wrong of bad) assert.equal(V.shootVideo(ready, { scenes: wrong, budget: "simple" }), ready);
  const before = debutAgency({ at: "concept" });
  assert.equal(V.shootVideo(before, { scenes, budget: "simple" }), before, "the song comes first");
});

test("shoot: it can be filmed over the guide track, and it is never ready before the song", () => {
  const s = debutAgency({ at: "recording", budget: "grand" }), next = V.shootVideo(s, { scenes: plan(s), budget: "simple" });
  assert.equal(V.mvStep(s), "free");
  assert.equal(next.debutRoom.video.readyDay, s.debutRoom.single.readyDay);
  assert.ok(next.debutRoom.video.readyDay > s.day + V.MV.simple.days);
});

test("shoot: somebody at a job or without energy closes the set", () => {
  const scenes = plan(ready), away = edit(ready, (s) => { D.theSeven(s)[6].activity = { kind: "job", jobId: "x", until: 999 }; }), tired = edit(ready, (s) => { D.theSeven(s)[2].energy = V.SHOOT.minEnergy - 1; });
  assert.deepEqual([V.shootBlock(away).away.length, V.shootBlock(tired).tired.length, V.shootBlock(ready).open], [1, 1, true]);
  for (const s of [away, tired]) { assert.equal(V.shootVideo(s, { scenes, budget: "simple" }), s); assert.notEqual(D.debutTodo(s), "shoot"); }
});

test("score: the pieces are the whole sum, and training weighs the most", () => {
  for (const level of [10, 50, 80, 100]) for (const mark of ["miss", "good", "perfect"]) for (const budget of V.MV_BUDGETS) {
    const s = edit(ready, (g) => { for (const t of g.trainees) for (const k of Object.keys(t.attrs)) t.attrs[k] = level; }), { score, pieces } = V.mvResult(s, plan(s, mark), budget);
    assert.deepEqual(Object.keys(pieces), [...V.MV_PIECES]);
    assert.equal(Object.values(pieces).reduce((a, b) => a + b, 0), score);
    assert.ok(score >= 0 && score <= 100);
    assert.equal(pieces.budget, V.MV[budget].points);
  }
  assert.equal(Object.values(V.MV_MAX).reduce((a, b) => a + b, 0) + V.MV.grand.points, 100);
  assert.ok(V.MV_MAX.cast > Math.max(...Object.entries(V.MV_MAX).filter(([k]) => k !== "cast").map(([, v]) => v)) * 2);
});

test("score: a missed take costs little, and the crew is never punished", () => {
  const scenes = plan(ready), score = (list) => V.mvResult(ready, list, "simple").score, miss = scenes.map((x, i) => (i ? x : { ...x, take: { mark: "miss", expression: "tired" } }));
  assert.ok(score(scenes) - score(miss) <= 2, "one missed take: two points at most");
  for (let i = 0; i < V.SCENES; i += 1) { const take = V.mvAuto(ready, i); assert.equal(TAKE_POINTS[take.mark], TAKE_POINTS.good); assert.deepEqual(V.mvAuto(load(ready), i), take); }
});

test("takes: the same ones after a reload, a new one when filmed again, and the right instant is perfect", () => {
  for (let i = 0; i < V.SCENES; i += 1) {
    const take = V.mvTake(ready, i);
    assert.deepEqual(V.mvTake(load(ready), i), take);
    assert.notDeepEqual(V.mvTake(ready, i, 1), take);
    assert.deepEqual(judgeTake(take, take.moment.t, V.takeLevel(ready, plan(ready)[i])), { mark: "perfect", expression: take.moment.expression });
  }
});

test("suggestion: a good plan for every concept, with all seven in it and a different one in front each time", () => {
  for (const concept of D.CONCEPTS) for (const style of STYLES) {
    const s = debutAgency({ at: "recording", concept, style }), scenes = V.suggestScenes(s), full = plan(s), { pieces } = V.mvResult(s, full, "simple");
    assert.ok(V.scenesReady(s, full), concept);
    assert.equal(pieces.sets, V.MV_MAX.sets, concept);
    assert.equal(pieces.everyone, V.MV_MAX.everyone, concept);
    assert.ok(pieces.order >= V.MV_MAX.order - 2, `${concept}: order ${pieces.order}`);
    assert.equal(new Set(scenes.map((x) => x.cast[0])).size, V.SCENES);
    assert.deepEqual(V.suggestScenes(load(s)), scenes);
  }
});

test("the MV is ready on its day, once, and watching it is remembered", () => {
  const at = filmed.debutRoom.video.readyDay, before = passDays(filmed, at - filmed.day - 1), done = passDays(before, 1), seen = V.watchVideo(done);
  assert.deepEqual([V.mvStep(before), V.mvStep(done), D.debutTodo(done)], ["editing", "ready", "premiere"]);
  assert.ok(upcomingDays(before).some((d) => d.day === at && d.markers.some((m) => m.kind === "video")));
  assert.equal(passDays(done, 3).log.filter((l) => l.key === "logMvReady").length, 1);
  assert.equal(V.watchVideo(before), before);
  assert.equal(V.watchVideo(seen), seen);
  assert.equal(D.debutGoals(done).find((g) => g.id === "video").done, false);
  assert.equal(D.debutGoals(seen).find((g) => g.id === "video").done, true);
  assert.equal(filmed.memories.filter((m) => m.id === "mvSet").length, 1);
});

/* ------------------------------------------------------------------ the countdown */

/** The days go by until the date, with nobody touching anything. */
const toDebut = (s, more = 0) => passDays(s, s.plot.debut.date - s.day + more);

test("countdown: seven places every two days, and what each teaser needs", () => {
  assert.deepEqual(T.PLACES.map((_, i) => counting.plot.debut.date - T.placeDay(counting, i)), [14, 12, 10, 8, 6, 4, 2]);
  const concept = debutAgency({ at: "concept" });
  assert.deepEqual(["silhouette", "snippet", "backstage", "dance"].map((t) => T.teaserNeeds(concept, t)), [null, "single", "video", "rehearsal"]);
  assert.deepEqual(["cover", "backstage", "dance"].map((t) => T.teaserNeeds(D.rehearse(mv), t)), [null, null, null]);
  const recording = debutAgency({ at: "recording" }), on = recording.debutRoom.single.readyDay;
  assert.deepEqual([T.teaserNeeds(recording, "snippet", on - 1), T.teaserNeeds(recording, "snippet", on)], ["single", null], "the recording may finish in time");
});

test("countdown: a teaser changes places, stays once on the calendar, and planning is free", () => {
  const [a, b] = counting.debutRoom.countdown.plan, s = T.planTeaser(counting, 1, a);
  assert.deepEqual(s.debutRoom.countdown.plan.slice(0, 2), [b, a]);
  assert.equal(s.money, counting.money);
  assert.deepEqual(T.planTeaser(s, 1, null).debutRoom.countdown.plan[1], null);
  assert.equal(T.planTeaser(s, 1, a), s);
  assert.equal(T.planTeaser(debutAgency(), 0, "silhouette").debutRoom?.countdown, undefined, "the concept comes first");
});

test("countdown: the suggestion rises to the end, and curiosity pays more than giving it all away", () => {
  const s = D.rehearse(counting), house = T.planCountdown(s, T.suggestCountdown(s)), flat = T.planCountdown(s, ["cover", "silhouette", "dance", "letter", "portrait", "backstage", "snippet"]);
  assert.ok(house.debutRoom.countdown.plan.every(Boolean));
  const up = toDebut(house, -1), down = toDebut(flat, -1);
  assert.equal(up.debutRoom.countdown.posted.length, 7);
  assert.ok(up.debutRoom.countdown.posted.every((p) => p.rises));
  assert.equal(T.countdownResult(up), 100);
  assert.ok(T.countdownResult(down) < 80 && T.countdownResult(down) >= 50);
  assert.ok(up.fans > down.fans && up.fans > s.fans);
  assert.equal(up.debutRoom.countdown.posted.reduce((n, p) => n + p.fans, 0) <= up.fans - s.fans, true, "what each post says is what came");
  assert.equal(up.log.filter((l) => l.key === "logCountdownDone").length, 1);
  assert.equal(up.memories.filter((m) => m.id === "countdown").length, 1);
  assert.equal(T.countdownResult(ready), 0);
});

test("countdown: empty places cool things down only after the first teaser was placed", () => {
  const never = edit(counting, (s) => { delete s.debutRoom.countdown; }), one = T.planTeaser(never, 0, "silhouette");
  assert.deepEqual(toDebut(never, -1).debutRoom.countdown, undefined, "whoever never opened it loses nothing");
  const after = toDebut(one, -1), { cold, posted } = after.debutRoom.countdown;
  assert.deepEqual(cold, [1, 2, 3, 4, 5, 6]);
  assert.equal(posted.length, 1);
  assert.ok(after.road.hype <= toDebut(never, -1).road.hype + T.TEASER.rises.hype);
});

test("countdown: a teaser that was not ready on its day goes back to the drawer", () => {
  const s = T.planTeaser(T.planTeaser(counting, 0, "silhouette"), 1, "dance"), after = passDays(s, 3), { plan: now, posted, cold } = after.debutRoom.countdown;
  assert.deepEqual([now[1], posted.map((p) => p.teaser), cold], [null, ["silhouette"], [1]]);
  assert.ok(T.planTeaser(D.rehearse(after), 6, "dance") !== after);
});

// Since package 3 the date only moves when something is not ready: here, the MV.
test("countdown: the date moves with what did not go out, and nothing is gained twice", () => {
  const s = D.rehearse(counting), house = T.planCountdown(s, T.suggestCountdown(s)), short = edit(house, (g) => { g.debutRoom.countdown.plan[3] = null; g.debutRoom.countdown.plan[6] = null; g.debutRoom.video.readyDay = g.plot.debut.date + 2; });
  const before = toDebut(short, -1), moved = toDebut(short), out = before.debutRoom.countdown.posted;
  assert.ok(moved.plot.debut.date > before.plot.debut.date && dateOf(moved.plot.debut.date).getUTCDay() === 6);
  assert.deepEqual(moved.debutRoom.countdown.posted, out, "nothing goes out again on the day it moves");
  assert.deepEqual(T.PLACES.flatMap((_, i) => (T.placeOpen(moved, i) ? [i] : [])), [3, 6]);
  assert.equal(T.planTeaser(moved, 3, out[0].teaser), moved, "what went out stays out");
  assert.deepEqual([before.debutRoom.countdown.closed, moved.debutRoom.countdown.closed], [true, undefined], "the calendar opens again");
  const later = toDebut(T.planCountdown(moved, T.suggestCountdown(moved)), -1), { posted, cold } = later.debutRoom.countdown;
  assert.equal(new Set(posted.map((p) => p.teaser)).size, posted.length);
  assert.equal(posted.length, 7);
  assert.deepEqual(cold, [3, 6], "each empty place cools once");
  assert.equal(later.debutRoom.countdown.closed, true);
  assert.equal(later.memories.filter((m) => m.id === "countdown").length, 1);
  const full = toDebut(later);
  assert.equal(full.debutRoom.countdown.closed, true, "nothing left: it stays closed");
});

test("countdown: the calendar calls fifteen days before, only for whoever did not start it", () => {
  const never = edit(debutAgency({ at: "ready" }), (s) => { s.day = s.plot.debut.date - T.COUNTDOWN_OPEN; });
  assert.deepEqual(T.countdownDay(clone(never)).map((e) => e.key), ["eventCountdownOpen"]);
  assert.deepEqual(T.countdownDay(T.planTeaser(never, 0, "letter")), []);
});

/* ------------------------------------------------------------------ hooks */

test("texts: every line of the log and of the news of the package has words in both languages", () => {
  const s = toDebut(D.rehearse(counting), -1), lines = [...s.log, ...filmed.log, ...mv.log, { key: "eventMvReady" }, { key: "eventCountdownOpen" }, { key: "eventTeaser", vars: { teaser: "cover" } }].filter((l) => /Mv|Teaser|Countdown/.test(l.key));
  assert.ok(new Set(lines.map((l) => l.key)).size >= 7, [...new Set(lines.map((l) => l.key))].join());
  for (const locale of LOCALES) for (const l of lines) { const text = debutText(locale, l, (n) => `₩${n}`); assert.ok(text && !/[{}]|undefined|NaN/.test(text), `${locale} ${l.key}: ${text}`); }
});

test("phone: the shoot, the MV and the teasers are talked about, by the right people", () => {
  const ids = (list, ...triggers) => list.filter((m) => triggers.includes(m.trigger)).map((m) => m.id), talked = (s, list) => list.some((id) => JSON.stringify(s.phone).includes(`"${id}"`));
  for (const [s, group, single] of [[filmed, "mvShootGroup", ["mvShoot", "mvScene"]], [mv, "mvReadyGroup", ["mvReady"]], [passDays(counting, 1), "teaserGroup", ["teaserOut"]]]) {
    const later = passDays(s, 6);
    assert.ok(talked(later, ids(GROUP_CHATS, group)), group);
    assert.ok(talked(later, ids(PHONE_MESSAGES, ...single)), single.join());
  }
});

test("before the seven are chosen, nothing of the package exists", () => {
  const s = storyAgency();
  assert.deepEqual([V.mvStep(s), D.debutTodo(s), D.debutMark(s, s.day + 1), T.countdownStarted(s), T.countdownResult(s)], ["single", null, [], false, 0]);
  assert.equal(T.planTeaser(s, 0, "letter"), s);
  assert.equal(passDays(s, 5).debutRoom, undefined);
});

/* ------------------------------------------------------------------ save */

test("save: the video and the countdown survive a reload and an export", async () => {
  for (const s of [filmed, V.watchVideo(mv), counting, passDays(counting, 6)]) {
    const back = await importSave(await exportCode(s));
    assert.ok(back.ok);
    assert.deepEqual(back.game.debutRoom, s.debutRoom);
    assert.deepEqual(load(s).debutRoom, s.debutRoom);
  }
});

test("save: a video with a broken number is mended, because it was paid; without its scenes it goes alone", () => {
  const broken = (fn) => load(edit(mv, (s) => fn(s.debutRoom.video))), was = mv.debutRoom.video;
  const mended = broken((v) => { v.budget = "gold"; v.score = 900; v.pieces.cast = "x"; v.scenes[0].camera = "drone"; v.scenes[1].take = null; v.scenes[3].cast.push("nobody"); }).debutRoom.video;
  assert.equal(Object.values(mended.pieces).reduce((a, b) => a + b, 0), mended.score);
  assert.ok(V.scenesReady(mv, mended.scenes) && mended.budget === "simple" && mended.score <= 100);
  assert.deepEqual(mended.scenes[2], was.scenes[2]);
  for (const fn of [(v) => { v.scenes[2].set = "moon"; }, (v) => { v.scenes[2].cast = ["nobody"]; }, (v) => { v.scenes.pop(); }, (v) => { v.scenes[1].set = v.scenes[0].set; }, (v) => { v.scenes = "junk"; }]) {
    const lost = broken(fn);
    assert.equal(lost.debutRoom.video, undefined);
    assert.deepEqual(lost.debutRoom.single, mv.debutRoom.single);
    assert.equal(lost.money, mv.money);
  }
  assert.equal(load(edit(mv, (s) => { s.debutRoom.single.voices = null; })).debutRoom.video, undefined, "no video without its song");
  assert.ok(buildFilm(broken((v) => { v.scenes[1].take = 3; }), "en"));
});

test("save: what went out stays out, and a broken teaser goes alone", () => {
  const s = passDays(counting, 6), broken = (fn) => load(edit(s, (g) => fn(g.debutRoom.countdown))).debutRoom.countdown, now = s.debutRoom.countdown;
  assert.ok(now.posted.length >= 2);
  const [first, second] = now.posted;
  assert.deepEqual(broken((c) => { c.posted[1].teaser = "spoiler"; }).posted, now.posted.filter((p) => p !== second));
  const twice = broken((c) => { c.posted.push({ ...first, place: 6 }); c.plan[5] = first.teaser; c.plan[6] = "nothing"; });
  assert.deepEqual(twice.posted, now.posted);
  assert.deepEqual(twice.plan.slice(5), [null, null]);
  const numbers = broken((c) => { c.posted[0].hype = "x"; c.posted[0].fans = -4; c.posted[0].day = 1e9; c.cold = [2, 2, 9, "x"]; });
  assert.deepEqual([numbers.posted[0].hype, numbers.posted[0].fans, numbers.posted[0].day, numbers.cold], [0, 0, s.day, [2]]);
  assert.equal(broken((c) => { c.plan = 7; }).plan.length, 7);
  assert.equal(load(edit(s, (g) => { g.debutRoom.countdown = "junk"; })).debutRoom.countdown, undefined);
  // Loading in the middle of the day of a teaser doesn't post it again.
  const again = passDays(load(s), 1), once = passDays(s, 1);
  assert.deepEqual([again.fans, again.road.hype, again.debutRoom.countdown], [once.fans, once.road.hype, once.debutRoom.countdown]);
});

test("a day of the package goes on with the rest of the game", () => {
  const s = passDays(calm(debutAgency({ at: "recording", mv: "grand" })), 40);
  assert.ok(s.day > 440 && Number.isFinite(s.money));
});

/* ------------------------------------------------------------------ the file */

test("webm: the length is written in a live file, and a file that has one is left alone", () => {
  const id = (...x) => x, info = [...id(0x2a, 0xd7, 0xb1), 0x83, 0x0f, 0x42, 0x40], live = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x80, 0x18, 0x53, 0x80, 0x67, 0x01, 255, 255, 255, 255, 255, 255, 255, 0x15, 0x49, 0xa9, 0x66, 0x80 | info.length, ...info, 0x16, 0x54, 0xae, 0x6b, 0x80]);
  const out = withDuration(live, 31.5), at = out.findIndex((b, i) => b === 0x44 && out[i + 1] === 0x89);
  assert.equal(new DataView(out.buffer, out.byteOffset).getFloat64(at + 3), 31500);
  assert.deepEqual([...out.slice(-5)], [0x16, 0x54, 0xae, 0x6b, 0x80], "what comes after stays");
  assert.equal(out.length, live.length + 11 + 7);
  const whole = new Uint8Array(live); whole[9] = 0x01; whole.set([0, 0, 0, 0, 0, 0, 20], 10);
  assert.equal(withDuration(whole, 31.5), null);
  assert.equal(withDuration(new Uint8Array(40), 31.5), null, "an mp4 or anything else");
});
