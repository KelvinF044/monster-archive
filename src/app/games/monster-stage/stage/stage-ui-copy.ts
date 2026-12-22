import type { Locale } from "@/lib/i18n/config";

/** Interface words of the Stage and its lab that are not story texts (those live in stage-copy.ts). */
const ptExtra = {
  /** Part of the score that came from the performance, out of the most it could give. */
  stagePart: (points: number, max: number) => `+${points} de até ${max}`,
  energyEach: (n: number) => `−${n} de energia cada`,
  nobodyFree: (energy: number) => `Ninguém livre com ${energy} de energia agora.`,
  pickUpTo: (n: number, max: number) => `${n} de até ${max}`,
  soundIsOn: "Som ligado",
  soundTurnOn: "Ligar o som para o palco",
  laneKeys: ["A", "S", "D"],
  visual: { title: "Visual do palco", full: "Completo", light: "Leve", hint: "Se o palco engasgar, use o Leve: menos detalhe nas luzes, as notas continuam iguais." },
  lab: {
    title: "Laboratório do Palco",
    intro: "Teste o Palco direto, sem jogar uma partida. Nada aqui mexe no seu save.",
    style: "Estilo", venue: "Lugar", level: "Nível", mode: "Modo", killing: "Killing part", seed: "Semente da música", shuffle: "Outra música",
    performers: "Quantas no palco", play: "Abrir o Palco", again: "Tocar de novo", results: "Números do resultado",
    accuracy: "Precisão", combo: "Maior sequência", perfect: "No brilho", good: "No tempo", miss: "Escaparam", notes: "Notas na música", duration: "Duração",
    power: "Força × harmonia", factor: "Fator do palco", score: "Nota final", seconds: (n: number) => `${n} s`,
    shorter: "No palco de rua a música é curta e não tem killing part.",
  },
};

const enExtra: typeof ptExtra = {
  stagePart: (points, max) => `+${points} of up to ${max}`,
  energyEach: (n) => `−${n} energy each`,
  nobodyFree: (energy) => `Nobody is free with ${energy} energy right now.`,
  pickUpTo: (n, max) => `${n} of up to ${max}`,
  soundIsOn: "Sound on",
  soundTurnOn: "Turn sound on for the stage",
  laneKeys: ["A", "S", "D"],
  visual: { title: "Stage picture", full: "Full", light: "Light", hint: "If the stage stutters, use Light: less detail in the lights, the notes stay the same." },
  lab: {
    title: "Stage lab",
    intro: "Try the Stage straight away, without playing a game. Nothing here touches your save.",
    style: "Style", venue: "Place", level: "Level", mode: "Mode", killing: "Killing part", seed: "Song seed", shuffle: "Another song",
    performers: "How many on stage", play: "Open the Stage", again: "Play again", results: "Result numbers",
    accuracy: "Accuracy", combo: "Best streak", perfect: "Shining", good: "On beat", miss: "Slipped", notes: "Notes in the song", duration: "Length",
    power: "Strength × harmony", factor: "Stage factor", score: "Final score", seconds: (n) => `${n} s`,
    shorter: "On the street the song is short and has no killing part.",
  },
};

export type StageExtraCopy = typeof ptExtra;
export const getStageExtraCopy = (locale: Locale): StageExtraCopy => (locale === "pt-BR" ? ptExtra : enExtra);
