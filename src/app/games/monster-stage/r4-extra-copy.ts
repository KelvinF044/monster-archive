import type { Locale } from "@/lib/i18n/config";

/**
 * R4 texts the code needed beyond r4-copy.ts (owned by programming; the story team may reword them,
 * keep the keys and arguments). Always PT and EN together.
 */
const pt = {
  /** Toast when the picked candidates do not fit in the places left (agency not full yet). */
  rosterRoom: (n: number) => (n === 1 ? "Só cabe mais 1 trainee na agência." : `Só cabem mais ${n} trainees na agência.`),
  /** Tooltip of the disabled "End contract" button while she is on a job. */
  releaseOnJob: "Ela está num trabalho. Espere ela voltar.",
  /** Accessible name of the 7-day strip markers. */
  weekStripNone: "Nada marcado",
};

const en: typeof pt = {
  rosterRoom: (n) => (n === 1 ? "Only 1 more trainee fits in the agency." : `Only ${n} more trainees fit in the agency.`),
  releaseOnJob: "She is on a job. Wait until she is back.",
  weekStripNone: "Nothing scheduled",
};

export type R4ExtraCopy = typeof pt;
export const getR4ExtraCopy = (locale: Locale): R4ExtraCopy => (locale === "pt-BR" ? pt : en);
