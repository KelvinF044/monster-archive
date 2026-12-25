/** Fase 2, package 5: the dated scenes, what their choices do, the everyday events of the seven, the end of the Fase, the advance, and the save. The meeting has its own file. */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency, liveDays, liveStory, meetingAgency, promoAgency, settle } from "../scripts/monster-stage-story-save.mjs";
import { debutText } from "../src/app/games/monster-stage/content/debut-news.ts";
import { PHASE2_EVENTS, PHASE2_EVENT_LIST, isPhase2Event } from "../src/app/games/monster-stage/content/phase2-events.ts";
import { PHASE2_SCENES, PHASE2_SCENE_IDS } from "../src/app/games/monster-stage/content/phase2-scenes.ts";
import { theSeven } from "../src/app/games/monster-stage/debut.ts";
import { ATTRS, M, advanceDay, clone, dateOf, dayOf, reserveIds } from "../src/app/games/monster-stage/engine.ts";
import * as L from "../src/app/games/monster-stage/launch.ts";
import { SNOW_POINTS, mvOf } from "../src/app/games/monster-stage/mv.ts";
import { PHASE1_EVENT_GAP, resolveEvent } from "../src/app/games/monster-stage/phase0.ts";
import { phase1Tick } from "../src/app/games/monster-stage/phase1.ts";
import * as Z from "../src/app/games/monster-stage/phase2.ts";
import { finishScene, openScene } from "../src/app/games/monster-stage/plot.ts";
import { migrateGame } from "../src/app/games/monster-stage/save.ts";

const edit = (s, fn) => { const next = clone(s); fn(next); return next; };
const load = (s) => { const back = migrateGame(JSON.parse(JSON.stringify(s))); assert.ok(back.ok); return back.game; };
const written = (s) => { const x = JSON.parse(JSON.stringify(s)); if (x.plot.now === null) delete x.plot.now; return x; };
const tomorrow = (s) => L.endOfDay(advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state);
/** The morning after the seven were chosen, with everyday life going on. */
const start = (more = {}) => ({ ...debutAgency({ at: "chosen", team: 9, ...more }), fans: 20_000, nextEventDay: 0 });
const on = (s, id) => { const next = clone(s); openScene(next, id); return next; };
const seven = (s) => theSeven(s), reserves = (s) => s.trainees.filter((t) => !s.lineup.includes(t.id));
const chosen = start(), monday = promoAgency({ team: 9 }), final = meetingAgency({ at: "final", team: 9 }), done = meetingAgency({ at: "done", team: 9 });

/* ------------------------------------------------------------------ when each one plays */

test("the whole Fase, day by day: every scene on its date, one screen at a time, and nothing gets stuck", () => {
  for (const [team, seed, choice] of [[9, 77, 0], [9, 5, 1], [7, 3, 0]]) {
    // Each screen survives a reload before it is answered.
    const { s, seen } = liveStory(start({ team, seed }), 548, { pick: () => choice, choice, onStep: (x) => { if (x.step === "hub") return x; const back = load(x); assert.deepEqual(written(back), written(x), `${x.step} on day ${x.day}`); return back; } });
    const day = Object.fromEntries(seen.scenes.map(([d, id]) => [id, d]));
    assert.equal(seen.scenes.length, new Set(seen.scenes.map(([, id]) => id)).size, "once each");
    assert.deepEqual(
      ["morningAfter", "contract", "secretFriend", team > 7 ? "firstSun" : "firstSunSeven", "snowShoot", "lateCostume", "halfHour", "seollal", "corridor"].map((id) => day[id]),
      ["2023-11-27", "2023-12-09", "2023-12-24", "2024-01-01", "2024-01-10", "2024-01-20", "2024-01-26", "2024-02-10", "2024-02-24"].map(dayOf),
    );
    assert.ok(!("morningAfterLate" in day) && ("firstWin" in day) !== ("firstFan" in day));
    assert.deepEqual([L.launchOf(s).day, Z.phase2Over(s), day.yearHalf], [dayOf("2024-01-27"), Z.LAST_DAY, Z.LAST_DAY]);
    assert.deepEqual(seen.steps.filter(([, id]) => id === "phase2-done").length, 1);
    // Events never on a day with another screen of the story or of the group, and not close to each other.
    const busy = new Set([...seen.scenes, ...seen.steps].map(([d]) => d)), life = seen.events.filter(([, id]) => isPhase2Event(id));
    assert.deepEqual(seen.events.filter(([d]) => busy.has(d)), []);
    assert.ok(seen.events.every(([d, id]) => isPhase2Event(id) === (d > dayOf("2024-01-27"))), "the ones of the seven, only after the debut");
    assert.ok(life.length >= 4 && life.every(([d], i) => !i || (d - life[i - 1][0] >= PHASE1_EVENT_GAP && d - life[i - 1][0] <= PHASE1_EVENT_GAP + 8)), life.join(" "));
  }
});

