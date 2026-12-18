import type { Locale } from "@/lib/i18n/config";

/**
 * Words the proposed components need that copy.ts does not have yet. Lab only: when a proposal is
 * approved, the Story team moves these into copy.ts (PT and EN) and the lab file is dropped.
 */
const pt = {
  training: (attr: string) => `Treinando ${attr}`,
  resting: "Descansando",
  tired: "Cansada",
  members: "Integrantes",
  best: "Melhor",
  weakest: "Precisa treinar",
  details: "Ver detalhes",
  hide: "Fechar detalhes",
  soundOn: "Som ligado",
  soundOff: "Som desligado",
};

const en: typeof pt = {
  training: (attr) => `Training ${attr}`,
  resting: "Resting",
  tired: "Tired",
  members: "Members",
  best: "Best",
  weakest: "Needs work",
  details: "Show details",
  hide: "Hide details",
  soundOn: "Sound on",
  soundOff: "Sound off",
};

export function getLabWords(locale: Locale) {
  return locale === "en" ? en : pt;
}

export type LabWords = typeof pt;
