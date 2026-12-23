import type { Locale } from "@/lib/i18n/config";

import type { DailyClue, DailyCandidate, DailySpot, Mark } from "../daily/rules";
import type { Origin, Trait } from "../engine";

/**
 * Texts of "Audição do dia" (package P3). People arrive here from a link, without knowing the game:
 * nothing may need the story to be understood. Clues are said by Han Seol, up to 80 characters.
 * PT: the player has no gender in the text; the candidates and Han Seol are women.
 *
 * A clue says exactly the fact of its type in daily/rules.ts: "older" is about age in years (two people
 * of the same age are not a clue), "notSpot" doesn't say whether she is in the trio, and "sameOrigin" 2
 * means two and not three. The country and the personality use the words of the candidate's card
 * (copy.ts, origins and traitNames), so the player can match them.
 * `after` shows only while there are tries left (it may mention the new clue), up to 90 characters.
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

/* Countries with the preposition each one asks for, and personalities as a sentence about her. */
const PT_IN: Record<Origin, string> = {
  kr: "na Coreia", jp: "no Japão", th: "na Tailândia", br: "no Brasil", us: "nos EUA", cn: "na China",
  ph: "nas Filipinas", id: "na Indonésia", au: "na Austrália",
};
const EN_IN: Record<Origin, string> = {
  kr: "in Korea", jp: "in Japan", th: "in Thailand", br: "in Brazil", us: "in the USA", cn: "in China",
  ph: "in the Philippines", id: "in Indonesia", au: "in Australia",
};
const PT_IS: Record<Trait, string> = {
  hardworking: "é esforçada", lazy: "é preguiçosa", shy: "é tímida", competitive: "é competitiva",
  cheerful: "é alto-astral", perfectionist: "é perfeccionista", natural: "é uma estrela nata", sensitive: "é sensível",
};
const EN_IS: Record<Trait, string> = {
  hardworking: "is hardworking", lazy: "is lazy", shy: "is shy", competitive: "is competitive",
  cheerful: "is cheerful", perfectionist: "is a perfectionist", natural: "is a natural star", sensitive: "is sensitive",
};

