import test from "node:test";
import assert from "node:assert/strict";

import {
  ECONOMY, M, RANKS, acceptSuggestion, advanceDay, billsCost, canTakeJob, hireCandidates, jobFit, newGame, releaseTrainee, rollFirstAudition, setActivity,
} from "../src/app/games/monster-stage/engine.ts";
import {
  CAFE_FIRST_DAY, POACH, STAFF_GROWS, STAFF_LEVEL, VETERAN_FAME, WORK, WORKS, answerPoach, closeOpening, dismissStaff, fanGain, hasRoom, hireStaff, poachBlocked,
  poachedPerson, staffCandidates, staffIn, staffOf, staffPower, startWork, talkChance, workBlocked, workProgress,
} from "../src/app/games/monster-stage/facilities.ts";
import { resolveEvent, runShowcase, stageResult, startVantaOffer } from "../src/app/games/monster-stage/phase0.ts";
import { expectedScore, forecastScore, runEvaluation } from "../src/app/games/monster-stage/phase1.ts";
import {
  HARMONY, MOMENT_VERSIONS, byHandToday, groupSessions, harmonyBonus, harmonyOf, planOf, presetWeek, sessionGain, setWeek, stageBoost, trainTogether, weekdayOf,
} from "../src/app/games/monster-stage/routine.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";