test("Secret Santa plays on the 24th, even when another scene could wait for it", () => {
  const { seen } = liveStory(chosen, dayOf("2023-12-27"));
  assert.ok(seen.scenes.some(([d, id]) => id === "secretFriend" && d === dayOf("2023-12-24")), seen.scenes.join(" "));
});

test("a later debut: the scenes follow the date, the ones of the calendar that are gone don't come, and the Fase ends in a later month", () => {
  const { s, seen } = liveStory(start({ team: 8 }), 640, { prepareFrom: 500 }), day = Object.fromEntries(seen.scenes.map(([d, id]) => [id, d])), debut = L.launchOf(s).day;
  assert.ok(debut > 500);
  assert.deepEqual([day.halfHour, day.corridor], [debut - 1, debut + 28]);
  assert.ok(!("seollal" in day) && !("yearHalf" in day) && day.yearHalfLate >= debut + Z.PHASE2_DAYS);
  assert.equal(dateOf(day.yearHalfLate + 1).getUTCDate(), 1);
  assert.equal(Z.phase2Over(s), day.yearHalfLate);
});

test("chosen in a later month: the morning after is the one without the news, and only one of the two plays", () => {
  const late = edit(chosen, (g) => { const move = dayOf("2023-12-31") - g.day; g.day += move; g.plot.debut.day += move; g.plot.debut.date += move; g.evals = [{ ...g.evals[0], month: "2023-12", day: g.day }, ...g.evals]; });
  // On New Year's Day the first sunrise comes before it, and both are of the same day.
  const sun = finishScene(on({ ...late, day: late.day + 1 }, Z.duePhase2Scene({ ...late, day: late.day + 1 })), 0);
  assert.deepEqual([sun.plot.done[0].id, sun.step, sun.plot.now.id], ["firstSun", "scene", "morningAfterLate"]);
  const { seen } = liveStory(chosen, chosen.day + 12);
  assert.deepEqual(seen.scenes.map(([, id]) => id).filter((id) => id.startsWith("morning")), ["morningAfter"]);
});

test("an old save opens in the middle of the Fase without the scenes that are gone, and still reaches the end", () => {
  const old = edit(monday, (g) => { g.plot.done = g.plot.done.filter((d) => !PHASE2_SCENE_IDS.includes(d.id)); g.fans = 60_000; g.nextEventDay = 0; delete g.debutRoom.meeting; delete g.debutRoom.popularity; });
  const { s, seen } = liveStory(load(old), 548), ids = seen.scenes.map(([, id]) => id);
  assert.ok(!ids.some((id) => ["morningAfter", "contract", "firstSun", "snowShoot", "lateCostume", "halfHour"].includes(id)), ids.join());
  assert.equal(Z.phase2Over(s), Z.LAST_DAY);
  assert.ok(!s.plot.deal);
});

test("the scenes of Fase 2 are always about two of the seven", () => {
  for (const id of PHASE2_SCENE_IDS) for (const s of [chosen, monday]) {
    const { t, o } = on(s, id).plot.now;
    assert.ok(t && o && t.id !== o.id && s.lineup.includes(t.id) && s.lineup.includes(o.id), id);
  }
  const eve = on(monday, "halfHour").plot.now;
  assert.equal(eve.t.id, monday.plot.debut.cast.find((p) => p.position === "leader").id);
});

/* ------------------------------------------------------------------ what a choice does */

