import type { Locale } from "@/lib/i18n/config";

/**
 * Small texts of the screen of "Audição do dia" that content/daily-copy.ts does not have: labels for who listens
 * to the page, buttons and the shared image. PT: no gender for the player.
 */
export type DailyExtra = {
  /** Read aloud for each candidate and each place. */
  years: (n: number) => string;
  in: (spot: string) => string;
  free: (spot: string) => string;
  takeOut: (name: string) => string;
  /** The three places are full and one more was picked: where does she go? */
  whose: (name: string) => string;
  tries: string;
  /** Column of the board that was not played yet. */
  open: (n: number) => string;
  line: string;
  said: (tryLine: string, places: string) => string;
  newClue: (text: string) => string;
  skip: string;
  sound: string;
  language: string;
  copyText: string;
  preparing: string;
  /** The day changed while the page was open. */
  fresh: string;
  freshAction: string;
  todayDone: string;
  /** Shared image. */
  image: { brand: string; tries: string; streak: (n: number) => string; invite: string; address: string };
};

const PT: DailyExtra = {
  years: (n) => `${n} anos`,
  in: (spot) => `na vaga ${spot}`,
  free: (spot) => `Vaga ${spot}, livre`,
  takeOut: (name) => `Tirar ${name} da vaga`,
  whose: (name) => `As três vagas estão cheias. Toque na vaga em que ${name} entra.`,
  tries: "Tentativas",
  open: (n) => `Tentativa ${n}, ainda não usada`,
  line: "As candidatas de hoje",
  said: (tryLine, places) => `${tryLine}: ${places}.`,
  newClue: (text) => `Pista nova: ${text}`,
  skip: "Mostrar tudo",
  sound: "Som",
  language: "Idioma",
  copyText: "Copiar texto",
  preparing: "Montando a imagem",
  fresh: "Chegou a audição de um novo dia.",
  freshAction: "Abrir a nova audição",
  todayDone: "Volte amanhã: chegam outras seis.",
  image: { brand: "Monster Stage", tries: "tentativas", streak: (n) => (n === 1 ? "1 dia seguido" : `${n} dias seguidos`), invite: "Quem entra no trio de hoje?", address: "themonsterarchive.com/games/monster-stage/daily" },
};

const EN: DailyExtra = {
  years: (n) => `${n} years old`,
  in: (spot) => `in the ${spot} spot`,
  free: (spot) => `${spot} spot, free`,
  takeOut: (name) => `Take ${name} out of the spot`,
  whose: (name) => `All three spots are taken. Tap the spot where ${name} goes in.`,
  tries: "Tries",
  open: (n) => `Try ${n}, not used yet`,
  line: "Today's candidates",
  said: (tryLine, places) => `${tryLine}: ${places}.`,
  newClue: (text) => `New clue: ${text}`,
  skip: "Show everything",
  sound: "Sound",
  language: "Language",
  copyText: "Copy text",
  preparing: "Making the image",
  fresh: "A new day's audition is here.",
  freshAction: "Open the new audition",
  todayDone: "Come back tomorrow: six new people arrive.",
  image: { brand: "Monster Stage", tries: "tries", streak: (n) => (n === 1 ? "1 day in a row" : `${n} days in a row`), invite: "Who makes today's trio?", address: "themonsterarchive.com/games/monster-stage/daily" },
};

export const getDailyExtra = (locale: Locale): DailyExtra => (locale === "pt-BR" ? PT : EN);
