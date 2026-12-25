/** Fase 2, package 5: the first meeting with the fan club. The date, the programme, the afternoon in three parts, the result, the way back from a reload and the save. */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency, liveDays, liveMeeting, livePromo, meetingAgency, passDays } from "../scripts/monster-stage-story-save.mjs";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { postText } from "../src/app/games/monster-stage/content/fan-wall.ts";
import { theSeven } from "../src/app/games/monster-stage/debut.ts";
import { M, advanceDay, assignJob, canTakeJob, clone } from "../src/app/games/monster-stage/engine.ts";
import { wallOf } from "../src/app/games/monster-stage/fanwall.ts";
import * as G from "../src/app/games/monster-stage/guide.ts";
import * as L from "../src/app/games/monster-stage/launch.ts";
import * as C from "../src/app/games/monster-stage/meeting.ts";
import { upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { fansOf, popularityOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import * as P from "../src/app/games/monster-stage/promo.ts";
import { weekdayOf } from "../src/app/games/monster-stage/routine.ts";
import { exportCode, importSave, migrateGame } from "../src/app/games/monster-stage/save.ts";

const LOCALES = ["pt-BR", "en"], edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const back = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(back.ok); return back.game; };
const tomorrow = (s) => { const day = advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }); return { ...L.endOfDay(day.state), news: day.events }; };
const total = (pieces) => Object.values(pieces).reduce((a, b) => a + b, 0), PLAY = (accuracy) => ({ mode: "play", level: "normal", accuracy, maxCombo: 9, perfect: 9, good: 1, miss: 1 });
const plan = meetingAgency({ team: 9 }), booked = meetingAgency({ at: "booked", team: 9 }), eve = meetingAgency({ at: "eve", team: 9 }), arrive = meetingAgency({ at: "arrive", team: 9 }), game = meetingAgency({ at: "game", team: 9 }), letter = meetingAgency({ at: "letter", team: 9 }), result = meetingAgency({ at: "result", team: 9 });
/** What is written, without the "no scene now" that a reload leaves out. */
const written = (s) => { const x = JSON.parse(JSON.stringify(s)); if (x.plot.now === null) delete x.plot.now; return x; };
const programmes = (s) => C.HALL_IDS.flatMap((hall) => C.MEETING_SONGS.flatMap((song) => C.MEETING_GAMES.flatMap((x) => C.LETTERS.map((l, i) => ({ hall, song, game: x, letter: l, writer: s.lineup[i] })))));

/* ------------------------------------------------------------------ the date */

test("the programme opens six weeks after the debut, for a Saturday with time to prepare, and also in a save that debuted long ago", () => {
  const { date, seen, booked: paid } = C.meetingOf(plan), debut = L.launchOf(plan).day;
  assert.equal(plan.day, debut + C.MEETING.opens);
  assert.deepEqual([weekdayOf(date), seen, paid], [5, false, undefined]);
  assert.ok(date >= debut + C.MEETING.first && date >= plan.day + C.MEETING.notice);
  const before = debutAgency({ at: "debuted" });
  assert.ok(!C.meetingOpen(before) && C.meetingOpen(plan) && !L.phase2Goals(plan).find((x) => x.id === "meeting").done);
  const old = edit(liveDays(before, 120, { meet: false }), (g) => { delete g.debutRoom.meeting; }), next = tomorrow(old);
  assert.ok(next.news.some((e) => e.key === "eventMeetingOpen") && C.meetingOf(next).date >= next.day + C.MEETING.notice);
  assert.equal(passDays(debutAgency({ at: "chosen" }), 200).debutRoom?.meeting, undefined, "nothing before the debut");
});

test("the window opens by itself only once", () => {
  assert.equal(C.meetingOf(C.seeMeeting(plan)).seen, true);
  assert.equal(C.seeMeeting(C.seeMeeting(plan)).debutRoom.meeting.seen, true);
  assert.equal(C.seeMeeting(result), result);
  assert.equal(load(C.seeMeeting(plan)).debutRoom.meeting.seen, true);
});

test("nothing booked two days before: the date moves a week, as often as it takes, for free; booked: it never moves", () => {
  const { date } = C.meetingOf(plan), s = liveDays(plan, date - C.MEETING.last - 1 - plan.day, { meet: false, solo: false });
  assert.equal(C.meetingOf(s).date, date);
  const moved = tomorrow(s);
  assert.deepEqual([C.meetingOf(moved).date, C.meetingOf(moved).moved], [date + 7, 1]);
  assert.ok(moved.news.some((e) => e.key === "eventMeetingMoved" && e.vars.day === date + 7));
  const later = liveDays(moved, 21, { meet: false, solo: false });
  assert.ok(C.meetingOf(later).moved === 4 && C.meetingOf(later).date > later.day);
  assert.equal(C.meetingOf(eve).date, C.meetingOf(booked).date);
  // The planner says it with the money of the day, and the strip of the week shows the Saturday.
  assert.ok(upcomingDays(eve, 7).some((d) => d.day === date && d.markers.some((m) => m.kind === "meeting")));
  assert.ok(!upcomingDays(result, 7).some((d) => d.markers.some((m) => m.kind === "meeting")));
});

