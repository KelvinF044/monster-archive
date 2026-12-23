import type { Locale } from "@/lib/i18n/config";

import type { FinalGoal, Position } from "../final";

/**
 * Words of package P5 outside the dated scenes: the final evaluation, the lineup of seven, the end of the
 * Fase, the BABYMONSTER news and the diary. In PT nothing agrees with the player, who has no gender here.
 */
type P5Copy = {
  scene: { choose: string; next: string; skip: string; close: string; changed: string };
  goals: { title: string; ready: string; items: Record<FinalGoal, string>; night: (days: number) => string; passed: string };
  final: {
    title: string; hint: string; solo: string; song: string; songHint: string; go: string;
    resultTitle: string; line: string; soloAverage: string; songScore: string; average: string; passed: string; failed: string; toLineup: string; toMentor: string;
    /** What the panel says about a solo; {n} is the trainee. Same number of versions in each. */
    comments: Record<"high" | "mid" | "low", string[]>;
  };
  positions: Record<Position, { name: string; what: string }>;
  lineup: {
    title: string; hint: string; reserve: string; suggest: string; clear: string; empty: string; panel: string; fit: string; confirm: string; sure: string; missing: (n: number) => string;
    /** Han Seol about a set of positions, from the closest to the panel's idea to the most daring. */
    mentor: Record<"same" | "close" | "bold", string>;
  };
  done: { title: string; text: string; debut: (date: string) => string; keep: string; keepHint: string; newGame: string; share: string; next: string; numbers: { days: string; evals: string; fans: string; hype: string; harmony: string } };
  news: { title: string; fresh: string; empty: string; source: string; watch: string; real: string };
  diary: { title: string; empty: string; chose: string; ahead: string; again: string };
};

const pt: P5Copy = {
  scene: { choose: "O que você faz?", next: "Continuar", skip: "Pular a cena", close: "Fechar", changed: "O que mudou" },
  goals: {
    title: "Avaliação final", ready: "Tudo pronto para a avaliação final",
    items: { team: "7 trainees na agência", evals: "6 avaliações mensais", videos: "7 vídeos de apresentação no ar", song: "Música de pré-debut lançada" },
    night: (d) => (d === 0 ? "A avaliação final é hoje!" : d === 1 ? "A avaliação final é amanhã" : `Avaliação final em ${d} dias`),
    passed: "As sete estão escolhidas",
  },
  final: {
    title: "Avaliação final", hint: "Primeiro, cada uma sozinha diante da banca. Depois, o grupo canta a música de vocês. A média precisa ser B ou mais.",
    solo: "Sozinha", song: "A música do grupo", songHint: "Vale 30% da média final. O treino pesa mais que o reflexo.", go: "Abrir as cortinas",
    resultTitle: "A banca decidiu", line: "Linha do debut: B", soloAverage: "Média das sete melhores", songScore: "A música", average: "Média final",
    passed: "Aprovadas", failed: "Ainda não", toLineup: "Escolher as sete", toMentor: "Falar com a Han Seol",
    comments: {
      high: ["{n}, eu parei de anotar no primeiro refrão.", "Isso já é palco, {n}. A cadeira de trainee ficou pequena.", "Eu treinei você. Hoje eu só assisti, {n}."],
      mid: ["{n}, firme do começo ao fim. O brilho está a um passo.", "Dá pra ver o caminho inteiro que você andou, {n}.", "Bom, {n}. Agora faça igual com vinte mil pessoas olhando."],
      low: ["{n}, o nervosismo cantou mais alto hoje. Você é maior que isso.", "Faltou ar, não faltou coragem, {n}.", "{n}, eu sei o que você faz na sala. Traga aquilo pra cá."],
    },
  },
  positions: {
    leader: { name: "Líder", what: "Segura o grupo quando a luz apaga. Carisma e jeito com gente." },
    vocal: { name: "Vocal principal", what: "A nota que todo mundo espera. Vocal." },
    dance: { name: "Dançarina principal", what: "Puxa a coreografia. Dança." },
    rap: { name: "Rapper principal", what: "O verso que muda a música. Rap." },
    visual: { name: "Visual", what: "O rosto do cartaz. Visual." },
    center: { name: "Center", what: "Onde o olhar para. Carisma e visual." },
    maknae: { name: "Maknae", what: "A mais nova das sete." },
  },
  lineup: {
    title: "As nossas sete", hint: "Sete lugares, uma posição para cada. Toque numa trainee e depois na posição.",
    reserve: "Reservas", suggest: "Usar a sugestão da banca", clear: "Começar de novo", empty: "Vaga aberta", panel: "Sugestão da banca", fit: "Encaixe do grupo",
    confirm: "Confirmar a escalação", sure: "Depois de confirmar, as sete não mudam mais.", missing: (n) => (n === 1 ? "Falta 1 posição" : `Faltam ${n} posições`),
    mentor: { same: "Igualzinho ao meu caderno. Ou você leu, ou a gente pensa parecido.", close: "Eu faria uma troca ou outra. Mas gostei do seu jeito de olhar.", bold: "Ousado. A banca vai discutir isso até o café acabar. Eu quero ver no palco." },
  },
  done: {
    title: "Fase 1 concluída", text: "De três garotas numa sala emprestada a sete nomes num cartaz.", debut: (date) => `Debut em ${date}`,
    keep: "Continuar na agência", keepHint: "O tempo segue: treine, grave, cuide delas. A Audição Global está aberta.", newGame: "Começar outra agência", share: "Baixar o cartaz", next: "A Fase 2 (Debut) ainda está sendo feita.",
    numbers: { days: "Dias de agência", evals: "Avaliações", fans: "Fãs", hype: "Expectativa", harmony: "Harmonia" },
  },
  news: { title: "Notícias do BABYMONSTER", fresh: "Notícia nova", empty: "A TV está ligada. Quando sair alguma coisa, aparece aqui.", source: "Fonte", watch: "Assistir com elas", real: "Notícia real, com a data de verdade. As reações são do jogo." },
  diary: { title: "Diário da agência", empty: "A primeira página está em branco.", chose: "Você escolheu", ahead: "Ainda não aconteceu", again: "Ler de novo" },
};