const PT: DailyCopy = {
  title: "Audição do dia",
  pitch: "Seis candidatas, três vagas: vocal, dança e rap. Descubra o trio que a jurada Han Seol escolheu hoje.",
  number: (n) => `nº ${n}`,
  spot: { vocal: "Vocal", dance: "Dança", rap: "Rap" },
  mark: { right: "Vaga certa", near: "No trio, outra vaga", out: "Fora do trio" },
  how: {
    title: "Como funciona",
    steps: [
      "Coloque uma candidata em cada vaga. A primeira pista já está na mesa.",
      "Verde: vaga certa. Amarelo: está no trio, mas em outra vaga. Cinza: fora do trio.",
      "São 5 tentativas, e cada erro traz uma pista nova. O trio muda todo dia e é igual para todo mundo.",
    ],
    start: "Começar",
  },
  try: (n, of) => `Tentativa ${n} de ${of}`,
  send: "Fechar o trio",
  missing: (n) => (n === 1 ? "Falta 1 vaga" : `Faltam ${n} vagas`),
  repeated: "Esse trio você já tentou.",
  clueTitle: "Pistas da Han Seol",
  clue: (c, people) => {
    const spot = { vocal: "do vocal", dance: "da dança", rap: "do rap" };
    if (c.kind === "older") return `A ${spot[c.spot]} é mais velha que a ${spot[c.than]}.`;
    if (c.kind === "origin") return `A ${spot[c.spot]} nasceu ${PT_IN[c.origin]}.`;
    if (c.kind === "notOrigin") return `A ${spot[c.spot]} não nasceu ${PT_IN[c.origin]}.`;
    if (c.kind === "trait") return `A ${spot[c.spot]} ${PT_IS[c.trait]}.`;
    if (c.kind === "in") return `A ${people[c.who].name} está no trio. A vaga eu não conto.`;
    if (c.kind === "out") return `A ${people[c.who].name} não está no trio de hoje.`;
    if (c.kind === "notSpot") return `A ${spot[c.spot]} não é a ${people[c.who].name}.`;
    return c.count === 1 ? "No trio, cada uma nasceu num país diferente." : c.count === 2 ? "No trio, duas nasceram no mesmo país. A outra, não." : "As três do trio nasceram no mesmo país.";
  },
  after: [
    [
      "Nenhuma na vaga certa. Eu já pus uma cantora pra dançar. Ela me perdoou em 2009.",
      "Ninguém no lugar ainda. Leia a pista nova com carinho, eu escrevi à mão.",
      "Zero no lugar. Já vi ensaio começar pior e virar show.",
      "Ainda não. Beba uma água e olhe as cores de novo.",
      "Nenhuma no lugar. Pelo menos agora você sabe onde elas não ficam.",
    ],
    [
      "Uma já está no lugar. Nessa você não mexe.",
      "Uma certa. Todo trio começa assim, com uma.",
      "Uma no lugar. As outras duas estão olhando pro teto, disfarçando.",
      "Acertou uma. Guarde essa e releia as pistas.",
      "Uma na vaga certa. Eu já almocei por menos que isso.",
    ],
    [
      "Duas no lugar! Falta uma, e ela está bem na sua frente.",
      "Quase. A terceira é sempre a que se atrasa.",
      "Falta uma. Eu até contava, mas perco o emprego.",
      "Duas certas. Já dá pra ouvir a música.",
      "Falta uma! Agora ninguém respira.",
    ],
  ],
  won: (tries) => (tries === 1
    ? ["De primeira? Quer o meu emprego?", "De primeira. Vou fingir que não me assustei.", "Uma tentativa. Eu levo mais que isso pra achar a chave da sala."]
    : tries === 2
      ? ["Em duas! Você olhou, pensou e acertou. Nessa ordem. É raro.", "Duas tentativas. Guardei uma cadeira pra você na banca.", "Em duas. A primeira foi só pra aquecer, né?"]
      : tries === 3
        ? ["Três vagas, três tentativas. Gosto de quem é justo com os números.", "É esse o trio. Bom olho.", "Em três! Bem no tempo, como o refrão."]
        : tries === 4
          ? ["Em quatro. Fez suspense, como todo bom show.", "Quatro tentativas e nenhuma desistência. Anotei as duas coisas.", "Acertou! A quarta pista era boa, não era? Fui eu que fiz."]
          : ["Na última! Meu coração não tem mais idade pra isso.", "Cinco de cinco. Quem acerta no bis também ganha aplauso.", "No último segundo da música. Mas entrou no tempo."]),
  lost: [
    "Hoje não deu. Amanhã vêm outras seis, e a porta fica aberta.",
    "Não foi hoje. Eu também já errei um trio. Um só. Está bem, uns doze.",
    "Esse trio enganava qualquer pessoa. Até a mãe delas.",
    "Acabaram as tentativas, não as audições. Até amanhã.",
  ],
  answer: "O trio de hoje",
  stats: { played: "Audições", won: "Acertos", streak: "Sequência", best: "Recorde" },
  next: (time) => `Próxima audição em ${time}`,
  share: "Compartilhar",
  copied: "Copiado!",
  shareLine: (n, tries, of) => `Monster Stage · Audição do dia nº ${n} · ${tries ?? "X"}/${of}`,
  play: "Jogar Monster Stage",
  back: "Voltar",
};