test("a job that crosses the booked Saturday is refused for the seven, and only for them", () => {
  const { date } = C.meetingOf(eve), s = edit(eve, (g) => { g.day = date - 3; for (const t of g.trainees) { t.energy = 100; t.activity = { kind: "rest" }; } }), job = (days) => ({ id: "j1", kind: "cover", rank: "C", client: 0, days, pay: M, fame: 1, fans: 1, need: null, expiresDay: 999 });
  const her = theSeven(s)[0], reserve = s.trainees.find((t) => !s.lineup.includes(t.id));
  assert.ok(C.missesMeeting(s, her.id, job(4)) && !canTakeJob(her, job(4), s) && !C.missesMeeting(s, her.id, job(3)));
  assert.ok(canTakeJob(reserve, job(4), s));
  assert.equal(assignJob({ ...s, jobs: [job(4)] }, "j1", her.id).trainees.find((t) => t.id === her.id).activity.kind, "rest");
  assert.ok(!C.missesMeeting(edit(s, (g) => { delete g.debutRoom.meeting.booked; }), her.id, job(4)), "nothing booked, nothing to miss");
});

test("the autographs of that Saturday are closed, and come back when the date moves", () => {
  const { date } = C.meetingOf(plan);
  // A debut whose fifth week is still open when the meeting comes: the promotion starts again near it.
  const s = edit(plan, (g) => { g.day = date - 5; g.debutRoom.promo = { ...g.debutRoom.promo, start: date - 5, week: 1, shows: [], signings: [], agenda: { ...g.debutRoom.promo.agenda } }; delete g.debutRoom.promo.over; });
  assert.ok(P.promoOpen(s) && P.signingClosed(s));
  assert.equal(P.slotBlock(s, "signing", "go"), "meeting");
  assert.equal(P.setSlot(s, "signing", "go"), s);
  assert.notEqual(P.suggestedAgenda(s).signing, "go");
  const back = liveDays(s, 3, { meet: false, solo: false });
  assert.equal(C.meetingOf(back).date, date + 7);
  assert.ok(!P.signingClosed(back) && P.slotBlock(back, "signing", "go") !== "meeting");
});

test("whoever is still out on the day comes back with the whole pay: nobody misses it", () => {
  const job = { id: "j9", kind: "model", rank: "B", client: 1, days: 9, pay: 7 * M, fame: 2, fans: 10, need: null, expiresDay: 999 };
  const s = tomorrow(edit(eve, (g) => { const her = theSeven(g)[2]; her.activity = { kind: "job", jobId: "j9", daysLeft: 5 }; g.activeJobs = [job]; }));
  assert.equal(s.step, "meeting");
  assert.deepEqual([theSeven(s).some((t) => t.activity.kind === "job"), s.activeJobs.length], [false, 0]);
  assert.ok(s.news.findIndex((e) => e.key === "eventMeetingToday") < s.news.findIndex((e) => e.key === "eventJobDone" && e.vars.pay === 7 * M));
});

/* ------------------------------------------------------------------ the programme */

test("everything can change until it is booked, with nothing charged; booking charges the hall once", () => {
  let s = C.planMeeting(plan, { hall: "large", song: "together", game: "steps", letter: "next" });
  assert.deepEqual([s.money, C.meetingOf(s).plan.hall, C.meetingOf(s).plan.song], [plan.money, "large", "together"]);
  assert.equal(C.planMeeting(s, { writer: s.trainees.find((t) => !s.lineup.includes(t.id)).id }), s, "the letter is read by one of the seven");
  const done = C.bookMeeting(s);
  assert.equal(s.money - done.money, C.HALLS.large.cost * M);
  assert.equal(C.bookMeeting(done), done);
  assert.equal(C.planMeeting(done, { hall: "small" }), done);
  assert.equal(load(done).money, done.money);
  s = { ...s, money: 10 * M };
  assert.deepEqual([C.bookBlock(s), C.bookMeeting(s) === s, C.bookBlock(C.planMeeting(s, { hall: "small" }))], ["money", true, null]);
});