test("a choice does what its button says: money, numbers of the group and of the two people", () => {
  for (const id of PHASE2_SCENE_IDS) {
    const { effects } = PHASE2_SCENES[id];
    if (!effects) { assert.ok(id.startsWith("yearHalf")); continue; }
    for (const choice of [0, 1]) {
      const base = edit(monday, (g) => { for (const t of g.trainees) { t.energy = 50; t.mood = 50; } g.harmony = 50; g.road.hype = 50; }), now = on(base, id), s = finishScene(now, choice), e = effects[choice], her = (g) => g.trainees.find((t) => t.id === now.plot.now.t.id);
      assert.equal(s.money - base.money, (e.money ?? 0) * M, `${id} ${choice} money`);
      assert.equal(s.fans - base.fans, e.fans ?? 0, `${id} ${choice} fans`);
      if (!e.rule) assert.equal(her(s).mood - 50, (e.all?.mood ?? 0) + (e.t?.mood ?? 0), `${id} ${choice} mood`);
      if (!e.all?.skipDay && !e.skipDay) assert.equal(her(s).energy - 50, (e.all?.energy ?? 0) + (e.t?.energy ?? 0), `${id} ${choice} energy`);
      assert.equal(s.seed, base.seed, "the dice of the save stay where they were");
      assert.equal(finishScene(s, choice), s, "and only once");
    }
  }
});

test("the advance: money now, half of six sales later, counted from the release; without it nothing is shared", () => {
  const yes = finishScene(on(chosen, "contract"), 0), no = finishScene(on(chosen, "contract"), 1), date = chosen.plot.debut.date;
  assert.equal(yes.money - chosen.money, PHASE2_SCENES.contract.effects[0].money * M);
  assert.deepEqual([yes.plot.deal, no.plot.deal], [{ share: Z.DEAL.share, until: Z.dealEnd(date) }, undefined]);
  const life = (s) => { const pay = { sales: 0, cut: 0, days: [] }; let now = { ...s, plot: { ...s.plot, deal: s.plot.deal } }; for (let i = 0; i < 240; i += 1) { const day = advanceDay({ ...now, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null }); for (const e of day.events) { if (e.key === "eventSingleSales") pay.sales += e.vars.pay; if (e.key === "eventDealCut") { pay.cut += e.vars.pay; pay.days.push(day.state.day); } } now = { ...day.state, step: "hub" }; } return pay; };
  const home = debutAgency({ at: "debuted" }), signed = edit(home, (g) => { g.plot.deal = { share: Z.DEAL.share, until: Z.dealEnd(g.day) }; }), a = life(signed), b = life(home);
  assert.equal(a.days.length, Z.DEAL.months);
  assert.ok(a.days.every((d) => dateOf(d).getUTCDate() === 1) && b.cut === 0);
  assert.ok(Math.abs(a.sales + a.cut - b.sales) <= Z.DEAL.months, "what the agency gets and what the distributor keeps are the whole sale");
  // The date moves, and the six sales move with it: written again on the night.
  const night = edit(debutAgency({ at: "eve" }), (g) => { g.plot.deal = { share: Z.DEAL.share, until: g.day }; }), out = L.releaseSingle(tomorrow(night));
  assert.equal(out.plot.deal.until, Z.dealEnd(out.day));
  assert.deepEqual(load(yes).plot.deal, yes.plot.deal);
});

test("the promise to the reserves and the scene in the snow", () => {
  const base = edit(chosen, (g) => { for (const t of g.trainees) t.mood = 50; }), s = finishScene(on(base, "firstSun"), 1);
  for (const t of reserves(s)) { const was = base.trainees.find((x) => x.id === t.id); assert.equal(t.mood, 60); assert.ok(ATTRS.filter((a) => t.attrs[a] !== was.attrs[a]).length <= 1 && ATTRS.reduce((n, a) => n + t.attrs[a] - was.attrs[a], 0) <= 2.001); }
  for (const t of seven(s)) assert.equal(t.mood, 47);
  assert.ok(s.phone.queue.some((q) => q.trigger === "reservePromise" && reserveIds(s).includes(q.from)));
  const filmed = debutAgency({ at: "filmed", team: 9 }), snow = finishScene(on(filmed, "snowShoot"), 0), dry = finishScene(on(filmed, "snowShoot"), 1);
  assert.equal(mvOf(snow).score - mvOf(filmed).score, Math.min(SNOW_POINTS, 100 - mvOf(filmed).score));
  assert.equal(mvOf(dry).score, mvOf(filmed).score);
  assert.deepEqual(load(snow).debutRoom.video, JSON.parse(JSON.stringify(snow.debutRoom.video)));
  assert.ok(reserves(snow).every((t) => t.energy === filmed.trainees.find((x) => x.id === t.id).energy), "only the seven are in the snow");
  const room = edit(filmed, (g) => { delete g.debutRoom.video; g.day = dayOf("2024-01-10"); });
  assert.notEqual(Z.duePhase2Scene(room), "snowShoot", "no video, no snow");
});

