import { HABITS, SCALES } from "./questions.ts";

/**
 * "Which member are you?": half the questions place the visitor on the four scales of the MBTI, the other half
 * are habits the members talked about themselves. Every game draws its questions from questions.ts.
 */
export const MEMBERS = ["ruka", "pharita", "asa", "ahyeon", "rami", "rora", "chiquita"] as const;
export type MemberSlug = (typeof MEMBERS)[number];
type Text = { pt: string; en: string };

/** Letters of the four scales. An answer to the left goes to the first letter. */
const LETTERS = ["EI", "SN", "TF", "JP"] as const;

export type ScaleQuestion = { kind: "scale"; axis: 0 | 1 | 2 | 3; ask: Text; left: Text; right: Text };
export type HabitQuestion = { kind: "habit"; ask: Text; options: { member: MemberSlug; text: Text }[] };
export type Question = ScaleQuestion | HabitQuestion;

/** An answer: the member of the habit, or the side of the scale (-1 is left and 1 is right). */
export type Answer = MemberSlug | -1 | 1;

/** What each member said her MBTI is. RUKA gave two results. They change with time: see docs/which-member.md. */
export const MEMBER_MBTI: Record<MemberSlug, readonly string[]> = {
  ruka: ["ISTJ", "ISFP"], pharita: ["INFP"], asa: ["ISFJ"], ahyeon: ["ISTJ"], rami: ["INFJ"], rora: ["ENTP"], chiquita: ["ISTP"],
};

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

/** Two questions of each scale and seven habits. */
export const QUIZ_LENGTH = 15;
const HABITS_PER_GAME = 7, OPTIONS = 4;

function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const copy = [...list];
  for (let last = copy.length - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    [copy[last], copy[other]] = [copy[other], copy[last]];
  }
  return copy;
}

/** Four options for each of the seven habits, with every member in exactly four of them, or null when it does not fit. */
function dealHabits(habits: readonly HabitQuestion[], random: () => number): HabitQuestion[] | null {
  const missing = new Map(MEMBERS.map((member) => [member, OPTIONS]));
  const dealt: HabitQuestion[] = [];
  for (const [index, habit] of habits.entries()) {
    // Members with the fewest chances left go first.
    const spare = (member: MemberSlug) => habits.slice(index).filter((item) => item.options.some((option) => option.member === member)).length - missing.get(member)!;
    const options = shuffled(habit.options, random).filter((option) => missing.get(option.member)! > 0)
      .sort((a, b) => spare(a.member) - spare(b.member)).slice(0, OPTIONS);
    if (options.length < OPTIONS) return null;
    for (const { member } of options) missing.set(member, missing.get(member)! - 1);
    dealt.push({ ...habit, options: shuffled(options, random) });
  }
  return dealt;
}

/** The questions of a game. Every member has the same chance in it, and the questions of `previous` are left for last. */
export function drawQuestions(previous: readonly Question[] = [], random: () => number = Math.random): Question[] {
  const seen = new Set(previous.map((question) => question.ask.en));
  const freshFirst = <T extends Question>(list: readonly T[]) => {
    const mixed = shuffled(list, random);
    return [...mixed.filter((question) => !seen.has(question.ask.en)), ...mixed.filter((question) => seen.has(question.ask.en))];
  };
  let habits: HabitQuestion[] | null = null;
  // Some groups of seven cannot be dealt evenly: another one is drawn, from the whole list if the new ones do not fit.
  for (let attempt = 0; !habits; attempt += 1) habits = dealHabits((attempt < 60 ? freshFirst(HABITS) : shuffled(HABITS, random)).slice(0, HABITS_PER_GAME), random);
  const pairs = [0, 1, 2, 3].map((axis) => freshFirst(SCALES.filter((question) => question.axis === axis)).slice(0, 2));
  const scales = [...shuffled(pairs.map((pair) => pair[0]), random), ...shuffled(pairs.map((pair) => pair[1]), random)];
  return scales.flatMap((scale, index) => (habits[index] ? [habits[index], scale] : [scale]));
}

/** How much the habits count next to the four scales. */
const HABIT_WEIGHT = 1.15;

export function quizResult(answers: readonly Answer[], questions: readonly Question[]): QuizResult {
  const scales = [0, 0, 0, 0], full = [0, 0, 0, 0];
  const habits = new Map<MemberSlug, number>();
  questions.forEach((question, index) => {
    const answer = answers[index];
    if (question.kind === "scale") {
      // The two questions of a scale weigh 3 and 2, so they never cancel each other out.
      const weight = full[question.axis] ? 2 : 3;
      scales[question.axis] += Number(answer) * weight;
      full[question.axis] += weight;
    } else habits.set(answer as MemberSlug, (habits.get(answer as MemberSlug) ?? 0) + 1);
  });
  const order = MEMBERS.map((member) => {
    const places = LETTERS.map((_, axis) => place(member, axis));
    // Divided by the scales she has a side in, so someone with two results is neither easier nor harder to get.
    const scale = places.reduce((sum, side, axis) => sum + (side * scales[axis]) / full[axis], 0) / Math.sqrt(places.filter(Boolean).length);
    return { member, points: scale + HABIT_WEIGHT * ((habits.get(member) ?? 0) - 1) };
  }).sort((a, b) => b.points - a.points)
    .map(({ member, points }) => ({ member, match: Math.round(100 / (1 + Math.exp(-0.75 * points - 0.1))) }));
  return { order, type: LETTERS.map((letters, axis) => letters[scales[axis] < 0 ? 0 : 1]).join("") };
}