/** A quiet agency: no random events or tips, plenty of money, everybody the same (no traits that change the numbers). */
function agency(n, seed = 5) {
  let g = { ...newGame(), seed, step: "hub", agencyName: "T", managerName: "T", popups: false, tutorial: "done" };
  while (g.trainees.length < n) {
    g = rollFirstAudition(g);
    g = hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  for (const t of g.trainees) Object.assign(t, { potential: 100, traits: ["cheerful"], mood: 70, energy: 100 });
  return { ...g, money: 10 * ECONOMY.startMoney, jobs: [], log: [] };
}
const days = (g, n) => { for (let i = 0; i < n; i += 1) g = advanceDay(g).state; return g; };
/** On the first day of a given weekday (0 = Monday). */
const onWeekday = (g, weekday, from = 14) => { let day = from; while (weekdayOf(day) !== weekday) day += 1; return { ...g, day }; };
const T = (attr) => ({ kind: "train", attr }), G = (attr) => ({ kind: "group", attr }), C = (attr) => ({ kind: "class", attr }), REST = { kind: "rest" }, JOB = { kind: "job" };
const teacher = (role, teaching = false) => ({ id: `s-${role}`, name: "Choi Hana", role, level: 1, salary: ECONOMY.teacherSalary, teaching });
const offer = (over = {}) => ({ id: "j1", kind: "backing", client: 0, days: 1, pay: 2 * M, fame: 1, fans: 10, need: null, expiresDay: 999, rank: "C", ...over });
const kinds = (g) => g.trainees.map((t) => t.activity.kind);

/* ------------------------------------------------------------------ */
/* Weekly plan                                                         */
/* ------------------------------------------------------------------ */

test("plan: every morning brings the block of that weekday, and it repeats", () => {
  const week = [T("vocal"), G("dance"), REST, T("rap"), C("vocal"), REST, T("visual")];
  let g = setWeek(onWeekday(agency(3), 0), null, week);
  for (let i = 0; i < 21; i += 1) {
    for (const t of g.trainees) assert.deepEqual(t.activity, week[weekdayOf(g.day)], `day ${g.day}`);
    g = advanceDay(g).state;
  }
});

test("plan: what the player does by hand counts only that day; without a plan it stays", () => {
  const week = Array(7).fill(T("vocal"));
  const g = setWeek(onWeekday(agency(3), 0), null, week);
  const id = g.trainees[0].id;
  const moved = setActivity(g, id, REST);
  assert.ok(byHandToday(moved, id) && !byHandToday(moved, g.trainees[1].id));
  // Saving the plan again the same day does not undo it.
  assert.equal(setWeek(moved, null, week).trainees[0].activity.kind, "rest");
  const next = advanceDay(moved).state;
  assert.deepEqual(next.trainees[0].activity, T("vocal"));
  assert.deepEqual(next.routine.byHand, {}, "old marks do not pile up in the save");

  const free = advanceDay(setActivity(agency(3), "t1", REST)).state;
  assert.equal(free.routine, undefined);
  let alone = agency(1);
  alone = days(setActivity(alone, alone.trainees[0].id, T("rap")), 3);
  assert.deepEqual(alone.trainees[0].activity, T("rap"));
});

test("plan: a trainee can have her own week, and going back to the group's is one call", () => {
  let g = setWeek(onWeekday(agency(3), 0), null, Array(7).fill(T("vocal")));
  const [a, b] = g.trainees.map((t) => t.id);
  g = setWeek(g, a, Array(7).fill(T("dance")));
  g = days(g, 2);
  assert.deepEqual([g.trainees[0].activity.attr, g.trainees[1].activity.attr], ["dance", "vocal"]);
  g = advanceDay(setWeek(g, a, null)).state;
  assert.equal(g.trainees[0].activity.attr, "vocal");
  assert.equal(planOf(g, b), g.routine.group);
  // Only her own week and no group week: the others stay as the player leaves them.
  g = setWeek(setWeek(g, null, null), a, Array(7).fill(REST));
  g = days(setActivity(g, b, T("rap")), 3);
  assert.deepEqual([g.trainees[0].activity.kind, g.trainees[1].activity.attr], ["rest", "rap"]);
});

test("plan: the job block takes the best offer she can do, with her fit in the pay; none left = rest", () => {
  let g = onWeekday(agency(3), 0);
  g = setWeek(g, null, [REST, JOB, T("vocal"), REST, REST, REST, REST]);
  g.jobs = [offer(), offer({ id: "long", days: 3, pay: 3 * M }), offer({ id: "best", pay: 5 * M }), offer({ id: "hard", pay: 90 * M, need: { attr: "vocal", min: 101 } })];
  const day = g.day + 1;
  g = advanceDay({ ...g, week: undefined }).state;
  if (day % 5 === 0) assert.fail("pick another start day: new offers would join the board");
  assert.deepEqual(g.trainees.map((t) => t.activity.jobId), ["best", "j1", "long"]);
  assert.deepEqual(g.jobs.map((j) => j.id), ["hard"]);
  assert.equal(g.activeJobs.find((j) => j.id === "best").pay, Math.round(5 * M * jobFit(g.trainees[0], offer())));
  const before = g.money;
  g = advanceDay(g).state;
  assert.ok(g.money > before, "the job pays the next day");
  assert.deepEqual(g.trainees[0].activity, T("vocal"), "home from the job, back on the plan the same morning");
  assert.equal(g.trainees[2].activity.kind, "job", "the three-day job goes on over the plan");

  const none = advanceDay({ ...setWeek(onWeekday(agency(2), 0), null, [REST, JOB, REST, REST, REST, REST, REST]), jobs: [] }).state;
  assert.deepEqual(kinds(none), ["rest", "rest"]);
});

test("plan: never sends her to a job that would exhaust her, nor takes an offer waiting in a popup or starts one while planning", () => {
  const g = onWeekday(agency(1), 0);
  const jobDay = [REST, JOB, REST, REST, REST, REST, REST];
  const tired = setWeek({ ...g, jobs: [offer()] }, null, jobDay);
  tired.trainees[0].energy = 12; // 37 after today's rest: one job would leave her with 19
  assert.equal(advanceDay(tired).state.trainees[0].activity.kind, "rest");
  const asked = setWeek({ ...g, jobs: [offer({ rank: "S" })], proposal: "j1" }, null, jobDay);
  assert.equal(advanceDay(asked).state.trainees[0].activity.kind, "rest");
  const planning = setWeek({ ...g, jobs: [offer()] }, null, Array(7).fill(JOB));
  assert.equal(planning.trainees[0].activity.kind, "rest");
  assert.equal(planning.jobs.length, 1);
});

test("plan: a teacher's tip is followed for its 3 days, an exhausted trainee stays in bed, events that make her rest win today", () => {
  let g = setWeek(onWeekday(agency(2), 0), null, [...Array(6).fill(T("vocal")), REST]);
  g.suggestion = { teacherId: "s1", traineeId: g.trainees[0].id, attr: "dance", day: g.day };
  g = acceptSuggestion(g);
  const seen = [];
  for (let i = 0; i < 4; i += 1) { seen.push(g.trainees[0].activity.attr); g = advanceDay(g).state; }
  assert.deepEqual(seen, ["dance", "dance", "dance", "vocal"]);

  let low = setWeek(onWeekday(agency(1), 0), null, Array(7).fill(T("vocal")));
  low.trainees[0].energy = 10;
  const r = advanceDay(low);
  assert.ok(r.events.some((e) => e.key === "eventExhausted"));
  assert.equal(r.state.trainees[0].activity.kind, "rest");
  low = advanceDay(r.state).state;
  assert.equal(low.trainees[0].activity.kind, "train");

  let sick = setWeek(onWeekday(agency(2), 0), null, Array(7).fill(G("dance")));
  sick = resolveEvent({ ...sick, event: { id: "homesick", traineeId: sick.trainees[0].id, day: sick.day } }, 0);
  assert.equal(sick.trainees[0].activity.kind, "rest");
  assert.equal(advanceDay(sick).state.trainees[0].activity.kind, "group");
});

test("plan: the ready-made weeks have seven days, and following the balanced one does not wear the group out", () => {
  let g = agency(7);
  for (const id of ["balanced", "evaluation", "light"]) assert.equal(presetWeek(id, g.trainees).length, 7);
  g = setWeek(onWeekday(g, 0), null, presetWeek("balanced", g.trainees));
  let exhausted = 0;
  for (let i = 0; i < 56; i += 1) { const r = advanceDay(g); g = r.state; exhausted += r.events.filter((e) => e.key === "eventExhausted").length; }
  assert.ok(exhausted <= 4, `${exhausted} times in 8 weeks`);
});

/* ------------------------------------------------------------------ */
/* Training together, classes                                          */
/* ------------------------------------------------------------------ */

test("group: 4 seats before the renovation, 8 after, none during it; the rest trains alone", () => {
  let g = agency(7);
  g.trainees.forEach((t) => { t.activity = G("dance"); });
  assert.equal(groupSessions(g)[0].members.length, 4);
  let r = advanceDay(g);
  assert.deepEqual(r.events.filter((e) => e.key === "eventNoSeat").map((e) => e.vars), [{ name: g.trainees[4].name, room: "dance" }]);
  assert.equal(r.state.week.train, 7, "all of them count for the weekly goal");
  // Dance and visual share a room.
  g.trainees.slice(0, 3).forEach((t) => { t.activity = G("visual"); });
  assert.deepEqual(groupSessions(g).map((s) => [s.attr, s.members.length]), [["dance", 4]]);
  const done = { ...g, building: { done: ["practice-dance"], now: null } };
  assert.deepEqual(groupSessions(done).map((s) => s.members.length), [4, 3]);
  const works = { ...g, building: { done: [], now: { id: "practice-dance", startDay: 0, endDay: 9 } } };
  assert.equal(groupSessions(works).length, 0);
  assert.equal(trainTogether(works, g.trainees.slice(0, 2).map((t) => t.id), "dance"), works);

  // One alone is not a group.
  const one = agency(2);
  one.trainees[0].activity = G("vocal");
  r = advanceDay(one);
  assert.equal(r.events.filter((e) => e.key === "eventNoSeat").length, 1);
  assert.equal(harmonyOf(r.state), HARMONY.start);
});

/** Average gain of the first trainee in one day, over many seeds. */
function gainOf(activity, setup = {}, partner = activity) {
  let sum = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    const g = { ...agency(2, 9), seed, ...structuredClone(setup) };
    g.trainees.forEach((t, i) => { t.activity = structuredClone(i ? partner : activity); t.attrs.vocal = 30; });
    sum += advanceDay(g).state.trainees[0].attrs.vocal - 30;
  }
  return sum / 200;
}
const near = (a, b, tolerance = 0.06) => assert.ok(Math.abs(a / b - 1) < tolerance, `${a} vs ${b}`);

