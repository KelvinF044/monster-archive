import type { Locale } from "@/lib/i18n/config";

import { debutWork, theSeven } from "../debut.ts";
import { dateOf, traitsOf, type GameState, type Origin, type Trait } from "../engine.ts";
import { launchOf } from "../launch.ts";
import { meetingOf, type Hall, type Letter, type MeetingGame, type MeetingGift, type MeetingPiece, type MeetingSong, type Move, type QuizQuestion } from "../meeting.ts";
import { shortName } from "../phone.ts";
import { trophies } from "../promo.ts";
import { roadOf } from "../road.ts";
import { coveredVoices } from "../stage/seven.ts";
import { singleSheet } from "./debut-songs.ts";
import type { SceneLine } from "./phase1-scenes";

/**
 * Texts of the fan club meeting and of the end of Fase 2 (package 5). The type is the agreement with the Visual team:
 * it can grow.
 *
 * The planner says what each choice is; what it gives and takes comes from meeting.ts, never from a number written here.
 * The result never says "bad": the lowest line tells what was good that afternoon. The end of the Fase is true for any save:
 * with or without a trophy, and with the photo already taken in the scene before it.
 * Sizes: options and lines 110 characters, scene lines 150, questions 110, each paragraph of a letter 190.
 */
type Option = { name: string; text: string };
export type MeetingCopy = {
  plan: {
    title: string; intro: string; date: (d: string) => string; moved: string;
    /** Until when it can be booked, and that waiting costs nothing. Shown while it isn't booked. */
    deadline: string;
    hall: string; halls: Record<Hall, Option>; people: (n: string, of: string) => string; full: string; cost: (won: string) => string; income: (won: string) => string;
    song: string; songs: Record<MeetingSong, Option>; /** The pre-debut song was never released. */ noSong: string;
    game: string; games: Record<MeetingGame, Option>;
    letter: string; letters: Record<Letter, Option>; writer: string; /** letterSuits, and whoever has the fewest fans (WRITER.least). */ suits: string; fewest: (n: string) => string;
    /** Names of what a choice gives and takes (MeetingGift), after a number with its sign. */
    gifts: Record<keyof MeetingGift, string>;
    forecast: string; forecastHint: string;
    book: (won: string) => string; booked: string; bookedHint: string; poor: string; open: string;
  };
  day: {
    title: string; arrive: SceneLine[]; begin: string; parts: Record<"song" | "game" | "letter", Option>; play: string; auto: string; next: string;
    quiz: { title: string; ask: string; right: (n: string) => string; wrong: (n: string) => string; hits: (n: number, of: number) => string };
    steps: { title: string; watch: string; repeat: string; good: string; almost: string; hits: (n: number, of: number) => string; moves: Record<Move, string> };
    letter: { title: string; read: string; by: (n: string) => string; photo: string };
  };
  result: { title: string; lines: Record<"high" | "mid" | "low", string>; pieces: Record<MeetingPiece, Option>; people: (n: string) => string; income: string; fans: string; writer: (n: string, fans: string) => string; done: string };
  end: { title: string; text: string; poster: string; caption: string; stats: Record<"fans" | "stages" | "trophies" | "money", string>; film: string; share: string; keep: string; next: string };
};

