import type { Locale } from "@/lib/i18n/config";

/**
 * The few words the windows of package P2 needed beyond content/facilities-copy.ts (almost everything
 * the player reads comes from there). The Story team may reword them: keep the keys and arguments.
 * Always PT and EN together.
 */
const pt = {
  close: "Fechar",
  cash: "Caixa",
  next: "Continuar",
  before: "Antes",
  after: "Depois",
  compare: "Arraste para ver antes e depois",
  /** Why the planner is still closed. */
  plannerLocked: "Abre depois da primeira semana de treino.",
  phaseLocked: "Abre na Fase 1.",
  opensIn: (days: number) => (days <= 1 ? "Abre amanhã." : `Abre em ${days} dias.`),
  /** Staff: why someone does not sign. */
  wantsFame: (n: number) => `Quer fama ${n} para assinar.`,
  gone: "Assinou com a Vanta.",
  /** Activity of the day, on her card and in the building. */
  together: (attr: string) => `Em grupo: ${attr}`,
  lesson: (attr: string) => `Aula: ${attr}`,
  onPlan: "Na agenda",
  changedToday: "Mudou hoje",
  /** A pair nobody understands yet. */
  secret: (n: number) => (n === 1 ? "1 dupla em segredo" : `${n} duplas em segredo`),
  openStaff: (n: number) => (n === 1 ? "1 vaga aberta" : `${n} vagas abertas`),
  roomsReady: (n: number, total: number) => `${n} de ${total} salas prontas`,
  /** Vanta's call: the chance of a talk, the stamp of the result and what it cost. */
  chance: (n: number) => `${n}% de chance`,
  stays: "Ficou!",
  leaves: "Foi embora",
  free: "De graça",
  perMonth: "por mês",
  backToWork: "Voltar ao trabalho",
};

const en: typeof pt = {
  close: "Close",
  cash: "Cash",
  next: "Continue",
  before: "Before",
  after: "After",
  compare: "Drag to compare before and after",
  plannerLocked: "Opens after the first week of training.",
  phaseLocked: "Opens in Phase 1.",
  opensIn: (days) => (days <= 1 ? "Opens tomorrow." : `Opens in ${days} days.`),
  wantsFame: (n) => `Wants fame ${n} before signing.`,
  gone: "Signed with Vanta.",
  together: (attr) => `Group: ${attr}`,
  lesson: (attr) => `Class: ${attr}`,
  onPlan: "On plan",
  changedToday: "Changed today",
  secret: (n) => (n === 1 ? "1 pair still a secret" : `${n} pairs still a secret`),
  openStaff: (n) => (n === 1 ? "1 open position" : `${n} open positions`),
  roomsReady: (n, total) => `${n} of ${total} rooms ready`,
  chance: (n) => `${n}% chance`,
  stays: "Staying!",
  leaves: "Gone",
  free: "Free of charge",
  perMonth: "per month",
  backToWork: "Back to work",
};

export type SheetCopy = typeof pt;
export const getSheetCopy = (locale: Locale): SheetCopy => (locale === "pt-BR" ? pt : en);