test("group trains a little less than alone, a class 25% more, a renovated room 10% more", () => {
  const alone = gainOf(T("vocal"));
  near(gainOf(G("vocal")) / alone, 0.9);
  near(gainOf(G("vocal"), {}, REST) / alone, 1);
  near(gainOf(T("vocal"), { building: { done: ["practice-vocal"], now: null } }) / alone, 1.1);
  near(gainOf(C("vocal")) / alone, 1);
  const taught = gainOf(T("vocal"), { teachers: [teacher("vocal")] });
  near(gainOf(C("vocal"), { teachers: [teacher("vocal")] }) / taught, 1.25);
  const busy = gainOf(T("vocal"), { teachers: [teacher("vocal", true)] });
  near(gainOf(C("vocal"), { teachers: [teacher("vocal", true)] }) / busy, 1);

  const g = { ...agency(2), teachers: [teacher("vocal")] };
  g.trainees[0].activity = C("vocal");
  g.trainees[1].activity = T("vocal");
  const [inClass, normal] = advanceDay(g).state.trainees;
  assert.ok(inClass.energy < normal.energy && inClass.energy >= normal.energy - 4, "a class tires a little more");
});

/* ------------------------------------------------------------------ */
/* Harmony                                                             */
/* ------------------------------------------------------------------ */

