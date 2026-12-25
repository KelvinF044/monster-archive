/** Fase 2, package 4: the promotion weeks. The agenda, the shows, the final pose, the autographs, the way back from a reload and the save. */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency, liveDays, livePromo, passDays, promoAgency } from "../scripts/monster-stage-story-save.mjs";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { postText } from "../src/app/games/monster-stage/content/fan-wall.ts";
import { REHEARSAL, REHEARSAL_PIECES, debutWork, rehearse, theSeven } from "../src/app/games/monster-stage/debut.ts";
import { M, advanceDay, assignJob, canTakeJob, clone } from "../src/app/games/monster-stage/engine.ts";
import { wallOf } from "../src/app/games/monster-stage/fanwall.ts";
import * as L from "../src/app/games/monster-stage/launch.ts";
import { upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { popularityOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import * as P from "../src/app/games/monster-stage/promo.ts";
import { harmonyOf, weekdayOf } from "../src/app/games/monster-stage/routine.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";

const home = debutAgency({ at: "debuted", team: 9 }), monday = promoAgency({ team: 9 }), door = promoAgency({ at: "show", team: 9 }), table = promoAgency({ at: "signing", team: 9 });
const edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const back = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(back.ok); return back.game; };
const tomorrow = (s) => L.endOfDay(advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state);
const week = (s, plan) => P.SLOTS.reduce((g, slot) => P.setSlot(g, slot, typeof plan === "string" ? plan : plan[slot] ?? "rest"), s);
const total = (pieces) => Object.values(pieces).reduce((a, b) => a + b, 0);
/** The whole fan club is shared by somebody, and every record adds up. */
function addsUp(s, note = "") {
  const pop = popularityOf(s);
  assert.equal(Object.values(pop.of).reduce((a, b) => a + b, 0) + sharedFans(s), s.fans, `fans ${note}`);
  for (const x of P.promoOf(s)?.shows ?? []) { assert.equal(total(x.pieces), x.score, `score ${note}`); assert.equal(x.place, 1 + x.rivals.filter((r) => r.points > x.score).length, `place ${note}`); assert.equal(P.slotOf(x.day), x.show); }
}

/* ------------------------------------------------------------------ the week */

test("the promotion starts on the next Monday, also for a save that debuted long ago, and nothing changes before it", () => {
  assert.equal(weekdayOf(monday.day), 0);
  assert.equal(monday.day, P.nextMonday(home.day));
  assert.ok(!P.promoOpen(home) && P.promoOpen(monday));
  const old = edit(liveDays(home, 40), (g) => { delete g.debutRoom.promo; }), next = tomorrow(old);
  assert.equal(P.promoOf(next).start, P.nextMonday(old.day), "counted from today");
  assert.equal(P.stagesDone(next), 1);
  const promo = P.promoOf(monday);
  assert.deepEqual([promo.week, promo.seen, promo.shows.length], [1, false, 0]);
  assert.equal(P.seeAgenda(monday).debutRoom.promo.seen, true);
});

test("the suggestion never fills the week: a tired group rests more, and Sunday waits for the invitation", () => {
  const go = (s) => P.SLOTS.filter((x) => P.suggestedAgenda(s)[x] === "go").length;
  const at = (energy, more = {}) => edit(monday, (g) => { for (const t of g.trainees) t.energy = energy; Object.assign(g, more); });
  for (const energy of [5, 30, 60, 100]) { const n = go(at(energy)); assert.ok(n >= 1 && n <= 3, `${energy}: ${n}`); assert.notEqual(P.suggestedAgenda(at(energy)).grand, "go"); }
  assert.ok(go(at(5)) < go(at(100)));
  assert.equal(P.slotBlock(monday, "grand", "go"), "closed");
  assert.equal(P.setSlot(monday, "grand", "go"), monday);
  const known = edit(monday, (g) => { g.debutRoom.promo.shows = [1, 2].map((i) => ({ ...P.lastShow(livePromo(door)), day: g.day - i })); });
  assert.equal(P.slotBlock(known, "grand", "go"), null);
});

test("a day that is here or gone can't change, and the others can until the night before", () => {
  let s = week(monday, "rest");
  assert.deepEqual(P.SLOTS.map((x) => P.promoOf(s).agenda[x]), P.SLOTS.map(() => "rest"));
  s = tomorrow(s);
  assert.equal(P.slotBlock(s, "votes", "go"), "past");
  assert.equal(P.setSlot(s, "plays", "go").debutRoom.promo.agenda.plays, "go");
  assert.equal(s.step, "hub");
});

test("a rest day gives energy, mood and a little harmony; a rehearsal is the one of the practice room, with the same limit", () => {
  const low = edit(week(monday, "rest"), (g) => { g.harmony = 60; for (const t of g.trainees) { t.energy = 40; t.mood = 50; } });
  const rested = tomorrow(low), her = theSeven(rested)[0], other = rested.trainees.find((t) => !rested.lineup.includes(t.id));
  assert.ok(her.energy >= other.energy + P.REST.energy && her.mood > other.mood);
  assert.ok(harmonyOf(rested) > harmonyOf(low));
  // The rehearsal of the agenda and the one of the room leave the same people.
  const ready = edit(week(monday, "practice"), (g) => { g.debutRoom.gainDay = g.day - 30; for (const t of g.trainees) t.energy = 90; });
  const done = tomorrow(ready), room = rehearse(edit(tomorrow(week(ready, "rest")), (g) => { for (const t of g.trainees) t.energy = 90; g.harmony = harmonyOf(ready); g.debutRoom.gainDay = g.day - 30; }), undefined);
  assert.equal(debutWork(done).gainDay, done.day);
  assert.equal(debutWork(done).rehearsals[0].counted, true);
  assert.deepEqual(Object.keys(debutWork(done).rehearsals[0]).sort(), Object.keys(debutWork(room).rehearsals[0]).sort());
  const thursday = tomorrow(tomorrow(done));
  assert.equal(P.practiceCounts(done, "plays"), false);
  assert.equal(debutWork(thursday).gainDay, done.day, `not again before ${REHEARSAL.every} days`);
  addsUp(thursday);
});

/* ------------------------------------------------------------------- a show */

test("the four shows look at different things, and the pieces are the whole score", () => {
  const fans = edit(door, (g) => { g.fans = 80_000; g.road.hype = 100; }), few = edit(door, (g) => { g.fans = 10_000; g.road.hype = 30; });
  const gain = (show) => P.showForecast(fans, show, false).taste - P.showForecast(few, show, false).taste;
  assert.ok(gain("votes") >= 15 && gain("plays") === 0 && gain("live") === 0 && gain("grand") > 0 && gain("grand") < gain("votes"));
  const weak = edit(door, (g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] *= 0.6; }), trained = (show) => P.showForecast(door, show, false).taste - P.showForecast(weak, show, false).taste;
  assert.ok(trained("live") > trained("votes") && trained("votes") === 0);
  assert.equal(Object.values(P.SHOW_MAX).reduce((a, b) => a + b, 0), 100);
  assert.ok(P.SHOW_MAX.stage > 50, "the training is the biggest part");
  assert.equal(P.SHOW_PIECES.length, Object.keys(P.SHOW_MAX).length);
});

