import type { Locale } from "@/lib/i18n/config";

/** Small UI labels for the R3 scenes (skip buttons, effect labels). Story lines stay in fx-copy.ts. */
const pt = {
  skipReveal: "Pular revelação",
  skipEval: "Pular",
  skipShowcase: "Pular",
  verdict: "Veredito",
  effects: { money: "Caixa", fame: "Fama", fans: "Fãs", mood: "Humor", energy: "Energia" },
  toastsMore: (n: number) => `+${n}`,
};
const en = {
  skipReveal: "Skip reveal",
  skipEval: "Skip",
  skipShowcase: "Skip",
  verdict: "Verdict",
  effects: { money: "Cash", fame: "Fame", fans: "Fans", mood: "Mood", energy: "Energy" },
  toastsMore: (n: number) => `+${n}`,
};

export const getFxUiCopy = (locale: Locale) => (locale === "pt-BR" ? pt : en);