test("harmony: a session raises it (less near the top), a cold week, a sad house and a goodbye lower it, always 0 to 100", () => {
  let g = trainTogether(agency(4), agency(4).trainees.map((t) => t.id), "dance");
  const gain = sessionGain(g, groupSessions(g)[0]);
  const next = advanceDay(g).state;
  assert.equal(Math.round((harmonyOf(next) - HARMONY.start) * 100) / 100, gain);
  assert.equal(next.lastSessionDay, next.day);
  assert.ok(sessionGain({ ...g, harmony: 90 }, groupSessions(g)[0]) < gain / 2);
  assert.ok(harmonyOf(advanceDay({ ...g, harmony: 100 }).state) <= 100);

  g = { ...agency(4), harmony: 50, lastSessionDay: 0 };
  assert.equal(harmonyOf(days(g, HARMONY.coldAfter - 1)), 50);
  assert.ok(harmonyOf(days(g, HARMONY.coldAfter + 3)) < 50);
  assert.equal(harmonyOf(days({ ...agency(4), harmony: 10.1, lastSessionDay: 0 }, 60)), HARMONY.start, "being alone does not make strangers of strangers");

  const sad = agency(4);
  for (const t of sad.trainees) Object.assign(t, { mood: 5, traits: ["lazy"], activity: T("rap") });
  assert.ok(harmonyOf(advanceDay(sad).state) < HARMONY.start);

  const left = releaseTrainee({ ...setWeek(g, g.trainees[0].id, Array(7).fill(REST)), harmony: 3 }, g.trainees[0].id);
  assert.equal(left.harmony, 0);
  assert.deepEqual(left.routine.own, {}, "her week leaves with her");
  const sold = resolveEvent(startVantaOffer({ ...g, harmony: 40 }), 0);
  assert.equal(sold.harmony, 40 + HARMONY.leaves);
});

test("harmony: a new level is announced once, up and down", () => {
  let g = { ...agency(4), harmony: 19.9 };
  g = trainTogether(g, g.trainees.map((t) => t.id), "dance");
  const up = advanceDay(g);
  assert.deepEqual(up.events.filter((e) => e.key.startsWith("eventHarmony")), [{ key: "eventHarmonyUp", vars: { level: "warming" } }]);
  assert.equal(advanceDay(up.state).events.some((e) => e.key.startsWith("eventHarmony")), false);
  const down = advanceDay({ ...agency(4), harmony: 40.1, lastSessionDay: -20 });
  assert.deepEqual(down.events.filter((e) => e.key.startsWith("eventHarmony")), [{ key: "eventHarmonyDown", vars: { level: "warming" } }]);
});

