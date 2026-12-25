/**
 * The saves behind the test page of the Preview (/games/monster-stage/lab/testes): one per stage of Fase 2, each one opening
 * straight on what there is to test. They are moments of the same agency, lived by the rules from the choice of the seven to
 * the end of the Fase; nothing is written by hand. The codes are the ones of "Save / load" in the game.
 *
 *   node --no-warnings scripts/monster-stage-test-saves.mjs [--out <file>]
 */
import { writeFileSync } from "node:fs";

import { countdownToFill } from "../src/app/games/monster-stage/teasers.ts";
import { singleStep } from "../src/app/games/monster-stage/debut.ts";
import { clone, newGame, refreshJobs, rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { isDebuted, launchOf } from "../src/app/games/monster-stage/launch.ts";
import { MEETING, finishMeeting, finishMeetingGame, playMeetingSong } from "../src/app/games/monster-stage/meeting.ts";
import { mvStep } from "../src/app/games/monster-stage/mv.ts";
import { LAST_DAY } from "../src/app/games/monster-stage/phase2.ts";
import { nextMonday, rivalsOf, slotOf } from "../src/app/games/monster-stage/promo.ts";
import { BM0_SCENES, BM1_SCENES } from "../src/app/games/monster-stage/content/bm-scenes.ts";
import { NAMES_DAY } from "../src/app/games/monster-stage/phase0.ts";
import { openScene, sceneDay } from "../src/app/games/monster-stage/plot.ts";
import { exportCode, importSave } from "../src/app/games/monster-stage/save.ts";
import { debutAgency, liveStory, storyAgency } from "./monster-stage-story-save.mjs";

const at = process.argv.indexOf("--out"), OUT = at > 0 ? process.argv[at + 1] : "src/app/games/monster-stage/lab/testes/saves.ts";
/** The first-time hints of these screens are part of the test. */
const HINTS = ["fans", "debutNight", "promo", "show", "signing", "meeting", "meetingPlan"];

/** Nothing old waiting on the phone or in the album. */
const tidy = (s) => {
  const g = clone(s);
  for (const chat of Object.values(g.phone?.chats ?? {})) chat.readTo = Math.max(chat.readTo, ...chat.entries.map((e) => e.n));
  return { ...g, agencyName: "Agência Teste", popups: true, tutorial: "done", helpSeen: g.helpSeen.filter((h) => !HINTS.includes(h)), memories: g.memories.map((m) => ({ ...m, seen: true })) };
};
/** A day at the agency: everybody rested, a new board of jobs, and an event of the house in `event` days. */
const home = (s, event = 9) => {
  const g = tidy(refreshJobs({ ...s, proposal: null }));
  return { ...g, nextEventDay: g.day + event, trainees: g.trainees.map((t) => ({ ...t, energy: 85, mood: 75 })) };
};

/** Where the balanced player of the simulator is on the night of the choice (`share`: how much of the training they have). */
const agency = (g, share = 0.93) => ({
  ...g, agencyName: "Agência Teste", money: 100_000_000, fans: 14_500, fame: 60, harmony: 62, nextEventDay: 0, road: { ...g.road, hype: 70, peak: 76 },
  trainees: g.trainees.map((t) => ({ ...t, attrs: Object.fromEntries(Object.entries(t.attrs).map(([a, n]) => [a, Math.round(n * share)])) })),
});
const from = agency(debutAgency({ at: "chosen", team: 9, level: 84 }));
const saves = {}, day = [];
/** The first time that a screen stops the clock, or that something waits in the debut room, is a save. */
const keep = (id, s, make) => { if (!saves[id]) saves[id] = make(s); };
const look = (s) => {
  const id = s.step === "scene" ? s.plot.now.id : s.step;
  if (id !== "hub") { keep(id, s, tidy); day.push([s.day, id]); }
  if (id === "show" && slotOf(s.day) && rivalsOf(s, slotOf(s.day)).some((r) => r.act === "noctyra")) keep("noctyra", s, tidy);
  if (id !== "hub") return s;
  if (s.event) { if (isDebuted(s)) keep("event", s, tidy); day.push([s.day, `event ${s.event.id}`]); return s; }
  if (singleStep(s) === "concept") keep("debutRoom", s, home);
  // The last evening with the video ready and the calendar still empty.
  if (countdownToFill(s) && mvStep(s) === "ready") saves.countdown = home(s);
  return s;
};
const { s: end } = liveStory(from, LAST_DAY + 1, { budget: "full", work: true, onStep: look });
const debut = launchOf(end).day, life = (until, more) => liveStory(from, until, { budget: "full", work: true, ...more }).s;
saves.video = home(agency(debutAgency({ at: "ready", team: 9, level: 84 })));
saves.wall = home(life(debut + 1));
saves.agenda = home(life(nextMonday(debut)));
saves.plan = home(life(debut + MEETING.opens, { meet: false }));
saves.meetingResult = tidy(finishMeeting(finishMeetingGame(playMeetingSong(saves.meeting))));
saves.lastDay = home(life(LAST_DAY - 1));
// Scenes that this agency may not see: one is for who won a music show, one for who never did, and the last for who has no reserves.
const only = (id, start, until) => {
  liveStory(start, until, { budget: "full", work: true, onStep: (s) => { if (s.step === "scene" && s.plot.now.id === id) keep(id, s, tidy); return s; } });
  if (!saves[id]) throw new Error(`nobody saw ${id}`);
};
only("firstWin", agency(debutAgency({ at: "chosen", team: 9, level: 95 }), 1), LAST_DAY);
if (!saves.firstFan) only("firstFan", agency(debutAgency({ at: "chosen", team: 9, level: 84 }), 0.8), LAST_DAY);
only("firstSunSeven", agency(debutAgency({ at: "chosen", team: 7, level: 84 })), 460);
// The wall after two months of posts, and the scenes of before the choice of the seven that answer BABYMONSTER.
saves.wallFull = home(life(LAST_DAY - 12));
const scene = (id, s) => { const g = clone(s); openScene(g, id); saves[id] = tidy(g); };
const rookies = (day) => ({ ...rollFirstAudition({ ...newGame(), seed: 4 }), candidates: [], step: "hub", day, fans: 900, money: 120_000_000, trainees: storyAgency({ day: 200, level: 34 }).trainees.slice(0, 5).map((t) => ({ ...t, joinedDay: Math.min(t.joinedDay ?? 1, day) })) });
for (const id of Object.keys(BM0_SCENES)) scene(id, rookies(id === "twoNames" ? NAMES_DAY : 90));
for (const id of [...Object.keys(BM1_SCENES), "videoDiary", "summerFair", "moonveil"]) scene(id, { ...storyAgency({ day: sceneDay(id), level: 60 }), fans: 2600 + 40 * (sceneDay(id) - 90) });
// Three pieces of news on the desk, one more than what lights the first star.
const desk = storyAgency({ day: sceneDay("evaluationNight") - 8, level: 60 });
desk.fans = 5000;
desk.plot.news = ["haram", "ahyeon", "ruka", "asa"].map((id) => ({ id, day: desk.day - 2 }));
saves.newsIdeas = home(desk);
if (process.argv.includes("--steps")) console.log(day.map((x) => x.join(" ")).join("\n"));

const lines = [];
for (const [id, game] of Object.entries(saves)) {
  const code = await exportCode(game), back = await importSave(code);
  if (!back.ok || back.game.step !== game.step || back.game.day !== game.day) throw new Error(`${id} does not open: ${back.error}`);
  lines.push(`  ${JSON.stringify(id)}: ${JSON.stringify(code)},`);
  console.log(`${id.padEnd(16)} day ${game.day} ${game.step} ₩${Math.round(game.money / 1e6)} M, ${game.fans} fans, ${Math.round(code.length / 1024)} KB`);
}
writeFileSync(OUT, `/** Made by scripts/monster-stage-test-saves.mjs. Do not edit by hand. */\nexport const TEST_SAVES: Record<string, string> = {\n${lines.join("\n")}\n};\n`);
