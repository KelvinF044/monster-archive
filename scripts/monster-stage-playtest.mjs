/**
 * Monster Stage playtest with Playwright: plays the opening, names the agency, hires in the first
 * audition, goes through the whole guided tutorial and plays the first week in real time
 * (training, a paid job, popups). Then it jumps to the first monthly evaluation: the save of the
 * game just played is advanced with the pure rules (same flow as the agency clock) and loaded back
 * through the Save / load window, which also tests the import. Finally it plays the evaluation.
 * R2: the 7-step tutorial, the one-time hints (a screenshot of each new one), the ⚙ settings menu
 * and a last jump to 1 Sep 2023 for the loan warning and the installment in the Agency tab.
 * R3: a jump to 30 Sep 2023 with cash for the bills but not for the installment: the late installment
 * (fine on the debt, fame lost) must reach the save, the toast and the game log.
 * R4: the "Next 7 days" strip, the national audition locked in Fase 0 (and Han Seol's hint when it
 * opens), the exhaustion warning in a proposal, and a full agency (10/10): the audition still opens
 * with the "agency full" banner, and "End contract" (with confirmation) frees a place.
 * The Stage: a street stage played by the robot (it hits the notes on time: keys on the computer, real
 * multi-touch on the phone), then the December showcase twice: once played, with a pause, a reload in the
 * middle (nothing may be spent) and a full song, and once in the automatic mode. The robot reads the song
 * clock and the notes from window.__msStage, which only exists outside the production build.
 * Package P2: a jump to February 2023, then the week of the group, a group session, the harmony window, the
 * café works (with the opening scene), a stylist hired and Vanta's call, each one checked in the save.
 * Package P3: an agency of three months made by the rules, with a message, a group chat and a photo waiting: the
 * badge, both chats answered (each effect checked in the save), the album with every photo, the audition of the
 * day won inside the agency and again on its own page (/daily), with the shared text and image. While the phone and
 * album windows are still stubs, --p3-stubs skips what they do not have yet and says so; without it a missing
 * window is an error.
 * Package P4: an agency of January 2023 with the studio ready. One video filmed by hand and one left to the team (with
 * a reload in the middle that may not cost anything), the premiere, the names, the song from the studio to its first
 * stage (played by the robot, the words on screen checked) and its result, the same song on the street, and a song
 * before the judges. --p4-stubs plays the windows of the Visual team with the rules when they are still placeholders.
 * Package P5: a dated scene of the story reached by the clock (answered, with a reload in the middle and its follow-up), a
 * piece of news, a Phase 1 event, the night of the final evaluation in the automatic mode (with a reload on the Stage) up to
 * the seven, the last scene, the end of the Fase and the agency again; then the two ways to postpone it (a goal missing
 * and a low average). --p5-stubs accepts screens that are still provisional: what they do not have is skipped and listed.
 * Package P6: the guide (a new topic, a closed one, "show me" to a window and to a tab), the opinion card of the testers
 * (from the settings, copied) and the end of Fase 0.
 * Fase 2, package 1: right after the seven are chosen, the badge of the road opens the room of the debut: the concept, the
 * single (demos, who sings what, the budget, nothing paid by a reload), the days of the recording, and two full rehearsals:
 * one played by the robot (who is in front, the words and the pause checked) and one in the automatic mode, for fun.
 * --f2p1-stubs plays with the rules what the room does not have yet, and says so.
 * Fase 2, package 2: the music video planned with the suggestion and one change by hand, one take pressed by the robot at the
 * right instant and the others left to the crew, the order, the budget (nothing paid by a reload before the last button),
 * the days in the editing room, the premiere watched to the end (the picture has to change) and saved as a file with
 * picture and sound; then the countdown filled by the suggestion with one swap by hand, the teasers going out day by day
 * and the date that moves with what was left. --f2p2-stubs plays with the rules the screens that are not there yet.
 * Fase 2, package 3: the last day before the debut (a job that would keep one of the seven away is refused), the clock that
 * opens the night, the button at midnight, the numbers, the answer (a reload before it), the first stage played by the robot
 * (a reload in the middle), the result, the shared picture and the wall; then a solo job, the first of the month and the
 * evaluation of the reserves.
 * Fase 2, package 4: the Sunday before the promotion, the agenda that opens by itself (changed by hand, a job that crosses a
 * show refused with the door to the agenda), the first show played by the robot (a reload in the middle of the song and
 * another one before the picture), the scoreboard, the autographs answered one by one, a show in the automatic mode against
 * NOCTYRA with the first place and the encore, a day at home after all, and the end of the weeks. In each screen it also looks for
 * words that are cut or out of the window.
 * Fase 2, package 5: the dated scenes (the first one by the clock, with a reload at the buttons), an event of the seven, the
 * programme of the meeting (opens by itself once, changed, booked, a job refused), the afternoon with the song and the quiz by
 * hand and another one with the steps, the last scene of the Fase and its last screen.
 * Screenshots at 1440x900 and 390x844; --only 1365 is a laptop with a low window (1365x633), --only 320 the smallest phone. Everything is found by data-testid.
 *
 * Run with the dev server up (npx next dev -p 3101):
 *   node scripts/monster-stage-playtest.mjs [--url http://localhost:3101] [--out <folder>/] [--lang pt|en] [--only 1440|390|1365|320] [--prefix prog-] [--stage-only | --p2-only | --p3-only [--p3-stubs] | --p4-only [--p4-stubs] | --p5-only [--p5-stubs] | --p6-only | --f2p1-only [--f2p1-stubs] | --f2p2-only [--f2p2-stubs] | --f2p3-only | --f2p4-only | --f2p5-only [--part scenes|plan|day|steps|end]]
 * Playwright comes from the machine (NODE_PATH); nothing is added to package.json.
 * Needs Node 22.18 or newer (it imports the .ts rules directly).
 */

import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";

import {
  ATTRS, ECONOMY, LOAN_REPAY_DAY, ROSTER_MAX, acceptSuggestion, advanceDay, auditionLocked, billsCost, clone, closeProposal, dateOf, dayOf, dismissAudition, hireCandidates, loanInstallment, newGame,
  openAudition, rollFirstAudition, setActivity,
} from "../src/app/games/monster-stage/engine.ts";
import { SHOWCASE_DAY, STREET_FIRST_DAY, resolveEvent, runShowcase, startVantaOffer } from "../src/app/games/monster-stage/phase0.ts";
import { bestType, runEvaluation, startPhase1 } from "../src/app/games/monster-stage/phase1.ts";
import { SONG, VIDEO, demoSeeds, finishVideo, nameFandom, nameGroup, seePremiere, songCost, startSong } from "../src/app/games/monster-stage/road.ts";
import { getSceneText } from "../src/app/games/monster-stage/content/scenes.ts";
import { autoTakes, planTakes } from "../src/app/games/monster-stage/road/filming.ts";
import { finishScene, openScene, sceneEffects } from "../src/app/games/monster-stage/plot.ts";
import { HALLS, meetingOf, meetingQuiz, meetingSteps } from "../src/app/games/monster-stage/meeting.ts";
import { phase2SceneDay } from "../src/app/games/monster-stage/phase2.ts";
import { PHASE2_EVENTS } from "../src/app/games/monster-stage/content/phase2-events.ts";
import { PHASE2_SCENES } from "../src/app/games/monster-stage/content/phase2-scenes.ts";
import { FINAL_DAY, afterFinal, confirmDebut, panelSeven, runFinal, suggestPositions } from "../src/app/games/monster-stage/final.ts";
import { BM_NEWS } from "../src/app/games/monster-stage/content/bm-news.ts";
import { debutAgency, liveDays, meetingAgency, promoAgency, storyAgency } from "./monster-stage-story-save.mjs";
import { CONCEPTS, EXTRAS, PARTS, REHEARSAL, chooseConcept, debutTodo, debutWork, rehearse, singleCost, singleDemos, startSingle, suggestVoices } from "../src/app/games/monster-stage/debut.ts";
import { CAMERAS, MOMENTS, MV, mvAuto, mvCost, mvTake, shootVideo, suggestScenes, watchVideo } from "../src/app/games/monster-stage/mv.ts";
import { PLACES, placeDay, planCountdown, planTeaser, suggestCountdown } from "../src/app/games/monster-stage/teasers.ts";
import { REPLIES, endOfDay, isDebuted, launchOf, replyEffects } from "../src/app/games/monster-stage/launch.ts";
import { EXPRESSIONS, SHOW, SLOTS, autoPose, lastShow, lastSigning, poseNote, promoOf, promoOver, rivalsOf, setSlot, signingLine, slotOf, stagesDone, toneFits, trophies } from "../src/app/games/monster-stage/promo.ts";
import { fansOf, sharedFans } from "../src/app/games/monster-stage/popularity.ts";
import { wallOf } from "../src/app/games/monster-stage/fanwall.ts";
import { hypeName } from "../src/app/games/monster-stage/content/launch-copy.ts";
import { singleSheet } from "../src/app/games/monster-stage/content/debut-songs.ts";
import { buildSong } from "../src/app/games/monster-stage/stage/music/song.ts";
import { PART_OF } from "../src/app/games/monster-stage/stage/seven.ts";
import { songSheet } from "../src/app/games/monster-stage/content/road-copy.ts";
import { HINT_IDS, TUT_STEP_IDS } from "../src/app/games/monster-stage/tutorial-copy.ts";
import { exportCode } from "../src/app/games/monster-stage/save.ts";
import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { DAILY_KEY, DAILY_SPOTS, dailyPuzzle } from "../src/app/games/monster-stage/daily/rules.ts";
import { MEMORY_IDS } from "../src/app/games/monster-stage/memories.ts";
import { GROUP_CHAT, chatView, unreadCount } from "../src/app/games/monster-stage/phone.ts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = arg("url", "http://localhost:3101").replace(/\/$/, "");
const URL = `${BASE}/games/monster-stage`;
// A temporary folder unless one is given, so a test never overwrites delivered screenshots.
const OUT = arg("out", `${tmpdir()}/monster-stage-playtest/`).replace(/\/?$/, "/");
const LANG = arg("lang", "pt") === "en" ? "en" : "pt-BR";
const ONLY = arg("only", "");
const PREFIX = arg("prefix", "prog-");
const SAVE_KEY = "monster-stage:v1";
/** Only the opening and the Stage (skips the evaluation, roster and loan parts). */
const STAGE_ONLY = args.includes("--stage-only");
/** Only the opening and package P2. */
const P2_ONLY = args.includes("--p2-only");
/** Only package P3 (no opening: the save comes from the rules). */
const P3_ONLY = args.includes("--p3-only");
/** The phone and album windows are not there yet: skip what is missing and list it. */
const P3_STUBS = args.includes("--p3-stubs");
/** Only package P4. */
const P4_ONLY = args.includes("--p4-only");
/** The windows of the road are not there yet: the rules play them and the report says so. */
const P4_STUBS = args.includes("--p4-stubs");
/** Only package P5. */
const P5_ONLY = args.includes("--p5-only");
const P5_STUBS = args.includes("--p5-stubs");
/** Only Fase 2, package 1. */
const F2P1_ONLY = args.includes("--f2p1-only"), F2P1_STUBS = args.includes("--f2p1-stubs");
/** Only Fase 2, package 2. */
const F2P2_ONLY = args.includes("--f2p2-only"), F2P2_STUBS = args.includes("--f2p2-stubs");
/** Only Fase 2, package 3. */
const F2P3_ONLY = args.includes("--f2p3-only");
/** Only Fase 2, package 4. */
const F2P4_ONLY = args.includes("--f2p4-only");
/** Only Fase 2, package 5; `--part scenes|plan|day|steps|end` plays one part of it. */
const F2P5_ONLY = args.includes("--f2p5-only"), F2P5_PART = args.includes("--part") ? args[args.indexOf("--part") + 1] : "";
/** Only package P6. */
const P6_ONLY = args.includes("--p6-only");

const VIEWPORTS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: "1365", viewport: { width: 1365, height: 633 }, asked: true },
  { name: "320", viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, asked: true },
].filter((v) => (ONLY ? v.name === ONLY : !v.asked));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tid = (id) => `[data-testid="${id}"]`;

/* ------------------------------------------------------------------ */
/* Fast-forward with the pure rules (same order as the agency clock).  */
/* ------------------------------------------------------------------ */

function keepTraining(s) {
  for (const t of s.trainees) {
    if (t.activity.kind === "job") continue;
    if (t.activity.kind === "train" && t.energy < 30) s = setActivity(s, t.id, { kind: "rest" });
    else if (t.activity.kind === "rest" && t.energy >= 85) {
      const attr = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
      s = setActivity(s, t.id, { kind: "train", attr });
    }
  }
  return s;
}

function fastForwardToEvaluation(start) {
  return fastForward(start, (s) => s.step === "eval-setup");
}

/** Plays on (evaluations included) until the given day, back in the agency. */
function fastForwardToDay(start, day) {
  return fastForward(start, (s) => s.day >= day && s.step === "hub" && !s.event && !s.proposal && !s.suggestion, true);
}

function fastForward(start, done, playEvals = false, keepMoney = false) {
  let s = structuredClone(start);
  for (let guard = 0; guard < 20000 && !done(s); guard += 1) {
    switch (s.step) {
      case "eval-setup":
        if (playEvals) { s = runEvaluation(s, Object.fromEntries(s.trainees.map((t) => [t.id, bestType(t)])), 3); continue; }
        break;
      case "hub": break;
      case "scene-vanta": s = startVantaOffer(s); continue;
      case "scene-invite": s = { ...s, step: "hub", seen: [...s.seen, "invite"] }; continue;
      case "showcase-setup": {
        const lineup = s.trainees.filter((t) => t.activity.kind !== "job").slice(0, 3).map((t) => t.id);
        s = runShowcase(s, lineup, "dance");
        continue;
      }
      case "news": s = startPhase1({ ...s, step: "phase-done", phaseDone: true }); continue;
      case "phase1-intro": s = { ...s, step: "hub", seen: [...s.seen, "phase1"] }; continue;
      // P5: the dated scenes, and the final evaluation when everything is ready for it.
      case "scene": s = finishScene(s, sceneEffects(s.plot.now) ? 1 : undefined); continue;
      case "final-setup": s = runFinal(s, { types: {}, trio: s.trainees.slice(0, 3).map((t) => t.id), performance: { mode: "auto", level: "easy", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 } }, 6); continue;
      case "final-result": s = afterFinal(s); continue;
      case "final-lineup": s = confirmDebut(s, suggestPositions(panelSeven(s).map((id) => s.trainees.find((t) => t.id === id)))); continue;
      default: s = { ...s, step: "hub" }; continue;
    }
    if (s.event) { s = resolveEvent(s, s.event.id === "vanta" ? 1 : 0); continue; }
    if (s.proposal) { s = closeProposal(s); continue; }
    if (s.suggestion) { s = acceptSuggestion(s); continue; }
    if (s.candidates.length) {
      const best = [...s.candidates].sort((a, b) => b.potential - a.potential).slice(0, 2).map((c) => c.id);
      const hired = hireCandidates(s, best);
      s = hired.candidates.length ? dismissAudition(hired) : hired;
      continue;
    }
    // A bigger group makes a better ranking: one local audition when the team is small.
    if (s.trainees.length < 5 && !auditionLocked("local", s)) { s = openAudition(s, "local"); continue; }
    s = keepTraining(s);
    s = endOfDay(advanceDay(s).state);
  }
  if (!done(s)) throw new Error("fast-forward did not reach its target");
  if (keepMoney) return s;
  // Money for the long jump: the test is about the screens, not about surviving.
  return { ...s, money: Math.max(s.money, 50_000_000) };
}

/**
 * An agency of three months for package P3, with one private message and one group chat that wait for an answer.
 * Both are real texts, put in by hand: which one comes out by itself depends on the dice.
 */
function lifeSave() {
  let s = rollFirstAudition({ ...newGame(), seed: 2026, agencyName: "Agência Lumen", managerName: "Kelvin" });
  s = hireCandidates(s, s.candidates.slice(0, 3).map((c) => c.id));
  s = fastForwardToDay({ ...s, step: "hub", tutorial: "done" }, 100);
  s = { ...s, trainees: s.trainees.map((t) => ({ ...t, mood: 50, energy: 60 })) };
  const plain = (m) => !/\{(client|attr|o)\}/.test(JSON.stringify(m.text)), [her, ...others] = s.trainees, day = s.day;
  const ask = PHONE_MESSAGES.find((m) => m.effects?.[0].mood > 0 && plain(m)), talk = GROUP_CHATS.find((m) => m.effects?.[1] && plain(m));
  const face = (t) => s.phone.chats[t.id]?.face ?? 0, chats = { ...s.phone.chats }, n = s.phone.nextN;
  for (const [key, chat] of Object.entries(chats)) chats[key] = { ...chat, readTo: n - 1 };
  const add = (key, name, entry) => { chats[key] = { name, face: null, readTo: n - 1, ...chats[key], entries: [...(chats[key]?.entries ?? []), entry].slice(-30) }; };
  add(her.id, her.name, { n, day, id: ask.id });
  add(GROUP_CHAT, "", { n: n + 1, day, id: talk.id, cast: [her, ...others].slice(0, 3).map((t) => ({ id: t.id, name: t.name, face: face(t) })) });
  const game = { ...s, phone: { ...s.phone, chats, nextN: n + 2, lastDay: day }, memories: s.memories.map((m) => ({ ...m, seen: true })) };
  return { game, her, n, ask, talk };
}

/** An agency of Fase 1 for package P4: seven people at home, rested, the studio ready and money for everything. */
function roadSave() {
  let s = rollFirstAudition({ ...newGame(), seed: 77, agencyName: "Agência Lumen", managerName: "Kelvin" });
  s = hireCandidates(s, s.candidates.slice(0, 3).map((c) => c.id));
  s = fastForwardToDay({ ...s, step: "hub", tutorial: "done" }, 104);
  while (s.trainees.length < 7) { const next = rollFirstAudition(s); s = hireCandidates(next, next.candidates.slice(0, Math.min(3, 7 - s.trainees.length)).map((c) => c.id)); }
  return calmDown({ ...s, money: 500_000_000, popups: false, helpSeen: [...HINT_IDS, "event", "proposal", "tip", "audition"], building: { done: ["studio"], now: null }, routine: undefined, evals: [], road: undefined, street: undefined });
}
/** Nobody away, nothing waiting for an answer: the test is about the windows of the road. */
const calmDown = (s) => ({
  ...s, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null, jobs: [], activeJobs: [], candidates: [], auditionKind: null, nextEventDay: s.day + 200,
  trainees: s.trainees.map((t) => ({ ...t, energy: 90, mood: 75, activity: { kind: "rest" } })), memories: (s.memories ?? []).map((m) => ({ ...m, seen: true })),
});
const dateOfMonth = (day) => dateOf(day).getUTCDate();
/** Days that pass with nothing else happening. */
const later = (s, days) => { for (let i = 0; i < days; i += 1) s = calmDown(advanceDay(calmDown(s)).state); return s; };

/* ------------------------------------------------------------------ */
/* Browser helpers                                                     */
/* ------------------------------------------------------------------ */

