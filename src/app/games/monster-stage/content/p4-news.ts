import type { Locale } from "@/lib/i18n/config";

/**
 * News of the day and lines of the log of package P4 (first draft, the story team rewrites it). Used
 * like p2Text: null when the key belongs to somebody else.
 */
type Line = { key: string; vars?: Record<string, string | number>; day?: number };

const PT: Record<string, string> = {
  eventVideoOut: "O vídeo de {name} está no ar! +{fans} fãs.", eventSongReady: "A música está pronta. Falta o primeiro palco.", eventRoyalty: "A música rendeu {pay} este mês.",
  logVideoFilmed: "Gravação do vídeo de {name}.", logVideoOut: "Vídeo de {name} no ar (+{fans} fãs).", logSongStart: "Começou a gravação da música (−{cost}).",
  logSongOut: "Música lançada: nota {grade}, {chart}º na parada.", logRoyalty: "Direitos da música: +{pay}.", logFandom: "Nasceu o fã-clube: {fandom}.",
};
const EN: Record<string, string> = {
  eventVideoOut: "{name}'s video is online! +{fans} fans.", eventSongReady: "The song is ready. All it needs is its first stage.", eventRoyalty: "The song brought in {pay} this month.",
  logVideoFilmed: "Filmed {name}'s video.", logVideoOut: "{name}'s video is online (+{fans} fans).", logSongStart: "Started recording the song (−{cost}).",
  logSongOut: "Song released: grade {grade}, No. {chart} on the chart.", logRoyalty: "Song royalties: +{pay}.", logFandom: "The fan club was born: {fandom}.",
};
const MONEY = new Set(["pay", "cost"]);

export function p4Text(locale: Locale, { key, vars = {} }: Line, money: (n: number) => string): string | null {
  const text = (locale === "pt-BR" ? PT : EN)[key];
  return text ? text.replace(/\{(\w+)\}/g, (all, k: string) => (vars[k] === undefined ? all : MONEY.has(k) ? money(Number(vars[k])) : String(vars[k]))) : null;
}
