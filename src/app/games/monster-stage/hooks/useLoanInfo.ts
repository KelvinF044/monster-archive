import type { Locale } from "@/lib/i18n/config";

import { formatDate, formatWon } from "../copy";
import { dateOf, loanStatus, type GameState, type LoanStatus } from "../engine";
import { getFinanceCopy } from "../finance-copy";

export type LoanInfo = LoanStatus & {
  /** "Parcela do empréstimo" / "Loan installment". */
  label: string;
  /** Formatted installment, e.g. "₩5 mi". */
  value: string;
  /** Second line: when it starts, months left or "paid off". */
  note: string;
  /** True from 30 days before the first installment (show it highlighted). */
  warn: boolean;
};

/**
 * Data for the loan row of the finance summary (Agency tab). Only data: the visual pass places
 * and styles it, e.g. under "Dívida com o banco":
 *   const loan = useLoanInfo(game, locale);
 *   <p data-testid="finance-installment">{loan.label} {loan.value}</p><p>{loan.note}</p>
 * monthlyCost() already includes the installment once repayment has started.
 */
export function useLoanInfo(game: GameState, locale: Locale): LoanInfo {
  const status = loanStatus(game);
  const t = getFinanceCopy(locale);
  const note = status.stage === "paid" ? t.stage.paid
    : status.stage === "paying" ? t.stage.paying(status.monthsLeft)
      : status.stage === "soon" ? t.stage.soon(status.daysLeft)
        : t.stage.later(formatDate(dateOf(status.startDay), locale));
  return {
    ...status,
    label: t.installment,
    value: formatWon(status.installment, locale),
    note,
    warn: status.stage === "soon" || status.stage === "paying",
  };
}