test("training weighs more than reflex, and being tired costs points that the screen can say before", () => {
  const points = (s, accuracy) => { const f = P.showForecast(s, "live", false, accuracy); return f.stage + f.taste; };
  const strong = edit(door, (g) => { for (const t of g.trainees) t.energy = 100; }), weak = edit(strong, (g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] *= 0.65; });
  assert.ok(points(strong) > points(weak, 1), "a trained group in automatic beats a green one played to perfection");
  assert.ok(points(strong, 1) > points(strong) && points(strong) >= points(strong, 0));
  const tired = edit(door, (g) => { for (const t of g.trainees) t.energy = 15; }), t = P.tiredness(tired, "live");
  assert.ok(t.who.length === 7 && t.points > 0);
  assert.equal(P.tiredness(strong, "live").points, 0);
  assert.ok(P.playShow(tired, []).debutRoom.promo.now, "they still can go");
});

test("rivals: two of them, always the same on the same day, a little stronger with the weeks, and NOCTYRA right after her debut", () => {
  for (let day = monday.day; day < monday.day + 60; day += 1) {
    const show = P.slotOf(day); if (!P.isShow(show)) continue;
    const list = P.rivalsOf(monday, show, day);
    assert.deepEqual(P.rivalsOf(load(monday), show, day), list);
    assert.ok(list.length === 2 && list[0].act !== list[1].act && list[0].points >= list[1].points && list[0].points <= 90);
    if (!P.noctyraOut(monday, day)) assert.ok(list.every((r) => r.act !== "noctyra"));
  }
  for (const seed of [3, 77, 4100]) { const g = { ...monday, seed }; assert.ok([502, 503, 505].every((d) => P.rivalsOf(g, P.slotOf(d), d).some((r) => r.act === "noctyra")), `seed ${seed}`); }
  const mean = (from) => { let n = 0; for (let seed = 1; seed <= 40; seed += 1) n += P.rivalsOf({ ...monday, seed, road: { ...monday.road, dice: undefined } }, "plays", from)[1].points / 40; return n; };
  assert.ok(mean(monday.day + 3 + 42) > mean(monday.day + 3) + 2);
});

