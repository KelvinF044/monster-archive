import type { Locale } from "@/lib/i18n/config";

import type { EvalType } from "./phase1";
import type { Line } from "./story";
import { getFxCopy } from "./fx-copy.ts";

/** Extra judge comments (Story team, fx-copy.ts) appended to each band. */
const ptFx = getFxCopy("pt-BR");
const enFx = getFxCopy("en");

/**
 * Fase 1 texts (PT/EN). `intro` is only for saves stopped at the step "phase1-intro", from before package P5:
 * the year now opens with the scene newYear (content/phase1-scenes.ts). The opening news reports what YG really did on 1 Jan 2023 at midnight KST:
 * a trailer that revealed the name BABYMONSTER and seven members, with YG planning to introduce the
 * members in sequence (sources: soompi.com/article/1561056wpp, starnewskorea.com/stview.php?no=2023010108011575038,
 * kpop.fandom.com/wiki/BABYMONSTER). Everything else is fictional.
 */

type Band = "high" | "mid" | "low";
export const bandOf = (score: number): Band => (score >= 54 ? "high" : score >= 42 ? "mid" : "low");

const pt = {
  intro: (agency: string): Line[] => [
    { speaker: "narrator", text: "Seul, 1º de janeiro de 2023. Meia-noite e cinco.", bg: "agency" },
    { speaker: "news", text: "A YG Entertainment lança o trailer do seu novo girl group: o nome é BABYMONSTER. As integrantes serão apresentadas aos poucos, nas próximas semanas.", bg: "phone" },
    { speaker: "mentor", text: "Viu isso? Sete meninas, anos de treino, e agora o mundo inteiro vai acompanhar cada passo delas.", bg: "office" },
    { speaker: "mentor", text: "A corrida começou. Em um ano, quero as nossas sete num palco também.", bg: "office" },
    { speaker: "mentor", text: `A partir de hoje a ${agency} funciona como empresa de verdade. Todo último dia do mês, avaliação mensal.`, bg: "office" },
    { speaker: "mentor", text: "Cada trainee se apresenta para a banca: eu e os professores. Nota, ranking e conversa franca.", bg: "office" },
    { speaker: "mentor", text: "Ah, e junte dinheiro para a audição Nacional. Precisamos de sete para estrear.", bg: "office" },
  ],
  doneTitle: "Fase 0 concluída",
  doneText: "Começa a Fase 1: Pré-Debut (jan a nov de 2023). Uma avaliação por mês, a primeira música e a corrida até as nossas sete.",
  start: "Começar a Fase 1",
  months: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  setupTitle: (month: string) => `Avaliação mensal · ${month}`,
  setupHint: "Escolha o que cada trainee apresenta. A nota usa os 2 atributos da apresentação, mais energia e humor de hoje.",
  types: { vocal: "Vocal", dance: "Dança", rap: "Rap", free: "Livre" } as Record<EvalType, string>,
  typeHint: { vocal: "Vocal + Carisma", dance: "Dança + Visual", rap: "Rap + Variedades", free: "Todos os atributos" } as Record<EvalType, string>,
  expected: "Previsão",
  begin: "Começar a avaliação",
  resultTitle: (month: string) => `Resultado · ${month}`,
  place: (n: number) => `${n}º`,
  newEntry: "novata",
  groupAverage: "Média do grupo",
  prize: (fame: number, fans: number) => (fame ? `+${fame} de fama · +${fans} fãs` : "Sem prêmio este mês. A Han Seol quer conversar sobre a rotina."),
  pressure: "Pressão: se o humor cair abaixo de 40, o treino rende menos por 1 semana",
  drive: "Determinação: +30% no treino por 2 semanas",
  back: "Voltar para a agência",
  judgeTitle: "Banca",
  evalIn: (d: number) => (d === 0 ? "Avaliação mensal hoje!" : d === 1 ? "Avaliação mensal amanhã" : `Avaliação mensal em ${d} dias`),
  goalsTitle: "Objetivos da Fase 1",
  goals: {
    team: (n: number) => `Ter 7 trainees (${n}/7)`,
    evals: (n: number) => `Passar por 6 avaliações mensais (${n}/6)`,
    studio: "Reformar o Estúdio e lançar a música de pré-debut",
    videos: "Lançar os vídeos de apresentação das 7",
    final: "Passar na avaliação final com B ou mais e escolher as sete",
  },
  soon: "em breve",
  logEval: (grade: string, score: number) => `Avaliação mensal: média ${score} (${grade}).`,
  mentorEval: (d: number) => (d <= 3 ? `Faltam ${d} dias para a avaliação mensal. Cuide da energia e do humor delas.` : null),
  comments: {
    high: [
      "{n}, isso foi de outro nível. Hoje você mostrou por que está aqui.",
      "Se o debut fosse amanhã, {n} já estaria pronta para essa parte.",
      "Controle, presença e coragem. {n}, não perca isso.",
      ...ptFx.judgeExtra.high,
    ],
    mid: [
      "{n}, a base está lá. Falta transformar técnica em emoção.",
      "Bom, mas seguro demais. Quero ver você arriscar, {n}.",
      "Você está evoluindo, {n}. Mas ainda dá pra ver o esforço, e o público não pode ver.",
      ...ptFx.judgeExtra.mid,
    ],
    low: [
      "{n}, hoje não foi seu dia. Vamos rever a sua rotina juntos.",
      "Nervosa, apressada, sem fôlego no final. Dá pra melhorar muito, {n}.",
      "Eu sei que você consegue mais. Este mês, foco total no básico, {n}.",
      ...ptFx.judgeExtra.low,
    ],
  } as Record<Band, string[]>,
};