test("without the pre-debut song, whoever wants it on the programme picks another one", () => {
  const none = edit(plan, (g) => { delete g.road.song; });
  assert.ok(C.songOpen(plan, "bside") && !C.songOpen(none, "bside") && C.songOpen(none, "single"));
  assert.equal(C.planMeeting(none, { song: "bside" }), none);
  assert.equal(C.bookBlock(edit(none, (g) => { g.debutRoom.meeting.plan.song = "bside"; })), "song");
  // It is always sung by three of the seven, also when somebody who recorded it stayed in reserve or left.
  const trio = C.bsideTrio(edit(plan, (g) => { g.lineup = g.trainees.slice(-7).map((t) => t.id); }));
  assert.equal(new Set(trio.map((t) => t.id)).size, 3);
});

test("the suggestion fits the agency: one hall it can fill and pay, and a letter that sounds like whoever reads it", () => {
  const at = (fans, money = 300 * M) => C.suggestedMeeting({ ...plan, fans, money });
  assert.deepEqual([12_000, 50_000, 95_000].map((n) => at(n).hall), ["small", "medium", "large"]);
  assert.equal(at(95_000, 20 * M).hall, "small");
  const idea = at(60_000), points = plan.lineup.flatMap((id) => C.LETTERS.map((l) => C.letterPoints(plan, l, id)));
  assert.equal(C.letterPoints(plan, idea.letter, idea.writer), Math.max(...points));
});

test("the forecast is exactly the automatic mode, for every programme, and its pieces are the score", () => {
  for (const p of programmes(plan)) {
    const s = C.planMeeting(plan, p), f = C.meetingForecast(s), day = { ...s, step: "meeting", debutRoom: { ...s.debutRoom, meeting: { ...s.debutRoom.meeting, booked: true } } };
    const end = C.finishMeeting(C.finishMeetingGame(C.playMeetingSong(day))), r = C.meetingOf(end).result;
    assert.deepEqual([r.score, r.grade, r.people, r.income, r.fans, r.writerFans, r.harmony, r.mood, r.energy], [f.score, f.grade, f.people, f.income, f.fans, f.writerFans, f.harmony, f.mood, f.energy], JSON.stringify(p));
    assert.equal(total(r.pieces), r.score);
    for (const k of C.MEETING_PIECES) assert.ok(Number.isInteger(r.pieces[k]) && r.pieces[k] >= 0 && r.pieces[k] <= C.MEETING_MAX[k], k);
    assert.equal(end.fans - s.fans, r.fans);
    assert.equal(end.money - s.money, r.income);
  }
  assert.equal(total(C.MEETING_MAX), 100);
});

test("no choice is the best at everything", () => {
  // With few fans the big hall is simply too big, and the planner says so; from 50,000 on every choice has its reason.
  for (const fans of [20_000, 50_000, 90_000]) {
    const s = { ...plan, fans }, of = (key, id) => { const p = { ...C.meetingOf(plan).plan, [key]: id }, f = C.meetingForecast(s, p); return [f.score, f.fans, f.hype, f.harmony, f.mood, f.energy, f.income - f.cost]; };
    for (const [key, ids] of [["hall", fans < 50_000 ? ["small", "medium"] : C.HALL_IDS], ["song", C.MEETING_SONGS], ["game", C.MEETING_GAMES], ["letter", C.LETTERS]]) for (const a of ids) for (const b of ids) if (a !== b) assert.ok(of(key, b).some((n, i) => n > of(key, a)[i]), `${fans} fans: ${a} beats ${b} at everything`);
  }
  // A hall with empty seats doesn't pay for itself; a full one does.
  const balance = (fans, hall) => { const f = C.hallForecast({ ...plan, fans }, hall); return f.income - f.cost; };
  assert.ok(balance(20_000, "small") > 0 && balance(20_000, "large") < 0 && balance(95_000, "large") > balance(95_000, "small"));
});

test("whoever has the fewest fans wins more of them with the letter, and a letter is never a bad one", () => {
  const fans = plan.lineup.map((id) => fansOf(plan, id)), least = plan.lineup[fans.indexOf(Math.min(...fans))], most = plan.lineup[fans.indexOf(Math.max(...fans))];
  assert.equal(C.writerFans(plan, least) - C.writerFans(plan, most), C.WRITER.least);
  for (const id of plan.lineup) for (const l of C.LETTERS) assert.ok(C.letterPoints(plan, l, id) >= 12 && C.letterPoints(plan, l, id) <= C.MEETING_MAX.letter);
  for (const id of [least, most]) {
    const s = C.finishMeeting(edit(letter, (g) => { g.debutRoom.meeting.plan.writer = id; })), r = C.meetingOf(s).result;
    assert.ok(fansOf(s, id) - fansOf(letter, id) >= r.writerFans, "they come for her");
    assert.equal(Object.values(popularityOf(s).of).reduce((a, b) => a + b, 0) + sharedFans(s), s.fans);
  }
});

