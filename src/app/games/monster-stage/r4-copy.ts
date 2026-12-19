import type { Locale } from "@/lib/i18n/config";

/**
 * Texts for the R4 package (Kelvin's test feedback): national audition lock, roster limit and reserves,
 * contract release, 7-day strip, exhaustion warning and trainee of the month. Draft by the Orquestrador;
 * the Story team owns the wording. Keys and arguments are shared with the code: keep them stable.
 */
const pt = {
  nationalLocked: "Abre depois da notícia da YG, no fim da Fase 0.",
  nationalUnlockedMentor: "A notícia da YG mexeu com o país inteiro. Agora as audições nacionais valem a pena.",
  rosterCount: (n: number, max: number) => `Trainees: ${n}/${max}`,
  rosterFull: (max: number) => `Agência cheia (${max}/${max}). Encerre um contrato para contratar outra.`,
  reserveLabel: "Reserva",
  reserveHint: "Quem não entra nas 7 do grupo segue treinando como reserva, a base do próximo grupo.",
  releaseButton: "Encerrar contrato",
  releaseConfirm: (name: string) => `Encerrar o contrato de ${name}? Ela deixa a agência e não volta.`,
  releaseFarewell: (name: string) => `${name} arrumou a mochila e agradeceu cada uma. A porta do estúdio ficou mais pesada.`,
  weekStripTitle: "Próximos 7 dias",
  weekStripToday: "Hoje",
  weekStrip: { eval: "Avaliação", installment: "Parcela", story: "História", showcase: "Showcase", audition: "Audição" },
  exhaustWarn: (name: string) => `${name} vai terminar exausta com este trabalho.`,
  traineeOfMonthTitle: "Trainee do mês",
  traineeOfMonthBonus: (name: string) => `${name} ganhou um ânimo extra para o próximo mês.`,
};

const en: typeof pt = {
  nationalLocked: "Opens after the YG news, at the end of Fase 0.",
  nationalUnlockedMentor: "The YG news shook the whole country. National auditions are worth it now.",
  rosterCount: (n, max) => `Trainees: ${n}/${max}`,
  rosterFull: (max) => `Agency full (${max}/${max}). End a contract to sign someone new.`,
  reserveLabel: "Reserve",
  reserveHint: "Anyone outside the group's 7 keeps training as a reserve, the base of the next group.",
  releaseButton: "End contract",
  releaseConfirm: (name) => `End ${name}'s contract? She leaves the agency for good.`,
  releaseFarewell: (name) => `${name} packed her bag and thanked everyone. The studio door felt heavier.`,
  weekStripTitle: "Next 7 days",
  weekStripToday: "Today",
  weekStrip: { eval: "Evaluation", installment: "Installment", story: "Story", showcase: "Showcase", audition: "Audition" },
  exhaustWarn: (name) => `${name} will end up exhausted with this job.`,
  traineeOfMonthTitle: "Trainee of the month",
  traineeOfMonthBonus: (name) => `${name} got an extra boost for next month.`,
};

export type R4Copy = typeof pt;
export const getR4Copy = (locale: Locale): R4Copy => (locale === "pt-BR" ? pt : en);
