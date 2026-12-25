/**
 * Saves for whoever tests a package of Fase 2, in the format the game imports. The numbers (fans, hype, harmony, money)
 * are the ones the balanced player of the simulator has on those days.
 *   --package 3: the day before the debut with everything ready, and a week after it, with a solo offer waiting and the
 *                wall full.
 *   --package 4 (without the option): the Sunday before the first week of promotion, and the day before a music show of the
 *                third week, a few points away from the first place, on the day NOCTYRA debuts (15/02/2024). Two reserves
 *                can dance behind them.
 *   --package 5: seven saves of the same agency along the story: the morning after the final evaluation (its scene is on the
 *                screen), 23/12/2023 (Secret Santa is tomorrow), 09/01/2024 with the video filmed (the snow is tomorrow, then
 *                the costume and the eve of the debut), 09/02/2024 (Seollal, then NOCTYRA and the corridor), the day the
 *                programme of the meeting opens, the day of the meeting, and 30/03/2024 with every goal done (the Fase ends
 *                tomorrow).
 *
 *   node scripts/monster-stage-debut-saves.mjs [--package 3|4|5] [--out <folder>]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { advanceDay, clone, refreshJobs } from "../src/app/games/monster-stage/engine.ts";
import { answerFans, closeDebut, debutTonight, endOfDay, firstStage, isDebuted, launchOf, phase2Goals, releaseSingle } from "../src/app/games/monster-stage/launch.ts";
import { fansOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import { nearPoints, promoOf, rivalsOf, setSlot, slotOf } from "../src/app/games/monster-stage/promo.ts";
import { importSave, toSaveFile } from "../src/app/games/monster-stage/save.ts";
import { MEETING, meetingOf } from "../src/app/games/monster-stage/meeting.ts";
import { LAST_DAY } from "../src/app/games/monster-stage/phase2.ts";
import { debutAgency, liveDays, liveStory } from "./monster-stage-story-save.mjs";

const at = process.argv.indexOf("--out"), OUT = at > 0 ? process.argv[at + 1] : "/tmp/monster-stage-saves";
/** What the game explains by itself the first time: the package's own hints are left for the tester to see. */
const PACKAGE = process.argv.includes("--package") ? process.argv[process.argv.indexOf("--package") + 1] : "4";
const NEW_HINTS = PACKAGE === "3" ? ["fans", "debutNight"] : PACKAGE === "5" ? ["meeting", "meetingPlan"] : ["promo", "show", "signing"];

/** Everybody rested, nothing old waiting on the phone or in the album, and the popups on (a solo offer comes to the player). */
const ready = (s) => {
  const g = clone(s);
  for (const chat of Object.values(g.phone?.chats ?? {})) chat.readTo = Math.max(chat.readTo, ...chat.entries.map((e) => e.n));
  return { ...g, agencyName: "Agência Teste", popups: true, tutorial: "done", nextEventDay: g.day + 9, helpSeen: g.helpSeen.filter((h) => !NEW_HINTS.includes(h)), memories: g.memories.map((m) => ({ ...m, seen: true })), trainees: g.trainees.map((t) => ({ ...t, energy: 85, mood: 75 })) };
};

function eveOf(seed, team = 8, level = 84) {
  const s = debutAgency({ at: "eve", team, level, budget: "full", mv: "full", seed });
  return ready(refreshJobs({ ...s, money: 160_000_000, fans: 21_800, fame: 60, harmony: 68, road: { ...s.road, hype: 74, peak: 80 } }));
}
/** The night of the debut in the automatic mode, and back at home. */
function nightOf(eve) {
  const s = releaseSingle(endOfDay(advanceDay(eve).state));
  return closeDebut(firstStage(answerFans(s, "group"), { mode: "auto", level: "easy", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 }));
}
/**
 * The night in the automatic mode, then a week: one of them already did a solo job, and an offer for another one arrives on
 * the seventh day (sooner than the rules would send it, so the tester has one on the table).
 */
function weekAfter(eve) {
  let s = clone(liveDays(nightOf(eve), 6));
  delete s.debutRoom.soloDay;
  s = liveDays(s, 1, { solo: false });
  const offer = s.jobs.find((j) => j.solo);
  return offer && offer.solo.who !== s.debutRoom.solos[0]?.who ? { ...ready(s), harmony: 66, proposal: offer.id } : null;
}

/** Thursday, 15/02/2024: NOCTYRA is on the show of her debut. */
const SHOW_DAY = 502;
/** Two and a half weeks lived with the agendas of Han Seol, then a Wednesday with the show of tomorrow marked. */
function beforeShow(eve) {
  // The panel only lets a strong group debut; the one of the balanced player trained a bit less than this agency.
  const seven = eve.trainees.map((t) => ({ ...t, attrs: Object.fromEntries(Object.entries(t.attrs).map(([a, n]) => [a, Math.round(n * 0.95)])) }));
  let s = liveDays(nightOf({ ...eve, trainees: seven }), SHOW_DAY - 1 - eve.day - 1);
  s = ready(refreshJobs(setSlot(s, "plays", "go")));
  // Where the balanced player is by then.
  return { ...s, money: 120_000_000, harmony: Math.min(s.harmony, 88), proposal: null, trainees: s.trainees.map((t) => (t.activity.kind === "job" && s.lineup.includes(t.id) ? { ...t, activity: { kind: "rest" } } : t)) };
}

