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
export const HINT_IDS = ["building", "mentor", "jobsRank", "auditionsTab", "goalsTab", "money", "tired", "speedKeys", "evaluation", "loanSoon", "nationalOpen",
  // P2, routine and building.
  "planner", "group", "harmony", "works", "staff", "cafe",
  // P3, the phone and what is inside it.
  "phone", "album", "daily",
  // P4, the road to the debut.
  "road", "film", "studio", "fandom", "groupName", "evalStage", "news", "diary", "scene", "finalSetup", "finalLineup", "debut",
  // Fase 2, package 3.
  "debutNight", "fans",
  // Fase 2, package 4.
  "promo", "show", "signing",
  // Fase 2, package 5.
  "meetingPlan", "meeting",
  // P6.
  "guide"] as const;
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
    // P2: each one reads well both over the agency and inside its own window.
    planner: "Monte a semana uma vez e ela se repete sozinha. O que você mudar à mão vale só naquele dia.",
    group: "Treino em grupo: duas ou mais na mesma sala. Cada uma aprende um pouco menos, mas a harmonia sobe.",
    harmony: "Harmonia é o quanto elas funcionam juntas. Sobe com treino em grupo e conta nas avaliações e no Palco.",
    works: "Uma obra por vez, e o valor sai do caixa na hora. Antes, separe o dinheiro das contas do dia 1º.",
    staff: "Cada pessoa da equipe cuida de uma área e recebe todo mês. Quem fica com a gente sobe de nível.",
    cafe: "Já dá para reformar o refeitório! O café anima todas, todo dia, e junta o grupo uma vez por semana.",
    // P3: the same two uses.
    phone: "Seu celular! As meninas escrevem quando algo acontece. Só dá para responder a última mensagem de cada conversa.",
    album: "O que marca a agência vira foto aqui. Os quadros vazios dão uma dica do que ainda vem.",
    daily: "Um quebra-cabeça por dia, igual para todo mundo. É só diversão: não muda nada na agência.",
    road: "Este é o caminho até o debut: o público, os vídeos, a música e os nomes. Um passo de cada vez.",
    film: "Escolha uma ideia. Na filmagem, aperte quando o rosto dela estiver no ponto. São três tomadas, sem pressa.",
    studio: "Ouça as três bases e fique com a que fizer o seu pé bater. Depois, diga quem canta o quê.",
    news: "A TV do escritório guarda as notícias do BABYMONSTER, cada uma no seu dia. Assistir com elas anima a casa.",
    debut: "Esta parede guarda tudo o que o grupo leva para o debut. Comece pelo conceito: dá para mudar de ideia.",
    diary: "Escrevo aqui tudo o que a gente vive, com as suas escolhas. Pode reler. Mudar, não pode.",
    scene: "Quando a história chama, o tempo para. Toda escolha dá uma coisa e tira outra: está escrito no botão.",
    finalSetup: "É hoje. Escolha o que cada uma mostra sozinha: vá no ponto forte. Depois, a música de vocês, no palco.",
    finalLineup: "Sete lugares, sete posições. A banca sugere, você decide, e o encaixe vira nota. Contrariar pode.",
    fandom: "Olhe pela janela: essa gente volta todo dia. Já merece um nome e uma cor.",
    groupName: "Diga o nome em voz alta antes de escolher. Ele vai na capa, e dá para mudar até o lançamento.",
    debutNight: "É hoje! À meia-noite você lança o single. Depois, as sete fazem o primeiro palco. O tempo fica parado.",
    fans: "Os fãs escrevem aqui sobre o que você fez. Toque em uma integrante para ver quantos têm ela como favorita.",
    promo: "Começou a promoção! Em cada dia, o grupo vai ao programa, ensaia ou descansa. Eu já deixei uma sugestão.",
    show: "Veja quem canta hoje e quantos pontos fazer. Depois do palco vem a pose final. O tempo fica parado.",
    meetingPlan: "Monte o encontro com o fã-clube: o lugar, uma música, uma brincadeira e uma carta. Depois é só reservar.",
    meeting: "O encontro tem três partes: a música, a brincadeira e a carta. Dá para jogar ou deixar no automático.",
    signing: "Cinco fãs vão passar pela mesa. Leia o pedido e escolha a resposta que combina com o jeito de cada uma.",
    guide: "Anotei num guia tudo o que existe na agência. Ele fica no botão ao lado do meu conselho, em cima dos painéis.",
    evalStage: "Três delas podem cantar para a banca antes das notas. É opcional, e eu fico na primeira fila.",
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
    planner: "Set the week once and it repeats by itself. Anything you change by hand counts for that day only.",
    group: "Group practice: two or more in one room. Each one learns a little less, but harmony goes up.",
    harmony: "Harmony is how well they work together. Group practice raises it, and it counts in evaluations and on the Stage.",
    works: "One renovation at a time, and the money goes out right away. First, set aside the bills of the 1st.",
    staff: "Each person on the team looks after one area and gets paid every month. Whoever stays with us levels up.",
    cafe: "We can renovate the cafeteria now! The café cheers everyone up daily and gathers the group once a week.",
    // P3: the same two uses.
    phone: "Your phone! The girls text when something happens. You can only answer the last message in each chat.",
    album: "The big moments turn into photos here. The empty frames hint at what's still to come.",
    daily: "One puzzle a day, the same for everyone. It's just for fun: it changes nothing at the agency.",
    road: "This is the road to the debut: the crowd, the videos, the song and the names. One step at a time.",
    film: "Pick an idea. While filming, press when her face is just right. You get three takes, so no rush.",
    studio: "Listen to the three demos and keep the one that gets your foot tapping. Then decide who sings what.",
    news: "The office TV keeps the BABYMONSTER news, each on its own day. Watching with the girls lifts the mood.",
    debut: "This wall holds everything the group takes to its debut. Start with the concept: you can change your mind.",
    diary: "I write down everything we live through, with your choices. You can reread it. You can't rewrite it.",
    scene: "When the story calls, time stops. Every choice gives something and takes something: it's on the button.",
    finalSetup: "It's today. Choose what each one shows on her own: go with her strong point. Then your song, on stage.",
    finalLineup: "Seven spots, seven positions. The panel suggests, you decide, and the fit gets a grade. You may disagree.",
    fandom: "Look out the window: those people come back every day. They've earned a name and a color.",
    groupName: "Say the name out loud before you pick it. It goes on the cover, and you can change it until the release.",
    debutNight: "It's today! At midnight you release the single. Then the seven do their first stage. Time stays paused.",
    fans: "Fans write here about what you did. Tap a member to see how many have her as their favorite.",
    promo: "The promotion begins! Each day the group goes to the show, rehearses or rests. I left you a suggestion.",
    show: "See who else sings today and how many points you need. After the stage comes the final pose. Time is paused.",
    meetingPlan: "Put the fan club meeting together: the hall, one song, one game and one letter. Then book it.",
    meeting: "The meeting has three parts: the song, the game and the letter. You can play them or leave them on automatic.",
    signing: "Five fans will come to the table. Read each request and pick the answer that suits her personality.",
    guide: "I wrote a guide to everything in the agency. It's the button next to my advice, above the panels.",
    evalStage: "Three of them can sing for the judges before the scores. It's optional, and I'll be in the front row.",
  },
};

export const getTutorialCopy = (locale: Locale): TutorialCopy => (locale === "pt-BR" ? pt : en);