test("the photos of the scenes, and nobody is told the same Christmas twice", () => {
  for (const [id, choice, photo] of [["secretFriend", 0, "secretFriend"], ["firstSun", 1, "firstSun"], ["lateCostume", 0, "sewingNight"], ["seollal", 0, "seollal"], ["corridor", 0, "corridor"]]) {
    const has = (s) => (s.memories ?? []).some((m) => m.id === photo), base = edit(monday, (g) => { g.memories = []; });
    assert.ok(has(finishScene(on(base, id), choice)), photo);
    if (id !== "firstSun") assert.ok(!has(finishScene(on(base, id), 1)), `${photo} only with the first button`);
  }
  const { s } = liveStory(chosen, dayOf("2023-12-28")), told = [...(s.phone.queue ?? []).map((q) => q.trigger), ...Object.values(s.phone.chats).flatMap((c) => c.entries).map((e) => e.trigger ?? e.id)];
  assert.ok(told.filter((x) => x === "christmas").length === 0 || !told.includes("christmasGroup"), told.join(" "));
});

/* ------------------------------------------------------------------ everyday life after the debut */

test("the ten events: only about the seven, with a different one each time, and both answers do what they say", () => {
  const met = [], roll = (s, n) => { for (let i = 0; i < n; i += 1) { s = phase1Tick({ ...advanceDay({ ...s, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null }).state, step: "hub" }); if (s.event) { met.push(clone(s)); s = resolveEvent(s, met.length % 2); } s = { ...s, step: "hub" }; } return s; };
  const base = edit(promoAgency({ at: "hub", day: 520, team: 9 }), (g) => { g.nextEventDay = 0; }), end = roll(base, 200), ids = met.map((s) => s.event.id);
  assert.ok(met.length >= 12 && met.length <= 20, `${met.length} in 200 days`);
  assert.deepEqual([...new Set(ids)].sort(), [...PHASE2_EVENT_LIST].sort(), "all ten");
  ids.forEach((id, i) => assert.ok(!ids.slice(Math.max(0, i - 6), i).includes(id), id));
  assert.equal(end.phone === undefined, false);
  for (const s of met) {
    const { id, traineeId, otherId } = s.event, meta = PHASE2_EVENTS[id];
    assert.ok(s.lineup.includes(traineeId) && Boolean(meta.other) === Boolean(otherId) && (!otherId || (otherId !== traineeId && s.lineup.includes(otherId))), id);
    assert.deepEqual(load(s).event, s.event);
    for (const choice of [0, 1]) {
      const after = resolveEvent(s, choice), e = meta.effects[choice];
      assert.equal(after.event, null);
      assert.deepEqual([after.money - s.money, after.fans - s.fans, after.seed], [Math.round((e.money ?? 0) * M), e.fans ?? 0, s.seed], `${id} ${choice}`);
      for (const t of reserves(after)) assert.equal(t.mood, s.trainees.find((x) => x.id === t.id).mood, "the reserves aren't in it");
    }
  }
  // Whoever is out on a job isn't in the story of the day.
  const away = edit(base, (g) => { for (const id of g.lineup.slice(1)) g.trainees.find((t) => t.id === id).activity = { kind: "job", jobId: "x", daysLeft: 9 }; });
  for (let seed = 1; seed < 12; seed += 1) { const s = phase1Tick({ ...clone(away), seed, day: away.day + seed }); if (s.event) assert.ok(s.event.traineeId === away.lineup[0] && !s.event.otherId); }
});

test("a reserve is taught only when there is one", () => {
  const seen = (team) => { const out = new Set(); let s = edit(promoAgency({ at: "hub", day: 520, team }), (g) => { g.nextEventDay = 0; }); for (let i = 0; i < 160; i += 1) { s = phase1Tick({ ...advanceDay({ ...s, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null }).state, step: "hub" }); if (s.event) out.add(s.event.id); s = { ...s, event: null, step: "hub" }; } return out; };
  assert.ok(seen(9).has("teachReserve") && !seen(7).has("teachReserve"));
});

/* ------------------------------------------------------------------ the end */

