import test from "node:test";
import assert from "node:assert/strict";

import {
  ECONOMY, EXHAUST_ENERGY, JOB_ENERGY_PER_DAY, M, NEWS_DAY, ROSTER_MAX, SUGGEST_MIN_ENERGY, advanceDay, auditionLocked, canBeSuggested,
  hireCandidates, jobWouldExhaust, makeSuggestion, newGame, openAudition, releaseTrainee, reserveIds, rollFirstAudition, rosterRoom,
} from "../src/app/games/monster-stage/engine.ts";
import { financeText } from "../src/app/games/monster-stage/finance-copy.ts";
import { INVITE_DAY, storyTick } from "../src/app/games/monster-stage/phase0.ts";
import { TRAINEE_OF_MONTH_MOOD, runEvaluation, upcomingDays } from "../src/app/games/monster-stage/phase1.ts";
import { migrateGame } from "../src/app/games/monster-stage/save.ts";

/** A hub game with `n` trainees (from repeated first auditions), plenty of money and one teacher. */
function agency(n, seed = 5) {
  let g = { ...newGame(), seed, step: "hub", agencyName: "T", managerName: "T", popups: true };
  while (g.trainees.length < n) {
    g = rollFirstAudition(g);
    g = hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  g.money = 10 * ECONOMY.startMoney;
  g.teachers = [{ id: "s1", name: "Choi Hana", role: "vocal", level: 1, salary: ECONOMY.teacherSalary, teaching: false }];
  for (const t of g.trainees) t.potential = 100;
  return g;
}

test("R4 · national auditions open only after the YG news; old saves past it keep them open", () => {
  const g = agency(3);
  assert.equal(auditionLocked("national", { ...g, day: NEWS_DAY - 1 }), "phase");
  assert.equal(openAudition({ ...g, day: 10 }, "national").candidates.length, 0);
  assert.equal(auditionLocked("local", { ...g, day: 10 }), null);
  assert.equal(auditionLocked("national", { ...g, day: NEWS_DAY }), null);
  assert.equal(auditionLocked("national", { ...g, day: 120, phase: 1 }), null);
  const old = migrateGame({ ...g, day: 95, phaseDone: true, phase: 1 });
  assert.ok(old.ok);
  assert.equal(auditionLocked("national", old.game), null);
  assert.equal(auditionLocked("global", old.game), "phase");
});

test("R4 · roster limit: 10 trainees, hiring past it is refused, a release frees a place", () => {
  let g = agency(ROSTER_MAX);
  assert.equal(g.trainees.length, ROSTER_MAX);
  assert.equal(rosterRoom(g), 0);
  g = openAudition({ ...g, day: 10 }, "local");
  assert.equal(g.candidates.length, 5, "auditions still open when full");
  assert.equal(hireCandidates(g, [g.candidates[0].id]), g, "no place: nothing changes");
  const leaving = g.trainees[0];
  const freed = releaseTrainee(g, leaving.id);
  assert.equal(freed.trainees.length, ROSTER_MAX - 1);
  assert.ok(!freed.trainees.some((t) => t.id === leaving.id));
  assert.deepEqual(freed.log[0], { day: freed.day, key: "logRelease", vars: { name: leaving.name } });
  assert.match(financeText("pt-BR", freed.log[0], String), new RegExp(leaving.name));
  const hired = hireCandidates(freed, [freed.candidates[0].id]);
  assert.equal(hired.trainees.length, ROSTER_MAX);
  // Not while she is on a job.
  const busy = structuredClone(g);
  busy.trainees[1].activity = { kind: "job", jobId: "j1", daysLeft: 2 };
  assert.equal(releaseTrainee(busy, busy.trainees[1].id), busy);
});

test("R4 · reserves: outside the saved lineup, or below the top 7 when there is none", () => {
  const g = agency(9);
  assert.equal(reserveIds(agency(7)).length, 0);
  assert.equal(reserveIds(g).length, 2);
  const lineup = g.trainees.slice(0, 7).map((t) => t.id);
  assert.deepEqual(reserveIds({ ...g, lineup }), g.trainees.slice(7).map((t) => t.id));
});

test("R4 · a tip never points at someone on a job, tired, or in the last event", () => {
  const g = agency(3);
  const [a, b, c] = g.trainees;
  a.activity = { kind: "job", jobId: "j", daysLeft: 1 };
  b.energy = SUGGEST_MIN_ENERGY - 1;
  g.lastEventTrainees = [c.id];
  for (const t of g.trainees) assert.equal(canBeSuggested(g, t), false, t.name);
  assert.equal(makeSuggestion(g), null);
  g.lastEventTrainees = [];
  assert.equal(makeSuggestion(g)?.traineeId, c.id);
});

test("R4 · a trainee event and a training tip never land on the same day", () => {
  for (let seed = 1; seed <= 40; seed += 1) {
    let g = agency(5, seed);
    g.seen = ["vanta", "invite", "showcase"];
    const tipDays = new Set();
    const eventDays = new Set();
    while (g.day < INVITE_DAY + 20) {
      g = storyTick(advanceDay(g).state);
      if (g.suggestion?.day === g.day) tipDays.add(g.day);
      if (g.event?.day === g.day) eventDays.add(g.day);
      // The player answers both popups at once.
      g = { ...g, suggestion: null, event: null };
    }
    assert.ok(tipDays.size > 3 && eventDays.size > 3, `seed ${seed}`);
    for (const d of tipDays) assert.ok(!eventDays.has(d), `seed ${seed}: both on day ${d}`);
  }
});

test("R4 · jobWouldExhaust: energy left after the job below the exhaustion line", () => {
  assert.equal(EXHAUST_ENERGY, 20);
  assert.equal(jobWouldExhaust({ energy: 100 }, { days: 3 }), false); // 100 - 54 = 46
  assert.equal(jobWouldExhaust({ energy: 60 }, { days: 3 }), true); // 60 - 54 = 6
  assert.equal(jobWouldExhaust({ energy: EXHAUST_ENERGY + JOB_ENERGY_PER_DAY }, { days: 1 }), false);
  assert.equal(jobWouldExhaust({ energy: EXHAUST_ENERGY + JOB_ENERGY_PER_DAY - 1 }, { days: 1 }), true);
});

test("R4 · trainee of the month: first place gets the bonus and the record keeps her id", () => {
  const g = { ...agency(4), phase: 1, day: 120 };
  for (const t of g.trainees) t.mood = 50;
  const next = runEvaluation(g, {}, 3);
  const rec = next.evals[0];
  const top = rec.entries.find((e) => e.place === 1).traineeId;
  assert.equal(rec.traineeOfMonthId, top);
  assert.equal(next.trainees.find((t) => t.id === top).mood, 50 + 10 + TRAINEE_OF_MONTH_MOOD - 0);
  assert.equal(next.log[0].key, "logTraineeOfMonth");
  assert.ok(financeText("en", next.log[0], String).includes(next.trainees.find((t) => t.id === top).name));
});

test("R4 · upcomingDays: 7 days with evaluation, installment, story and audition markers", () => {
  const g = agency(3);
  // Fase 0, day 85: the YG news (day 90) is in the strip; national cooldown ends are hidden before it.
  const f0 = { ...g, day: 85, seen: ["vanta", "invite", "showcase"], auditionCooldown: { local: 88, national: 87, global: 0 } };
  const days = upcomingDays(f0, 7);
  assert.equal(days.length, 7);
  assert.deepEqual(days.map((d) => d.offset), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(days.find((d) => d.day === 90).markers, [{ kind: "story", scene: "news" }]);
  assert.deepEqual(days.find((d) => d.day === 88).markers, [{ kind: "audition", audition: "local" }]);
  assert.deepEqual(days.find((d) => d.day === 87).markers, []);
  // Fase 1 in late January: the evaluation on the 31st.
  const f1 = { ...g, phase: 1, phaseDone: true, day: 118 };
  const jan31 = upcomingDays(f1, 7).find((d) => d.markers.some((m) => m.kind === "eval"));
  assert.equal(jan31?.day, 122);
  // Loan repayment: the 1st after day 365 shows the installment.
  const late = { ...g, phase: 1, phaseDone: true, day: 393, loan: 100 * M, loanTaken: 120 * M };
  assert.ok(upcomingDays(late, 7).some((d) => d.markers.some((m) => m.kind === "installment")));
});