/* ------------------------------------------------------------------ the afternoon */

test("the clock stops on the day, and each part is written once: a reload starts the missing part again", () => {
  assert.equal(arrive.step, "meeting");
  assert.equal(arrive.day, C.meetingOf(arrive).date);
  for (const [name, s] of Object.entries({ plan, booked, eve, arrive, game, letter, result })) assert.deepEqual(written(load(s)), written(s), name);
  assert.equal(C.playMeetingSong(game, PLAY(1)), game);
  assert.equal(C.finishMeetingGame(letter, 5), letter);
  assert.equal(C.finishMeetingGame(arrive), arrive, "first the song");
  assert.equal(C.finishMeeting(game), game, "first the game");
  assert.equal(C.finishMeeting(result), result);
  assert.deepEqual([load(letter).fans, load(letter).money], [arrive.fans, arrive.money], "nothing is won before the end");
  assert.equal(load({ ...arrive, step: "hub" }).step, "meeting", "closing the game doesn't skip the day");
});

test("training weighs more than reflexes, and the automatic mode is never the worst", () => {
  for (const song of C.MEETING_SONGS) {
    const at = (s, accuracy) => C.songScore(s, song, accuracy, "medium"), strong = edit(arrive, (g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] = 95; }), weak = edit(arrive, (g) => { for (const t of g.trainees) for (const a of Object.keys(t.attrs)) t.attrs[a] = 55; });
    assert.ok(at(arrive, 0) < at(arrive, 0.5) && at(arrive, 0.5) < at(arrive, 1), song);
    assert.ok(at(strong, 0) > at(weak, 1), `${song}: ${at(strong, 0)} and ${at(weak, 1)}`);
    assert.equal(C.meetingOf(C.playMeetingSong(edit(arrive, (g) => { g.debutRoom.meeting.plan.song = song; }))).song.score, C.songScore(arrive, song));
  }
  for (const s of [{ game: "quiz" }, { game: "steps" }].map((p) => edit(game, (g) => { Object.assign(g.debutRoom.meeting.plan, p); }))) {
    const hits = (n) => C.meetingOf(C.finishMeetingGame(s, n)).game, auto = hits();
    assert.ok(auto.hits > hits(0).hits && auto.hits <= hits(99).hits && hits(99).hits === hits(99).of && hits(-3).hits === 0);
  }
});

test("the quiz: five questions of five kinds with one right answer among three of the seven, the same after a reload", () => {
  for (const team of [7, 9]) for (const seed of [3, 77, 1234]) {
    const s = edit(meetingAgency({ at: "arrive", team, seed }), (g) => { g.debutRoom.meeting.plan.game = "quiz"; }), quiz = C.meetingQuiz(s), seven = theSeven(s);
    assert.equal(quiz.length, C.QUIZ_LENGTH);
    assert.equal(new Set(quiz.map((q) => q.kind)).size, quiz.length);
    assert.deepEqual(C.meetingQuiz(load(s)), quiz);
    for (const q of quiz) {
      assert.equal(new Set(q.options).size, C.QUIZ_OPTIONS);
      assert.ok(q.options.includes(q.answer) && q.options.every((id) => s.lineup.includes(id)), q.kind);
      if (q.kind === "origin") assert.deepEqual(seven.filter((t) => t.origin === q.vars.origin).map((t) => t.id), [q.answer]);
      if (q.kind === "trait") assert.equal(seven.filter((t) => t.traits.includes(q.vars.trait)).length, 1);
      if (q.kind === "leader") assert.equal(s.plot.debut.cast.find((p) => p.position === "leader").id, q.answer);
    }
  }
  // Everybody arrived together, from the same country and with the same way of being: the questions that would have two answers don't come.
  const twins = edit(arrive, (g) => { for (const t of g.trainees) { t.origin = "kr"; t.traits = ["cheerful"]; t.joinedDay = 1; } });
  const kinds = C.meetingQuiz(twins).map((q) => q.kind);
  assert.ok(kinds.length >= 4 && !kinds.some((k) => ["origin", "trait", "first"].includes(k)), kinds.join());
});

