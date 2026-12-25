/** Fase 2, package 3: the night of the debut, who the fans came for, the wall, solo jobs, what changes after it, and what is saved. */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency, liveDays, passDays } from "../scripts/monster-stage-story-save.mjs";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { postText } from "../src/app/games/monster-stage/content/fan-wall.ts";
import { getLaunchCopy, hypeName } from "../src/app/games/monster-stage/content/launch-copy.ts";
import { PHASE1_EVENTS } from "../src/app/games/monster-stage/content/phase1-events.ts";
import * as D from "../src/app/games/monster-stage/debut.ts";
import { JOB_SLOTS, M, RANKS, advanceDay, assignJob, canTakeJob, clone, closeProposal, dateOf, declineJob, jobFit, refreshJobs } from "../src/app/games/monster-stage/engine.ts";
import * as W from "../src/app/games/monster-stage/fanwall.ts";
import { PHASE2_SCENE_IDS } from "../src/app/games/monster-stage/content/phase2-scenes.ts";
import * as L from "../src/app/games/monster-stage/launch.ts";
import { evalPending, judged } from "../src/app/games/monster-stage/plot.ts";
import { resolveEvent, runStreetStage } from "../src/app/games/monster-stage/phase0.ts";
import { runEvaluation, upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import * as P from "../src/app/games/monster-stage/popularity.ts";
import { missesShow } from "../src/app/games/monster-stage/promo.ts";
import { HYPE, MOMENTUM, coolingOf } from "../src/app/games/monster-stage/road.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";
import { SAME_AGAIN, SOLO, soloHarmony, soloPay } from "../src/app/games/monster-stage/solo.ts";

const LOCALES = ["pt-BR", "en"], edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const r = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(r.ok, "the save opens"); return r.game; };
const total = (pieces) => Object.values(pieces).reduce((a, b) => a + b, 0), PLAY = (accuracy) => ({ mode: "play", level: "normal", accuracy, maxCombo: 9, perfect: 9, good: 1, miss: 1 });
const eve = debutAgency({ at: "eve" }), midnight = debutAgency({ at: "midnight" }), out = debutAgency({ at: "out" }), door = debutAgency({ at: "door" }), result = debutAgency({ at: "result" }), home = debutAgency({ at: "debuted" });
/** Eight in the house: somebody is in the reserve. */
const eight = debutAgency({ at: "debuted", team: 8 });
/** The rule of the package: the favourites and the shared ones are always the fans of the group. */
function addsUp(s, note = "") {
  const { of, total: counted } = P.popularityOf(s), mine = Object.values(of);
  assert.ok(mine.length === 7 && mine.every((n) => Number.isInteger(n) && n >= 0), `whole people ${note}`);
  assert.equal(total(of) + P.sharedFans(s), s.fans, `the sum ${note}`);
  assert.equal(counted, s.fans, `counted ${note}`);
  assert.ok(P.sharedFans(s) >= s.fans * P.SHARED - 1e-9, `the shared part ${note}`);
}
/** The same agency with every attribute at `v`. */
const trained = (s, v) => edit(s, (g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] = v; });
const tomorrow = (s) => L.endOfDay(advanceDay(s).state);

/* ------------------------------------------------------------------ midnight */

test("release: the pieces are the score, the score is the grade, and the same preparation gives the same night", () => {
  for (const s of [midnight, trained(midnight, 40), debutAgency({ at: "midnight", budget: "grand", mv: "grand" }), edit(midnight, (g) => { g.fans = 90_000; g.road.hype = 100; }), edit(midnight, (g) => { g.fans = 0; g.road.hype = 0; delete g.debutRoom.countdown; })]) {
    const { score, grade, pieces } = L.releaseResult(s);
    assert.deepEqual(Object.keys(pieces), [...L.RELEASE_PIECES]);
    assert.equal(total(pieces), score);
    assert.ok(score >= 0 && score <= 100 && RANKS.includes(grade));
    for (const p of L.RELEASE_PIECES) assert.ok(Number.isInteger(pieces[p]) && pieces[p] >= 0 && pieces[p] <= L.RELEASE_MAX[p], p);
  }
  assert.equal(total(L.RELEASE_MAX), 100);
  assert.deepEqual(L.releaseSingle(midnight), L.releaseSingle(clone(midnight)));
});

