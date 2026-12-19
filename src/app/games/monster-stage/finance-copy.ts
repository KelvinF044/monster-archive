import type { Locale } from "@/lib/i18n/config";

import { getR4Copy } from "./r4-copy.ts";

/**
 * Loan repayment texts (Etapa R2, decision 2a; R3 late installment, decision 2a) and the settings
 * menu (decision 4a). Owned by programming. Always PT and EN together. Money comes already
 * formatted (formatWon). The loan lines are the story team's (docs/monster-stage/enredo-etapa-r.md,
 * item 8); only the fine sentence of the late installment is new in R3 (`lateFine`).
 */

type FinanceCopy = {
  installment: string;
  /** Second line under the installment, by loan stage (see loanStatus in engine.ts). */
  stage: { later: (date: string) => string; soon: (days: number) => string; paying: (months: number) => string; paid: string };
  /** Toasts of the day tick (DayEvent keys eventLoanSoon / eventLoanPaid / eventLoanLate). */
  events: {
    eventLoanSoon: (pay: string, days: number, debt?: string) => string;
    eventLoanPaid: (pay: string, debt: string) => string;
    eventLoanLate: (pay: string, fine: string, fame: number) => string;
  };
  /** Game log lines (LogEntry keys logLoanSoon / logLoanPaid / logLoanLate). */
  log: {
    logLoanSoon: (pay: string, days: number, debt: string) => string;
    logLoanPaid: (pay: string, debt: string) => string;
    logLoanLate: (pay: string, fine: string, fame: number) => string;
  };
  /** Titles and mentor lines (Han Seol) for a bigger notice, if the visual pass wants one. */
  warnTitle: string;
  unpaidTitle: string;
  mentor: { warn: string; paid: string; unpaid: string };
  /** What the late installment costs (R3 rule: 10% fine on the debt and a little fame). */
  lateFine: (fine: string, fame: number) => string;
};
type SettingsCopy = {
  open: string;
  title: string;
  close: string;
  language: string;
  sound: string;
  soundOn: string;
  soundOff: string;
  volume: string;
  save: string;
  saveHint: string;
  newGame: string;
  newGameHint: string;
};

const ptFine = (fine: string, fame: number) => `Multa: +${fine} na dívida e −${fame} de fama.`;
const enFine = (fine: string, fame: number) => `Fine: +${fine} on the debt and −${fame} fame.`;

const pt: { finance: FinanceCopy; settings: SettingsCopy } = {
  finance: {
    installment: "Parcela do empréstimo",
    stage: {
      later: (date) => `Cobrada todo dia 1º a partir de ${date}`,
      soon: (days) => `Primeira parcela em ${days} dia(s)`,
      paying: (months) => `Cobrada todo dia 1º · faltam ${months}`,
      paid: "Empréstimo quitado",
    },
    events: {
      eventLoanSoon: (pay, days, debt) => `Daqui a ${days} dias o banco começa a cobrar o empréstimo: ${pay} todo dia 1º.${debt ? ` Dívida atual: ${debt}.` : ""}`,
      eventLoanPaid: (pay, debt) => `Parcela do empréstimo paga: −${pay}. Faltam ${debt}.`,
      eventLoanLate: (pay, fine, fame) => `Não há dinheiro para a parcela de ${pay} deste mês. O banco registrou o atraso. ${ptFine(fine, fame)}`,
    },
    log: {
      logLoanSoon: (pay, days, debt) => `Daqui a ${days} dias o banco começa a cobrar o empréstimo: ${pay} todo dia 1º. Dívida atual: ${debt}.`,
      logLoanPaid: (pay, debt) => `Parcela do empréstimo paga: −${pay}. Faltam ${debt}.`,
      logLoanLate: (pay, fine, fame) => `Parcela de ${pay} atrasada. ${ptFine(fine, fame)}`,
    },
    warnTitle: "Parcelas em 30 dias",
    unpaidTitle: "Parcela atrasada",
    mentor: {
      warn: "Lembra do banco? Esse ano passou rápido. Guarda um pouco do caixa deste mês.",
      paid: "Uma parcela a menos. Estúdio se constrói assim: tijolo por tijolo.",
      unpaid: "Atrasar uma vez não é o fim. Mas o banco não esquece. Vamos pegar mais trabalhos.",
    },
    lateFine: (fine, fame) => ptFine(fine, fame),
  },
  settings: {
    open: "Ajustes",
    title: "Ajustes",
    close: "Fechar",
    language: "Idioma",
    sound: "Som",
    soundOn: "Ligado",
    soundOff: "Desligado",
    volume: "Volume",
    save: "Salvar / carregar",
    saveHint: "Exporte um código ou arquivo, ou importe um jogo.",
    newGame: "Novo jogo",
    newGameHint: "Apaga o jogo deste navegador (pede confirmação).",
  },
};