const en: typeof pt = {
  intro: (agency) => [
    { speaker: "narrator", text: "Seoul, January 1, 2023. Five past midnight.", bg: "agency" },
    { speaker: "news", text: "YG Entertainment releases the trailer for its new girl group: the name is BABYMONSTER. The members will be introduced in turn over the coming weeks.", bg: "phone" },
    { speaker: "mentor", text: "Did you see that? Seven girls, years of training, and now the whole world will follow every step they take.", bg: "office" },
    { speaker: "mentor", text: "The race is on. Within a year, I want our seven on a stage too.", bg: "office" },
    { speaker: "mentor", text: `From today, ${agency} runs like a real company. Every last day of the month: monthly evaluation.`, bg: "office" },
    { speaker: "mentor", text: "Each trainee performs for the panel: me and the teachers. A score, a ranking and an honest talk.", bg: "office" },
    { speaker: "mentor", text: "Oh, and save up for the National audition. We need seven to debut.", bg: "office" },
  ],
  doneTitle: "Phase 0 complete",
  doneText: "Phase 1 begins: Pre-Debut (Jan to Nov 2023). An evaluation every month, a first song and the race to our seven.",
  start: "Start Phase 1",
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  setupTitle: (month) => `Monthly evaluation · ${month}`,
  setupHint: "Choose what each trainee performs. The score uses the performance's 2 stats, plus today's energy and mood.",
  types: { vocal: "Vocal", dance: "Dance", rap: "Rap", free: "Free" },
  typeHint: { vocal: "Vocal + Charisma", dance: "Dance + Visual", rap: "Rap + Variety", free: "All stats" },
  expected: "Forecast",
  begin: "Start the evaluation",
  resultTitle: (month) => `Results · ${month}`,
  place: (n) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`),
  newEntry: "new",
  groupAverage: "Group average",
  prize: (fame, fans) => (fame ? `+${fame} fame · +${fans} fans` : "No prize this month. Han Seol wants to talk about the routine."),
  pressure: "Pressure: if her mood drops below 40, training is weaker for 1 week",
  drive: "Determination: +30% training for 2 weeks",
  back: "Back to the agency",
  judgeTitle: "Panel",
  evalIn: (d) => (d === 0 ? "Monthly evaluation today!" : d === 1 ? "Monthly evaluation tomorrow" : `Monthly evaluation in ${d} days`),
  goalsTitle: "Phase 1 goals",
  goals: {
    team: (n) => `Have 7 trainees (${n}/7)`,
    evals: (n) => `Go through 6 monthly evaluations (${n}/6)`,
    studio: "Renovate the Studio and release the pre-debut song",
    videos: "Release all 7 introduction videos",
    final: "Pass the final evaluation with a B or better and choose the seven",
  },
  soon: "coming soon",
  logEval: (grade, score) => `Monthly evaluation: average ${score} (${grade}).`,
  mentorEval: (d) => (d <= 3 ? `${d} days to the monthly evaluation. Look after their energy and mood.` : null),
  comments: {
    high: [
      "{n}, that was another level. Today you showed why you're here.",
      "If the debut were tomorrow, {n} would already be ready for this part.",
      "Control, presence and courage. {n}, don't lose that.",
      ...enFx.judgeExtra.high,
    ],
    mid: [
      "{n}, the basics are there. Now turn technique into emotion.",
      "Good, but too safe. I want to see you take risks, {n}.",
      "You're improving, {n}. But I can still see the effort, and the audience shouldn't.",
      ...enFx.judgeExtra.mid,
    ],
    low: [
      "{n}, today wasn't your day. Let's review your routine together.",
      "Nervous, rushed, out of breath at the end. Lots of room to grow, {n}.",
      "I know you can do more. This month, full focus on the basics, {n}.",
      ...enFx.judgeExtra.low,
    ],
  },
};

export type Phase1Copy = typeof pt;
export const getPhase1Copy = (locale: Locale): Phase1Copy => (locale === "pt-BR" ? pt : en);
export const COMMENT_VERSIONS = 7;
