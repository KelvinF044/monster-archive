import test from "node:test";
import assert from "node:assert/strict";

import {
  ECONOMY, LOAN_MONTHS, LOAN_REPAY_DAY, LOAN_WARNING_DAYS, M, advanceDay, billsCost, loanInstallment, loanStatus, monthlyCost, newGame, takeBankLoan,
} from "../src/app/games/monster-stage/engine.ts";
import { migrateGame } from "../src/app/games/monster-stage/save.ts";

const hub = () => ({ ...newGame(), seed: 5, step: "hub", money: 10_000 * M, phaseDone: true });

test("repayment starts on 1 Oct 2023 (month 12) with a warning 30 days before", () => {
  assert.equal(LOAN_REPAY_DAY, 365);
  let g = { ...hub(), day: LOAN_REPAY_DAY - LOAN_WARNING_DAYS - 1 };
  assert.equal(loanStatus(g).stage, "later");
  assert.equal(monthlyCost(g), billsCost(g));
  const warned = advanceDay(g);
  assert.ok(warned.events.some((e) => e.key === "eventLoanSoon"));
  g = warned.state;
  assert.equal(loanStatus(g).stage, "soon");
  while (g.day < LOAN_REPAY_DAY - 1) g = advanceDay(g).state;
  const before = g.money;
  const paid = advanceDay(g);
  const installment = Math.ceil(ECONOMY.startLoan / LOAN_MONTHS / (M / 10)) * (M / 10);
  assert.ok(paid.events.some((e) => e.key === "eventLoanPaid" && e.vars.pay === installment));
  assert.equal(paid.state.loan, ECONOMY.startLoan - installment);
  assert.equal(before - paid.state.money, billsCost(paid.state) + installment);
  assert.equal(loanStatus(paid.state).stage, "paying");
  assert.equal(monthlyCost(paid.state), billsCost(paid.state) + installment);
});

test("bank loans raise the installment, and the debt reaches exactly zero", () => {
  let g = takeBankLoan({ ...hub(), day: 10 });
  assert.equal(g.loanTaken, ECONOMY.startLoan + ECONOMY.bankLoan);
  assert.equal(loanInstallment(g), 0);
  g = { ...g, day: LOAN_REPAY_DAY - 1 };
  let months = 0;
  while (g.loan > 0 && months < 100) {
    const next = advanceDay(g).state;
    if (next.loan !== g.loan) months += 1;
    g = next;
  }
  assert.equal(g.loan, 0);
  assert.equal(months, LOAN_MONTHS);
  assert.equal(loanStatus(g).stage, "paid");
  assert.equal(monthlyCost(g), billsCost(g));
});

test("a version-1 save gets loanTaken and keeps its place in the shorter tutorial", () => {
  const old = { ...hub(), version: 1, tutorial: 9, loan: 170 * M };
  delete old.loanTaken;
  const r = migrateGame(old);
  assert.equal(r.ok, true);
  assert.equal(r.game.version, 2);
  assert.equal(r.game.loanTaken, 170 * M);
  assert.equal(r.game.tutorial, 5); // old "jobs" step -> new "jobs" step
  assert.equal(migrateGame({ ...old, tutorial: "done" }).game.tutorial, "done");
});
