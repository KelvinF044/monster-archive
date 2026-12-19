import type { Locale } from "@/lib/i18n/config";

/**
 * Texts for the R4 package (Kelvin's test feedback): national audition lock, roster limit and reserves,
 * contract release, 7-day strip, exhaustion warning and trainee of the month. Draft by the Orquestrador;
 * the Story team owns the wording. Keys and arguments are shared with the code: keep them stable.
 */
const pt = {
  nationalLocked: "Abre depois da notícia da YG, no fim da Fase 0.",
  nationalUnlockedMentor: "A notícia da YG mexeu com a gente. Hora de buscar talento no país inteiro: a audição Nacional está aberta.",
  rosterCount: (n: number, max: number) => `Trainees: ${n}/${max}`,
  rosterFull: (max: number) => `Agência cheia (${max}/${max}). Para contratar, encerre um contrato.`,
  reserveLabel: "Reserva",
  reserveHint: "Quem fica fora das 7 do grupo segue treinando como reserva: a base do próximo grupo.",
  releaseButton: "Encerrar contrato",
  releaseConfirm: (name: string) => `Encerrar o contrato de ${name}? Ela sai da agência e não volta.`,
  releaseFarewell: (name: string) => `${name} se despediu de todas com um abraço e saiu de cabeça erguida. Boa sorte no próximo palco.`,
  weekStripTitle: "Próximos 7 dias",
  weekStripToday: "Hoje",
  weekStrip: { eval: "Avaliação", installment: "Parcela", story: "História", showcase: "Showcase", audition: "Audição" },
  exhaustWarn: (name: string) => `Com este trabalho, ${name} termina exausta.`,
  traineeOfMonthTitle: "Trainee do mês",
  traineeOfMonthBonus: (name: string) => `${name} ficou em 1º lugar e começa o próximo mês com ânimo extra.`,
};

const en: typeof pt = {
  nationalLocked: "Opens after the YG news, at the end of Phase 0.",
  nationalUnlockedMentor: "The YG news shook us up. Time to look for talent across the country: the National audition is open.",
  rosterCount: (n, max) => `Trainees: ${n}/${max}`,
  rosterFull: (max) => `Agency full (${max}/${max}). To sign someone, end a contract.`,
  reserveLabel: "Reserve",
  reserveHint: "Whoever misses the group's 7 keeps training as a reserve: the core of the next group.",
  releaseButton: "End contract",
  releaseConfirm: (name) => `End ${name}'s contract? She leaves the agency for good.`,
  releaseFarewell: (name) => `${name} hugged everyone goodbye and left with her head held high. Good luck on the next stage.`,
  weekStripTitle: "Next 7 days",
  weekStripToday: "Today",
  weekStrip: { eval: "Evaluation", installment: "Installment", story: "Story", showcase: "Showcase", audition: "Audition" },
  exhaustWarn: (name) => `${name} will finish this job exhausted.`,
  traineeOfMonthTitle: "Trainee of the month",
  traineeOfMonthBonus: (name) => `${name} took 1st place and starts next month with extra spirit.`,
};

export type R4Copy = typeof pt;
export const getR4Copy = (locale: Locale): R4Copy => (locale === "pt-BR" ? pt : en);