test("moments: only pairs already known, at most one a week, the five versions before repeating", () => {
  let g = agency(3);
  const [a, b] = g.trainees;
  a.traits = ["cheerful"]; b.traits = ["shy"]; g.trainees[2].traits = ["natural"];
  const together = (s) => { for (const t of s.trainees) Object.assign(t, { activity: G("vocal"), energy: 100, mood: 80 }); return s; };
  const seen = [];
  while (g.day < 13) { g = advanceDay(together(g)).state; assert.equal(g.moment ?? null, null, `day ${g.day}: still a secret`); }
  while (seen.length < 6 && g.day < 400) {
    g = advanceDay(together(g)).state;
    if (g.moment?.day === g.day) seen.push(g.moment);
    else if (g.moment) assert.ok(g.day - g.moment.day < HARMONY.momentDays);
  }
  assert.equal(seen.length, 6);
  for (const m of seen) assert.deepEqual([m.n, m.o, m.kind], [a.name, b.name, "click"]);
  seen.slice(1).forEach((m, i) => assert.ok(m.day - seen[i].day >= HARMONY.momentEvery));
  assert.equal(new Set(seen.slice(0, 5).map((m) => m.version)).size, MOMENT_VERSIONS);
  assert.notEqual(seen[5].version, seen[4].version);
  const line = g.log.find((l) => l.key === "logSession");
  assert.deepEqual(line.vars, { n: a.name, o: b.name, attr: "vocal" });
});

test("harmony is worth points in the evaluation and a little on stage, and nothing at the start", () => {
  const g = { ...agency(5), day: 150, phase: 1 };
  assert.equal(harmonyBonus(g), 0);
  assert.equal(harmonyBonus({ ...g, harmony: 0 }), 0);
  assert.equal(harmonyBonus({ ...g, harmony: 100 }), HARMONY.evalPoints);
  const scores = (s) => runEvaluation(s, Object.fromEntries(s.trainees.map((t) => [t.id, "vocal"])), 3).evals[0].average;
  assert.equal(scores({ ...g, harmony: 100 }) - scores(g), HARMONY.evalPoints);
  assert.equal(forecastScore(g, g.trainees[0], "vocal"), expectedScore(g.trainees[0], "vocal"));

  // With everything on, playing well is still worth the same share: training and preparation are the base.
  const full = hireAll({ ...g, harmony: 100, building: { done: ["studio"], now: null }, fame: 100 });
  const ids = g.trainees.slice(0, 3).map((t) => t.id);
  for (const s of [g, full]) {
    const [miss, best] = [0, 1].map((accuracy) => runShowcase(s, ids, "dance", { mode: "play", level: "normal", accuracy, maxCombo: 0, perfect: 0, good: 0, miss: 0 }).showcase);
    assert.equal(miss.score, miss.training);
    assert.ok(best.score <= miss.score * 1.25 + 1);
  }
  const plain = stageResult(g.trainees.slice(0, 3), "dance").power, helped = stageResult(g.trainees.slice(0, 3), "dance", 0.5, stageBoost(full, "dance")).power;
  assert.ok(helped > plain && helped < plain * 1.04 + 20);
  assert.deepEqual(stageBoost(g, "dance"), { factor: 1, points: 0 });
});

/* ------------------------------------------------------------------ */
/* Renovations                                                         */
/* ------------------------------------------------------------------ */

test("works: what blocks each one, one at a time, paid now, open on the last morning", () => {
  const f0 = { ...agency(3), day: CAFE_FIRST_DAY - 1 };
  assert.deepEqual(WORKS.map((id) => workBlocked(f0, id)), Array(6).fill("phase"));
  let g = { ...f0, day: CAFE_FIRST_DAY };
  assert.equal(workBlocked(g, "cafe"), null);
  assert.equal(workBlocked(g, "dorm"), "phase");
  assert.equal(workBlocked({ ...g, money: WORK.cafe.cost - 1 }, "cafe"), "money");
  assert.equal(startWork(g, "dorm"), g);
  const before = g.money;
  g = startWork(g, "cafe");
  assert.equal(before - g.money, WORK.cafe.cost);
  assert.deepEqual(g.log[0], { day: 30, key: "logWorkStart", vars: { work: "cafe" } });
  g.phase = 1;
  assert.deepEqual([workBlocked(g, "cafe"), workBlocked(g, "dorm")], ["running", "busy"]);
  g = days(g, WORK.cafe.days - 1);
  assert.equal(workProgress(g).daysLeft, 1);
  const r = advanceDay(g);
  assert.ok(r.events.some((e) => e.key === "eventWorkDone" && e.vars.work === "cafe"));
  assert.equal(r.state.log.filter((l) => l.key === "logWorkDone").length, 1);
  assert.deepEqual(r.state.building, { done: ["cafe"], now: null, opening: "cafe" });
  assert.equal(workProgress(r.state), null);
  assert.equal(workBlocked(r.state, "cafe"), "done");
  assert.equal(closeOpening(r.state).building.opening, null);
});