const pt: MeetingCopy = {
  plan: {
    title: "Encontro com o fã-clube", intro: "É a primeira tarde só do grupo com os fãs. Escolha o lugar e o que vai acontecer no palco.", date: (d) => `O encontro será no sábado, ${d}.`, moved: "Ninguém reservou o lugar a tempo, então a data passou para o sábado seguinte. Não teve multa.",
    deadline: "Reserve até três dias antes. Se não der tempo, a data passa para o próximo sábado, sem multa.",
    hall: "O lugar", halls: {
      small: { name: "Teatro de bairro", text: "Pequeno e aconchegante. Os fãs ficam pertinho do palco." },
      medium: { name: "Auditório", text: "Cabe bastante gente, e quem senta no fundo ainda enxerga bem." },
      large: { name: "Casa de shows", text: "Só vale a pena com muitos fãs: lugar vazio não canta." },
    },
    people: (n, of) => `Devem vir ${n} fãs para ${of} lugares`, full: "Lotado", cost: (w) => `Custa ${w}`, income: (w) => `Ingressos: ${w}`,
    song: "A música", songs: {
      single: { name: "O single", text: "Com a coreografia inteira. É a escolha que mais chama atenção e a que mais cansa." },
      bside: { name: "A primeira música", text: "A música de antes do debut, com três das sete no microfone." },
      together: { name: "O single com os fãs", text: "Sem coreografia: o grupo canta os versos, e a plateia canta o refrão." },
    }, noSong: "O grupo não lançou uma música antes do debut.",
    game: "A brincadeira", games: {
      quiz: { name: "Quem de nós?", text: "Os fãs fazem cinco perguntas sobre as sete, e você responde." },
      steps: { name: "Siga os passos", text: "Os fãs inventam uma sequência de passos, e o grupo tem que repetir." },
    },
    letter: "A carta", letters: {
      thanks: { name: "Obrigada por vir", text: "Um agradecimento a quem veio. Emociona quem ouve." },
      road: { name: "De onde a gente veio", text: "O caminho desde o primeiro dia na agência. As sete ouvem juntas." },
      next: { name: "O que vem agora", text: "O que ela sonha para o grupo daqui para a frente." },
    }, writer: "Quem escreve e lê", suits: "Combina com o jeito dela", fewest: (n) => `Muita gente vai descobrir ela nesta carta: +${n} fãs`,
    gifts: { fans: "fãs", hype: "de Embalo", harmony: "de harmonia", mood: "de humor", energy: "de energia" },
    forecast: "O que esperar da tarde", forecastHint: "Conta feita com o modo automático. Jogando bem, dá para passar disso.",
    book: (w) => `Reservar por ${w}`, booked: "Encontro reservado", bookedHint: "Agora é só esperar o sábado. Tente chegar lá com as sete descansadas.", poor: "O caixa não paga este lugar agora. Escolha um menor ou espere um pouco.", open: "Montar o encontro",
  },
  day: {
    title: "Encontro com o fã-clube",
    arrive: [
      ["narrator", "Sábado à tarde. Os fãs já estão sentados, e cada um achou um cartão na cadeira para levantar na hora da música."],
      ["mentor", "Hoje não tem placar nem câmera de TV. São só vocês e as pessoas que gostam de vocês."],
      ["mentor", "Primeiro a música, depois a brincadeira e, no fim, a carta. Não precisam ter pressa."],
      ["narrator", "As sete se dão as mãos atrás da cortina. A plateia já está chamando o nome do grupo."],
    ],
    begin: "Abrir a cortina",
    parts: {
      song: { name: "A música", text: "Os fãs levantam os cartões e esperam a primeira nota." },
      game: { name: "A brincadeira", text: "Agora é a vez de os fãs mandarem no palco." },
      letter: { name: "A carta", text: "As luzes baixam. Uma das sete abre um papel dobrado." },
    },
    play: "Jogar", auto: "Automático", next: "Continuar",
    quiz: { title: "Quem de nós?", ask: "Uma pessoa na plateia pergunta:", right: (n) => `Isso, é ${n}! A plateia bate palma.`, wrong: (n) => `Quase! A resposta é ${n}. Todo mundo ri junto.`, hits: (n, of) => `${n} de ${of} certas` },
    steps: { title: "Siga os passos", watch: "Olhe a sequência dos fãs", repeat: "Agora repita na mesma ordem", good: "Isso! Os fãs pedem mais uma.", almost: "Quase! O tropeço virou a parte mais engraçada.", hits: (n, of) => `${n} de ${of} rodadas`, moves: { left: "Esquerda", right: "Direita", spin: "Giro", hands: "Mãos" } },
    letter: { title: "A carta", read: "Ouvir a carta", by: (n) => `Carta de ${n}`, photo: "Tirar a foto com os fãs" },
  },
  result: {
    title: "Como foi a tarde",
    lines: {
      high: "Ninguém queria ir embora. Na saída, já tinha gente perguntando quando vai ser o próximo encontro.",
      mid: "Os fãs cantaram, riram e saíram de lá com a foto do grupo na mão. Foi uma ótima tarde.",
      low: "Teve tropeço, teve risada, e os fãs aplaudiram do começo ao fim. Para um primeiro encontro, foi muito bonito.",
    },
    pieces: {
      song: { name: "A música", text: "Como foi a apresentação." }, game: { name: "A brincadeira", text: "Quantas o grupo acertou." }, letter: { name: "A carta", text: "Quem leu e o quanto a carta combinou com ela." },
      house: { name: "Lugares cheios", text: "Quanta gente veio para o tamanho do lugar." }, harmony: { name: "Harmonia", text: "Como as sete estavam entre elas." },
    },
    people: (n) => `${n} fãs vieram`, income: "Ingressos", fans: "Fãs novos", writer: (n, fans) => `${fans} deles vieram por causa da carta de ${n}`, done: "Voltar para a agência",
  },
  end: {
    title: "Fase 2 concluída", text: "As sete lançaram um single, cantaram nos programas de música e conheceram o fã-clube de perto. A agência que tinha uma sala só agora tem um grupo.",
    poster: "Foto oficial", caption: "As sete, juntas", stats: { fans: "fãs", stages: "apresentações", trophies: "troféus", money: "no caixa" },
    film: "As fotos da Fase 2", share: "Salvar a foto", keep: "Continuar jogando", next: "A Fase 3, a do primeiro mini álbum, está em preparação. Até lá, a agência continua aberta.",
  },
};
const en: MeetingCopy = {
  plan: {
    title: "Fan club meeting", intro: "It's the group's first afternoon alone with the fans. Pick the hall and what happens on stage.", date: (d) => `The meeting is on Saturday, ${d}.`, moved: "Nobody booked the hall in time, so the date moved to the next Saturday. There was no fee.",
    deadline: "Book at least three days ahead. If you miss it, the date moves to the next Saturday at no cost.",
    hall: "The hall", halls: {
      small: { name: "Neighborhood theater", text: "Small and cozy. The fans sit right by the stage." },
      medium: { name: "Auditorium", text: "It holds a good crowd, and the back row can still see well." },
      large: { name: "Concert hall", text: "Only worth it with a lot of fans: empty seats don't sing." },
    },
    people: (n, of) => `About ${n} fans for ${of} seats`, full: "Sold out", cost: (w) => `Costs ${w}`, income: (w) => `Tickets: ${w}`,
    song: "The song", songs: {
      single: { name: "The single", text: "With the full choreography. It gets the most attention and it's the most tiring." },
      bside: { name: "The first song", text: "The song from before the debut, with three of the seven on the mics." },
      together: { name: "The single with the fans", text: "No choreography: the group sings the verses and the crowd sings the chorus." },
    }, noSong: "The group didn't release a song before the debut.",
    game: "The game", games: {
      quiz: { name: "Which of us?", text: "The fans ask five questions about the seven, and you answer." },
      steps: { name: "Follow the steps", text: "The fans make up a sequence of moves, and the group has to repeat it." },
    },
    letter: "The letter", letters: {
      thanks: { name: "Thank you for coming", text: "A thank-you to everyone who came. It touches whoever is listening." },
      road: { name: "Where we came from", text: "The road since her first day at the agency. All seven listen together." },
      next: { name: "What comes next", text: "What she dreams of for the group from now on." },
    }, writer: "Who writes and reads it", suits: "Sounds just like her", fewest: (n) => `Many people will discover her with this letter: +${n} fans`,
    gifts: { fans: "fans", hype: "Momentum", harmony: "harmony", mood: "mood", energy: "energy" },
    forecast: "What to expect", forecastHint: "This assumes automatic mode. Play well and you can do better.",
    book: (w) => `Book it for ${w}`, booked: "Meeting booked", bookedHint: "Now just wait for Saturday. Try to get there with all seven well rested.", poor: "You can't afford this hall right now. Pick a smaller one or wait a little.", open: "Plan the meeting",
  },
  day: {
    title: "Fan club meeting",
    arrive: [
      ["narrator", "Saturday afternoon. The fans are in their seats, and each of them found a card there to hold up during the song."],
      ["mentor", "There's no scoreboard and no TV camera today. It's just you and the people who like you."],
      ["mentor", "The song first, then the game, and the letter at the end. There's no need to rush."],
      ["narrator", "The seven hold hands behind the curtain. The crowd is already calling the group's name."],
    ],
    begin: "Open the curtain",
    parts: {
      song: { name: "The song", text: "The fans hold up their cards and wait for the first note." },
      game: { name: "The game", text: "Now the fans are in charge of the stage." },
      letter: { name: "The letter", text: "The lights go down. One of the seven unfolds a piece of paper." },
    },
    play: "Play", auto: "Automatic", next: "Continue",
    quiz: { title: "Which of us?", ask: "Someone in the crowd asks:", right: (n) => `Yes, it's ${n}! The crowd claps.`, wrong: (n) => `So close! The answer is ${n}. Everyone laughs together.`, hits: (n, of) => `${n} of ${of} right` },
    steps: { title: "Follow the steps", watch: "Watch the fans' sequence", repeat: "Now repeat it in the same order", good: "That's it! The fans want another one.", almost: "Almost! That slip was the funniest part.", hits: (n, of) => `${n} of ${of} rounds`, moves: { left: "Left", right: "Right", spin: "Spin", hands: "Hands" } },
    letter: { title: "The letter", read: "Listen to the letter", by: (n) => `A letter from ${n}`, photo: "Take the photo with the fans" },
  },
  result: {
    title: "How the afternoon went",
    lines: {
      high: "Nobody wanted to leave. On the way out, people were already asking when the next meeting is.",
      mid: "The fans sang, laughed and went home with a photo of the group. It was a lovely afternoon.",
      low: "There were slips and there was laughter, and the fans clapped from start to finish. A beautiful first meeting.",
    },
    pieces: {
      song: { name: "The song", text: "How the performance went." }, game: { name: "The game", text: "How many the group got right." }, letter: { name: "The letter", text: "Who read it and how much it sounded like her." },
      house: { name: "Full seats", text: "How many people came for the size of the hall." }, harmony: { name: "Harmony", text: "How the seven were getting along." },
    },
    people: (n) => `${n} fans came`, income: "Tickets", fans: "New fans", writer: (n, fans) => `${fans} of them came because of ${n}'s letter`, done: "Back to the agency",
  },
  end: {
    title: "Phase 2 complete", text: "The seven released a single, sang on the music shows and met their fan club up close. The agency that had only one room now has a group.",
    poster: "Official photo", caption: "All seven, together", stats: { fans: "fans", stages: "stages", trophies: "trophies", money: "in the bank" },
    film: "The photos of Phase 2", share: "Save the photo", keep: "Keep playing", next: "Phase 3, the one with the first mini album, is in the works. Until then, the agency stays open.",
  },
};
export const getMeetingCopy = (locale: Locale): MeetingCopy => (locale === "pt-BR" ? pt : en);

