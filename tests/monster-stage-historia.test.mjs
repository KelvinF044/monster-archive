/** Package P5: the story of Fase 1, the final evaluation and the seven positions. Run: node --test tests/monster-stage-historia.test.mjs */
import assert from "node:assert/strict";
import { test } from "node:test";

import { passDays, storyAgency } from "../scripts/monster-stage-story-save.mjs";
import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { PHASE2_SCENE_IDS } from "../src/app/games/monster-stage/content/phase2-scenes.ts";
import { PHASE1_SCENES } from "../src/app/games/monster-stage/content/phase1-scenes.ts";
import { ECONOMY, acceptSuggestion, advanceDay, auditionLocked, clone, dateOf, dayOf, hireTeacher, newGame, releaseTrainee, setActivity, teacherOffers } from "../src/app/games/monster-stage/engine.ts";
import {
  FINAL_BAR, FINAL_BAR_STEP, FINAL_DAY, FINAL_ENERGY, FINAL_TYPES, FINAL_WEIGHT, POSITIONS, afterFinal, confirmDebut, debutDate, finalBar, finalForecast, finalGoals, finalOutlook, finalStatus, finalType, formation, lastFinal, nextFinalDay,
  panelSeven, positionOf, positionScore, runFinal, suggestPositions,
} from "../src/app/games/monster-stage/final.ts";
import { rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { MEMORY_IDS } from "../src/app/games/monster-stage/memories.ts";
import { FORMATION_POINTS, HEAT, INTENSIVE, SCENE_WINDOW, applyEffect, dueScene, finishScene, formationPoints, openScene, plotTraining, restDaysLeft, sceneDay, seeNews, teacherLockDays, unseenNews } from "../src/app/games/monster-stage/plot.ts";
import { PHASE1_EVENT_GAP, isPhase1Event, phase1Event, resolveEvent, runStreetStage } from "../src/app/games/monster-stage/phase0.ts";
import { phase1Tick, runEvaluation, startPhase1, upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { SONG, releaseSong, songCost, songDays, startSong } from "../src/app/games/monster-stage/road.ts";
import { harmonyOf, trainTogether } from "../src/app/games/monster-stage/routine.ts";
import { loadGame } from "../src/app/games/monster-stage/save.ts";
import { M } from "../src/app/games/monster-stage/units.ts";

const AUTO = { mode: "auto", level: "easy", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
const trioOf = (s) => s.trainees.slice(0, 3).map((t) => t.id);
const plan = (s) => ({ types: {}, trio: trioOf(s), performance: AUTO });
/** The clock of the agency, without what it could ask on the way. */
const tick = (s) => phase1Tick({ ...advanceDay(s).state, event: null, proposal: null, suggestion: null });
const inScene = (s, id, more) => { const next = clone(s); openScene(next, id, more); return next; };
const setup = (s) => ({ ...clone(s), step: "final-setup" });
const toLineup = (o = {}) => { const s = afterFinal(runFinal(setup(storyAgency({ day: FINAL_DAY, ...o })), plan(storyAgency({ day: FINAL_DAY, ...o })), 6)); assert.equal(s.step, "final-lineup"); return s; };
const debuted = (o) => { const s = toLineup(o); return confirmDebut(s, suggestPositions(panelSeven(s).map((id) => s.trainees.find((t) => t.id === id)))); };

/* Scenes --------------------------------------------------------------- */

test("a dated scene plays on its day, once, and never the ones from before the save had a story", () => {
  const day = sceneDay("blossoms"), eve = storyAgency({ day: day - 1 });
  assert.equal(dueScene(eve), null);
  const s = tick(eve);
  assert.equal(s.step, "scene");
  assert.equal(s.plot.now.id, "blossoms");
  assert.ok(s.plot.now.t && s.plot.now.o && s.plot.now.t.id !== s.plot.now.o.id);
  const after = finishScene(s, 0);
  assert.equal(after.step, "hub");
  assert.equal(dueScene(after), null);
  assert.deepEqual(after.plot.done.map((d) => [d.id, d.choice]), [["blossoms", 0]]);
  // Older saves: the first tick opens the story from today on.
  const old = { ...storyAgency({ day: day + 20 }), plot: undefined }, opened = tick(old);
  assert.equal(opened.plot.since, day + 21);
  assert.equal(dueScene(opened), null);
  // The day passed with something else on screen: still told in the same week, and lost after it.
  assert.equal(dueScene({ ...storyAgency({ day: day + SCENE_WINDOW - 1 }) }), "blossoms");
  assert.equal(dueScene({ ...storyAgency({ day: day + SCENE_WINDOW }) }), null);
});

test("each condition picks the right scene", () => {
  // The Friday of the series is in the same week as the offer of Vanta: here it has been told already.
  const at = (id, change = {}) => { const s = storyAgency({ day: sceneDay(id) }); return dueScene({ ...s, plot: { ...s.plot, done: [{ id: "evaluationNight", day: 167, choice: 0 }, ...(s.plot?.done ?? [])] }, ...change }); };
  const show = (grade) => ({ showcase: { grade, score: 50, lineup: [], song: "dance", day: 80 } });
  assert.equal(at("investor", show("B")), "investor");
  assert.equal(at("investor", show("C")), "investorSmall");
  assert.equal(at("teacherOffer", { teachers: [] }), null);
  assert.equal(at("teacherOffer", { teachers: [{ ...teacherOffers(newGame())[0], id: "x" }] }), "teacherOffer");
  assert.equal(at("firstEvaluation", { evals: [] }), "firstEvaluation");
  assert.equal(at("firstEvaluation"), null);
  const june = storyAgency({ day: sceneDay("investorHappy") }), took = (choice) => ({ ...june.plot, done: [{ id: "investor", day: 137, choice }] }), may = (grade) => [{ ...june.evals[0], month: "2023-05", grade }];
  assert.equal(dueScene({ ...june, plot: took(0), evals: may("B") }), "investorHappy");
  assert.equal(dueScene({ ...june, plot: took(0), evals: may("C") }), "investorUpset");
  assert.equal(dueScene({ ...june, plot: took(0), evals: [] }), "investorUpset");
  assert.equal(dueScene({ ...june, plot: took(1), evals: may("B") }), null);
});

test("a trainee event of the day is answered before the scene; the evaluation of the month waits for the scene only", () => {
  const s = storyAgency({ day: sceneDay("blossoms") }), event = { id: "bakeryCat", traineeId: s.trainees[0].id, day: s.day };
  assert.equal(phase1Tick({ ...s, event }).step, "hub");
  assert.equal(phase1Tick(s).step, "scene");
  const jan = { ...storyAgency({ day: sceneDay("firstEvaluation") }), evals: [] }, scene = phase1Tick(jan);
  assert.equal(scene.plot.now.id, "firstEvaluation");
  assert.equal(finishScene(scene, 1).step, "eval-setup");
});

test("the effect of a choice is what the button says, and only at the end", () => {
  const s = inScene(storyAgency({ day: 250 }), "summerFair"), before = clone(s), after = finishScene(s, 0), e = PHASE1_SCENES.summerFair.effects[0];
  assert.deepEqual(s, before);
  assert.equal(after.fans, s.fans + e.fans);
  assert.equal(after.fame, s.fame + e.fame);
  assert.equal(Math.round((harmonyOf(after) - harmonyOf(s)) * 100) / 100, e.harmony);
  for (const [i, t] of after.trainees.entries()) assert.equal(t.energy, s.trainees[i].energy + e.all.energy);
  assert.equal(finishScene(inScene(storyAgency({ day: 250 }), "summerFair"), 1).money, s.money - 1 * M);
  // The seed of the game stays where it was.
  assert.equal(after.seed, s.seed);
});

test("finishScene: a second call, a missing answer and people who left are harmless", () => {
  const s = inScene(storyAgency({ day: 370 }), "lineupFear");
  assert.equal(finishScene(s), s, "a scene with buttons waits for one");
  const once = finishScene(s, 0);
  assert.equal(finishScene(once, 0), once);
  const gone = { ...s, trainees: s.trainees.filter((t) => t.id !== s.plot.now.t.id) }, after = finishScene(gone, 0);
  assert.equal(after.step, "hub");
  assert.deepEqual(after.trainees.map((t) => t.energy), gone.trainees.map((t) => t.energy));
});

test("a day off: nobody trains, not even by hand, and everything comes back the next morning", () => {
  let s = storyAgency({ day: sceneDay("blossoms") });
  s = setActivity(s, s.trainees[0].id, { kind: "train", attr: "vocal" });
  const her = s.trainees[0].id, after = finishScene(inScene(s, "blossoms"), 0);
  assert.equal(after.trainees[0].activity.kind, "rest");
  assert.equal(setActivity(after, her, { kind: "train", attr: "vocal" }), after);
  assert.equal(advanceDay(after).state.trainees[0].activity.kind, "train");
  // Two days to breathe after a postponed night.
  let rest = finishScene(inScene(s, "finalPostponed", { reason: "song" }), 1);
  assert.equal(restDaysLeft(rest), 2);
  assert.equal(trainTogether(rest, trioOf(rest), "dance"), rest);
  const vocal = rest.trainees[0].attrs.vocal;
  rest = advanceDay(rest).state;
  assert.equal(rest.trainees[0].activity.kind, "rest");
  assert.equal(setActivity(rest, her, { kind: "train", attr: "vocal" }), rest);
  rest = advanceDay(rest).state;
  assert.equal(rest.trainees[0].attrs.vocal, vocal);
  assert.equal(rest.trainees[0].activity.kind, "train");
  assert.equal(restDaysLeft(rest), 0);
  // The tip of a teacher during the days off closes without moving anybody.
  const tip = { ...finishScene(inScene(s, "finalPostponed", { reason: "song" }), 1), suggestion: { traineeId: her, attr: "dance", teacherId: "x" } };
  assert.equal(acceptSuggestion(tip).suggestion, null);
});

test("heat and the month of extra training change the training for as long as the button says", () => {
  const s = storyAgency({ day: 292 }), hot = finishScene(inScene(s, "airConditioning"), 1), camp = finishScene(inScene(s, "finalPostponed", { reason: "grade" }), 0);
  const days = (g, value) => { let n = 0; for (let d = g.day + 1; d < g.day + 60; d += 1) if (plotTraining({ ...g, day: d }) === value) n += 1; return n; };
  assert.equal(days(hot, HEAT.training), 7);
  assert.equal(days(camp, INTENSIVE.training), 30);
  assert.equal(plotTraining(finishScene(inScene(s, "airConditioning"), 0)), 1);
});

test("teacherOffer: cover the offer, or an empty chair for ten days", () => {
  const base = storyAgency({ day: sceneDay("teacherOffer") }), [low, high] = teacherOffers(base).map((t, i) => ({ ...t, id: `s${i}`, level: i + 1 }));
  const s = phase1Tick({ ...base, teachers: [low, high] });
  assert.equal(s.plot.now.teacher, high.name);
  const stay = finishScene(s, 0).teachers[1], left = finishScene(s, 1);
  assert.deepEqual([stay.level, stay.salary], [high.level + 1, high.salary + 2 * M]);
  assert.deepEqual(left.teachers.map((t) => t.name), [low.name]);
  assert.equal(teacherLockDays(left, high.role), 10);
  const offer = teacherOffers(left).find((o) => o.role === high.role);
  assert.equal(hireTeacher(left, offer), left);
  assert.notEqual(hireTeacher(left, teacherOffers(left).find((o) => o.role !== high.role)), left);
  assert.equal(teacherLockDays({ ...left, day: left.day + 9 }, high.role), 1);
  assert.notEqual(hireTeacher({ ...left, day: left.day + 10 }, offer), left);
});

test("noctyra: three cases, each one moves the real song", () => {
  const at = (song) => phase1Tick(storyAgency({ day: sceneDay("noctyra"), song }));
  const none = at(null), pay = finishScene(none, 0), wait = finishScene(none, 1), P = { genre: "dance", theme: "dare", killing: "move", seed: 41, voices: trioOf(none), budget: "full" };
  assert.equal(none.plot.now.song, "none");
  assert.equal(pay.money, none.money - 15 * M);
  assert.equal(songDays(pay, "full"), SONG.full.days - 5);
  assert.equal(songDays(wait, "full"), SONG.full.days + 14);
  assert.equal(songCost(wait, "full"), songCost(none, "full") * 0.8);
  const recorded = startSong(wait, P);
  assert.equal(recorded.money, wait.money - songCost(none, "full") * 0.8);
  assert.equal(recorded.road.song.readyDay, wait.day + SONG.full.days + 14);
  assert.equal(recorded.plot.nextSong, undefined, "only the next recording");

  const rec = at("recording"), same = finishScene(rec, 0), later = finishScene(rec, 1);
  assert.equal(rec.plot.now.song, "recording");
  assert.equal(same.road.song.readyDay, rec.road.song.readyDay);
  assert.equal(later.road.song.readyDay, rec.road.song.readyDay + 14);
  const score = (s) => releaseSong({ ...clone(s), day: s.road.song.readyDay }).road.song.out.score;
  assert.equal(score(later) - score(rec), 4);
  const ready = at("ready");
  assert.equal(ready.plot.now.song, "recording");
  assert.equal(finishScene(ready, 1).road.song.readyDay, ready.day + 14);

  const out = at("out"), hype = (s) => Math.round(s.road.hype);
  assert.equal(out.plot.now.song, "out");
  assert.equal(finishScene(out, 0).fame, out.fame + 3);
  assert.equal(hype(finishScene(out, 1)), Math.max(0, hype(out) - 5));
  assert.deepEqual(finishScene(out, 1).road.song, out.road.song);
});

test("a photo only when the choice made it happen", () => {
  for (const [scene, photo] of [["blossoms", "blossoms"], ["summerFair", "fair"], ["moonveil", "radio"]]) {
    const s = inScene(storyAgency({ day: 300 }), scene), has = (g) => (g.memories ?? []).some((m) => m.id === photo);
    assert.ok(MEMORY_IDS.includes(photo));
    assert.equal(has(finishScene(s, 0)), true, scene);
    assert.equal(has(finishScene(s, 1)), false, scene);
  }
});

test("news arrive on their day, and lift the mood once", () => {
  const s = tick(storyAgency({ day: dayOf("2023-03-10") - 1 })), [item] = unseenNews(s);
  assert.equal(item.day, dayOf("2023-03-10"));
  const seen = seeNews(s, item.id);
  assert.equal(seen.trainees[0].mood, Math.min(100, s.trainees[0].mood + 2));
  assert.equal(seeNews(seen, item.id), seen);
  // An old save: what came out before is in the archive, already watched.
  const old = tick({ ...storyAgency({ day: 250 }), plot: undefined });
  assert.ok(old.plot.news.length > 5 && old.plot.news.every((n) => n.seen || n.day === old.day));
});

test("applyEffect never leaves the scale", () => {
  const s = storyAgency({ day: 200 });
  applyEffect(s, { fans: -1e9, fame: -1e9, harmony: -500, hype: -500, all: { mood: 500, energy: -500 } });
  assert.deepEqual([s.fans, s.fame, harmonyOf(s), s.trainees[0].mood, s.trainees[0].energy], [0, 0, 0, 100, 0]);
});

/* The night -------------------------------------------------------------- */

test("which night the panel sits", () => {
  assert.equal(FINAL_DAY, dayOf("2023-11-26"));
  const on = (day, plot = {}) => dateOf(nextFinalDay({ day, trainees: [], plot: { since: 0, done: [], news: [], ...plot } })).toISOString().slice(0, 10);
  assert.equal(on(200), "2023-11-26");
  assert.equal(on(FINAL_DAY), "2023-11-26");
  assert.equal(on(FINAL_DAY, { done: [{ id: "finalPostponed", day: FINAL_DAY }] }), "2023-12-31");
  assert.equal(on(FINAL_DAY + 1), "2023-12-31");
  assert.equal(on(FINAL_DAY + 4), "2023-12-31", "never 30 November");
  assert.equal(on(dayOf("2023-12-31"), { finals: [{ day: dayOf("2023-12-31") }] }), "2024-01-31");
  assert.equal(on(dayOf("2024-02-10")), "2024-02-29");
});

test("the night opens with every goal met, and says which one is missing otherwise", () => {
  assert.equal(tick(storyAgency({ day: 420 })).plot.now.id, "finalEvaluation");
  for (const [o, reason] of [[{ team: 6 }, "team"], [{ evals: 5 }, "evals"], [{ videos: 6 }, "videos"], [{ song: "ready" }, "song"], [{ song: null }, "song"]]) {
    const s = tick(storyAgency({ day: 420, ...o }));
    assert.equal(s.plot.now.id, "finalPostponed");
    assert.equal(s.plot.now.reason, reason);
    assert.equal(finalGoals(s).find((g) => g.id === reason).done, false);
    const after = finishScene(s, 1);
    assert.equal(after.step, "hub");
    assert.equal(phase1Tick(after).step, "hub", "not twice on the same day");
    assert.equal(finalStatus(after).day, dayOf("2023-12-31"));
  }
});

test("late: the last day of the month, with the monthly evaluation when the final one is postponed", () => {
  const eve = dayOf("2023-12-30"), s = tick(storyAgency({ day: eve }));
  assert.equal(s.plot.now.id, "finalEvaluationLate");
  assert.equal(finishScene(s, 0).step, "final-setup");
  const no = tick(storyAgency({ day: eve, song: null }));
  assert.equal(no.plot.now.id, "finalPostponed");
  assert.equal(finishScene(no, 1).step, "eval-setup");
  // Month after month, for as long as it takes, and the texts go around before repeating.
  let g = storyAgency({ day: 420, song: null });
  const nights = [];
  for (let i = 0; i < 12; i += 1) {
    g = tick({ ...passDays(g, nextFinalDay(tick({ ...g, step: "hub" })) - g.day - 1) });
    if (g.step !== "scene") { g = { ...g, step: "hub" }; continue; }
    nights.push(dateOf(g.day).toISOString().slice(0, 7));
    g = finishScene(g, 0, i % 5);
    g = { ...g, step: "hub" };
  }
  assert.ok(nights.length >= 8 && new Set(nights).size === nights.length, nights.join());
});

test("the calendar shows the night, first in its day", () => {
  const day = (s) => upcomingDays(s, 7).find((d) => d.markers.some((m) => m.kind === "final"));
  assert.equal(day(storyAgency({ day: 416 })).offset, 5);
  assert.deepEqual(day(storyAgency({ day: dayOf("2023-12-28") })).markers.map((m) => m.kind).slice(0, 1), ["final"]);
  assert.ok(!day(storyAgency({ day: dayOf("2023-12-28") })).markers.some((m) => m.kind === "eval"));
  assert.ok(day(storyAgency({ day: dayOf("2023-12-28"), song: null })).markers.some((m) => m.kind === "eval"));
  assert.equal(day(debuted()), undefined);
});

/* The evaluation ---------------------------------------------------------- */

test("runFinal: the sum on the screen, everybody ranked, no dice of the game", () => {
  const s = setup(storyAgency({ day: FINAL_DAY, team: 9 })), after = runFinal(s, plan(s), 6), r = lastFinal(after);
  assert.equal(after.step, "final-result");
  assert.equal(after.seed, s.seed);
  assert.equal(r.entries.length, 9);
  assert.deepEqual(r.entries.map((e) => e.place), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(r.entries.every((e, i) => (!i || e.score <= r.entries[i - 1].score) && e.line >= 0 && e.line < 6));
  assert.equal(r.solo, Math.round(r.entries.slice(0, 7).reduce((sum, e) => sum + e.score, 0) / 7));
  assert.equal(r.average, Math.round(r.solo * FINAL_WEIGHT.solo + r.song.score * FINAL_WEIGHT.song));
  assert.equal(r.passed, r.average >= 42);
  assert.equal(after.trainees[0].energy, s.trainees[0].energy - FINAL_ENERGY);
  assert.ok(after.memories.some((m) => m.id === "finalNight"));
  assert.deepEqual(lastFinal(runFinal(s, plan(s), 6)), r, "the same night twice gives the same result");
  // Not twice, not without three different singers, not outside the night.
  assert.equal(runFinal(after, plan(s), 6), after);
  assert.equal(runFinal(s, { ...plan(s), trio: [s.trainees[0].id, s.trainees[0].id, s.trainees[1].id] }, 6), s);
  assert.equal(runFinal({ ...s, step: "hub" }, plan(s), 6).step, "hub");
});

test("training weighs more than the hand on the Stage, and the forecast is honest", () => {
  const night = (level, accuracy) => { const s = setup(storyAgency({ day: FINAL_DAY, level })); return lastFinal(runFinal(s, { ...plan(s), performance: { ...AUTO, mode: "play", accuracy } }, 6)); };
  const hands = night(85, 1).average - night(85, 0).average, year = night(95, 0.5).average - night(75, 0.5).average;
  assert.ok(hands <= 8 && year > 2 * hands, `hands ${hands}, training ${year}`);
  const s = setup(storyAgency({ day: FINAL_DAY })), out = finalOutlook(s, {}, trioOf(s));
  assert.ok(Math.abs(out.average - night(90, 0.5).average) <= 3);
  assert.ok(FINAL_BAR > 0);
  for (const t of s.trainees) assert.equal(finalForecast(s, t, finalType(s, t)), Math.max(...FINAL_TYPES.map((k) => finalForecast(s, t, k))));
});

test("somebody away on a job comes back for the night, and the job goes on", () => {
  const s = setup(storyAgency({ day: FINAL_DAY })), her = s.trainees[0];
  her.activity = { kind: "job", jobId: "j1" };
  s.activeJobs = [{ id: "j1", traineeId: her.id, endDay: FINAL_DAY + 2, kind: "dancer", pay: 1, fame: 0, fans: 0 }];
  const after = runFinal(s, plan(s), 6);
  assert.ok(lastFinal(after).entries.some((e) => e.id === her.id));
  assert.deepEqual(after.trainees[0].activity, her.activity);
});

test("below B: one more month, told by the reason", () => {
  const s = setup(storyAgency({ day: FINAL_DAY, level: 60 })), after = runFinal(s, plan(s), 6);
  assert.equal(lastFinal(after).passed, false);
  const talk = afterFinal(after);
  assert.deepEqual([talk.step, talk.plot.now.id, talk.plot.now.reason], ["scene", "finalPostponed", "grade"]);
  const back = finishScene(talk, 0);
  assert.equal(back.step, "hub");
  assert.equal(nextFinalDay(back), dayOf("2023-12-31"));
  assert.equal(confirmDebut(back, {}), back);
});

test("every night below B makes the next one a little easier, until nobody is locked out", () => {
  let s = storyAgency({ day: FINAL_DAY, level: 45 }), nights = 0;
  const first = finalOutlook(s, {}, trioOf(s)).average;
  assert.equal(finalBar(s), FINAL_BAR);
  for (; nights < 14; nights += 1) {
    const r = runFinal(setup(s), plan(s), 6);
    if (lastFinal(r).passed) break;
    s = { ...passDays(finishScene(afterFinal(r), 1), 1), step: "hub", day: nextFinalDay({ ...r, day: r.day + 1 }), trainees: s.trainees };
  }
  assert.equal(finalBar(s), FINAL_BAR - FINAL_BAR_STEP * nights);
  assert.ok(nights > 2 && nights < 13, `passed after ${nights}`);
  assert.ok(finalOutlook(s, {}, trioOf(s)).average > first);
});

test("the phone talks about the night: a week before, after it, and from the reserve", () => {
  const ids = (s) => Object.values(s.phone.chats).flatMap((c) => c.entries.map((e) => [...PHONE_MESSAGES, ...GROUP_CHATS].find((m) => m.id === e.id)?.trigger));
  const fresh = (o) => ({ ...storyAgency(o), phone: undefined });
  const week = passDays(fresh({ day: FINAL_DAY - 9 }), 6);
  assert.ok(ids(week).includes("finalSoon"));
  assert.ok(!ids(passDays(fresh({ day: 300 }), 8)).includes("finalSoon"));
  const late = passDays(finishScene(tick(fresh({ day: 420, song: null })), 1), 4);
  assert.ok(ids(late).includes("finalPostponed"));
  const seven = passDays({ ...finishScene(debuted({ team: 7 })), phone: undefined }, 1);
  assert.ok(!ids(seven).includes("reserve"));
  const nine = debuted({ team: 9 }), told = ids(passDays({ ...finishScene(nine), step: "hub" }, 6));
  assert.ok(told.includes("finalPassed") && told.includes("reserve"));
});

/* The seven ---------------------------------------------------------------- */

test("suggestPositions is the best of the 5040 ways", () => {
  for (const seed of [77, 5, 123]) {
    const seven = storyAgency({ day: FINAL_DAY, seed }).trainees.map((t, i) => ({ ...t, attrs: Object.fromEntries(Object.keys(t.attrs).map((a, k) => [a, (seed * 31 + i * 37 + k * 53) % 101])) }));
    const table = seven.map((t) => POSITIONS.map((p) => positionScore(t, p, seven)));
    let best = 0;
    const walk = (who, used, sum) => { if (who === 7) { best = Math.max(best, sum); return; } for (let p = 0; p < 7; p += 1) if (!(used & (1 << p))) walk(who + 1, used | (1 << p), sum + table[who][p]); };
    walk(0, 0, 0);
    const idea = suggestPositions(seven), sum = POSITIONS.reduce((n, p, k) => n + table[seven.findIndex((t) => t.id === idea[p])][k], 0);
    assert.equal(new Set(Object.values(idea)).size, 7);
    assert.ok(Math.abs(sum - best) < 1e-9, `${sum} of ${best}`);
  }
});

test("the fit: 100 for the idea of the panel, less against it, and at most 3 points on their own song", () => {
  const s = toLineup(), seven = panelSeven(s).map((id) => s.trainees.find((t) => t.id === id)), idea = suggestPositions(seven), top = formation(s, idea);
  assert.deepEqual([top.fit, top.grade, top.against], [100, "SS", []]);
  const other = formation(s, { ...idea, leader: idea.maknae, maknae: idea.leader });
  assert.ok(other.fit <= 100);
  assert.deepEqual(other.against, ["leader", "maknae"]);
  assert.deepEqual(Object.values(FORMATION_POINTS), [0, 0, 1, 2, 3, 3]);

  const g = { ...finishScene(debuted({ team: 8 })), step: "hub" }, ids = g.lineup.slice(0, 3), reserve = g.trainees.find((t) => !g.lineup.includes(t.id)).id;
  assert.equal(formationPoints(g, ids), 3);
  assert.equal(formationPoints(g, [...ids.slice(1), reserve]), 0);
  assert.equal(formationPoints(storyAgency({ day: 300 }), ids), 0);
  const street = { ...g, street: undefined, trainees: g.trainees.map((t) => ({ ...t, attrs: Object.fromEntries(Object.keys(t.attrs).map((a) => [a, 40])) })) };
  const D = (grade) => runStreetStage({ ...street, plot: { ...street.plot, debut: { ...street.plot.debut, grade } } }, ids, "dance", AUTO, 41).street;
  assert.equal(D("SS").score - D("C").score, 3);
});

test("confirmDebut: seven different people, the date, the photo, and the doors that open and close", () => {
  const s = toLineup({ team: 9 }), seven = panelSeven(s).map((id) => s.trainees.find((t) => t.id === id)), idea = suggestPositions(seven);
  assert.equal(confirmDebut(s, { ...idea, leader: idea.maknae }), s);
  assert.equal(confirmDebut(s, { ...idea, leader: "nobody" }), s);
  assert.equal(auditionLocked("global", { ...s, step: "hub" }), "phase");
  const after = confirmDebut(s, idea), debut = after.plot.debut;
  assert.equal(after.plot.now.id, "finalPassed");
  assert.equal(debut.date, debutDate(FINAL_DAY));
  assert.equal(dateOf(debut.date).getUTCDay(), 6);
  assert.ok(debut.date - FINAL_DAY >= 60 && debut.date - FINAL_DAY < 67);
  assert.deepEqual(after.lineup, POSITIONS.map((p) => idea[p]));
  assert.equal(positionOf(after, idea.center), "center");
  assert.ok(after.memories.some((m) => m.id === "ourSeven"));
  const done = finishScene(after);
  assert.equal(done.step, "phase1-done");
  const hub = { ...done, step: "hub", money: 500 * M };
  assert.notEqual(auditionLocked("global", hub), "phase");
  assert.equal(releaseTrainee(hub, idea.leader), hub);
  const reserve = hub.trainees.find((t) => !hub.lineup.includes(t.id));
  assert.notEqual(releaseTrainee(hub, reserve.id), hub);
  assert.equal(phase1Tick(hub).step, "hub", "the night is over for good");
  // Everybody in the reserve writes: one a day.
  const { chats } = passDays(hub, 6).phone, wrote = hub.trainees.filter((t) => !hub.lineup.includes(t.id)).filter((t) => chats[t.id]?.entries.some((e) => /reserve/i.test(e.id)));
  assert.ok(wrote.length >= 1);
});

test("a late debut is told by the late scene", () => {
  const day = dayOf("2024-03-31"), s = afterFinal(runFinal(setup(storyAgency({ day })), plan(storyAgency({ day })), 6));
  const after = confirmDebut(s, suggestPositions(panelSeven(s).map((id) => s.trainees.find((t) => t.id === id))));
  assert.equal(after.plot.now.id, "finalPassedLate");
  assert.equal(finishScene(after).step, "phase1-done");
});

/* Saves --------------------------------------------------------------------- */

const reload = (s) => { const out = loadGame(JSON.stringify(s)); assert.ok(out); return out; };

test("every screen of the story survives a reload with nothing lost", () => {
  const s = storyAgency({ day: FINAL_DAY }), result = runFinal(setup(s), plan(s), 6);
  for (const g of [phase1Tick(s), setup(s), result, afterFinal(result), debuted(), finishScene(debuted()), finishScene(phase1Tick(storyAgency({ day: sceneDay("noctyra"), song: null })), 1)]) {
    const back = reload(g);
    assert.equal(back.step, g.step);
    const { now, ...plot } = JSON.parse(JSON.stringify(g.plot));
    assert.deepEqual(back.plot, now ? { ...plot, now } : plot);
    assert.deepEqual(back.lineup, g.lineup);
  }
});

test("a broken story is dropped piece by piece, and never locks the game", () => {
  const s = storyAgency({ day: 300 }), with5 = (plot, more = {}) => reload({ ...s, plot: { since: 92, done: [], news: [], ...plot }, ...more });
  assert.equal(with5({ now: { id: "nothing", day: 1 } }, { step: "scene" }).step, "hub");
  assert.equal(with5({}, { step: "final-lineup" }).step, "hub");
  assert.equal(with5({}, { step: "final-result" }).step, "hub");
  assert.equal(with5({}, { step: "phase1-done" }).step, "hub");
  assert.deepEqual(with5({ done: [{ id: "blossoms", day: 183 }, { id: "blossoms", day: 183, choice: 1, version: 99 }, null, 3] }).plot.done, [{ id: "blossoms", day: 183, choice: 1, version: 0 }]);
  assert.deepEqual(with5({ news: [{ id: "x", day: 1 }, null] }).plot.news, []);
  assert.equal(with5({ finals: [{ day: 421 }] }).plot.finals, undefined);
  assert.equal(with5({ nextSong: { discount: 40, days: -400 } }).plot.nextSong.discount, 0.9);
  // Not even the word "plot" can be trusted, and a save from before the package has none.
  for (const plot of [undefined, null, 7, "x", []]) assert.ok(reload({ ...s, plot }));
  const g = debuted(), six = clone(g);
  six.plot.debut.cast.pop();
  assert.equal(reload({ ...six, step: "hub" }).plot.debut, undefined);
  assert.equal(reload({ ...six, step: "hub" }).lineup, undefined);
});

test("old saves: the middle of 2023, after the night, and stopped at the old opening", () => {
  const mid = reload({ ...storyAgency({ day: 260 }), plot: undefined }), walk = (g, days) => { for (let i = 0; i < days; i += 1) { g = tick(g); if (g.step === "scene") g = finishScene(g, PHASE1_SCENES[g.plot.now.id].effects ? 1 : undefined); g = { ...g, step: "hub" }; } return g; };
  const played = walk(mid, 60);
  assert.ok(played.plot.done.length > 0 && played.plot.done.every((d) => d.day > 260));
  const late = reload({ ...storyAgency({ day: 440 }), plot: undefined });
  assert.equal(finalStatus(tick(late)).day, dayOf("2023-12-31"));
  assert.equal(phase1Tick(walk({ ...late, day: dayOf("2023-12-29") }, 1)).step, "hub");
  const stopped = reload({ ...storyAgency({ day: 92 }), plot: undefined, step: "phase1-intro" });
  assert.equal(stopped.step, "phase1-intro");
  assert.equal(tick({ ...stopped, step: "hub" }).plot.since, 93);
});

/* Fase 0 ---------------------------------------------------------------------- */

test("Fase 0 knows nothing about the story", () => {
  let s = { ...rollFirstAudition({ ...newGame(), seed: 4 }), candidates: [], step: "hub" };
  s.trainees = storyAgency({ day: 200 }).trainees.slice(0, 3);
  for (let i = 0; i < 40; i += 1) s = phase1Tick({ ...advanceDay(s).state, step: "hub", event: null, proposal: null });
  assert.equal(s.plot, undefined);
  assert.equal(plotTraining(s), 1);
  assert.equal(formationPoints(s, trioOf(s)), 0);
  const opened = startPhase1({ ...s, phaseDone: true, money: 900 * ECONOMY.startMoney });
  assert.equal(opened.plot.now.id, "newYear");
  assert.equal(finishScene(opened, 0).step, "hub");
});

test("the monthly evaluation is not held on the night of the final one", () => {
  const day = dayOf("2023-12-31"), s = storyAgency({ day }), after = afterFinal(runFinal(setup({ ...s, trainees: s.trainees.map((t) => ({ ...t, attrs: Object.fromEntries(Object.keys(t.attrs).map((a) => [a, 50])) })) }), plan(s), 6));
  assert.equal(after.plot.now.reason, "grade");
  assert.equal(finishScene(after, 1).step, "hub");
  assert.ok(runEvaluation({ ...s, step: "eval-setup" }, {}, 3).evals.length > s.evals.length);
});

test("everyday events come back in Fase 1, stay out of the big days, and the seed of the save never moves for them", () => {
  const live = (g, days) => { const met = []; let s = g; for (let i = 0; i < days; i += 1) { s = phase1Tick({ ...advanceDay(s).state, proposal: null, suggestion: null, poach: null }); if (s.event) { met.push(s); s = resolveEvent(s, 1); } if (s.step !== "hub") s = { ...s, step: "hub", plot: { ...s.plot, now: undefined } }; } return met; };
  const start = { ...storyAgency({ day: 100, money: 5000 * M }), nextEventDay: 0 }, met = live(start, 200), days = met.map((s) => s.day), ids = met.map((s) => s.event.id);
  assert.ok(met.length >= 14 && met.length <= 20, `${met.length} events in 200 days`);
  assert.ok(days.every((d, i) => !i || d - days[i - 1] >= PHASE1_EVENT_GAP), "never close to each other");
  assert.ok(ids.some((id) => isPhase1Event(id)) && ids.some((id) => !isPhase1Event(id)) && !ids.includes("vanta"), "new and old ones");
  ids.forEach((id, i) => assert.ok(!ids.slice(Math.max(0, i - 6), i).includes(id), `${id} came back too soon`));
  assert.ok(met.every((s) => s.step === "hub" && s.lastSuggestionDay !== s.day && dateOf(s.day + 1).getUTCDate() !== 1), "not on a tip, a scene or an evaluation day");
  assert.deepEqual(live(start, 200).map((s) => s.event), met.map((s) => s.event), "the same save, the same events");
  // The dice of the save are not touched, and each event survives a reload.
  const free = { ...start, nextEventDay: 0, event: null }, busy = { ...start, nextEventDay: 999, event: null }, a = clone(free);
  phase1Event(a);
  assert.ok(a.event && a.seed === free.seed && a.nextEventDay === a.day + PHASE1_EVENT_GAP);
  phase1Event(busy);
  assert.equal(busy.event, null);
  assert.deepEqual(reload(a).event, a.event);
  // The last two days before the debut and life after it belong to the seven. The dated scenes of those weeks were already seen here: one of them would take the day.
  const known = debuted(), seven = { ...known, plot: { ...known.plot, done: PHASE2_SCENE_IDS.map((id) => ({ id, day: known.day })) }, nextEventDay: 0, event: null }, date = seven.plot.debut.date, on = (day) => phase1Tick({ ...clone(seven), step: "hub", day, lastSuggestionDay: undefined }).event;
  assert.ok(on(date - 3) && !on(date - 2) && !on(date - 1));
});
