/** Package P6: Han Seol's guide, the opinion card of the testers and the rules that changed with the balance. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

const at = (f) => import(`../src/app/games/monster-stage/${f}.ts`);
const E = await at("engine");
const R = await at("road");
const G = await at("guide");
const F = await at("feedback");
const { getGuideCopy } = await at("content/guide-copy");
const { getFeedbackCopy } = await at("content/feedback-copy");
const { runStreetStage } = await at("phase0");
const { exportCode, importSave } = await at("save");

const LOCALES = ["pt-BR", "en"], PHASE2_PAGES = ["debutRoom", "parts", "rehearsal", "mv", "countdown", "debutNight", "fans", "solo", "momentum", "promo", "shows", "finalPose", "signing", "rivals", "meeting", "story2"];
/** A quiet agency with `n` people. */
function agency(n = 7, more = {}) {
  let g = { ...E.newGame(), seed: 5, step: "hub", agencyName: "Zafira", managerName: "Kel", popups: false, tutorial: "done" };
  while (g.trainees.length < n) {
    g = E.rollFirstAudition(g);
    g = E.hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  for (const t of g.trainees) Object.assign(t, { potential: 100, traits: ["cheerful"], mood: 70, energy: 90, activity: { kind: "rest" }, attrs: Object.fromEntries(E.ATTRS.map((a) => [a, 45])) });
  return { ...g, day: R.ROAD_DAY, phase: 1, phaseDone: true, seen: ["showcase"], money: 1000 * E.M, jobs: [], log: [], ...more };
}

/* ------------------------------------------------------------------- guide */

test("every topic has its page in both languages, with its numbers filled in and a picture that exists", () => {
  assert.equal(new Set(G.GUIDE.map((t) => t.id)).size, G.GUIDE.length);
  for (const locale of LOCALES) {
    const c = getGuideCopy(locale), vars = G.guideVars(locale), used = new Set();
    assert.deepEqual(Object.keys(c.topicsText).sort(), G.GUIDE.map((t) => t.id).sort());
    for (const topic of G.GUIDE) {
      const text = c.topicsText[topic.id];
      assert.equal(text.points.length, 3);
      for (const line of [text.title, text.says, ...text.points, ...(text.when ? [text.when] : [])]) {
        for (const [, key] of line.matchAll(/\{(\w+)\}/g)) { assert.ok(vars[key], `${locale} ${topic.id}: ${key}`); used.add(key); }
        assert.ok(line.length <= 170 && !/[—–]/.test(line), `${locale} ${topic.id}: ${line}`);
      }
    }
    assert.deepEqual(Object.keys(vars).filter((k) => !used.has(k)), [], "a number nobody reads");
    assert.ok(Object.values(vars).every((v) => v && !/NaN|undefined/.test(v)));
  }
  for (const t of G.GUIDE) assert.ok(existsSync(`public/games/monster-stage/${t.picture}.webp`), t.picture);
  assert.deepEqual([...new Set(G.GUIDE.map((t) => t.chapter))], [...G.GUIDE_CHAPTERS]);
});

test("a topic that starts closed says when it opens, and everything is open once the road is", () => {
  const first = agency(3, { day: 0, phase: undefined, phaseDone: false, objectives: { teacher: false, week: false, job: false } });
  for (const t of G.GUIDE) for (const locale of LOCALES) assert.equal(Boolean(getGuideCopy(locale).topicsText[t.id].when), !t.open(first), t.id);
  // Fase 2 opens six more with the seven (monster-stage-debut.test.mjs), three after the debut (monster-stage-noite.test.mjs), five in the promotion weeks (monster-stage-promo.test.mjs) and two with the fan club (monster-stage-meeting.test.mjs).
  assert.deepEqual(G.GUIDE.filter((t) => !t.open(agency())).map((t) => t.id), PHASE2_PAGES);
});

test("reading a page takes its mark away, and the save keeps it", async () => {
  const g = agency(), n = G.guideNew(g).length, read = G.readGuide(g, "hype");
  assert.equal(n, G.GUIDE.length - PHASE2_PAGES.length);
  assert.equal(G.guideNew(read).length, n - 1);
  assert.equal(G.readGuide(read, "hype"), read);
  const back = await importSave(await exportCode(read));
  assert.ok(back.ok && G.guideRead(back.game, "hype"));
});

/* ----------------------------------------------------------------- opinion */

test("the opinion card has the answers and the day of the game, and no name at all", () => {
  const g = agency(4), o = { fun: 4, level: "right", trouble: "odd", loved: ["stage", "girls"], text: "  Gostei do Palco  " };
  for (const locale of LOCALES) {
    const c = getFeedbackCopy(locale), text = F.opinionText(o, g, "390×844", locale);
    for (const part of ["4/5", c.fun.options[3], c.level.options.right, c.trouble.options.odd, c.loved.options.girls, "Gostei do Palco", "390×844", "2023"]) assert.ok(text.includes(part), part);
    for (const name of [g.agencyName, g.managerName, ...g.trainees.map((t) => t.name)]) assert.ok(!text.includes(name), name);
    assert.ok(!/undefined|NaN|@/.test(text));
  }
  assert.ok(!F.opinionReady({ loved: [], text: "  " }) && F.opinionReady({ loved: ["look"], text: "" }));
  assert.equal(F.opinionText({ loved: [], text: "x" }, g, "s", "en").split("\n").length, 4);
});

/* ----------------------------------------------------------------- balance */

test("a big job raises the hype but is not news of the group; a street stage is", () => {
  const g = { ...agency(), road: { ...R.NO_ROAD, hype: 30, peak: 30, newsDay: 50 } };
  const job = structuredClone(g);
  assert.equal(R.jobHype(job, "SS"), R.HYPE.job.SS);
  assert.equal(job.road.newsDay, 50);
  const sung = runStreetStage(g, g.trainees.slice(0, 3).map((t) => t.id), "dance");
  assert.equal(sung.road.newsDay, g.day);
  assert.equal(sung.street.hype, R.HYPE.street[sung.street.grade]);
  assert.equal(sung.road.hype, 30 + sung.street.hype);
  assert.equal(runStreetStage({ ...agency(3), phase: undefined, day: 20 }, [g.trainees[0].id], "dance").street?.hype, undefined);
});

test("the fan club's shop pays on the 1st, by the number of fans, and only when there is a fan club", () => {
  const day = E.dayOf("2023-03-31"), g = { ...agency(7, { day, fans: 5000 }), road: { ...R.NO_ROAD, hype: 45, peak: 45, newsDay: day } };
  const club = { ...g, road: { ...g.road, fandom: { name: "Lumi", color: "rose", day: day - 5 } } };
  const without = E.advanceDay(g), withClub = E.advanceDay(club);
  assert.ok(!without.events.some((e) => e.key === "eventFanShop"));
  const pay = withClub.events.find((e) => e.key === "eventFanShop").vars.pay;
  assert.equal(pay, 3 * E.M);
  assert.equal(withClub.state.money - without.state.money, pay);
  assert.ok(!E.advanceDay(withClub.state).events.some((e) => e.key === "eventFanShop"));
});