test("works: café cheers everybody and gathers them once a week, dorm gives better rest and cheaper bills", () => {
  const g = agency(3);
  g.trainees.forEach((t) => { t.energy = 20; t.mood = 50; });
  const cafe = { ...g, building: { done: ["cafe"], now: null } }, dorm = { ...g, building: { done: ["dorm"], now: null } };
  const plain = advanceDay(g).state.trainees[0];
  assert.ok(advanceDay(cafe).state.trainees[0].mood > plain.mood);
  assert.equal(advanceDay(dorm).state.trainees[0].energy - 20, (plain.energy - 20) * 1.5);
  assert.equal(billsCost(g) - billsCost(dorm), 3 * ECONOMY.allowance);
  let s = cafe;
  const nights = [];
  for (let i = 0; i < 28; i += 1) { const r = advanceDay(s); s = r.state; nights.push(...r.events.filter((e) => e.key === "eventSocialNight")); }
  assert.equal(nights.length, 4);
  for (const { vars } of nights) assert.notEqual(vars.n, vars.o);
  assert.ok(harmonyOf(s) > HARMONY.start);
});

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

function hireAll(g, veterans = false) {
  for (const role of ["choreographer", "producer", "stylist", "social"]) g = hireStaff(g, staffCandidates(g, role).find((c) => c.veteran === veterans).id);
  return g;
}

test("team: only in Fase 1, veterans want fame, salaries go in the bills, one person per role", () => {
  const f0 = agency(3);
  assert.ok(staffCandidates(f0, "social").every((c) => c.blocked === "phase"));
  const g = { ...f0, phase: 1, fame: VETERAN_FAME - 1, day: 100 };
  const [beginner, veteran] = staffCandidates(g, "social");
  assert.deepEqual([beginner.blocked, veteran.blocked], [null, "fame"]);
  assert.equal(hireStaff(g, veteran.id), g);
  const hired = hireStaff(g, beginner.id);
  assert.equal(g.money - hired.money, beginner.salary);
  assert.equal(billsCost(hired) - billsCost(g), beginner.salary);
  assert.equal(hired.log[0].key, "logStaffHired");
  const swapped = hireStaff({ ...hired, fame: VETERAN_FAME }, veteran.id);
  assert.deepEqual(staffOf(swapped).map((p) => p.id), [veteran.id]);
  const alone = dismissStaff(swapped, "social");
  assert.equal(billsCost(alone), billsCost(g));
  assert.equal(alone.log[0].key, "logStaffLeft");
});

test("team: what each role does", () => {
  const g = { ...agency(3), phase: 1, day: 100 };
  const team = hireAll(g);
  assert.equal(fanGain(g, 100), 100);
  assert.equal(fanGain(team, 100), 100 + 100 * staffPower(team, "social"));
  assert.ok(forecastScore(team, g.trainees[0], "dance") - forecastScore(g, g.trainees[0], "dance") > 3);
  assert.equal(forecastScore(team, g.trainees[0], "vocal"), forecastScore(g, g.trainees[0], "vocal"));
  assert.equal(stageBoost(team, "ballad").points, staffPower(team, "producer"));
  assert.equal(stageBoost(team, "dance").points, staffPower(team, "producer") + staffPower(team, "choreographer"));
  const model = offer({ kind: "model", need: { attr: "visual", min: 50 } }), t = { ...g.trainees[0], attrs: { ...g.trainees[0].attrs, visual: 48 } };
  assert.equal(canTakeJob(t, model, g), false);
  assert.equal(canTakeJob(t, model, team), true);
  t.attrs.visual = 56;
  assert.ok(jobFit(t, model, team) > jobFit(t, model, g));
  const singer = offer({ need: { attr: "vocal", min: 10 } });
  assert.equal(jobFit(t, singer, team), jobFit(t, singer, g));
});

