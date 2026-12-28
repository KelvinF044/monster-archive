/**
 * "Which member are you?": half the questions place the visitor on the four scales of the MBTI, the other half
 * are habits the members talked about themselves. Sources of every habit: docs/which-member.md.
 */
export const MEMBERS = ["ruka", "pharita", "asa", "ahyeon", "rami", "rora", "chiquita"] as const;
export type MemberSlug = (typeof MEMBERS)[number];
type Text = { pt: string; en: string };

/** Letters of the four scales. An answer to the left goes to the first letter. */
const LETTERS = ["EI", "SN", "TF", "JP"] as const;

export type ScaleQuestion = {
  kind: "scale"; axis: 0 | 1 | 2 | 3;
  /** The two questions of a scale weigh 3 and 2, so they never cancel each other out. */
  weight: 2 | 3;
  ask: Text; left: Text; right: Text;
};
export type HabitQuestion = { kind: "habit"; ask: Text; options: { member: MemberSlug; text: Text }[] };
export type Question = ScaleQuestion | HabitQuestion;

/** An answer: the member of the habit, or -2 and -1 (left, much or a little) and 1 and 2 (right). */
export type Answer = MemberSlug | -2 | -1 | 1 | 2;

/** What each member said her MBTI is. RUKA gave two results. They change with time: see docs/which-member.md. */
export const MEMBER_MBTI: Record<MemberSlug, readonly string[]> = {
  ruka: ["ISTJ", "ISFP"], pharita: ["INFP"], asa: ["ISFJ"], ahyeon: ["ISTJ"], rami: ["INFJ"], rora: ["ENTP"], chiquita: ["ISTP"],
};