/* ---------- The questions of the fans ---------- */

const FROM: Record<Locale, Record<Origin, string>> = {
  "pt-BR": { kr: "da Coreia", jp: "do Japão", th: "da Tailândia", br: "do Brasil", us: "dos Estados Unidos", cn: "da China", ph: "das Filipinas", id: "da Indonésia", au: "da Austrália" },
  en: { kr: "Korea", jp: "Japan", th: "Thailand", br: "Brazil", us: "the United States", cn: "China", ph: "the Philippines", id: "Indonesia", au: "Australia" },
};
type Questions = { song: Record<"killing" | "opening" | "rap", (title: string | undefined) => string>; leader: string; first: string; favourite: string; origin: (from: string) => string; trait: Record<Trait, string> };
/** The personality is said with its name (as on her card) and with what it looks like at home. */
const QUESTIONS: Record<Locale, Questions> = {
  "pt-BR": {
    song: { killing: (t) => `Quem canta a killing part ${t ? `de “${t}”` : "do single"}, a frase que todo mundo lembra?`, opening: (t) => `De quem é a primeira voz que a gente ouve ${t ? `em “${t}”` : "no single"}?`, rap: (t) => `Quem faz o rap ${t ? `de “${t}”` : "do single"}?` },
    leader: "Quem é a líder do grupo?", first: "Qual de vocês chegou à agência antes das outras?", favourite: "Qual de vocês é a favorita do maior número de fãs hoje?", origin: (from) => `Qual de vocês veio ${from}?`,
    trait: {
      hardworking: "Quem é a esforçada do grupo, a última a sair da sala de ensaio?", lazy: "Quem é a preguiçosa do grupo, a que cochila em qualquer sofá?", shy: "Quem é a tímida do grupo, a que fala baixinho nas entrevistas?",
      competitive: "Quem é a competitiva do grupo, a que não gosta de perder nem no jogo de cartas?", cheerful: "Quem é a alto-astral do grupo, a que faz todo mundo rir em dia difícil?", perfectionist: "Quem é a perfeccionista do grupo, a que sempre pede para repetir a música do começo?",
      natural: "Quem é a estrela nata do grupo, a que fica à vontade assim que a câmera liga?", sensitive: "Quem é a sensível do grupo, a que chora até com final feliz de filme?",
    },
  },
  en: {
    song: { killing: (t) => `Who sings the killing part in ${t ? `“${t}”` : "the single"}, the line everyone remembers?`, opening: (t) => `Whose voice do we hear first in ${t ? `“${t}”` : "the single"}?`, rap: (t) => `Who does the rap in ${t ? `“${t}”` : "the single"}?` },
    leader: "Who is the leader of the group?", first: "Which of you got to the agency before the others?", favourite: "Which of you is the favorite of the most fans right now?", origin: (from) => `Which of you is from ${from}?`,
    trait: {
      hardworking: "Who's the hardworking one, always the last to leave the practice room?", lazy: "Who's the lazy one, the one who naps on any couch?", shy: "Who's the shy one, the one who talks very quietly in interviews?",
      competitive: "Who's the competitive one, the one who hates losing even at cards?", cheerful: "Who's the cheerful one, the one who makes everybody laugh on a hard day?", perfectionist: "Who's the perfectionist, the one who always asks to start the song over?",
      natural: "Who's the natural star, the one who relaxes as soon as the camera is on?", sensitive: "Who's the sensitive one, the one who cries even at happy endings?",
    },
  },
};
/** The title of the single, when there is one. */
function sheetOf(locale: Locale, game: GameState) {
  const { concept, single } = debutWork(game);
  return concept && single ? singleSheet(locale, concept, single.style) : null;
}
/** The question of the fans about the seven, whole and ready to show. It never has a name of theirs in it. */
export function quizText(locale: Locale, game: GameState, q: QuizQuestion): string {
  const c = QUESTIONS[locale], title = sheetOf(locale, game)?.title;
  switch (q.kind) {
    case "killing": case "opening": case "rap": return c.song[q.kind](title);
    case "origin": return c.origin(FROM[locale][q.vars?.origin as Origin] ?? FROM[locale].kr);
    case "trait": return c.trait[q.vars?.trait as Trait] ?? c.leader;
    default: return c[q.kind];
  }
}