test("the steps: three rounds that grow, never the same move twice in a row, the same after a reload", () => {
  const rounds = C.meetingSteps(arrive);
  assert.deepEqual(rounds.map((r) => r.length), [...C.STEP_ROUNDS]);
  for (const r of rounds) { assert.ok(r.every((m, i) => C.MOVES.includes(m) && m !== r[i - 1]) && new Set(r).size >= 3, r.join()); }
  assert.deepEqual(C.meetingSteps(load(arrive)), rounds);
  assert.equal(load(C.finishMeetingGame(game)).seed, game.seed);
});

test("the result: the diary, the album, the wall, the phone and the goal, and the seed of the save doesn't move", () => {
  assert.equal(result.step, "meeting-result");
  assert.equal(result.seed, arrive.seed);
  assert.ok(result.log[0].key === "logMeeting" && result.log[0].vars.people > 0);
  assert.equal(result.memories.filter((m) => m.id === "fanMeeting").length, 1);
  assert.equal(result.memories.find((m) => m.id === "fanMeeting").cast[0].id, C.meetingOf(result).plan.writer);
  assert.ok(L.phase2Goals(result).find((g) => g.id === "meeting").done);
  const wall = wallOf(result);
  for (const topic of ["meeting", "letter"]) assert.ok(wall.some((p) => p.topic === topic), topic);
  for (const p of wall) for (const locale of LOCALES) assert.ok(!/undefined|\{/.test(postText(locale, p).text), p.topic);
  for (const id of ["meetingGroup", "meetingAfter"]) assert.ok(result.phone.queue.some((q) => q.trigger === id), id);
  assert.ok(eve.phone.queue.some((q) => q.trigger === "meetingEve") || Object.keys(eve.phone.chats).length > 0);
  for (const key of ["eventMeetingOpen", "eventMeetingMoved", "eventMeetingToday", "logMeeting"]) for (const locale of LOCALES) { const text = debutText(locale, { key, vars: { day: result.day, grade: "S", people: 300 } }, String); assert.ok(text && !/undefined|\{/.test(text), `${key}: ${text}`); }
  const home = C.closeMeeting(result);
  assert.equal(home.step, "hub");
  assert.equal(liveMeeting(arrive).fans, result.fans, "the same afternoon, the same fans");
  assert.equal(tomorrow(home).debutRoom.meeting.result.score, C.meetingOf(result).result.score);
});

test("the guide has its two pages after the debut, and the calendar waits for nobody", () => {
  const before = debutAgency({ at: "eve" }), open = (s) => G.GUIDE.filter((t) => t.open(s)).map((t) => t.id);
  assert.ok(!open(before).includes("meeting") && open(plan).includes("meeting") && open(plan).includes("story2"));
  // The same Saturday can't have two screens: the meeting, and only then whatever is left of the day.
  assert.notEqual(livePromo(liveMeeting(arrive)).step, "signing");
});

/* ------------------------------------------------------------------ the save */

test("a damaged meeting is mended or left out, and never charges again", async () => {
  const back = await importSave(await exportCode(letter));
  assert.ok(back.ok);
  assert.deepEqual(back.game.debutRoom.meeting, JSON.parse(JSON.stringify(letter.debutRoom.meeting)));
  const broken = (s, meeting) => load(edit(s, (g) => { g.debutRoom.meeting = typeof meeting === "function" ? meeting(g.debutRoom.meeting) : meeting; }));
  for (const junk of [null, 7, "x", []]) { const s = broken(plan, junk); assert.ok(!s.debutRoom.meeting || C.meetingOpen(s)); assert.ok(C.meetingOf(tomorrow(s)), "the programme opens again"); }
  const odd = broken(booked, () => ({ date: "soon", booked: true, plan: { hall: "stadium", song: 3, writer: "ghost" } }));
  assert.ok(odd.money === booked.money && C.meetingOf(odd).booked && weekdayOf(C.meetingOf(odd).date) === 5 && C.HALL_IDS.includes(C.meetingOf(odd).plan.hall) && odd.lineup.includes(C.meetingOf(odd).plan.writer));
  const done = broken(result, (m) => ({ ...m, result: { ...m.result, score: 900, pieces: { song: 1 }, fans: "many", people: -4 } })), r = C.meetingOf(done).result;
  assert.equal(total(r.pieces), r.score);
  assert.ok(C.meetingDone(done) && r.score <= 100 && r.people >= 0 && Number.isInteger(r.fans));
  // The screens of the day without their day go home.
  for (const step of ["meeting", "meeting-result"]) assert.equal(load({ ...plan, step }).step, "hub", step);
  assert.equal(broken(eve, (m) => ({ ...m, date: eve.day - 14 })).step === "meeting" || C.meetingOf(broken(eve, (m) => ({ ...m, date: eve.day - 14 }))).date > eve.day, true, "a Saturday that went by comes again");
});
