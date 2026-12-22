import type { Locale } from "@/lib/i18n/config";

import type { Attr, Trait } from "../engine";
import type { RoomId, StaffRole } from "./effects";
import type { SceneLine } from "./phase1-scenes";

/**
 * Texts of package P2 (routine and building): weekly planner, group training, harmony, renovations
 * and the four new staff roles.
 *
 * Costs, days, seats and salaries belong to the game code: here they are placeholders ({cost},
 * {days}, {seats}, {salary}), so balancing never needs a text change. The one number written in the
 * text is the dorm's +50% rest, from the approved proposal.
 *
 * Other placeholders: {n} and {o} trainees, {room} a practice room name (copy.ts), {day} a weekday,
 * {name} a staff member. In PT the player has no gender and "você" is the manager.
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
    needTwo: string;
    start: string;
    gain: string;
    /** After a group session, by attribute. {n} and {o} were in the room. */
    lines: Record<Attr, [string, string]>;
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
      group: { name: "Treino em grupo", hint: "Todas na mesma sala. Sobe a harmonia." },
      class: { name: "Aula", hint: "Um dia com o professor da área." },
      job: { name: "Trabalho", hint: "Dia livre para um trabalho pago." },
      rest: { name: "Descanso", hint: "Dormir, comer, existir." },
    },
    presetsTitle: "Semanas prontas",
    presets: {
      balanced: { name: "Equilibrada", hint: "Quatro treinos, um em grupo, um trabalho e um descanso." },
      evaluation: { name: "Semana de avaliação", hint: "Mais aula e treino em grupo. Descanso logo antes da avaliação." },
      light: { name: "Semana leve", hint: "Três descansos. Para quando o grupo todo está no limite." },
    },
    copyTo: "Copiar para as outras",
    clear: "Limpar semana",
    save: "Salvar agenda",
    saved: "Agenda na geladeira!",
    repeats: "Repete toda semana",
    todayOnly: "Só hoje: {n} saiu da agenda. Amanhã volta ao normal.",
    ownWeek: "{n} tem uma semana só dela.",
    backToGroup: "Voltar para a do grupo",
    empty: "Semana em branco. As trainees chamam isso de férias.",
    warnings: {
      noRest: "Sete dias e nenhum descanso. A cama delas mandou lembranças.",
      allRest: "Só descanso? A sala de dança vai criar teia de aranha.",
      evaluation: "Avaliação {day}! Um descanso na véspera cai bem.",
      noTeacher: "Ainda não tem professor nessa área. Contrate um ou troque a aula por treino.",
      roomFull: "Tem mais gente do que lugar na {room} ({day}).",
    },
    tips: [
      "Uma semana boa cabe na geladeira. Se precisar de duas folhas, tem coisa demais.",
      "Descanso não é prêmio. É parte do treino.",
      "Ponha o mais difícil na terça. Na segunda, ninguém é ninguém.",
      "Quer que elas cantem juntas? Comece fazendo elas suarem juntas.",
      "Trabalho paga a conta. Treino paga o futuro. Dá pra caber os dois.",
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
        "Três descansos? Tá tudo bem com você?",
        "Vou dormir tanto que vou acordar no refrão.",
        "Prometo voltar com energia. E com pão da padaria.",
      ],
    },
  },
  group: {
    title: "Treino em grupo",
    hint: "Junte quem você quiser na mesma sala. Treinar junto sobe um pouco a harmonia.",
    pick: "Quem vai?",
    seats: "{n} de {seats} lugares",
    full: "Sala cheia. Uma reforma abre espaço para mais gente.",
    needTwo: "Escolha pelo menos duas.",
    start: "Treinar juntas",
    gain: "Harmonia +{n}",
    lines: {
      vocal: [
        "{n} e {o} acertaram a harmonia no susto. As duas pararam pra comemorar e perderam a música.",
        "O aquecimento virou coral. O coral virou karaokê. Contou como treino.",
      ],
      dance: [
        "Na décima vez, todas viraram para o mesmo lado. O espelho agradeceu.",
        "{n} errou, {o} errou junto pra ela não ficar sozinha. Saiu um passo novo.",
      ],
      rap: [
        "{n} começou o verso, {o} terminou. Ninguém tinha combinado.",
        "Treinaram com a caneta na boca. Só se entendia o entusiasmo.",
      ],
      visual: [
        "Meia hora de câmera imaginária. {n} já sabe o lado bom de todas.",
        "{o} ensinou a pose. {n} ensinou a segurar o riso na pose.",
      ],
      charisma: [
        "Cada uma entrou pela porta como se fosse um palco. A porta nunca se sentiu tão importante.",
        "{n} olhou firme por dez segundos. {o} riu no terceiro.",
      ],
      variety: [
        "Brincaram de entrevista. {o} fez uma pergunta tão boa que {n} pediu intervalo.",
        "Teste de reação: caiu uma garrafa. Todas gritaram no ritmo. Aprovadas.",
      ],
    },
  },
  harmony: {
    title: "Harmonia do grupo",
    hint: "O quanto elas funcionam juntas. Pesa nas notas em grupo e na avaliação final.",
    levels: {
      strangers: { name: "Cada uma no seu fone", line: "Boa gente, mesma sala, playlists diferentes." },
      warming: { name: "Quebrando o gelo", line: "Já sabem o nome, o signo e quem demora no banho." },
      rhythm: { name: "No mesmo ritmo", line: "Uma conta o tempo e as outras entram sem olhar." },
      team: { name: "Time de verdade", line: "Se uma erra, a do lado cobre. E depois zoa, com carinho." },
      oneVoice: { name: "Uma voz só", line: "Respiram juntas. Dá até um arrepio quando elas percebem." },
    },
    levelUp: "A harmonia subiu: {level}!",
    levelDown: "A harmonia caiu: {level}. Hora de juntar todo mundo.",
    bonus: "Nota do grupo +{n}",
    upTitle: "O que ajuda",
    up: ["Treinar em grupo", "Passeios e jantares juntas", "Duplas que combinam", "Resolver as coisas conversando"],
    downTitle: "O que atrapalha",
    down: ["Uma trainee sempre treinando sozinha", "Humor baixo por muitos dias", "Duplas que se estranham sem uma conversa", "Alguém deixar a agência"],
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
    hint: "Cada sala fechada é uma meta. Escolha a próxima.",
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
        effect: "Libera gravar a música de pré-debut · produzir música custa menos",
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
          ["mentor", "Agora, sim. Vamos gravar a nossa música."],
        ],
      },
      dorm: {
        name: "Dormitório",
        before: "Beliches que rangem e um chuveiro com opinião própria.",
        effect: "Descanso recupera +50% de energia · acaba a ajuda de moradia no fim do mês",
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
        effect: "Quem passa por lá ganha humor todo dia · abre eventos de convivência",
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
        before: "Dá para dançar, desde que ninguém abra os braços.",
        effect: "Mais trainees na mesma sala · o treino ali rende um pouco mais",
        start: [
          ["mentor", "A parede da {room} vai andar dois metros pra lá."],
          ["t", "Andar?"],
          ["mentor", "Ser derrubada. Eu quis falar com jeitinho."],
          ["narrator", "A parede cai. Atrás dela, uma sapatilha perdida desde o século passado."],
        ],
        progress: [
          "Enquanto isso, o ensaio é no corredor. O entregador já sabe a coreografia.",
          "O espelho novo passou pela porta com um dedo de folga. Todo mundo prendeu a respiração.",
          "Piso novo. É proibido pisar. Todo mundo já pisou.",
        ],
        opening: [
          ["narrator", "O dobro de espelho. Cada uma descobre um ângulo novo de si mesma."],
          ["t", "Dá pra fazer a coreografia inteira sem pedir desculpa!"],
          ["o", "Desculpa. Força do hábito."],
          ["mentor", "Lugar tem. Agora é encher."],
        ],
      },
    },
  },
  staff: {
    title: "Equipe",
    hint: "Além dos professores, quatro áreas podem ter alguém só para cuidar delas.",
    empty: "Vaga aberta",
    salary: "{salary} por mês",
    level: "Nível {level}",
    hire: "Contratar",
    dismiss: "Encerrar contrato",
    dismissConfirm: "Encerrar o contrato com {name}? A vaga fica aberta.",
    replace: "{name} já cuida dessa área. Quer trocar?",
    beginner: "Salário menor · a Vanta leva com mais facilidade",
    veteran: "Salário maior · mais difícil a Vanta levar",
    roles: {
      choreographer: {
        area: "Coreografia",
        effect: "Sobe a nota de dança nas avaliações e no showcase",
        missing: "Por enquanto, a coreografia é de quem lembrar primeiro.",
      },
      producer: {
        area: "Produção musical",
        effect: "A música de pré-debut fica melhor e custa menos",
        missing: "Por enquanto, a base é uma palma e muita esperança.",
      },
      stylist: {
        area: "Estilo",
        effect: "Bônus de Visual em trabalhos de modelo e nos vídeos",
        missing: "Por enquanto, o figurino é “o que estiver limpo”.",
      },
      social: {
        area: "Redes sociais",
        effect: "Os vídeos de apresentação alcançam mais gente e sobem a expectativa",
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
        hello: "Postei o gato da padaria. Ele já passou a gente. Por enquanto.",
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
        bye: "Deixei os posts prontos até março. A saudade está na linha 40.",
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
      group: { name: "Group practice", hint: "Everyone in one room. Raises harmony." },
      class: { name: "Class", hint: "A day with that skill's teacher." },
      job: { name: "Job", hint: "Keeps the day free for a paid job." },
      rest: { name: "Rest", hint: "Sleep, eat, exist." },
    },
    presetsTitle: "Ready-made weeks",
    presets: {
      balanced: { name: "Balanced", hint: "Four practices, one as a group, one job and one rest day." },
      evaluation: { name: "Evaluation week", hint: "More classes and group practice. Rest right before the evaluation." },
      light: { name: "Light week", hint: "Three rest days. For when the whole group is running on empty." },
    },
    copyTo: "Copy to the others",
    clear: "Clear week",
    save: "Save plan",
    saved: "It's on the fridge!",
    repeats: "Repeats every week",
    todayOnly: "Today only: {n} is off the plan. Back to normal tomorrow.",
    ownWeek: "{n} has a week of her own.",
    backToGroup: "Use the group's week",
    empty: "A blank week. The trainees call this a vacation.",
    warnings: {
      noRest: "Seven days, zero rest. Their beds send their regards.",
      allRest: "Nothing but rest? The dance room will grow cobwebs.",
      evaluation: "There's an evaluation on {day}. A rest day right before would help.",
      noTeacher: "No teacher for that skill yet. Hire one, or swap the class for practice.",
      roomFull: "More people than spots in the {room} ({day}).",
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
        "Three rest days? Are you feeling okay?",
        "I'm going to sleep so hard I'll wake up in the chorus.",
        "I promise I'll come back full of energy. And with pastries.",
      ],
    },
  },
  group: {
    title: "Group practice",
    hint: "Put anyone you like in the same room. Practicing together raises harmony a little.",
    pick: "Who's going?",
    seats: "{n} of {seats} spots",
    full: "The room's full. A renovation makes space for more.",
    needTwo: "Pick at least two.",
    start: "Practice together",
    gain: "Harmony +{n}",
    lines: {
      vocal: [
        "{n} and {o} hit the harmony by accident. They stopped to celebrate and lost the song.",
        "The warm-up turned into a choir. The choir turned into karaoke. It counts.",
      ],
      dance: [
        "On the tenth try, everyone turned the same way. The mirror was grateful.",
        "{n} slipped, so {o} slipped too, to keep her company. It's a new move now.",
      ],
      rap: [
        "{n} started the verse and {o} finished it. Nobody had planned that.",
        "They practiced with pens in their mouths. Only the enthusiasm was clear.",
      ],
      visual: [
        "Half an hour with an imaginary camera. {n} knows everyone's good side now.",
        "{o} taught the pose. {n} taught how not to laugh during the pose.",
      ],
      charisma: [
        "They each walked in as if the door were a stage. The door has never felt so important.",
        "{n} held the stare for ten seconds. {o} laughed at three.",
      ],
      variety: [
        "They played talk show. {o} asked such a good question that {n} called a break.",
        "Reaction test: a bottle fell over. Everyone screamed on the beat. Full marks.",
      ],
    },
  },
  harmony: {
    title: "Group harmony",
    hint: "How well they work as one. It counts in group scores and in the final evaluation.",
    levels: {
      strangers: { name: "Separate playlists", line: "Nice people, same room, different headphones." },
      warming: { name: "Breaking the ice", line: "They know each other's names, snacks and shower times." },
      rhythm: { name: "Finding the beat", line: "One counts them in and the rest follow without looking." },
      team: { name: "A real team", line: "If one slips, the next one covers. Then teases her, kindly." },
      oneVoice: { name: "One voice", line: "They breathe together. It gives them goosebumps when they notice." },
    },
    levelUp: "Harmony is up: {level}!",
    levelDown: "Harmony is down: {level}. Time to get everyone together.",
    bonus: "Group score +{n}",
    upTitle: "What helps",
    up: ["Practicing as a group", "Outings and dinners together", "Pairs that click", "Talking things through"],
    downTitle: "What hurts",
    down: ["One trainee always practicing alone", "Low mood for days on end", "Pairs that clash and never talk", "Someone leaving the agency"],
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
    hint: "Every closed room is a goal. Pick the next one.",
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
        effect: "Lets you record the pre-debut song · producing music costs less",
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
          ["mentor", "There we go. Let's record our song."],
        ],
      },
      dorm: {
        name: "Dorm",
        before: "Creaky bunk beds and a shower with a mind of its own.",
        effect: "Rest restores +50% energy · no more housing allowance at the end of the month",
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
        effect: "Anyone who stops by gains mood every day · unlocks living-together events",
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
        before: "Fine for dancing, as long as nobody spreads their arms.",
        effect: "More trainees in the same room · practice there pays off a little more",
        start: [
          ["mentor", "{room}: that wall is moving two meters over."],
          ["t", "Moving?"],
          ["mentor", "Coming down. I was trying to be nice about it."],
          ["narrator", "The wall comes down. Behind it: a dance shoe, missing since the last century."],
        ],
        progress: [
          "Meanwhile, rehearsals are in the hallway. The delivery guy knows the routine by now.",
          "The new mirror cleared the door by an inch. Everyone held their breath.",
          "New floor. Do not step on it. Everyone has stepped on it.",
        ],
        opening: [
          ["narrator", "Twice the mirror. Everyone finds an angle of herself she'd never seen."],
          ["t", "I did the whole routine without saying sorry once!"],
          ["o", "Sorry. Force of habit."],
          ["mentor", "We've got the space. Now let's fill it."],
        ],
      },
    },
  },
  staff: {
    title: "Staff",
    hint: "Besides the teachers, four areas can have someone looking after them full time.",
    empty: "Open position",
    salary: "{salary} a month",
    level: "Level {level}",
    hire: "Hire",
    dismiss: "End contract",
    dismissConfirm: "End the contract with {name}? The position will be open again.",
    replace: "{name} already runs this area. Want to switch?",
    beginner: "Lower salary · easier for Vanta to lure away",
    veteran: "Higher salary · harder for Vanta to lure away",
    roles: {
      choreographer: {
        area: "Choreography",
        effect: "Raises the dance score in evaluations and at the showcase",
        missing: "For now, the choreography belongs to whoever remembers it first.",
      },
      producer: {
        area: "Music production",
        effect: "The pre-debut song turns out better and costs less",
        missing: "For now, the beat is one clap and a lot of hope.",
      },
      stylist: {
        area: "Styling",
        effect: "Visual bonus in modeling jobs and in videos",
        missing: "For now, the stage outfit is “whatever's clean”.",
      },
      social: {
        area: "Social media",
        effect: "Intro videos reach more people and build more hype",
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
        bye: "The posts are ready through March. Missing you is on row 40.",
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
