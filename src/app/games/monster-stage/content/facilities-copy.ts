import type { Locale } from "@/lib/i18n/config";

import type { Attr, Trait } from "../engine";
import type { RoomId, StaffRole } from "./effects";
import type { SceneLine } from "./phase1-scenes";

/**
 * Texts of package P2 (routine and building): weekly planner, group training, harmony, renovations
 * and the four new staff roles.
 *
 * Costs, days, seats and salaries belong to the game code: here they are placeholders ({cost},
 * {days}, {seats}, {salary}), so balancing never needs a text change. The numbers written in the
 * text come from the agreement (docs/monster-stage/pacote-2.md): 50% (dorm), 10% and twice the
 * spots (practice rooms), 7 days without group practice, 90 days for a staff level.
 *
 * Other placeholders: {n} and {o} trainees, {room} a practice room name (copy.ts), {day} a weekday,
 * {name} a staff member. In PT the player has no gender and "você" is the manager.
 * The planner opens in Fase 0: nothing in `planner` or `group` may assume Fase 1 (the evaluation
 * warning only shows when there is one). An effect that comes in a later package says so ("later on").
 * Limits: buttons and names up to 24 characters, hints up to 110, lines up to 120.
 */

type Three<T> = [T, T, T];
type Five<T> = [T, T, T, T, T];

/** Seven days, Monday first. */
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export type PlannerBlock = "train" | "group" | "class" | "job" | "rest";
/** Ready-made weeks, so nobody has to fill 49 squares on a phone. */
export type PlannerPreset = "balanced" | "evaluation" | "light";

/** Harmony levels: the level is the last one whose `from` was reached. */
export const HARMONY_LEVELS = [
  { id: "strangers", from: 0 },
  { id: "warming", from: 20 },
  { id: "rhythm", from: 40 },
  { id: "team", from: 60 },
  { id: "oneVoice", from: 80 },
] as const;
export type HarmonyLevel = (typeof HARMONY_LEVELS)[number]["id"];

/** Pairs of traits that click or clash when they train together. Shown only after both traits are revealed. */
export const CHEMISTRY = {
  "cheerful-shy": { traits: ["cheerful", "shy"], kind: "click" },
  "hardworking-perfectionist": { traits: ["hardworking", "perfectionist"], kind: "click" },
  "sensitive-shy": { traits: ["sensitive", "shy"], kind: "click" },
  "natural-hardworking": { traits: ["natural", "hardworking"], kind: "click" },
  "cheerful-lazy": { traits: ["cheerful", "lazy"], kind: "click" },
  "competitive-competitive": { traits: ["competitive", "competitive"], kind: "clash" },
  "perfectionist-lazy": { traits: ["perfectionist", "lazy"], kind: "clash" },
  "perfectionist-natural": { traits: ["perfectionist", "natural"], kind: "clash" },
  "competitive-sensitive": { traits: ["competitive", "sensitive"], kind: "clash" },
} as const satisfies Record<string, { traits: [Trait, Trait]; kind: "click" | "clash" }>;
export type ChemistryId = keyof typeof CHEMISTRY;

/**
 * Two fictional candidates per role: one starting out, one experienced. Levels are a proposal.
 * `look` is a brief for the portrait and is never shown.
 */
export const STAFF_CANDIDATES = {
  "tak-eunbyul": { role: "choreographer", name: "Tak Eunbyul", level: "C", look: "Woman, late 20s, short curly hair, bright windbreaker, whistle around her neck, big laugh." },
  "kwak-junseong": { role: "choreographer", name: "Kwak Junseong", level: "A", look: "Man, 40s, gray at the temples, plain black tracksuit, arms crossed, one raised eyebrow." },
  "noh-haejin": { role: "producer", name: "Noh Haejin", level: "C", look: "Woman, 20s, round glasses, oversized sweater, holding a small recorder up to a teapot." },
  "gil-dongpil": { role: "producer", name: "Gil Dongpil", level: "A", look: "Man, 50s, soft beard, old headphones around his neck, cardigan full of cables." },
  "heo-miran": { role: "stylist", name: "Heo Miran", level: "C", look: "Woman, 30s, patchwork jacket, pins on the lapel, two full thrift-shop bags." },
  "ham-jiwook": { role: "stylist", name: "Ham Jiwook", level: "A", look: "Man, 30s, all in black, measuring tape as a necktie, holding color swatches." },
  "do-yeram": { role: "social", name: "Do Yeram", level: "C", look: "Woman, 20s, cat hair clip, phone in each hand, striped shirt." },
  "wi-danbi": { role: "social", name: "Wi Danbi", level: "A", look: "Woman, 30s, neat bob, blazer, tablet with a colored calendar, two watches." },
} as const satisfies Record<string, { role: StaffRole; name: string; level: "D" | "C" | "B" | "A" | "S" | "SS"; look: string }>;
export type StaffId = keyof typeof STAFF_CANDIDATES;