/* ---------- The letter ---------- */

/** What the letters may tell of this save. A fact that doesn't exist has a sentence of its own, so nothing is ever invented. */
type Facts = {
  name: string; club: string | null; title: string | null; /** Day of the debut, "27 de janeiro". */ debut: string | null; /** Month she arrived. */ came: string; origin: Origin; trait: Trait;
  trophies: number; street: boolean; /** The line everybody remembers, and who sings it (null: herself). */ killing: { line: string; by: string | null } | null;
};
function factsOf(locale: Locale, game: GameState): Facts | null {
  const seven = theSeven(game), her = seven.find((t) => t.id === meetingOf(game)?.plan.writer) ?? seven[0];
  if (!her) return null;
  const { single } = debutWork(game), sheet = sheetOf(locale, game), day = launchOf(game)?.day, format = (d: number, o: Intl.DateTimeFormatOptions) => dateOf(d).toLocaleDateString(locale, { ...o, timeZone: "UTC" });
  const singer = single ? seven.find((t) => t.id === coveredVoices(game, single.voices).parts.killing) : undefined;
  return {
    name: shortName(her.name), club: roadOf(game).fandom?.name ?? null, title: sheet?.title ?? null, debut: day === undefined ? null : format(day, { day: "numeric", month: "long" }), came: format(her.joinedDay, { month: "long", year: "numeric" }), origin: her.origin, trait: traitsOf(her)[0],
    trophies: trophies(game).length, street: Boolean(game.street?.times), killing: sheet && singer ? { line: sheet.lines.killing[0].replace(/[.,]$/, ""), by: singer.id === her.id ? null : shortName(singer.name) } : null,
  };
}