test("reserves dance behind them: points and energy, only whoever is at home, and never one of the seven", () => {
  const ready = P.backupReady(door).map((t) => t.id);
  assert.equal(ready.length, 2);
  assert.ok(ready.every((id) => !door.lineup.includes(id)));
  assert.ok(P.showForecast(door, "votes", true).team > 0);
  assert.equal(P.backupPoints(door, door.lineup), 0);
  const away = edit(door, (g) => { g.trainees.find((t) => t.id === ready[0]).activity = { kind: "job", jobId: "x", daysLeft: 3 }; g.trainees.find((t) => t.id === ready[1]).energy = 3; });
  assert.deepEqual(P.playShow(away, [...ready, "nobody"]).debutRoom.promo.now.stage.backup, []);
  const pose = P.autoPose(door), out = P.finishShow(P.playShow(door, ready), pose.who, pose.expression);
  for (const id of ready) assert.equal(out.trainees.find((t) => t.id === id).energy, Math.max(0, door.trainees.find((t) => t.id === id).energy - P.BACKUP.energy));
});

test("the final pose: the face that suits her is worth more, the same one again is worth less, and the automatic is a good one", () => {
  const stage = P.playShow(door, []), auto = P.autoPose(stage), best = P.posePoints(stage, auto.who, auto.expression);
  for (const t of theSeven(stage)) for (const e of P.EXPRESSIONS) assert.ok(P.posePoints(stage, t.id, e) <= best);
  assert.ok(best >= 6 && P.posePoints(stage, auto.who, auto.expression, 0) < best && P.posePoints(stage, auto.who, auto.expression, 1) >= best);
  assert.equal(P.poseNote(stage, auto.who, auto.expression), "fits");
  const once = P.finishShow(stage, auto.who, auto.expression, 1);
  assert.equal(P.poseNote(once, auto.who, auto.expression), "again");
  assert.ok(P.posePoints(once, auto.who, auto.expression, 1) < P.posePoints(stage, auto.who, auto.expression, 1));
  const viral = P.lastShow(once).pose;
  assert.equal(Boolean(viral.viral), P.poseViral(stage, auto.who, auto.expression, 1));
  if (viral.viral) assert.equal(P.poseViral(edit(once, (g) => { g.day += 2; }), theSeven(once)[1].id, "wink", 1), false, "not two in two weeks");
});