test("team: a level up after each full stay, up to S, for the same salary", () => {
  let g = hireStaff({ ...agency(2), phase: 2, day: 100 }, "do-yeram"); // Fase 2: Vanta does not call
  const { salary } = staffIn(g, "social");
  const news = [];
  for (let i = 0; i < STAFF_GROWS * 5; i += 1) { const r = advanceDay(g); g = { ...r.state, money: 999 * M }; news.push(...r.events.filter((e) => e.key === "eventStaffUp").map((e) => e.vars.level)); }
  assert.deepEqual(news, ["B", "A", "S"]);
  assert.equal(staffIn(g, "social").salary, salary);
});

/** Everybody hired at day 100, seen from day `day`, with a call for the social media person. */
const called = (day = 200, over = {}) => ({ ...hireAll({ ...agency(3), phase: 1, day: 100 }), day, poach: { staffId: "do-yeram", day }, poachCalls: [day], log: [], ...over });

test("Vanta: raise, bonus, talk and let go, each with a gain and a cost", () => {
  const g = called(), { salary } = staffIn(g, "social");
  assert.equal(poachedPerson(g).id, "do-yeram");
  const raise = answerPoach(g, "raise");
  assert.deepEqual([raise.outcome, raise.state.poach, raise.state.money], ["stays", null, g.money]);
  assert.ok(Math.abs(staffIn(raise.state, "social").salary - salary * 1.2) <= M / 20);
  const bonus = answerPoach(g, "bonus");
  assert.deepEqual([bonus.outcome, g.money - bonus.state.money, staffIn(bonus.state, "social").salary], ["stays", salary, salary]);
  const go = answerPoach(g, "letGo");
  assert.deepEqual([go.outcome, go.state.money - g.money, go.state.fame - g.fame], ["leaves", salary, POACH.fame]);
  assert.equal(staffIn(go.state, "social"), null);
  assert.equal(staffCandidates(go.state, "social").find((c) => c.id === "do-yeram").blocked, "gone");
  assert.equal(go.state.log[0].key, "logStaffLeft");
  // Same state, same answer: the result is in the save's own dice.
  assert.deepEqual(answerPoach(g, "talk"), answerPoach(g, "talk"));

  const broke = { ...g, money: salary - 1 };
  assert.equal(poachBlocked(broke, "bonus"), "money");
  assert.equal(answerPoach(broke, "bonus").state, broke, "still waiting");
  for (const choice of ["raise", "talk", "letGo"]) assert.equal(answerPoach(broke, choice).state.poach, null, `${choice} is always possible`);
});

test("Vanta: talking works more often with time in the agency and harmony", () => {
  const rate = (g) => { let n = 0; for (let seed = 1; seed <= 400; seed += 1) if (answerPoach({ ...g, seed }, "talk").outcome === "stays") n += 1; return n / 400; };
  const fresh = called(145), old = called(400), close = called(400, { harmony: 90 });
  const [a, b, c] = [fresh, old, close].map(rate);
  assert.ok(a + 0.15 < b && b + 0.1 < c && c < 0.97, `${a} ${b} ${c}`);
  for (const [g, r] of [[fresh, a], [old, b], [close, c]]) assert.ok(Math.abs(talkChance(g, poachedPerson(g)) - r) < 0.08);
});

test("Vanta: calls once or twice in Fase 1, never before 45 days, beginners more often, and gives up without an answer", () => {
  const who = {};
  let total = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    let g = { ...agency(1), phase: 1, day: 100, fame: 50, seed };
    g = hireStaff(hireStaff(g, "do-yeram"), "gil-dongpil");
    const calls = [];
    while (g.day < 420) {
      g = { ...advanceDay(g).state, money: 999 * M };
      if (g.poach?.day === g.day) { calls.push(g.day); who[g.poach.staffId] = (who[g.poach.staffId] ?? 0) + 1; }
      if (g.poach) assert.ok(g.day - g.poach.day < POACH.waits, "never stuck");
    }
    assert.ok(calls.length <= POACH.max && calls.every((d) => d >= 100 + POACH.minDays));
    if (calls.length === 2) assert.ok(calls[1] - calls[0] >= POACH.every);
    total += calls.length;
  }
  assert.ok(total >= 60, `${total} calls in 60 games`);
  assert.ok(who["do-yeram"] > who["gil-dongpil"]);
  // Fired while Vanta is on the phone: nothing left to answer.
  const fired = dismissStaff(called(), "social");
  assert.equal(poachedPerson(fired), null);
  assert.equal(advanceDay(fired).state.poach, null);
  // A raise is a reason to stay.
  let loyal = answerPoach({ ...called(145), staff: called().staff.filter((p) => p.id === "do-yeram") }, "raise").state;
  loyal = days({ ...loyal, poachCalls: [] }, 200);
  assert.equal(loyal.poachCalls.length, 0);
});