test("release: each thing that was prepared counts, and a better score is never in a worse place", () => {
  const base = L.releaseResult(midnight).pieces, more = (fn) => L.releaseResult(edit(midnight, fn)).pieces;
  assert.ok(more((g) => { g.debutRoom.video.score = 100; }).video > base.video);
  assert.ok(more((g) => { delete g.debutRoom.countdown; }).countdown < base.countdown);
  assert.ok(more((g) => { g.road.hype = 100; }).hype > base.hype);
  assert.ok(more((g) => { g.fans = 40_000; }).fans > base.fans);
  assert.ok(more((g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] = 70; }).song < base.song);
  let last = 101;
  for (const hype of [0, 40, 70, 100]) for (const video of [30, 60, 100]) {
    const now = L.launchOf(L.releaseSingle(edit(midnight, (g) => { g.road.hype = hype; g.debutRoom.video.score = video; }))).release;
    assert.ok(now.chart >= 1 && now.chart <= 100 && now.views > 0);
  }
  for (let fans = 0; fans <= 60_000; fans += 6000) { const { chart } = L.launchOf(L.releaseSingle(edit(midnight, (g) => { g.fans = fans; g.road.hype = 90; }))).release; assert.ok(chart <= last); last = chart; }
});

test("release: what is written is what was given, once, and the dice of the save stay where they are", () => {
  const { release } = L.launchOf(out);
  assert.equal(out.fans - midnight.fans, release.fans);
  assert.equal(Math.round((out.road.hype - midnight.road.hype) * 10) / 10, release.hype);
  assert.ok(release.fans > 0);
  assert.equal(L.releaseSingle(out), out, "not twice");
  assert.equal(L.releaseSingle(eve), eve, "not before the night");
  for (const s of [out, door, result, home]) assert.equal(s.seed, midnight.seed);
  assert.ok(out.memories.some((m) => m.id === "midnight") && result.memories.some((m) => m.id === "firstStage"));
});

/* ------------------------------------------------------------------ the reply */

test("reply: each answer gives something and costs something, also when everything is at the top", () => {
  const top = edit(out, (g) => { g.road.hype = 100; g.harmony = 100; for (const t of g.trainees) t.mood = 100; }), low = edit(out, (g) => { g.road.hype = 50; g.harmony = 50; for (const t of g.trainees) t.mood = 50; });
  for (const s of [top, low]) for (const topic of L.REPLIES) {
    const e = Object.values(L.replyEffects(s, topic, s.trainees[1].id));
    assert.ok(e.some((n) => n > 0), `${topic} gives`);
    assert.ok(e.some((n) => n < 0), `${topic} costs`);
  }
  // None of them wins in everything.
  const all = Object.fromEntries(L.REPLIES.map((t) => [t, L.replyEffects(low, t)]));
  for (const a of L.REPLIES) for (const b of L.REPLIES) if (a !== b) assert.ok(Object.keys(all[a]).some((k) => all[a][k] < all[b][k]), `${a} is not better than ${b} in everything`);
});

test("reply: exactly what the button said, once, and only about one of the seven", () => {
  const her = out.trainees[2].id;
  for (const topic of L.REPLIES) {
    const e = L.replyEffects(out, topic, her), next = L.answerFans(out, topic, her);
    assert.equal(next.fans - out.fans, e.fans);
    assert.equal(Math.round((next.road.hype - out.road.hype) * 10) / 10, e.hype);
    assert.equal(Math.round((next.harmony - out.harmony) * 10) / 10, e.harmony);
    for (const t of next.trainees) { const was = out.trainees.find((x) => x.id === t.id).mood; assert.equal(t.mood - was, topic === "member" && t.id !== her ? e.others : e.mood, `${topic} ${t.name}`); }
    if (topic === "member") assert.equal(P.fansOf(next, her) - P.fansOf(out, her), e.fans, "they came for her");
    addsUp(next, topic);
    assert.equal(L.answerFans(next, "group"), next, "only one");
    const post = W.wallOf(next)[0];
    assert.deepEqual([post.topic, post.vars.reply, post.who?.id], ["reply", topic, topic === "member" ? her : undefined]);
  }
  assert.equal(L.answerFans(out, "member"), out);
  assert.equal(L.answerFans(out, "member", "nobody"), out);
  assert.equal(L.answerFans(out, "weather"), out);
  assert.equal(L.firstStage(L.answerFans(out, "song")).debutRoom.launch.sale - L.firstStage(L.answerFans(out, "group", her)).debutRoom.launch.sale >= 0.5 * M, true, "the song sells more");
});