test("the scoreboard: place, fans, fame, momentum and ₩1 M once, and the first trophy is remembered", () => {
  const pose = P.autoPose(door), out = P.finishShow(P.playShow(door, []), pose.who, pose.expression), r = P.lastShow(out);
  assert.equal(out.step, "show-result");
  assert.deepEqual([out.money - door.money, out.fans - door.fans, out.fame - door.fame], [M, r.fans + r.pose.fans, r.fame]);
  assert.ok(r.fans > 0 && r.hype > 0);
  assert.ok(out.memories.some((m) => m.id === "firstShow"));
  assert.equal(P.finishShow(out, pose.who, pose.expression), out);
  assert.equal(P.playShow(out, []), out);
  addsUp(out);
  const back = L.closePromo(out);
  assert.equal(P.promoDone(back), true);
  assert.notEqual(back.step, "show");
  assert.equal(P.stagesDone(back), 2);
  const star = edit(door, (g) => { g.fans = 90_000; g.road.hype = 100; for (const t of g.trainees) { t.energy = 100; for (const a of Object.keys(t.attrs)) t.attrs[a] = 99; } g.harmony = 100; });
  const won = P.finishShow(P.playShow(star, [], { mode: "play", level: "normal", accuracy: 1, maxCombo: 9, perfect: 9, good: 0, miss: 0 }), pose.who, pose.expression, 1);
  assert.equal(P.lastShow(won).place, 1);
  assert.ok(won.memories.some((m) => m.id === "trophy") && P.trophies(won).length === 1 && wallOf(won).some((p) => p.topic === "trophy"));
  for (const locale of ["pt-BR", "en"]) for (const key of ["logShow", "logTrophy"]) { const text = debutText(locale, won.log.find((x) => x.key === key), String); assert.ok(text && !/undefined|\{/.test(text), text); }
  for (const p of wallOf(won)) assert.ok(!/undefined|\{/.test(postText("pt-BR", p).text));
});

test("staying at home today: a day off without a fine, only before the stage", () => {
  const skipped = P.skipToday(door);
  assert.equal(skipped.debutRoom.promo.agenda[P.slotOf(door.day)], "rest");
  assert.ok(skipped.step !== "show" && skipped.money === door.money && theSeven(skipped)[0].energy >= theSeven(door)[0].energy);
  const half = P.playShow(door, []);
  assert.equal(P.skipToday(half), half);
  assert.notEqual(P.skipToday(table).step, "signing");
  assert.equal(load(skipped).step, skipped.step);
});

/* --------------------------------------------------------------- autographs */

test("autographs: five fans, a request nobody repeated yet, and every answer is a good one", () => {
  const line = P.signingLine(table);
  assert.equal(line.length, P.SIGNING_FANS);
  assert.equal(new Set(line.map((x) => x.card)).size, 5);
  assert.equal(new Set(line.map((x) => x.who)).size, 5);
  const her = (id) => table.trainees.find((t) => t.id === id);
  for (const x of line) { assert.ok(x.tones.length === 3 && x.tones.some((t) => P.toneFits(her(x.who), t)) && P.cardFits(table, x.card)); }
  const own = P.finishSigning(table, line.map((x) => x.tones.find((t) => P.toneFits(her(x.who), t)))), other = P.finishSigning(table, line.map((x) => x.tones.find((t) => !P.toneFits(her(x.who), t)) ?? x.tones[0])), auto = P.finishSigning(table);
  const fans = (s) => P.lastSigning(s).fans;
  assert.ok(fans(own) > fans(auto) && fans(auto) > fans(other) && fans(other) > 0);
  for (const s of [own, other, auto]) { assert.equal(s.fans - table.fans, fans(s)); addsUp(s); assert.equal(P.finishSigning(s), s); }
  // The whole list before the first one comes back.
  const cards = P.SIGNING_CARDS.filter((c) => P.cardFits(table, c)).length, seen = [];
  let s = table;
  for (let i = 0; seen.length + 5 <= cards; i += 1) { s = { ...edit(s, (g) => { g.day += i ? 7 : 0; }), step: "signing" }; seen.push(...P.signingLine(s).map((x) => x.card)); s = P.finishSigning(s); }
  assert.equal(new Set(seen).size, seen.length);
});

/* ------------------------------------------------------------- the clock */

test("the day of a show stops the clock, what was waiting comes after it, and the save's seed never moves", () => {
  assert.equal(door.step, "show");
  const stage = P.playShow(door, []), pose = P.autoPose(stage), out = P.finishShow(stage, pose.who, pose.expression), signed = P.finishSigning(table);
  assert.deepEqual([stage.seed, out.seed, L.closePromo(out).seed, signed.seed, P.skipToday(door).seed], [door.seed, door.seed, door.seed, table.seed, door.seed]);
  assert.equal(week(monday, "go").seed, monday.seed);
  const eve = edit(monday, (g) => { g.debutRoom.promo.agenda.votes = "go"; }), rested = edit(eve, (g) => { g.debutRoom.promo.agenda.votes = "rest"; });
  assert.equal(tomorrow(eve).seed, tomorrow(rested).seed);
  // The scene or the event of that day is not lost: it waits behind the show.
  const waiting = edit(out, (g) => { g.day = 500; });
  assert.equal(L.closePromo({ ...waiting, step: "show-result" }).day, 500);
});

test("jobs: one that crosses a day of show is refused for the seven, with the day; changing the agenda opens it", () => {
  const go = P.setSlot(week(monday, "rest"), "plays", "go"), her = go.lineup[0], other = go.trainees.find((t) => !go.lineup.includes(t.id));
  const job = (days) => ({ id: `j${days}`, kind: "model", rank: "D", client: 0, days, pay: M, fame: 1, fans: 10, need: null, expiresDay: 9999 }), can = (s, t, d) => canTakeJob({ ...s.trainees.find((x) => x.id === t), energy: 100, activity: { kind: "rest" } }, job(d), s);
  assert.deepEqual(P.missesShow(go, her, job(4)), { day: monday.day + 3, slot: "plays" });
  assert.ok(can(go, her, 3) && !can(go, her, 4) && can(go, other.id, 4));
  assert.ok(can(P.setSlot(go, "plays", "rest"), her, 4));
  // An old save with somebody still out on the day of the show: she finishes early and the job is paid in full.
  const out = edit(go, (g) => { g.jobs = [job(3)]; }), sent = edit(assignJob(edit(out, (g) => { g.trainees.find((t) => t.id === her).energy = 100; }), "j3", her), (g) => { g.trainees.find((t) => t.id === her).activity.daysLeft = 9; });
  let s = sent;
  for (let i = 0; i < 3; i += 1) s = tomorrow(s);
  assert.equal(s.step, "show");
  assert.notEqual(s.trainees.find((t) => t.id === her).activity.kind, "job");
  assert.equal(s.activeJobs?.length ?? 0, 0);
  assert.ok(s.log.some((x) => x.key === "logJob" || x.key === "eventJobDone") || s.fame > sent.fame, "paid");
});

test("the strip of the week shows what is coming, and the news have words", () => {
  const go = P.setSlot(P.setSlot(week(monday, "rest"), "live", "go"), "signing", "go"), marks = upcomingDays(go, 7).map((d) => d.markers.map((m) => m.kind).filter((k) => ["show", "signing", "noctyra"].includes(k)).join());
  assert.deepEqual(marks, ["", "", "", "", "show", "signing", ""]);
  assert.ok(upcomingDays({ ...go, day: 498 }, 7)[4].markers.some((m) => m.kind === "noctyra"));
  const events = [];
  liveDays(home, 60, { each: (g, e) => events.push(...e, ...g.log.slice(0, 5)) });
  for (const key of ["eventPromoWeek", "eventNoctyraDebut", "eventPractice", "eventPromoRest", "logShow", "logSigning", "logPromoWeek"]) {
    const e = events.find((x) => x.key === key);
    assert.ok(e, key);
    for (const locale of ["pt-BR", "en"]) { const text = debutText(locale, e, String); assert.ok(text && !/undefined|\{/.test(text), `${key}: ${text}`); }
  }
});

test("six weeks, then only while something is missing, and at the end the agency goes on", () => {
  const until = (s, days) => liveDays(s, days, { solo: false });
  const rich = edit(monday, (g) => { g.fans = 60_000; }), end = until(rich, 7 * 9);
  assert.ok(P.promoOver(end) && !P.promoOpen(end) && P.promoStarted(end));
  assert.equal(P.promoOf(end).over, monday.day + 7 * P.PROMO_WEEKS);
  assert.ok(P.promoOf(end).shows.every((x) => x.day < P.promoOf(end).over));
  assert.equal(P.slotBlock(end, "plays", "go"), "past");
  addsUp(end);
  // Nobody went anywhere: there is always another week.
  let lazy = monday;
  for (let i = 0; i < 9; i += 1) { lazy = week(lazy, "rest"); lazy = passDays(lazy, 7 - weekdayOf(lazy.day)); }
  assert.ok(P.promoOpen(lazy) && P.promoOf(lazy).week === 10 && P.stagesDone(lazy) === 1);
});

test("going to everything brings fewer new people on each extra day of the week", () => {
  assert.ok(P.WEEK_SHARE.every((x, i) => x > 0 && (!i || x <= P.WEEK_SHARE[i - 1])) && P.WEEK_SHARE[4] < P.WEEK_SHARE[2] / 2);
  assert.equal(P.weekShare(door), 1);
});

/* ------------------------------------------------------------------ the save */

test("save: every moment survives a reload and an export, and gives nothing again", async () => {
  const pose = P.autoPose(door), stage = P.playShow(door, P.backupReady(door).map((t) => t.id)), out = P.finishShow(stage, pose.who, pose.expression, 0.9), later = liveDays(home, 45);
  for (const s of [home, monday, door, stage, out, L.closePromo(out), table, P.finishSigning(table), later, liveDays(edit(monday, (g) => { g.fans = 60_000; }), 60)]) {
    const back = load(s), code = await importSave(await exportCode(s));
    assert.ok(code.ok);
    assert.deepEqual([back.step, back.fans, back.money, back.debutRoom], [s.step, s.fans, s.money, JSON.parse(JSON.stringify(s.debutRoom))]);
    assert.deepEqual(code.game.debutRoom, back.debutRoom);
  }
  assert.deepEqual(P.finishShow(load(stage), pose.who, pose.expression, 0.9).debutRoom.promo, out.debutRoom.promo, "the half that is missing gives the same");
  assert.deepEqual(P.signingLine(load(table)), P.signingLine(table));
});

test("save: a screen without what it was going to show goes home, and a day that lost its screen gets it back", () => {
  const out = livePromo(door), shown = { ...out, step: "show-result" };
  assert.equal(load({ ...door, step: "hub" }).step, "show");
  assert.equal(load({ ...table, step: "hub" }).step, "signing");
  assert.equal(load({ ...out, step: "show" }).step, "hub", "not twice");
  assert.equal(load(shown).step, "show-result");
  assert.equal(load({ ...monday, step: "show" }).step, "hub");
  assert.equal(load({ ...monday, step: "show-result" }).step, "hub");
  assert.equal(load({ ...monday, step: "signing-result" }).step, "hub");
  assert.equal(load({ ...door, step: "signing" }).step, "show");
  assert.equal(load({ ...home, step: "show" }).step, "hub");
  const none = load(edit(shown, (g) => { delete g.debutRoom.promo; }));
  assert.ok(none.step === "hub" && P.promoOf(tomorrow(none)).start > none.day - 1);
});

test("save: broken pieces are mended alone, no show is lost and none is paid twice", () => {
  const s = edit(liveDays(home, 40), (g) => { g.debutRoom.promo.agenda.grand = "rest"; }), promo = P.promoOf(s), n = promo.shows.length;
  assert.ok(n >= 6 && promo.signings.length >= 3);
  const bad = [(p) => { p.start = "soon"; }, (p) => { p.start += 1; }, (p) => { p.start = 9999; }, (p) => { p.week = -4; }, (p) => { p.agenda = { votes: "fly" }; }, (p) => { p.agenda = null; }, (p) => { p.over = "yes"; }, (p) => { p.over = 9999; },
    (p) => { p.shows[0].pieces.stage += 9; }, (p) => { p.shows[1].score = NaN; }, (p) => { p.shows[0].rivals = [{ act: "someone", points: 4 }]; }, (p) => { p.shows[0].place = 7; p.shows[0].grade = "Z"; }, (p) => { p.shows[0].pose = null; }, (p) => { p.shows[0].pose.who = "nobody"; p.shows[0].pose.expression = "angry"; },
    (p) => { p.shows[0].fans = "many"; p.shows[0].backup = "all"; p.shows[0].performance = 3; }, (p) => { p.shows[0].show = "opera"; }, (p) => { p.signings[0].turns = [{ card: "x" }, 4]; p.signings[0].fans = -9; }, (p) => { p.now = { stage: { score: "x" } }; }, (p) => { p.now = 4; }, (p) => { p.seen = 7; }];
  for (const [i, fn] of bad.entries()) {
    const g = load(edit(s, (x) => fn(x.debutRoom.promo)));
    assert.equal(P.promoOf(g).shows.length, n, `case ${i}: every show counts`);
    assert.equal(weekdayOf(P.promoOf(g).start), 0);
    assert.equal(P.promoOf(g).now, undefined);
    addsUp(g, `case ${i}`);
    addsUp(liveDays(g, 9), `case ${i}, later`);
  }
  const twice = load(edit(s, (g) => { g.debutRoom.promo.shows.unshift(clone(g.debutRoom.promo.shows[0]), { ...g.debutRoom.promo.shows[0], day: g.day + 30 }); }));
  assert.equal(P.promoOf(twice).shows.length, n, "one for each day, and none from tomorrow");
  for (const promo_ of [7, null, [], "x"]) assert.ok(L.isDebuted(load(edit(s, (g) => { g.debutRoom.promo = promo_; }))));
});

test("the pieces of the first stage are the ones of the show", () => {
  assert.deepEqual(Object.keys(P.showForecast(door, "votes", false).stagePieces).sort(), [...REHEARSAL_PIECES].sort());
});