/** How she begins, by personality. The second sentence says what the letter is about, and is the same for everybody. */
const HELLO: Record<Locale, Record<Trait, string>> = {
  "pt-BR": {
    shy: "Eu falo pouco, então escrevi tudo o que queria dizer.", sensitive: "Prometi para as outras seis que não ia chorar. Vamos ver.", cheerful: "É a primeira vez que eu passo tanto tempo sem contar uma piada!", competitive: "Eu pedi para ler esta carta antes que outra pedisse. Agora tem que ficar boa!",
    hardworking: "Escrevi esta carta quatro vezes, e esta é a melhor.", perfectionist: "Passei a limpo três vezes, mas ainda tem uma palavra riscada.", lazy: "Escrevi esta carta deitada, mas é tudo verdade.", natural: "No palco eu nunca fico nervosa. Com este papel na mão, eu estou.",
  },
  en: {
    shy: "I don't talk much, so I wrote down everything I wanted to say.", sensitive: "I promised the other six that I wouldn't cry. We'll see.", cheerful: "This is the longest I've ever gone without telling a joke!", competitive: "I asked to read this letter before anyone else could. Now it has to be good!",
    hardworking: "I wrote this letter four times, and this is the best one.", perfectionist: "I copied it out three times, and there's still a word crossed out.", lazy: "I wrote this letter lying down, but every word is true.", natural: "I never get nervous on stage. With this piece of paper in my hand, I am.",
  },
};
/** letter "road": what the first months were like for her. */
const BEFORE: Record<Locale, Record<Trait, string>> = {
  "pt-BR": {
    shy: "No começo, eu não conseguia cantar olhando para as pessoas. Eu cantava virada para a parede, e as outras esperavam até eu conseguir me virar.", sensitive: "Eu chorei muitas vezes no corredor da agência. Em todas elas, alguém apareceu, sentou do meu lado e esperou passar.",
    cheerful: "Quando o dia era difícil, eu contava piadas para animar as outras. Um dia, a triste era eu, e elas contaram todas as minhas piadas de volta.", competitive: "No começo, eu queria ganhar das outras em tudo. Hoje eu quero ganhar junto com elas.",
    hardworking: "Eu ficava na sala de ensaio até apagarem a luz. Achava que precisava correr atrás das outras, e elas ficavam lá correndo comigo.", perfectionist: "Eu repetia o mesmo passo cem vezes e nunca gostava. As outras me ensinaram a parar, jantar e tentar de novo no dia seguinte.",
    lazy: "Eu dormia no sofá entre um ensaio e outro, e sempre acordava coberta com o casaco de alguém. Até hoje ninguém me disse de quem era.", natural: "Todo mundo achava que o palco era fácil para mim. Só as outras sabiam que eu ligava para casa antes de cada avaliação.",
  },
  en: {
    shy: "At first I couldn't sing while looking at people. I sang facing the wall, and the others waited until I was ready to turn around.", sensitive: "I cried in the agency hallway many times. Every single time, someone came, sat down next to me and waited with me.",
    cheerful: "On hard days I told jokes to cheer everyone up. One day I was the sad one, and they told me all my own jokes.", competitive: "At first I wanted to beat the others at everything. Now I want to win together with them.",
    hardworking: "I used to stay in the practice room until they turned off the lights. I thought I had to catch up with the others, and they stayed there with me.", perfectionist: "I'd repeat the same step a hundred times and never like it. The others taught me to stop, have dinner and try again the next day.",
    lazy: "I used to sleep on the couch between rehearsals, and I always woke up under somebody's coat. To this day nobody has told me whose it was.", natural: "Everyone thought the stage was easy for me. Only the others knew that I called home before every evaluation.",
  },
};
/** letter "next": what she wants from now on. */
const DREAM: Record<Locale, Record<Trait, string>> = {
  "pt-BR": {
    shy: "O meu sonho é pequeno: no próximo encontro, quero falar com vocês sem precisar ler um papel.", sensitive: "O meu sonho é ouvir vocês cantando com a gente outra vez, e da próxima vez não chorar. Isso eu não prometo.",
    cheerful: "O meu sonho é cantar em cidades que eu ainda nem sei pronunciar. Vocês me ensinam os nomes?", competitive: "O meu sonho é cantar no maior palco que existir e ouvir vocês gritando mais alto do que todo mundo.",
    hardworking: "O meu sonho é que vocês digam, no próximo palco: “ela melhorou”. Eu já comecei a treinar.", perfectionist: "O meu sonho é gravar uma música inteira sem pedir para refazer nada. As outras seis estão rindo porque duvidam.",
    lazy: "O meu sonho é uma música nova, um palco maior e oito horas de sono. Nessa ordem, eu juro.", natural: "O meu sonho é escrever a letra de uma música nossa. Já tenho duas linhas, e uma delas é boa.",
  },
  en: {
    shy: "My dream is a small one: at the next meeting, I want to talk to you without reading from a piece of paper.", sensitive: "My dream is to hear you sing with us again, and not to cry next time. I can't promise that last part.",
    cheerful: "My dream is to sing in cities whose names I can't even say yet. Will you teach me?", competitive: "My dream is to sing on the biggest stage there is, and to hear you cheer louder than anyone else.",
    hardworking: "My dream is to hear you say, at our next stage, “she got better.” I've already started practicing.", perfectionist: "My dream is to record a whole song without asking to redo anything. The other six are laughing because they don't believe me.",
    lazy: "My dream is a new song, a bigger stage and eight hours of sleep. In that order, I swear.", natural: "My dream is to write the lyrics to one of our songs. I have two lines so far, and one of them is good.",
  },
};