const en: typeof pt = {
  finance: {
    installment: "Loan installment",
    stage: {
      later: (date) => `Charged on every 1st from ${date}`,
      soon: (days) => `First installment in ${days} day(s)`,
      paying: (months) => `Charged on every 1st · ${months} left`,
      paid: "Loan paid off",
    },
    events: {
      eventLoanSoon: (pay, days, debt) => `In ${days} days the bank starts collecting the loan: ${pay} on the 1st of every month.${debt ? ` Current debt: ${debt}.` : ""}`,
      eventLoanPaid: (pay, debt) => `Loan installment paid: −${pay}. ${debt} left.`,
      eventLoanLate: (pay, fine, fame) => `There isn't enough money for this month's ${pay} installment. The bank logged the late payment. ${enFine(fine, fame)}`,
    },
    log: {
      logLoanSoon: (pay, days, debt) => `In ${days} days the bank starts collecting the loan: ${pay} on the 1st of every month. Current debt: ${debt}.`,
      logLoanPaid: (pay, debt) => `Loan installment paid: −${pay}. ${debt} left.`,
      logLoanLate: (pay, fine, fame) => `${pay} installment late. ${enFine(fine, fame)}`,
    },
    warnTitle: "Repayments in 30 days",
    unpaidTitle: "Late installment",
    mentor: {
      warn: "Remember the bank? That year went fast. Set aside some cash this month.",
      paid: "One installment down. That's how you build a studio: brick by brick.",
      unpaid: "One late payment isn't the end. But the bank doesn't forget. Let's take more jobs.",
    },
    lateFine: (fine, fame) => enFine(fine, fame),
  },
  settings: {
    open: "Settings",
    title: "Settings",
    close: "Close",
    language: "Language",
    sound: "Sound",
    soundOn: "On",
    soundOff: "Off",
    volume: "Volume",
    save: "Save / load",
    saveHint: "Export a code or file, or import a game.",
    newGame: "New game",
    newGameHint: "Deletes the game in this browser (asks first).",
  },
};

export const getFinanceCopy = (locale: Locale) => (locale === "pt-BR" ? pt : en).finance;

type Line = { key: string; vars?: Record<string, string | number> };

/**
 * Text of a loan toast (DayEvent) or a loan log line (LogEntry), or null when the key is not a
 * loan one (R4: also the release and trainee-of-the-month log lines). Lets the toasts and the game log handle every loan key with one call:
 *   financeText(locale, e, money) ?? copy.events[e.key](...)
 */
export function financeText(locale: Locale, line: Line, money: (n: number) => string): string | null {
  const t = getFinanceCopy(locale);
  const v = line.vars ?? {};
  const pay = money(Number(v.pay ?? 0));
  const debt = money(Number(v.debt ?? 0));
  const fine = money(Number(v.fine ?? 0));
  const fame = Number(v.fame ?? 0);
  const days = Number(v.days ?? 0);
  switch (line.key) {
    case "eventLoanSoon": return t.events.eventLoanSoon(pay, days, v.debt === undefined ? undefined : debt);
    case "eventLoanPaid": return t.events.eventLoanPaid(pay, debt);
    case "eventLoanLate": return t.events.eventLoanLate(pay, fine, fame);
    case "logLoanSoon": return t.log.logLoanSoon(pay, days, debt);
    case "logLoanPaid": return t.log.logLoanPaid(pay, debt);
    case "logLoanLate": return t.log.logLoanLate(pay, fine, fame);
    // R4 roster and evaluation lines (texts in r4-copy.ts): contract ended, trainee of the month.
    case "logRelease": return getR4Copy(locale).releaseFarewell(String(v.name ?? ""));
    case "logTraineeOfMonth": return `${getR4Copy(locale).traineeOfMonthTitle}: ${getR4Copy(locale).traineeOfMonthBonus(String(v.name ?? ""))}`;
    default: return null;
  }
}
export const getSettingsCopy = (locale: Locale) => (locale === "pt-BR" ? pt : en).settings;