const en: P5Copy = {
  scene: { choose: "What do you do?", next: "Continue", skip: "Skip the scene", close: "Close", changed: "What changed" },
  goals: {
    title: "Final evaluation", ready: "All set for the final evaluation",
    items: { team: "7 trainees in the agency", evals: "6 monthly evaluations", videos: "7 introduction videos online", song: "Pre-debut song released" },
    night: (d) => (d === 0 ? "The final evaluation is today!" : d === 1 ? "The final evaluation is tomorrow" : `Final evaluation in ${d} days`),
    passed: "The seven are chosen",
  },
  final: {
    title: "Final evaluation", hint: "First, each one alone in front of the panel. Then the group sings your song. The average has to be B or better.",
    solo: "Solo", song: "The group's song", songHint: "Worth 30% of the final average. Training weighs more than reflexes.", go: "Open the curtains",
    resultTitle: "The panel has decided", line: "Debut line: B", soloAverage: "Average of the top seven", songScore: "The song", average: "Final average",
    passed: "They passed", failed: "Not yet", toLineup: "Choose the seven", toMentor: "Talk to Han Seol",
    comments: {
      high: ["{n}, I stopped taking notes at the first chorus.", "That's a stage already, {n}. The trainee chair got too small.", "I trained you. Today I just watched, {n}."],
      mid: ["{n}, steady from start to finish. The spark is one step away.", "I can see the whole road you walked, {n}.", "Good, {n}. Now do the same with twenty thousand people looking."],
      low: ["{n}, your nerves sang louder today. You're bigger than that.", "You ran out of air, not out of courage, {n}.", "{n}, I know what you do in the practice room. Bring that here."],
    },
  },
  positions: {
    leader: { name: "Leader", what: "Holds the group together when the lights go out. Charisma and people skills." },
    vocal: { name: "Main vocal", what: "The note everybody waits for. Vocal." },
    dance: { name: "Main dancer", what: "Drives the choreography. Dance." },
    rap: { name: "Main rapper", what: "The verse that flips the song. Rap." },
    visual: { name: "Visual", what: "The face on the poster. Visual." },
    center: { name: "Center", what: "Where every eye lands. Charisma and visual." },
    maknae: { name: "Maknae", what: "The youngest of the seven." },
  },
  lineup: {
    title: "Our seven", hint: "Seven spots, one position each. Tap a trainee, then a position.",
    reserve: "Reserves", suggest: "Use the panel's idea", clear: "Start over", empty: "Open spot", panel: "Panel's idea", fit: "Group fit",
    confirm: "Confirm the lineup", sure: "Once confirmed, the seven don't change.", missing: (n) => (n === 1 ? "1 position left" : `${n} positions left`),
    mentor: { same: "Exactly what's in my notebook. Either you read it, or we think alike.", close: "I'd swap one or two. But I like the way you look at them.", bold: "Bold. The panel will argue about this until the coffee runs out. I want to see it on stage." },
  },
  done: {
    title: "Phase 1 complete", text: "From three girls in a borrowed room to seven names on a poster.", debut: (date) => `Debut on ${date}`,
    keep: "Back to the agency", keepHint: "Time goes on: train, record, look after them. Global auditions are open.", newGame: "Start another agency", share: "Download the poster", next: "Phase 2 (Debut) is still being made.",
    numbers: { days: "Days of agency", evals: "Evaluations", fans: "Fans", hype: "Hype", harmony: "Harmony" },
  },
  news: { title: "BABYMONSTER news", fresh: "Breaking news", empty: "The TV is on. When something comes out, it shows up here.", source: "Source", watch: "Watch with them", real: "Real news, on its real date. The reactions are part of the game." },
  diary: { title: "Agency diary", empty: "The first page is blank.", chose: "You chose", ahead: "Hasn't happened yet", again: "Read again" },
};

export const getP5Copy = (locale: Locale): P5Copy => (locale === "pt-BR" ? pt : en);
/** Versions of what the panel says in the final evaluation. */
export const FINAL_COMMENTS = 3;