const EN: DailyCopy = {
  title: "Daily audition",
  pitch: "Six candidates, three spots: vocal, dance and rap. Work out which trio Han Seol, the judge, picked today.",
  number: (n) => `#${n}`,
  spot: { vocal: "Vocal", dance: "Dance", rap: "Rap" },
  mark: { right: "Right spot", near: "In the trio, other spot", out: "Not in the trio" },
  how: {
    title: "How it works",
    steps: [
      "Put one candidate in each spot. Your first clue is already on the table.",
      "Green: right spot. Yellow: in the trio, but in another spot. Gray: not in the trio.",
      "You get 5 tries, and every miss brings a new clue. The trio changes daily and it's the same for everyone.",
    ],
    start: "Start",
  },
  try: (n, of) => `Try ${n} of ${of}`,
  send: "Lock in the trio",
  missing: (n) => (n === 1 ? "1 spot left" : `${n} spots left`),
  repeated: "You've already tried that trio.",
  clueTitle: "Han Seol's clues",
  clue: (c, people) => {
    const spot = { vocal: "singer", dance: "dancer", rap: "rapper" };
    if (c.kind === "older") return `The ${spot[c.spot]} is older than the ${spot[c.than]}.`;
    if (c.kind === "origin") return `The ${spot[c.spot]} was born ${EN_IN[c.origin]}.`;
    if (c.kind === "notOrigin") return `The ${spot[c.spot]} was not born ${EN_IN[c.origin]}.`;
    if (c.kind === "trait") return `The ${spot[c.spot]} ${EN_IS[c.trait]}.`;
    if (c.kind === "in") return `${people[c.who].name} is in the trio. I won't say which spot.`;
    if (c.kind === "out") return `${people[c.who].name} is not in today's trio.`;
    if (c.kind === "notSpot") return `The ${spot[c.spot]} is not ${people[c.who].name}.`;
    return c.count === 1 ? "In the trio, everyone was born in a different country." : c.count === 2 ? "In the trio, two were born in the same country. The third wasn't." : "All three in the trio were born in the same country.";
  },
  after: [
    [
      "Nobody in the right spot. I once made a singer dance. She forgave me in 2009.",
      "Nobody in place yet. Be nice to the new clue, I wrote it by hand.",
      "Zero in place. I've seen worse rehearsals turn into great shows.",
      "Not yet. Have some water and look at the colors again.",
      "Nobody in place. At least now you know where they don't go.",
    ],
    [
      "One is in place. Don't you dare move her.",
      "One right. Every trio starts with one.",
      "One in place. The other two are staring at the ceiling, acting natural.",
      "You got one. Keep her there and reread the clues.",
      "One in the right spot. I've had lunch to celebrate less.",
    ],
    [
      "Two in place! One to go, and she's right in front of you.",
      "So close. The third one is always late.",
      "One to go. I'd tell you, but I'd lose my job.",
      "Two right. I can almost hear the music.",
      "One left! Nobody breathe.",
    ],
  ],
  won: (tries) => (tries === 1
    ? ["First try? Do you want my job?", "First try. I'm going to pretend that didn't scare me.", "One try. It takes me longer than that to find my keys."]
    : tries === 2
      ? ["In two! You looked, you thought, you got it. In that order. It's rare.", "Two tries. I saved you a chair on the panel.", "In two. The first one was just a warm-up, right?"]
      : tries === 3
        ? ["Three spots, three tries. I like someone who's fair with numbers.", "That's the trio. Good eye.", "In three! Right on time, like a chorus."]
        : tries === 4
          ? ["In four. You built suspense, like any good show.", "Four tries and zero giving up. I wrote down both.", "You got it! That fourth clue was good, wasn't it? I made it myself."]
          : ["On the last one! My heart is too old for this.", "Five out of five. The encore gets applause too.", "In the last second of the song. Still on the beat."]),
  lost: [
    "Not today. Six more come tomorrow, and the door stays open.",
    "Not this time. I got a trio wrong once too. Just once. Fine, about twelve times.",
    "That trio would have fooled anybody. Even their own mothers.",
    "You're out of tries, not out of auditions. See you tomorrow.",
  ],
  answer: "Today's trio",
  stats: { played: "Auditions", won: "Solved", streak: "Streak", best: "Best streak" },
  next: (time) => `Next audition in ${time}`,
  share: "Share",
  copied: "Copied!",
  shareLine: (n, tries, of) => `Monster Stage · Daily audition #${n} · ${tries ?? "X"}/${of}`,
  play: "Play Monster Stage",
  back: "Back",
};

export const getDailyCopy = (locale: Locale): DailyCopy => (locale === "pt-BR" ? PT : EN);
