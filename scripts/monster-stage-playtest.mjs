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
 * Screenshots at 1440x900 and 390x844. Everything is found by data-testid.
 *
 * Run with the dev server up (npx next dev -p 3101):
 *   node scripts/monster-stage-playtest.mjs [--url http://localhost:3101] [--out <folder>/] [--lang pt|en] [--only 1440|390] [--prefix r3-prog-]
 * Playwright comes from the machine (NODE_PATH); nothing is added to package.json.
 * Needs Node 22.18 or newer (it imports the .ts rules directly).
 */

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

import {
  ATTRS, ECONOMY, LOAN_REPAY_DAY, ROSTER_MAX, acceptSuggestion, advanceDay, auditionLocked, billsCost, closeProposal, dismissAudition, hireCandidates, loanInstallment, openAudition,
  setActivity,
} from "../src/app/games/monster-stage/engine.ts";
import { resolveEvent, runShowcase, startVantaOffer, storyTick } from "../src/app/games/monster-stage/phase0.ts";
import { bestType, phase1Tick, runEvaluation, startPhase1 } from "../src/app/games/monster-stage/phase1.ts";
import { TUT_STEP_IDS } from "../src/app/games/monster-stage/tutorial-copy.ts";
import { exportCode } from "../src/app/games/monster-stage/save.ts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = arg("url", "http://localhost:3101").replace(/\/$/, "");
const URL = `${BASE}/games/monster-stage`;
const OUT = arg("out", "/mnt/project-files/monster-stage/etapa-r/").replace(/\/?$/, "/");
const LANG = arg("lang", "pt") === "en" ? "en" : "pt-BR";
const ONLY = arg("only", "");
const PREFIX = arg("prefix", "r4-prog-");
const SAVE_KEY = "monster-stage:v1";

const VIEWPORTS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
].filter((v) => !ONLY || v.name === ONLY);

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

function fastForward(start, done, playEvals = false) {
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
    s = phase1Tick(storyTick(advanceDay(s).state));
  }
  if (!done(s)) throw new Error("fast-forward did not reach its target");
  // Money for the long jump: the test is about the screens, not about surviving.
  return { ...s, money: Math.max(s.money, 50_000_000) };
}

/* ------------------------------------------------------------------ */
/* Browser helpers                                                     */
/* ------------------------------------------------------------------ */

async function run(vp, browser, report) {
  const context = await browser.newContext({
    viewport: vp.viewport, isMobile: vp.isMobile ?? false, hasTouch: vp.hasTouch ?? false,
    locale: LANG, acceptDownloads: true,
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
  const click = (id) => page.locator(`${live(id)}:visible`).first().click();
  const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), SAVE_KEY);

  /** Clicks through a story scene. Text may type itself first: keep clicking until the step changes. */
  // After loading a save, a one-time story scene (e.g. the 8-trainee talk) may come before the hub.
  const toHub = async () => {
    await page.waitForSelector(`${tid("hub")}, ${tid("story-scene")}`);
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
    return false;
  };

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
  await click("speed-0");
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

  /* 6. Jump to the monthly evaluation through Save / load ------------- */
  const current = await saved();
  const atEval = fastForwardToEvaluation(current);
  const code = await exportCode(atEval);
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
  await click("eval-begin");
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
  const broke = { ...beforeLate, money: billsCost(beforeLate) + Math.floor(loanInstallment(beforeLate, LOAN_REPAY_DAY) / 2) };
  await click("topbar-settings");
  await click("settings-save");
  await page.waitForSelector(tid("save-modal"));
  await page.fill(tid("save-import-text"), await exportCode(broke));
  await click("save-import-apply");
  await page.waitForSelector(tid("save-confirm"));
  await click("save-confirm-yes");
  await toHub();
  await click("speed-1");
  for (let i = 0; i < 80 && ((await saved())?.day ?? 0) < LOAN_REPAY_DAY; i += 1) {
    if (!(await handlePopups())) await sleep(200);
  }
  await click("speed-0").catch(() => {});
  const late = await saved();
  const lateEntry = late.log.find((e) => e.key === "logLoanLate");
  if (!lateEntry) throw new Error("no late installment in the log");
  if (late.loan !== broke.loan + lateEntry.vars.fine) throw new Error(`debt ${late.loan} should be ${broke.loan} + fine ${lateEntry.vars.fine}`);
  const toastText = (await page.locator(tid("toast")).allTextContents().catch(() => [])).join(" | ");
  await snap("parcela-atrasada-aviso");
  // Clear any popup (proposal, first-time hint) that may cover the tabs.
  for (let i = 0; i < 6 && (await handlePopups()); i += 1) await sleep(300);
  await click("tab-goals");
  const logText = await page.locator("li", { hasText: /Multa|Fine|logLoanLate/ }).first().textContent().catch(() => "");
  await snap("parcela-atrasada-registro");
  const wired = /Multa|Fine/.test(toastText) && /Multa|Fine/.test(logText ?? "");
  report.steps.push(`late installment: fine ₩${lateEntry.vars.fine / 1e6} mi, −${lateEntry.vars.fame} fame (${wired ? "toast and log text shown" : "text not wired in HubScreen/GoalsPanel yet: financeText()"})`);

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
    report.errors.push(`[${vp.name}] FAILED: ${e.message.split("\n").filter((l) => /Timeout|locator|intercepts/.test(l)).slice(0, 3).join(" / ")} ${(e.stack ?? "").split("\n").find((l) => l.includes("playtest.mjs:")) ?? ""}`);
  }
  summary.push({ viewport: vp.name, ...report });
}
await browser.close();

for (const r of summary) {
  console.log(`\n${r.viewport}: ${r.steps.join(" -> ") || "(no steps)"}; ${r.shots.length} screenshots; hints: ${r.hints.join(", ")}`);
  for (const e of r.errors) console.log(`  ${e}`);
}
process.exit(failed ? 1 : 0);
