import test from "node:test";
import assert from "node:assert/strict";

import {
  ECONOMY, LOAN_LATE_FAME, LOAN_LATE_FINE, LOAN_MONTHS, LOAN_REPAY_DAY, LOAN_WARNING_DAYS, M, advanceDay, billsCost, loanInstallment, loanLateFine, loanStatus,
  monthlyCost, newGame, takeBankLoan,
} from "../src/app/games/monster-stage/engine.ts";
import { financeText } from "../src/app/games/monster-stage/finance-copy.ts";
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

test("paid installments go to the game log too", () => {
  let g = { ...hub(), day: LOAN_REPAY_DAY - LOAN_WARNING_DAYS - 1 };
  g = advanceDay(g).state;
  assert.equal(g.log[0].key, "logLoanSoon");
  assert.equal(g.log[0].vars.debt, ECONOMY.startLoan);
  g = { ...g, day: LOAN_REPAY_DAY - 1 };
  const paid = advanceDay(g).state;
  const entry = paid.log.find((e) => e.key === "logLoanPaid");
  assert.ok(entry);
  assert.equal(entry.vars.debt, paid.loan);
});

test("R3 · a late installment is not charged: 10% fine on the debt, fame lost, log and warning", () => {
  const installment = Math.ceil(ECONOMY.startLoan / LOAN_MONTHS / (M / 10)) * (M / 10);
  // Enough for the bills but not for the installment.
  const base = { ...hub(), day: LOAN_REPAY_DAY - 1, fame: 50 };
  const g = { ...base, money: billsCost(base) + installment - 1 };
  const r = advanceDay(g);
  const fine = loanLateFine(installment);
  assert.equal(fine, Math.ceil(installment * LOAN_LATE_FINE / (M / 10)) * (M / 10));
  assert.ok(fine > 0);
  assert.equal(r.state.money, g.money - billsCost(r.state));
  assert.equal(r.state.loan, ECONOMY.startLoan + fine);
  assert.equal(r.state.fame, 50 - LOAN_LATE_FAME);
  const ev = r.events.find((e) => e.key === "eventLoanLate");
  assert.deepEqual(ev.vars, { pay: installment, fine, fame: LOAN_LATE_FAME, debt: ECONOMY.startLoan + fine });
  assert.ok(!r.events.some((e) => e.key === "eventLoanPaid"));
  assert.equal(r.state.log.find((e) => e.key === "logLoanLate").vars.fine, fine);
  // Fame never goes below zero.
  assert.equal(advanceDay({ ...g, fame: 1 }).state.fame, 0);
  // With the cash back, the next month is charged normally.
  const next = advanceDay({ ...r.state, day: LOAN_REPAY_DAY + 30, money: 10_000 * M });
  assert.ok(next.events.some((e) => e.key === "eventLoanPaid"));
});

test("every loan toast and log key has PT and EN text", () => {
  const money = (n) => `₩${n / M} mi`;
  const lines = [
    { key: "eventLoanSoon", vars: { pay: 5 * M, days: 30, debt: 120 * M } },
    { key: "eventLoanSoon", vars: { pay: 5 * M, days: 30 } },
    { key: "eventLoanPaid", vars: { pay: 5 * M, debt: 115 * M } },
    { key: "eventLoanLate", vars: { pay: 5 * M, fine: 0.5 * M, fame: 3, debt: 120.5 * M } },
    { key: "logLoanSoon", vars: { pay: 5 * M, days: 30, debt: 120 * M } },
    { key: "logLoanPaid", vars: { pay: 5 * M, debt: 115 * M } },
    { key: "logLoanLate", vars: { pay: 5 * M, fine: 0.5 * M, fame: 3, debt: 120.5 * M } },
  ];
  for (const locale of ["pt-BR", "en"]) {
    for (const line of lines) {
      const text = financeText(locale, line, money);
      assert.ok(text && !text.includes("undefined") && !text.includes("NaN"), `${locale} ${line.key}: ${text}`);
      assert.ok(text.length <= 170, `${locale} ${line.key} too long: ${text.length}`);
    }
    assert.match(financeText(locale, lines[3], money), /₩0.5 mi/);
    assert.equal(financeText(locale, { key: "logBills" }, money), null);
  }
  assert.match(financeText("pt-BR", lines[3], money), /Multa/);
  assert.match(financeText("en", lines[3], money), /Fine/);
});