/* ------------------------------------------------------------------ the first stage */

test("first stage: the sum is the score, training is worth more than reflex, and the automatic mode is in the middle", () => {
  for (const accuracy of [0, 0.5, 1]) { const { score, pieces } = L.firstStageResult(door, accuracy); assert.equal(total(pieces), score); assert.deepEqual(Object.keys(pieces).sort(), [...L.STAGE_PIECES].sort()); }
  const [lost, auto, perfect] = [0, 0.5, 1].map((a) => L.firstStageResult(door, a).score), weak = L.firstStageResult(trained(door, 60), 1).score, strong = L.firstStageResult(trained(door, 95), 0).score;
  assert.ok(lost < auto && auto < perfect && perfect - lost <= 25);
  assert.ok(weak < strong, "training is worth more than every note");
  assert.ok(L.firstStageResult(edit(door, (g) => { g.fans = 30_000; g.road.hype = 100; })).pieces.audience > L.firstStageResult(edit(door, (g) => { g.fans = 0; g.road.hype = 0; })).pieces.audience);
  assert.equal(L.launchOf(result).stage.score, L.firstStageResult(door).score);
  assert.deepEqual(L.launchOf(L.firstStage(door, PLAY(0.9))).stage.performance, PLAY(0.9));
});

test("first stage: nobody loses fans, a weak debut is a debut too, and nothing is given twice", () => {
  const weak = trained(door, 30), after = L.firstStage(weak, PLAY(0)), { stage, release, score, grade, sale } = L.launchOf(after);
  assert.ok(after.fans >= weak.fans && stage.fans >= 0 && after.fame > weak.fame && sale > 0);
  assert.equal(after.step, "debut-result");
  assert.equal(score, Math.round((release.score + stage.score) / 2));
  assert.ok(RANKS.includes(grade));
  assert.equal(L.firstStage(after), after);
  assert.equal(L.firstStage(out).debutRoom.launch.stage !== undefined, true, "a save without the answer can still go on stage");
  for (const [a, b] of [[midnight, out], [out, door], [door, result]]) assert.ok(b.fans >= a.fans);
  assert.equal(result.fans - door.fans, L.launchOf(result).stage.fans);
  assert.equal(L.closeDebut(result).step, "hub");
  assert.equal(L.closeDebut(door), door);
});

test("the night waits for nobody: also the tired ones, and whoever was out is back with the whole pay", () => {
  const job = { id: "j9", kind: "model", rank: "B", client: 1, days: 5, pay: 7 * M, fame: 2, fans: 10, need: null, expiresDay: 999 };
  const away = edit(eve, (g) => { for (const t of g.trainees) t.energy = 2; g.trainees[0].activity = { kind: "job", jobId: "j9", daysLeft: 4 }; g.activeJobs = [job]; }), { state, events } = advanceDay(away), night = L.endOfDay(state);
  assert.equal(night.step, "debut-night");
  assert.deepEqual([night.money - eve.money, night.trainees[0].activity.kind, night.activeJobs.length], [7 * M, "rest", 0]);
  assert.deepEqual(events.slice(0, 2).map((e) => e.key), ["eventDebutToday", "eventJobDone"]);
  const stage = L.firstStage(L.answerFans(L.releaseSingle(night), "song"));
  assert.equal(stage.step, "debut-result");
});

/* ------------------------------------------------------------------ the day */

