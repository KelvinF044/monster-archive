/**
 * Monster Stage economy simulation: plays many games with the real (pure) rules and prints money,
 * bankruptcy, weekly goals, phase goals and monthly evaluation results per play style.
 *
 * Run (no extra dependency; Node strips the TypeScript types of the rules by itself):
 *   node scripts/monster-stage-sim.mjs                 # 1000 games per style, days 0 to 273
 *   node scripts/monster-stage-sim.mjs --games 200 --days 150 --seed 7 --json
 * Needs Node 22.18 or newer (on Node 22.6 to 22.17 add --experimental-strip-types).
 *
 * The loan is repaid from day 365 (1 Oct 2023): use --days 425 (end of Nov 2023) to see it.
 * It only reads the rules (engine.ts, phase0.ts, phase1.ts, weekly.ts); no value is changed.
 * The three styles are rough player models, not optimal play:
 *   cauteloso   - spends little: 1 teacher with paid classes, local auditions only with a full bank
 *                 (team of 5 in Fase 0, 7 in Fase 1), picks the choice that costs no money, sells to Vanta.
 *   equilibrado - 2 teachers, local/national auditions with a reserve, takes jobs with rested trainees.
 *   gastador    - all 3 teachers at once, national auditions as soon as possible, best candidates,
 *                 always the generous event choice, bank loan when cash runs low.
 */

import {
  ATTRS, ECONOMY, JOB_PAY_SCALE, LOAN_REPAY_DAY, acceptSuggestion, advanceDay, assignJob, canTakeJob, closeProposal, dismissAudition,
  hireCandidates, hireTeacher, jobFit, monthlyCost, newGame, openAudition, auditionLocked, rollFirstAudition, setActivity,
  takeBankLoan, teacherOffers, toggleClasses,
} from "../src/app/games/monster-stage/engine.ts";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

import { SONG_ATTRS, TEAM_GOAL, resolveEvent, runShowcase, stageScore, startVantaOffer, storyTick } from "../src/app/games/monster-stage/phase0.ts";
import { EVAL_GOAL, TEAM_GOAL_P1, bestType, phase1Tick, runEvaluation, startPhase1 } from "../src/app/games/monster-stage/phase1.ts";

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? Number(args[i + 1]) : fallback;
};
const GAMES = opt("games", 1000);
const END_DAY = opt("days", 273); // 30 Jun 2023: six monthly evaluations (Jan to Jun)
const SEED = opt("seed", 1);
const AS_JSON = args.includes("--json");
const CHECKPOINTS = [30, 60, 90, 120];
const M = 1_000_000;

