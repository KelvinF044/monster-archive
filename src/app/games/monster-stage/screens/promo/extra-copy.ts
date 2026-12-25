import type { Locale } from "@/lib/i18n/config";

/** Fase 2, package 4: small labels of the promotion screens that are not in content/. In PT the player has no gender. */
export type PromoExtra = {
  /** The battery of each day in the agenda, for a reader. */ energy: (n: number) => string;
  skip: string; go: string; album: string; scrap: string;
};
const pt: PromoExtra = {
  energy: (n) => `Energia do grupo no fim do dia: perto de ${n} de 100`, skip: "Pular", go: "Continuar", album: "Álbum da tarde", scrap: "O que o grupo já fez",
};
const en: PromoExtra = {
  energy: (n) => `The group's energy at the end of the day: about ${n} out of 100`, skip: "Skip", go: "Continue", album: "This afternoon's album", scrap: "What the group has done",
};
export const getPromoExtra = (locale: Locale): PromoExtra => (locale === "pt-BR" ? pt : en);