export type FacilitiesCopy = {
  planner: {
    title: string;
    hint: string;
    wholeGroup: string;
    onlyOne: string;
    days: Record<Weekday, string>;
    longDays: Record<Weekday, string>;
    blocks: Record<PlannerBlock, { name: string; hint: string }>;
    presetsTitle: string;
    presets: Record<PlannerPreset, { name: string; hint: string }>;
    copyTo: string;
    clear: string;
    save: string;
    saved: string;
    repeats: string;
    todayOnly: string;
    ownWeek: string;
    backToGroup: string;
    empty: string;
    warnings: { noRest: string; allRest: string; evaluation: string; noTeacher: string; roomFull: string };
    /** Han Seol, one each time the planner opens. */
    tips: Five<string>;
    /** A trainee reacts when her week changes. */
    reactions: Record<"heavy" | "balanced" | "light", Three<string>>;
  };
  group: {
    title: string;
    hint: string;
    pick: string;
    seats: string;
    full: string;
    /** The room is being renovated: people train there alone, not together. */
    inWorks: string;
    needTwo: string;
    start: string;
    gain: string;
    /** After a group session, by attribute. {n} and {o} were in the room. */
    lines: Record<Attr, Three<string>>;
  };
  harmony: {
    title: string;
    hint: string;
    levels: Record<HarmonyLevel, { name: string; line: string }>;
    levelUp: string;
    levelDown: string;
    bonus: string;
    upTitle: string;
    up: string[];
    downTitle: string;
    down: string[];
    chemistryTitle: string;
    chemistryHidden: string;
    clickBadge: string;
    clashBadge: string;
    chemistry: Record<ChemistryId, string>;
    /** Tiny scenes in the log or in the building when a pair clicks or clashes. */
    clicks: Five<SceneLine[]>;
    clashes: Five<SceneLine[]>;
  };
  renovations: {
    title: string;
    hint: string;
    cost: string;
    time: string;
    start: string;
    confirm: string;
    noMoney: string;
    oneAtATime: string;
    daysLeft: string;
    lastDay: string;
    done: string;
    visit: string;
    rooms: Record<RoomId, {
      name: string;
      before: string;
      effect: string;
      start: SceneLine[];
      progress: Three<string>;
      opening: SceneLine[];
    }>;
  };
  staff: {
    title: string;
    hint: string;
    empty: string;
    salary: string;
    level: string;
    hire: string;
    dismiss: string;
    dismissConfirm: string;
    replace: string;
    beginner: string;
    veteran: string;
    roles: Record<StaffRole, { area: string; effect: string; missing: string }>;
    people: Record<StaffId, {
      /** Job title that agrees with the person in Portuguese. */
      job: string;
      personality: string;
      hello: string;
      work: Three<string>;
      bye: string;
    }>;
  };
};

