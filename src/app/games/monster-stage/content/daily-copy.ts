import type { Locale } from "@/lib/i18n/config";

import type { DailyClue, DailyCandidate, DailySpot, Mark } from "../daily/rules";
import { getCopy } from "../copy.ts";

/**
 * Texts of "Audição do dia" (package P3). People arrive here from a link, without knowing the game:
 * nothing may need the story to be understood. Clues are said by Han Seol, up to 80 characters.
 * PT: the player has no gender in the text; the candidates and Han Seol are women.
 */
export type DailyCopy = {
  title: string;
  /** Under the title: what to do, in one breath. */
  pitch: string;
  number: (n: number) => string;
  spot: Record<DailySpot, string>;
  mark: Record<Mark, string>;
  how: { title: string; steps: string[]; start: string };
  try: (n: number, of: number) => string;
  /** The button that sends the trio, and why it can't be pressed. */
  send: string;
  missing: (n: number) => string;
  repeated: string;
  clueTitle: string;
  clue: (c: DailyClue, people: DailyCandidate[]) => string;
  /** Han Seol after each try, by how many are right (0 to 2). Several versions each. */
  after: [string[], string[], string[]];
  won: (tries: number) => string[];
  lost: string[];
  answer: string;
  stats: { played: string; won: string; streak: string; best: string };
  next: (time: string) => string;
  share: string;
  copied: string;
  /** First line of the shared text; the grid and the link come after it. */
  shareLine: (number: number, tries: number | null, of: number) => string;
  play: string;
  back: string;
};

const PT: DailyCopy = {
  title: "Audição do dia",
  pitch: "Seis candidatas, três vagas. Descubra o trio que a Han Seol escolheu hoje.",
  number: (n) => `nº ${n}`,
  spot: { vocal: "Vocal", dance: "Dança", rap: "Rap" },
  mark: { right: "Vaga certa", near: "No trio, outra vaga", out: "Não é hoje" },
  how: {
    title: "Como funciona",
    steps: ["Coloque uma candidata em cada vaga.", "Verde: vaga certa. Amarelo: está no trio, mas em outra vaga. Cinza: hoje não.", "Você tem 5 tentativas, e cada erro traz mais uma pista."],
    start: "Começar",
  },
  try: (n, of) => `Tentativa ${n} de ${of}`,
  send: "Fechar o trio",
  missing: (n) => (n === 1 ? "Falta 1 vaga" : `Faltam ${n} vagas`),
  repeated: "Você já tentou esse trio.",
  clueTitle: "Pistas da Han Seol",
  clue: (c, people) => {
    const p = getCopy("pt-BR");
    const spot = { vocal: "Quem canta", dance: "Quem dança", rap: "Quem faz o rap" };
    if (c.kind === "older") return `${spot[c.spot]} é mais velha que ${spot[c.than].toLowerCase()}.`;
    if (c.kind === "origin") return `${spot[c.spot]} veio de: ${p.origins[c.origin]}.`;
    if (c.kind === "notOrigin") return `${spot[c.spot]} não veio de: ${p.origins[c.origin]}.`;
    if (c.kind === "trait") return `${spot[c.spot]} tem esta personalidade: ${p.traitNames[c.trait]}.`;
    if (c.kind === "in") return `${people[c.who].name} está no trio.`;
    if (c.kind === "out") return `${people[c.who].name} não está no trio.`;
    if (c.kind === "notSpot") return `${spot[c.spot]} não é ${people[c.who].name}.`;
    return c.count === 1 ? "As três vieram de lugares diferentes." : c.count === 2 ? "Só duas vieram do mesmo lugar." : "As três vieram do mesmo lugar.";
  },
  after: [["Nenhuma na vaga certa ainda."], ["Uma já está no lugar."], ["Quase! Falta uma."]],
  won: (n) => [n === 1 ? "De primeira? Quer o meu emprego?" : "É esse o trio. Bom olho."],
  lost: ["Hoje não deu. Amanhã chegam outras seis."],
  answer: "O trio de hoje",
  stats: { played: "Jogadas", won: "Acertos", streak: "Dias seguidos", best: "Melhor sequência" },
  next: (time) => `Próxima audição em ${time}`,
  share: "Compartilhar",
  copied: "Copiado!",
  shareLine: (n, tries, of) => `Audição do dia nº ${n} · ${tries ?? "X"}/${of}`,
  play: "Jogar Monster Stage",
  back: "Voltar",
};

const EN: DailyCopy = {
  title: "Daily audition",
  pitch: "Six candidates, three spots. Find the trio Han Seol picked today.",
  number: (n) => `#${n}`,
  spot: { vocal: "Vocal", dance: "Dance", rap: "Rap" },
  mark: { right: "Right spot", near: "In the trio, other spot", out: "Not today" },
  how: {
    title: "How it works",
    steps: ["Put one candidate in each spot.", "Green: right spot. Yellow: in the trio, but in another spot. Grey: not today.", "You have 5 tries, and each miss brings one more clue."],
    start: "Start",
  },
  try: (n, of) => `Try ${n} of ${of}`,
  send: "Lock the trio",
  missing: (n) => (n === 1 ? "1 spot left" : `${n} spots left`),
  repeated: "You already tried this trio.",
  clueTitle: "Han Seol's clues",
  clue: (c, people) => {
    const p = getCopy("en");
    const spot = { vocal: "The singer", dance: "The dancer", rap: "The rapper" };
    if (c.kind === "older") return `${spot[c.spot]} is older than ${spot[c.than].toLowerCase()}.`;
    if (c.kind === "origin") return `${spot[c.spot]} is from: ${p.origins[c.origin]}.`;
    if (c.kind === "notOrigin") return `${spot[c.spot]} is not from: ${p.origins[c.origin]}.`;
    if (c.kind === "trait") return `${spot[c.spot]} has this personality: ${p.traitNames[c.trait]}.`;
    if (c.kind === "in") return `${people[c.who].name} is in the trio.`;
    if (c.kind === "out") return `${people[c.who].name} is not in the trio.`;
    if (c.kind === "notSpot") return `${spot[c.spot]} is not ${people[c.who].name}.`;
    return c.count === 1 ? "All three come from different places." : c.count === 2 ? "Only two come from the same place." : "All three come from the same place.";
  },
  after: [["Nobody in the right spot yet."], ["One is already in place."], ["So close! One to go."]],
  won: (n) => [n === 1 ? "First try? Do you want my job?" : "That's the trio. Good eye."],
  lost: ["Not today. Six new people come tomorrow."],
  answer: "Today's trio",
  stats: { played: "Played", won: "Won", streak: "Day streak", best: "Best streak" },
  next: (time) => `Next audition in ${time}`,
  share: "Share",
  copied: "Copied!",
  shareLine: (n, tries, of) => `Daily audition #${n} · ${tries ?? "X"}/${of}`,
  play: "Play Monster Stage",
  back: "Back",
};

export const getDailyCopy = (locale: Locale): DailyCopy => (locale === "pt-BR" ? PT : EN);
