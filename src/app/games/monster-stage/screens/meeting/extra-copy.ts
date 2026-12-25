import type { Locale } from "@/lib/i18n/config";

/** Small labels of the screens of the meeting and of the end of Fase 2, besides content/meeting-copy.ts. Always PT and EN together. */
const pt = {
  /** The bar with the steps of the afternoon. */
  programme: "Programa da tarde", skipLines: "Pular", of: (n: number, all: number) => `${n} de ${all}`,
  round: (n: number, all: number) => `Rodada ${n} de ${all}`, question: (n: number, all: number) => `Pergunta ${n} de ${all}`,
  points: "pontos", balance: "Saldo do dia", photo: "A foto da tarde", locked: "Fechado", again: "Ver de novo", empty: "vazio",
  saving: "Preparando a foto", saved: "Foto pronta!", failed: "Não deu para salvar a foto agora.", feedback: "Enviar uma opinião", fase: "Fase 3", close: "Fechar",
};
const en: typeof pt = {
  programme: "Afternoon program", skipLines: "Skip", of: (n, all) => `${n} of ${all}`,
  round: (n, all) => `Round ${n} of ${all}`, question: (n, all) => `Question ${n} of ${all}`,
  points: "points", balance: "Money for the day", photo: "The photo of the afternoon", locked: "Closed", again: "Watch again", empty: "empty",
  saving: "Preparing the photo", saved: "The photo is ready!", failed: "The photo couldn't be saved right now.", feedback: "Send feedback", fase: "Phase 3", close: "Close",
};
export type MeetingExtra = typeof pt;
export const getMeetingExtra = (locale: Locale): MeetingExtra => (locale === "pt-BR" ? pt : en);
