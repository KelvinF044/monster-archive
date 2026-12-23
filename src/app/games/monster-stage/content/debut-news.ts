import type { Locale } from "@/lib/i18n/config";

import { CONCEPTS, LAUNCH_BUILT, type Concept } from "../debut.ts";
import { dateOf } from "../engine.ts";
import { getDebutCopy } from "./debut-copy.ts";
import { pick } from "./p2-copy.ts";

/**
 * News of the day and lines of the log of Fase 2, package 1. Used like p4Text: null when the key belongs to somebody
 * else, and the same line always reads the same. `day` in vars is a day of the game and comes out as a date; `concept`
 * is the id and comes out as its name. What may happen many times (rehearsals, the date moving) has three versions.
 * News up to 120 characters, log up to 140. No text says why the date moved: it may be the song or the hall.
 */
type Line = { key: string; vars?: Record<string, string | number>; day?: number };
type News = Record<"eventSingleReady" | "eventDebutMoved" | "logConcept" | "logSingleStart" | "logSingleReady" | "logRehearsal" | "logDebutMoved", string[]>;

const PT: News = {
  eventSingleReady: ["O single de debut está gravado! Agora são sete pessoas e um palco vazio."],
  eventDebutMoved: ["Nova data do debut: {day}. O que já está pronto continua pronto.", "O debut agora é em {day}. A Han Seol já trocou o bilhete na parede.", "O debut mudou para {day}. Sobra mais tempo para ensaiar."],
  logConcept: ["Escolhemos o conceito do grupo: {concept}. A peça acendeu na parede."],
  logSingleStart: ["Sete vozes, um microfone: começou a gravação do single de debut (−{cost})."],
  logSingleReady: ["O single de debut ficou pronto. Ouvimos três vezes seguidas, sem falar nada."],
  logRehearsal: ["Ensaio geral com as sete: nota {grade}, {score} pontos.", "As sete no palco vazio, a música inteira. Nota {grade}, {score} pontos.", "Mais um ensaio geral no caderno: nota {grade}, {score} pontos."],
  logDebutMoved: ["A data do debut mudou para {day}.", "Riscamos a data antiga na parede. A nova é {day}.", "Debut remarcado: {day}."],
};
const EN: News = {
  eventSingleReady: ["The debut single is recorded! Now it's seven people and an empty stage."],
  eventDebutMoved: ["New debut date: {day}. Everything that's ready stays ready.", "The debut is on {day} now. Han Seol has already swapped the note on the wall.", "The debut moved to {day}. That's more time to rehearse."],
  logConcept: ["We chose the group's concept: {concept}. Its piece on the wall lit up."],
  logSingleStart: ["Seven voices, one microphone: we started recording the debut single (−{cost})."],
  logSingleReady: ["The debut single is finished. We played it three times in a row and nobody said a word."],
  logRehearsal: ["Full rehearsal with all seven: grade {grade}, {score} points.", "All seven on an empty stage, the whole song. Grade {grade}, {score} points.", "One more full rehearsal in the notebook: grade {grade}, {score} points."],
  logDebutMoved: ["The debut date moved to {day}.", "We crossed out the old date on the wall. The new one is {day}.", "Debut rescheduled: {day}."],
};

const NOT_YET = {
  pt: "Nova data do debut: {day}. A noite do debut ainda está sendo criada e chega em uma próxima atualização.",
  en: "New debut date: {day}. The debut night is still being made and arrives in a coming update.",
};

export function debutText(locale: Locale, line: Line, money: (n: number) => string): string | null {
  const all = locale === "pt-BR" ? PT : EN, { key, vars = {} } = line;
  if (!Object.hasOwn(all, key)) return null;
  // Until the night of the debut is in the game, the news says so: the player did nothing wrong.
  const lines = key === "eventDebutMoved" && !LAUNCH_BUILT ? [NOT_YET[locale === "pt-BR" ? "pt" : "en"]] : all[key as keyof News];
  const say = (k: string, value: string | number) => {
    if (k === "cost") return money(Number(value));
    if (k === "day") return dateOf(Number(value)).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    if (k === "concept" && (CONCEPTS as readonly string[]).includes(String(value))) return getDebutCopy(locale).concept.list[value as Concept].name;
    return String(value);
  };
  return pick(lines, line).replace(/\{(\w+)\}/g, (hole, k: string) => (vars[k] === undefined ? hole : say(k, vars[k])));
}
