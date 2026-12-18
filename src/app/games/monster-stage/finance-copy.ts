import type { Locale } from "@/lib/i18n/config";

/**
 * Loan repayment texts (Etapa R2, decision 2a) and the settings menu (decision 4a). Owned by
 * programming. Always PT and EN together. Money comes already formatted (formatWon).
 */

type FinanceCopy = {
  installment: string;
  /** Second line under the installment, by loan stage (see loanStatus in engine.ts). */
  stage: { later: (date: string) => string; soon: (days: number) => string; paying: (months: number) => string; paid: string };
  /** Toasts of the day tick (DayEvent keys eventLoanSoon / eventLoanPaid). */
  events: { eventLoanSoon: (pay: string, days: number) => string; eventLoanPaid: (pay: string, debt: string) => string };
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
      eventLoanSoon: (pay, days) => `Aviso do banco: em ${days} dias começa a cobrança do empréstimo (${pay} por mês).`,
      eventLoanPaid: (pay, debt) => `Parcela do empréstimo paga (−${pay}). Ainda devemos ${debt}.`,
    },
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
      eventLoanSoon: (pay, days) => `Bank notice: loan repayments start in ${days} days (${pay} a month).`,
      eventLoanPaid: (pay, debt) => `Loan installment paid (−${pay}). We still owe ${debt}.`,
    },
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
export const getSettingsCopy = (locale: Locale) => (locale === "pt-BR" ? pt : en).settings;
