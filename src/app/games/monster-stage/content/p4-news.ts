import type { Locale } from "@/lib/i18n/config";

import { pick } from "./p2-copy.ts";

/**
 * News of the day and lines of the log of package P4. Used like p2Text: null when the key belongs to
 * somebody else. What happens many times in a game (seven videos, the money of every month) has three
 * versions; the same line always reads the same. News up to 120 characters, log up to 140.
 * In PT nothing agrees with the player; {name} is always a trainee.
 */
type Line = { key: string; vars?: Record<string, string | number>; day?: number };
type News = Record<"eventVideoOut" | "eventSongReady" | "eventRoyalty" | "eventFanShop" | "logFanShop" | "logVideoFilmed" | "logVideoOut" | "logSongStart" | "logSongOut" | "logRoyalty" | "logFandom", string[]>;

const PT: News = {
  eventVideoOut: ["O vídeo de {name} está no ar! +{fans} fãs.", "{name} disse oi para o mundo, e o mundo respondeu: +{fans} fãs.", "Estreia de {name}! Já tem gente vendo pela terceira vez. +{fans} fãs."],
  eventSongReady: ["A música ficou pronta! Agora ela só precisa de um palco."],
  eventFanShop: ["A lojinha do fã-clube fechou o mês: +{pay}.", "Pôster, chaveiro e bastão de luz. O fã-clube deixou +{pay} na lojinha.", "Acabou o chaveiro de novo. A lojinha rendeu +{pay}."],
  logFanShop: ["Lojinha do fã-clube: +{pay}.", "O fã-clube deixou +{pay} na lojinha.", "Mais um mês de lojinha: +{pay}."],
  eventRoyalty: ["A música de vocês continua tocando por aí: +{pay}.", "Dia 1º, dia de a música pagar o jantar: +{pay}.", "Chegaram os direitos da música: +{pay}. Alguém não para de ouvir."],
  logVideoFilmed: ["Três tomadas com {name}. O vídeo foi para a edição.", "Luz, câmera, {name}. Agora é com a edição.", "{name} gravou o vídeo de apresentação."],
  logVideoOut: ["O vídeo de {name} estreou: +{fans} fãs.", "{name} no ar: +{fans} fãs.", "Mais gente sabe quem é {name}: +{fans} fãs."],
  logSongStart: ["Luz vermelha acesa: começou a gravação da música (−{cost})."],
  logSongOut: ["A nossa música saiu: nota {grade} no palco, {chart}º na parada da semana."],
  logRoyalty: ["Direitos da música: +{pay}.", "A música rendeu +{pay} este mês.", "Mais um mês tocando por aí: +{pay}."],
  logFandom: ["Quem espera na calçada agora tem nome: {fandom}."],
};
const EN: News = {
  eventVideoOut: ["{name}'s video is online! +{fans} fans.", "{name} said hi to the world, and the world said hi back: +{fans} fans.", "{name}'s premiere is up! Some people are on their third watch. +{fans} fans."],
  eventSongReady: ["The song is ready! All it needs now is a stage."],
  eventFanShop: ["The fan club shop closed the month: +{pay}.", "Posters, keyrings and lightsticks. The fan club left +{pay} at the shop.", "Sold out of keyrings again. The shop made +{pay}."],
  logFanShop: ["Fan club shop: +{pay}.", "The fan club left +{pay} at the shop.", "Another month at the shop: +{pay}."],
  eventRoyalty: ["Your song is still playing out there: +{pay}.", "It's the 1st, and dinner is on the song: +{pay}.", "Song royalties are in: +{pay}. Somebody has it on repeat."],
  logVideoFilmed: ["Three takes with {name}. Her video is off to editing.", "Lights, camera, {name}. The editors take it from here.", "{name} filmed her introduction video."],
  logVideoOut: ["{name}'s video premiered: +{fans} fans.", "{name} is online: +{fans} fans.", "More people know who {name} is: +{fans} fans."],
  logSongStart: ["Red light on: we started recording the song (−{cost})."],
  logSongOut: ["Our song is out: grade {grade} on stage, No. {chart} on the weekly chart."],
  logRoyalty: ["Song royalties: +{pay}.", "The song made +{pay} this month.", "Another month on the air: +{pay}."],
  logFandom: ["The people on the sidewalk have a name now: {fandom}."],
};
const MONEY = new Set(["pay", "cost"]);

export function p4Text(locale: Locale, line: Line, money: (n: number) => string): string | null {
  const all = locale === "pt-BR" ? PT : EN, { key, vars = {} } = line;
  if (!Object.hasOwn(all, key)) return null;
  return pick(all[key as keyof News], line).replace(/\{(\w+)\}/g, (hole, k: string) => (vars[k] === undefined ? hole : MONEY.has(k) ? money(Number(vars[k])) : String(vars[k])));
}