test("the day: the night comes before the scene, the event and the evaluation of the same day, and none of them is lost", () => {
  // The last day of March 2024 is a Sunday; the last Saturday that ends a month is 31 August.
  const saturday = 700, last = edit(eight, (g) => { delete g.debutRoom.launch; delete g.debutRoom.popularity; g.day = saturday; g.plot.debut.date = saturday; g.evals = []; });
  assert.equal(dateOf(saturday).getUTCDate(), 31);
  assert.ok(evalPending(last));
  const tip = { teacherId: "s1", traineeId: last.trainees[0].id, attr: "vocal", day: saturday }, event = { id: "rain", traineeId: last.trainees[0].id, day: saturday };
  const night = L.endOfDay({ ...last, suggestion: tip });
  assert.deepEqual([night.step, night.suggestion], ["debut-night", tip]);
  const done = L.closeDebut(L.firstStage(L.answerFans(L.releaseSingle(night), "group")));
  assert.equal(done.step, "eval-setup", "the evaluation of the month waited");
  assert.deepEqual(judged(done).map((t) => t.id), done.trainees.slice(-1).map((t) => t.id).filter((id) => !done.lineup.includes(id)).concat(done.trainees.filter((t) => !done.lineup.includes(t.id) && t.id !== done.trainees.at(-1).id).map((t) => t.id)));
  assert.deepEqual(L.endOfDay({ ...eve, day: eve.day + 1, event }).event, event, "an event of today is still on the table after it");
});

test("the day: with something missing the date moves as before; with everything ready it doesn't", () => {
  // Nobody plays the dated scenes in this agency: they are marked as seen, so that only the night could stop the clock.
  const late = edit(eve, (g) => { g.debutRoom.video.readyDay = g.plot.debut.date + 1; g.plot.done = PHASE2_SCENE_IDS.map((id) => ({ id, day: g.day })); }), moved = tomorrow(late);
  assert.equal(moved.step, "hub");
  assert.ok(moved.plot.debut.date >= late.plot.debut.date + 14 && moved.debutRoom.moved === 1);
  assert.equal(midnight.plot.debut.date, eve.plot.debut.date);
  assert.equal(D.moveDebut(clone(home)), false, "after the debut there is no date to move");
  assert.equal(liveDays(home, 40).plot.debut.date, eve.plot.debut.date);
  const never = debutAgency({ at: "chosen" }), open = passDays(never, never.plot.debut.date - never.day);
  assert.ok(open.plot.debut.date > never.plot.debut.date && !open.debutRoom?.launch);
});

test("jobs: one that ends after the night doesn't take one of the seven, and only when the night is sure", () => {
  const s = edit(eve, (g) => { g.day = g.plot.debut.date - 3; }), t = s.trainees[0], job = (days) => ({ id: "j1", kind: "cover", rank: "C", client: 0, days, pay: M, fame: 1, fans: 1, need: null, expiresDay: 999 });
  assert.ok(canTakeJob(t, job(3), s));
  assert.ok(!canTakeJob(t, job(4), s) && L.missesDebut(s, t.id, job(4)));
  assert.ok(canTakeJob(t, job(4), edit(s, (g) => { delete g.debutRoom.video; })), "without the MV the date is going to move");
  const more = edit(debutAgency({ at: "eve", team: 8 }), (g) => { g.day = g.plot.debut.date - 3; }), reserve = more.trainees.find((x) => !more.lineup.includes(x.id));
  assert.ok(canTakeJob(reserve, job(9), more), "the reserve is free");
  assert.ok(canTakeJob(home.trainees[0], job(9), home));
  assert.equal(assignJob({ ...s, jobs: [job(4)] }, "j1", t.id).trainees[0].activity.kind, "rest");
});

/* ------------------------------------------------------------------ who the fans came for */

test("popularity: it starts from what the player chose", () => {
  addsUp(out); addsUp(result); addsUp(home);
  const spread = Object.values(P.popularityOf(home).of);
  assert.ok(Math.max(...spread) > Math.min(...spread) * 1.25, "the numbers are not all the same");
  const ids = home.plot.debut.cast.map((p) => p.id), share = (s, id) => P.fansOf(s, id) / s.fans;
  // The same people with the killing part and the second voices of somebody else.
  for (const id of ids.slice(0, 3)) {
    const star = debutAgency({ at: "out", voices: (v) => { const k = Object.keys(v.parts).find((p) => v.parts[p] === id), parts = { ...v.parts, [k]: v.parts.killing, killing: id }; return { parts, extras: { echo: id, harmony: id, final: id } }; } });
    assert.ok(share(star, id) > share(out, id) * 1.15, `${id} sings more and is liked more`);
  }
  // A scene alone in the MV.
  const alone = L.releaseSingle(edit(midnight, (g) => { for (const x of g.debutRoom.video.scenes) x.cast = x.cast.includes(ids[5]) ? [ids[5]] : x.cast; }));
  assert.ok(share(alone, ids[5]) > share(out, ids[5]));
  // The answer about her.
  const said = L.answerFans(out, "member", ids[6]);
  assert.ok(share(said, ids[6]) > share(L.answerFans(out, "song"), ids[6]));
});