const saves = [];
if (PACKAGE === "3") {
  // Another person than the one who already went: with these dice it happens in the first agencies.
  let eve, after = null;
  for (let seed = 77; !after && seed < 97; seed += 1) { eve = eveOf(seed); after = debutTonight({ ...eve, day: eve.day + 1 }) ? weekAfter(eve) : null; }
  if (!after) throw new Error("no agency for the second save");
  saves.push(["save-1-vespera-do-debut", eve], ["save-2-depois-do-debut", after]);
} else if (PACKAGE === "5") {
  // Where the balanced player of the simulator is on the night of the choice.
  const chosen = debutAgency({ at: "chosen", team: 9, level: 84 }), from = { ...chosen, agencyName: "Agência Teste", money: 100_000_000, fans: 14_500, fame: 60, harmony: 62, nextEventDay: 0, road: { ...chosen.road, hype: 70, peak: 76 }, trainees: chosen.trainees.map((t) => ({ ...t, attrs: Object.fromEntries(Object.entries(t.attrs).map(([a, n]) => [a, Math.round(n * 0.93)])) })) };
  // Each save is the life of the agency until that day, with what a tester would do with it: nothing is written by hand.
  const life = (day, more) => liveStory(from, day, { budget: "full", work: true, ...more }).s, quiet = (s, event) => ({ ...ready(refreshJobs({ ...s, proposal: null })), nextEventDay: s.day + event });
  const morning = endOfDay(advanceDay(quiet(from, 9)).state), debut = launchOf(life(484)).day, opens = life(debut + MEETING.opens, { meet: false }), booked = life(meetingOf(opens).date - 1);
  saves.push(
    ["save-1-manha-seguinte", morning], ["save-2-antes-do-natal", quiet(life(448), 6)], ["save-3-antes-da-neve", quiet(life(465), 4)], ["save-4-antes-do-seollal", quiet(life(496), 3)],
    ["save-5-programa-do-encontro", quiet(opens, 3)], ["save-6-dia-do-encontro", endOfDay(advanceDay(quiet(booked, 9)).state)], ["save-7-ultimo-dia-da-fase", quiet(life(LAST_DAY - 1), 9)],
  );
} else {
  const sunday = ready(refreshJobs(liveDays(nightOf(eveOf(77)), 1, { solo: false })));
  // The first agency that is one to three points away from the first place in the automatic mode, with the reserves behind them: a good pose or a good stage wins.
  let close = null;
  for (let seed = 77; !close && seed < 157; seed += 1) {
    const s = beforeShow(eveOf(seed, 9, 82)), best = rivalsOf(s, "plays", SHOW_DAY)[0].points, near = nearPoints({ ...s, day: SHOW_DAY }, "plays", true);
    if (best - near >= 1 && best - near <= 3 && promoOf(s).shows.length >= 2 && promoOf(s).shows.filter((x) => x.place === 1).length <= 1) close = s;
  }
  if (!close) throw new Error("no agency close enough to the first place");
  saves.push(["save-1-comeco-da-promocao", sunday], ["save-2-dia-de-programa", close]);
}

mkdirSync(OUT, { recursive: true });
for (const [name, game] of saves) {
  const file = join(OUT, `${name}.json`);
  writeFileSync(file, `${JSON.stringify(toSaveFile(game))}\n`);
  // Read back the way the game does it.
  const back = await importSave(readFileSync(file, "utf8"));
  if (!back.ok || !isDeepStrictEqual(back.game.debutRoom, game.debutRoom) || back.game.step !== game.step) throw new Error(`${name} does not open: ${back.error}`);
  const g = back.game, l = launchOf(g), club = meetingOf(g);
  console.log(`${file}\n  day ${g.day}, debut ${g.plot.debut.date}, ₩${g.money / 1e6} M, ${g.fans} fans, hype ${g.road.hype}, harmony ${g.harmony}, jobs ${g.jobs.map((j) => (j.solo ? `solo ${j.solo.type} ₩${j.pay / 1e6} M` : `${j.rank} ${j.days}d`)).join(", ")}`);
  if (isDebuted(g)) console.log(`  release ${l.release.score} ${l.release.grade}, stage ${l.stage.score} ${l.stage.grade}, debut ${l.score} ${l.grade}, ₩${l.sale / 1e6} M a month, favourites ${g.lineup.map((id) => fansOf(g, id)).join("/")}, shared ${sharedFans(g)}, wall ${g.debutRoom.wall.length}, goals ${phase2Goals(g).map((x) => `${x.current}/${x.target}`).join(" ")}`);
  if (PACKAGE === "5") console.log(`  on the screen: ${g.step}${g.plot.now ? ` ${g.plot.now.id}` : ""}; scenes so far ${g.plot.done.map((d) => d.id).reverse().join(", ")}; meeting ${club ? `${club.result ? "done" : club.booked ? "booked" : "open"} for day ${club.date}` : "not yet"}`);
  const promo = promoOf(g);
  if (promo) console.log(`  promotion week ${promo.week} (from day ${promo.start}), agenda ${Object.entries(promo.agenda).map(([k, v]) => `${k} ${v}`).join(", ")}; shows ${promo.shows.map((x) => `${x.show} ${x.score} (${x.place})`).join(", ") || "none"}; autographs ${promo.signings.length}`);
  const next = slotOf(g.day + 1);
  if (promo && next && next !== "signing" && promo.agenda[next] === "go") console.log(`  tomorrow: ${next}, close to ${nearPoints({ ...g, day: g.day + 1 }, next, false)} (with the reserves ${nearPoints({ ...g, day: g.day + 1 }, next, true)}), against ${rivalsOf(g, next, g.day + 1).map((r) => `${r.act} ${r.points}`).join(" and ")}`);
}
