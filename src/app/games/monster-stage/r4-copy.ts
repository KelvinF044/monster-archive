import type { Locale } from "@/lib/i18n/config";

/**
 * Texts for the R4 package (Kelvin's test feedback): national audition lock, roster limit and reserves,
 * contract release, 7-day strip, exhaustion warning and trainee of the month. Draft by the Orquestrador;
 * the Story team owns the wording. Keys and arguments are shared with the code: keep them stable.
 */
/** One of the variants, always the same for the same name (so the toast and the log agree). */
function pickByName(name: string, variants: string[]): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return variants[h % variants.length];
}

const pt = {
  nationalLocked: "Abre depois da notícia da YG, no fim da Fase 0.",
  nationalUnlockedMentor: "A notícia da YG mexeu com a gente. Hora de buscar talento no país inteiro: a audição Nacional está aberta.",
  rosterCount: (n: number, max: number) => `Trainees: ${n}/${max}`,
  rosterFull: (max: number) => `Agência cheia (${max}/${max}). Para contratar, encerre um contrato.`,
  reserveLabel: "Reserva",
  reserveHint: "Quem fica fora das 7 do grupo segue treinando como reserva: a base do próximo grupo.",
  releaseButton: "Encerrar contrato",
  releaseConfirm: (name: string) => `Encerrar o contrato de ${name}? Ela sai da agência e não volta.`,
  releaseFarewell: (name: string) => pickByName(name, [
    `${name} se despediu de todas com um abraço e saiu de cabeça erguida. Boa sorte no próximo palco.`,
    `${name} agradeceu pelos treinos e deixou um bilhete no espelho da sala: "Até a gente se ver num palco."`,
    `Han Seol acompanhou ${name} até a porta. "Tudo o que você aprendeu aqui vai com você. Boa sorte."`,
  ]),
  weekStripTitle: "Próximos 7 dias",
  weekStripToday: "Hoje",
  weekStrip: { eval: "Avaliação", final: "Avaliação final", installment: "Parcela", story: "História", showcase: "Showcase", audition: "Audição" },
  exhaustWarn: (name: string) => `Com este trabalho, ${name} termina exausta.`,
  traineeOfMonthTitle: "Trainee do mês",
  traineeOfMonthBonus: (name: string) => pickByName(name, [
    `${name} ficou em 1º lugar e começa o próximo mês com ânimo extra.`,
    `${name} levou o 1º lugar e entra no novo mês sorrindo.`,
    `O nome de ${name} foi pro quadro do mês. Ela treina mais animada.`,
  ]),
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
  releaseFarewell: (name) => pickByName(name, [
    `${name} hugged everyone goodbye and left with her head held high. Good luck on the next stage.`,
    `${name} thanked everyone for the practice and left a note on the studio mirror: "See you on a stage someday."`,
    `Han Seol walked ${name} to the door. "Everything you learned here goes with you. Good luck."`,
  ]),
  weekStripTitle: "Next 7 days",
  weekStripToday: "Today",
  weekStrip: { eval: "Evaluation", final: "Final evaluation", installment: "Installment", story: "Story", showcase: "Showcase", audition: "Audition" },
  exhaustWarn: (name) => `${name} will finish this job exhausted.`,
  traineeOfMonthTitle: "Trainee of the month",
  traineeOfMonthBonus: (name) => pickByName(name, [
    `${name} took 1st place and starts next month with extra spirit.`,
    `${name} won 1st place and starts the new month smiling.`,
    `${name}'s name went up on the month's board. She trains happier.`,
  ]),
};

export type R4Copy = typeof pt;
export const getR4Copy = (locale: Locale): R4Copy => (locale === "pt-BR" ? pt : en);