test("popularity: it always adds up, also when fans come and go anywhere in the game", () => {
  let s = home;
  s = liveDays(s, 75, { each: (g) => addsUp(g, `day ${g.day}`) });
  addsUp(s);
  for (const fans of [0, 1, 3, 10, 9999, 0, 50_000, 7]) { s = edit(s, (g) => { g.fans = fans; P.reconcile(g); }); addsUp(s, `${fans} fans`); }
  // One of them can't take everybody: the shared part stays.
  const greedy = edit(home, (g) => { g.fans += 90_000; P.gainFor(g, g.trainees[0].id, 90_000); });
  addsUp(greedy, "greedy");
  assert.ok(P.fansOf(greedy, greedy.trainees[0].id) > P.fansOf(home, home.trainees[0].id));
  const down = Object.entries(PHASE1_EVENTS).find(([, e]) => e.effects.some((x) => (x.fans ?? 0) < 0));
  if (down) { const [id, e] = down; addsUp(resolveEvent({ ...home, event: { id, traineeId: home.trainees[0].id, otherId: home.trainees[1].id, day: home.day } }, e.effects.findIndex((x) => (x.fans ?? 0) < 0)), id); }
  addsUp(runStreetStage(edit(home, (g) => { for (const t of g.trainees) t.energy = 90; }), home.trainees.slice(0, 3).map((t) => t.id), "dance"), "street");
  assert.equal(P.popularityOf(eve), null);
  assert.equal(P.gainFor(clone(eve), eve.trainees[0].id, 50), 0);
});

/* ------------------------------------------------------------------ the wall */

test("wall: it talks about this save, mostly with love, and every post has words", () => {
  const { single, video } = home.debutRoom, wall = W.wallOf(home), of = (topic) => wall.filter((p) => p.topic === topic);
  assert.ok(wall.length >= 7 && wall.every((p, i) => !i || p.n === wall[i - 1].n - 1) && wall.every((p) => p.likes > 0));
  assert.equal(of("part").find((p) => p.vars.part === "killing").who.id, single.voices.parts.killing);
  assert.ok(video.scenes.some((x) => x.set === of("scene")[0].vars.set));
  assert.ok(home.debutRoom.countdown.posted.some((p) => p.teaser === of("teaser")[0].vars.teaser));
  assert.equal(of("stage")[0].vars.grade, L.launchOf(home).stage.grade);
  const seen = new Set();
  const later = liveDays(home, 90, { each: (g) => { assert.ok(W.wallOf(g).length <= W.WALL_KEPT); for (const p of W.wallOf(g)) seen.add(JSON.stringify(p)); } }), all = [...seen].map((x) => JSON.parse(x));
  assert.ok(all.filter((p) => p.tone === "love").length > all.length * 0.65 && all.some((p) => p.tone === "note"), "mostly love, some requests");
  assert.ok(new Set(all.map((p) => p.topic)).size >= 6);
  for (const p of all) for (const locale of LOCALES) { const { text, by } = postText(locale, p); assert.ok(text && by && !/[{}]|undefined|NaN/.test(text + by), `${p.topic} ${text} ${by}`); }
  assert.equal(W.wallNew(W.readWall(later)), 0);
  const read = W.readWall(later);
  assert.equal(W.readWall(read), read);
  const street = runStreetStage(edit(home, (g) => { for (const t of g.trainees) t.energy = 90; }), home.trainees.slice(0, 2).map((t) => t.id), "dance");
  assert.equal(W.wallOf(street)[0].topic, "street");
});

/* ------------------------------------------------------------------ life after it */