test("the last scene waits for the four goals and for the last night of a month, eight weeks after the debut", () => {
  assert.deepEqual([final.step, final.plot.now.id, final.day], ["scene", "yearHalf", Z.LAST_DAY]);
  const ready = edit(final, (g) => { g.plot.now = undefined; g.step = "hub"; });
  assert.equal(Z.duePhase2Scene(ready), "yearHalf");
  for (const without of [(g) => { g.fans = 100; }, (g) => { delete g.debutRoom.meeting; }, (g) => { g.debutRoom.launch.day = g.day - Z.PHASE2_DAYS + 1; }]) assert.notEqual(Z.duePhase2Scene(edit(ready, without)), "yearHalf");
  assert.notEqual(Z.duePhase2Scene({ ...ready, day: ready.day - 1 }), "yearHalf");
  // A month too late is not too late.
  const later = liveDays(edit(ready, (g) => { g.fans = 30_000; }), 5), end = edit(later, (g) => { g.fans = 70_000; g.day = dayOf("2024-04-30"); });
  assert.equal(Z.duePhase2Scene(end), "yearHalfLate");
  assert.equal(Z.phase2EndDay(edit(end, (g) => { g.day -= 9; })), dayOf("2024-04-30"));
});

test("a trophy on the last evening: both scenes play, one after the other", () => {
  const both = edit(final, (g) => { g.plot.now = undefined; g.step = "hub"; g.plot.done = g.plot.done.filter((d) => d.id !== "firstWin"); const [last] = g.debutRoom.promo.shows; g.debutRoom.promo.shows = g.debutRoom.promo.shows.map((x) => ({ ...x, place: 2 })); g.debutRoom.promo.shows[0] = { ...last, day: g.day, place: 1 }; });
  const first = on(both, Z.duePhase2Scene(both)), second = finishScene(first, 0);
  assert.deepEqual([first.plot.now.id, second.step, second.plot.now.id].sort(), ["firstWin", "scene", "yearHalf"]);
  assert.equal(finishScene(second, 0).step, "phase2-done");
});

test("the end of the Fase, once: the screen, the photo of the seven, the diary; then the evaluation of the reserves, and life goes on", () => {
  assert.deepEqual([done.step, Z.phase2Over(done), done.log[0].key], ["phase2-done", done.day, "logPhase2Done"]);
  assert.deepEqual(done.memories.find((m) => m.id === "officialPhoto").cast.map((p) => p.id).sort(), [...done.lineup].sort());
  assert.ok(done.phone.queue.some((q) => q.trigger === "phase2Group") && done.phone.queue.some((q) => q.trigger === "phase2Done"));
  for (const locale of ["pt-BR", "en"]) assert.ok(debutText(locale, { key: "logPhase2Done", vars: {} }, String));
  assert.equal(load(done).step, "phase2-done");
  const home = Z.closePhase2(done);
  assert.equal(home.step, "eval-setup", "two reserves, and it is the last day of the month");
  assert.equal(Z.closePhase2(home), home);
  let s = settle(home);
  assert.equal(s.step, "hub");
  s = liveDays(s, 65);
  assert.deepEqual([Z.phase2Over(s), Z.duePhase2Scene(s), Z.phase2EndDay(s), s.memories.filter((m) => m.id === "officialPhoto").length], [done.day, null, null, 1]);
  assert.ok(!s.log.some((l) => l.key === "logPhase2Done" && l.day !== done.day));
});

/* ------------------------------------------------------------------ the save */

test("a damaged story is mended or left out: a scene without its people, an event about nobody, an end before the debut", () => {
  const scene = on(monday, "corridor"), lost = load(edit(scene, (g) => { delete g.plot.now.o; }));
  assert.ok(lost.step === "scene" && lost.plot.now.o && lost.plot.now.o.id !== lost.plot.now.t.id);
  assert.equal(finishScene(load(edit(scene, (g) => { g.plot.now.id = "nowhere"; })), 0).step, "hub");
  const event = (e) => load({ ...monday, event: e }).event;
  assert.equal(event({ id: "firstLetter", traineeId: "ghost", day: monday.day }), null);
  assert.equal(event({ id: "firstLetter", traineeId: reserveIds(monday)[0], day: monday.day }), null);
  assert.equal(event({ id: "vanWindow", traineeId: monday.lineup[0], day: monday.day }), null, "two people, and one is missing");
  assert.equal(event({ id: "constructor", traineeId: monday.lineup[0], day: monday.day }), null);
  assert.equal(Z.phase2Over(load(edit(chosen, (g) => { g.plot.phase2Over = 5; }))), null);
  const deal = (d) => load(edit(monday, (g) => { g.plot.deal = d; }));
  for (const d of [{ share: 9, until: 600 }, { share: "x" }, 4, null]) { const share = Z.saleShare(deal(d)); assert.ok(share >= 0 && share <= 1, JSON.stringify(d)); }
});
