import type { Locale } from "@/lib/i18n/config";

/** Interface words used by the HUD, panels and building (Etapa R2). PT and EN. */
const pt = {
  money: "Dinheiro",
  fame: "Fama",
  fans: "Fãs",
  harmony: "Harmonia",
  members: "Integrantes",
  settings: "Configurações",
  backToTests: "Voltar aos testes",
  settingsFallbackTitle: "Idioma",
  training: (attr: string) => `Treinando ${attr}`,
  resting: "Descansando",
  tired: "Cansada",
  best: "Melhor",
  weakest: "Precisa treinar",
  showDetails: "Ver detalhes",
  hideDetails: "Fechar detalhes",
  help: "Ajuda",
  helpClose: "Entendi",
  helpTitle: "Como funciona o prédio",
  popupsOn: "Avisos ligados",
  popupsOff: "Avisos desligados",
  goal: "Meta atual",
  save: "Salvar",
  agenda: "Agenda da promoção",
  agendaNew: "Semana nova na agenda",
  days: { single: "Single pronto", video: "MV pronto", teaser: "Sai um teaser", debut: "Noite do debut", show: "Programa de música", signing: "Tarde de autógrafos", noctyra: "Estreia da NOCTYRA", meeting: "Encontro com o fã-clube" },
};

const en: typeof pt = {
  money: "Money",
  fame: "Fame",
  fans: "Fans",
  harmony: "Harmony",
  members: "Members",
  settings: "Settings",
  backToTests: "Back to the tests",
  settingsFallbackTitle: "Language",
  training: (attr) => `Training ${attr}`,
  resting: "Resting",
  tired: "Tired",
  best: "Best",
  weakest: "Needs work",
  showDetails: "Show details",
  hideDetails: "Hide details",
  help: "Help",
  helpClose: "Got it",
  helpTitle: "How the building works",
  popupsOn: "Popups on",
  popupsOff: "Popups off",
  goal: "Current goal",
  save: "Save",
  agenda: "Promotion agenda",
  agendaNew: "New week on the agenda",
  days: { single: "Single ready", video: "MV ready", teaser: "A teaser goes out", debut: "Debut night", show: "Music show", signing: "Autograph session", noctyra: "NOCTYRA's debut", meeting: "Fan club meeting" },
};

export function getHudCopy(locale: Locale) {
  return locale === "en" ? en : pt;
}
export type HudCopy = typeof pt;

/** Short number: 950 → "950", 12 400 → "12,4 mil" / "12.4K". */
export function shortNumber(n: number, locale: Locale) {
  const abs = Math.abs(n);
  const pt = locale !== "en";
  const f = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 1 });
  if (abs >= 1e9) return `${f(n / 1e9)}${pt ? " bi" : "B"}`;
  if (abs >= 1e6) return `${f(n / 1e6)}${pt ? " mi" : "M"}`;
  if (abs >= 1e3) return `${f(n / 1e3)}${pt ? " mil" : "K"}`;
  return String(Math.round(n));
}

/** Money without the won sign (the coin icon says it). Below 1 mi: "800 mil" / "800K". */
export function shortMoney(n: number, locale: Locale) {
  return shortNumber(n, locale);
}