async function run(vp, browser, report) {
  const context = await browser.newContext({
    viewport: vp.viewport, isMobile: vp.isMobile ?? false, hasTouch: vp.hasTouch ?? false,
    locale: LANG, acceptDownloads: true, permissions: ["clipboard-read", "clipboard-write"],
  });
  // Hide the Next.js dev indicator on every page load.
  await context.addInitScript(() => {
    const add = () => {
      const style = document.createElement("style");
      style.textContent = "nextjs-portal{display:none!important}";
      document.head.appendChild(style);
    };
    if (document.head) add(); else document.addEventListener("DOMContentLoaded", add);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 200)}`); });

  let shot = 0;
  const snap = async (name) => {
    shot += 1;
    const file = `${OUT}${PREFIX}${vp.name}-${String(shot).padStart(2, "0")}-${name}.png`;
    await sleep(350);
    await page.screenshot({ path: file });
    report.shots.push(file);
    console.log(`  [${vp.name}] ${file}`);
  };
  const step = () => page.getAttribute(tid("monster-stage"), "data-step");
  // R3: windows now fade out for ~180 ms; ignore the ones already leaving (data-leaving) so a click never hits a closing window.
  const live = (id) => `${tid(id)}:not([data-leaving]):not([data-leaving] *)`;
  const visible = (id) => page.locator(`${live(id)}:visible`).first().isVisible().catch(() => false);
  const click = async (id) => {
    // A tip or a proposal can open right before a tab is clicked: answer it first, as a player would.
    if (id.startsWith("tab-")) for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(300);
    await page.locator(`${live(id)}:visible`).first().click();
  };
  const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), SAVE_KEY);

  /** Clicks through a story scene. Text may type itself first: keep clicking until the step changes. */
  // After loading a save, a one-time story scene (e.g. the 8-trainee talk) may come before the hub.
  const toHub = async () => {
    await page.waitForSelector(`${tid("hub")}, ${tid("story-scene")}, ${tid("p1-scene")}`);
    // P5: a dated scene may be waiting in the save.
    if (await visible("p1-scene")) { await answerScene(1); await page.waitForSelector(`${tid("hub")}, ${tid("story-scene")}`); }
    if (await page.locator(tid("story-scene")).isVisible().catch(() => false)) {
      await snap("cena-unica");
      await playScene();
    }
    await page.waitForSelector(tid("hub"));
  };
  const playScene = async (shotName) => {
    const before = await step();
    for (let i = 0; i < 60; i += 1) {
      if (!(await visible("story-scene"))) return;
      if ((await step()) !== before) return;
      const next = page.locator(`${tid("scene-next")}:visible`).first();
      await next.waitFor({ state: "visible" });
      if (i === 1 && shotName) await snap(shotName);
      await next.click();
      await sleep(120);
    }
    await click("scene-skip");
  };

  /**
   * P5: a dated scene, from wherever it is to its end: reads, gives the answer, reads the follow-up. Text may type itself
   * first, so it keeps clicking. `at(moment)` is called once at "line", "choice" and "after" (screenshots, reloads); it
   * returns "stop" to leave the scene there.
   */
  const answerScene = async (choice = 1, at = async () => {}) => {
    const id = await page.getAttribute(tid("p1-scene"), "data-scene"), told = new Set();
    const tell = async (moment) => { if (told.has(moment)) return null; told.add(moment); return at(moment); };
    let picked = false;
    for (let i = 0; i < 90; i += 1) {
      if (!(await visible("p1-scene")) || (await page.getAttribute(tid("p1-scene"), "data-scene").catch(() => null)) !== id) return id;
      if (!picked && (await visible(`p1-choice-${choice}`))) {
        if ((await tell("choice")) === "stop") return id;
        await click(`p1-choice-${choice}`);
        picked = true;
        await sleep(500);
        continue;
      }
      if ((await tell(picked ? "after" : "line")) === "stop") return id;
      await page.locator(`${live("p1-next")}:visible:enabled`).first().click({ timeout: 1500 }).catch(() => {});
      await sleep(200);
    }
    throw new Error(`the scene ${id} never ended`);
  };

  /** P5: the scenes are the test itself, not something on the way. */
  let holdScenes = false;
  /** Closes whatever popup is open in the agency. Returns true when it did something. */
  const handlePopups = async () => {
    if (await visible("help-hint")) {
      const hint = await page.locator(`${tid("help-hint")}:visible`).first().getAttribute("data-hint");
      if (hint && !report.hints.includes(hint)) { report.hints.push(hint); await snap(`dica-${hint}`); }
      await click("help-hint-close");
      return true;
    }
    if (await visible("event-modal")) {
      if (await visible("event-choice-a")) {
        if (!report.eventShot) { report.eventShot = true; await snap("evento"); }
        await click("event-choice-a");
      }
      for (let i = 0; i < 20 && (await visible("event-next")); i += 1) { await click("event-next"); await sleep(100); }
      return true;
    }
    if (await visible("proposal-modal")) {
      const options = page.locator(`${live("proposal-trainee")}:visible:enabled`);
      if (await options.count()) {
        await options.first().click();
        await click("proposal-accept");
      } else if (await visible("proposal-later")) await click("proposal-later");
      else await click("proposal-decline");
      return true;
    }
    if (await visible("tip-modal")) { await click("tip-accept"); return true; }
    if (await visible("story-scene")) { await playScene(); return true; }
    if (!holdScenes && (await visible("p1-scene"))) { await answerScene(1); return true; }
    return false;
  };

  /* The Stage, played by the robot --------------------------------------- */
  const stageReady = async () => {
    await page.waitForSelector(tid("stage-ready"));
    await sleep(300);
  };
  const songAt = (t) => page.waitForFunction((x) => (window.__msStage?.time() ?? -99) >= x, t, { polling: 30, timeout: 90000 });
  const clockRuns = () => page.evaluate(() => new Promise((done) => {
    const from = window.__msStage.time();
    const look = () => (window.__msStage.time() > from + 0.05 ? done() : setTimeout(look, 10));
    look();
  }));

  /**
   * Plays the song from where it is: plans every press from the song clock and sends real input. On
   * the phone each lane is one finger, so a hold and a tap happen at the same time like with two thumbs.
   */
  const cdp = vp.hasTouch ? await context.newCDPSession(page) : null;
  const playNotes = async () => {
    await clockRuns(); // the clock stands still while the browser unlocks the sound
    const { notes, lanes, t, early } = await page.evaluate(() => {
      const s = window.__msStage;
      return { notes: s.notes().filter((n) => n.state === "coming"), lanes: s.lanes(), t: s.time(), early: 0.008 };
    });
    const zero = performance.now() - t * 1000;
    const fingers = new Map();
    const touch = (type) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [...fingers.values()] }).catch(() => {});
    const down = (lane) => {
      if (!cdp) return page.keyboard.down("asd"[lane]).catch(() => {});
      fingers.set(lane, { x: lanes[lane].x, y: lanes[lane].y, id: lane });
      return touch("touchStart");
    };
    const up = (lane) => {
      if (!cdp) return page.keyboard.up("asd"[lane]).catch(() => {});
      if (!fingers.delete(lane)) return null;
      return touch(fingers.size ? "touchMove" : "touchEnd");
    };
    const timers = [];
    const plan = (at, fn) => timers.push(setTimeout(fn, zero + (at - early) * 1000 - performance.now()));
    for (const n of notes) {
      plan(n.t, () => down(n.lane));
      plan(n.t + (n.dur ? n.dur + 0.06 : 0.07), () => up(n.lane));
    }
    return { count: notes.length, stop: () => { for (const x of timers) clearTimeout(x); fingers.clear(); } };
  };

  /* 0. Package P3: phone, album and the audition of the day -------------- */
  const missing = [];
  /** True when the window is there. Without --p3-stubs a missing one is an error. */
  const has = async (id, what) => {
    if (await page.locator(live(id)).first().waitFor({ state: "visible", timeout: P3_STUBS ? 2500 : 8000 }).then(() => true, () => false)) return true;
    if (!P3_STUBS) throw new Error(`P3: no ${id} (${what})`);
    missing.push(id);
    return false;
  };
  const record = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), DAILY_KEY);
  /** Plays the audition on the screen: one wrong trio with two people of the answer, then the right one. */
  const winDaily = async (where) => {
    await page.waitForSelector(tid("daily-how"));
    await snap(`p3-${where}-como-funciona`);
    await click("daily-start");
    await page.waitForSelector(tid("daily-how"), { state: "detached" });
    const puzzle = dailyPuzzle(await page.getAttribute(".ms-daily", "data-day")), [a, b, c] = puzzle.answer;
    const candidate = (who) => page.locator(`${live("daily-candidate")}[data-who="${who}"]`);
    if ((await page.locator(live("daily-clue")).count()) !== 1) throw new Error("P3: the first clue is not there");
    // Each one goes to the first free place: vocal, dance, rap.
    for (const who of [a, c, b]) await candidate(who).click();
    for (const [i, who] of [a, c, b].entries()) if ((await page.getAttribute(live(`daily-spot-${DAILY_SPOTS[i]}`), "data-who")) !== String(who)) throw new Error(`P3: wrong person in ${DAILY_SPOTS[i]}`);
    await snap(`p3-${where}-trio`);
    await click("daily-send");
    await sleep(1500);
    await snap(`p3-${where}-luzes`);
    await page.waitForSelector('.ms-daily[data-phase="play"]');
    const tries = page.locator(live("daily-try"));
    if ((await tries.count()) !== 1 || (await tries.first().getAttribute("data-marks")) !== "right near near") throw new Error("P3: the past try or its marks are wrong");
    if ((await page.locator(live("daily-clue")).count()) !== 2) throw new Error("P3: the miss did not bring a clue");
    // Who is in the right light stayed there.
    for (const who of [b, c]) await candidate(who).click();
    await click("daily-send");
    await page.waitForSelector(tid("daily-result"));
    await sleep(1800);
    await snap(`p3-${where}-resultado`);
    const r = await record();
    if (r?.done !== "won" || r.guesses.length !== 2 || r.streak !== 1 || r.spread[1] !== 1) throw new Error(`P3: record ${JSON.stringify(r)}`);
    if (!/\d\d:\d\d:\d\d/.test(await page.locator(live("daily-next")).textContent())) throw new Error("P3: no time to the next day");
    return puzzle;
  };
  const packageThree = async () => {
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const { game, her, n, ask, talk } = lifeSave(), total = Object.keys(game.phone.chats).length;
    await page.goto(URL);
    // The game writes its own first save when it opens: before that, ours would be written over.
    await page.waitForSelector(tid("monster-stage"));
    // Loading by hand and not by the window: it is the same save, and the phone is what is tested here.
    await page.evaluate(([k, d, s]) => { localStorage.setItem(k, s); localStorage.removeItem(d); }, [SAVE_KEY, DAILY_KEY, JSON.stringify(game)]);
    await page.goto(URL);
    await toHub();
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await closePopups();
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await closePopups();
    await click("speed-0").catch(() => {});

    // The badge and the two chats.
    if (await has("phone-badge", "how many new messages")) {
      const badge = (await page.locator(live("phone-badge")).first().textContent()).trim();
      if (!badge.includes(String(unreadCount(game)))) throw new Error(`P3: badge ${badge}, should be ${unreadCount(game)}`);
    }
    await snap("p3-agencia");
    await click("phone-button");
    await page.waitForSelector(tid("sheet-phone"));
    await sleep(500);
    await closePopups();
    await snap("p3-celular");
    const answer = async (key, moment, text, reply, name) => {
      const row = page.locator(`${live("chat-row")}[data-chat="${key}"]`);
      if (!(await has("chat-row", "a chat in the list"))) return;
      if ((await page.locator(live("chat-row")).count()) !== total) throw new Error(`P3: ${await page.locator(live("chat-row")).count()} chats in the list, the save has ${total}`);
      await row.click();
      await page.waitForSelector(live("chat-view"));
      // The bubbles may arrive one by one: wait for the way to answer.
      await page.waitForSelector(live(`chat-reply-${reply}`));
      const want = chatView(game, LANG, key).reduce((sum, x) => sum + x.bubbles.length, 0), shown = await page.locator(live("chat-bubble")).count();
      if (shown < Math.min(want, text.text[LANG].lines.length)) throw new Error(`P3: ${shown} bubbles in ${name}`);
      await snap(`p3-conversa-${name}`);
      const before = await saved();
      await click(`chat-reply-${reply}`);
      await sleep(600);
      const after = await saved(), entry = after.phone.chats[key].entries.find((e) => e.n === moment), effect = text.effects[reply];
      if (entry.reply !== reply) throw new Error(`P3: the reply was not saved in ${name}`);
      for (const t of after.trainees) {
        const was = before.trainees.find((x) => x.id === t.id), touched = key === GROUP_CHAT || t.id === key;
        if (t.mood !== was.mood + (touched ? effect.mood ?? 0 : 0) || t.energy !== was.energy + (touched ? effect.energy ?? 0 : 0)) throw new Error(`P3: wrong effect on ${t.name} in ${name}`);
      }
      if (after.phone.chats[key].readTo < moment) throw new Error(`P3: ${name} still unread`);
      if (await visible(`chat-reply-${reply}`)) throw new Error("P3: it can be answered twice");
      await sleep(2500);
      await snap(`p3-conversa-${name}-respondida`);
      if (await visible("chat-back")) await click("chat-back");
      await sleep(400);
      report.steps.push(`P3: ${name} chat answered, effect in the save`);
    };
    if (await has("phone-app-chats", "the chats of the phone")) await click("phone-app-chats");
    await sleep(500);
    await answer(her.id, n, ask, 0, "particular");
    await answer(GROUP_CHAT, n + 1, talk, 1, "grupo");

    // The album, opened by its icon on the phone.
    if (await visible("phone-home")) { await click("phone-home"); await sleep(400); }
    await click("phone-app-album");
    await page.waitForSelector(tid("sheet-album"));
    await sleep(500);
    await closePopups();
    await snap("p3-album");
    if (await has("album-photo", "the photos of the album")) {
      // A computer shows two pages at a time, a phone one chapter: count them all, from the first.
      let photos = 0, closed = 0;
      const count = async () => { await sleep(900); photos += await page.locator(live("album-photo")).count(); closed += await page.locator(live("album-locked")).count(); };
      await click("album-chapter-0");
      await count();
      if (await visible("album-next")) for (let i = 0; i < 6 && (await page.locator(tid("album-next")).isEnabled()); i += 1) { await click("album-next"); await count(); }
      else for (let i = 1; await visible(`album-chapter-${i}`); i += 1) { await click(`album-chapter-${i}`); await count(); }
      await click(`album-chapter-${MEMORY_IDS.indexOf(game.memories[0].id) < 15 ? 0 : 1}`);
      await sleep(900);
      await snap("p3-album-fotos");
      if (photos !== game.memories.length || closed !== MEMORY_IDS.length - photos) throw new Error(`P3: ${photos} photos and ${closed} empty frames, the save has ${game.memories.length} of ${MEMORY_IDS.length}`);
      await page.locator(`${live("album-photo")}[data-memory="${game.memories[0].id}"]`).click();
      await page.waitForSelector(live("memory-view"));
      await snap("p3-foto");
      await page.keyboard.press("Escape");
      await sleep(400);
      report.steps.push(`P3: album with ${photos} photos and ${closed} empty frames`);
    }
    for (let i = 0; i < 3 && (await visible("sheet-close")); i += 1) { await click("sheet-close"); await sleep(400); }

    // The audition of the day inside the agency: nothing in the agency changes with it.
    if (!(await visible("sheet-phone"))) await click("phone-button");
    await click("phone-app-daily");
    await page.waitForSelector(tid("sheet-daily"));
    await sleep(500);
    await closePopups();
    const strip = (g) => JSON.stringify({ ...g, helpSeen: null }), quiet = strip(await saved());
    await winDaily("audicao-agencia");
    if (strip(await saved()) !== quiet) throw new Error("P3: the audition of the day changed the agency");
    await click("sheet-close");
    await page.waitForSelector(tid("sheet-daily"), { state: "detached" });
    report.steps.push("P3: audition of the day won inside the agency, agency untouched");

    // A new message and a new photo while the clock runs.
    const later = await saved();
    await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify({ ...later, phone: { ...later.phone, queue: [{ day: later.day, trigger: "lastPlace", from: her.id }] }, memories: later.memories.map((m, i) => (i === later.memories.length - 1 ? { ...m, seen: false } : m)) })]);
    // The game only writes when something changes, and the clock is stopped: the reload finds this one.
    await page.reload();
    await toHub();
    await closePopups();
    await click("speed-3").catch(() => {});
    if (await has("memory-pop", "the photo that just arrived")) await snap("p3-foto-nova");
    for (let i = 0; i < 40 && (await saved()).day <= later.day; i += 1) if (!(await handlePopups())) await sleep(250);
    // A one-time hint may come with the new day, and the message waits behind it.
    await closePopups();
    if (await has("phone-buzz", "the message that just arrived")) await snap("p3-mensagem-nova");
    await click("speed-0").catch(() => {});

    // The page of the audition, from a link, on a device that never opened the game.
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${URL}/daily`);
    await page.waitForSelector(tid("daily-page"));
    const puzzle = await winDaily("audicao-pagina");
    for (const l of ["pt", "en", LANG === "en" ? "en" : "pt"]) {
      await click(`daily-lang-${l}`);
      await page.waitForFunction((id) => document.querySelector(`[data-testid="${id}"]`)?.getAttribute("aria-pressed") === "true", `daily-lang-${l}`);
      if (!(await visible("daily-result"))) throw new Error("P3: changing the language lost the result");
    }
    await page.reload();
    await page.waitForSelector(tid("daily-result"));
    if (await visible("daily-how")) throw new Error("P3: the how-to came back after the first visit");
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
    await click("daily-copy");
    await sleep(300);
    const text = await page.evaluate(() => navigator.clipboard.readText());
    if (!text.includes("🟩🟨🟨\n🟩🟩🟩") || !text.includes("https://www.themonsterarchive.com/games/monster-stage/daily") || puzzle.candidates.some((p) => text.includes(p.name))) throw new Error(`P3: shared text ${JSON.stringify(text)}`);
    const [card] = await Promise.all([page.waitForEvent("download"), click("daily-share")]);
    const file = `${OUT}${PREFIX}${vp.name}-p3-imagem-${LANG === "en" ? "en" : "pt"}.png`;
    await card.saveAs(file);
    const size = readFileSync(file);
    if (size.readUInt32BE(16) !== 1080 || size.readUInt32BE(20) !== 1350) throw new Error("P3: the shared image is not 1080x1350");
    report.shots.push(file);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error("P3: /daily scrolls sideways");
    report.steps.push("P3: audition of the day won at /daily, language switched, text and image shared");
    if (missing.length) report.steps.push(`P3: NOT CHECKED, windows still missing: ${[...new Set(missing)].join(", ")}`);
  };
  if (P3_ONLY) { await packageThree(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }

  /* 0b. Package P4: the road to the debut --------------------------------- */
  const packageFour = async () => {
    const stubbed = [];
    /** True when the window of the Visual team is there. With --p4-stubs a missing one is played by the rules. */
    const there = async (id) => {
      if (await page.locator(live(id)).first().waitFor({ state: "visible", timeout: P4_STUBS ? 1500 : 8000 }).then(() => true, () => false)) return true;
      if (!P4_STUBS) throw new Error(`P4: no ${id}`);
      stubbed.push(id);
      return false;
    };
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const closeSheets = async () => { for (let i = 0; i < 4 && (await visible("sheet-close")); i += 1) { await click("sheet-close"); await sleep(400); } };
    /** Puts a save in the browser and opens the game on it. */
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
      if (game.step === "hub") { await toHub(); await closePopups(); }
    };
    const check = (ok, what) => { if (!ok) throw new Error(`P4: ${what}`); };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    const openRoad = async () => {
      // The windows of the road come back to it by themselves, a moment later: it may open under the click.
      for (let i = 0; i < 6 && !(await visible("sheet-road")); i += 1) {
        await closeSheets();
        await page.locator(`${live("road-button")}:visible`).first().click({ timeout: 2500 }).catch(() => {});
        await sleep(400);
      }
      await page.waitForSelector(live("sheet-road"));
      await sleep(500);
      await closePopups();
    };
    const next = async () => { if (await visible("studio-next")) { await click("studio-next"); await sleep(450); } };

    await page.goto(URL);
    await put(roadSave());
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await closePopups();
    await snap("p4-agencia");
    await openRoad();
    await snap("p4-caminho");
    await noScroll("the road");

    // Two videos: one filmed by hand, one left to the team after a reload in the middle.
    const ids = (await saved()).trainees.map((t) => t.id);
    const film = async (who, attr, auto) => {
      const before = await saved();
      await openRoad();
      if (!(await there("road-video"))) { await closeSheets(); await put(finishVideo(before, who, attr, autoTakes(planTakes(5)), 1)); return; }
      const start = async () => {
        await click("road-video");
        await there(`film-pick-${who}`);
        await click(`film-pick-${who}`);
        await sleep(450);
        await there(`film-idea-${attr}`);
        await click(`film-idea-${attr}`);
        await sleep(450);
      };
      await start();
      await snap(`p4-video-${auto ? "equipe" : "ideia"}`);
      if (auto) {
        await click("film-action");
        await sleep(1200);
        await page.reload();
        await toHub();
        check((await saved()).money === before.money && (await saved()).road.videos.length === before.road.videos.length, "a reload in the middle of the filming cost something");
        await openRoad();
        await start();
        await click("film-auto");
      }
      for (let i = 0, shots = 0; i < 160 && !(await visible("film-cover-1")); i += 1) {
        // Only while the camera rolls: after "cut" the button is still there, but off.
        const press = page.locator(`${live("film-press")}:enabled:visible`).first();
        if (await press.isVisible().catch(() => false)) { await sleep(1700); if (!shots) await snap("p4-video-tomada"); shots += 1; await press.click({ timeout: 1500 }).catch(() => {}); }
        else if (await visible("film-action")) await page.locator(live("film-action")).first().click({ timeout: 1500 }).catch(() => {});
        await sleep(200);
      }
      await click("film-cover-1");
      await snap(`p4-video-capas${auto ? "-equipe" : ""}`);
      await click("film-finish");
      await sleep(500);
      const after = await saved(), video = after.road.videos.find((v) => v.who.id === who);
      check(video && video.takes.length === 3 && video.cover === 1 && video.format === attr, "the video is not in the save");
      check(after.money === before.money - VIDEO.cost && after.trainees.find((t) => t.id === who).energy === 90 - VIDEO.energy, "price of the video");
      if (auto) check(video.takes.every((t) => t.mark === "good"), "the team films three good takes");
      await closeSheets();
    };
    const premiere = async (who, name) => {
      await put(later(await saved(), VIDEO.days));
      if (!(await there("premiere-close"))) await put(seePremiere(await saved(), who));
      else {
        await sleep(1500);
        await snap(`p4-estreia-${name}`);
        await noScroll("the premiere");
        await click("premiere-close");
        await sleep(600);
      }
      const s = await saved();
      check(s.road.videos.find((v) => v.who.id === who).out && !s.road.premieres.length && s.road.hype > 0, "the premiere");
    };
    await film(ids[0], "vocal", false);
    await premiere(ids[0], "1");
    await film(ids[1], "dance", true);
    await premiere(ids[1], "2");
    report.steps.push(`P4: two videos online, hype ${(await saved()).road.hype}`);

    // The names: the group, and the fan club once enough people are waiting.
    const name = async (door, what, color, rules) => {
      await openRoad();
      if (!(await there(door))) { await put(rules(await saved())); return; }
      await click(door);
      await page.waitForSelector(live("naming-input"));
      await sleep(500);
      await page.fill(live("naming-input"), what);
      if (color) await click(`naming-color-${color}`);
      await snap(`p4-nome-${color ? "fa-clube" : "grupo"}`);
      await click("naming-save");
      await sleep(500);
      await closeSheets();
    };
    await name("road-group", "Aurora Sete", null, (s) => nameGroup(s, "Aurora Sete"));
    check((await saved()).road.groupName === "Aurora Sete", "the name of the group");
    const waiting = await saved();
    await put({ ...waiting, road: { ...waiting.road, hype: 45, peak: 45 } });
    await name("road-fandom", "Farol", "mint", (s) => nameFandom(s, "Farol", "mint"));
    check((await saved()).road.fandom?.name === "Farol" && (await saved()).road.fandom.color === "mint", "the fan club");
    report.steps.push("P4: group and fan club named");

    // The song, from the studio to the first stage.
    const plan = { genre: "dance", theme: "dare", killing: "move", voices: [ids[2], ids[3], ids[4]], budget: "quick" }, rich = await saved();
    await openRoad();
    if (await there("road-song")) {
      await click("road-song");
      await there(`studio-genre-${plan.genre}`);
      await snap("p4-estudio-estilo");
      await click(`studio-genre-${plan.genre}`); await next();
      await click(`studio-theme-${plan.theme}`); await next();
      await click("studio-listen-1");
      await sleep(1600);
      await click("studio-demo-1");
      await snap("p4-estudio-base"); await next();
      for (const id of plan.voices) { await click(`studio-voice-${id}`); await sleep(250); }
      await click(`studio-killing-${plan.killing}`);
      await snap("p4-estudio-vozes"); await next();
      await click(`studio-budget-${plan.budget}`);
      await snap("p4-estudio-producao");
      check((await saved()).money === rich.money, "the studio charged before the recording");
      await click("studio-start");
      await sleep(700);
      await snap("p4-estudio-gravando");
      await closeSheets();
    } else await put(startSong(rich, { ...plan, seed: demoSeeds(rich, plan.genre, plan.theme)[1] }));
    const recording = await saved(), { song } = recording.road;
    check(song && song.genre === plan.genre && song.theme === plan.theme && song.killing === plan.killing && song.voices.join() === plan.voices.join(), `the plan of the song: ${JSON.stringify({ ...song, cast: 0 })}`);
    check(demoSeeds(rich, plan.genre, plan.theme).includes(song.seed) && recording.money === rich.money - songCost(rich, plan.budget), "demo or price of the song");
    await put(later(recording, SONG[plan.budget].days));
    await openRoad();
    if (await there("road-song")) {
      await click("road-song");
      await there("song-release");
      await snap("p4-musica-pronta");
      await click("song-release");
    } else await put({ ...(await saved()), step: "song-stage" });
    await page.waitForSelector(tid("song-stage"));
    await sleep(1300);
    await snap("p4-palco-entrada");
    await noScroll("the first stage");
    const sheet = songSheet(LANG, plan.genre, plan.theme, plan.killing), before = await saved();
    check((await page.textContent(tid("song-stage-words"))).includes(sheet.chorus[3]), "the killing line is not on the first stage");
    check((await page.getAttribute(tid("song-stage-killing"), "data-trainee-id")) === ids[4], "the killing part is not hers");
    await click("song-stage-later");
    await toHub();
    check((await saved()).road.song.out === undefined, "leaving the first stage released the song");
    await put({ ...(await saved()), step: "song-stage" });
    await click("song-stage-go");
    await stageReady();
    await snap("p4-palco-inicio");
    await click("stage-mode-auto");
    await click("stage-start");
    await songAt(2);
    await page.reload();
    await page.waitForSelector(tid("song-stage"));
    check((await saved()).money === before.money && !(await saved()).road.song.out, "a reload in the middle of the first stage cost something");
    await click("song-stage-go");
    await stageReady();
    await click("stage-mode-play");
    await click("stage-level-easy");
    await click("stage-start");
    const played = await playNotes(), on = () => page.locator(`${tid("stage-lyric")}[data-on="true"]`);
    await songAt(17.5);
    check((await on().textContent()) === sheet.chorus[0] && (await on().locator('[data-sung="true"]').count()) > 0, "the first line of the chorus is not on screen in time");
    await snap("p4-palco-refrao");
    await songAt(25);
    check((await on().getAttribute("data-killing")) === "true" && (await on().textContent()) === sheet.chorus[3], "the killing line is not on screen");
    await snap("p4-palco-killing");
    await page.waitForSelector(tid("song-back"), { timeout: 60000 });
    await sleep(3000);
    await snap("p4-musica-resultado");
    await noScroll("the result of the song");
    const out = await saved(), first = out.road.song.out;
    check(out.step === "song-result" && first && first.performance.mode === "play" && first.hype > 0 && first.chart >= 1, "the release is not in the save");
    check(first.performance.accuracy > 0.7, `the robot hit only ${first.performance.accuracy} at the first stage`);
    await there("song-share");
    await click("song-back");
    await toHub();
    report.steps.push(`P4: song released (${played.count} notes, accuracy ${first.performance.accuracy}, grade ${first.grade}, No. ${first.chart}, +${first.hype} hype)`);

    // The same song on the street: it is the first choice.
    await put(later(await saved(), 1));
    await click("tab-jobs");
    await closePopups();
    await click("street-open");
    await page.waitForSelector(tid("street-setup"));
    check((await page.getAttribute(tid("street-song-own"), "aria-pressed")) === "true", "our song is not chosen on the street");
    await click("street-best");
    await sleep(1000);
    await snap("p4-rua-escolha");
    await click("street-song-ballad");
    check((await page.getAttribute(tid("street-song-own"), "aria-pressed")) === "false" && (await page.getAttribute(tid("street-song-ballad"), "aria-pressed")) === "true", "another song on the street");
    await click("street-song-own");
    await click("street-start");
    await stageReady();
    await click("stage-mode-auto");
    await click("stage-start");
    await songAt(1.5);
    check((await page.textContent(tid("rhythm-stage"))).includes(sheet.title), "the title of our song is not on the street stage");
    await snap("p4-rua-palco");
    await click("stage-skip");
    await page.waitForSelector(`${tid("street-result")}:not([data-playing])`, { timeout: 20000 });
    await snap("p4-rua-resultado");
    check((await saved()).street.own === song.seed && (await page.textContent(tid("street-result"))).includes(sheet.title), "the street does not know it was our song");
    await click("street-done");
    await toHub();
    report.steps.push("P4: our song on the street");

    // The song before the judges, and the evaluation without it.
    const month = later(await saved(), 1);
    while (new Date(Date.UTC(2022, 9, 1) + (month.day + 1) * 864e5).getUTCDate() !== 1) Object.assign(month, later(month, 1));
    const judges = { ...month, step: "eval-setup" };
    await put(judges);
    await page.waitForSelector(tid("eval-stage-offer"));
    await sleep(500);
    await snap("p4-avaliacao-convite");
    await click("eval-stage-go");
    await page.waitForSelector(tid("eval-stage-setup"));
    await click("eval-stage-song-hiphop");
    await click("eval-stage-best");
    await sleep(1000);
    await snap("p4-avaliacao-escolha");
    await noScroll("the song before the judges");
    await click("eval-stage-start");
    await stageReady();
    await click("stage-mode-auto");
    await click("stage-start");
    await songAt(3);
    await snap("p4-avaliacao-palco");
    await click("stage-skip");
    await page.waitForSelector(`${tid("eval-stage-offer")}[data-done="true"]`);
    await snap("p4-avaliacao-cantada");
    check(!(await saved()).evals.length, "the evaluation happened before the scores");
    await click("eval-begin");
    await page.waitForSelector(tid("eval-result"));
    await click("eval-skip");
    await sleep(1500);
    await snap("p4-avaliacao-notas");
    const sung = (await saved()).evals[0].stage;
    check(sung && sung.trio.length === 3 && sung.song === "hiphop" && sung.performance.mode === "auto", "the song before the judges is not in the save");
    await put(judges);
    await click("eval-stage-skip");
    await page.waitForSelector(tid("eval-result"));
    check((await saved()).evals[0].stage === undefined, "skipping the song left one in the save");
    report.steps.push(`P4: song before the judges (grade ${sung.grade}), and an evaluation without it`);
    if (stubbed.length) report.steps.push(`P4: NOT CHECKED, played by the rules: ${[...new Set(stubbed)].join(", ")}`);
  };
  if (P4_ONLY) { await packageFour(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }

  /* 5g. Package P5: the story of Fase 1 and the final evaluation ----------- */
  const packageFive = async () => {
    const skipped = [], check = (ok, what) => { if (!ok) throw new Error(`P5: ${what}`); };
    /** Is it there? With --p5-stubs a missing piece is listed; without it, it is an error. */
    const there = async (id, timeout = 4000) => {
      const ok = await page.waitForSelector(`${live(id)}:visible`, { timeout }).then(() => true, () => false);
      if (!ok) { check(P5_STUBS, `${id} is not on screen`); skipped.push(id); }
      return ok;
    };
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
    };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    /** The clock of the agency runs until something else is on screen. */
    const waitScreen = async (id) => {
      holdScenes = true;
      await page.waitForSelector(tid("hub"));
      await closePopups();
      for (let i = 0; i < 240 && !(await visible(id)); i += 1) {
        if (await visible("speed-3")) { if ((await page.getAttribute(tid("speed-3"), "aria-pressed").catch(() => "true")) !== "true") await click("speed-3").catch(() => {}); }
        if (!(await visible(id))) await handlePopups();
        await sleep(250);
      }
      await page.waitForSelector(tid(id));
      await sleep(900);
    };
    const step5 = async () => (await saved()).step;
    /** The first time on a screen, Han Seol explains it: read and close. */
    const readHint = async (id, name) => {
      if (!(await page.waitForSelector(`${tid("help-hint")}:visible`, { timeout: 2500 }).then(() => true, () => false))) { check(P5_STUBS || (await saved()).helpSeen.includes(id), `no hint for ${id}`); return; }
      if (name) await snap(name);
      await click("help-hint-close");
      await sleep(500);
    };
    /** The scores come one by one: tap the first ones, skip the rest, and the button is there at the end. */
    const throughResult = async (name) => {
      for (let i = 0; i < 4 && (await visible("final-reveal-next")); i += 1) { await click("final-reveal-next").catch(() => {}); await sleep(700); }
      if (name) await snap(`${name}-revelando`);
      if (await visible("final-skip")) await click("final-skip").catch(() => {});
      await page.waitForSelector(`${live("final-result-next")}:visible`);
      await sleep(2500);
      if (name) { await snap(name); await noScroll(name); }
      for (let i = 0; i < 40 && (await visible("final-result")); i += 1) { await page.locator(`${live("final-result-next")}:visible:enabled`).first().click({ timeout: 1500 }).catch(() => {}); await sleep(300); }
    };

    await page.goto(URL);
    await put(storyAgency({ day: 182, song: null, videos: 2, evals: 3 }));
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await page.waitForSelector(tid("hub"));
    await closePopups();
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await click("tab-goals");
    const missing = await page.locator(`${tid("goal-final-missing")}:visible li`).count();
    check(missing === 3 && (await page.locator(`${tid("goal-final")}:visible`).getAttribute("data-done")) === "false", `the final goal lists ${missing} things missing, not 3`);
    await page.locator(`${tid("goal-final")}:visible`).scrollIntoViewIfNeeded();
    await snap("p5-metas-faltando");

    // 2 April, by the clock: blossoms. A reload before the end asks again, and costs nothing.
    await waitScreen("p1-scene");
    const before = await saved(), title = getSceneText(LANG, "blossoms");
    check(before.plot.now.id === "blossoms", `the scene is ${before.plot.now.id}`);
    await answerScene(0, async (moment) => { if (moment === "line") { await snap("p5-cena-fala"); await noScroll("the scene"); } if (moment === "after") return "stop"; return null; });
    await page.reload();
    await page.waitForSelector(tid("p1-scene"));
    check(JSON.stringify((await saved()).trainees) === JSON.stringify(before.trainees) && !(await saved()).plot.done.length, "a reload in the middle of the scene changed the save");
    await answerScene(0, async (moment) => {
      if (moment === "choice") {
        const text = await page.textContent(tid("p1-scene"));
        check(title.choices.every((c) => text.includes(c.label) && text.includes(c.hint)), "a button does not say what it does");
        await snap("p5-cena-escolha");
        await noScroll("the choice");
      }
      if (moment === "after") await snap("p5-cena-desfecho");
    });
    await page.waitForSelector(tid("hub"));
    const after = await saved();
    check(after.plot.done[0].id === "blossoms" && after.plot.done[0].choice === 0 && after.trainees[0].mood === Math.min(100, before.trainees[0].mood + 10) && after.memories.some((m) => m.id === "blossoms"), "the effect of the walk");
    report.steps.push("P5: dated scene answered, reload in the middle without cost");

    // The news of the day, watched with them.
    const news = storyAgency({ day: 240 });
    const known = BM_NEWS.filter((n) => !n.inScene && dayOf(n.date) < 240).slice(-2).reverse();
    news.plot.news = known.map((n, i) => ({ id: n.id, day: dayOf(n.date), seen: i > 0 }));
    news.plot.done = after.plot.done;
    await put(news);
    await page.waitForSelector(tid("hub"));
    await closePopups();
    check((await page.locator(`${tid("open-news")}:visible`).first().getAttribute("data-new")) === "1", "the fresh news is not counted");
    await click("open-news");
    await page.waitForSelector(tid("sheet-news"));
    await sleep(1200);
    await snap("p5-noticia");
    await noScroll("the news");
    await there("news-item");
    // They watch it together, line by line; it is paid at the last one.
    for (let i = 0; i < 8 && !(await saved()).plot.news.every((n) => n.seen); i += 1) { await click("news-next"); await sleep(500); }
    await sleep(700);
    await snap("p5-noticia-assistida");
    const watched = await saved();
    check(watched.plot.news.every((n) => n.seen) && watched.trainees[0].mood === news.trainees[0].mood + 2, `the news: seen ${watched.plot.news.map((n) => n.seen)}, mood ${watched.trainees[0].mood}`);
    // And what the group does about it: once, kept in the save.
    await click("news-next");
    await there("news-ideas");
    await sleep(900);
    await snap("p5-noticia-ideias");
    await noScroll("the ideas after the news");
    await click("news-idea-0");
    await there("news-idea-after");
    await sleep(900);
    await snap("p5-noticia-resposta");
    check((await saved()).plot.news.some((n) => n.choice === 0), "the answer to the news was not kept");
    await closeSheet("news");
    await closePopups();
    await click("open-diary");
    await page.waitForSelector(tid("sheet-diary"));
    await sleep(700);
    check((await page.textContent(tid("sheet-diary"))).includes(title.title), "the scene is not in the diary");
    await there("diary-scene");
    await snap("p5-diario");
    await closeSheet("diary");
    report.steps.push("P5: news watched, diary");

    // An event of living together that only Fase 1 has.
    const [t, o] = news.trainees, event = storyAgency({ day: 240 });
    await put({ ...event, event: { id: "pinkLaundry", traineeId: t.id, otherId: o.id, day: 240 } });
    await page.waitForSelector(tid("event-modal"));
    await sleep(700);
    await snap("p5-evento");
    await click("event-choice-b");
    await sleep(400);
    await snap("p5-evento-depois");
    for (let i = 0; i < 20 && (await visible("event-next")); i += 1) { await click("event-next"); await sleep(150); }
    await sleep(500);
    check(!(await saved()).event && (await saved()).money === event.money - 1_000_000, "the effect of the event");
    report.steps.push("P5: Phase 1 event");

    // The eve, and the night. One of them is away on a job.
    const eve = storyAgency({ day: FINAL_DAY - 1, team: 8 });
    eve.trainees[4].activity = { kind: "job", jobId: "p5" };
    eve.activeJobs = [{ id: "p5", kind: "dancer", rank: "B", client: 1, traineeId: eve.trainees[4].id, days: 9, endDay: FINAL_DAY + 5, pay: 2_000_000, fame: 1, fans: 5, need: null, expiresDay: FINAL_DAY }];
    await put(eve);
    await page.waitForSelector(tid("hub"));
    await closePopups();
    check((await page.locator(`${tid("week-strip-day")}[data-offset="1"]:visible`).first().getAttribute("data-markers")).startsWith("final"), "the night is not on the 7-day strip");
    await click("tab-goals");
    check((await page.locator(`${tid("goal-final")}:visible`).getAttribute("data-ready")) === "true", "the final goal is not ready");
    await page.locator(`${tid("goal-final")}:visible`).scrollIntoViewIfNeeded();
    await snap("p5-vespera");
    await waitScreen("p1-scene");
    check((await saved()).plot.now.id === "finalEvaluation", "the scene of the final evaluation");
    await answerScene(0, async (moment) => { if (moment === "line") await snap("p5-noite-cena"); });
    await page.waitForSelector(tid("final-setup"));
    await sleep(1200);
    await readHint("finalSetup", "p5-final-dica");
    await snap("p5-final-sozinhas");
    await noScroll("the final evaluation");
    const rows = page.locator(`${tid("final-trainee")}:visible`), away = page.locator(`${tid("final-trainee")}[data-trainee-id="${eve.trainees[4].id}"]`);
    check((await rows.count()) === 8, "not everybody is in the final evaluation");
    await away.scrollIntoViewIfNeeded();
    await away.locator(tid("final-type-free")).click();
    await sleep(700);
    check((await page.getAttribute(tid("final-soloist"), "data-trainee-id")) === eve.trainees[4].id, "the one who came from her job is not in the light");
    await snap("p5-final-veio-do-trabalho");
    await click("final-act-song");
    await sleep(700);
    await snap("p5-final-musica");
    await noScroll("the song of the final evaluation");
    await click("final-part-killing");
    await click(`final-sing-${eve.trainees[5].id}`);
    await sleep(300);
    check((await page.getAttribute(tid("final-part-killing"), "data-trainee-id")) === eve.trainees[5].id, "the killing part did not change hands");
    await click("final-strongest").catch(() => {});
    await sleep(300);
    await click("final-recorded").catch(() => {});
    const night = await saved();
    await click("final-go");
    await stageReady();
    await snap("p5-final-palco");
    await click("stage-mode-auto");
    await click("stage-start");
    await songAt(2);
    await snap("p5-final-cantando");
    await page.reload();
    await page.waitForSelector(tid("final-setup"));
    check((await step5()) === "final-setup" && JSON.stringify((await saved()).trainees) === JSON.stringify(night.trainees), "a reload in the middle of the song cost something");
    await sleep(800);
    await click("final-auto");
    await page.waitForSelector(tid("final-result"));
    const result = (await saved()).plot.finals[0];
    check((await page.getAttribute(tid("final-result"), "data-passed")) === "true" && result.passed && result.entries.length === 8 && result.song.performance.mode === "auto", `the result: ${JSON.stringify({ ...result, entries: 0 })}`);
    await throughResult("p5-final-resultado");
    await page.waitForSelector(tid("final-lineup"));
    await sleep(1200);
    await readHint("finalLineup", "p5-escalacao-dica");
    await snap("p5-escalacao");
    if (await there("lineup-suggest")) await click("lineup-suggest");
    await sleep(500);
    check((await page.locator('[data-testid^="position-"]').count()) === 7, "seven positions");
    await snap("p5-escalacao-completa");
    await noScroll("the lineup");
    await click("lineup-confirm");
    // The window may ask once more: it is for good.
    for (let i = 0; i < 8 && !(await visible("p1-scene")); i += 1) { await sleep(500); if (await visible("lineup-confirm-yes")) await click("lineup-confirm-yes"); else if (i === 3 && (await visible("lineup-confirm"))) await click("lineup-confirm"); }
    await page.waitForSelector(tid("p1-scene"));
    check((await saved()).plot.now.id === "finalPassed", "the last scene");
    await answerScene(0, async (moment) => { if (moment === "line") await snap("p5-aprovadas"); });
    await page.waitForSelector(tid("phase1-done"));
    await sleep(2000);
    await snap("p5-fim-da-fase");
    await noScroll("the end of the Fase");
    await there("phase1-done-share");
    await click("phase1-done-keep");
    await page.waitForSelector(tid("hub"));
    await closePopups();
    const debut = await saved();
    check(debut.plot.debut.cast.length === 7 && new Set(debut.lineup).size === 7 && debut.phase === 1 && debut.memories.some((m) => m.id === "ourSeven") && debut.memories.some((m) => m.id === "finalNight"), "the debut is not in the save");
    check(debut.trainees.find((x) => x.id === eve.trainees[4].id).activity.kind === "job", "the job of the one who came back was lost");
    await click("tab-goals");
    check((await page.locator(`${tid("goal-final")}:visible`).getAttribute("data-done")) === "true", "the final goal is not done");
    await page.locator(`${tid("goal-final")}:visible`).scrollIntoViewIfNeeded();
    await snap("p5-metas-debut");
    await click("tab-auditions");
    check(await page.locator(`${tid("audition-open-global")}:visible`).isEnabled(), "the global audition is still closed");
    await page.locator(`${tid("audition-open-global")}:visible`).scrollIntoViewIfNeeded();
    await snap("p5-audicao-global");
    report.steps.push(`P5: final evaluation ${result.average} (${result.grade}), seven chosen, debut on day ${debut.plot.debut.date}`);

    // Something is missing on the night: it moves to 31 December, and two days to breathe.
    await put(storyAgency({ day: FINAL_DAY - 1, song: "ready" }));
    await waitScreen("p1-scene");
    check((await saved()).plot.now.id === "finalPostponed" && (await saved()).plot.now.reason === "song", "the reason of the postponed night");
    await answerScene(1, async (moment) => { if (moment !== "after") await snap(`p5-adiada-${moment}`); });
    await page.waitForSelector(tid("hub"));
    await closePopups();
    check((await saved()).plot.restUntil === FINAL_DAY + 2, "the two days off");
    await click("tab-goals");
    await page.locator(`${tid("goal-final")}:visible`).scrollIntoViewIfNeeded();
    await snap("p5-adiada-metas");
    // Everything ready, and not enough training.
    await put({ ...storyAgency({ day: FINAL_DAY, level: 60 }), step: "final-setup" });
    await page.waitForSelector(tid("final-setup"));
    await sleep(800);
    await click("final-auto");
    await page.waitForSelector(tid("final-result"));
    check((await page.getAttribute(tid("final-result"), "data-passed")) === "false", "a low average passed");
    await throughResult("p5-reprovadas");
    await page.waitForSelector(tid("p1-scene"));
    check((await saved()).plot.now.reason === "grade", "the reason of the low average");
    await answerScene(0);
    await page.waitForSelector(tid("hub"));
    check((await saved()).plot.intensiveUntil === FINAL_DAY + 30, "the month of extra training");
    report.steps.push("P5: postponed for a missing goal and for a low average");
    if (skipped.length) report.steps.push(`P5: NOT CHECKED, still provisional: ${[...new Set(skipped)].join(", ")}`);
  };
  const closeSheet = async (id) => { for (let i = 0; i < 6 && (await visible(`sheet-${id}`)); i += 1) { if (await visible("sheet-close")) await click("sheet-close").catch(() => {}); else await page.keyboard.press("Escape"); await sleep(500); } };
  /* 5h. Package P6: the guide and the opinion card ------------------------- */
  const packageSix = async () => {
    const check = (ok, what) => { if (!ok) throw new Error(`P6: ${what}`); };
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
    };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    await page.goto(URL);
    await page.waitForSelector(tid("monster-stage"));
    const topic = () => page.getAttribute(tid("guide-page"), "data-topic");

    const g = storyAgency({ day: 240 });
    await put({ ...g, helpSeen: g.helpSeen.filter((h) => h !== "guide") });
    await page.waitForSelector(tid("hub"));
    // The hint that says where the guide is, once.
    await page.waitForSelector(`${tid("help-hint")}[data-hint="guide"]`);
    await snap("p6-dica-do-guia");
    await click("help-hint-close");
    await closePopups();
    await click("open-guide");
    await page.waitForSelector(tid("sheet-guide"));
    await sleep(1300);
    check((await topic()) === "time" && (await saved()).helpSeen.includes("guide:time"), "the first page was not read");
    await snap("p6-guia");
    await noScroll("the guide");
    await click("guide-chapter-road");
    await sleep(1300);
    check((await topic()) === "hype" && (await page.getAttribute(tid("guide-page"), "data-open")) === "true", "the chapter of the road");
    await snap("p6-guia-expectativa");
    await click("guide-next");
    await sleep(700);
    check((await topic()) === "videos", "the next page");
    await click("guide-chapter-stories");
    await sleep(500);
    await click("guide-topic-album");
    await sleep(700);
    await click("guide-go");
    await page.waitForSelector(tid("sheet-album"));
    await closeSheet("album");
    await click("open-guide");
    await page.waitForSelector(tid("sheet-guide"));
    await click("guide-chapter-agency");
    await sleep(500);
    await click("guide-go");
    await page.waitForSelector(`${tid("hub-panel")}[data-tab="jobs"]`);
    check(!(await visible("sheet-guide")) || (await sleep(500), !(await visible("sheet-guide"))), "the guide stayed open over the tab");
    // The first days: the road is still closed and says when it opens.
    await put({ ...g, day: 9, phase: undefined, phaseDone: false, plot: undefined, road: undefined, evals: [], building: undefined, staff: undefined });
    await page.waitForSelector(tid("hub"));
    await closePopups();
    await click("open-guide");
    await click("guide-chapter-road");
    await sleep(900);
    check((await page.getAttribute(tid("guide-page"), "data-open")) === "false" && (await visible("guide-locked")) && !(await visible("guide-go")), "a closed topic looks open");
    check(!(await saved()).helpSeen.includes("guide:hype"), "a closed topic was marked as read");
    await snap("p6-guia-fechado");
    await closeSheet("guide");
    report.steps.push("P6: guide read, closed topic, show me to a window and to a tab");

    await put(g);
    await page.waitForSelector(tid("hub"));
    await closePopups();
    const before = JSON.stringify(await saved());
    await click("topbar-settings");
    await click("settings-feedback");
    await page.waitForSelector(tid("sheet-feedback"));
    await sleep(900);
    await snap("p6-opiniao-vazia");
    await noScroll("the opinion card");
    check(await page.locator(`${tid("feedback-copy")}:visible`).isDisabled(), "an empty opinion can be copied");
    await click("feedback-fun-4");
    await click("feedback-level-right");
    await click("feedback-trouble-odd");
    await click("feedback-loved-stage");
    await page.fill(tid("feedback-note"), "Gostei do Palco");
    await sleep(400);
    await snap("p6-opiniao");
    const letter = await page.inputValue(tid("feedback-letter"));
    check(letter.includes("4/5") && letter.includes("Gostei do Palco") && !letter.includes(g.agencyName) && !letter.includes(g.managerName), `the letter: ${letter}`);
    await click("feedback-copy");
    await sleep(500);
    check((await page.evaluate(() => navigator.clipboard.readText())) === letter, "the copied text is not the letter");
    await snap("p6-opiniao-copiada");
    await closeSheet("feedback");
    check(JSON.stringify(await saved()) === before, "the opinion changed the game");
    report.steps.push("P6: opinion card copied");

    // The end of Fase 0, with everybody on the hill.
    await put({ ...g, day: 91, phase: undefined, phaseDone: true, plot: undefined, road: undefined, evals: [], building: undefined, staff: undefined, step: "phase-done" });
    await page.waitForSelector(tid("phase-done"));
    await sleep(1500);
    await snap("p6-fase-0-concluida");
    await noScroll("the end of Fase 0");
    await click("phase1-start");
    await page.waitForSelector(`${tid("hub")}, ${tid("p1-scene")}`);
    check((await saved()).phase === 1, "Fase 1 did not start");
    report.steps.push("P6: end of Fase 0");
  };
  /* 5i. Fase 2, package 1: concept, single, rehearsal ----------------------- */
  const debutPackage = async () => {
    const check = (ok, what) => { if (!ok) throw new Error(`F2P1: ${what}`); }, stubbed = [];
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
      await toHub();
      await closePopups();
    };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    const there = async (id) => {
      if (await page.locator(live(id)).first().waitFor({ state: "visible", timeout: F2P1_STUBS ? 2500 : 8000 }).then(() => true, () => false)) return true;
      check(F2P1_STUBS, `no ${id}`);
      stubbed.push(id);
      return false;
    };
    const room = async () => {
      await page.locator(`${live("road-button")}:visible`).first().click();
      await page.waitForSelector(live("sheet-debut"));
      await sleep(700);
      await closePopups();
    };
    // The cards sway on their pins: there is no moment of rest to wait for.
    const piece = (id) => page.locator(live(`debut-piece-${id}`)).first().click({ force: true });
    const badge = () => page.getAttribute(tid("road-button"), "data-ready");

    await page.goto(URL);
    const first = debutAgency();
    await put({ ...first, helpSeen: first.helpSeen.filter((h) => h !== "debut") });
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await closePopups();
    check((await badge()) === "true" && (await page.getAttribute(tid("road-button"), "data-opens")) === "debut", "the road does not lead to the room of the debut");
    await snap("f2-agencia");
    await click("tab-goals");
    await page.locator(`${tid("goals-debut")}:visible`).scrollIntoViewIfNeeded();
    check((await page.locator(`${tid("goal-debut-concept")}:visible`).getAttribute("data-done")) !== "true", "the concept is done before it was chosen");
    await snap("f2-metas");
    await room();
    check(report.hints.includes("debut"), "no first-time hint in the room");
    await snap("f2-parede");
    await noScroll("the room");

    // The concept: look at two, choose one, change your mind.
    let s = await saved();
    if (await there("debut-piece-concept")) {
      await piece("concept");
      await there(`debut-concept-${CONCEPTS[1]}`);
      for (const id of [CONCEPTS[1], CONCEPTS[3]]) { await click(`debut-concept-${id}`); await sleep(900); await snap(`f2-conceito-${id}`); }
      await noScroll("the concepts");
      check(!debutWork(await saved()).concept, "looking at a concept chose it");
      await click("debut-concept-choose");
      await sleep(900);
      check(debutWork(await saved()).concept === CONCEPTS[3], "the concept is not in the save");
      check((await saved()).money === s.money, "the concept cost something");
    } else await put(chooseConcept(s, CONCEPTS[3]));

    // The single: nothing is paid before the last button.
    s = await saved();
    const concept = debutWork(s).concept, demos = singleDemos(s, concept);
    await put(s);
    await room();
    await piece("single");
    if (await there("debut-demo-dance")) {
      await sleep(700);
      await snap("f2-single-demos");
      await noScroll("the demos");
      await click("debut-listen-hiphop");
      await sleep(1500);
      await snap("f2-single-ouvindo");
      await click("debut-demo-dance");
      await click("debut-next");
      await there("debut-suggest");
      await sleep(600);
      await snap("f2-single-partes");
      // One part by hand, the rest by the suggestion.
      const her = s.trainees[2].id;
      await click("debut-part-rap");
      await click(`debut-singer-${her}`);
      check((await page.getAttribute(live("debut-part-rap"), "data-trainee-id")) === her, "the part was not given");
      await click("debut-suggest");
      await sleep(700);
      const voices = suggestVoices(s);
      for (const p of PARTS) check((await page.getAttribute(live(`debut-part-${p}`), "data-trainee-id")) === voices.parts[p], `the suggestion for ${p}`);
      for (const e of EXTRAS) check((await page.getAttribute(live(`debut-extra-${e}`), "data-trainee-id")) === voices.extras[e], `the suggestion for ${e}`);
      await snap("f2-single-partes-cheias");
      await noScroll("the parts");
      await click("debut-next");
      await there("debut-budget-full");
      await click("debut-budget-full");
      await sleep(600);
      await snap("f2-single-orcamento");
      await noScroll("the budget");
      check((await saved()).money === s.money, "something was paid before the end");
      await click("debut-record");
      await sleep(900);
    } else await put(startSingle(s, { style: "dance", voices: suggestVoices(s), budget: "full" }));
    let g = await saved();
    check(g.money === s.money - singleCost(s, "full") && debutWork(g).single?.style === "dance" && debutWork(g).single.seed === demos.find((d) => d.style === "dance").seed, "the single in the save");
    await snap("f2-gravando");
    await put(g);
    check((await saved()).money === g.money, "a reload paid again");
    // The music video (package 2) can be filmed over the guide track: that is all the badge may be calling for.
    check(((await badge()) === "true") === Boolean(debutTodo(g)) && [null, "shoot"].includes(debutTodo(g)), "the badge calls for something else while they record");
    report.steps.push(`F2P1: concept ${concept}, single recorded (${singleCost(s, "full") / 1e6} M)`);

    // The recording ends by itself.
    await put(later(g, debutWork(g).single.readyDay - g.day - 1));
    check((await page.locator(`${tid("week-strip")} [data-markers*="single"]:visible`).count()) > 0, "the week does not show the day of the single");
    await snap("f2-semana-do-single");
    await put(later(g, debutWork(g).single.readyDay - g.day));
    g = await saved();
    check((await badge()) === "true", "no badge for the rehearsal");
    await room();
    await snap("f2-parede-pronta");
    await click("debut-rehearse");
    await page.waitForSelector(live("rehearsal-go"));
    await sleep(900);
    await snap("f2-ensaio");
    await noScroll("the rehearsal");
    check((await page.locator(`${tid("rehearsal-singer")}:visible`).count()) === 7, "not all seven are on the list");

    const { single } = debutWork(g), song = buildSong(single.style, single.seed, "single", concept), sheet = singleSheet(LANG, concept, single.style);
    const nameOf = (part) => g.trainees.find((t) => t.id === single.voices.parts[part]).name;
    await click("rehearsal-go");
    await stageReady();
    await snap("f2-palco-inicio");
    await click("stage-mode-play");
    await click("stage-level-easy");
    await click("stage-start");
    await songAt(1);
    await page.reload();
    await toHub();
    check(JSON.stringify((await saved()).trainees) === JSON.stringify(g.trainees) && !debutWork(await saved()).rehearsals.length, "a reload in the middle of the rehearsal cost something");
    await room();
    await click("debut-rehearse");
    await page.waitForSelector(live("rehearsal-go"));
    await sleep(500);
    await click("rehearsal-go");
    await stageReady();
    await click("stage-start");
    let played = await playNotes();
    let paused = false;
    for (const x of song.sections) {
      const part = PART_OF[x.id], at = x.lines?.at(-1) ?? x;
      await songAt(at.start + Math.min(0.6, (at.end - at.start) / 2));
      const front = await page.evaluate(() => window.__msStage.names());
      if (part) {
        check(nameOf(part).startsWith(front[1]) || front[1].includes(nameOf(part).split(" ").at(-1)), `${x.id}: ${front} in front, and ${nameOf(part)} sings`);
        const words = await page.locator(`${tid("stage-lyric")}[data-on="true"]`).textContent();
        check(words === sheet.lines[part].at(-1), `${x.id}: "${words}" on the screen`);
      }
      if (["verse", "rap", "killing"].includes(x.id)) await snap(`f2-palco-${x.id}`);
      // Esc pauses, and does not leave the room.
      if (x.id === "pre" && !paused) {
        paused = true;
        played.stop();
        await page.keyboard.press("Escape");
        await page.waitForSelector(live("stage-resume"));
        await snap("f2-palco-pausa");
        await click("stage-resume");
        played = await playNotes();
      }
    }
    await page.waitForSelector(live("rehearsal-result"), { timeout: 60000 });
    await sleep(2600);
    await snap("f2-resultado");
    await noScroll("the result");
    let after = await saved(), last = debutWork(after).rehearsals[0];
    check(last.counted && last.performance.mode === "play" && last.score === rehearse(g, last.performance).debutRoom.best.score, "the rehearsal in the save");
    check((await page.getAttribute(live("rehearsal-result"), "data-score")) === String(last.score), "another score on the screen");
    const values = await page.locator(`[data-testid^="rehearsal-piece-"]`).evaluateAll((all) => all.map((e) => Number(e.dataset.value)));
    check(values.reduce((a, b) => a + b, 0) === last.score, `the pieces ${values} are not the score ${last.score}`);
    check(after.trainees.filter((t) => t.energy === 90 - REHEARSAL.energy).length === 7, "the energy of the rehearsal");
    check(last.performance.accuracy > 0.65, `the robot hit only ${last.performance.accuracy}`);
    report.steps.push(`F2P1: rehearsal played (accuracy ${last.performance.accuracy}, score ${last.score}, ${last.grade})`);

    // Again, for fun: the automatic mode, and nothing is spent.
    await click("rehearsal-again");
    await page.waitForSelector(live("rehearsal-go"));
    await sleep(600);
    check((await page.getAttribute(live("rehearsal-status"), "data-gain")) === "false", "it counts twice on the same day");
    await click("rehearsal-go");
    await stageReady();
    await click("stage-mode-auto");
    await click("stage-start");
    await page.waitForSelector(live("rehearsal-result"), { timeout: 120000 });
    await sleep(2200);
    await snap("f2-resultado-automatico");
    const again = await saved();
    check(debutWork(again).rehearsals.length === 2 && !debutWork(again).rehearsals[0].counted && again.trainees.every((t, i) => t.energy === after.trainees[i].energy), "the second rehearsal took something");
    check(debutWork(again).best.score >= last.score, "the best score was lost");
    await click("rehearsal-done");
    await sleep(700);
    check(await visible("debut-piece-concept"), "the end of the rehearsal does not go back to the wall");
    await click("sheet-close");
    await sleep(500);
    await click("tab-goals");
    await page.locator(`${tid("goals-debut")}:visible`).scrollIntoViewIfNeeded();
    await snap("f2-metas-fim");
    report.steps.push("F2P1: second rehearsal in the automatic mode, for fun");
    if (stubbed.length) report.steps.push(`F2P1: NOT CHECKED, played by the rules: ${[...new Set(stubbed)].join(", ")}`);
  };
  /* 5j. Fase 2, package 2: the music video and the countdown ------------------ */
  const debutPackageTwo = async () => {
    const check = (ok, what) => { if (!ok) throw new Error(`F2P2: ${what}`); }, stubbed = [];
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
      await toHub();
      await closePopups();
    };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    const there = async (id, ms = 8000) => {
      if (await page.locator(live(id)).first().waitFor({ state: "visible", timeout: F2P2_STUBS ? 2500 : ms }).then(() => true, () => false)) return true;
      check(F2P2_STUBS, `no ${id}`);
      stubbed.push(id);
      return false;
    };
    const room = async () => { await page.locator(`${live("road-button")}:visible`).first().click(); await page.waitForSelector(live("sheet-debut")); await sleep(700); await closePopups(); };
    const piece = async (id) => { await page.locator(live(`debut-piece-${id}`)).first().click({ force: true }); await sleep(900); await closePopups(); };
    const badge = () => page.getAttribute(tid("road-button"), "data-ready");
    const strip = (kind) => page.locator(`${tid("week-strip")} [data-markers*="${kind}"]:visible`).count();

    await page.goto(URL);
    const first = debutAgency({ at: "ready" });
    await put({ ...first, helpSeen: first.helpSeen.filter((h) => h !== "debut") });
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await closePopups();
    check((await badge()) === "true", "no badge for the shoot");
    await click("tab-goals");
    await page.locator(`${tid("goals-debut")}:visible`).scrollIntoViewIfNeeded();
    for (const id of ["video", "countdown"]) check((await page.locator(`${tid(`goal-debut-${id}`)}:visible`).getAttribute("data-done")) !== "true", `${id} is done before it started`);
    await snap("f22-metas");

    // The plan: the suggestion, and one change by hand.
    let s = await saved();
    await room();
    await snap("f22-parede");
    await noScroll("the wall");
    await piece("video");
    const plan = suggestScenes(s), other = CAMERAS.find((c) => c !== plan[3].camera);
    if (await there("mv-suggest")) {
      await snap("f22-plano-vazio");
      const planIt = async () => {
        await click("mv-suggest");
        await sleep(900);
        await click("mv-scene-4");
        await sleep(500);
        await click(`mv-camera-${other}`);
        await sleep(400);
      };
      await planIt();
      await snap("f22-plano-cena-4");
      await noScroll("the plan");
      await click("mv-next");
      await sleep(900);
      await snap("f22-filmagem");
      await noScroll("the set");
      // A reload in the middle of a take costs nothing: the plan starts again.
      await click("mv-shoot");
      await sleep(1200);
      await page.reload();
      await toHub();
      await closePopups();
      check(JSON.stringify((await saved()).trainees) === JSON.stringify(s.trainees) && (await saved()).money === s.money && !debutWork(await saved()).video, "a reload in the middle of the shoot cost something");
      await room();
      await piece("video");
      await there("mv-suggest");
      await planIt();
      await click("mv-next");
      await sleep(900);
      // The first take by hand: the robot presses on the first frame where the button says "now".
      await page.evaluate((sel) => {
        const look = () => { const b = document.querySelector(sel); if (b?.dataset.go === "1") { b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, isPrimary: true })); return; } requestAnimationFrame(look); };
        look();
      }, live("mv-press"));
      await click("mv-shoot");
      await sleep(1200);
      await snap("f22-tomada");
      // Its "cut", and the other three are for the crew.
      await page.waitForSelector(`${live("mv-set")}[data-phase="cut"]`, { timeout: 9000 });
      await sleep(900);
      await snap("f22-corta");
      for (let i = 0; i < 40 && !(await visible("mv-slot-opening")); i += 1) {
        const id = (await visible("mv-auto")) ? "mv-auto" : "mv-next";
        await page.locator(`${live(id)}:visible`).first().click({ timeout: 1500 }).catch(() => {});
        await sleep(700);
      }
      await there("mv-slot-opening");
      await sleep(700);
      await snap("f22-montagem");
      await noScroll("the editing table");
      const order = () => Promise.all(MOMENTS.map((x) => page.getAttribute(live(`mv-slot-${x}`), "data-scene"))), was = await order();
      check(new Set(was).size === 4, `the slots have ${was}`);
      await click("mv-slot-opening");
      await sleep(300);
      await click("mv-slot-bridge");
      await sleep(700);
      const swapped = await order();
      check(swapped[0] === was[2] && swapped[2] === was[0], `two taps do not swap the scenes: ${was} > ${swapped}`);
      await click("mv-slot-opening");
      await sleep(300);
      await click("mv-slot-bridge");
      await sleep(700);
      check((await order()).join() === was.join(), "the scenes did not go back");
      if (!(await visible("mv-budget-full"))) await click("mv-next");
      await there("mv-budget-full");
      await click("mv-budget-full");
      await sleep(500);
      await snap("f22-orcamento");
      await noScroll("the budget");
      check((await saved()).money === s.money, "something was paid before the last button");
      await click("mv-send");
      await sleep(1200);
    } else await put(shootVideo(s, { scenes: plan.map((x, i) => ({ ...x, take: mvAuto(s, i), camera: i === 3 ? other : x.camera })), budget: "full" }));
    let g = await saved(), { video } = debutWork(g);
    check(video && g.money === s.money - mvCost(s, "full") && video.budget === "full", "the video in the save");
    check(video.scenes.map((x) => x.set).join() === plan.map((x) => x.set).join() && video.scenes[3].camera === other, "the scenes are not the ones of the plan");
    check(Object.values(video.pieces).reduce((a, b) => a + b, 0) === video.score, "the pieces are not the score");
    if (!stubbed.length) {
      const { moment } = mvTake(s, 0), hand = video.scenes[0].take;
      check(hand.mark === "perfect" && hand.expression === moment.expression, `the robot pressed on time and the take is ${JSON.stringify(hand)}`);
      check(video.scenes.slice(1).every((x, i) => x.take.mark === "good" && x.take.expression === mvAuto(s, i + 1).expression), "the crew films good takes");
    }
    await snap("f22-edicao");
    await put(g);
    check((await saved()).money === g.money, "a reload paid again");
    report.steps.push(`F2P2: video filmed (${mvCost(s, "full") / 1e6} M, ${video.score}, ${video.grade})`);

    // The days in the editing room.
    await put(later(g, video.readyDay - g.day - 1));
    check((await strip("video")) > 0, "the week does not show the day of the video");
    await snap("f22-semana-do-mv");
    await put(later(g, MV.full.days));
    g = await saved();
    check((await badge()) === "true", "no badge for the premiere");
    await room();
    await snap("f22-parede-mv-pronto");
    await piece("video");
    if (await visible("mv-go-premiere")) { await click("mv-go-premiere"); await sleep(900); }
    if (await there("mv-play")) {
      // A small picture of the picture: it has to change, and it can't be all one colour.
      const look = () => page.evaluate((sel) => {
        const c = document.querySelector(sel), o = document.createElement("canvas"), x = o.getContext("2d", { willReadFrequently: true });
        o.width = 32; o.height = 18; x.drawImage(c, 0, 0, 32, 18);
        const d = x.getImageData(0, 0, 32, 18).data; let h = 7; const tones = new Set();
        for (let i = 0; i < d.length; i += 4) { h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) % 1e9; tones.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); }
        return { h, tones: tones.size };
      }, live("mv-canvas"));
      await sleep(2500);
      await snap("f22-estreia");
      await noScroll("the premiere");
      await click("mv-play");
      const seen = new Set();
      let flat = 0, looks = 0;
      const started = Date.now();
      while (!(await visible("mv-score")) && Date.now() - started < 75000) {
        const p = await look().catch(() => null);
        if (p) { looks += 1; seen.add(p.h); if (p.tones < 4) flat += 1; }
        if ([3, 14, 27, 40].includes(looks)) await snap(`f22-estreia-${looks}`);
        if (looks === 20 && (await visible("mv-pause"))) {
          await click("mv-pause");
          await sleep(500);
          const a = await look(); await sleep(700);
          check((await look()).h === a.h, "the picture moves while it is paused");
          await click("mv-play");
        }
        await sleep(500);
      }
      check(await visible("mv-score"), "the video never ended");
      check(seen.size > looks * 0.7, `the picture stood still: ${seen.size} pictures in ${looks} looks`);
      check(flat < looks * 0.15, `${flat} empty pictures in ${looks} looks`);
      await sleep(1500);
      await snap("f22-estreia-nota");
      await noScroll("the score");
      check(debutWork(await saved()).video.watched, "watching it was not saved");
      report.steps.push(`F2P2: premiere watched to the end (${seen.size} different pictures in ${looks} looks)`);

      // The file: the video is played once more while it is recorded.
      if (await visible("mv-save")) {
        await click("mv-save");
        await sleep(3000);
        await snap("f22-salvando");
        // The browser only gives a file to a new tap: the same button asks for it when it is ready.
        await page.waitForSelector(`${live("mv-save")}[data-ready]`, { timeout: 110000 });
        const load = page.waitForEvent("download", { timeout: 20000 }).catch(() => null);
        await click("mv-save");
        const file = await load;
        check(file, "no file came");
        const name = file.suggestedFilename(), bytes = readFileSync(await file.path());
        check(/^[a-z0-9-]+\.(mp4|webm)$/.test(name) && bytes.length > 1e6, `the file ${name} has ${bytes.length} bytes`);
        for (const word of [g.agencyName, g.managerName]) check(!name.includes(word.toLowerCase()) && !bytes.includes(word), `the file says ${word}`);
        check(bytes.includes("V_VP") || bytes.includes("vide"), "the file has no picture");
        check(bytes.includes("A_OPUS") || bytes.includes("soun"), "the file has no sound");
        await file.saveAs(`${OUT}${PREFIX}${vp.name}-${name}`);
        await snap("f22-salvo");
        report.steps.push(`F2P2: saved ${name} (${(bytes.length / 1e6).toFixed(1)} MB, picture and sound)`);
      } else report.steps.push("F2P2: NOT CHECKED, this browser can't record");
      if (await visible("mv-done")) await click("mv-done");
    } else await put(watchVideo(g));
    check(debutWork(await saved()).video.watched, "the premiere in the save");

    // The countdown: the suggestion, one swap by hand, nothing charged.
    g = rehearse(later(await saved(), 1));
    g = calmDown({ ...g, day: placeDay(g, 0) - 2 });
    await put(g);
    await room();
    await piece("date");
    const house = suggestCountdown(g), swap = [house[2], house[4]];
    if (await there("teaser-suggest")) {
      await snap("f22-calendario-vazio");
      await noScroll("the calendar");
      await click("teaser-suggest");
      await sleep(900);
      const plans = () => Promise.all(PLACES.map((_, i) => page.getAttribute(live(`teaser-place-${i}`), "data-teaser")));
      check((await plans()).join() === house.join(), `the suggestion on the calendar: ${await plans()}`);
      await snap("f22-calendario-sugestao");
      await click("teaser-place-2");
      await sleep(500);
      await click(`teaser-${swap[1]}`);
      await sleep(700);
      check(debutWork(await saved()).countdown.plan[2] === swap[1] && debutWork(await saved()).countdown.plan[4] === swap[0], "the two teasers did not change places");
      await snap("f22-calendario-troca");
    } else await put(planTeaser(planCountdown(g, house), 2, swap[1]));
    let now = await saved();
    check(now.money === g.money, "the calendar cost something");
    const want = [...house];
    [want[2], want[4]] = [swap[1], swap[0]];
    check(debutWork(now).countdown.plan.join() === want.join(), "the calendar in the save");
    report.steps.push(`F2P2: countdown ${want.join(", ")}`);

    // The teasers go out by themselves, one every two days.
    await put(later(now, placeDay(now, 2) - now.day));
    now = await saved();
    check(debutWork(now).countdown.posted.length === 3, "three teasers should be out");
    check((await strip("teaser")) > 0, "the week does not show the next teaser");
    await snap("f22-agencia-na-contagem");
    await room();
    await piece("date");
    if (await there("teaser-place-1")) {
      await click("teaser-place-1");
      await there(`teaser-post-${want[1]}`);
      check((await page.locator(`[data-testid^="teaser-post-"]:visible`).count()) >= 1, "nothing that went out is on the wall");
      await snap("f22-calendario-no-ar");
      await noScroll("the countdown");
    }
    // The last two places are emptied, and the day comes with the video still in the editing room (with everything ready it
    // would be the night of the debut): they move with the date.
    now = planTeaser(planTeaser(now, 5, null), 6, null);
    const { date } = now.plot.debut;
    now = { ...now, debutRoom: { ...now.debutRoom, video: { ...now.debutRoom.video, readyDay: date + 2 } } };
    await put(later(now, date - now.day));
    now = await saved();
    const { posted, cold } = debutWork(now).countdown;
    check(now.plot.debut.date > date && posted.length === 5 && cold.join() === "5,6", "the date moved with the places that were left");
    await room();
    await piece("date");
    if (await there("teaser-place-6")) {
      check(await visible("teaser-suggest"), "the two places that moved can't be filled");
      await snap("f22-calendario-nova-data");
      await click("teaser-suggest");
      await sleep(600);
      check(debutWork(await saved()).countdown.plan.every(Boolean), "the suggestion did not fill the places that were left");
    }
    now = planCountdown(now, suggestCountdown(now));
    now = later(now, now.plot.debut.date - now.day - 1);
    const all = debutWork(now).countdown.posted;
    check(all.length === 7 && new Set(all.map((p) => p.teaser)).size === 7, "a teaser went out twice or never");
    await put(now);
    check((await saved()).fans === now.fans, "a reload gave fans");
    await room();
    await piece("date");
    if (await there("teaser-place-0")) await snap("f22-calendario-fim");
    report.steps.push("F2P2: teasers out, date moved, the two that were left went out later");
    if (stubbed.length) report.steps.push(`F2P2: NOT CHECKED, played by the rules: ${[...new Set(stubbed)].join(", ")}`);
  };
  /* 5k. Fase 2, package 3: the night of the debut and the life after it --------- */
  const debutPackageThree = async () => {
    const check = (ok, what) => { if (!ok) throw new Error(`F2P3: ${what}`); };
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
      if (game.step === "hub") { await toHub(); await sleep(500); }
    };
    const noScroll = async (where) => check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)), `${where} scrolls the page`);
    const part = (id) => page.waitForSelector(`${tid("debut-night")}[data-part="${id}"]`);
    const addsUp = (g, where) => check(g.lineup.reduce((n, id) => n + fansOf(g, id), 0) + sharedFans(g) === g.fans, `the fans don't add up ${where}`);
    const goals = async (name) => { await click("tab-goals"); await page.locator(`${tid("goals-phase2")}:visible`).scrollIntoViewIfNeeded(); await sleep(300); await snap(name); };

    await page.goto(URL);
    // The first visit writes its own new game: only after it can another save take its place.
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step"));
    await sleep(800);
    // The day before: eight in the house, and one job that would keep one of the seven away from her own debut.
    const eve = debutAgency({ at: "eve", team: 8 }), long = { id: "playlong", kind: "model", rank: "C", client: 1, days: 5, pay: 6_000_000, fame: 2, fans: 20, need: null, expiresDay: eve.day + 9 };
    await put({ ...eve, popups: false, jobs: [long], helpSeen: eve.helpSeen.filter((h) => h !== "fans" && h !== "debutNight") });
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    await click("tab-jobs");
    check(await visible("job-past-debut"), "the job does not say that it passes the night");
    await snap("f23-vespera-trabalhos");
    await page.locator(`${live("job-offer")}:visible`).first().click();
    await page.waitForSelector(live("proposal-modal"));
    await sleep(400);
    check(await visible("proposal-past-debut"), "the proposal does not say why the seven can't go");
    check((await page.locator(`${live("proposal-trainee")}:visible:enabled`).count()) === 1, "only the reserve can take it");
    await snap("f23-vespera-proposta");
    await click("proposal-close");
    await sleep(400);

    // The clock of the game brings the night.
    await click("speed-3");
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step") === "debut-night", null, { timeout: 60000 });
    await part("midnight");
    await closePopups();
    check(report.hints.includes("debutNight"), "no first-time hint on the night");
    let g = await saved();
    const before = g;
    check(g.day === g.plot.debut.date && !launchOf(g), "the night is not on its day");
    await sleep(3200);
    await snap("f23-meia-noite");
    await noScroll("midnight");
    await click("launch-press");
    await part("out");
    await sleep(2600);
    await snap("f23-no-ar-subindo");
    await page.waitForSelector(live("launch-next"), { timeout: 30000 });
    await sleep(900);
    await snap("f23-no-ar");
    await noScroll("the release");
    g = await saved();
    const { release } = launchOf(g);
    check(g.fans - before.fans === release.fans && release.fans > 0, "the fans of the release");
    // A reload here: nothing is given again.
    await put(g);
    await part("out");
    check((await saved()).fans === g.fans, "a reload gave fans");
    check((await page.getAttribute(tid("launch-views"), "data-value")) === String(release.views), "other views on the screen");
    await click("launch-next");
    await part("reply");
    await sleep(900);
    await snap("f23-responder");
    await noScroll("the reply");
    for (const r of REPLIES) check(await visible(`launch-reply-${r}`), `no reply ${r}`);
    const her = g.lineup[2];
    await click("launch-reply-member");
    await page.locator(live(`launch-reply-who-${her}`)).first().click();
    await sleep(400);
    await snap("f23-responder-quem");
    await click("launch-reply-send");
    await sleep(900);
    const said = await saved(), effect = replyEffects(g, "member", her);
    check(said.fans - g.fans === effect.fans && fansOf(said, her) - fansOf(g, her) === effect.fans && launchOf(said).release.reply.who === her, "the answer in the save");
    addsUp(said, "after the answer");
    await snap("f23-respondido");
    await click("launch-next");
    await part("door");
    await sleep(1200);
    await snap("f23-cortina");
    await noScroll("the curtain");
    report.steps.push(`F2P3: released (${release.score} ${release.grade}, ${release.views} views, no. ${release.chart}, +${release.fans} fans), answered about one of them`);

    // The first stage: a reload in the middle, then the whole song by the robot.
    const stage = async () => { await click("launch-stage"); await page.waitForSelector(tid("debut-stage")); await stageReady(); };
    await stage();
    await snap("f23-palco-pronto");
    await click("stage-mode-play");
    await click("stage-level-easy");
    await click("stage-start");
    await songAt(3);
    await page.reload();
    await part("door");
    check(JSON.stringify((await saved()).trainees) === JSON.stringify(said.trainees) && !launchOf(await saved()).stage, "a reload in the middle of the stage cost something");
    await stage();
    await click("stage-start");
    await playNotes();
    await songAt(8);
    await snap("f23-palco");
    await songAt(22);
    await snap("f23-palco-meio");
    await page.waitForSelector(tid("debut-result"), { timeout: 120000 });
    await sleep(2600);
    await snap("f23-resultado");
    await noScroll("the result");
    g = await saved();
    const night = launchOf(g);
    check(isDebuted(g) && night.stage.performance.mode === "play" && night.stage.performance.accuracy > 0.65, `the robot hit ${night.stage?.performance?.accuracy}`);
    check((await page.getAttribute(tid("debut-result"), "data-grade")) === night.grade, "another grade on the screen");
    check(g.fans - said.fans === night.stage.fans && g.fans > before.fans, "the fans of the stage");
    addsUp(g, "after the stage");
    // The picture to share. A browser without the share sheet downloads it.
    await page.waitForSelector(`${tid("debut-result-share")}[data-ready="1"]`, { timeout: 20000 });
    await page.evaluate(() => { window.__shared = []; Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true }); Object.defineProperty(navigator, "share", { value: async (d) => { window.__shared.push((d.files ?? []).map((f) => ({ name: f.name, type: f.type, size: f.size }))); }, configurable: true }); });
    const file = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
    await click("debut-result-share");
    await sleep(1200);
    const sent = (await page.evaluate(() => window.__shared))[0]?.[0] ?? null, down = sent ? null : await file;
    check(sent ? sent.size > 20000 && sent.type.startsWith("image/") : down, "no picture to share");
    await click("debut-result-wall");
    await page.waitForSelector(live("sheet-fans"));
    await sleep(1500);
    await snap("f23-mural-na-noite");
    await click("sheet-close");
    await sleep(500);
    await put(g);
    await page.waitForSelector(tid("debut-result"));
    await click("debut-result-done");
    await toHub();
    await click("speed-0").catch(() => {});
    g = await saved();
    check(g.step === "hub" && g.fans === said.fans + night.stage.fans, "the night gave something twice");
    report.steps.push(`F2P3: first stage played (accuracy ${night.stage.performance.accuracy}, ${night.stage.score} ${night.stage.grade}), debut ${night.score} ${night.grade}, ${before.fans} -> ${g.fans} fans, picture ${sent ? `shared (${sent.name})` : "downloaded"}`);

    // Back home: the road leads to the fans, and the goals of the Fase are there.
    await closePopups();
    check((await page.getAttribute(tid("road-button"), "data-opens")) === "fans" && (await page.getAttribute(tid("road-button"), "data-ready")) === "true", "the door of the fans has no badge");
    await snap("f23-agencia-depois");
    await goals("f23-metas-da-fase");
    check((await page.locator(`${tid("goal-phase2-single")}:visible`).getAttribute("data-done")) === "true" && (await page.locator(`${tid("goal-phase2-stages")}:visible`).getAttribute("data-done")) !== "true", "the goals of the Fase");
    check((await page.getAttribute(tid("road-button"), "aria-label")).includes(hypeName(LANG, g)), `the badge does not say "${hypeName(LANG, g)}"`);
    await click("goals-fans-open");
    await page.waitForSelector(live("sheet-fans"));
    await closePopups();
    check(report.hints.includes("fans"), "no first-time hint on the wall");
    await sleep(1200);
    await snap("f23-mural");
    await noScroll("the wall");
    const shown = await page.locator('[data-testid^="fans-member-"]').evaluateAll((all) => all.map((e) => Number(e.dataset.fans))), shared = Number(await page.getAttribute(tid("fans-shared"), "data-fans"));
    check(shown.length === 7 && shown.reduce((a, b) => a + b, 0) + shared === g.fans, `the fans on the wall (${shown} + ${shared}) are not ${g.fans}`);
    check((await page.locator(tid("fans-post")).count()) >= Math.min(6, wallOf(g).length), "the wall is empty");
    await page.locator(live(`fans-member-${her}`)).first().click();
    await sleep(700);
    await snap("f23-mural-dela");
    await click("fans-room");
    await page.waitForSelector(live("sheet-debut"));
    await click("sheet-close");
    await sleep(500);
    check((await page.getAttribute(tid("road-button"), "data-ready")) !== "true", "the wall was read and the badge is still there");
    report.steps.push(`F2P3: wall read (${wallOf(g).length} posts, favourites ${shown.join("/")}, shared ${shared})`);

    // The first solo offer: it opens by itself, names her and only she can go.
    let s = g;
    for (let i = 0; i < 90 && !s.jobs.some((j) => j.solo); i += 1) s = liveDays({ ...s, popups: true }, 1, { solo: false });
    const offer = s.jobs.find((j) => j.solo);
    check(offer, "no solo offer in ninety days");
    // The weeks of promotion are the next test: here the group stays at home, so nothing is on the way of her job.
    const quietWeek = (x) => { const at = SLOTS.reduce((y, slot) => setSlot(y, slot, "rest"), x); return promoOf(at) ? { ...at, debutRoom: { ...at.debutRoom, promo: { ...promoOf(at), seen: true } } } : at; };
    s = quietWeek({ ...calmDown(s), popups: true, jobs: [offer], proposal: offer.id });
    await put(s);
    await page.waitForSelector(live("proposal-modal"));
    await sleep(600);
    check((await page.getAttribute(live("proposal-modal"), "data-solo")) !== null, "the solo offer looks like any job");
    await snap("f23-trabalho-solo");
    await click("proposal-later");
    await sleep(400);
    await click("tab-jobs");
    check((await page.locator(`${live("job-offer")}[data-solo]:visible`).count()) === 1, "the solo offer is not on the board");
    await snap("f23-trabalho-solo-na-lista");
    await page.locator(`${live("job-offer")}[data-solo]:visible`).first().click();
    await page.waitForSelector(live("proposal-modal"));
    await sleep(400);
    await click("proposal-accept");
    await sleep(500);
    let gone = await saved();
    check(gone.trainees.find((t) => t.id === offer.solo.who).activity.jobId === offer.id && !gone.jobs.length, "she did not go");
    let back = liveDays(gone, offer.days, { solo: false });
    check(back.money - gone.money > offer.pay * 0.9 || dateOfMonth(back.day) <= offer.days, "the pay of the solo job");
    addsUp(back, "after the solo job");
    report.steps.push(`F2P3: solo job (${offer.solo.type}, ${offer.days} days, ${offer.pay / 1e6} M)`);

    // The first of the month, by the clock: the single pays.
    while (dateOfMonth(back.day + 1) !== 1) back = liveDays(back, 1, { solo: false });
    back = quietWeek({ ...calmDown(back), popups: false });
    await put(back);
    await click("speed-3");
    await page.waitForFunction(([k, day]) => JSON.parse(localStorage.getItem(k)).day > day, [SAVE_KEY, back.day], { timeout: 60000 });
    await click("speed-0");
    await sleep(400);
    gone = await saved();
    check(gone.log.some((l) => l.key === "logSingleSales" && l.day > back.day), "the single did not pay on the 1st");
    await goals("f23-dia-primeiro");
    report.steps.push(`F2P3: the single paid ${launchOf(gone).sale / 1e6} M on the 1st`);

    // The evaluation of the month: only the reserve, or by itself.
    await put({ ...calmDown(gone), step: "eval-setup" });
    await page.waitForSelector(tid("eval-setup"));
    await sleep(700);
    check((await page.locator(`${tid("eval-trainee")}:visible`).count()) === 1, "the evaluation is not only for the reserve");
    await snap("f23-avaliacao-da-reserva");
    await noScroll("the evaluation");
    await click("eval-auto");
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step") !== "eval-setup");
    check((await saved()).evals[0].entries.length === 1, "the evaluation of the reserve");
    report.steps.push("F2P3: evaluation of the reserve in the automatic mode");
  };
  /** What the last packages of Fase 2 share: a save put in the browser, a look at every screen, and the clock until a step. */
  const walkOf = (tag) => {
    const check = (ok, what) => { if (!ok) throw new Error(`${tag}: ${what}`); };
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const put = async (game) => {
      await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, JSON.stringify(game)]);
      await page.reload();
      await page.waitForSelector(tid("monster-stage"));
      if (game.step === "hub") { await toHub(); await sleep(500); }
    };
    /** The page never scrolls, and no word is cut by a box or by the window (what can be scrolled to is fine, and so are the "..." of the agency, older than these packages). It is told, and the walk goes on. */
    const whole = async (where) => {
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)) report.errors.push(`[${vp.name}] ${tag}: ${where} scrolls the page`);
      const cut = await page.evaluate(() => {
        const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walk.nextNode(); node; node = walk.nextNode()) {
          const el = node.parentElement, text = node.textContent.trim();
          if (!text || !el || el.closest("script, style, [aria-hidden=true], [data-leaving], .sr-only, [inert]") || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const r = range.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;
          // The line of a giant letter (a grade) is taller than its ink.
          const size = parseFloat(getComputedStyle(el).fontSize), tall = size > 40 ? size / 4 : 4;
          let box = { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, by = "window", free = false;
          for (let up = el; up && up !== document.body; up = up.parentElement) {
            const style = getComputedStyle(up);
            if (/(auto|scroll)/.test(style.overflowY + style.overflowX)) { free = true; break; }
            if (style.textOverflow === "ellipsis" && style.overflowX !== "visible") { if (up.scrollWidth <= up.clientWidth + 1 || !up.closest('[data-testid^="sheet-"], [data-testid="show"], [data-testid^="show-"], [data-testid^="signing"], [data-testid^="meeting"], [data-testid="phase2-done"], [data-testid="p1-scene"]')) { free = true; break; } }
            if (style.overflowX !== "visible" || style.overflowY !== "visible") { const b = up.getBoundingClientRect(); if (b.width > 2 && (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - tall || r.bottom > b.bottom + tall)) { box = b; by = up.dataset.testid ?? up.className.toString().slice(0, 40); break; } }
          }
          if (!free && (r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - tall || r.bottom > box.bottom + tall)) out.push(`"${text.slice(0, 40)}" (${by})`);
        }
        return [...new Set(out)].slice(0, 6);
      });
      if (cut.length) report.errors.push(`[${vp.name}] ${tag}: cut in ${where}: ${cut.join("; ")}`);
    };
    const look = async (name, where) => { await snap(name); await whole(where); };
    /** The clock runs until that step. The evaluation of the reserves on the last day of the month goes by itself. */
    const until = async (name) => {
      for (let i = 0; i < 4; i += 1) {
        await click("speed-3");
        await page.waitForFunction((want) => [want, "eval-setup"].includes(document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step")), name, { timeout: 60000 });
        if ((await step()) === name) return;
        await click("eval-auto");
        await page.waitForSelector(`${tid("eval-skip")}, ${tid("eval-back")}, ${tid("hub")}`);
        if (await visible("eval-skip")) { await click("eval-skip"); await page.waitForSelector(tid("eval-back")); }
        if (await visible("eval-back")) await click("eval-back");
        await toHub();
        await closePopups();
      }
      throw new Error(`${tag}: the clock never got to ${name}`);
    };
    return { check, closePopups, put, whole, look, until };
  };
  /* 5l. Fase 2, package 4: the promotion weeks --------- */
  const promoPackage = async () => {
    const { check, closePopups, put, whole, look, until } = walkOf("F2P4");
    const addsUp = (g, where) => check(g.lineup.reduce((n, id) => n + fansOf(g, id), 0) + sharedFans(g) === g.fans, `the fans don't add up ${where}`);
    const part = (id) => page.waitForSelector(`${tid("show")}[data-part="${id}"]`);
    /** The first time: this package's own hints are still to come. */
    const fresh = (s) => ({ ...s, popups: false, jobs: [], nextEventDay: s.day + 200, helpSeen: s.helpSeen.filter((h) => !["promo", "show", "signing"].includes(h)) });

    await page.goto(URL);
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step"));
    await sleep(800);
    const sunday = fresh(promoAgency({ at: "before", team: 9 }));
    await put(sunday);
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    check((await page.getAttribute(tid("road-button"), "data-opens")) === "fans", "the agenda is there before the first Monday");

    // Monday: the agenda opens by itself, already filled in.
    await click("speed-3");
    await page.waitForSelector(live("sheet-promo"), { timeout: 60000 });
    await closePopups();
    check(report.hints.includes("promo"), "no first-time hint on the agenda");
    await sleep(1200);
    await look("f24-agenda", "the agenda");
    let g = await saved();
    check(promoOf(g).week === 1 && promoOf(g).seen === true && g.day === promoOf(g).start, "the first Monday");
    for (const slot of SLOTS) check(await page.locator(live(`promo-slot-${slot}`)).count(), `no ${slot} on the agenda`);
    check(await page.locator(live("promo-grand-go")).first().isDisabled(), "Sunday did not wait for the invitation");
    const plan = async (slot, p) => { await page.locator(live(`promo-${slot}-${p}`)).first().click(); await sleep(250); };
    await plan("plays", "rest");
    await plan("live", "practice");
    await plan("signing", "go");
    await plan("votes", "rest");
    await sleep(400);
    await look("f24-agenda-mudada", "the agenda after the changes");
    g = await saved();
    check(JSON.stringify(SLOTS.map((x) => promoOf(g).agenda[x])) === JSON.stringify(["rest", "rest", "practice", "go", "rest"]), "the agenda in the save");
    await page.locator(live("promo-suggest")).first().click();
    await sleep(300);
    check(Object.values(promoOf(await saved()).agenda).includes("go"), "the suggestion");
    await plan("votes", "go"); await plan("live", "rest"); await plan("signing", "go"); await plan("plays", "rest");
    g = await saved();
    await click("sheet-close");
    await sleep(500);
    check((await page.getAttribute(tid("road-button"), "data-opens")) === "promo", "the dock does not open the agenda");
    await look("f24-agencia-na-segunda", "the agency");
    const marks = await page.locator(`${tid("week-strip-day")}`).evaluateAll((all) => all.map((e) => e.dataset.markers));
    check(marks[1].includes("show") && marks[5].includes("signing"), `the strip of the week (${marks})`);

    // A job that crosses the show: refused for the seven, with the way out.
    await put({ ...g, jobs: [{ id: "playlong", kind: "model", rank: "C", client: 1, days: 3, pay: 6_000_000, fame: 2, fans: 20, need: null, expiresDay: g.day + 9 }] });
    await click("tab-jobs");
    check(await visible("job-clash"), "the job does not say that the group is booked");
    await page.locator(`${live("job-offer")}:visible`).first().click();
    await page.waitForSelector(live("proposal-modal"));
    await sleep(500);
    check((await page.locator(`${live("proposal-trainee")}:visible:enabled`).count()) === 2, "only the two reserves can take it");
    await look("f24-trabalho-no-dia", "the refused job");
    await click("proposal-agenda");
    await page.waitForSelector(live("sheet-promo"));
    await sleep(400);
    await click("sheet-close");
    await sleep(400);
    report.steps.push("F2P4: the agenda opened by itself, was changed by hand, and a job that crosses the show was refused");

    // Tuesday: the show, played by the robot.
    await put({ ...g, jobs: [] });
    const before = await saved();
    await until("show");
    await part("backstage");
    await closePopups();
    check(report.hints.includes("show"), "no first-time hint backstage");
    await sleep(1200);
    await look("f24-bastidores", "backstage");
    const morning = await saved(), show = slotOf(morning.day), rivals = rivalsOf(morning, show, morning.day);
    check((await page.getAttribute(tid("show"), "data-show")) === show && (await page.locator(tid("show-rival")).count()) === 2, "the show and its rivals");
    check(morning.day === before.day + 1, "the show is not tomorrow");
    const stage = async () => { await click("show-go"); await page.waitForSelector(tid("show-stage")); await stageReady(); };
    await stage();
    await look("f24-palco-pronto", "the start of the stage");
    await click("stage-mode-play");
    await click("stage-level-easy");
    await click("stage-start");
    await songAt(3);
    await page.reload();
    await part("backstage");
    g = await saved();
    check(JSON.stringify([g.trainees, g.money, g.fans, promoOf(g)]) === JSON.stringify([morning.trainees, morning.money, morning.fans, promoOf(morning)]), "a reload in the middle of the song cost something");
    await stage();
    await click("stage-start");
    await playNotes();
    await songAt(8);
    await snap("f24-palco");
    await songAt(24);
    await snap("f24-palco-meio");
    await page.waitForSelector(`${tid("show")}[data-part="pose"]`, { timeout: 120000 });
    await sleep(900);
    await look("f24-pose", "the final pose");
    g = await saved();
    const half = promoOf(g).now.stage;
    check(half.performance.mode === "play" && half.performance.accuracy > 0.65 && half.backup.length === 2, `the stage in the save (accuracy ${half.performance?.accuracy}, ${half.backup.length} dancers)`);
    // A reload here: the stage is not played again.
    await page.reload();
    await part("pose");
    check(JSON.stringify(promoOf(await saved()).now) === JSON.stringify(promoOf(g).now), "a reload changed the stage");
    const pick = g.lineup.flatMap((id) => EXPRESSIONS.map((e) => [id, e])).find(([id, e]) => poseNote(g, id, e) === "fits");
    await click(`show-pose-who-${pick[0]}`);
    await click(`show-pose-${pick[1]}`);
    await sleep(500);
    await look("f24-pose-escolhida", "the pose that was picked");
    await click("show-pose-press");
    await sleep(700);
    await snap("f24-pose-foto");
    await page.waitForSelector(tid("show-result"), { timeout: 15000 });
    await sleep(3800);
    g = await saved();
    const first = lastShow(g);
    check(first.pose.who === pick[0] && first.pose.expression === pick[1] && first.pose.timing !== undefined, "the pose in the save");
    check(JSON.stringify(first.rivals) === JSON.stringify(rivals), "other rivals");
    check(g.money - morning.money === SHOW.pay && g.fans - morning.fans === first.fans + first.pose.fans, "what the show gave");
    addsUp(g, "after the show");
    if (await visible("show-result-skip")) { await click("show-result-skip"); await sleep(700); }
    await page.waitForSelector(live("show-result-done"), { timeout: 20000 });
    await sleep(1600);
    await look("f24-placar", "the scoreboard");
    check((await page.getAttribute(tid("show-result"), "data-place")) === String(first.place), "another place on the screen");
    for (const p of Object.keys(first.pieces).filter((x) => first.pieces[x])) check(await page.locator(live(`show-piece-${p}`)).count(), `no piece ${p} on the scoreboard`);
    await page.reload();
    await page.waitForSelector(tid("show-result"));
    check((await saved()).fans === g.fans, "a reload gave fans");
    if (await visible("show-result-skip")) await click("show-result-skip");
    await click("show-result-done");
    await toHub();
    await closePopups();
    g = await saved();
    check(g.step === "hub" && stagesDone(g) === 2, "home after the show");
    await click("tab-goals");
    await page.locator(`${tid("goals-phase2")}:visible`).scrollIntoViewIfNeeded();
    await sleep(400);
    await look("f24-metas", "the goals");
    check(await visible("goals-promo-open"), "no door to the agenda on the goals");
    report.steps.push(`F2P4: ${show} played (accuracy ${first.performance.accuracy}, ${first.score} ${first.grade}, place ${first.place}), +${first.fans + first.pose.fans} fans`);

    // Saturday: the autographs, one by one.
    await until("signing");
    await page.waitForSelector(tid("signing"));
    await closePopups();
    check(report.hints.includes("signing"), "no first-time hint at the table");
    await sleep(1200);
    await look("f24-autografos", "the autographs");
    const line = signingLine(await saved()), table = await saved(), nice = (x) => x.tones.find((t) => toneFits(table.trainees.find((p) => p.id === x.who), t));
    if (await page.locator('[data-testid^="signing-reply-"]').count()) {
      let reloaded = false;
      for (let i = 0; i < line.length; i += 1) {
        await page.waitForSelector(`${tid("signing")}[data-turn="${i + 1}"]`, { timeout: 15000 });
        for (const t of line[i].tones) await page.waitForSelector(live(`signing-reply-${t}`), { timeout: 15000 });
        await sleep(500);
        if (i) await whole(`fan ${i + 1}`);
        await click(`signing-reply-${nice(line[i])}`);
        await sleep(900);
        if (!i) await look("f24-autografos-resposta", "the answer at the table");
        // A reload in the middle goes back to the first fan, with the same line and nothing lost.
        if (i === 1 && !reloaded) { reloaded = true; await page.reload(); await page.waitForSelector(tid("signing")); check((await saved()).fans === table.fans, "a reload at the table gave fans"); i = -1; await sleep(600); continue; }
        if (await visible("signing-next")) await click("signing-next");
      }
    } else { await click("signing-auto"); report.steps.push("F2P4: NOT CHECKED, the table is still provisional (played by itself)"); }
    await page.waitForSelector(tid("signing-result"), { timeout: 20000 });
    await sleep(1800);
    await look("f24-autografos-fim", "the end of the autographs");
    g = await saved();
    const signed = lastSigning(g);
    check(signed.turns.length === 5 && g.fans - table.fans === signed.fans, "the autographs in the save");
    addsUp(g, "after the autographs");
    await click("signing-done");
    await toHub();
    await closePopups();
    report.steps.push(`F2P4: autographs (${signed.turns.filter((t) => t.fit).length} of 5 answers were really hers, +${signed.fans} fans)`);

    // The day of NOCTYRA, with a group that is ready to win, in the automatic mode.
    const thursday = promoAgency({ at: "show", team: 9, day: 502 });
    const star = { ...thursday, popups: false, fans: thursday.fans, harmony: 100, road: { ...thursday.road, hype: 100, peak: 100 }, trainees: thursday.trainees.map((t) => ({ ...t, energy: 100, attrs: Object.fromEntries(Object.keys(t.attrs).map((a) => [a, 99])) })) };
    check(rivalsOf(star, slotOf(star.day), star.day).some((r) => r.act === "noctyra"), "NOCTYRA is not there on her first show");
    await put(star);
    await part("backstage");
    await sleep(1200);
    await look("f24-bastidores-noctyra", "backstage with NOCTYRA");
    await click("show-auto");
    await part("pose");
    await sleep(500);
    await click("show-pose-auto");
    await page.waitForSelector(tid("show-result"), { timeout: 15000 });
    g = await saved();
    check(lastShow(g).place === 1 && trophies(g).length >= 1 && lastShow(g).pose.who === autoPose({ ...g, debutRoom: { ...g.debutRoom, promo: { ...promoOf(g), shows: promoOf(g).shows.slice(1) } } }).who, "the first place in the automatic mode");
    await sleep(1500);
    await snap("f24-primeiro-lugar-abrindo");
    if (await visible("show-result-skip")) await click("show-result-skip");
    await page.waitForSelector(live("show-encore"), { timeout: 20000 });
    await sleep(1800);
    await look("f24-primeiro-lugar", "the first place");
    await click("show-encore");
    await sleep(3000);
    await look("f24-bis", "the encore");
    if (await visible("show-encore-done")) { await click("show-encore-done"); await sleep(700); }
    await click("show-result-done");
    await toHub();
    await closePopups();
    await sleep(700);
    await look("f24-agencia-com-trofeu", "the agency with a trophy");
    await page.locator(tid("road-button")).click();
    await page.waitForSelector(live("sheet-promo"));
    await sleep(1200);
    await look("f24-agenda-terceira-semana", "the agenda of the third week");
    await click("promo-fans");
    await page.waitForSelector(live("sheet-fans"));
    await sleep(900);
    await snap("f24-mural");
    await click("sheet-close");
    await sleep(400);
    report.steps.push(`F2P4: first place against NOCTYRA (${lastShow(g).score} to ${lastShow(g).rivals[0].points}), the encore and the trophy`);

    // At home after all: no fine, and the day goes on.
    const again = promoAgency({ at: "show", team: 9 });
    await put({ ...again, popups: false });
    await part("backstage");
    await sleep(400);
    await click("show-skip");
    await sleep(500);
    if (await visible("show-skip-yes")) { await look("f24-desistir", "staying at home"); await click("show-skip-yes"); }
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step") !== "show");
    g = await saved();
    check(g.money === again.money && promoOf(g).agenda[slotOf(again.day)] === "rest" && !promoOf(g).shows.length, "staying at home cost something");

    // The end of the weeks: the agenda says so, and nothing stops.
    const over = liveDays({ ...promoAgency({ team: 9 }), fans: 60_000 }, 44, { solo: false });
    check(promoOver(over), "the weeks did not end");
    await put({ ...fresh(over), helpSeen: over.helpSeen, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null });
    await closePopups();
    await page.locator(tid("road-button")).click();
    await page.waitForSelector(live("sheet-promo"));
    await sleep(1000);
    await look("f24-fim-da-promocao", "the end of the promotion");
    await click("sheet-close");
    report.steps.push("F2P4: a day at home without a fine, and the end of the weeks");
  };
  /* 5m. Fase 2, package 5: the story after the choice, everyday life of the seven, the meeting with the fan club and the end of the Fase --------- */
  const clubPackage = async () => {
    const { check, closePopups, put, whole, look, until } = walkOf("F2P5"), wants = (part) => !F2P5_PART || F2P5_PART === part;
    const fresh = (s) => ({ ...s, popups: false, jobs: [], proposal: null, suggestion: null, moment: null, poach: null, event: null, nextEventDay: s.day + 200, helpSeen: [...s.helpSeen.filter((h) => !["meeting", "meetingPlan"].includes(h)), "promo", "show", "signing"] });
    /** One scene from the first line to the end, with a look at the buttons and at what comes after them. */
    const scene = async (id, choice, shots = true) => {
      await page.waitForSelector(tid("p1-scene"), { timeout: 60000 });
      check((await page.getAttribute(tid("p1-scene"), "data-scene")) === id, `the scene ${await page.getAttribute(tid("p1-scene"), "data-scene")} instead of ${id}`);
      await sleep(900);
      await answerScene(choice, async (moment) => {
        if (moment === "line") { await sleep(300); await look(`f25-cena-${id}`, `the scene ${id}`); }
        else if (shots) { await sleep(600); await look(`f25-cena-${id}-${moment === "choice" ? "escolha" : "depois"}`, `the ${moment === "choice" ? "buttons" : "follow-up"} of ${id}`); }
      });
    };

    await page.goto(URL);
    await page.waitForFunction(() => document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step"));
    await sleep(800);
    const chosen = fresh({ ...debutAgency({ at: "chosen", team: 9 }), fans: 20_000 });
    await put(chosen);
    const lang = `settings-lang-${LANG === "en" ? "en" : "pt"}`;
    await click("topbar-settings");
    await page.waitForSelector(tid(lang));
    if ((await page.getAttribute(tid(lang), "aria-pressed")) !== "true") { await click(lang); await sleep(1200); }
    await click("settings-close");
    holdScenes = true;

    if (wants("scenes")) {
      // By the clock: the morning after, with a reload in front of the two buttons.
      await click("speed-3");
      await page.waitForSelector(tid("p1-scene"), { timeout: 60000 });
      const morning = await saved();
      await answerScene(0, async (moment) => (moment === "choice" ? "stop" : undefined));
      await page.reload();
      await scene("morningAfter", 0);
      await toHub();
      let g = await saved();
      check(g.day === chosen.day + 1 && g.plot.done[0].id === "morningAfter" && g.plot.done[0].choice === 0 && g.money === morning.money, "the morning after in the save");
      // The other ones in their own weeks, opened by the rules: each one with a button, the photos with the first.
      const filmed = fresh(debutAgency({ at: "countdown", team: 9 })), promo = fresh(liveDays(promoAgency({ team: 9 }), 12, { solo: false }));
      for (const [id, base, choice] of [["contract", chosen, 0], ["secretFriend", chosen, 0], ["firstSun", chosen, 1], ["snowShoot", filmed, 0], ["lateCostume", filmed, 0], ["halfHour", filmed, 1], ["seollal", promo, 0], ["corridor", promo, 0], ["firstWin", promo, 1], ["firstFan", promo, 0]]) {
        const s = clone(base);
        s.day = phase2SceneDay(s, id);
        openScene(s, id);
        await put(s);
        await scene(id, choice);
        await toHub();
        g = await saved();
        const effect = PHASE2_SCENES[id].effects[choice];
        check(g.plot.done[0].id === id && g.money - s.money === (effect.money ?? 0) * 1_000_000 && g.fans - s.fans === (effect.fans ?? 0), `what ${id} gave`);
        if (id === "snowShoot") check(g.debutRoom.video.score > s.debutRoom.video.score && g.memories.some((m) => m.id === "snowShoot"), "the snow is not in the video");
        if (id === "contract") check(g.plot.deal?.share === 0.5, "the distributor's part");
      }
      // One of the events of the seven, on top of the agency.
      const event = { ...promo, event: { id: "vanWindow", traineeId: promo.lineup[1], otherId: promo.lineup[4], day: promo.day } };
      await put(event);
      await page.waitForSelector(tid("event-modal"));
      await sleep(900);
      await look("f25-evento", "the event");
      await click("event-choice-b");
      await sleep(700);
      await look("f25-evento-depois", "the end of the event");
      for (let i = 0; i < 20 && (await visible("event-next")); i += 1) { await click("event-next"); await sleep(150); }
      g = await saved();
      check(!g.event && g.money - event.money === PHASE2_EVENTS.vanWindow.effects[1].money * 1_000_000, "what the event cost");
      report.steps.push("F2P5: eleven dated scenes (one by the clock, with a reload at the buttons) and one event of the seven");
    }

    const plan = fresh(meetingAgency({ at: "plan", team: 9 })), eve = fresh(meetingAgency({ at: "eve", team: 9, plan: { game: "quiz", song: "single" } }));
    if (wants("plan")) {
      // The programme opens by itself, once.
      await put(plan);
      await page.waitForSelector(live("sheet-meeting"), { timeout: 20000 });
      await closePopups();
      check(report.hints.includes("meetingPlan"), "no first-time hint on the programme");
      await sleep(1200);
      await look("f25-programa", "the programme");
      const pick = async (id) => { await page.locator(live(id)).first().scrollIntoViewIfNeeded(); await click(id); await sleep(250); };
      const writer = plan.lineup.find((id) => id !== meetingOf(plan).plan.writer);
      for (const id of ["meeting-hall-large", "meeting-song-together", "meeting-game-steps", "meeting-letter-next", `meeting-writer-${writer}`]) await pick(id);
      await sleep(500);
      await look("f25-programa-mudado", "the programme after the changes");
      let g = await saved();
      check(JSON.stringify(meetingOf(g).plan) === JSON.stringify({ hall: "large", song: "together", game: "steps", letter: "next", writer }) && g.money === plan.money && meetingOf(g).seen, "the programme in the save");
      await pick("meeting-hall-medium");
      await page.reload();
      await toHub();
      await sleep(1500);
      check(!(await visible("sheet-meeting")), "the programme opened by itself twice");
      await click("tab-goals");
      await page.locator(`${tid("goals-phase2")}:visible`).scrollIntoViewIfNeeded();
      await sleep(500);
      check(await visible("goals-meeting-line") && await visible("goals-phase2-close"), "the goals say nothing about the meeting or the end");
      await look("f25-metas", "the goals");
      await click("goals-meeting-open");
      await page.waitForSelector(live("sheet-meeting"));
      await sleep(600);
      await page.locator(live("meeting-book")).first().scrollIntoViewIfNeeded();
      await click("meeting-book");
      await page.waitForSelector(live("meeting-booked"));
      await sleep(900);
      await look("f25-reservado", "the booked programme");
      g = await saved();
      check(plan.money - g.money === HALLS.medium.cost * 1_000_000 && meetingOf(g).booked, "what the booking cost");
      await page.reload();
      await toHub();
      check((await saved()).money === g.money, "a reload charged the hall again");
      // A job that crosses the Saturday, three days before it.
      const near = { ...g, day: meetingOf(g).date - 2, jobs: [{ id: "playlong", kind: "model", rank: "C", client: 1, days: 3, pay: 6_000_000, fame: 2, fans: 20, need: null, expiresDay: g.day + 90 }] };
      for (const slot of SLOTS) near.debutRoom.promo.agenda[slot] = "rest";
      await put(near);
      await closePopups();
      const marks = await page.locator(`${tid("week-strip-day")}`).evaluateAll((all) => all.map((e) => e.dataset.markers));
      check(marks.some((m) => m.includes("meeting")), `the strip of the week (${marks})`);
      await click("tab-jobs");
      check(await page.locator(`${tid("job-clash")}[data-with="meeting"]:visible`).count(), "the job does not say that the Saturday is taken");
      await page.locator(`${live("job-offer")}:visible`).first().click();
      await page.waitForSelector(live("proposal-modal"));
      await sleep(500);
      check((await page.locator(`${live("proposal-trainee")}:visible:enabled`).count()) === 2, "only the two reserves can take it");
      await look("f25-trabalho-no-dia", "the refused job");
      check(await visible("proposal-meeting"), "the offer does not say why the seven can't go");
      await click("proposal-decline");
      report.steps.push("F2P5: the programme opened by itself, was changed, booked and charged once; a job that crosses the Saturday was refused");
    }

    const part = (id) => page.waitForSelector(`${tid("meeting")}[data-part="${id}"]`, { timeout: 30000 });
    /** From the door of the hall to the photo. `by`: which parts are played by hand. */
    const afternoon = async (name, { song = false, game = false } = {}) => {
      await part("arrive");
      await closePopups();
      await sleep(1000);
      await look(`f25-${name}-chegada`, "the closed curtain");
      await click("meeting-begin");
      await page.waitForSelector(tid("meeting-song-auto"), { timeout: 15000 });
      await sleep(1500);
      await look(`f25-${name}-cortina`, "the open curtain");
      const morning = await saved();
      if (song) {
        await click("meeting-song-play");
        await page.waitForSelector(tid("meeting-stage"));
        await stageReady();
        await look(`f25-${name}-palco-pronto`, "the start of the song");
        await click("stage-mode-play");
        await click("stage-level-easy");
        await click("stage-start");
        await songAt(3);
        await page.reload();
        await part("arrive");
        check(JSON.stringify((await saved()).debutRoom.meeting) === JSON.stringify(morning.debutRoom.meeting), "a reload in the middle of the song cost something");
        await click("meeting-begin");
        await click("meeting-song-play");
        await page.waitForSelector(tid("meeting-stage"));
        await stageReady();
        await click("stage-start");
        await playNotes();
        await songAt(12);
        await snap(`f25-${name}-palco`);
      } else await click("meeting-song-auto");
      await page.waitForSelector(tid("meeting-game-auto"), { timeout: 150000 });
      let g = await saved();
      check(Boolean(meetingOf(g).song) && (!song || meetingOf(g).song.performance.accuracy > 0.6) && g.fans === morning.fans, `the song in the save (${JSON.stringify(meetingOf(g).song)})`);
      await sleep(900);
      await look(`f25-${name}-brincadeira`, "the door of the game");
      if (!game) await click("meeting-game-auto");
      else {
        await click("meeting-game-play");
        if (meetingOf(g).plan.game === "quiz") {
          const quiz = meetingQuiz(g);
          for (let i = 0; i < quiz.length; i += 1) {
            await page.waitForSelector(`${tid("meeting-quiz-" + quiz[i].answer)}:enabled`);
            await sleep(700);
            await (i ? whole(`question ${i + 1}`) : look(`f25-${name}-pergunta`, "the first question"));
            // The second one wrong on purpose: nobody is told off.
            await click(`meeting-quiz-${i === 1 ? quiz[i].options.find((x) => x !== quiz[i].answer) : quiz[i].answer}`);
            await sleep(500);
            if (i < 2) await look(`f25-${name}-resposta-${i ? "errada" : "certa"}`, "the answer");
            await click("meeting-next");
          }
        } else for (const [i, round] of meetingSteps(g).entries()) {
          await sleep(1400);
          if (!i) await snap(`f25-${name}-passos-vendo`);
          await page.waitForSelector(`${tid("meeting-move-left")}[aria-disabled="false"]`, { timeout: 20000 });
          await (i ? whole(`round ${i + 1}`) : look(`f25-${name}-passos`, "the steps"));
          for (const move of round) { await click(`meeting-move-${move}`); await sleep(160); }
          await page.waitForSelector(tid("meeting-next"));
          await sleep(400);
          if (i === 2) await look(`f25-${name}-passos-fim`, "the end of the steps");
          await click("meeting-next");
        }
      }
      await part("letter");
      g = await saved();
      check(!game || meetingOf(g).game.hits === meetingOf(g).game.of - (meetingOf(g).plan.game === "quiz" ? 1 : 0), `the game in the save (${JSON.stringify(meetingOf(g).game)})`);
      await sleep(900);
      await look(`f25-${name}-carta`, "the door of the letter");
      for (let i = 0; i < 12 && !(await visible("meeting-photo")); i += 1) { await click("meeting-next"); await sleep(700); await (i === 1 ? look(`f25-${name}-carta-lendo`, "the letter") : whole(`the letter, line ${i + 1}`)); }
      await click("meeting-photo");
      await sleep(1500);
      await snap(`f25-${name}-foto`);
      await page.waitForSelector(tid("meeting-result"), { timeout: 20000 });
      await sleep(2800);
      const end = await saved(), { result } = meetingOf(end);
      await look(`f25-${name}-resultado`, "the result of the meeting");
      check(end.fans - morning.fans === result.fans && end.money - morning.money === result.income, "what the afternoon gave");
      for (const p of Object.keys(result.pieces)) check(await page.locator(live(`meeting-piece-${p}`)).count(), `no piece ${p} in the result`);
      await page.reload();
      await page.waitForSelector(tid("meeting-result"));
      check((await saved()).fans === end.fans, "a reload gave fans");
      await click("meeting-done");
      // A fan at home reads the letter and posts about it: like the first comment and go on.
      await page.waitForSelector(tid("fan-echo"));
      for (let i = 0; i < 12 && (await visible("fan-echo")); i += 1) {
        if (await visible("echo-like-0")) { await click("echo-like-0").catch(() => {}); await sleep(900); await look(`f25-${name}-fas`, "the fans' answers"); }
        await page.locator(`${live("p1-next")}:visible:enabled`).first().click({ timeout: 1500 }).catch(() => {});
        await sleep(700);
      }
      await page.waitForFunction(() => !["meeting", "meeting-result"].includes(document.querySelector('[data-testid="monster-stage"]')?.getAttribute("data-step")));
      return result;
    };
    if (wants("day")) {
      await put(eve);
      await until("meeting");
      const byHand = await afternoon("encontro", { song: true, game: true });
      check(report.hints.includes("meeting"), "no first-time hint in the hall");
      await toHub();
      check((await saved()).memories.some((m) => m.id === "fanMeeting"), "no photo in the album");
      report.steps.push(`F2P5: the meeting, song and quiz by hand (${byHand.score} ${byHand.grade}, ${byHand.people} people, +${byHand.fans} fans)`);
    }
    if (wants("steps")) {
      await put({ ...fresh(meetingAgency({ at: "arrive", team: 7, plan: { hall: "small", song: "together", game: "steps", letter: "road" } })), step: "meeting" });
      const steps = await afternoon("passos", { game: true });
      await toHub();
      report.steps.push(`F2P5: the meeting with the song in the automatic mode and the steps by hand (${steps.score} ${steps.grade})`);
    }

    if (wants("end")) {
      const last = meetingAgency({ at: "final", team: 7 }), ready = fresh({ ...last, step: "hub", plot: { ...last.plot, now: undefined }, day: last.day - 1 });
      await put(ready);
      await click("speed-3");
      await scene("yearHalf", 0, false);
      await page.waitForSelector(tid("phase2-done"), { timeout: 30000 });
      await sleep(3000);
      await look("f25-fase-2-concluida", "the end of the Fase");
      await page.reload();
      await page.waitForSelector(tid("phase2-done"));
      await sleep(900);
      await click("phase2-done-keep");
      await toHub();
      const g = await saved();
      check(g.plot.phase2Over === g.day && g.memories.some((m) => m.id === "officialPhoto"), "the end of the Fase in the save");
      await closePopups();
      await click("tab-goals");
      await page.locator(`${tid("goals-phase2")}:visible`).scrollIntoViewIfNeeded();
      await sleep(500);
      check((await page.locator(`${tid("goals-phase2-close")}:visible`).first().getAttribute("data-over")) !== null, "the goals don't say that the Fase is over");
      await look("f25-metas-fim", "the goals after the Fase");
      await click("speed-3");
      await page.waitForFunction(([k, d]) => (JSON.parse(localStorage.getItem(k) ?? "null")?.day ?? 0) >= d, [SAVE_KEY, g.day + 2], { timeout: 60000 });
      report.steps.push("F2P5: the last scene, the last screen, and life goes on");
    }
    holdScenes = false;
  };
  if (F2P5_ONLY) { await clubPackage(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (F2P4_ONLY) { await promoPackage(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (F2P3_ONLY) { await debutPackageThree(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (F2P2_ONLY) { await debutPackageTwo(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (F2P1_ONLY) { await debutPackage(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (P6_ONLY) { await packageSix(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }
  if (P5_ONLY) { await packageFive(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }

  /* 1. Opening -------------------------------------------------------- */
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.goto(URL);
  await page.waitForSelector(tid("story-scene"));
  // Language from the game's own switch (the site keeps it in a cookie).
  // The PT/EN switch lives in the ⚙ settings menu (top bar).
  const lang = tid(LANG === "en" ? "settings-lang-en" : "settings-lang-pt");
  await page.click(tid("topbar-settings"));
  await page.waitForSelector(lang);
  if ((await page.getAttribute(lang, "aria-pressed")) !== "true") {
    await page.click(lang);
    await page.waitForFunction((sel) => document.querySelector(sel)?.getAttribute("aria-pressed") === "true", lang);
  }
  await page.click(tid("settings-close"));
  await sleep(800);
  await page.locator(tid("scene-next")).waitFor({ state: "visible" });
  await snap("abertura");
  await playScene();

  /* 2. Agency creation ------------------------------------------------ */
  await page.waitForSelector(tid("setup-form"));
  await page.fill(tid("setup-agency"), "Agência Lumen");
  await page.fill(tid("setup-manager"), "Kelvin");
  await snap("criacao-agencia");
  await click("setup-start");

  /* 3. First audition ------------------------------------------------- */
  await playScene("cena-audicao");
  await page.waitForSelector(tid("audition-candidate"));
  await snap("primeira-audicao");
  const cards = page.locator(tid("audition-candidate"));
  // A tap during the reveal only turns that card, so skip the reveal before picking.
  const skipReveal = page.locator(tid("audition-skip-reveal"));
  if (await skipReveal.isVisible().catch(() => false)) await skipReveal.click();
  await page.waitForSelector(`${tid("audition-screen")}:not([data-revealing])`);
  for (let i = 0; i < 3; i += 1) await cards.nth(i).click();
  await snap("audicao-escolhidas");
  await click("audition-hire");
  await playScene("cena-pos-audicao");

  /* 4. Guided tutorial ------------------------------------------------ */
  await page.waitForSelector(tid("tutorial-overlay"));
  const doStep = {
    pick: () => page.locator(`${tid("trainee-toggle")}:visible`).first().click(),
    staff: () => page.locator(`${tid("teacher-hire-vocal")}:visible`).first().click(),
    speed: () => click("speed-1"),
  };
  const stepsSeen = [];
  const tutShots = new Set(["welcome", "resources", "pick", "staff", "jobs", "speed"]);
  for (let i = 0; i < 40 && (await visible("tutorial-overlay")); i += 1) {
    const overlay = page.locator(tid("tutorial-overlay"));
    const id = await overlay.getAttribute("data-step-id");
    const waiting = (await overlay.getAttribute("data-waiting")) === "true";
    if (!stepsSeen.includes(id)) stepsSeen.push(id);
    await sleep(300); // the highlight follows its target
    if (tutShots.delete(id)) await snap(`tutorial-${id}`);
    if (waiting) await doStep[id]?.();
    else await click("tutorial-next");
    await sleep(250);
  }
  if (stepsSeen.join() !== TUT_STEP_IDS.join()) throw new Error(`tutorial steps: ${stepsSeen.join()}`);
  report.steps.push(`tutorial done (${stepsSeen.length} steps)`);

  /* 4b. Settings menu ------------------------------------------------- */
  await click("topbar-settings");
  await page.waitForSelector(tid("settings-menu"));
  await snap("ajustes");
  await click("settings-close");

  /* 5. First week in real time ---------------------------------------- */
  // Everyone trains something different, and one trainee takes a paid job (tutorial goal).
  await click("tab-trainees");
  const trainCards = page.locator(tid("trainee-card"));
  const plan = ["vocal", "dance", "rap"];
  for (let i = 0; i < (await trainCards.count()); i += 1) {
    const button = trainCards.nth(i).locator(tid(`activity-${plan[i % plan.length]}`));
    if (await button.count()) await button.click();
  }
  await click("tab-jobs");
  const offers = page.locator(`${tid("job-offer")}:visible`);
  for (let i = 0; i < (await offers.count()); i += 1) {
    await offers.nth(i).click();
    await page.waitForSelector(tid("proposal-modal"));
    const ok = page.locator(`${live("proposal-trainee")}:enabled`);
    if (await ok.count()) {
      await ok.first().click();
      if (!report.proposalShot) { report.proposalShot = true; await snap("proposta"); }
      await click("proposal-accept");
      break;
    }
    await click("proposal-close");
  }
  // One-time hints pause the clock and sit over the time bar on phones: close them first.
  for (let i = 0; i < 5 && (await handlePopups()); i += 1) await sleep(150);
  await click("speed-3");
  const weekStart = Date.now();
  let lastDay = -1;
  while (Date.now() - weekStart < 90000) {
    if (await handlePopups()) { await sleep(150); continue; }
    if (await visible("audition-screen")) { await click("audition-leave"); continue; }
    if ((await step()) !== "hub") { await sleep(200); continue; }
    if ((await page.getAttribute(tid("speed-3"), "aria-pressed").catch(() => "true")) !== "true") await click("speed-3").catch(() => {});
    const day = (await saved())?.day ?? 0;
    if (day !== lastDay) { lastDay = day; }
    if (day >= 8) break;
    await sleep(300);
  }
  // The new day may have opened a popup over the time bar after the last check.
  for (let i = 0; i < 6; i += 1) {
    if (await page.locator(`${live("speed-0")}:visible`).first().click({ timeout: 1500 }).then(() => true, () => false)) break;
    await handlePopups();
  }
  await snap("primeira-semana-agencia");
  await click("tab-goals");
  await page.waitForSelector(tid("weekly-goal"));
  await snap("primeira-semana-metas");
  report.steps.push(`first week played to day ${lastDay + 1}`);

  /* 5b. R4: 7-day strip and the national audition locked in Fase 0 ---- */
  if (!(await visible("week-strip"))) throw new Error("no 7-day strip");
  const stripDays = await page.locator(`${tid("week-strip-day")}:visible`).count();
  if (stripDays !== 7) throw new Error(`7-day strip shows ${stripDays} days`);
  await click("tab-auditions");
  await page.waitForSelector(`${tid("national-locked")}:visible`);
  if (!(await page.locator(tid("audition-open-national")).isDisabled())) throw new Error("national audition open in Fase 0");
  await snap("audicoes-nacional-bloqueada");
  report.steps.push("strip with 7 days, national audition locked before the YG news");

  /* 5c. The Stage ------------------------------------------------------- */
  const loadSave = async (game) => {
    await click("topbar-settings");
    await click("settings-save");
    await page.waitForSelector(tid("save-modal"));
    await page.fill(tid("save-import-text"), await exportCode(game));
    await click("save-import-apply");
    await page.waitForSelector(tid("save-confirm"));
    await click("save-confirm-yes");
  };
  /* 5d. Package P2: routine and building -------------------------------- */
  const packageTwo = async () => {
    const closePopups = async () => { for (let i = 0; i < 8 && (await handlePopups()); i += 1) await sleep(200); };
    const sheetGone = (id) => page.waitForSelector(tid(`sheet-${id}`), { state: "detached" });
    const check = async (what, ok) => { if (!ok(await saved())) throw new Error(`P2: ${what}`); };
    const openWindow = async (tab, door, id) => {
      await closePopups();
      await click(tab);
      await click(door);
      await page.waitForSelector(tid(`sheet-${id}`));
      await sleep(500);
      await closePopups();
      if (!report.hints.includes(id)) throw new Error(`P2: no first-time hint for ${id}`);
    };
    const start = fastForwardToDay(await saved(), 128);
    await loadSave({ ...start, money: 200_000_000, building: undefined, staff: undefined, routine: undefined, harmony: 20 });
    await toHub();

    await openWindow("tab-trainees", "open-planner", "planner");
    await click("planner-preset-balanced");
    await click("planner-day-2");
    await click("planner-block-group");
    await snap("p2-agenda");
    await click("planner-save");
    await page.waitForSelector(tid("planner-saved"));
    await snap("p2-agenda-salva");
    await click("planner-saved");
    await sheetGone("planner");
    await check("the week was not saved", (g) => g.routine?.group?.length === 7 && g.routine.group[2].kind === "group");

    await openWindow("tab-trainees", "open-group", "group");
    await click("group-attr-dance");
    if (!(await page.locator(`${tid("group-start")}:enabled`).count())) await click("group-all");
    await snap("p2-treino-em-grupo");
    await click("group-start");
    await sheetGone("group");
    await check("nobody went to the group session", (g) => g.trainees.filter((t) => t.activity.kind === "group" && t.activity.attr === "dance").length >= 2);

    await openWindow("tab-trainees", "open-harmony", "harmony");
    await snap("p2-harmonia");
    await click("sheet-close");
    await sheetGone("harmony");

    await openWindow("tab-agency", "open-works", "works");
    await click("works-card-cafe");
    await click("works-start");
    await click("works-confirm");
    await sleep(500);
    await snap("p2-reforma");
    await check("the café works did not start", (g) => g.building?.now?.id === "cafe" && g.money === 170_000_000);
    await click("sheet-close");
    await sheetGone("works");

    await openWindow("tab-agency", "open-staff", "staff");
    await click("staff-role-stylist");
    await click("staff-card-heo-miran");
    await click("staff-hire");
    await sleep(500);
    await snap("p2-equipe");
    await check("the stylist was not hired", (g) => g.staff?.some((p) => p.id === "heo-miran"));
    await click("sheet-close");
    await sheetGone("staff");

    // The clock runs until the café opens: a harmony point, the works and the salaries all go through it.
    const nearEnd = await saved();
    await loadSave({ ...nearEnd, building: { ...nearEnd.building, now: { ...nearEnd.building.now, endDay: nearEnd.day + 1 } } });
    await toHub();
    await closePopups();
    await click("speed-3");
    for (let i = 0; i < 60 && !(await visible("sheet-opening")); i += 1) if (!(await handlePopups())) await sleep(250);
    await sleep(2200);
    await snap("p2-inauguracao");
    for (let i = 0; i < 8 && (await visible("opening-next")); i += 1) { await click("opening-next"); await sleep(250); }
    await sheetGone("opening");
    await check("the café did not open", (g) => g.building?.done.includes("cafe") && !g.building.opening);
    await click("speed-0").catch(() => {});

    // Vanta's call: a talk can go either way, so the raise is the answer that can be checked.
    const calm = await saved();
    await loadSave({ ...calm, event: null, proposal: null, suggestion: null, poach: { staffId: "heo-miran", day: calm.day } });
    await page.waitForSelector(tid("sheet-poach"));
    await sleep(900);
    await snap("p2-vanta");
    for (let i = 0; i < 8 && (await visible("poach-next")); i += 1) { await click("poach-next"); await sleep(250); }
    await snap("p2-vanta-escolha");
    await click("poach-raise");
    await sleep(1200);
    await snap("p2-vanta-resposta");
    for (let i = 0; i < 8 && (await visible("poach-next")); i += 1) { await click("poach-next"); await sleep(250); }
    await sheetGone("poach");
    const salary = calm.staff.find((p) => p.id === "heo-miran").salary;
    await check("the raise was not saved", (g) => !g.poach && g.staff.find((p) => p.id === "heo-miran")?.salary > salary);
    await closePopups();
    report.steps.push("P2: week saved, group session, harmony, café built and opened, stylist hired, Vanta answered");
  };
  if (P2_ONLY) { await packageTwo(); report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }

  // Street stage: day 14, card on top of the jobs, two trainees, played by the robot.
  const atStreet = fastForwardToDay(await saved(), STREET_FIRST_DAY);
  for (const t of atStreet.trainees) { if (t.activity.kind !== "job") t.energy = 80; }
  await loadSave(atStreet);
  await toHub();
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  await click("tab-jobs");
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  if ((await page.locator(`${tid("street-card")}:visible`).getAttribute("data-open")) !== "true") throw new Error("street stage not open on day 14");
  await snap("palco-cartao-rua");
  const beforeStreet = await saved();
  await click("street-open");
  await page.waitForSelector(tid("street-setup"));
  const singers = page.locator(`${tid("street-trainee")}:visible`);
  for (let i = 0; i < Math.min(2, await singers.count()); i += 1) await singers.nth(i).click();
  await snap("palco-rua-escolha");
  await click("street-start");
  await stageReady();
  await click("stage-mode-play");
  await click("stage-level-easy");
  await snap("palco-rua-inicio");
  await click("stage-start");
  const street = await playNotes();
  await songAt(9);
  await snap("palco-rua-tocando");
  await page.waitForSelector(tid("street-result"), { timeout: 60000 });
  await sleep(900);
  await snap("palco-rua-resultado");
  const afterStreet = await saved();
  const sp = afterStreet.street;
  if (!sp || sp.day !== beforeStreet.day || sp.performance?.mode !== "play") throw new Error("street stage not saved");
  if (sp.performance.accuracy < 0.8) throw new Error(`the robot hit only ${sp.performance.accuracy} on the street`);
  if (afterStreet.fame !== beforeStreet.fame || afterStreet.fans <= beforeStreet.fans) throw new Error("street rewards");
  await click("street-done");
  await page.waitForSelector(tid("hub"));
  if ((await page.locator(`${tid("street-card")}:visible`).getAttribute("data-open").catch(() => null)) === "true") throw new Error("street stage still open after playing");
  report.steps.push(`street stage played (${street.count} notes, accuracy ${sp.performance.accuracy}, grade ${sp.grade}, +${sp.fans} fans)`);

  // December showcase.
  const atShow = fastForward(await saved(), (s) => s.step === "showcase-setup", false, true);
  for (const t of atShow.trainees) { if (t.activity.kind !== "job") { t.energy = 85; t.mood = 80; } }
  if (atShow.day < SHOWCASE_DAY) throw new Error("showcase too early");
  const pickShow = async () => {
    await page.waitForSelector(tid("showcase-setup"));
    await sleep(1100); // the cards come in one by one
    const cards = page.locator(`${tid("showcase-trainee")}:visible`);
    for (let i = 0; i < Math.min(3, await cards.count()); i += 1) await cards.nth(i).click();
    await click("showcase-start");
    await stageReady();
  };
  await loadSave(atShow);
  await pickShow();
  await click("stage-mode-play");
  await click("stage-level-normal");
  const others = page.locator('[data-testid^="stage-killing-"]');
  if (await others.count()) await others.last().click();
  await snap("palco-showcase-inicio");
  const beforeShow = await saved();
  await click("stage-start");
  await songAt(3);
  // The tab goes to the background: the song stops by itself.
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  await page.waitForSelector(tid("stage-pause-window"));
  const frozen = await page.evaluate(() => window.__msStage.time());
  await snap("palco-pausa");
  if (Math.abs((await page.evaluate(() => window.__msStage.time())) - frozen) > 0.001) throw new Error("the song kept going while paused");
  await click("stage-resume");
  await page.waitForSelector(tid("stage-count"));
  await songAt(frozen + 0.5);
  // Restart from the pause window: the same song, from the count-in, with nothing counted yet.
  await click("stage-pause");
  await click("stage-restart");
  await page.waitForFunction(() => window.__msStage.time() < 0, null, { timeout: 5000 });
  if ((await page.evaluate(() => window.__msStage.notes().some((n) => n.state !== "coming")))) throw new Error("restart kept notes already played");
  await songAt(1);
  // Reload in the middle of the song: back to the choice, nothing spent.
  await page.reload();
  await page.waitForSelector(tid("showcase-setup"));
  const reloaded = await saved();
  if (reloaded.step !== "showcase-setup" || reloaded.money !== beforeShow.money || reloaded.showcase) throw new Error("a reload in the middle of the song changed the save");
  report.steps.push("pause on hidden tab, count-in and reload in the middle of the song");

  // Automatic mode, skipped after a while; then the same showcase again, played to the end.
  await pickShow();
  await click("stage-mode-auto");
  await snap("palco-auto-inicio");
  await click("stage-start");
  await songAt(12);
  await snap("palco-auto");
  await click("stage-skip");
  const showResult = async (name) => {
    await page.waitForSelector(tid("showcase-result"), { timeout: 60000 });
    await page.waitForSelector(`${tid("showcase-result")}:not([data-playing])`);
    await snap(name);
    return (await saved()).showcase;
  };
  const auto = await showResult("palco-showcase-auto-resultado");
  if (auto.performance?.mode !== "auto" || auto.performance.accuracy !== 0.5) throw new Error("automatic showcase must be 0.5");
  await click("showcase-back");
  await toHub();

  await loadSave(atShow);
  await pickShow();
  await click("stage-mode-play");
  await click("stage-level-normal");
  await click("stage-start");
  const show = await playNotes();
  await songAt(18);
  await snap("palco-showcase-tocando");
  await songAt(25);
  await snap("palco-showcase-killing");
  const played = await showResult("palco-showcase-resultado");
  if (played.performance?.mode !== "play" || played.performance.accuracy < 0.8) throw new Error(`the robot hit only ${played.performance?.accuracy} at the showcase`);
  if (played.score < auto.score) throw new Error("playing well scored less than automatic");
  if (!(await visible("stage-breakdown"))) throw new Error("no training / performance split");
  await click("showcase-back");
  await toHub();
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  report.steps.push(`showcase: automatic ${auto.score} (${auto.grade}), played ${played.score} (${played.grade}) with ${show.count} notes and accuracy ${played.performance.accuracy}`);
  if (STAGE_ONLY) { report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`)); await context.close(); return; }

  /* 6. Jump to the monthly evaluation through Save / load ------------- */
  const current = await saved();
  const atEval = fastForwardToEvaluation(current);
  const code = await exportCode(atEval);
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  if (await visible("topbar-save")) await click("topbar-save");
  else { await click("tab-agency"); await click("agency-save"); }
  await page.waitForSelector(tid("save-modal"));
  await page.fill(tid("save-import-text"), code);
  await click("save-import-apply");
  await page.waitForSelector(tid("save-confirm"));
  await snap("salvar-carregar");
  await click("save-confirm-yes");
  await page.waitForSelector(tid("eval-setup"));
  await snap("avaliacao-preparo");
  // Try another performance type for the first trainee, then start.
  await page.locator(tid("eval-trainee")).first().locator(tid("eval-type-free")).click();
  // P4: the song before the judges is optional; packageFour plays it.
  await click((await visible("eval-stage-skip")) ? "eval-stage-skip" : "eval-begin");
  await page.waitForSelector(tid("eval-result"));
  let reveals = 0;
  while (await visible("eval-reveal-next")) {
    if (reveals === 1) await snap("avaliacao-revelando");
    await click("eval-reveal-next");
    reveals += 1;
    await sleep(150);
  }
  await page.waitForSelector(tid("eval-summary"));
  await snap("avaliacao-resultado");
  report.grade = await page.getAttribute(tid("eval-summary"), "data-grade");
  await click("eval-back");
  await toHub();
  await handlePopups();
  await snap("depois-da-avaliacao");
  report.steps.push(`monthly evaluation played (${reveals} trainees, group grade ${report.grade})`);
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  if (!report.hints.includes("nationalOpen")) throw new Error("no Han Seol hint when national auditions open");

  /* 6b. R4: exhaustion warning and a full agency (10/10) ---------------- */
  let full = await saved();
  for (let guard = 0; full.trainees.length < ROSTER_MAX && guard < 10; guard += 1) {
    full = openAudition({ ...full, money: 10 * ECONOMY.startMoney, auditionCooldown: { local: 0, national: 0, global: 0 } }, "local");
    full = hireCandidates(full, full.candidates.slice(0, ROSTER_MAX - full.trainees.length).map((c) => c.id));
    full = dismissAudition(full);
  }
  full.auditionCooldown = { local: 0, national: 0, global: 0 };
  full.money = Math.max(full.money, 200_000_000);
  full.event = null; full.proposal = null; full.suggestion = null;
  const tiredOne = full.trainees[0];
  tiredOne.activity = { kind: "rest" };
  tiredOne.energy = 40;
  full.jobs = [{ id: "j-r4", kind: "dancer", rank: "B", client: 1, days: 3, pay: 3_000_000, fame: 2, fans: 20, need: null, expiresDay: full.day + 5 }, ...full.jobs.slice(0, 2)];
  await click("topbar-settings");
  await click("settings-save");
  await page.waitForSelector(tid("save-modal"));
  await page.fill(tid("save-import-text"), await exportCode(full));
  await click("save-import-apply");
  await page.waitForSelector(tid("save-confirm"));
  await click("save-confirm-yes");
  await toHub();
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  await click("tab-jobs");
  await page.locator(`${tid("job-offer")}[data-job-id="j-r4"]:visible`).click();
  await page.waitForSelector(tid("proposal-modal"));
  await page.locator(`${live("proposal-trainee")}[data-trainee-id="${tiredOne.id}"]`).click();
  await page.waitForSelector(`${tid("exhaust-warn")}:visible`);
  await snap("aviso-exaustao");
  await click("proposal-close");
  await sleep(300);
  report.steps.push("exhaustion warning shown");

  await click("tab-auditions");
  await page.waitForSelector(`${tid("roster-full")}:visible`);
  const countText = await page.locator(`${tid("roster-count")}:visible`).first().textContent();
  if (!countText?.includes(`${ROSTER_MAX}/${ROSTER_MAX}`)) throw new Error(`roster count: ${countText}`);
  await click("audition-open-local");
  await page.waitForSelector(tid("audition-screen"));
  await page.waitForSelector(`${tid("roster-full-banner")}:visible`);
  await sleep(4000); // the cards turn one by one
  await snap("audicao-agencia-cheia");
  await click("audition-leave");
  await toHub();
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(200);
  await click("tab-trainees");
  const leaving = page.locator(`${tid("trainee-card")}:visible`).last();
  const leavingId = await leaving.getAttribute("data-trainee-id");
  await leaving.locator(tid("trainee-toggle")).click();
  await leaving.locator(tid("release-contract")).click();
  await page.waitForSelector(`${tid("release-confirm-yes")}:visible`);
  await snap("encerrar-contrato");
  await click("release-confirm-yes");
  await sleep(400);
  const afterRelease = await saved();
  if (afterRelease.trainees.length !== ROSTER_MAX - 1 || afterRelease.trainees.some((t) => t.id === leavingId)) throw new Error("release did not free a place");
  if (afterRelease.log[0]?.key !== "logRelease") throw new Error("no release line in the log");
  await snap("contrato-encerrado");
  report.steps.push(`agency full (${ROSTER_MAX}/${ROSTER_MAX}) banner, contract ended (${afterRelease.trainees.length}/${ROSTER_MAX})`);

  await packageTwo();

  /* 7. Loan warning (1 Sep 2023) and the installment --------------------- */
  const atWarning = fastForwardToDay(await saved(), 334);
  await click("topbar-settings");
  await click("settings-save");
  await page.waitForSelector(tid("save-modal"));
  await page.fill(tid("save-import-text"), await exportCode(atWarning));
  await click("save-import-apply");
  await page.waitForSelector(tid("save-confirm"));
  await click("save-confirm-yes");
  await toHub();
  await click("speed-1");
  for (let i = 0; i < 80 && !report.hints.includes("loanSoon"); i += 1) {
    if (!(await handlePopups())) await sleep(250);
  }
  if (!report.hints.includes("loanSoon")) throw new Error("no loan warning hint");
  await click("speed-0").catch(() => {});
  await click("tab-agency");
  await snap("financas-parcela");
  report.steps.push("loan warning shown");

  /* 8. R3: a late installment (1 Oct 2023 without cash for it) ----------- */
  const beforeLate = fastForwardToDay(await saved(), LOAN_REPAY_DAY - 1);
  // Cash for the bills of the 1st, but not for the installment.
  // Nobody gets paid that day either.
  const broke = { ...beforeLate, activeJobs: (beforeLate.activeJobs ?? []).map((j) => ({ ...j, pay: 0 })), money: billsCost(beforeLate) + Math.floor(loanInstallment(beforeLate, LOAN_REPAY_DAY) / 2) };
  await click("topbar-settings");
  await click("settings-save");
  await page.waitForSelector(tid("save-modal"));
  await page.fill(tid("save-import-text"), await exportCode(broke));
  await click("save-import-apply");
  await page.waitForSelector(tid("save-confirm"));
  await click("save-confirm-yes");
  await toHub();
  await click("speed-1");
  // A day takes 10 s and starts again after each popup, so a slow machine needs more than one try.
  for (let i = 0; i < 300 && ((await saved())?.day ?? 0) < LOAN_REPAY_DAY; i += 1) {
    if (!(await handlePopups())) await sleep(200);
  }
  await click("speed-0").catch(() => {});
  const late = await saved();
  const lateEntry = late.log.find((e) => e.key === "logLoanLate");
  if (!lateEntry) throw new Error(`no late installment in the log (day ${late.day} of ${LOAN_REPAY_DAY}, cash ${late.money})`);
  if (late.loan !== broke.loan + lateEntry.vars.fine) throw new Error(`debt ${late.loan} should be ${broke.loan} + fine ${lateEntry.vars.fine}`);
  const slid = await page.evaluate(() => { const root = document.querySelector('[data-testid="monster-stage"]'); root.scrollTop = 500; return root.scrollTop; });
  if (slid) throw new Error(`the whole game slid up ${slid} px`);
  const toastText = (await page.locator(tid("toast")).allTextContents().catch(() => [])).join(" | ");
  await snap("parcela-atrasada-aviso");
  // Clear any popup (proposal, first-time hint) that may cover the tabs.
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(300);
  await click("tab-goals");
  const logText = await page.locator("li", { hasText: /Multa|Fine|logLoanLate/ }).first().textContent().catch(() => "");
  await snap("parcela-atrasada-registro");
  const wired = /Multa|Fine/.test(toastText) && /Multa|Fine/.test(logText ?? "");
  report.steps.push(`late installment: fine ₩${lateEntry.vars.fine / 1e6} mi, −${lateEntry.vars.fame} fame (${wired ? "toast and log text shown" : "text not wired in HubScreen/GoalsPanel yet: financeText()"})`);

  await packageThree();
  await packageFour();
  await packageFive();
  await packageSix();
  await debutPackage();
  await debutPackageTwo();
  await debutPackageThree();
  await promoPackage();
  await clubPackage();

  report.errors.push(...errors.map((e) => `[${vp.name}] ${e}`));
  await context.close();
}

/* ------------------------------------------------------------------ */

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const summary = [];
let failed = false;
for (const vp of VIEWPORTS) {
  const report = { shots: [], steps: [], errors: [], hints: [] };
  console.log(`Playtest ${vp.name} (${vp.viewport.width}x${vp.viewport.height}, ${LANG})`);
  try {
    await run(vp, browser, report);
  } catch (e) {
    failed = true;
    await browser.contexts().at(-1)?.pages()[0]?.screenshot({ path: `${OUT}${PREFIX}${vp.name}-failed.png` }).catch(() => {});
    report.errors.push(`[${vp.name}] FAILED: ${e.message.split("\n").filter((l, i) => !i || /Timeout|locator|intercepts/.test(l)).slice(0, 3).join(" / ")} ${(e.stack ?? "").split("\n").find((l) => l.includes("playtest.mjs:")) ?? ""}`);
  }
  summary.push({ viewport: vp.name, ...report });
}
await browser.close();

for (const r of summary) {
  console.log(`\n${r.viewport}: ${r.steps.join(" -> ") || "(no steps)"}; ${r.shots.length} screenshots; hints: ${r.hints.join(", ")}`);
  for (const e of r.errors) console.log(`  ${e}`);
}
process.exit(failed ? 1 : 0);