/* ------------------------------------------------------------------ */
/* Saves                                                               */
/* ------------------------------------------------------------------ */

test("saves: an old one plays exactly as before, a new one keeps everything, broken values are dropped", async () => {
  const old = { ...agency(4), phase: 1, phaseDone: true, day: 95 };
  old.trainees.forEach((t, i) => { t.activity = i ? T("vocal") : REST; });
  const loaded = migrateGame(structuredClone(old));
  assert.ok(loaded.ok);
  assert.deepEqual(loaded.game, old, "nothing is added");
  const later = days(loaded.game, 40);
  for (const key of ["routine", "building", "staff", "moment", "poach"]) assert.ok(later[key] === undefined || later[key] === null, key);
  assert.deepEqual(later.trainees.map((t) => t.activity.kind).slice(0, 1), ["rest"]);

  let now = startWork(hireAll({ ...old, harmony: 42.5 }), "dorm");
  now = trainTogether(setWeek(setWeek(now, null, presetWeek("balanced", now.trainees)), now.trainees[0].id, presetWeek("light", now.trainees)), now.trainees.slice(1, 3).map((t) => t.id), "rap");
  now = { ...now, moment: { n: "A", o: "B", kind: "clash", version: 4, day: 95 }, poach: { staffId: "do-yeram", day: 95 }, poachCalls: [95], staffGone: ["wi-danbi"], lastSessionDay: 94, lastMomentDay: 95 };
  const back = await importSave(await exportCode(now));
  assert.ok(back.ok);
  assert.deepEqual(back.game, now);

  const broken = migrateGame({
    ...now,
    routine: { group: [REST], own: { t1: "monday", t2: Array(7).fill({ kind: "class", attr: "visual" }), t3: Array(7).fill(REST) }, byHand: { t1: "x" } },
    harmony: 400, lastSessionDay: "yesterday",
    building: { done: ["cafe", "pool", "cafe"], now: { id: "cafe", startDay: 1, endDay: 2 }, opening: "pool" },
    staff: [{ id: "nobody", role: "social" }, { ...now.staff[0], role: "social" }, { ...now.staff[0], level: "Z" }, now.staff[1]],
    staffGone: "all", moment: { n: "A", version: 9 }, poach: { staffId: "do-yeram", day: 95 },
    trainees: now.trainees.map((t, i) => (i ? t : { ...t, activity: { kind: "group" } })),
  });
  assert.ok(broken.ok);
  const g = broken.game;
  assert.deepEqual(g.routine, { group: null, own: { t3: Array(7).fill(REST) }, byHand: {} });
  assert.deepEqual([g.harmony, g.lastSessionDay, g.staffGone, g.moment], [100, undefined, undefined, null]);
  assert.deepEqual(g.building, { done: ["cafe"], now: null, opening: null });
  assert.deepEqual(g.staff, [now.staff[1]]);
  assert.equal(g.poach, null, "the person is not in the team: the clock must not wait");
  assert.equal(g.trainees[0].activity.kind, "rest");
  assert.ok(days(g, 10).day === 105);
  for (const junk of [null, 7, "x", []]) {
    const r = migrateGame({ ...old, routine: junk, building: junk, staff: junk, poach: junk, moment: junk, harmony: junk, poachCalls: junk });
    assert.ok(r.ok && days(r.game, 3).day === 98);
  }
});

test("ranks of the team and their prices go up together", () => {
  for (let i = 1; i < RANKS.length; i += 1) for (const k of ["salary", "power"]) assert.ok(STAFF_LEVEL[RANKS[i]][k] > STAFF_LEVEL[RANKS[i - 1]][k]);
  assert.ok(hasRoom({ building: { done: ["studio"], now: null } }, "studio") && !hasRoom({}, "studio"));
});