/** Seeded Math.random so a run always gives the same numbers (newGame and a few UI helpers use it). */
function seedMathRandom(seed) {
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Play styles                                                         */
/* ------------------------------------------------------------------ */

const STYLES = {
  cauteloso: {
    teachers: ["vocal"], classes: true,
    auditionKinds: ["local"], auditionWhenTeamBelow: (g) => ((g.phase ?? 0) >= 1 ? TEAM_GOAL_P1 : TEAM_GOAL), auditionReserve: 150 * M, hireReserve: 120 * M, maxHires: 1,
    jobEnergy: 40, jobFromTraining: true, minJobPay: 0,
    eventChoice: "cheap", vanta: 0, loanBelow: null,
  },
  equilibrado: {
    teachers: ["vocal", "dance"], classes: false,
    auditionKinds: ["national", "local"], auditionWhenTeamBelow: () => TEAM_GOAL_P1, auditionReserve: 90 * M, hireReserve: 50 * M, maxHires: 2,
    jobEnergy: 60, jobFromTraining: false, minJobPay: 0,
    eventChoice: "a-if-affordable", vanta: 1, loanBelow: 0,
  },
  gastador: {
    teachers: ["vocal", "dance", "rap"], classes: false,
    auditionKinds: ["national", "local"], auditionWhenTeamBelow: () => TEAM_GOAL_P1, auditionReserve: 30 * M, hireReserve: 0, maxHires: 5,
    jobEnergy: 60, jobFromTraining: false, minJobPay: 10 * M * JOB_PAY_SCALE, // skips small jobs (2M when JOB_PAY_SCALE was 0.2)
    eventChoice: "a", vanta: 1, loanBelow: 20 * M,
  },
};

const avg = (t) => ATTRS.reduce((s, a) => s + t.attrs[a], 0) / ATTRS.length;
const value = (c) => (avg(c) + c.potential) / 2;

/** Events whose first choice costs money; the second one is free or cheaper (see EVENT_CHOICES in phase0.ts). */
const COSTLY_A = new Set(["cover", "cold", "birthday", "chicken"]);

function pickEventChoice(style, g) {
  const id = g.event.id;
  if (id === "vanta") return style.vanta;
  if (style.eventChoice === "a") return 0;
  if (style.eventChoice === "cheap") return COSTLY_A.has(id) ? 1 : 0;
  return COSTLY_A.has(id) && g.money < 30 * M ? 1 : 0;
}

/** Training plan: rest below 30 energy, back to work at 85; train the weakest attribute with a teacher. */
function planTraining(g) {
  const roles = g.teachers.map((t) => t.role);
  for (const t of g.trainees) {
    if (t.activity.kind === "job") continue;
    if (t.activity.kind === "train" && t.energy < 30) { g = setActivity(g, t.id, { kind: "rest" }); continue; }
    if (t.activity.kind === "rest" && t.energy < 85) continue;
    const pool = roles.length ? roles : ATTRS;
    const attr = pool.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
    if (t.activity.kind !== "train" || t.activity.attr !== attr) g = setActivity(g, t.id, { kind: "train", attr });
  }
  return g;
}

function takeJobs(style, g) {
  const jobs = [...g.jobs].sort((a, b) => b.pay - a.pay);
  for (const job of jobs) {
    if (job.pay < style.minJobPay) continue;
    const free = g.trainees
      .filter((t) => canTakeJob(t, job) && t.energy >= style.jobEnergy && (style.jobFromTraining || t.activity.kind === "rest"))
      .sort((a, b) => jobFit(b, job) - jobFit(a, job));
    if (free.length) g = assignJob(g, job.id, free[0].id);
  }
  return g;
}

function manageStaff(style, g) {
  for (const role of style.teachers) {
    if (g.teachers.some((t) => t.role === role)) continue;
    const offer = teacherOffers(g).find((o) => o.role === role);
    if (offer && g.money - ECONOMY.teacherHire >= style.hireReserve) g = hireTeacher(g, offer);
  }
  if (style.classes) for (const t of g.teachers) if (!t.teaching) g = toggleClasses(g, t.id);
  return g;
}

function maybeAudition(style, g) {
  if (g.trainees.length >= style.auditionWhenTeamBelow(g)) return g;
  for (const kind of style.auditionKinds) {
    if (auditionLocked(kind, g)) continue;
    if (g.money - ECONOMY.auditionCost[kind] < style.auditionReserve) continue;
    return openAudition(g, kind);
  }
  return g;
}

function hireFromAudition(style, g) {
  const room = 7 - g.trainees.length;
  const ranked = [...g.candidates].sort((a, b) => value(b) - value(a));
  const picked = [];
  let cost = 0;
  for (const c of ranked) {
    if (picked.length >= Math.min(room, style.maxHires)) break;
    if (g.money - cost - c.cost < style.hireReserve) continue;
    picked.push(c.id);
    cost += c.cost;
  }
  const next = picked.length ? hireCandidates(g, picked) : g;
  return next.candidates.length ? dismissAudition(next) : next;
}

function bestShowcase(g) {
  const available = g.trainees.filter((t) => t.activity.kind !== "job");
  let best = null;
  for (const song of Object.keys(SONG_ATTRS)) {
    const lineup = [...available].sort((a, b) => stageScore(b, song) - stageScore(a, song)).slice(0, 3);
    const power = lineup.reduce((s, t) => s + stageScore(t, song), 0);
    if (!best || power > best.power) best = { song, power, lineup: lineup.map((t) => t.id) };
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* One game                                                            */
/* ------------------------------------------------------------------ */

function playGame(styleName, seed) {
  const style = STYLES[styleName];
  seedMathRandom(seed);
  let g = newGame();
  g = { ...g, agencyName: "Sim", managerName: "Sim", step: "audition-intro", popups: true, tutorial: "skipped" };
  g = rollFirstAudition(g);
  const firstPick = [...g.candidates].sort((a, b) => value(b) - value(a)).slice(0, 3).map((c) => c.id);
  g = { ...hireCandidates(g, firstPick), step: "hub" };

  const out = { money: {}, everNegative: false, minMoney: g.money, weeks: 0, weeksDone: 0, evals: [], loans: 0, loanPaid: 0, phase0Goal: false, showcase: null };
  let lastWeek = -1;
  /** Reads what changed after time passed (a day, or the jump to 1 January in startPhase1). */
  const observe = () => {
    out.minMoney = Math.min(out.minMoney, g.money);
    if (g.money < 0) out.everNegative = true;
    if (CHECKPOINTS.includes(g.day) && out.money[g.day] === undefined) out.money[g.day] = g.money;
    if (g.weekReport && g.weekReport.index !== lastWeek) {
      lastWeek = g.weekReport.index;
      out.weeks += 1;
      if (g.weekReport.done) out.weeksDone += 1;
    }
  };

  while (g.day < END_DAY) {
    // Story screens the player clicks through.
    switch (g.step) {
      case "scene-vanta": g = startVantaOffer(g); continue;
      case "scene-invite": g = { ...g, step: "hub", seen: [...g.seen, "invite"] }; continue;
      case "showcase-setup": { const b = bestShowcase(g); g = runShowcase(g, b.lineup, b.song); out.showcase = g.showcase.grade; continue; }
      case "showcase-result": g = { ...g, step: "hub" }; continue;
      case "news":
        out.phase0Goal = g.trainees.length >= TEAM_GOAL && g.seen.includes("showcase");
        g = startPhase1({ ...g, step: "phase-done", phaseDone: true });
        observe();
        continue;
      case "phase1-intro": g = { ...g, step: "hub", seen: [...g.seen, "phase1"] }; continue;
      case "eval-setup": g = runEvaluation(g, Object.fromEntries(g.trainees.map((t) => [t.id, bestType(t)])), 5); continue;
      case "eval-result": out.evals.push(g.evals[0]); g = { ...g, step: "hub" }; continue;
      default: break;
    }

    // Popups first (the clock is paused while they are open).
    if (g.event) { g = resolveEvent(g, pickEventChoice(style, g)); continue; }
    if (g.proposal) {
      const job = g.jobs.find((j) => j.id === g.proposal);
      const who = job && g.trainees.filter((t) => canTakeJob(t, job)).sort((a, b) => jobFit(b, job) - jobFit(a, job))[0];
      g = who ? assignJob(g, job.id, who.id) : closeProposal(g);
      continue;
    }
    if (g.suggestion) { g = acceptSuggestion(g); continue; }
    if (g.candidates.length) { g = hireFromAudition(style, g); continue; }

    // The player's daily management.
    g = manageStaff(style, g);
    g = maybeAudition(style, g);
    if (g.candidates.length) continue;
    if (style.loanBelow !== null && g.money < style.loanBelow) { g = takeBankLoan(g); out.loans += 1; }
    g = planTraining(g);
    g = takeJobs(style, g);

    // One day passes, exactly like the agency clock in the UI.
    const day = advanceDay(g);
    for (const e of day.events) if (e.key === "eventLoanPaid") out.loanPaid += e.vars.pay;
    g = phase1Tick(storyTick(day.state));
    observe();
  }
  out.finalMoney = g.money;
  out.finalNegative = g.money < 0;
  out.trainees = g.trainees.length;
  out.fans = g.fans;
  out.fame = g.fame;
  out.monthly = monthlyCost(g);
  out.debt = g.loan;
  out.phase1Team = g.trainees.length >= TEAM_GOAL_P1;
  out.phase1Evals = out.evals.length >= EVAL_GOAL;
  return out;
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const quantile = (xs, q) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const pct = (n, d) => (d ? (100 * n) / d : 0);
const won = (n) => `${(n / M).toFixed(0)}M`;

/** Plays every game of one style and sums it up (runs inside a worker thread). */
function runStyle(styleName) {
  const games = Array.from({ length: GAMES }, (_, i) => playGame(styleName, SEED * 100_003 + i));
  const evals = games.flatMap((r) => r.evals);
  const grades = {};
  for (const e of evals) grades[e.grade] = (grades[e.grade] ?? 0) + 1;
  const byMonth = {};
  for (const r of games) r.evals.forEach((e) => { (byMonth[e.month] ??= []).push(e.average); });
  return {
    games: GAMES,
    money: Object.fromEntries(CHECKPOINTS.map((d) => {
      const xs = games.map((r) => r.money[d]).filter((x) => x !== undefined);
      return [d, { mean: mean(xs), p10: quantile(xs, 0.1), median: quantile(xs, 0.5), p90: quantile(xs, 0.9) }];
    })),
    lowestCashP10: quantile(games.map((r) => r.minMoney), 0.1),
    lowestCashMedian: quantile(games.map((r) => r.minMoney), 0.5),
    bankruptEverPct: pct(games.filter((r) => r.everNegative).length, GAMES),
    bankruptAtEndPct: pct(games.filter((r) => r.finalNegative).length, GAMES),
    loansPerGame: mean(games.map((r) => r.loans)),
    weeklyGoalsPct: pct(games.reduce((s, r) => s + r.weeksDone, 0), games.reduce((s, r) => s + r.weeks, 0)),
    phase0GoalPct: pct(games.filter((r) => r.phase0Goal).length, GAMES),
    phase1TeamPct: pct(games.filter((r) => r.phase1Team).length, GAMES),
    phase1EvalsPct: pct(games.filter((r) => r.phase1Evals).length, GAMES),
    evalAverage: mean(evals.map((e) => e.average)),
    evalByMonth: Object.fromEntries(Object.entries(byMonth).sort().map(([m, xs]) => [m, mean(xs)])),
    evalGrades: grades,
    finalMoneyMean: mean(games.map((r) => r.finalMoney)),
    loanPaidMean: mean(games.map((r) => r.loanPaid)),
    debtMean: mean(games.map((r) => r.debt)),
    finalTrainees: mean(games.map((r) => r.trainees)),
    finalFans: mean(games.map((r) => r.fans)),
    showcaseGrades: games.reduce((acc, r) => { if (r.showcase) acc[r.showcase] = (acc[r.showcase] ?? 0) + 1; return acc; }, {}),
  };
}

function print(report, seconds) {
  if (AS_JSON) {
    console.log(JSON.stringify({ games: GAMES, endDay: END_DAY, seed: SEED, report }, null, 2));
    return;
  }
  console.log(`Monster Stage economy simulation: ${GAMES} games per style, days 0-${END_DAY}, seed ${SEED} (${seconds.toFixed(1)} s)\n`);
  for (const [name, r] of Object.entries(report)) {
    console.log(`== ${name} ==`);
    for (const d of CHECKPOINTS) {
      const m = r.money[d];
      console.log(`  money day ${String(d).padStart(3)}: mean ${won(m.mean).padStart(6)} | p10 ${won(m.p10).padStart(6)} | median ${won(m.median).padStart(6)} | p90 ${won(m.p90).padStart(6)}`);
    }
    console.log(`  lowest cash in a game: median ${won(r.lowestCashMedian)} | p10 ${won(r.lowestCashP10)}`);
    console.log(`  bankrupt (cash < 0) at some point: ${r.bankruptEverPct.toFixed(1)}% | at day ${END_DAY}: ${r.bankruptAtEndPct.toFixed(1)}% | bank loans per game: ${r.loansPerGame.toFixed(2)}`);
    console.log(`  weekly goals met: ${r.weeklyGoalsPct.toFixed(1)}%`);
    console.log(`  Fase 0 goal (>= ${TEAM_GOAL} trainees + showcase by the news): ${r.phase0GoalPct.toFixed(1)}%`);
    console.log(`  Fase 1 so far: team of ${TEAM_GOAL_P1}: ${r.phase1TeamPct.toFixed(1)}% | ${EVAL_GOAL} evaluations done: ${r.phase1EvalsPct.toFixed(1)}%`);
    console.log(`  monthly evaluation: average score ${r.evalAverage.toFixed(1)} | by month ${Object.entries(r.evalByMonth).map(([m, v]) => `${m.slice(5)}:${v.toFixed(1)}`).join(" ")}`);
    console.log(`  evaluation grades: ${Object.entries(r.evalGrades).sort().map(([k, v]) => `${k} ${v}`).join(", ")} | showcase grades: ${Object.entries(r.showcaseGrades).sort().map(([k, v]) => `${k} ${v}`).join(", ")}`);
    console.log(`  loan: installments paid ${won(r.loanPaidMean)} (from day ${LOAN_REPAY_DAY}) | debt at day ${END_DAY}: ${won(r.debtMean)}`);
    console.log(`  at day ${END_DAY}: money ${won(r.finalMoneyMean)}, trainees ${r.finalTrainees.toFixed(1)}, fans ${r.finalFans.toFixed(0)}\n`);
  }
}

// One worker thread per style, so the three styles run side by side.
if (isMainThread) {
  const started = Date.now();
  const names = Object.keys(STYLES);
  const results = await Promise.all(names.map((style) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { style }, argv: process.argv.slice(2) });
    worker.once("message", resolve);
    worker.once("error", reject);
  })));
  print(Object.fromEntries(names.map((n, i) => [n, results[i]])), (Date.now() - started) / 1000);
} else {
  parentPort.postMessage(runStyle(workerData.style));
}
