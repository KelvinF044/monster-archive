import type { Locale } from "@/lib/i18n/config";

/** Words of the seven on the Stage and of the score of a full rehearsal that are not in content/debut-copy.ts. In PT the player has no gender. */
export type SevenCopy = {
  /** Start window. `venue`: the hall with nobody in the seats. `full`: the night of the debut. */
  venue: string; full: string; parts: string; change: string;
  /** Next to the words of the chorus, when the seats sing it too. */
  fansSing: string;
  howTo: { touch: [string, string, string]; keyboard: [string, string, string] };
  /** What each piece added to the score, in the order of REHEARSAL_PIECES (debut.ts). */
  piecesTitle: string;
  pieces: Record<"training" | "panel" | "harmony" | "team" | "parts" | "concept" | "budget" | "positions" | "audience" | "stage", string>;
  piecesHint: string; panelHint: string;
  auto: string; energy: string; ready: string; voices: string; score: (n: number) => string; newBest: string; counted: (harmony: number, hype: number, name: string) => string; free: string;
  last: string; none: string;
};

const pt: SevenCopy = {
  venue: "Palco vazio", full: "O primeiro palco", parts: "Quem canta cada parte", change: "As três da frente trocam a cada parte. Quem canta fica no meio.", fansSing: "Os fãs",
  howTo: {
    touch: ["Cada faixa é de uma das três da frente. As notas descem até a luz dela.", "Toque na faixa quando a nota chegar na luz. Se for comprida, segure.", "A estrela é a killing part."],
    keyboard: ["Cada faixa é de uma das três da frente: teclas A, S, D ou as setas ← ↓ →.", "Aperte quando a nota chegar na luz. Se for comprida, segure a tecla.", "A estrela é a killing part."],
  },
  piecesTitle: "De onde veio a nota",
  pieces: { training: "Treino das sete", panel: "Régua do debut", harmony: "Harmonia", team: "Equipe e estúdio", parts: "Encaixe das partes", concept: "Conceito", budget: "Gravação", positions: "Posições do grupo", audience: "Plateia", stage: "No palco" },
  piecesHint: "Treino é a base. O palco soma por cima e nunca tira.", panelHint: "A régua compara com grupos que já debutaram.",
  auto: "no automático", energy: "Energia", ready: "Prontas", voices: "Partes", score: (n) => `${n} de 100`, newBest: "Novo recorde!", counted: (h, x, name) => `+${h} de harmonia · +${x} de ${name}`, free: "Por diversão: não gastou energia.",
  last: "Últimos ensaios", none: "O primeiro ensaio ainda está por vir.",
};
const en: SevenCopy = {
  venue: "Empty stage", full: "The first stage", parts: "Who sings each part", change: "The front three change with every part. Whoever sings stands in the middle.", fansSing: "Fans",
  howTo: {
    touch: ["Each lane belongs to one of the three in front. Notes come down to her light.", "Tap the lane when the note reaches the light. If it's long, hold it.", "The star is the killing part."],
    keyboard: ["Each lane belongs to one of the three in front: keys A, S, D or the arrows ← ↓ →.", "Press when the note reaches the light. If it's long, hold the key.", "The star is the killing part."],
  },
  piecesTitle: "Where the score came from",
  pieces: { training: "Training of the seven", panel: "Debut bar", harmony: "Harmony", team: "Team and studio", parts: "Fit of the parts", concept: "Concept", budget: "Recording", positions: "Group positions", audience: "Audience", stage: "On stage" },
  piecesHint: "Training is the base. The stage adds on top and never takes away.", panelHint: "The bar compares them with groups that already debuted.",
  auto: "on automatic", energy: "Energy", ready: "Ready", voices: "Parts", score: (n) => `${n} out of 100`, newBest: "New best!", counted: (h, x, name) => `+${h} harmony · +${x} ${name}`, free: "Just for fun: no energy spent.",
  last: "Latest rehearsals", none: "The first rehearsal is still to come.",
};
export const getSevenCopy = (locale: Locale): SevenCopy => (locale === "pt-BR" ? pt : en);