const pt: FacilitiesCopy = {
  planner: {
    title: "Agenda da semana",
    hint: "Monte uma vez. Ela se repete toda semana até você mudar.",
    wholeGroup: "Grupo todo",
    onlyOne: "Só {n}",
    days: { mon: "Seg", tue: "Ter", wed: "Qua", thu: "Qui", fri: "Sex", sat: "Sáb", sun: "Dom" },
    longDays: {
      mon: "segunda", tue: "terça", wed: "quarta", thu: "quinta", fri: "sexta", sat: "sábado", sun: "domingo",
    },
    blocks: {
      train: { name: "Treino", hint: "Um atributo, no ritmo dela." },
      group: { name: "Treino em grupo", hint: "Na mesma sala. Rende um pouco menos e sobe a harmonia." },
      class: { name: "Aula", hint: "Com professor da área. Rende mais e cansa um pouco mais." },
      job: { name: "Trabalho", hint: "A melhor proposta que ela aguenta. Sem proposta, ela descansa." },
      rest: { name: "Descanso", hint: "Dormir, comer, existir." },
    },
    presetsTitle: "Semanas prontas",
    presets: {
      balanced: { name: "Equilibrada", hint: "Três treinos, mais um em grupo, um trabalho e dois descansos." },
      evaluation: { name: "Semana puxada", hint: "Duas aulas, dois treinos e dois em grupo. Descanso, só no domingo." },
      light: { name: "Semana leve", hint: "Três descansos. Para quando está todo mundo no limite." },
    },
    copyTo: "Copiar para as outras",
    clear: "Limpar semana",
    save: "Salvar agenda",
    saved: "Salva na geladeira!",
    repeats: "Repete toda semana",
    todayOnly: "Só hoje: {n} saiu da agenda. Amanhã volta ao normal.",
    ownWeek: "{n} tem uma semana só dela.",
    backToGroup: "Voltar para a do grupo",
    empty: "Semana em branco. Sem agenda, cada uma segue no que já está fazendo.",
    warnings: {
      noRest: "Sete dias e nenhum descanso. A cama mandou lembranças.",
      allRest: "Só descanso? A sala de dança vai criar teia de aranha.",
      evaluation: "Avaliação {day}! Um descanso na véspera cai bem.",
      noTeacher: "Sem professor livre na {room} ({day}). A aula vira treino comum.",
      roomFull: "Falta lugar na {room} ({day}). Quem sobrar treina sozinha.",
    },
    tips: [
      "Uma semana boa cabe na geladeira. Se precisar de duas folhas, tem coisa demais.",
      "Descanso não é prêmio. É parte do treino.",
      "Ponha o mais difícil na terça. Na segunda, ninguém acordou ainda.",
      "Quer que elas cantem juntas? Comece fazendo elas suarem juntas.",
      "Trabalho paga a conta. Treino paga o futuro. Na semana, cabem os dois.",
    ],
    reactions: {
      heavy: [
        "Li a agenda duas vezes. Aí li de novo, sentada.",
        "Tá. Dá pra fazer. Só não me pergunta nada no sábado.",
        "Achei o descanso! Ah, não. Era uma mancha.",
      ],
      balanced: [
        "Gostei. Tem hora de suar e tem hora de comer.",
        "Copiei no meu caderno. Com adesivo.",
        "Essa semana parece possível. Que sensação estranha.",
      ],
      light: [
        "Tudo isso de descanso? Tá tudo bem com você?",
        "Vou dormir tanto que vou acordar no refrão.",
        "Prometo voltar com energia. E com pão da padaria.",
      ],
    },
  },
  group: {
    title: "Treino em grupo",
    hint: "Cada uma aprende um pouco menos, mas a harmonia sobe. Com agenda, vale só por hoje.",
    pick: "Quem vai?",
    seats: "{n} de {seats} lugares",
    full: "Sala cheia. Salas reformadas têm mais lugares.",
    inWorks: "Sala em obra. Até abrir, ali só dá para treinar sozinha.",
    needTwo: "Escolha pelo menos duas.",
    start: "Treinar juntas",
    gain: "Harmonia +{n}",
    lines: {
      vocal: [
        "{n} e {o} acertaram a harmonia no susto. As duas pararam pra comemorar e perderam a música.",
        "O aquecimento virou coral. O coral virou karaokê. Contou como treino.",
        "{o} segurou a nota até {n} entrar. {n} demorou de propósito.",
      ],
      dance: [
        "Na décima vez, todas viraram para o mesmo lado. O espelho agradeceu.",
        "{n} errou, {o} errou junto pra ela não ficar sozinha. Saiu um passo novo.",
        "Ensaiaram sem música, só no estalo dos dedos. {o} estalou no tempo errado com muita classe.",
      ],
      rap: [
        "{n} começou o verso, {o} terminou. Ninguém tinha combinado.",
        "Treinaram com a caneta na boca. Só se entendia o entusiasmo.",
        "{o} rimou “{n}” com quatro palavras. Uma delas existe.",
      ],
      visual: [
        "Meia hora de câmera imaginária. {n} já sabe o lado bom de todas.",
        "{o} ensinou a pose. {n} ensinou a segurar o riso na pose.",
        "Fizeram cem fotos de mentira. Na última, {o} piscou.",
      ],
      charisma: [
        "Cada uma entrou pela porta como se fosse um palco. A porta nunca se sentiu tão importante.",
        "{n} olhou firme por dez segundos. {o} riu no terceiro.",
        "Treinaram a entrada no palco. A plateia era a vassoura. Ela ficou de pé o tempo todo.",
      ],
      variety: [
        "Brincaram de entrevista. {o} fez uma pergunta tão boa que {n} pediu intervalo.",
        "Teste de reação: caiu uma garrafa. Todas gritaram no ritmo. Aprovadas.",
        "{n} fez uma imitação. {o} adivinhou antes de ela abrir a boca.",
      ],
    },
  },
  harmony: {
    title: "Harmonia do grupo",
    hint: "O quanto elas funcionam juntas. Vale pontos nas avaliações do mês e um bônus no Palco.",
    levels: {
      strangers: { name: "Cada uma no seu fone", line: "Boa gente, mesma sala, playlists diferentes." },
      warming: { name: "Quebrando o gelo", line: "Já sabem o nome, o signo e quem demora no banho." },
      rhythm: { name: "No mesmo ritmo", line: "Uma conta o tempo e as outras entram sem olhar." },
      team: { name: "Time de verdade", line: "Se uma erra, a do lado cobre. E depois zoa, com carinho." },
      oneVoice: { name: "Uma voz só", line: "Respiram juntas. Dá até um arrepio quando elas percebem." },
    },
    levelUp: "A harmonia subiu: {level}!",
    levelDown: "A harmonia caiu: {level}. Hora de juntar todo mundo.",
    bonus: "+{n} em cada avaliação",
    upTitle: "O que ajuda",
    up: ["Treino em grupo, quanto mais gente melhor", "Duplas que combinam na mesma sala", "Café aberto: um encontro por semana", "Momentos bons com o grupo todo"],
    downTitle: "O que atrapalha",
    down: ["7 dias sem treino em grupo", "Humor do grupo lá embaixo", "Duplas que se estranham (o treino junto rende menos)", "Alguém deixar a agência"],
    chemistryTitle: "Química",
    chemistryHidden: "Conviva mais alguns dias para descobrir.",
    clickBadge: "Combina",
    clashBadge: "Se estranha",
    chemistry: {
      "cheerful-shy": "Uma fala pelas duas. A outra agradece.",
      "hardworking-perfectionist": "“Só mais uma vez”, dizem as duas. Há uma hora.",
      "sensitive-shy": "Falam pouco e se entendem em tudo.",
      "natural-hardworking": "Uma mostra o jeito fácil. A outra, o jeito certo.",
      "cheerful-lazy": "Põe uma música e até quem estava deitada levanta.",
      "competitive-competitive": "Disputam quem chega primeiro. No bebedouro.",
      "perfectionist-lazy": "Uma quer repetir. A outra quer lanchar.",
      "perfectionist-natural": "“Como assim, acertou de primeira?”",
      "competitive-sensitive": "Uma comemora alto. A outra leva um susto.",
    },
    clicks: [
      [["narrator", "{n} e {o} criaram um aperto de mão com onze passos. Erram no sétimo toda vez."], ["t", "O erro já faz parte."]],
      [["o", "Guardei o último pão pra você."], ["narrator", "{n} corta o pão no meio. Assim nasce uma dupla."]],
      [["narrator", "{o} esqueceu a letra. {n} cantou baixinho, só pra ela ouvir."], ["o", "Eu te devo um verso."]],
      [["t", "A gente pensou a mesma coisa?"], ["o", "Pizza."], ["narrator", "Pensaram."]],
      [["narrator", "{n} e {o} chegaram com a mesma blusa. Nenhuma das duas vai trocar."], ["mentor", "Pronto. Temos um figurino."]],
    ],
    clashes: [
      [["t", "Eu estava nesse lugar."], ["o", "O chão é de todo mundo."], ["mentor", "Fita crepe. Cada uma marca o seu. Resolvido."]],
      [["narrator", "{n} quer a música mais alta. {o} quer mais baixa. O volume passa a tarde subindo e descendo."], ["mentor", "Metade do ensaio de cada uma. Quem começa é a moeda."]],
      [["o", "Você contou rápido demais."], ["t", "Você que dançou devagar."], ["narrator", "O metrônomo é chamado como testemunha. As duas estavam erradas."]],
      [["narrator", "{n} e {o} estão se falando só por bilhete. O último diz: “passa a água, por favor”."], ["mentor", "Com “por favor”? Isso aí já é meio caminho."]],
      [["t", "Desculpa. Eu falei no susto."], ["o", "E eu entendi no susto."], ["narrator", "Dois minutos no corredor. Às vezes é só isso."]],
    ],
  },
  renovations: {
    title: "Reformas",
    hint: "Cada obra é uma meta. Uma de cada vez, e o efeito fica para sempre.",
    cost: "Custo: {cost}",
    time: "Prazo: {days} dias",
    start: "Começar a obra",
    confirm: "Começar a obra? O valor sai do caixa agora.",
    noMoney: "Ainda não dá. Faltam {cost}.",
    oneAtATime: "Uma obra por vez. O prédio só tem uma tomada boa.",
    daysLeft: "Em obra: faltam {days} dias",
    lastDay: "Em obra: abre amanhã!",
    done: "Abriu!",
    visit: "Ver a sala nova",
    rooms: {
      studio: {
        name: "Estúdio",
        before: "Uma lâmpada queimada, um microfone sem fio. Sem fio porque alguém perdeu o fio.",
        effect: "Notas um pouco maiores no Palco · mais tarde, grava a primeira música do grupo",
        start: [
          ["narrator", "Entram dois eletricistas, uma parede de espuma e uma mesa de som maior que o sofá."],
          ["mentor", "{days} dias de barulho pra gente ter, enfim, silêncio."],
          ["t", "Vou poder gritar lá dentro?"],
          ["mentor", "É pra isso que ele serve."],
        ],
        progress: [
          "Chegou a espuma da parede. Três trainees tentaram deitar nela.",
          "O pedreiro canta bem. A Han Seol pediu o telefone dele.",
          "Primeiro teste de som: um espirro. Em altíssima qualidade.",
        ],
        opening: [
          ["narrator", "A porta fecha com um “tum” macio. Do lado de fora, não se ouve nada."],
          ["t", "ALÔ? DÁ PRA ME OUVIR?"],
          ["narrator", "Não dava. {n} sai de braços pra cima, como quem fez um gol."],
          ["mentor", "Agora, sim. Um dia, a nossa primeira música vai sair daqui."],
        ],
      },
      dorm: {
        name: "Dormitório",
        before: "Beliches que rangem e um chuveiro com opinião própria.",
        effect: "Descanso rende 50% mais · acaba a ajuda de custo paga todo dia 1º",
        start: [
          ["mentor", "Esse chuveiro só esquenta quando quer. Hoje ele se aposenta."],
          ["o", "Vou sentir falta dele."],
          ["t", "NÃO vai."],
          ["narrator", "As malas vão pro corredor. O urso de pelúcia vai no colo, por segurança."],
        ],
        progress: [
          "Discussão do dia: cortina lilás ou cortina azul. Placar apertado.",
          "Chegaram os colchões. Teste de qualidade: onze pulos.",
          "O chuveiro novo ligou. O corredor inteiro aplaudiu.",
        ],
        opening: [
          ["narrator", "Colchão novo, cortina nova, água quente. Ninguém tem coragem de pisar no tapete."],
          ["t", "Qual é a minha cama?"],
          ["o", "A que ainda não tem um urso em cima."],
          ["mentor", "Luz apagada às onze."],
          ["narrator", "Às onze e dez, ainda dá pra ouvir cochicho. E risada."],
        ],
      },
      cafe: {
        name: "Café",
        before: "Um refeitório com cadeiras bambas e um micro-ondas que apita sozinho.",
        effect: "Humor para todas, todo dia · um encontro do grupo por semana, que sobe a harmonia",
        start: [
          ["mentor", "O refeitório vai virar café. Mesma comida boa, cadeira que não balança."],
          ["narrator", "{n} se despede da cadeira bamba. Ela tinha nome."],
          ["t", "Tchau, Bambolê. Você foi a melhor."],
          ["o", "Ela me derrubou duas vezes."],
        ],
        progress: [
          "O cardápio está em votação. “Panqueca” ganhou em todas as categorias.",
          "Chegou a máquina de café. O manual tem oitenta páginas e nenhuma figura.",
          "O gato da padaria veio ver a obra. Aprovou a janela.",
        ],
        opening: [
          ["narrator", "Cheiro de pão, luz amarela e uma mesa grande. Grande de propósito."],
          ["t", "Cabe todo mundo!"],
          ["mentor", "A ideia era essa."],
          ["narrator", "No primeiro almoço, ninguém olha o celular por onze minutos. Recorde da casa."],
        ],
      },
      practice: {
        name: "Sala maior",
        before: "Dá para treinar, desde que ninguém abra os braços.",
        effect: "O dobro de lugares · treino 10% melhor nos dois atributos da sala",
        start: [
          ["mentor", "A parede da {room} vai andar dois metros pra lá."],
          ["t", "Andar?"],
          ["mentor", "Ser derrubada. Eu quis falar com jeitinho."],
          ["narrator", "A parede cai. Atrás dela, uma sapatilha perdida desde o século passado."],
        ],
        progress: [
          "Meia sala em obra, então nada de treino em grupo aqui. O pedreiro já decorou o refrão.",
          "O espelho novo passou pela porta com um dedo de folga. Todo mundo prendeu a respiração.",
          "Piso novo. É proibido pisar. Todo mundo já pisou.",
        ],
        opening: [
          ["narrator", "O dobro de espelho. Cada uma descobre um ângulo novo de si mesma."],
          ["t", "Dá pra ensaiar de braço aberto sem pedir desculpa!"],
          ["o", "Desculpa. Força do hábito."],
          ["mentor", "Lugar tem. Agora é encher."],
        ],
      },
    },
  },
  staff: {
    title: "Equipe",
    hint: "Uma pessoa por área. O primeiro salário sai na hora. A cada 90 dias de casa, sobe um nível.",
    empty: "Vaga aberta",
    salary: "{salary} por mês",
    level: "Nível {level}",
    hire: "Contratar",
    dismiss: "Encerrar contrato",
    dismissConfirm: "Encerrar o contrato com {name}? A vaga fica aberta.",
    replace: "{name} já cuida dessa área. Quer trocar?",
    beginner: "Salário e ajuda menores no começo · a Vanta costuma ligar mais",
    veteran: "Salário maior, ajuda grande desde já · a Vanta liga menos",
    roles: {
      choreographer: {
        area: "Coreografia",
        effect: "Nota maior nas avaliações de dança e nas músicas de dança do Palco",
        missing: "Por enquanto, a coreografia é de quem lembrar primeiro.",
      },
      producer: {
        area: "Produção musical",
        effect: "Nota um pouco maior em todas as músicas do Palco",
        missing: "Por enquanto, a base é uma palma e muita esperança.",
      },
      stylist: {
        area: "Estilo",
        effect: "Mais Visual para conseguir trabalhos de modelo, que também pagam mais",
        missing: "Por enquanto, o figurino é “o que estiver limpo”.",
      },
      social: {
        area: "Redes sociais",
        effect: "Mais fãs com tudo o que o grupo faz",
        missing: "Por enquanto, a Han Seol posta. Com o dedo na frente da lente.",
      },
    },
    people: {
      "tak-eunbyul": {
        job: "Coreógrafa",
        personality: "Ri alto, conta alto e batiza cada passo com nome de comida.",
        hello: "Esse giro se chama panqueca. Vira sem medo!",
        work: [
          "Panqueca, panqueca, macarrão, pose! De novo!",
          "Errou bonito. Vamos deixar assim.",
          "Hoje inventei o passo “sopa quente”. Cuidado com a mão.",
        ],
        bye: "Fico devendo um passo pra vocês. Vai se chamar sobremesa.",
      },
      "kwak-junseong": {
        job: "Coreógrafo",
        personality: "Fala pouco. Quando ele faz “hum”, todo mundo recomeça.",
        hello: "...Hum. Gostei do piso.",
        work: [
          "Hum.",
          "Hoje eu não fiz nenhum “hum”. Pensem nisso.",
          "O braço chega antes da música. Só um pouquinho. Isso.",
        ],
        bye: "Vocês não precisam mais do meu “hum”. Isso é um elogio.",
      },
      "noh-haejin": {
        job: "Produtora musical",
        personality: "Grava chuva, elevador e panela. Jura que tudo vira refrão.",
        hello: "Ninguém conserta essa torneira. Ela pinga no tempo certo.",
        work: [
          "Gravei a escada inteira. O terceiro degrau é a nossa caixa.",
          "Escuta esse refrão. O “tum” é a porta da geladeira.",
          "Silêncio, por favor! O elevador vai fazer o solo.",
        ],
        bye: "Levo o som da escada. Prometo devolver em forma de música.",
      },
      "gil-dongpil": {
        job: "Produtor musical",
        personality: "Quarenta músicas prontas. Nenhuma pronta, segundo ele.",
        hello: "Tenho uma demo pra vocês. Está na versão 31. Quase lá.",
        work: [
          "Versão 32. Tirei um prato. Mudou a minha vida.",
          "Canta como se fosse contar um segredo pra última fila.",
          "Está bom. Repito: está bom. Anotem a data.",
        ],
        bye: "Deixei a versão 58 na mesa. Essa pode usar.",
      },
      "heo-miran": {
        job: "Estilista",
        personality: "Vai ao brechó às seis da manhã e volta com um tesouro.",
        hello: "Essa jaqueta custou pouco e já tem história. Só falta um palco.",
        work: [
          "Sete botões diferentes. Um pra cada humor.",
          "Isso aqui era uma cortina. Agora é uma estrela.",
          "Se rasgar dançando, eu costuro. Se rasgar bonito, eu deixo.",
        ],
        bye: "Costurei um bilhete no forro. Só vale ler antes do palco.",
      },
      "ham-jiwook": {
        job: "Estilista",
        personality: "Só usa preto. Nas outras pessoas, enxerga quarenta cores.",
        hello: "Ela não é rosa. É pêssego. Confie em mim.",
        work: [
          "Menos um brinco. Perfeito. Ninguém respira.",
          "Lilás não. Lavanda. São mundos diferentes.",
          "Pensei na luz do palco, não na do banheiro.",
        ],
        bye: "Deixei as cores de cada uma na parede. Respeitem o pêssego.",
      },
      "do-yeram": {
        job: "Gerente de redes",
        personality: "Conhece todo gato famoso da internet pelo nome.",
        hello: "Postei o gato da padaria. Ele já tem mais seguidores que a gente. Por enquanto.",
        work: [
          "Doze segundos de bastidor. O tropeço ficou, porque é o melhor.",
          "Uma pessoa viu o vídeo vinte vezes. Oi, mãe da {n}!",
          "Cortei tudo, menos a risada. Era o vídeo inteiro.",
        ],
        bye: "A senha está num papel. O papel está com o gato.",
      },
      "wi-danbi": {
        job: "Gerente de redes",
        personality: "Tem planilha para tudo, até para ser espontânea.",
        hello: "A gente posta às 19h12. Às 19h10 é cedo demais.",
        work: [
          "Terça, 19h12: “foto sem querer”. Já ensaiamos.",
          "O vídeo foi bem. Tenho nove gráficos e um sorriso.",
          "Improviso marcado para quinta. Cheguem no horário.",
        ],
        bye: "Deixei três meses de posts prontos. A saudade está na linha 40.",
      },
    },
  },
};