const LETTER_PT: Record<Letter, (f: Facts) => string[]> = {
  thanks: (f) => [
    `Oi, ${f.club ?? "pessoal"}. Aqui é a ${f.name}. ${HELLO["pt-BR"][f.trait]}`,
    "Vocês podiam passar este sábado em qualquer lugar e escolheram passar com a gente. Obrigada por isso.",
    f.street ? "Quando a gente cantava na rua, eu contava quantas pessoas paravam para ouvir. Hoje eu não consigo contar." : "Antes do debut, quem assistia aos nossos ensaios era o espelho da sala. Hoje eu levanto os olhos e vejo vocês.",
    f.title ? `Quando “${f.title}” saiu${f.debut ? `, em ${f.debut}` : ""}, eu tinha medo de ninguém ouvir. Aí vocês aprenderam a letra, e o medo foi embora.` : "Quando o nosso single saiu, eu tinha medo de ninguém ouvir. Aí vocês aprenderam a letra, e o medo foi embora.",
    f.trophies > 1 ? "Tem troféus nossos na recepção da agência. O nome do grupo está neles, mas foram vocês que torceram até a gente chegar lá." : f.trophies ? "Tem um troféu nosso na recepção da agência. O nome do grupo está nele, mas foram vocês que torceram até a gente chegar lá." : "A gente ainda não ganhou o primeiro lugar em nenhum programa. Mesmo assim, vocês aplaudiram todas as vezes. Eu nunca vou esquecer isso.",
    "Quando vocês tiverem um dia ruim, lembrem que sete pessoas também torcem por vocês. Obrigada por virem.",
  ],
  road: (f) => [
    `Oi, ${f.club ?? "pessoal"}. Aqui é a ${f.name}. ${HELLO["pt-BR"][f.trait]}`,
    `Eu cheguei à agência em ${f.came}${f.origin === "kr" ? ", com uma mochila e muito medo de não ser boa o bastante." : `. Vim ${FROM["pt-BR"][f.origin]} com uma mala e muito medo de não ser boa o bastante.`}`,
    BEFORE["pt-BR"][f.trait],
    f.street ? "Depois a gente foi cantar na rua, para quem estava só passando. Talvez alguém que parou para ouvir esteja aqui hoje." : "A gente ensaiou por meses para uma sala vazia. Eu tentava imaginar como seria uma sala cheia. É melhor do que eu imaginei.",
    ...(f.killing ? [f.killing.by ? `Hoje, quando a ${f.killing.by} canta “${f.killing.line}”, eu me lembro de tudo isso.` : `Hoje, quando eu canto “${f.killing.line}”, eu me lembro de tudo isso.`] : []),
    `${f.debut ? `Em ${f.debut}, a gente virou um grupo de verdade.` : "No dia do debut, a gente virou um grupo de verdade."} Obrigada por fazerem parte dessa história com a gente.`,
  ],
  next: (f) => [
    `Oi, ${f.club ?? "pessoal"}. Aqui é a ${f.name}. ${HELLO["pt-BR"][f.trait]}`,
    `${f.title ? `“${f.title}”` : "O nosso single"} foi a nossa primeira música com as sete, e não vai ser a última. A gente já fala de música nova até na hora do jantar.`,
    f.trophies ? "Quando a gente ganhou o primeiro lugar, achei que ia querer descansar. No dia seguinte, estavam as sete na sala de ensaio de novo." : "O primeiro lugar de um programa ainda não veio. Quando vier, quero agradecer a vocês no microfone. Até lá, a gente continua ensaiando.",
    DREAM["pt-BR"][f.trait],
    f.origin === "kr" ? "E um dia eu quero ver a minha família na primeira fila de um show só nosso, sentada do lado de vocês." : `A minha família ainda mora longe. Um dia eu quero levar o grupo para cantar ${IN_PT[f.origin]}, com ela na primeira fila.`,
    `Eu não sei tudo o que vem agora, mas sei com quem eu quero ir: com estas seis e com vocês. Até o próximo encontro${f.club ? `, ${f.club}` : ""}!`,
  ],
};
const IN_PT: Record<Origin, string> = { kr: "na Coreia", jp: "no Japão", th: "na Tailândia", br: "no Brasil", us: "nos Estados Unidos", cn: "na China", ph: "nas Filipinas", id: "na Indonésia", au: "na Austrália" };
const LETTER_EN: Record<Letter, (f: Facts) => string[]> = {
  thanks: (f) => [
    `Hi, ${f.club ?? "everyone"}. This is ${f.name}. ${HELLO.en[f.trait]}`,
    "You could have spent this Saturday anywhere, and you chose to spend it with us. Thank you for that.",
    f.street ? "When we sang on the street, I used to count how many people stopped to listen. Today I can't count you all." : "Before the debut, the only one watching us rehearse was the mirror. Today I look up and I see you.",
    f.title ? `When “${f.title}” came out${f.debut ? ` on ${f.debut}` : ""}, I was afraid nobody would listen. Then you learned the words, and I wasn't afraid anymore.` : "When our single came out, I was afraid nobody would listen. Then you learned the words, and I wasn't afraid anymore.",
    f.trophies > 1 ? "There are trophies of ours at the agency's reception. They have the group's name on them, but you're the ones who cheered until we got there." : f.trophies ? "There's a trophy of ours at the agency's reception. It has the group's name on it, but you're the ones who cheered until we got there." : "We haven't won first place on a show yet. You clapped for us every single time anyway. I'll never forget that.",
    "When you have a bad day, remember that seven people are cheering for you too. Thank you for coming.",
  ],
  road: (f) => [
    `Hi, ${f.club ?? "everyone"}. This is ${f.name}. ${HELLO.en[f.trait]}`,
    f.origin === "kr" ? `I came to the agency in ${f.came}, with a backpack and a big fear of not being good enough.` : `I came to the agency in ${f.came}. I arrived from ${FROM.en[f.origin]} with a suitcase and a big fear of not being good enough.`,
    BEFORE.en[f.trait],
    f.street ? "Then we went out to sing on the street, for people who were just passing by. Maybe someone who stopped to listen is here today." : "We rehearsed for months in an empty room. I used to imagine what a full one would be like. It's better than I imagined.",
    ...(f.killing ? [f.killing.by ? `Now, when ${f.killing.by} sings “${f.killing.line},” I remember all of that.` : `Now, when I sing “${f.killing.line},” I remember all of that.`] : []),
    `${f.debut ? `On ${f.debut}, we became a real group.` : "On the day of our debut, we became a real group."} Thank you for being part of this story with us.`,
  ],
  next: (f) => [
    `Hi, ${f.club ?? "everyone"}. This is ${f.name}. ${HELLO.en[f.trait]}`,
    `${f.title ? `“${f.title}”` : "Our single"} was our first song with all seven of us, and it won't be the last. We talk about new songs even at dinner.`,
    f.trophies ? "When we won first place, I thought I'd want to rest. The next day, all seven of us were back in the practice room." : "First place on a show hasn't come yet. When it does, I want to thank you on the microphone. Until then, we'll keep rehearsing.",
    DREAM.en[f.trait],
    f.origin === "kr" ? "And one day I want to see my family in the front row of a concert of our own, sitting next to you." : `My family still lives far away. One day I want to take the group to sing in ${FROM.en[f.origin]}, with them in the front row.`,
    `I don't know everything that comes next, but I know who I want to go with: these six, and you. See you at the next meeting${f.club ? `, ${f.club}` : ""}!`,
  ],
};
/** The letter, one short paragraph at a time (five or six), written by plan.writer, with facts of this save. */
export function letterText(locale: Locale, game: GameState): string[] {
  const facts = factsOf(locale, game), kind = meetingOf(game)?.plan.letter ?? "thanks";
  return facts ? (locale === "pt-BR" ? LETTER_PT : LETTER_EN)[kind](facts) : [];
}