test("after: the single pays on every 1st, and the momentum goes away sooner without news", () => {
  let paid = 0;
  liveDays(home, 70, { solo: false, each: (g, events) => { const sale = events.find((e) => e.key === "eventSingleSales"); assert.equal(Boolean(sale), dateOf(g.day).getUTCDate() === 1); if (sale) { paid += 1; assert.equal(sale.vars.pay, L.launchOf(home).sale); } } });
  assert.equal(paid, 3);
  assert.deepEqual([coolingOf(eve).cold, coolingOf(home).cold], [HYPE.cold, MOMENTUM.cold]);
  assert.ok(MOMENTUM.coldAfter < HYPE.coldAfter && MOMENTUM.cold > HYPE.cold);
  const hot = edit(home, (g) => { g.road.hype = 90; g.road.peak = 90; }), cold = liveDays(hot, 20, { solo: false, promo: false });
  assert.ok(cold.road.hype < 75 && cold.road.hype >= 45);
  assert.ok(liveDays(hot, 60, { solo: false, promo: false }).road.hype >= 45, "never under half of the best");
  assert.deepEqual([hypeName("pt-BR", eve), hypeName("pt-BR", home), hypeName("en", eve), hypeName("en", home)], ["Expectativa", "Embalo", "Hype", "Momentum"]);
});

test("after: the monthly evaluation is only for the reserves, and there is none without them", () => {
  const month = (s) => edit(s, (g) => { g.day = 700; g.evals = g.evals.slice(0, 1); });
  assert.equal(judged(home).length, 0);
  assert.equal(L.endOfDay(month(home)).step, "hub");
  assert.ok(!upcomingDays(month(home)).some((d) => d.markers.some((m) => m.kind === "eval")));
  const s = L.endOfDay(month(eight));
  assert.equal(s.step, "eval-setup");
  assert.ok(upcomingDays(month(eight))[0].markers.some((m) => m.kind === "eval"));
  const next = runEvaluation(s, {}, 3), ids = next.evals[0].entries.map((e) => e.traineeId);
  assert.deepEqual(ids, eight.trainees.filter((t) => !eight.lineup.includes(t.id)).map((t) => t.id));
  assert.equal(next.evals[0].entries[0].prevPlace, undefined, "her place among eight is not a place among the reserves");
  for (const t of next.trainees) if (eight.lineup.includes(t.id)) assert.deepEqual(t, s.trainees.find((x) => x.id === t.id), "the seven don't lose energy to it");
  addsUp(next);
  assert.equal(judged(eve).length, 7);
});

test("solo jobs: at most one a week, only for her, on top of the board, and saying no costs nothing", () => {
  let last = -99, offers = 0;
  liveDays(home, 90, { each: (g) => {
    const mine = g.jobs.filter((j) => j.solo);
    assert.ok(mine.length <= 1 && g.jobs.length - mine.length <= JOB_SLOTS);
    const now = mine.find((j) => j.id === `solo${g.day}`);
    if (!now) return;
    assert.ok(g.day - last >= SOLO.every && g.day - L.launchOf(g).day >= SOLO.first);
    last = g.day; offers += 1;
    assert.ok(now.pay >= SOLO.pay[0] * M && now.pay <= SOLO.pay[1] * M && Number.isInteger(now.pay / (M / 10)));
    for (const t of g.trainees) { assert.equal(canTakeJob({ ...t, energy: 80, activity: { kind: "rest" } }, now, g), t.id === now.solo.who && !missesShow(g, t.id, now), "only a day of show or autographs comes first"); assert.equal(jobFit(t, now, g), 1); }
  } });
  assert.ok(offers >= 5 && offers <= 12, `${offers} offers`);
  let s = edit(home, (g) => { g.popups = true; });
  while (!s.jobs.some((j) => j.solo)) s = L.endOfDay(advanceDay({ ...s, step: "hub", event: null, suggestion: null, proposal: null }).state);
  const job = s.jobs.find((j) => j.solo);
  assert.equal(s.proposal, job.id, "it comes to the player");
  const later = advanceDay(closeProposal(s)).state;
  assert.ok(later.jobs.some((j) => j.id === job.id) && later.proposal !== job.id, "and never twice");
  const no = declineJob(s, job.id);
  assert.deepEqual([no.money, no.fans, no.harmony, no.road.hype, no.trainees], [s.money, s.fans, s.harmony, s.road.hype, s.trainees]);
  assert.equal(refreshJobs({ ...no, jobs: [job] }).jobs.length, JOB_SLOTS + 1);
  const planned = advanceDay(edit(closeProposal(s), (g) => { g.trainees.forEach((t) => { t.energy = 90; }); g.jobs = [job]; g.routine = { group: Array.from({ length: 7 }, () => ({ kind: "job" })), own: {}, byHand: {} }; })).state;
  assert.ok(!planned.activeJobs.some((j) => j.solo), "the plan of the week never gives it away");
});