/** Every member is in four of the seven habits, so all of them have the same chance there. */
export const QUESTIONS: readonly Question[] = [
  {
    kind: "habit", ask: { pt: "O dia foi péssimo. Como você melhora?", en: "It was an awful day. How do you feel better?" },
    options: [
      { member: "ahyeon", text: { pt: "Ouço música olhando para o teto", en: "I listen to music staring at the ceiling" } },
      { member: "ruka", text: { pt: "Danço até o estresse ir embora", en: "I dance until the stress is gone" } },
      { member: "pharita", text: { pt: "Escrevo no diário o que senti", en: "I write what I felt in my journal" } },
      { member: "rora", text: { pt: "Durmo. Amanhã já passou", en: "I sleep. It is over by tomorrow" } },
    ],
  },
  {
    kind: "scale", axis: 0, weight: 3, ask: { pt: "Depois de um dia cheio de gente, você…", en: "After a day full of people, you…" },
    left: { pt: "quer continuar com a turma", en: "want to stay with everyone" }, right: { pt: "precisa de um tempo só seu", en: "need some time alone" },
  },
  {
    kind: "habit", ask: { pt: "Na hora de arrumar a casa, você é quem…", en: "When it is time to tidy up, you are the one who…" },
    options: [
      { member: "chiquita", text: { pt: "torce para ninguém lembrar da sua louça", en: "hopes nobody remembers your dishes" } },
      { member: "asa", text: { pt: "lembra cada pessoa da sua tarefa", en: "reminds everyone of their chores" } },
      { member: "rora", text: { pt: "vai para o fogão e cuida da comida", en: "heads to the kitchen and takes care of the food" } },
      { member: "ruka", text: { pt: "filma a confusão dando risada", en: "films the mess while laughing" } },
    ],
  },
  {
    kind: "scale", axis: 1, weight: 3, ask: { pt: "Para aprender uma coreografia nova, você…", en: "To learn a new choreography, you…" },
    left: { pt: "repete passo por passo até sair igual", en: "repeat it step by step until it matches" }, right: { pt: "pega a ideia e completa do seu jeito", en: "get the idea and fill in the rest your way" },
  },
  {
    kind: "habit", ask: { pt: "Uma tarde inteira livre. O que você faz?", en: "A whole afternoon off. What do you do?" },
    options: [
      { member: "pharita", text: { pt: "Ando sem pressa por um lugar novo", en: "I take a slow walk somewhere new" } },
      { member: "rami", text: { pt: "Tento aprender algo que nunca fiz", en: "I try to learn something I have never done" } },
      { member: "chiquita", text: { pt: "Abro caixinhas surpresa para a coleção", en: "I open blind boxes for my collection" } },
      { member: "asa", text: { pt: "Escrevo letras ou crio uma música", en: "I write lyrics or make a song" } },
    ],
  },
  {
    kind: "scale", axis: 2, weight: 3, ask: { pt: "Uma pessoa amiga conta um problema. Primeiro você…", en: "A friend tells you about a problem. First you…" },
    left: { pt: "procura uma solução", en: "look for a solution" }, right: { pt: "acolhe o que ela sente", en: "care for how they feel" },
  },
  {
    kind: "habit", ask: { pt: "Primeiro dia em um lugar onde você não conhece ninguém:", en: "First day somewhere you know nobody:" },
    options: [
      { member: "asa", text: { pt: "faço muitas perguntas", en: "I ask a lot of questions" } },
      { member: "chiquita", text: { pt: "logo já falo com todo mundo", en: "I am soon talking to everyone" } },
      { member: "ahyeon", text: { pt: "observo e tento resolver por conta própria", en: "I watch and try to work things out by myself" } },
      { member: "rami", text: { pt: "solto uma piada para quebrar o gelo", en: "I tell a joke to break the ice" } },
    ],
  },
  {
    kind: "scale", axis: 3, weight: 3, ask: { pt: "Sua viagem ideal tem…", en: "Your ideal trip has…" },
    left: { pt: "roteiro pronto, com horários", en: "a plan ready, with times" }, right: { pt: "só a passagem, o resto se decide lá", en: "just the ticket, the rest is decided there" },
  },
  {
    kind: "habit", ask: { pt: "O que mais dizem sobre você?", en: "What do people say about you the most?" },
    options: [
      { member: "rora", text: { pt: "Que passo calma e explico bem", en: "That I am calm and explain things well" } },
      { member: "rami", text: { pt: "Que faço todo mundo rir", en: "That I make everyone laugh" } },
      { member: "ruka", text: { pt: "Que tenho carisma", en: "That I have charisma" } },
      { member: "pharita", text: { pt: "Que tenho elegância e estilo", en: "That I am elegant and have style" } },
    ],
  },
  {
    kind: "scale", axis: 0, weight: 2, ask: { pt: "Quando surge uma ideia, você…", en: "When you have an idea, you…" },
    left: { pt: "já conta para todo mundo", en: "tell everyone right away" }, right: { pt: "guarda até ter certeza", en: "keep it until you are sure" },
  },
  {
    kind: "habit", ask: { pt: "Faltam cinco minutos para subir no palco. Você…", en: "Five minutes before going on stage, you…" },
    options: [
      { member: "ruka", text: { pt: "passa a coreografia mais uma vez", en: "go through the choreography once more" } },
      { member: "ahyeon", text: { pt: "pensa: “vou me divertir, sem arrependimentos”", en: "think: “I will have fun, with no regrets”" } },
      { member: "rami", text: { pt: "já imagina o que vai improvisar", en: "are already imagining what to improvise" } },
      { member: "chiquita", text: { pt: "nem sente medo, só quer entrar logo", en: "feel no fear, you just want to get out there" } },
    ],
  },
  {
    kind: "scale", axis: 1, weight: 2, ask: { pt: "Uma conversa boa é sobre…", en: "A good conversation is about…" },
    left: { pt: "coisas que aconteceram de verdade", en: "things that really happened" }, right: { pt: "teorias e “e se…?”", en: "theories and “what if…?”" },
  },
  {
    kind: "habit", ask: { pt: "Noite de filme com a turma. Você…", en: "Movie night with everyone. You…" },
    options: [
      { member: "pharita", text: { pt: "sugere um anime", en: "suggest an anime" } },
      { member: "ahyeon", text: { pt: "aceita tudo, menos terror", en: "are fine with anything but horror" } },
      { member: "asa", text: { pt: "ri tão alto que ninguém ouve o filme", en: "laugh so loud nobody hears the movie" } },
      { member: "rora", text: { pt: "leva uma sobremesa de chocolate", en: "bring a chocolate dessert" } },
    ],
  },
  {
    kind: "scale", axis: 2, weight: 2, ask: { pt: "Em uma decisão difícil, pesa mais…", en: "In a hard decision, what counts more is…" },
    left: { pt: "o que faz mais sentido", en: "what makes the most sense" }, right: { pt: "como cada pessoa vai se sentir", en: "how each person will feel" },
  },
  {
    kind: "scale", axis: 3, weight: 2, ask: { pt: "Com um prazo pela frente, você…", en: "With a deadline ahead, you…" },
    left: { pt: "termina antes e fica em paz", en: "finish early and relax" }, right: { pt: "rende mais na última hora", en: "work best at the last minute" },
  },
];

