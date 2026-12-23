import type { Locale } from "@/lib/i18n/config";

/** Words of package P4 on the Stage that are not in content/p4-copy.ts. In PT the player has no gender. */
export type P4StageCopy = {
  /** On the first stage of the song: somebody is out on a job, or has the part of one who left. */
  away: (names: string, n: number) => string;
  instead: (name: string) => string;
  /** Nobody left to sing. */
  nobody: string;
  /** Callouts while they sing: whose part it is. */
  sings: (part: string, name: string) => string;
  /** On the start window: the parts were chosen in the studio. */
  parts: string;
  /** The own song among the songs of a line-up. */
  by: (group: string) => string;
  /** Before the judges. */
  pickThree: (n: number) => string;
  /** On the first stage of the song: why the grade is lower than on the other stages (SONG_BAR in road.ts). */
  bar: string;
};

const pt: P4StageCopy = {
  away: (names, n) => (n === 1 ? `${names} está num trabalho. O palco espera a volta dela.` : `${names} estão num trabalho. O palco espera a volta delas.`),
  instead: (name) => `no lugar de ${name}`,
  nobody: "Ainda não tem ninguém na agência para cantar.",
  sings: (part, name) => `${part}: ${name}`,
  parts: "Cada uma com a sua parte",
  by: (group) => `Música de ${group}`,
  pickThree: (n) => `${n} de 3 escolhidas`,
  bar: "A parada compara com quem já debutou: a nota aqui é mais difícil do que na rua.",
};

const en: P4StageCopy = {
  away: (names, n) => (n === 1 ? `${names} is out on a job. The stage will wait for her.` : `${names} are out on a job. The stage will wait for them.`),
  instead: (name) => `in for ${name}`,
  nobody: "There's nobody at the agency to sing it yet.",
  sings: (part, name) => `${part}: ${name}`,
  parts: "Each of them has her part",
  by: (group) => `Song by ${group}`,
  pickThree: (n) => `${n} of 3 picked`,
  bar: "The chart compares them with groups that already debuted: grades are tougher here than on the street.",
};

export const getP4StageCopy = (locale: Locale): P4StageCopy => (locale === "pt-BR" ? pt : en);
