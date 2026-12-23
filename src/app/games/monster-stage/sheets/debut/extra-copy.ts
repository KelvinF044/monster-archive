import type { Locale } from "@/lib/i18n/config";

/** Fase 2: labels of the debut room that are not in content/debut-copy.ts. In PT the player has no gender. */
export type DebutExtraCopy = {
  road: string; lookAt: (concept: string) => string; seven: string; asks: string;
  strip: string; members: string; free: string; pickSinger: (part: string) => string; dragHint: string; singingNow: string; playSong: string;
  score: (n: number) => string; assigned: (part: string, name: string) => string; best: string; share: string; shareWait: (n: number) => string;
  tapes: string; who: string; seconds: string;
};
const pt: DebutExtraCopy = {
  road: "Ver a estrada", lookAt: (c) => `Ver o conceito ${c}`, seven: "As sete integrantes", asks: "Pede",
  strip: "A música, em ordem", members: "As sete integrantes", free: "Livre", pickSinger: (p) => `Quem canta: ${p}?`, dragHint: "Também dá para arrastar.", singingNow: "Cantando agora", playSong: "Ouvir com as vozes",
  score: (n) => `Encaixe ${n}`, assigned: (p, n) => `${p}: ${n}`, best: "Melhor encaixe", share: "Tempo de cada uma", shareWait: (n) => (n === 1 ? "Falta 1 voz" : `Faltam ${n} vozes`),
  tapes: "Gravação", who: "Quem canta o quê", seconds: "Segundos de voz",
};
const en: DebutExtraCopy = {
  road: "See the road", lookAt: (c) => `See the ${c} concept`, seven: "The seven members", asks: "Asks for",
  strip: "The song, in order", members: "The seven members", free: "Open", pickSinger: (p) => `Who sings: ${p}?`, dragHint: "You can drag them too.", singingNow: "Singing now", playSong: "Listen with the voices",
  score: (n) => `Fit ${n}`, assigned: (p, n) => `${p}: ${n}`, best: "Best fit", share: "Everyone's time", shareWait: (n) => (n === 1 ? "1 voice to go" : `${n} voices to go`),
  tapes: "Recording", who: "Who sings what", seconds: "Seconds of voice",
};
export const getDebutExtraCopy = (locale: Locale): DebutExtraCopy => (locale === "pt-BR" ? pt : en);