/** Why the visitor is like her, told with things that are public about her. */
export const PORTRAITS: Record<MemberSlug, Text> = {
  ruka: {
    pt: "Você tem presença e recarrega as energias em movimento. RUKA dança todos os dias, solta o estresse assim e, para RORA, é quem tem todo o carisma do grupo.",
    en: "You have presence and recharge by moving. RUKA dances every day, lets go of stress that way and, for RORA, is the one with all the charisma in the group.",
  },
  pharita: {
    pt: "Você repara nos detalhes e gosta de um tempo para pensar. PHARITA escreve no diário no fim de cada dia, adora caminhar por lugares novos e, para RORA, é a elegante do grupo.",
    en: "You notice details and like some time to think. PHARITA writes in her journal at the end of each day, loves walking around new places and, for RORA, is the elegant one of the group.",
  },
  asa: {
    pt: "Sua curiosidade não descansa. ASA ficou conhecida no treinamento por fazer muitas perguntas, cria letras e músicas no tempo livre e lembra as outras das tarefas da casa.",
    en: "Your curiosity never rests. ASA was known in training for asking many questions, makes lyrics and music in her free time and reminds the others of their chores.",
  },
  ahyeon: {
    pt: "Você pensa bem e confia no que concluiu. AHYEON primeiro testa o que acha certo e, quando fica nervosa, pensa: “vamos nos divertir, sem arrependimentos”.",
    en: "You think things through and trust your conclusion. AHYEON first tries what she believes is right and, when she is nervous, thinks: “let's have fun with no regrets”.",
  },
  rami: {
    pt: "Você topa novidades e deixa tudo mais leve. RAMI gosta de aprender coisas novas, é querida pelo bom humor e, para ASA, é uma das melhores do grupo no improviso.",
    en: "You are up for new things and make everything lighter. RAMI likes learning new things, is loved for her humor and, for ASA, is one of the best in the group at freestyling.",
  },
  rora: {
    pt: "Você passa calma e sabe se explicar. RORA costuma ser a escolhida para falar nas entrevistas, resolve um dia ruim dormindo e diz ser a única do grupo com E no MBTI.",
    en: "You are calm and good at explaining. RORA is usually the one picked to speak in interviews, sleeps off a bad day and says she is the only one in the group with an E in her MBTI.",
  },
  chiquita: {
    pt: "Você chega sem medo e faz amizade rápido. CHIQUITA entrou no projeto do grupo com só três meses de treinamento, coleciona caixinhas surpresa e, para PHARITA, é fofa e muito extrovertida.",
    en: "You arrive without fear and make friends fast. CHIQUITA joined the group's project after only three months of training, collects blind boxes and, for PHARITA, is cute and very outgoing.",
  },
};

export type QuizResult = {
  /** All the members, from the closest to the most different, with a match from 0 to 100. */
  order: { member: MemberSlug; match: number }[];
  /** Four letters, like the MBTI. */
  type: string;
};

/** Where a member stands in a scale: -1 (first letter), 1 (second letter) or 0 when she gave both. */
const place = (member: MemberSlug, axis: number) => {
  const types = MEMBER_MBTI[member];
  return types.reduce((sum, type) => sum + (type[axis] === LETTERS[axis][0] ? -1 : 1), 0) / types.length;
};

/** How much the habits count next to the four scales. */
const HABITS = 1.15;

export function quizResult(answers: readonly Answer[], questions: readonly Question[] = QUESTIONS): QuizResult {
  const scales = [0, 0, 0, 0], full = [0, 0, 0, 0];
  const habits = new Map<MemberSlug, number>();
  questions.forEach((question, index) => {
    const answer = answers[index];
    if (question.kind === "scale") {
      scales[question.axis] += Number(answer) * question.weight;
      full[question.axis] += 2 * question.weight;
    } else habits.set(answer as MemberSlug, (habits.get(answer as MemberSlug) ?? 0) + 1);
  });
  const order = MEMBERS.map((member) => {
    const places = LETTERS.map((_, axis) => place(member, axis));
    // Divided by the scales she has a side in, so someone with two results is neither easier nor harder to get.
    const scale = places.reduce((sum, side, axis) => sum + (side * scales[axis]) / full[axis], 0) / Math.sqrt(places.filter(Boolean).length);
    return { member, points: scale + HABITS * ((habits.get(member) ?? 0) - 1) };
  }).sort((a, b) => b.points - a.points)
    .map(({ member, points }) => ({ member, match: Math.round(100 / (1 + Math.exp(-0.75 * points - 0.1))) }));
  return { order, type: LETTERS.map((letters, axis) => letters[scales[axis] < 0 ? 0 : 1]).join("") };
}
