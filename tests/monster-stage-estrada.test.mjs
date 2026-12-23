/** Package P4, the road to the debut: hype, introduction videos, names, the song and the song before the judges. */
import test from "node:test";
import assert from "node:assert/strict";

const E = await import("../src/app/games/monster-stage/engine.ts");
const R = await import("../src/app/games/monster-stage/road.ts");
const F = await import("../src/app/games/monster-stage/road/filming.ts");
const { fanGain } = await import("../src/app/games/monster-stage/facilities.ts");
const { runStreetStage, stageResult, stageScore } = await import("../src/app/games/monster-stage/phase0.ts");
const P1 = await import("../src/app/games/monster-stage/phase1.ts");
const { exportCode, importSave, loadGame, migrateGame } = await import("../src/app/games/monster-stage/save.ts");
const { ATTRS, ECONOMY, M, RANKS, advanceDay, hireCandidates, newGame, releaseTrainee, rollFirstAudition } = E;

/** A quiet agency of Fase 1 with `n` people, the studio ready and a lot of money. */
function agency(n = 7, { day = R.ROAD_DAY, seed = 5, studio = true } = {}) {
  let g = { ...newGame(), seed, step: "hub", agencyName: "T", managerName: "Kel", popups: false, tutorial: "done" };
  while (g.trainees.length < n) {
    g = rollFirstAudition(g);
    g = hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  g.trainees.forEach((t, i) => Object.assign(t, { potential: 100, traits: ["cheerful"], mood: 70, energy: 90, activity: { kind: "rest" }, attrs: Object.fromEntries(ATTRS.map((a, k) => [a, 40 + ((i * 7 + k * 5) % 23)])) }));
  return { ...g, day, phase: 1, phaseDone: true, seen: ["showcase"], money: 10 * ECONOMY.startMoney, jobs: [], log: [], memories: [], phone: undefined, ...(studio ? { building: { done: ["studio"], now: null } } : {}) };
}
const next = (g) => advanceDay(g);
const days = (g, n) => { for (let i = 0; i < n; i += 1) g = advanceDay(g).state; return g; };
const calm = (g) => ({ ...g, jobs: [] });
const id = (g, i) => g.trainees[i].id;
const takes = (mark) => Array.from({ length: F.TAKES }, () => ({ mark, expression: "happy" }));
const plan = (g, more = {}) => ({ genre: "dance", theme: "dare", killing: "move", seed: R.demoSeeds(g, "dance", "dare")[0], voices: [id(g, 0), id(g, 1), id(g, 2)], budget: "quick", ...more });
const play = (accuracy) => ({ mode: "play", level: "normal", accuracy, maxCombo: 0, perfect: 0, good: 0, miss: 0 });
const hasPhoto = (g, what) => g.memories.find((m) => m.id === what);
/** The song recorded and waiting for its first stage. */
function ready(g = agency(), more = {}) {
  g = R.nameGroup(R.startSong(g, plan(g, more)), "Aurora");
  return { ...calm(days(g, R.SONG[g.road.song.budget].days)), step: "hub" };
}

/* ------------------------------------------------------------------ filming */

test("the same video always has the same takes, with one moment that can be hit", () => {
  for (let seed = 1; seed < 400; seed += 1) {
    const plans = F.planTakes(seed);
    assert.deepEqual(plans, F.planTakes(seed));
    assert.equal(plans.length, F.TAKES);
    plans.forEach((p, i) => {
      assert.ok(p.beats.every((b, k) => k === 0 || b.t > p.beats[k - 1].t), `${seed}`);
      assert.ok(p.moment.t > 1.5 && p.moment.t + F.takeWindow(100).good < F.TAKE_SECONDS);
      assert.equal(p.beats.length, i ? 4 : 3);
      if (i) assert.ok(p.beats[1].t + 0.4 < p.moment.t && !["normal", p.moment.expression].includes(p.beats[1].expression));
    });
  }
});

test("a press is judged by its distance, and training makes the moment last a little longer", () => {
  const [p] = F.planTakes(9), at = (off, level = 50) => F.judgeTake(p, p.moment.t + off, level).mark;
  assert.equal(at(0), "perfect"); assert.equal(at(0.3), "good"); assert.equal(at(-0.3), "good"); assert.equal(at(0.6), "miss");
  assert.equal(F.judgeTake(p, null, 50).mark, "miss");
  assert.equal(at(0.18, 100), "perfect"); assert.equal(at(0.18, 0), "good");
  assert.equal(F.judgeTake(p, 0.1, 50).expression, "normal");
  const auto = F.takesQuality(F.autoTakes(F.planTakes(9)));
  assert.ok(auto > F.takesQuality(takes("miss")) && auto < F.takesQuality(takes("perfect")));
  assert.equal(F.takesQuality([]), F.TAKE_POINTS.good);
});

/* ------------------------------------------------------------------ videos */

test("a video is paid when the filming ends, airs three days later and brings hype and fans", () => {
  let g = agency();
  const her = g.trainees[0], best = ATTRS.reduce((a, b) => (her.attrs[b] > her.attrs[a] ? b : a));
  g = R.finishVideo(g, her.id, best, takes("good"), 9);
  assert.equal(g.money, 10 * ECONOMY.startMoney - R.VIDEO.cost);
  assert.equal(g.trainees[0].energy, 90 - R.VIDEO.energy);
  assert.equal(g.road.videos[0].fit, "match");
  assert.equal(g.road.videos[0].cover, F.TAKES - 1);
  assert.equal(R.videoBlocked(g, g.trainees[1]), "editing");
  g = days(g, R.VIDEO.days - 1);
  assert.equal(g.road.videos[0].out, undefined);
  const day = next(g);
  g = day.state;
  assert.ok(day.events.some((e) => e.key === "eventVideoOut" && e.vars.name === her.name));
  assert.ok(g.road.hype > 0 && g.road.videos[0].out.fans > 0 && g.road.videos[0].out.views > 0);
  assert.deepEqual(g.road.premieres, [her.id]);
  assert.equal(R.videosOut(g), 1);
  assert.ok(hasPhoto(g, "firstVideo") && !hasPhoto(g, "allVideos"));
  assert.ok(g.phone.queue?.some((q) => q.trigger === "videoOut") || Object.keys(g.phone.chats).length);
  g = R.seePremiere(g, her.id);
  assert.deepEqual(g.road.premieres, []);
  assert.equal(R.seePremiere(g, "nobody"), g);
  assert.equal(R.finishVideo(g, her.id, best, takes("good"), 0), g, "one video each");
});

test("her weak side teaches her, and the public waits less", () => {
  const g = agency(), her = g.trainees[0], worst = ATTRS.reduce((a, b) => (her.attrs[b] < her.attrs[a] ? b : a)), best = ATTRS.reduce((a, b) => (her.attrs[b] > her.attrs[a] ? b : a));
  const weak = R.finishVideo(g, her.id, worst, takes("good"), 0), strong = R.finishVideo(g, her.id, best, takes("good"), 0);
  assert.equal(weak.trainees[0].attrs[worst], her.attrs[worst] + R.VIDEO.weakGain);
  assert.ok(days(strong, 3).road.hype > days(weak, 3).road.hype);
});

test("what blocks a video", () => {
  const g = agency(), t = g.trainees[0], why = (state, more = {}) => R.videoBlocked(state, { ...t, ...more });
  assert.equal(why(g), null);
  assert.equal(why({ ...g, day: R.ROAD_DAY - 1 }), "phase");
  assert.equal(why({ ...g, phase: 0 }), "phase");
  assert.equal(why(g, { activity: { kind: "job", jobId: "j", daysLeft: 2 } }), "away");
  assert.equal(why(g, { energy: R.VIDEO.minEnergy - 1 }), "tired");
  assert.equal(why({ ...g, money: R.VIDEO.cost - 1 }), "money");
});

test("she leaves while her video is in the editing room: it still goes online, with her in the photo", () => {
  let g = agency(4);
  const her = g.trainees[1];
  g = releaseTrainee(R.finishVideo(g, her.id, "vocal", takes("good"), 0), her.id);
  g = days(g, R.VIDEO.days);
  assert.ok(g.road.videos[0].out && g.road.videos[0].who.name === her.name);
  assert.deepEqual(hasPhoto(g, "firstVideo").cast.map((p) => p.id), [her.id]);
  assert.equal(R.videosOut(g), 0, "the goal counts who is here");
  assert.ok(!(g.phone?.queue ?? []).some((q) => q.trigger === "videoOut"));
  assert.equal(R.videoBlocked(g, g.trainees[0]), null, "the editing room is free again");
});

test("seven videos of people who are here make the photo of the seven, reserves out", () => {
  let g = agency(9);
  const seven = g.trainees.slice(2).map((t) => t.id);
  for (const her of seven) {
    for (const t of g.trainees) { t.energy = 90; t.activity = { kind: "rest" }; }
    g = days(R.finishVideo(calm(g), her, "dance", takes("good"), 0), R.VIDEO.days);
  }
  assert.equal(R.videosOut(g), R.VIDEO_GOAL);
  assert.deepEqual(hasPhoto(g, "allVideos").cast.map((p) => p.id).sort(), [...seven].sort());
});

/* ------------------------------------------------------------------ hype */

test("hype goes up with news, cools after two quiet weeks and never under half of its peak", () => {
  let g = agency();
  R.addHype(g, 30);
  assert.equal(g.road.newsDay, g.day);
  g = days(g, R.HYPE.coldAfter);
  assert.equal(R.hypeOf(g), 30);
  g = days(g, 1);
  assert.equal(R.hypeOf(g), 30 - R.HYPE.cold);
  g = days(g, 200);
  assert.equal(R.hypeOf(g), 15);
  assert.equal(R.addHype(g, 500), 85);
  assert.equal(R.hypeOf(g), 100);
  assert.equal(R.hypeStep(g), 4);
});

test("hype multiplies the fans of everything, up to 20%", () => {
  const g = agency();
  assert.equal(fanGain(g, 100), 100);
  assert.equal(fanGain({ ...g, road: { ...R.NO_ROAD, hype: 100, peak: 100 } }, 100), Math.round(100 * (1 + R.HYPE.fans)));
});

test("a big job is news in Fase 1 and only there", () => {
  const work = (g, rank) => {
    const job = { id: "j", kind: "model", client: 1, needs: {}, pay: 1, fans: 0, fame: 0, days: 1, expiresDay: 999, rank };
    g = { ...g, activeJobs: [job], trainees: g.trainees.map((t, i) => (i ? t : { ...t, activity: { kind: "job", jobId: "j", daysLeft: 1 } })) };
    return next(g).state;
  };
  assert.equal(R.hypeOf(work(agency(), "SS")), R.HYPE.job.SS);
  assert.equal(R.hypeOf(work(agency(), "S")), R.HYPE.job.S);
  assert.equal(R.hypeOf(work(agency(), "A")), 0);
  assert.equal(work({ ...agency(), phase: 0, day: 60, phaseDone: false }, "SS").road, undefined);
});

test("a game that does not touch this package only gets its dice", () => {
  const g = days(agency(7, { day: R.ROAD_DAY - 3 }), 60);
  assert.deepEqual({ ...g.road, dice: 0 }, { ...R.NO_ROAD, newsDay: R.ROAD_DAY, dice: 0 });
  assert.equal(days(agency(7, { day: R.ROAD_DAY - 3 }), 2).road, undefined);
});

/* ------------------------------------------------------------------ names */

test("names are cleaned, the group's one is fixed after the release", () => {
  let g = agency();
  assert.equal(R.nameGroup(g, "  \n "), g);
  assert.equal(R.nameGroup({ ...g, day: 50 }, "Lua").road, undefined);
  assert.equal(R.nameGroup(g, "  Sol \n  da   manhã inteira ").road.groupName, "Sol da manhã int");
  assert.equal(R.tidyName("abc🌙", 4), "abc");
  g = R.nameGroup(R.nameGroup(g, "A"), "B");
  assert.equal(g.road.groupName, "B");
  g = R.releaseSong(ready());
  assert.ok(R.groupNameFixed(g));
  assert.equal(R.nameGroup(g, "Outro"), g);
});

test("the fan club waits for the third stop, once", () => {
  let g = agency();
  R.addHype(g, R.HYPE_STEPS[R.FANDOM_STEP] - 1);
  assert.equal(R.nameFandom(g, "Farol", "mint"), g);
  R.addHype(g, 1);
  assert.ok(R.fandomReady(g));
  assert.equal(R.fanTones(g), undefined);
  g = R.nameFandom(g, "Farol", "mint");
  assert.deepEqual(R.fanTones(g), R.FAN_TONES.mint);
  assert.ok(hasPhoto(g, "fandom"));
  assert.equal(R.nameFandom(g, "Outro", "rose"), g);
});

/* ------------------------------------------------------------------ the song */

test("the demos are three different seeds, the same ones every time", () => {
  const g = days(agency(), 1);
  for (const genre of ["ballad", "dance", "hiphop"]) for (const theme of ["night", "home", "dare", "us"]) {
    const seeds = R.demoSeeds(g, genre, theme);
    assert.equal(new Set(seeds).size, R.DEMOS);
    assert.deepEqual(seeds, R.demoSeeds(days(g, 3), genre, theme), "the seed of the game moves every day, the demos do not");
  }
});

test("a song is charged when the recording starts and needs three different people", () => {
  const g = agency();
  assert.equal(R.songStep(agency(7, { studio: false })), "studio");
  assert.equal(R.startSong(g, plan(g, { voices: [id(g, 0), id(g, 0), id(g, 1)] })), g);
  assert.equal(R.startSong(g, plan(g, { voices: [id(g, 0), id(g, 1), "gone"] })), g);
  const poor = { ...g, money: R.songCost(g, "gala") - 1 };
  assert.equal(R.startSong(poor, plan(poor, { budget: "gala" })), poor);
  const s = R.startSong(g, plan(g));
  assert.equal(s.money, g.money - R.songCost(g, "quick"));
  assert.equal(R.songStep(s), "recording");
  assert.equal(s.road.song.cast.length, 7);
  assert.ok(hasPhoto(s, "recording"));
  assert.equal(R.startSong(s, plan(s)), s, "one song");
});

test("the cover takes the seven who will debut before the reserves", () => {
  const g = agency(10), out = E.reserveIds(g), inside = g.trainees.filter((t) => !out.includes(t.id)).map((t) => t.id);
  const s = R.startSong(g, plan(g, { voices: inside.slice(0, 3) }));
  assert.deepEqual(s.road.song.cast.map((p) => p.id).sort(), [...inside].sort());
});

test("the song is ready on its day, says so first, and waits for as long as it takes", () => {
  let g = agency();
  g = days(R.startSong(g, plan(g)), R.SONG.quick.days - 1);
  assert.equal(R.songStep(g), "recording");
  g.trainees[5].activity = { kind: "job", jobId: "x", daysLeft: 1 };
  g.activeJobs = [{ id: "x", kind: "model", client: 1, needs: {}, pay: 1, fans: 0, fame: 0, days: 1, expiresDay: 999 }];
  const day = next(g);
  assert.equal(day.events[0].key, "eventSongReady");
  assert.equal(R.songStep(day.state), "ready");
  assert.equal(R.releaseSong(day.state), day.state, "not without a name");
  assert.equal(R.songStep(days(day.state, 40)), "ready");
});

test("the release pays fans, fame, hype and a royalty on every 1st", () => {
  const g = ready(), before = structuredClone(g), out = R.releaseSong(g, play(1)), auto = R.releaseSong(g), { song } = out.road;
  assert.deepEqual(g, before, "the state is not changed in place");
  assert.equal(out.step, "song-result");
  assert.ok(song.out.score >= auto.road.song.out.score && song.out.training <= song.out.score);
  const [top, bottom] = R.SONG_PRIZE[song.out.grade].chart;
  assert.ok(song.out.chart >= top && song.out.chart <= bottom);
  assert.equal(out.road.hype, song.out.hype);
  assert.equal(out.seed, g.seed, "the seed of the game does not move");
  assert.ok(hasPhoto(out, "songOut"));
  assert.equal(R.releaseSong(out), out, "only once");
  let s = { ...out, step: "hub" }, paid = 0;
  for (let i = 0; i < 62; i += 1) { const d = next(s); s = d.state; paid += d.events.filter((e) => e.key === "eventRoyalty").length; }
  assert.equal(paid, 2);
  assert.deepEqual(R.ownSong(s), { style: "dance", seed: song.seed, theme: "dare", killing: "move" });
  assert.equal(R.seedFor(s, true), song.seed);
});

test("the part of whoever left goes to the strongest of the others, in the same place", () => {
  let g = ready();
  const [verse, chorus, killing] = g.road.song.voices;
  assert.deepEqual(R.songMembers(g).map((t) => t.id), [verse, chorus, killing]);
  g = releaseTrainee(g, killing);
  const others = g.trainees.filter((t) => ![verse, chorus].includes(t.id)).sort((a, b) => stageScore(b, "dance") - stageScore(a, "dance"));
  assert.deepEqual(R.songMembers(g).map((t) => t.id), [verse, chorus, others[0].id]);
  const gone = releaseTrainee(g, verse);
  assert.equal(new Set(R.songMembers(gone).map((t) => t.id)).size, 3);
  assert.equal(R.releaseSong(g).road.song.cast[2].id, killing, "she stays on the cover");
});

test("a group of three or fewer still has its stage, an empty one waits", () => {
  let g = ready(agency(3));
  assert.equal(R.songMembers(g).length, 3);
  g = releaseTrainee(g, g.road.song.voices[2]);
  assert.equal(R.songMembers(g).length, 2);
  g = releaseTrainee(g, g.road.song.voices[0]);
  assert.equal(R.releaseSong(g).step, "song-result");
  g = releaseTrainee(g, g.road.song.voices[1]);
  assert.equal(R.releaseSong(g), g);
});

test("the stage waits for a singer who is out on a job", () => {
  const g = ready();
  g.trainees.find((t) => t.id === g.road.song.voices[0]).activity = { kind: "job", jobId: "x", daysLeft: 2 };
  assert.equal(R.songAway(g).length, 1);
  assert.equal(R.releaseSong(g), g);
});

test("money, producer and budget: more care, more points, more days", () => {
  const g = agency(), score = (budget) => { const s = ready(agency(), { budget }); for (const t of s.trainees) Object.assign(t, { energy: 90, mood: 70 }); return R.releaseSong(s).road.song.out.score; };
  assert.ok(score("quick") < score("gala"));
  const producer = { ...g, staff: [{ id: "x", role: "producer", level: "SS", salary: 1, hiredDay: 0 }] };
  assert.equal(R.songCost(producer, "gala"), Math.round(R.SONG.gala.cost * (1 - R.PRODUCER_DISCOUNT)));
  assert.equal(R.songCost(producer, "quick") % (M / 10), 0);
});

/* ------------------------------------------------------------------ the bank, the videos and the song on one day */

test("a video, the song, the royalty and the bills fit in the same day", () => {
  let g = ready(agency(7, { day: 118 }), {});
  g = { ...R.releaseSong(g), step: "hub" };
  while (E.dateOf(g.day + 1 + R.VIDEO.days).getUTCDate() !== 1) g = calm(next(g).state);
  for (const t of g.trainees) t.energy = 90;
  g = days(R.finishVideo(g, id(g, 3), "vocal", takes("good"), 0), R.VIDEO.days);
  const d = next({ ...g, road: { ...g.road, videos: [{ ...g.road.videos[0], out: undefined, outDay: g.day + 1 }] } });
  const keys = d.events.map((e) => e.key);
  for (const k of ["eventVideoOut", "eventRoyalty", "eventBills"]) assert.ok(keys.includes(k), k);
});

/* ------------------------------------------------------------------ our song on the street */

test("the street remembers that it was our song", () => {
  const g = { ...R.releaseSong(ready()), step: "hub" };
  for (const t of g.trainees) t.energy = 90;
  const own = R.ownSong(g), s = runStreetStage(g, [id(g, 0)], own.style, play(0.7), own.seed);
  assert.equal(s.street.own, own.seed);
  assert.equal(runStreetStage(g, [id(g, 0)], "ballad", play(0.7)).street.own, undefined);
});

/* ------------------------------------------------------------------ the song before the judges */

const judged = (g = agency()) => ({ ...g, day: 122, step: "eval-setup" });
const types = (g) => Object.fromEntries(g.trainees.map((t) => [t.id, P1.bestType(t)]));
const trioOf = (g) => g.trainees.slice(0, 3).map((t) => t.id);
const stage = (g, accuracy, more = {}) => ({ trio: trioOf(g), song: "dance", performance: play(accuracy), ...more });

test("without a song the evaluation is the one of before", () => {
  const g = judged();
  assert.deepEqual(P1.runEvaluation(g, types(g), 5), P1.runEvaluation(g, { types: types(g) }, 5));
  assert.equal(P1.runEvaluation(g, types(g), 5).evals[0].stage, undefined);
});

test("with a song only the luck of the three changes, and the dice of the game do not", () => {
  const g = judged(), plain = P1.runEvaluation(g, types(g), 5), sung = P1.runEvaluation(g, { types: types(g), stage: stage(g, 0.5) }, 5);
  assert.equal(sung.seed, plain.seed);
  for (const e of sung.evals[0].entries) {
    const t = g.trainees.find((x) => x.id === e.traineeId);
    if (trioOf(g).includes(t.id)) assert.equal(e.score, Math.round(P1.forecastScore(g, t, e.type)), "automatic mode is the average luck");
    else assert.equal(e.score, plain.evals[0].entries.find((x) => x.traineeId === t.id).score);
  }
});

test("the best and the worst song stay inside the old luck", () => {
  assert.equal(P1.evalStageFactor(0), P1.EVAL_LUCK[0]);
  assert.equal(P1.evalStageFactor(1), P1.EVAL_LUCK[1]);
  assert.ok(Math.abs(P1.evalStageFactor(0.5) - 1) < 1e-9);
  assert.equal(P1.evalStageFactor(7), P1.EVAL_LUCK[1]);
});

test("the record keeps the song, and a good one leaks", () => {
  const g = judged();
  for (const t of g.trainees) for (const a of ATTRS) t.attrs[a] = 80;
  const s = P1.runEvaluation(g, { types: types(g), stage: stage(g, 1, { killing: id(g, 0) }) }, 5), record = s.evals[0].stage;
  assert.ok(RANKS.indexOf(record.grade) >= RANKS.indexOf("A"));
  assert.equal(record.hype, R.HYPE.evaluation[record.grade]);
  assert.equal(R.hypeOf(s), record.hype);
  assert.equal(record.killing, id(g, 0));
  assert.equal(record.score, stageResult(g.trainees.slice(0, 3), "dance", 1, { factor: 1, points: 2 }).score);
});

test("a song that cannot be is ignored: too few, strangers, too early, ours without a release", () => {
  const g = judged(), sung = (state, st) => P1.runEvaluation(state, { types: types(state), stage: st }, 5).evals[0].stage;
  assert.equal(sung(g, stage(g, 1, { trio: trioOf(g).slice(1) })), undefined);
  assert.equal(sung(g, stage(g, 1, { trio: ["a", "b", "c"] })), undefined);
  assert.equal(sung({ ...g, day: 91, phase: 0 }, stage(g, 1)), undefined);
  assert.equal(P1.evalStageOpen(judged(agency(2))), false);
  assert.equal(sung(g, stage(g, 1, { own: true })).own, undefined);
  const out = judged({ ...R.releaseSong(ready(agency(), { genre: "hiphop" })) });
  assert.deepEqual([sung(out, stage(out, 1, { own: true })).own, sung(out, stage(out, 1, { own: true })).song], [true, "hiphop"]);
});

/* ------------------------------------------------------------------ save */

const load = (g) => loadGame(JSON.stringify(g));
/** A save with everything of the package in it. */
function full() {
  let g = R.releaseSong(ready(), play(0.8));
  for (const t of g.trainees) t.energy = 90;
  g = days(R.finishVideo({ ...g, step: "hub" }, id(g, 3), "vocal", takes("perfect"), 1), R.VIDEO.days);
  for (const t of g.trainees) t.energy = 90;
  g = R.finishVideo(g, id(g, 4), "rap", takes("good"), 1);
  R.addHype(g, 60);
  g = R.nameFandom(g, "Farol", "sky");
  g = P1.runEvaluation(judged(g), { types: types(g), stage: stage(g, 0.7, { own: true }) }, 5);
  return JSON.parse(JSON.stringify({ ...g, step: "hub" }));
}

test("a good save comes back exactly the same, by load and by code", async () => {
  const g = full();
  assert.deepEqual(load(g).road, g.road);
  assert.deepEqual(load(g).evals, g.evals);
  const back = await importSave(await exportCode(g));
  assert.deepEqual(back.game.road, g.road);
  assert.deepEqual(next(back.game).state, next(g).state);
});

test("an old save works and gains nothing", () => {
  const g = agency();
  assert.equal("road" in load(g), false);
  assert.equal("evals" in load(g), false);
});

test("broken pieces are dropped alone", () => {
  const g = full(), broken = (change) => { const s = structuredClone(g); change(s.road, s); return load(s); };
  assert.equal("road" in broken((_, s) => { s.road = "x"; }), false);
  assert.equal(broken((r) => { r.hype = 900; r.peak = -4; }).road.peak, 100);
  assert.equal(broken((r) => { r.hype = "a"; }).road.hype, 0);
  assert.equal(broken((r) => { r.song.genre = "polka"; }).road.song, undefined);
  assert.equal(broken((r) => { r.song.voices = ["a", "a", "b"]; }).road.song, undefined);
  assert.equal(broken((r) => { r.song.cast = [{ id: "a" }, null, r.song.cast[0]]; }).road.song.cast.length, 1);
  assert.ok(broken((r) => { r.song.out = { grade: 3 }; }).road.song.out.chart === 100, "released stays released");
  assert.equal(broken((r) => { r.song.out.royalty = 1e12; }).road.song.out.royalty, R.SONG_PRIZE.SS.royalty * M);
  assert.equal(broken((r) => { r.videos[0].format = "juggling"; }).road.videos.length, 1);
  assert.equal(broken((r) => { r.videos[0].takes = [{ mark: "constructor", expression: "happy" }, ...r.videos[0].takes]; }).road.videos[0].takes.length, F.TAKES);
  assert.equal(broken((r) => { r.videos.push(structuredClone(r.videos[0])); }).road.videos.length, 2, "one each");
  assert.deepEqual(broken((r) => { r.premieres = ["ghost", r.videos[0].who.id, r.videos[0].who.id, 4]; }).road.premieres, [g.road.videos[0].who.id]);
  assert.equal(broken((r) => { r.fandom.color = "beige"; }).road.fandom, undefined);
  assert.equal(broken((r) => { r.groupName = "  "; }).road.groupName, undefined);
  assert.equal(broken((_, s) => { s.evals[0].stage.trio = ["a"]; }).evals[0].stage, undefined);
  assert.equal(broken((_, s) => { s.evals[0].stage.performance = null; }).evals[0].entries.length, 7);
  assert.equal(broken((_, s) => { s.evals = [null, 3, ...s.evals]; }).evals.length, 1);
  for (const junk of [null, 0, "", [], {}, [[]], { videos: 3, song: [], premieres: {} }, { videos: [null, {}, { who: {} }], song: { out: 1 } }]) {
    const s = load({ ...g, road: junk, evals: junk });
    assert.ok(s && next(s).state && P1.runEvaluation(judged(s), {}, 5));
  }
});

test("a screen that lost its song goes back to the agency", () => {
  const g = ready();
  assert.equal(load({ ...g, step: "song-stage" }).step, "song-stage");
  assert.equal(load({ ...g, step: "song-stage", road: { ...g.road, groupName: undefined } }).step, "hub");
  assert.equal(load({ ...g, step: "song-result" }).step, "hub");
  assert.equal(load({ ...g, step: "eval-result", evals: "x" }).step, "hub");
  assert.equal(migrateGame({ ...R.releaseSong(g) }).game.step, "song-result");
});

test("the chart is tougher than the street: the same trio gets a lower grade, and more money in the studio helps", () => {
  const g = ready(), score = (budget) => R.releaseSong({ ...g, road: { ...g.road, song: { ...g.road.song, budget } } }, play(0.8)).road.song.out.score;
  assert.ok(R.SONG_BAR > R.SONG.gala.points);
  assert.ok(score("quick") < score("full") && score("full") < score("gala"));
});
