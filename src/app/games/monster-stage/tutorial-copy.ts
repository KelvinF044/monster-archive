import type { Locale } from "@/lib/i18n/config";

import { getR4Copy } from "./r4-copy.ts";

/**
 * Tutorial texts (Etapa R2, decision 5a): the 7 guided steps and the one-time hints that appear
 * the first time the player meets each thing. Texts by the story team (docs/monster-stage/
 * enredo-etapa-r.md, section 5), copied as written. Always PT and EN together.
 *
 * The four older hints (event, proposal, tip, audition) still live in copy.ts (tut.help).
 */

export const TUT_STEP_IDS = ["welcome", "resources", "pick", "activities", "staff", "jobs", "speed"] as const;
export type TutStepId = (typeof TUT_STEP_IDS)[number];

/** One-time hints, saved in GameState.helpSeen so they never repeat. */
export const HINT_IDS = ["building", "mentor", "jobsRank", "auditionsTab", "goalsTab", "money", "tired", "speedKeys", "evaluation", "loanSoon", "nationalOpen"] as const;
export type HintId = (typeof HINT_IDS)[number];

type TutorialCopy = { steps: Record<TutStepId, string>; hints: Record<HintId, string> };

const pt: TutorialCopy = {
  steps: {
    welcome: "Este é o nosso escritório! Vou te mostrar o básico em um minuto. O tempo fica parado.",
    resources: "Aqui ficam dinheiro (₩), fama (★) e fãs (♥). Todo dia 1º saem aluguel, salários e ajuda de custo.",
    pick: "Estas são as nossas trainees. Clique numa delas para abrir a ficha.",
    activities: "Escolha o que ela faz a cada dia: descansar (💤) ou treinar. Treino gasta energia, descanso recupera.",
    staff: "Sem professor, o treino rende pouco. Contrate um de vocal, dança ou rap.",
    jobs: "Trabalhos pagam as contas até o debut. Clique numa proposta para escolher quem vai.",
    speed: "Pronto! Aperte ▶ para o tempo andar. Eu aviso na barra de baixo quando algo precisar de você.",
  },
  hints: {
    building: "Cada trainee aparece na sala do que está fazendo. Clique nela para abrir a ficha.",
    mentor: "Esta barra sou eu. Quando algo precisar de você, eu aviso aqui.",
    jobsRank: "Propostas vão de D a SS. Quanto maior, mais paga e mais exige. S e SS são urgentes e somem rápido.",
    auditionsTab: "Abra uma audição quando tiver dinheiro. Cada uma traz 5 candidatas. A meta é ter 7 para o debut.",
    goalsTab: "Aqui ficam os objetivos e a história. Cumprir objetivos libera novas cenas.",
    money: "O caixa está baixo. Trabalhos e aulas abertas ajudam, e o banco empresta na aba Agência.",
    tired: "Energia zerada: ela vai descansar sozinha. Cansada ou triste, ela rende menos.",
    speedKeys: "Atalhos: espaço pausa, 1, 2 e 3 mudam a velocidade. O 🔔 liga ou desliga os avisos.",
    evaluation: "Escolha o que cada uma apresenta. A nota usa 2 atributos, mais energia e humor de hoje.",
    loanSoon: "Daqui a 30 dias o banco começa a cobrar o empréstimo, todo dia 1º. Veja a parcela na aba Agência.",
    // R4: shown once when national auditions open after the YG news (text in r4-copy.ts).
    nationalOpen: getR4Copy("pt-BR").nationalUnlockedMentor,
  },
};

const en: TutorialCopy = {
  steps: {
    welcome: "This is our office! I'll show you the basics in a minute. Time stays paused.",
    resources: "Here are money (₩), fame (★) and fans (♥). Rent, salaries and allowances go out on the 1st.",
    pick: "These are our trainees. Click one to open her card.",
    activities: "Choose what she does each day: rest (💤) or train. Training costs energy, rest restores it.",
    staff: "Without a teacher, training is slow. Hire a vocal, dance or rap teacher.",
    jobs: "Jobs pay the bills until debut. Click an offer to pick who goes.",
    speed: "Ready! Press ▶ to start time. I'll tell you in the bar below when something needs you.",
  },
  hints: {
    building: "Each trainee shows up in the room of what she's doing. Click her to open her card.",
    mentor: "This bar is me. When something needs you, I'll tell you here.",
    jobsRank: "Offers go from D to SS. Higher pays more and asks more. S and SS are urgent and go fast.",
    auditionsTab: "Hold an audition when you have money. Each brings 5 candidates. The goal is 7 for the debut.",
    goalsTab: "Here are your goals and the story. Completing goals unlocks new scenes.",
    money: "Cash is low. Jobs and open classes help, and the bank lends in the Agency tab.",
    tired: "Out of energy: she'll rest on her own. Tired or sad, she improves less.",
    speedKeys: "Shortcuts: space pauses, 1, 2 and 3 change speed. The 🔔 turns popups on or off.",
    evaluation: "Choose what each one performs. The score uses 2 stats, plus today's energy and mood.",
    loanSoon: "In 30 days the bank starts collecting the loan, on every 1st. See the installment in the Agency tab.",
    nationalOpen: getR4Copy("en").nationalUnlockedMentor,
  },
};

export const getTutorialCopy = (locale: Locale): TutorialCopy => (locale === "pt-BR" ? pt : en);