test("solo jobs: they pay by how many like her, bring fans to her, tire her, and always the same one costs harmony", () => {
  assert.ok(soloPay(0) >= SOLO.pay[0] * M && soloPay(3000) < soloPay(9000) && soloPay(1e6, 1) === SOLO.pay[1] * M);
  const her = home.trainees[1].id, job = (n) => ({ id: `solo${n}`, kind: "model", rank: "A", client: 0, days: 2, pay: 9 * M, fame: 4, fans: 200, need: null, expiresDay: 9999, solo: { who: her, type: "commercial" } });
  const base = edit(home, (g) => { g.harmony = 90; g.trainees.forEach((t) => { t.energy = 90; }); g.jobs = [job(1)]; g.debutRoom.soloDay = 9999; });
  assert.equal(soloHarmony(base, her), 0);
  const gone = assignJob(base, "solo1", her), back = liveDays(gone, 2, { solo: false });
  assert.equal(gone.harmony, 90, "the first one is free");
  assert.ok(back.money - gone.money >= 9 * M && back.trainees[1].energy < gone.trainees[1].energy && back.trainees[1].activity.kind !== "job");
  assert.ok(P.fansOf(back, her) - P.fansOf(gone, her) >= 200);
  assert.equal(W.wallOf(back)[0].topic, "solo");
  addsUp(back);
  const again = assignJob({ ...back, jobs: [job(2)], trainees: back.trainees.map((t) => ({ ...t, energy: 90 })) }, "solo2", her);
  assert.equal(Math.round((back.harmony - again.harmony) * 100) / 100, SAME_AGAIN.harmony);
  assert.ok(soloHarmony(edit(again, (g) => { g.debutRoom.solos = Array.from({ length: 8 }, () => ({ who: her, type: "ost", day: 1 })); }), her) <= SAME_AGAIN.max);
  assert.equal(soloHarmony(again, home.trainees[2].id), 0, "somebody else is always free");
});

test("goals: the single is done, one stage of eight, the fans count, and the meeting waits", () => {
  assert.deepEqual(L.phase2Goals(home).map((g) => g.done), [true, false, false, false]);
  assert.deepEqual(L.phase2Goals(eve).map((g) => g.current), [0, 0, eve.fans, 0]);
  assert.ok(L.phase2Goals({ ...home, fans: 60_000 })[2].done);
});

/* ------------------------------------------------------------------ words */

test("texts: every line of the news and of the log has words in both languages", () => {
  const lines = [...home.log, { key: "eventDebutToday" }], live = liveDays(home, 40, { each: (g, events) => lines.push(...events, ...g.log.slice(0, 6)) }), mine = lines.filter((l) => /DebutToday|SingleSales|Solo|FirstStage|logRelease/.test(l.key));
  assert.ok(live);
  assert.deepEqual([...new Set(mine.map((l) => l.key))].sort(), ["eventDebutToday", "eventSingleSales", "eventSolo", "eventSoloDone", "logFirstStage", "logRelease", "logSingleSales", "logSoloDone"]);
  for (const locale of LOCALES) for (const l of mine) { const text = debutText(locale, l, (n) => `₩${n}`); assert.ok(text && !/[{}]|undefined|NaN/.test(text), `${locale} ${l.key}: ${text}`); }
  for (const locale of LOCALES) for (const topic of L.REPLIES) { const c = getLaunchCopy(locale).reply.list[topic], e = L.replyEffects(out, topic, out.trainees[0].id); assert.ok(/\+/.test(c.gives(e)) && /−/.test(c.costs(e)), `${locale} ${topic}: ${c.gives(e)} / ${c.costs(e)}`); }
});

test("phone: the eve, the release, the stage, her fans and the wall are talked about", () => {
  const s = liveDays(home, 45), said = JSON.stringify(s.phone);
  const sent = Object.values(s.phone.chats).flatMap((c) => c.entries).filter((e) => e.day >= eve.day - 1);
  assert.ok(sent.filter((e) => e.day <= home.day + 5).length >= 5, "the night is told on the days after it");
  assert.ok(said.includes("favourite") || said.includes("solo"));
});

/* ------------------------------------------------------------------ the save */