const en: FacilitiesCopy = {
  planner: {
    title: "Weekly plan",
    hint: "Set it once. It repeats every week until you change it.",
    wholeGroup: "Whole group",
    onlyOne: "Just {n}",
    days: { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
    longDays: {
      mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday",
    },
    blocks: {
      train: { name: "Practice", hint: "One skill, at her own pace." },
      group: { name: "Group practice", hint: "In the same room. A little less progress, more harmony." },
      class: { name: "Class", hint: "With that skill's teacher. More progress, a bit more tiring." },
      job: { name: "Job", hint: "The best offer she can handle. No offer, and she rests." },
      rest: { name: "Rest", hint: "Sleep, eat, exist." },
    },
    presetsTitle: "Ready-made weeks",
    presets: {
      balanced: { name: "Balanced", hint: "Three practices, plus one as a group, one job and two rest days." },
      evaluation: { name: "Tough week", hint: "Two classes, two practices, two as a group. The only rest is on Sunday." },
      light: { name: "Light week", hint: "Three rest days. For when everyone is running on empty." },
    },
    copyTo: "Copy to the others",
    clear: "Clear week",
    save: "Save plan",
    saved: "Saved on the fridge!",
    repeats: "Repeats every week",
    todayOnly: "Today only: {n} is off the plan. Back to normal tomorrow.",
    ownWeek: "{n} has a week of her own.",
    backToGroup: "Use the group's week",
    empty: "A blank week. With no plan, everyone keeps doing what she's doing now.",
    warnings: {
      noRest: "Seven days, zero rest. Their beds send their regards.",
      allRest: "Nothing but rest? The dance room will grow cobwebs.",
      evaluation: "There's an evaluation on {day}. A rest day right before would help.",
      noTeacher: "No teacher free in the {room} ({day}). The class turns into regular practice.",
      roomFull: "Not enough spots in the {room} ({day}). Whoever is left over practices alone.",
    },
    tips: [
      "A good week fits on the fridge. If it needs a second page, it's too much.",
      "Rest isn't a reward. It's part of the training.",
      "Put the hard stuff on Tuesday. Nobody's a person on Monday.",
      "Want them to sing together? Start by making them sweat together.",
      "Jobs pay the bills. Practice pays the future. There's room for both.",
    ],
    reactions: {
      heavy: [
        "I read the plan twice. Then once more, sitting down.",
        "Okay. I can do this. Just don't ask me anything on Saturday.",
        "I found the rest day! Oh. No. That's a stain.",
      ],
      balanced: [
        "I like it. There's a time to sweat and a time to eat.",
        "I copied it into my notebook. With stickers.",
        "This week looks... doable? What a strange feeling.",
      ],
      light: [
        "This much rest? Are you feeling okay?",
        "I'm going to sleep so hard I'll wake up in the chorus.",
        "I promise I'll come back full of energy. And with pastries.",
      ],
    },
  },
  group: {
    title: "Group practice",
    hint: "Each one learns a little less, but harmony goes up. With a weekly plan, it's just for today.",
    pick: "Who's going?",
    seats: "{n} of {seats} spots",
    full: "The room's full. Renovated rooms have more spots.",
    inWorks: "Work in progress. Until it opens, she can only practice there alone.",
    needTwo: "Pick at least two.",
    start: "Practice together",
    gain: "Harmony +{n}",
    lines: {
      vocal: [
        "{n} and {o} hit the harmony by accident. They stopped to celebrate and lost the song.",
        "The warm-up turned into a choir. The choir turned into karaoke. It counts.",
        "{o} held the note until {n} came in. {n} took her time on purpose.",
      ],
      dance: [
        "On the tenth try, everyone turned the same way. The mirror was grateful.",
        "{n} slipped, so {o} slipped too, to keep her company. It's a new move now.",
        "They rehearsed with no music, just finger snaps. {o} snapped off the beat, very elegantly.",
      ],
      rap: [
        "{n} started the verse and {o} finished it. Nobody had planned that.",
        "They practiced with pens in their mouths. Only the enthusiasm was clear.",
        "{o} rhymed “{n}” with four words. One of them exists.",
      ],
      visual: [
        "Half an hour with an imaginary camera. {n} knows everyone's good side now.",
        "{o} taught the pose. {n} taught how not to laugh during the pose.",
        "They took a hundred pretend photos. In the last one, {o} blinked.",
      ],
      charisma: [
        "They each walked in as if the door were a stage. The door has never felt so important.",
        "{n} held the stare for ten seconds. {o} laughed at three.",
        "They practiced walking on stage. The audience was a broom. It stood the whole time.",
      ],
      variety: [
        "They played talk show. {o} asked such a good question that {n} called a break.",
        "Reaction test: a bottle fell over. Everyone screamed on the beat. Full marks.",
        "{n} did an impression. {o} guessed it before she opened her mouth.",
      ],
    },
  },
  harmony: {
    title: "Group harmony",
    hint: "How well they work as one. It adds points in monthly evaluations and a bonus on the Stage.",
    levels: {
      strangers: { name: "Separate playlists", line: "Nice people, same room, different headphones." },
      warming: { name: "Breaking the ice", line: "They know each other's names, snacks and shower times." },
      rhythm: { name: "Finding the beat", line: "One counts them in and the rest follow without looking." },
      team: { name: "A real team", line: "If one slips, the next one covers. Then teases her, kindly." },
      oneVoice: { name: "One voice", line: "They breathe together. It gives them goosebumps when they notice." },
    },
    levelUp: "Harmony is up: {level}!",
    levelDown: "Harmony is down: {level}. Time to get everyone together.",
    bonus: "+{n} on every evaluation",
    upTitle: "What helps",
    up: ["Group practice, the more the merrier", "Pairs that click in the same room", "The café: one get-together a week", "Good moments with the whole group"],
    downTitle: "What hurts",
    down: ["7 days without group practice", "The group's mood running low", "Pairs that clash (practicing together helps less)", "Someone leaving the agency"],
    chemistryTitle: "Chemistry",
    chemistryHidden: "Give them a few more days together to find out.",
    clickBadge: "They click",
    clashBadge: "They clash",
    chemistry: {
      "cheerful-shy": "One talks for both of them. The other is grateful.",
      "hardworking-perfectionist": "“One more time,” they both say. For the past hour.",
      "sensitive-shy": "They hardly speak. They get everything.",
      "natural-hardworking": "One shows the easy way. The other shows the right way.",
      "cheerful-lazy": "Put a song on and even the one lying down gets up.",
      "competitive-competitive": "They race each other. To the water cooler.",
      "perfectionist-lazy": "One wants to run it again. The other wants a snack.",
      "perfectionist-natural": "“What do you mean, you got it on the first try?”",
      "competitive-sensitive": "One celebrates loudly. The other jumps.",
    },
    clicks: [
      [["narrator", "{n} and {o} made up an eleven-step handshake. They mess up step seven every time."], ["t", "The mistake is part of it now."]],
      [["o", "I saved you the last bun."], ["narrator", "{n} tears it in half. That's how a duo is born."]],
      [["narrator", "{o} forgot the words. {n} sang them softly, just loud enough for her."], ["o", "I owe you a verse."]],
      [["t", "Are we thinking the same thing?"], ["o", "Pizza."], ["narrator", "They were."]],
      [["narrator", "{n} and {o} showed up in the same shirt. Neither one is going to change."], ["mentor", "Well, there's our stage outfit."]],
    ],
    clashes: [
      [["t", "That was my spot."], ["o", "It's a floor. It's everybody's."], ["mentor", "Masking tape. Mark your own. Done."]],
      [["narrator", "{n} wants the music louder. {o} wants it softer. The volume goes up and down all afternoon."], ["mentor", "Half a rehearsal each. The coin decides who goes first."]],
      [["o", "You counted too fast."], ["t", "You danced too slow."], ["narrator", "The metronome is called as a witness. They were both wrong."]],
      [["narrator", "{n} and {o} are only talking through notes. The last one says: “pass the water, please”."], ["mentor", "With a “please”? That's halfway there."]],
      [["t", "Sorry. That came out wrong."], ["o", "I think I heard it wrong, too."], ["narrator", "Two minutes in the hallway. Sometimes that's all it takes."]],
    ],
  },
  renovations: {
    title: "Renovations",
    hint: "Every project is a goal. One at a time, and the effect is for good.",
    cost: "Cost: {cost}",
    time: "Takes {days} days",
    start: "Start the work",
    confirm: "Start the work? The money leaves your account now.",
    noMoney: "Not yet. You're {cost} short.",
    oneAtATime: "One project at a time. The building only has one good outlet.",
    daysLeft: "Work in progress: {days} days left",
    lastDay: "Work in progress: opens tomorrow!",
    done: "Now open!",
    visit: "See the new room",
    rooms: {
      studio: {
        name: "Studio",
        before: "One dead light bulb and a wireless mic. Wireless because somebody lost the wire.",
        effect: "Slightly better scores on the Stage · later on, records the group's first song",
        start: [
          ["narrator", "In come two electricians, a wall's worth of foam and a mixing desk bigger than the couch."],
          ["mentor", "{days} days of noise, so we can finally have some quiet."],
          ["t", "Will I be able to scream in there?"],
          ["mentor", "That's what it's for."],
        ],
        progress: [
          "The wall foam arrived. Three trainees tried to take a nap on it.",
          "One of the builders has a great voice. Han Seol asked for his number.",
          "First sound test: a sneeze. In stunning quality.",
        ],
        opening: [
          ["narrator", "The door shuts with a soft thump. From outside, you can't hear a thing."],
          ["t", "HELLO? CAN YOU HEAR ME?"],
          ["narrator", "Nobody could. {n} walks out with both arms up, like she just scored a goal."],
          ["mentor", "There we go. One day, our first song will come out of this room."],
        ],
      },
      dorm: {
        name: "Dorm",
        before: "Creaky bunk beds and a shower with a mind of its own.",
        effect: "Rest works 50% better · no more allowances to pay on the 1st",
        start: [
          ["mentor", "That shower only gets hot when it feels like it. Today it retires."],
          ["o", "I'm going to miss it."],
          ["t", "You are NOT."],
          ["narrator", "The suitcases go in the hallway. The teddy bear gets carried, for safety."],
        ],
        progress: [
          "Debate of the day: lilac curtains or blue curtains. It's a close race.",
          "The mattresses are here. Quality test: eleven jumps.",
          "The new shower works. The whole hallway applauded.",
        ],
        opening: [
          ["narrator", "New mattresses, new curtains, hot water. Nobody dares to step on the rug."],
          ["t", "Which bed is mine?"],
          ["o", "The one without a teddy bear on it."],
          ["mentor", "Lights out at eleven."],
          ["narrator", "At ten past eleven, you can still hear whispering. And giggling."],
        ],
      },
      cafe: {
        name: "Café",
        before: "A cafeteria with wobbly chairs and a microwave that beeps for no reason.",
        effect: "Better mood for everyone, every day · one group get-together a week, which raises harmony",
        start: [
          ["mentor", "The cafeteria is turning into a café. Same good food, chairs that stand still."],
          ["narrator", "{n} says goodbye to the wobbly chair. It had a name."],
          ["t", "Bye, Wobbles. You were the best one."],
          ["o", "It threw me off twice."],
        ],
        progress: [
          "The menu is up for a vote. “Pancakes” won every category.",
          "The coffee machine arrived. The manual has eighty pages and no pictures.",
          "The bakery cat came by to inspect the work. It approves of the window.",
        ],
        opening: [
          ["narrator", "Fresh bread, warm light and one big table. Big on purpose."],
          ["t", "We all fit!"],
          ["mentor", "That was the idea."],
          ["narrator", "At the first lunch, nobody checks a phone for eleven minutes. A house record."],
        ],
      },
      practice: {
        name: "Bigger room",
        before: "Fine for practice, as long as nobody spreads their arms.",
        effect: "Twice the spots · practice is 10% better for both of the room's skills",
        start: [
          ["mentor", "{room}: that wall is moving two meters over."],
          ["t", "Moving?"],
          ["mentor", "Coming down. I was trying to be nice about it."],
          ["narrator", "The wall comes down. Behind it: a dance shoe, missing since the last century."],
        ],
        progress: [
          "Half the room is a construction site, so no group practice here. The builder knows the chorus by now.",
          "The new mirror cleared the door by an inch. Everyone held their breath.",
          "New floor. Do not step on it. Everyone has stepped on it.",
        ],
        opening: [
          ["narrator", "Twice the mirror. Everyone finds an angle of herself she'd never seen."],
          ["t", "I can spread my arms without saying sorry!"],
          ["o", "Sorry. Force of habit."],
          ["mentor", "We've got the space. Now let's fill it."],
        ],
      },
    },
  },
  staff: {
    title: "Staff",
    hint: "One person per area. The first salary is paid right away. Every 90 days here is one level up.",
    empty: "Open position",
    salary: "{salary} a month",
    level: "Level {level}",
    hire: "Hire",
    dismiss: "End contract",
    dismissConfirm: "End the contract with {name}? The position will be open again.",
    replace: "{name} already runs this area. Want to switch?",
    beginner: "Lower salary, smaller help at first · Vanta tends to call more",
    veteran: "Higher salary, big help from day one · Vanta calls less",
    roles: {
      choreographer: {
        area: "Choreography",
        effect: "Higher scores in dance evaluations and in dance songs on the Stage",
        missing: "For now, the choreography belongs to whoever remembers it first.",
      },
      producer: {
        area: "Music production",
        effect: "A slightly higher score for every song on the Stage",
        missing: "For now, the beat is one clap and a lot of hope.",
      },
      stylist: {
        area: "Styling",
        effect: "Extra Visual to land modeling jobs, which also pay more",
        missing: "For now, the stage outfit is “whatever's clean”.",
      },
      social: {
        area: "Social media",
        effect: "More fans from everything the group does",
        missing: "For now, Han Seol does the posting. Thumb over the lens and all.",
      },
    },
    people: {
      "tak-eunbyul": {
        job: "Choreographer",
        personality: "Laughs loud, counts loud, and names every move after food.",
        hello: "This turn is called the pancake. Flip without fear!",
        work: [
          "Pancake, pancake, noodle, pose! Again!",
          "That was a beautiful mistake. Let's keep it.",
          "Today I invented the “hot soup”. Watch your hands.",
        ],
        bye: "I still owe you all one move. It'll be called dessert.",
      },
      "kwak-junseong": {
        job: "Choreographer",
        personality: "Says very little. When he goes “hm”, everyone starts over.",
        hello: "...Hm. I like the floor.",
        work: [
          "Hm.",
          "I didn't say “hm” once today. Think about that.",
          "The arm gets there before the music. Just barely. There.",
        ],
        bye: "You don't need my “hm” anymore. That's a compliment.",
      },
      "noh-haejin": {
        job: "Music producer",
        personality: "Records rain, elevators and saucepans. Swears it's all chorus material.",
        hello: "Nobody fix that tap. It drips on the beat.",
        work: [
          "I recorded the whole staircase. The third step is our snare.",
          "Listen to this chorus. That thump is the fridge door.",
          "Quiet, please! The elevator's about to do its solo.",
        ],
        bye: "I'm taking the sound of the stairs. You'll get it back as a song.",
      },
      "gil-dongpil": {
        job: "Music producer",
        personality: "Has forty finished songs. None of them are finished, he says.",
        hello: "I have a demo for you. It's on version 31. Almost there.",
        work: [
          "Version 32. I took out one cymbal. It changed my life.",
          "Sing it like you're telling a secret to the back row.",
          "It's good. I repeat: it's good. Write down the date.",
        ],
        bye: "I left version 58 on the desk. You can use that one.",
      },
      "heo-miran": {
        job: "Stylist",
        personality: "Hits the thrift shops at six a.m. and comes back with treasure.",
        hello: "This jacket was cheap and it already has a story. It just needs a stage.",
        work: [
          "Seven different buttons. One for every mood.",
          "This used to be a curtain. Now it's a star.",
          "If it rips while you dance, I'll sew it. If it rips nicely, I'll leave it.",
        ],
        bye: "I sewed a note into the lining. Don't read it until you're about to go on.",
      },
      "ham-jiwook": {
        job: "Stylist",
        personality: "Only wears black. Sees forty colors on everybody else.",
        hello: "She's not pink. She's peach. Trust me.",
        work: [
          "One earring less. Perfect. Nobody breathe.",
          "Not lilac. Lavender. Those are two different worlds.",
          "I picked it for the stage lights, not the bathroom ones.",
        ],
        bye: "Everyone's colors are up on the wall. Respect the peach.",
      },
      "do-yeram": {
        job: "Social media manager",
        personality: "Knows every famous cat on the internet by name.",
        hello: "I posted the bakery cat. It has more followers than we do. For now.",
        work: [
          "Twelve seconds of backstage. I kept the stumble, it's the best part.",
          "Somebody watched the video twenty times. Hi, {n}'s mom!",
          "I cut everything except the laugh. Turns out that was the video.",
        ],
        bye: "The password's on a piece of paper. The cat has the paper.",
      },
      "wi-danbi": {
        job: "Social media manager",
        personality: "Has a spreadsheet for everything, even for being spontaneous.",
        hello: "We post at 7:12 p.m. 7:10 is too early.",
        work: [
          "Tuesday, 7:12 p.m.: “candid photo”. We've rehearsed it.",
          "The video did well. I have nine charts and one smile.",
          "Improvising is on Thursday. Please be on time.",
        ],
        bye: "I left you three months of posts. Missing you is on row 40.",
      },
    },
  },
};

export function getFacilitiesCopy(locale: Locale): FacilitiesCopy {
  return locale === "pt-BR" ? pt : en;
}

/** The harmony level for a value from 0 to 100. */
export function harmonyLevel(value: number): HarmonyLevel {
  let id: HarmonyLevel = HARMONY_LEVELS[0].id;
  for (const level of HARMONY_LEVELS) if (value >= level.from) id = level.id;
  return id;
}

/** How two trainees get along, or null when their traits say nothing special. */
export function chemistryOf(a: readonly Trait[], b: readonly Trait[]): ChemistryId | null {
  for (const id of Object.keys(CHEMISTRY) as ChemistryId[]) {
    const [x, y] = CHEMISTRY[id].traits;
    if ((a.includes(x) && b.includes(y)) || (a.includes(y) && b.includes(x))) return id;
  }
  return null;
}
