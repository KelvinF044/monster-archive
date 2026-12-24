/**
 * Two saves for whoever tests Fase 2, package 3, in the format the game imports: the day before the debut with everything
 * ready, and a week after it, with a solo offer waiting and the wall full. The numbers (fans, hype, harmony, money) are
 * the ones the balanced player of the simulator has on those days.
 *
 *   node scripts/monster-stage-debut-saves.mjs [--out <folder>]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { advanceDay, clone, refreshJobs } from "../src/app/games/monster-stage/engine.ts";
import { answerFans, closeDebut, debutTonight, endOfDay, firstStage, isDebuted, launchOf, phase2Goals, releaseSingle } from "../src/app/games/monster-stage/launch.ts";
import { fansOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import { importSave, toSaveFile } from "../src/app/games/monster-stage/save.ts";
import { debutAgency, liveDays } from "./monster-stage-story-save.mjs";

const at = process.argv.indexOf("--out"), OUT = at > 0 ? process.argv[at + 1] : "/tmp/monster-stage-saves";
/** What the game explains by itself the first time: the package's own hints are left for the tester to see. */
const NEW_HINTS = ["fans", "debutNight"];

/** Everybody rested, nothing old waiting on the phone or in the album, and the popups on (a solo offer comes to the player). */
const ready = (s) => {
  const g = clone(s);
  for (const chat of Object.values(g.phone?.chats ?? {})) chat.readTo = Math.max(chat.readTo, ...chat.entries.map((e) => e.n));
  return { ...g, agencyName: "Agência Teste", popups: true, tutorial: "done", nextEventDay: g.day + 9, helpSeen: g.helpSeen.filter((h) => !NEW_HINTS.includes(h)), memories: g.memories.map((m) => ({ ...m, seen: true })), trainees: g.trainees.map((t) => ({ ...t, energy: 85, mood: 75 })) };
};

function eveOf(seed) {
  const s = debutAgency({ at: "eve", team: 8, level: 84, budget: "full", mv: "full", seed });
  return ready(refreshJobs({ ...s, money: 160_000_000, fans: 21_800, fame: 60, harmony: 68, road: { ...s.road, hype: 74, peak: 80 } }));
}
/**
 * The night in the automatic mode, then a week: one of them already did a solo job, and an offer for another one arrives on
 * the seventh day (sooner than the rules would send it, so the tester has one on the table).
 */
function weekAfter(eve) {
  let s = releaseSingle(endOfDay(advanceDay(eve).state));
  s = closeDebut(firstStage(answerFans(s, "group"), { mode: "auto", level: "easy", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 }));
  s = clone(liveDays(s, 6));
  delete s.debutRoom.soloDay;
  s = liveDays(s, 1, { solo: false });
  const offer = s.jobs.find((j) => j.solo);
  return offer && offer.solo.who !== s.debutRoom.solos[0]?.who ? { ...ready(s), harmony: 66, proposal: offer.id } : null;
}

// Another person than the one who already went: with these dice it happens in the first agencies.
let eve, after = null;
for (let seed = 77; !after && seed < 97; seed += 1) { eve = eveOf(seed); after = debutTonight({ ...eve, day: eve.day + 1 }) ? weekAfter(eve) : null; }
if (!after) throw new Error("no agency for the second save");

mkdirSync(OUT, { recursive: true });
for (const [name, game] of [["save-1-vespera-do-debut", eve], ["save-2-depois-do-debut", after]]) {
  const file = join(OUT, `${name}.json`);
  writeFileSync(file, `${JSON.stringify(toSaveFile(game))}\n`);
  // Read back the way the game does it.
  const back = await importSave(readFileSync(file, "utf8"));
  if (!back.ok || !isDeepStrictEqual(back.game.debutRoom, game.debutRoom) || back.game.step !== "hub") throw new Error(`${name} does not open: ${back.error}`);
  const g = back.game, l = launchOf(g);
  console.log(`${file}\n  day ${g.day}, debut ${g.plot.debut.date}, ₩${g.money / 1e6} M, ${g.fans} fans, hype ${g.road.hype}, harmony ${g.harmony}, jobs ${g.jobs.map((j) => (j.solo ? `solo ${j.solo.type} ₩${j.pay / 1e6} M` : `${j.rank} ${j.days}d`)).join(", ")}`);
  if (isDebuted(g)) console.log(`  release ${l.release.score} ${l.release.grade}, stage ${l.stage.score} ${l.stage.grade}, debut ${l.score} ${l.grade}, ₩${l.sale / 1e6} M a month, favourites ${g.lineup.map((id) => fansOf(g, id)).join("/")}, shared ${sharedFans(g)}, wall ${g.debutRoom.wall.length}, goals ${phase2Goals(g).map((x) => `${x.current}/${x.target}`).join(" ")}`);
}