test("save: every moment of the night survives a reload and an export, and gives nothing again", async () => {
  for (const s of [eve, midnight, out, door, result, home, liveDays(home, 25)]) {
    const back = load(s), code = await importSave(await exportCode(s));
    assert.ok(code.ok);
    assert.deepEqual([back.step, back.fans, back.debutRoom, back.jobs], [s.step, s.fans, s.debutRoom, s.jobs]);
    assert.deepEqual(code.game.debutRoom, s.debutRoom);
  }
  assert.deepEqual(L.firstStage(load(door)).debutRoom.launch, result.debutRoom.launch, "the half that is missing gives the same");
});

test("save: a night that lost its step goes back to the half that is missing", () => {
  for (const s of [midnight, out, door]) assert.equal(load({ ...s, step: "hub" }).step, "debut-night");
  assert.equal(load({ ...result, step: "hub" }).step, "hub");
  assert.equal(load({ ...eve, step: "debut-night" }).step, "hub", "not before the day");
  assert.equal(load({ ...eve, step: "debut-result" }).step, "hub");
  assert.equal(load({ ...home, step: "debut-night" }).step, "hub", "not twice");
  const noVideo = load(edit(midnight, (g) => { g.debutRoom.video.scenes = []; }));
  assert.deepEqual([noVideo.step, noVideo.debutRoom.video], ["hub", undefined]);
  assert.equal(tomorrow({ ...noVideo, day: noVideo.day }).step, "hub");
});

test("save: broken pieces are mended or dropped alone, and the clock always goes on", () => {
  const bad = [(d) => { d.launch.release.pieces = { song: "x" }; }, (d) => { d.launch.release = null; }, (d) => { d.launch.stage.score = NaN; }, (d) => { d.launch.sale = "a lot"; d.launch.grade = "Z"; }, (d) => { delete d.popularity; }, (d) => { d.popularity.of = { a: 1 }; }, (d) => { d.popularity.of[Object.keys(d.popularity.of)[0]] = 1e9; },
    (d) => { d.popularity.told = 4; }, (d) => { d.wall = "wall"; }, (d) => { d.wall[0].n = 1; d.wall[1].topic = "weather"; d.wall[2].who = 3; }, (d) => { d.wallSeen = 9999; }, (d) => { d.solos = [{ who: "x" }, 3]; d.soloDay = "never"; }];
  for (const [i, fn] of bad.entries()) {
    const s = load(edit(home, (g) => fn(g.debutRoom)));
    assert.ok(L.isDebuted(s), `case ${i}: the debut stays`);
    addsUp(s, `case ${i}`);
    const { release, stage, score, sale } = L.launchOf(s);
    assert.equal(total(release.pieces), release.score);
    assert.ok([stage.score, score, sale].every(Number.isFinite));
    assert.ok(W.wallNew(s) >= 0);
    addsUp(liveDays(s, 12), `case ${i}, later`);
  }
  const none = load(edit(home, (g) => { g.debutRoom.launch = 7; }));
  assert.ok(!L.isDebuted(none) && none.debutRoom.popularity === undefined);
  const half = load(edit(out, (g) => { g.debutRoom.launch.release.reply = { topic: "member", who: "nobody" }; }));
  assert.equal(L.replied(half), false);
});

test("save: a solo offer without its person is dropped, and a job already started goes on", () => {
  const job = (more) => ({ id: "solo1", kind: "model", rank: "A", client: 0, days: 2, pay: 9 * M, fame: 4, fans: 200, need: null, expiresDay: 9999, solo: { who: home.trainees[0].id, type: "ost" }, ...more });
  assert.equal(load({ ...home, jobs: [job(), job({ id: "solo2" })] }).jobs.length, 1);
  for (const solo of [null, 3, { who: "x", type: "ost" }, { who: home.trainees[0].id, type: "dance" }]) assert.equal(load({ ...home, jobs: [job({ solo })] }).jobs.length, 0);
  assert.equal(load({ ...eve, jobs: [job()] }).jobs.length, 0, "not before the debut");
  const out_ = load(edit(home, (g) => { g.trainees[0].activity = { kind: "job", jobId: "solo1", daysLeft: 1 }; g.activeJobs = [job({ solo: { who: "x" } })]; })), next = advanceDay(out_).state;
  assert.ok(next.money - out_.money >= 9 * M);
  addsUp(next);
});
