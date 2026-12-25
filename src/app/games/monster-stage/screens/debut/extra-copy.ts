import type { Locale } from "@/lib/i18n/config";

/** Fase 2, package 3: small labels of the night of the debut, of its result and of the wall of the fans that are not in content/. In PT the player has no gender. */
export type DebutExtra = {
  points: string; skip: string; footer: string; of: (name: string) => string;
};
const pt: DebutExtra = { points: "pontos", skip: "Pular", footer: "Versão de teste · história e grupo fictícios", of: (n) => `Sobre ${n}` };
const en: DebutExtra = { points: "points", skip: "Skip", footer: "Test version · fictional story and group", of: (n) => `About ${n}` };
export const getDebutExtra = (locale: Locale): DebutExtra => (locale === "pt-BR" ? pt : en);
