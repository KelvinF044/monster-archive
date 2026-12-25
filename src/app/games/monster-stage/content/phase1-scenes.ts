import type { Locale } from "@/lib/i18n/config";

import type { BackdropId } from "../backdrops";
import type { Line } from "../story";
import { BM1_SCENES, BM1_TEXTS, type Bm1Id } from "./bm-scenes.ts";
import type { ChoiceEffect } from "./effects";

/**
 * Dated story scenes of Fase 1 (package P5), Jan to Nov 2023. Everything here is fictional except
 * what the "news" speaker says about BABYMONSTER in newYear, finalEvaluation and finalPassed:
 *   1 Jan 2023, midnight KST: YG's first video, the name, seven members (soompi.com/article/1561056wpp).
 *   27 Nov 2023, midnight KST: debut with BATTER UP (soompi.com/article/1625417wpp and 1625879wpp).
 * That is why finalEvaluation and finalPassed only fit the night of 26 Nov 2023; after a postponement
 * use finalEvaluationLate and finalPassedLate.
 * (More in bm-news.ts.) Never say how many members debuted in November 2023, or why.
 *
 * How to use: play `lines`, then the two buttons (label + hint), then one version of `after`.
 * Story scenes happen once and have one version. The night of the final evaluation can come back, so
 * its speech has three; finalPostponed can come back every month and has five per choice (sceneVersion in
 * plot.ts rotates them). PHASE1_SCENES holds date, condition, backgrounds and effects, in the same order
 * as the choices.
 *
 * Every line is true in every save. The group may have a name or not, the song may be out, recording or
 * not started, videos may be online, rooms may be new and there may be nobody hired to teach. So:
 *   - "vocal", "dance" and "rap" are the fixed panel (Choi Hana, Lee Dongmin, Oh Taeyang) and only speak on
 *     the nights of the evaluation and in what follows a postponed one. In the other scenes nobody teaches,
 *     except {teacher} in teacherOffer.
 *   - nobody says the name of the group, says it has none, or speaks of "our song". Only noctyra does, and it
 *     has one version for each case (getNoctyra).
 *   - no line counts the trainees: there may be three or ten. Month names are fine, "today is the 20th" is not:
 *     a scene waits when another thing stops the day.
 *
 * Placeholders: {agency}, {m} the manager's name, {n} and {o} two trainees, {teacher} the teacher
 * Vanta wants, {date} the debut date, {reason} one line of POSTPONED_REASONS (getPostponedReason).
 * In PT the player has no gender. Lines up to 140 characters, buttons up to 24, hints up to 110.
 */

/**
 * "guest" is whoever `guest` names in that scene; "teacher" is {teacher}; "staff" is the person of
 * the new team that Vanta wants (only in staff-poach.ts).
 */
export type SceneSpeaker = Line["speaker"] | "t" | "o" | "vocal" | "dance" | "rap" | "teacher" | "guest" | "staff";
export type SceneLine = [SceneSpeaker, string];

export type Phase1SceneId =
  | "newYear" | "firstEvaluation" | "investor" | "investorSmall" | "teacherOffer" | "blossoms" | "videoDiary"
  | "investorHappy" | "investorUpset" | "summerFair" | "airConditioning" | "moonveil" | "noctyra" | "lineupFear"
  | "finalEvaluation" | "finalEvaluationLate" | "finalPassed" | "finalPassedLate" | "finalPostponed"
  /** Our group and BABYMONSTER (bm-scenes.ts). */
  | Bm1Id;

type SceneChoice = { label: string; hint: string; after: SceneLine[][] };
export type SceneText = {
  title: string;
  guest?: string;
  lines: SceneLine[];
  choices?: [SceneChoice, SceneChoice];
  /** Only for scenes without a choice that still change something. */
  outcome?: string;
};

export type SceneMeta = {
  /** First day it can play. */
  date: string;
  /** For the programmer. Without it, the scene always plays. */
  condition?: string;
  /** One background per line; the last one is kept for the rest and for the follow-up. */
  bg: BackdropId[];
  /** Background of the follow-up, one per choice. Without it the last one of `bg` stays. */
  bgAfter?: [BackdropId, BackdropId];
  effects?: [ChoiceEffect, ChoiceEffect];
  outcome?: ChoiceEffect;
  repeats?: true;
};

const FINAL_EFFECTS: [ChoiceEffect, ChoiceEffect] = [
  { all: { mood: 10, energy: -5 } },
  { all: { energy: 10, mood: -5 } },
];

export const PHASE1_SCENES: Record<Phase1SceneId, SceneMeta> = {
  newYear: {
    date: "2023-01-01",
    condition: "Replaces the `intro` of phase1-copy.ts. Opens the Fase 1 goals.",
    bg: ["city", "phone", "agency"],
    bgAfter: ["sunrise", "stairs"],
    effects: [
      { all: { mood: 8, energy: -10 }, harmony: 4 },
      { all: { energy: 12, mood: -3 } },
    ],
  },
  firstEvaluation: {
    date: "2023-01-31",
    condition: "Right before the first monthly evaluation.",
    bg: ["hall"],
    effects: [
      { all: { mood: -3, attrs: { weakest: 1 } } },
      { all: { mood: 5, energy: -4 } },
    ],
  },
  investor: {
    date: "2023-02-15",
    condition: "December showcase graded B or better.",
    bg: ["agency", "studio"],
    bgAfter: ["agency", "agency"],
    effects: [
      { money: 40, rule: "Check the May evaluation: group average B or better plays investorHappy, below B plays investorUpset." },
      { all: { mood: 6 }, rule: "No money and no later check." },
    ],
  },
  investorSmall: {
    date: "2023-02-15",
    condition: "December showcase graded C or D, or never held. Instead of `investor`.",
    bg: ["agency", "studio"],
    bgAfter: ["studio", "agency"],
    effects: [
      { money: -2, all: { attrs: { vocal: 2 } } },
      { all: { energy: -6, attrs: { charisma: 2 } } },
    ],
  },
  teacherOffer: {
    date: "2023-03-20",
    condition: "At least one teacher hired. {teacher} is the one with the highest level.",
    bg: ["street", "street", "agency"],
    bgAfter: ["agency", "studio"],
    effects: [
      { rule: "The teacher goes up 1 level and the salary goes up by ₩2 mi per month (double)." },
      { all: { mood: -4 }, rule: "The teacher leaves; that role can't be hired for 10 days (the same person may come back)." },
    ],
  },
  blossoms: {
    date: "2023-04-02",
    bg: ["river", "studio"],
    bgAfter: ["river", "studio"],
    effects: [
      { all: { mood: 10 }, harmony: 6, skipDay: "all" },
      { all: { mood: -5, attrs: { current: 1.5 } } },
    ],
  },
  videoDiary: {
    date: "2023-05-08",
    bg: ["agency"],
    effects: [
      { hype: 10, fans: 60, all: { energy: -10 } },
      { all: { energy: 8, mood: -3 } },
    ],
  },
  investorHappy: {
    date: "2023-06-02",
    condition: "Money accepted in `investor` and the May average was B or better.",
    bg: ["agency"],
    outcome: { money: 15, fame: 5 },
  },
  investorUpset: {
    date: "2023-06-02",
    condition: "Money accepted in `investor` and the May average was below B.",
    bg: ["agency"],
    outcome: { money: -20, fame: -8 },
  },
  summerFair: {
    date: "2023-06-24",
    bg: ["agency"],
    bgAfter: ["fair", "fair"],
    effects: [
      { fans: 90, fame: 3, harmony: 6, all: { energy: -15 } },
      { money: -1, all: { mood: 6, attrs: { variety: 2 } } },
    ],
  },
  airConditioning: {
    date: "2023-07-20",
    bg: ["studio"],
    effects: [
      { money: -8, all: { mood: 5 } },
      { harmony: 3, rule: "Training gives 30% less for 7 days." },
    ],
  },
  moonveil: {
    date: "2023-08-19",
    bg: ["agency"],
    bgAfter: ["radio", "studio"],
    effects: [
      { fame: 8, fans: 50, all: { energy: -10 }, skipDay: "all" },
      { fame: -2, harmony: 5, all: { attrs: { vocal: 2 } } },
    ],
  },
  noctyra: {
    date: "2023-09-12",
    condition: "Always. The song decides the version: text getNoctyra, effects NOCTYRA_BY_SONG, places NOCTYRA_BG. What is here is the case `recording`.",
    // "office" is Vanta's: Baek Jinho calls from there.
    bg: ["office", "agency", "office", "office", "agency"],
    bgAfter: ["studio", "garage"],
    effects: [
      { money: -15, fame: 3, rule: "The pre-debut song keeps its date." },
      { rule: "The pre-debut song is delayed 14 days and gets 4 more points when it comes out." },
    ],
  },
  lineupFear: {
    date: "2023-10-14",
    condition: "{n}: lowest mood among the trainees ranked 5th or lower in the last evaluation.",
    bg: ["stairs"],
    bgAfter: ["stairs", "studio"],
    effects: [
      { t: { mood: 18, energy: -10 }, harmony: 3 },
      { t: { energy: -8, attrs: { weakest: 3 } } },
    ],
  },
  finalEvaluation: {
    date: "2023-11-26",
    condition: "All Fase 1 goals met on 26 Nov 2023. Before the final evaluation; the lineup screen comes after it.",
    bg: ["hall"],
    effects: FINAL_EFFECTS,
  },
  finalEvaluationLate: {
    date: "2023-12-31",
    condition: "Goals met in a later month, after finalPostponed. Instead of finalEvaluation.",
    bg: ["hall"],
    effects: FINAL_EFFECTS,
  },
  finalPassed: {
    date: "2023-11-26",
    condition: "Final average B or better and lineup confirmed on 26 Nov 2023. Ends the Fase.",
    bg: ["hall", "hall", "hall", "phone"],
  },
  finalPassedLate: {
    date: "2023-12-31",
    condition: "Same as finalPassed, in a later month.",
    bg: ["hall", "hall", "hall", "agency"],
  },
  finalPostponed: {
    date: "2023-11-26",
    condition: "A goal is missing or the final average was below B. Repeats on the last day of each month until it passes.",
    bg: ["hall"],
    bgAfter: ["studio", "agency"],
    repeats: true,
    effects: [
      { all: { mood: -6 }, rule: "+20% training for 30 days." },
      { all: { energy: 15, mood: 8 }, rule: "Nobody trains for 2 days." },
    ],
  },
  ...BM1_SCENES,
};

/** Why the final evaluation was postponed: goes into {reason}. Pick the first that applies. */
export type PostponedReason = "team" | "evals" | "videos" | "song" | "grade";

const REASONS: Record<Locale, Record<PostponedReason, string>> = {
  "pt-BR": {
    team: "Um grupo de sete precisa de sete, e aqui ainda falta gente.",
    evals: "Elas passaram por poucas avaliações. Palco grande não perdoa pressa.",
    videos: "O público ainda não conhece todas. Falta vídeo de apresentação.",
    song: "A nossa música ainda não saiu. Ninguém estreia cantarolando.",
    grade: "A média ainda não chegou em B. O público não dá desconto, e a gente também não.",
  },
  en: {
    team: "A group of seven needs seven, and we're still short.",
    evals: "They haven't been through enough evaluations. Big stages don't forgive a rush.",
    videos: "People haven't met all of them yet. We're missing introduction videos.",
    song: "Our song isn't out yet. Nobody debuts humming.",
    grade: "The average isn't a B yet. The audience won't round it up, and neither will we.",
  },
};

const PT_FINAL_CHOICES: [SceneChoice, SceneChoice] = [
  {
    label: "Falar com o coração",
    hint: "+10 humor para todas · −5 energia para todas (emoção cansa)",
    after: [
      [
        ["narrator", "Você lembra a primeira audição e a única sala que funcionava. Alguém funga. Alguém ri. Todas se levantam."],
        ["t", "Eu tava maquiada até você começar a falar."],
      ],
      [
        ["narrator", "Você começa uma frase bonita e esquece o final. {n} termina por você, e ficou melhor assim."],
        ["t", "É que você já falou essa frase umas cem vezes. Sem perceber. Todo dia."],
      ],
      [
        ["narrator", "Você diz o nome de cada uma e uma coisa que só você viu. Ninguém olha pro chão."],
        ["o", "Eu achava que ninguém tinha visto aquilo."],
        ["mentor", "Sempre tem alguém vendo. Subam."],
      ],
    ],
  },
  {
    label: "Um minuto de silêncio",
    hint: "+10 energia para todas · −5 humor para todas (o silêncio também pesa)",
    after: [
      [
        ["narrator", "Dá pra ouvir a caixa de som zumbindo. Uma por uma, elas abrem os olhos."],
        ["t", "Pronta."],
      ],
      [
        ["narrator", "Um minuto inteiro. Lá pelos quarenta segundos, uma barriga ronca. Todas fingem que não ouviram."],
        ["t", "Fui eu. Podem abrir a cortina."],
      ],
      [
        ["narrator", "Ninguém fala. {n} estende a mão pro lado, sem olhar. Quando o minuto acaba, é uma corrente."],
        ["mentor", "Agora soltem. No palco vocês vão precisar das mãos."],
      ],
    ],
  },
];

/** Vanta takes our time in the studio. The song decides what was booked there: see NOCTYRA_BY_SONG. */
const ptNoctyra = (call: string, choices: [SceneChoice, SceneChoice]): SceneText => ({
  title: "NOCTYRA",
  lines: [
    ["news", "A Vanta Entertainment anuncia NOCTYRA, seu novo girl group. O debut está marcado para o inverno."],
    ["narrator", call],
    ["rival", "Um mal-entendido. Elas precisavam do mesmo dia, e nós pagamos melhor."],
    ["rival", "Mas eu sou razoável. Cubra o valor e o horário volta a ser seu."],
    ["mentor", "Ele nunca rouba. Só compra o que já estava na sua mão."],
  ],
  choices,
});
const PT_NOCTYRA: Record<NoctyraCase, SceneText> = {
  none: ptNoctyra("Dez minutos depois, liga o estúdio de mixagem: a vaga guardada pra nossa primeira música agora é da NOCTYRA.", [
    {
      label: "Cobrir o valor",
      hint: "+3 fama, e a nossa gravação vai levar 5 dias a menos · −₩15 mi",
      after: [[
        ["rival", "Pagamento em dia. Admirável."],
        ["narrator", "O técnico mostra a sala. {n} testa o microfone com a única letra que tem no bolso: a lista do mercado."],
        ["t", "Cebola, alho, detergenteee..."],
        ["mentor", "Guarda esse agudo. A letra a gente arruma."],
      ]],
    },
    {
      label: "Ceder e remarcar",
      hint: "A nossa gravação vai custar 20% menos · e levar 14 dias a mais",
      after: [[
        ["mentor", "Conheço uma engenheira de som que saiu da Vanta. Trabalha de madrugada e cobra barato de quem o Baek irrita."],
        ["narrator", "O endereço é uma garagem. Caixa de ovo na parede, um microfone só, e ela já guardou o nosso lugar na fila."],
        ["t", "Tem cheiro de gasolina. É aqui que a gente vai ficar famosa."],
      ]],
    },
  ]),
  recording: ptNoctyra("Dez minutos depois, liga o estúdio de mixagem: o horário da nossa música agora é da NOCTYRA.", [
    {
      label: "Cobrir o valor",
      hint: "+3 fama, e a nossa música mantém a data · −₩15 mi",
      after: [[
        ["rival", "Pagamento em dia. Admirável. Boa mixagem."],
        ["narrator", "O técnico ouve a nossa música duas vezes. Na segunda, tira o fone e pergunta quem são elas."],
        ["t", "Eu travei. Falei “{agency}”, fiz uma reverência e dei com a testa no vidro."],
      ]],
    },
    {
      label: "Ceder e remarcar",
      hint: "+4 pontos na nota do lançamento · a música atrasa 14 dias",
      after: [[
        ["mentor", "Conheço uma engenheira de som que saiu da Vanta. Trabalha de madrugada, numa garagem, e não tem pressa."],
        ["narrator", "Caixa de ovo na parede. Ela ouve a nossa música de olhos fechados e muda um detalhe só. Muda tudo."],
        ["t", "Tem cheiro de gasolina e parece mágica. É aqui que a gente vai ficar famosa."],
      ]],
    },
  ]),
  out: ptNoctyra("Dez minutos depois, liga o estúdio das sessões ao vivo: o horário em que a gente ia cantar agora é da NOCTYRA.", [
    {
      label: "Cobrir o valor",
      hint: "+3 fama, +10 expectativa · −₩15 mi",
      after: [[
        ["rival", "Pagamento em dia. Admirável. Boa sessão."],
        ["narrator", "Ao vivo, sem segunda chance. No último refrão, o técnico larga os botões e canta junto."],
        ["t", "Perguntaram quem a gente era. Eu falei “{agency}”, fiz uma reverência e dei com a testa no microfone."],
      ]],
    },
    {
      label: "Ceder e cantar em casa",
      hint: "+5 harmonia · −5 expectativa (a sessão ao vivo fica pra outro dia)",
      after: [[
        ["narrator", "Na hora que era nossa, elas cantam na cozinha. Colher de pau, tampa de panela, vizinho na janela."],
        ["o", "Foi a nossa melhor versão. Alguém gravou?"],
        ["mentor", "Eu. Está sem foco, sem luz e com o meu dedo na frente. Vou guardar pra sempre."],
      ]],
    },
  ]),
};

const pt: Record<Phase1SceneId, SceneText> = {
  newYear: {
    title: "Feliz ano novo",
    lines: [
      ["narrator", "Seul, 1º de janeiro de 2023. Meia-noite e cinco. Ninguém foi dormir."],
      ["news", "A YG Entertainment publica o primeiro vídeo do seu novo girl group e revela o nome: BABYMONSTER. São sete integrantes."],
      ["narrator", "Na TV do escritório, sete garotas ensaiam. No sofá, as nossas esquecem o macarrão esfriando."],
      ["t", "A gente também tem sete. Sete rachaduras no espelho."],
      ["mentor", "A corrida começou. Em um ano, quero as nossas sete num palco."],
      ["mentor", "E corrida longa se ganha com rotina: avaliação todo fim de mês, prédio em ordem e gente boa na equipe."],
      ["mentor", "Daqui a umas horas nasce o primeiro sol do ano. Dizem que dá sorte. O que a gente faz com elas?"],
    ],
    choices: [
      {
        label: "Ver o sol nascer",
        hint: "+8 humor para todas, +4 harmonia · −10 energia para todas",
        after: [[
          ["narrator", "Quase oito da manhã, no alto do parque, com um vento de cortar. O sol aparece e ninguém lembra de filmar."],
          ["t", "Fiz sete pedidos. Um pra cada vaga."],
          ["mentor", "Gastou todos na mesma coisa. Gostei."],
        ]],
      },
      {
        label: "Cama. Amanhã tem treino",
        hint: "+12 energia para todas · −3 humor para todas",
        after: [[
          ["narrator", "As luzes se apagam uma a uma. No corredor, ainda dá pra ouvir alguém cantarolando."],
          ["t", "Eu tô dormindo! Tô cantando dormindo!"],
          ["mentor", "É, o ano começou bem."],
        ]],
      },
    ],
  },
  firstEvaluation: {
    title: "A banca",
    lines: [
      ["narrator", "Último dia do mês. O salão do bairro, o mesmo da primeira audição. Uma mesa, quatro cadeiras."],
      ["mentor", "A nossa primeira avaliação. Aqui ninguém é cortada. Mas ninguém sai sem ouvir a verdade."],
      ["vocal", "Oi, meninas. Eu escuto o ar antes da nota. Então, antes de tudo: respirem."],
      ["dance", "Eu conto até oito. Vocês também. É o suficiente pra gente conversar."],
      ["rap", "E eu vim pela energia, time! Esqueceu a letra? Inventa outra. Mas rima."],
      ["narrator", "{n} levanta a mão, como na escola."],
      ["t", "Os comentários vão ser na frente de todo mundo?"],
    ],
    choices: [
      {
        label: "Sim, todas aprendem",
        hint: "+1 no ponto mais fraco de cada uma · −3 humor para todas",
        after: [[
          ["narrator", "Cada comentário vira aula pra sala inteira. No terceiro, todo mundo já está anotando."],
          ["t", "Eu ia errar igualzinho a ela. Agora não vou mais."],
          ["dance", "Viram? Uma bronca só, e serviu pra todas."],
        ]],
      },
      {
        label: "Não, uma de cada vez",
        hint: "+5 humor para todas · −4 energia para todas (a conversa vai até tarde)",
        after: [[
          ["narrator", "Uma por vez, porta fechada, chá na mesa. A última conversa termina quase às onze."],
          ["t", "Chorei um pouquinho. Mas foi daqueles choros que arrumam a casa."],
          ["vocal", "Amanhã elas começam uma hora mais tarde. Eu insisto."],
        ]],
      },
    ],
  },
  investor: {
    title: "A gravata-borboleta",
    guest: "Pyo Gwangsik",
    lines: [
      ["narrator", "Fevereiro. Um senhor de gravata-borboleta entra, bate na parede do corredor com os nós dos dedos e escuta."],
      ["guest", "Oca. Seol, você jurou que esta parede era acústica."],
      ["mentor", "Este é o Gwangsik. Ele tinha uma loja de guitarras. Hoje investe em gente teimosa."],
      ["guest", "Eu vi o showcase de dezembro. As meninas são boas. O prédio, nem tanto."],
      ["guest", "Eu ajudo a pagar a próxima reforma. Em troca, na avaliação de maio, quero a média do grupo em B ou mais."],
      ["mentor", "Dinheiro com prazo é dinheiro com despertador. Quem decide é você."],
    ],
    choices: [
      {
        label: "Aceitar o dinheiro",
        hint: "+₩40 mi agora · se a média de maio ficar abaixo de B, ele cobra (−₩20 mi, −8 fama)",
        after: [[
          ["guest", "Ótimo. Volto depois de maio, com a mesma gravata e mais exigente."],
          ["t", "Ele deixou uma palheta de guitarra na mesa. É tipo um contrato?"],
          ["mentor", "É tipo um lembrete."],
        ]],
      },
      {
        label: "Agradecer e recusar",
        hint: "+6 humor para todas, sem cobrança · a reforma sai toda do nosso caixa",
        after: [[
          ["guest", "Faz vinte anos que ninguém me diz não com tanta educação. Gostei."],
          ["narrator", "No dormitório, a notícia corre: a casa continua sendo só nossa."],
          ["t", "Então a parede oca também é só nossa?"],
        ]],
      },
    ],
  },
  investorSmall: {
    title: "A gravata-borboleta",
    guest: "Pyo Gwangsik",
    lines: [
      ["narrator", "Fevereiro. Um senhor de gravata-borboleta entra, bate na parede do corredor com os nós dos dedos e escuta."],
      ["guest", "Oca. Seol, você jurou que esta parede era acústica."],
      ["mentor", "Este é o Gwangsik. Ele tinha uma loja de guitarras. Hoje investe em gente teimosa."],
      ["guest", "O que eu ouvi delas até agora tem mais vontade do que fôlego. Dinheiro, eu ainda não coloco aqui."],
      ["guest", "Mas tenho uma mesa de som parada na garagem e uma tarde livre. Pode escolher uma."],
    ],
    choices: [
      {
        label: "A mesa de som",
        hint: "+2 vocal para todas · −₩2 mi (frete e conserto)",
        after: [[
          ["narrator", "A mesa chega num caminhão de verduras, com cheiro de cebolinha. Liga de primeira."],
          ["t", "Minha voz ficou com gosto de sopa!"],
          ["mentor", "Essa mesa já ouviu muita gente boa começar. Tratem bem dela."],
        ]],
      },
      {
        label: "A tarde livre",
        hint: "+2 carisma para todas · −6 energia para todas (ele fala muito)",
        after: [[
          ["guest", "Regra número um: ninguém compra uma música de quem olha pro chão."],
          ["narrator", "Quatro horas e onze histórias depois, todas sabem vender uma guitarra, um grupo e um café ruim."],
          ["t", "Eu venderia uma parede oca pra ele agora."],
        ]],
      },
    ],
  },
  teacherOffer: {
    title: "O dobro",
    lines: [
      ["narrator", "Março. O carro preto voltou. Desta vez, Baek Jinho não veio falar de trainees."],
      ["rival", "Bons professores são raros. Ofereci o dobro do salário para {teacher}. Nada pessoal."],
      ["narrator", "{teacher} aparece na porta, sem saber onde pôr as mãos."],
      ["teacher", "Eu não disse que sim. Só queria que você soubesse por mim."],
      ["mentor", "Quem avisa antes de sair ainda está com um pé aqui dentro."],
    ],
    choices: [
      {
        label: "Cobrir a oferta",
        hint: "{teacher} fica e sobe 1 nível · +₩2 mi de salário todo mês",
        after: [[
          ["teacher", "Então está decidido. Amanhã, oito em ponto. Avisa as meninas que eu acordei com ideias."],
          ["rival", "Um gasto e tanto, para um estúdio deste tamanho."],
          ["mentor", "Aqui a gente só paga caro pelo que vale."],
        ]],
      },
      {
        label: "Deixar ir",
        hint: "Economiza o salário · 10 dias sem contratar para essa matéria, −4 humor para todas",
        after: [[
          ["teacher", "Deixei um caderno pra cada uma. Com anotações. Muitas anotações."],
          ["narrator", "As meninas fazem fila pra se despedir. Ninguém acerta o tamanho do abraço."],
          ["mentor", "A porta fica aberta. Gente boa conhece o caminho de volta."],
        ]],
      },
    ],
  },
  blossoms: {
    title: "Pétalas na sala de dança",
    lines: [
      ["narrator", "Abril. As cerejeiras do bairro combinaram de florir todas na mesma semana."],
      ["t", "{m}! Tem pétala entrando pela janela da sala de dança!"],
      ["narrator", "Na porta da sala apareceu uma placa: “CHÃO ESCORREGADIO. NÃO ENSAIE.” A letra é da {o}."],
      ["o", "Eu não faço as regras. Quem faz é a placa."],
      ["mentor", "Dura uma semana. A primavera é pior que artista: chega atrasada e sai mais cedo."],
    ],
    choices: [
      {
        label: "Passeio do grupo",
        hint: "+10 humor para todas, +6 harmonia · ninguém treina hoje",
        after: [[
          ["narrator", "Kimbap, toalha xadrez, beira do rio. {n} cochila com uma pétala no nariz e ninguém avisa."],
          ["t", "Por que vocês tão rindo? ...Tem alguma coisa na minha cara?"],
          ["mentor", "Guardem essa foto. Quando perguntarem como tudo começou, mostrem o nariz dela."],
        ]],
      },
      {
        label: "Treino de janela aberta",
        hint: "+1,5 no treino atual de cada uma · −5 humor para todas",
        after: [[
          ["narrator", "O refrão sai limpo às quatro da tarde. Lá fora, umas crianças passam cantando."],
          ["mentor", "Agora, sim. Podem ir na janela. Cinco minutos."],
          ["t", "Cinco minutos de primavera. Vou usar até o último segundo."],
        ]],
      },
    ],
  },
  videoDiary: {
    title: "A filmadora da Han Seol",
    lines: [
      ["narrator", "Maio. Han Seol coloca em cima da mesa uma filmadora do tamanho de um tijolo."],
      ["mentor", "Achei. Tem vinte anos e ainda liga. Mais do que eu posso dizer do elevador."],
      ["mentor", "Ninguém torce por um nome numa lista. As pessoas torcem por quem elas conhecem."],
      ["mentor", "E se as meninas filmassem os dias delas? Um diário em vídeo, sem roteiro."],
      ["t", "Tipo... com o cabelo desse jeito?"],
      ["o", "Principalmente com o cabelo desse jeito."],
    ],
    choices: [
      {
        label: "Gravar o diário",
        hint: "+10 expectativa, +60 fãs · −10 energia para todas",
        after: [[
          ["narrator", "Episódio 1: {n} ensina a fazer arroz. Episódio 2: {n} ensina a tirar fumaça da cozinha."],
          ["t", "Duas mil pessoas viram o meu arroz."],
          ["mentor", "E as duas mil querem saber o que você vai queimar amanhã."],
        ]],
      },
      {
        label: "Proteger a rotina",
        hint: "+8 energia para todas · −3 humor para todas (elas já tinham escolhido o ângulo)",
        after: [[
          ["t", "Tudo bem... A gente filma quando tiver mais coisa pra mostrar."],
          ["narrator", "A filmadora fica na estante, apontada pra porta. Esperando."],
          ["mentor", "Ela esperou vinte anos. Espera mais um pouco."],
        ]],
      },
    ],
  },
  investorHappy: {
    title: "A gravata voltou",
    guest: "Pyo Gwangsik",
    lines: [
      ["guest", "Li as notas de maio duas vezes. Na segunda, foi só por prazer."],
      ["mentor", "Pode dizer, Gwangsik. Eu espero."],
      ["guest", "Você tinha razão, Seol. Pronto. Deixei um extra no envelope: é pro que vocês acharem bonito."],
      ["t", "Ele sorriu! A gravata mexeu!"],
    ],
    outcome: "+₩15 mi, +5 fama",
  },
  investorUpset: {
    title: "A gravata voltou",
    guest: "Pyo Gwangsik",
    lines: [
      ["guest", "Trato é trato. A média de maio não chegou em B."],
      ["guest", "Levo metade do dinheiro de volta. Eu vou ter que contar por aí, e vai doer mais em mim."],
      ["mentor", "Vai nada. Mas foi justo."],
      ["t", "A palheta de fevereiro continua em cima da mesa. Ele viu e não levou."],
      ["guest", "Seol, eu não vim fechar a porta. Me chama pro próximo palco. Eu pago o ingresso."],
    ],
    outcome: "−₩20 mi, −8 fama",
  },
  summerFair: {
    title: "O cachê é uma melancia",
    guest: "Dona Ryu",
    lines: [
      ["narrator", "Junho. A presidente da associação do bairro chega com uma melancia e um pedido."],
      ["guest", "Vocês fizeram a primeira audição no nosso salão. Agora a festa de verão precisa de alguém no palco."],
      ["guest", "O cantor cancelou. Vai chover. E o cachê é esta melancia."],
      ["t", "Pela melancia, eu topo."],
      ["mentor", "Tem palco que a gente faz pra crescer. E tem palco que a gente faz pra agradecer."],
    ],
    choices: [
      {
        label: "Subir, faça chuva ou sol",
        hint: "+90 fãs, +3 fama, +6 harmonia · −15 energia para todas",
        after: [[
          ["narrator", "A chuva cai no segundo refrão. Ninguém vai embora: quarenta guarda-chuvas balançam no tempo."],
          ["o", "Eu escorreguei e fingi que era coreografia."],
          ["guest", "A fila da frente copiou. Agora é coreografia."],
        ]],
      },
      {
        label: "Ajudar nos bastidores",
        hint: "+6 humor e +2 variedades para todas · −₩1 mi (a tenda é por nossa conta), sem fãs novos",
        after: [[
          ["narrator", "Elas montam a tenda, servem chá e comandam o bingo. {n} vira a voz oficial do bingo."],
          ["t", "Vinte e dois, dois patinhos na lagoa! ...Me empolguei?"],
          ["guest", "Muito. Ano que vem você volta. Já anotei."],
        ]],
      },
    ],
  },
  airConditioning: {
    title: "O dia mais quente",
    lines: [
      ["narrator", "Julho. Trinta e quatro graus. Às duas da tarde, o ar-condicionado do prédio tosse, treme e desiste."],
      ["o", "O refrão derreteu."],
      ["t", "O espelho tá suando. O ESPELHO."],
      ["mentor", "Esse aparelho é mais velho que vocês. Pedi que ele aguentasse até setembro. Ele tentou."],
    ],
    choices: [
      {
        label: "Consertar hoje mesmo",
        hint: "+5 humor para todas, treino normal · −₩8 mi (técnico de urgência)",
        after: [[
          ["narrator", "O técnico sai às sete. A agência inteira está parada na frente do vento, de olhos fechados."],
          ["t", "Eu nunca tinha amado uma máquina."],
          ["mentor", "O técnico levou um autógrafo de cada uma. Disse que é investimento."],
        ]],
      },
      {
        label: "Treinar cedo e à noite",
        hint: "Custo zero, +3 harmonia · o treino rende 30% menos por 7 dias",
        after: [[
          ["narrator", "Ensaio às seis da manhã e às nove da noite. No meio, sombra, picolé e segredos trocados."],
          ["o", "Descobri que eu existo às seis da manhã. Não gostei, mas descobri."],
          ["mentor", "Às seis vocês falam menos. Pensei em deixar assim pra sempre."],
          ["t", "NÃO."],
        ]],
      },
    ],
  },
  moonveil: {
    title: "Moonveil, ensaio 3",
    lines: [
      ["narrator", "Agosto. Na última gaveta do escritório, {n} acha uma fita cassete: “Moonveil, ensaio 3”."],
      ["t", "É você cantando? Han Seol... Você era MUITO boa."],
      ["mentor", "Era. Até a noite em que esqueci a letra ao vivo e saí do palco. Nunca mais cantei essa música."],
      ["mentor", "Agora a Rádio Mapo quer que eu cante no aniversário do grupo. Eu ia dizer que não."],
      ["t", "Mas você vive falando de segunda chance."],
      ["mentor", "...Eu falo demais."],
    ],
    choices: [
      {
        label: "Cantar ao vivo, juntas",
        hint: "+8 fama, +50 fãs · −10 energia para todas, ninguém treina hoje",
        after: [[
          ["narrator", "No ar, ela chega no verso em que parou vinte anos atrás. As meninas seguram o coro. Ela continua."],
          ["t", "O locutor tá chorando. Pode chorar no rádio?"],
          ["mentor", "A letra estava lá o tempo todo. O que faltava era companhia."],
        ]],
      },
      {
        label: "Cantar só pra nós",
        hint: "+2 vocal para todas, +5 harmonia · −2 fama (a rádio ficou sem convidada)",
        after: [[
          ["narrator", "Luz baixa, porta fechada. Ela canta a música inteira, uma vez só."],
          ["t", "Ninguém filmou, né?"],
          ["o", "Ninguém. Essa é nossa."],
          ["mentor", "Agora vocês sabem a segunda voz. Um dia vão me agradecer."],
        ]],
      },
    ],
  },
  noctyra: PT_NOCTYRA.recording,
  lineupFear: {
    title: "O terceiro degrau",
    lines: [
      ["narrator", "Outubro. Onze da noite, escada dos fundos. {n} está sentada no terceiro degrau, de fone, sem música."],
      ["t", "E se eu não for boa o bastante pra ser uma das sete?"],
      ["t", "Não precisa dizer que vai dar certo. Eu só queria falar isso em voz alta."],
      ["narrator", "Você se senta no degrau de baixo. Lá em cima, a luz da Han Seol ainda está acesa."],
    ],
    choices: [
      {
        label: "Ficar e conversar",
        hint: "+18 humor para ela, +3 harmonia · −10 energia para ela (a conversa vai longe)",
        after: [[
          ["narrator", "Vocês falam de medo, de sopa e dos piores nomes de grupo possíveis. À meia-noite, ela está rindo."],
          ["t", "Se eu ficar na reserva, eu continuo aqui. Mas eu vou fazer você pensar MUITO antes de escolher."],
        ]],
      },
      {
        label: "Chamar a Han Seol",
        hint: "+3 no ponto mais fraco dela · −8 energia para ela (treino até meia-noite)",
        after: [[
          ["mentor", "Medo tem força. Vamos gastar essa força na parte mais difícil."],
          ["narrator", "O mesmo trecho, vinte vezes. Na última, nada treme."],
          ["t", "Eu ainda tô com medo. Mas agora eu tô com medo e no tempo certo."],
        ]],
      },
    ],
  },
  finalEvaluation: {
    title: "Avaliação final",
    lines: [
      ["narrator", "26 de novembro de 2023. O salão do bairro outra vez. Hoje não sobrou cadeira."],
      ["news", "Contagem regressiva: à meia-noite, o BABYMONSTER estreia com BATTER UP."],
      ["mentor", "Na primeira vez que vocês pisaram aqui, eu ouvia os joelhos batendo. Hoje eu só quero ouvir música."],
      ["vocal", "Respirem."],
      ["dance", "Cinco, seis, sete, oito."],
      ["rap", "E divirtam-se, time. É uma ordem."],
      ["mentor", "Depois da última nota, você escolhe as sete. Quer dizer alguma coisa antes?"],
    ],
    choices: PT_FINAL_CHOICES,
  },
  finalEvaluationLate: {
    title: "Avaliação final",
    lines: [
      ["narrator", "O salão do bairro outra vez. As mesmas cadeiras, e nenhuma sobrando."],
      ["mentor", "Vocês esperaram mais do que queriam. Dá pra ouvir isso na voz de vocês, e ficou bonito."],
      ["vocal", "Respirem."],
      ["dance", "Cinco, seis, sete, oito."],
      ["rap", "E divirtam-se, time. É uma ordem."],
      ["mentor", "Depois da última nota, você escolhe as sete. Quer dizer alguma coisa antes?"],
    ],
    choices: PT_FINAL_CHOICES,
  },
  finalPassed: {
    title: "As nossas sete",
    lines: [
      ["mentor", "São vocês. Olhem pro lado: é com elas que vocês vão estar quando a luz acender."],
      ["mentor", "E escutem bem: nesta casa, reserva não é sobra. É o começo do próximo grupo."],
      ["mentor", "Agora anotem: {date}. É o dia do nosso debut."],
      ["narrator", "Meia-noite. Na TV do escritório, o BABYMONSTER acaba de estrear. Ninguém pisca."],
      ["o", "Elas conseguiram."],
      ["t", "A próxima é a gente."],
    ],
  },
  finalPassedLate: {
    title: "As nossas sete",
    lines: [
      ["mentor", "São vocês. Olhem pro lado: é com elas que vocês vão estar quando a luz acender."],
      ["mentor", "E escutem bem: nesta casa, reserva não é sobra. É o começo do próximo grupo."],
      ["mentor", "Agora anotem: {date}. É o dia do nosso debut."],
      ["narrator", "No quadro do escritório, alguém apaga “ainda não” e escreve a data. Com caneta permanente."],
      ["t", "Agora não dá mais pra apagar. Que bom."],
    ],
  },
  finalPostponed: {
    title: "Ainda não",
    lines: [
      ["narrator", "O salão fica em silêncio. Han Seol fecha a agenda devagar, com o dedo marcando a página."],
      ["mentor", "{reason}"],
      ["mentor", "Então as sete ficam pro fim do mês que vem. Adiar não é desistir: fruta verde ninguém colhe."],
      ["t", "Quer dizer que a gente tem mais um mês?"],
    ],
    choices: [
      {
        label: "Um mês de intensivo",
        hint: "+20% no treino por 30 dias · −6 humor para todas",
        after: [
          [["dance", "Sala aberta às sete. Quem chegar às seis e meia ganha o meu respeito."], ["t", "E quem chegar às oito?"], ["dance", "Ganha abdominal."]],
          [["narrator", "Um calendário novo aparece na parede. Cada dia tem uma meta, e cada meta tem um desenho feito por {n}."], ["t", "Hoje a meta é um sapo. O sapo é difícil."]],
          [["vocal", "Intensivo não é gritar mais. É ouvir melhor."], ["narrator", "No fim da semana, elas cantam o refrão de costas umas pras outras. Entram juntas."]],
          [["t", "Contei: são quase trinta refrões por dia."], ["mentor", "Então faltam uns novecentos. Bebam água."]],
          [["rap", "Mês de intensivo, time! Quem reclamar rimando, eu perdoo."], ["o", "Tô sem ar, sem lugar, sem jantar."], ["rap", "...Perdoada."]],
        ],
      },
      {
        label: "Primeiro, respirar",
        hint: "+15 energia e +8 humor para todas · ninguém treina por 2 dias",
        after: [
          [["narrator", "Dois dias sem música. No primeiro, todo mundo dorme. No segundo, alguém começa a dançar lavando a louça."], ["mentor", "Pronto. Voltou."]],
          [["t", "A gente passou a tarde no jjimjilbang, de toalha na cabeça. Meu ombro desceu uns cinco centímetros."], ["vocal", "Era o ombro que estava segurando a sua voz."]],
          [["narrator", "Elas passam a tarde vendo o vídeo da primeira avaliação. Riem. Depois ficam quietas."], ["o", "A gente melhorou demais, né?"]],
          [["mentor", "Fiz sopa pra um batalhão. Ninguém fala de nota na mesa."], ["t", "Pode falar de sobremesa?"], ["mentor", "Deve."]],
          [["narrator", "Um dia de cinema, um dia de nada. No terceiro, {n} é a primeira a chegar na sala."], ["t", "Senti falta. Não conta pra ninguém."]],
        ],
      },
    ],
  },
  ...BM1_TEXTS["pt-BR"],
};

const EN_FINAL_CHOICES: [SceneChoice, SceneChoice] = [
  {
    label: "Speak from the heart",
    hint: "+10 mood for all · −5 energy for all (feelings are tiring)",
    after: [
      [
        ["narrator", "You bring up the first audition and the only room that worked. Someone sniffles. Someone laughs. They all stand."],
        ["t", "My makeup was fine until you started talking."],
      ],
      [
        ["narrator", "You start a beautiful sentence and forget how it ends. {n} finishes it for you. Hers is better."],
        ["t", "You've said it about a hundred times. You just never noticed. Every single day."],
      ],
      [
        ["narrator", "You say each name, and one thing only you ever saw. Nobody looks at the floor."],
        ["o", "I thought nobody had seen that."],
        ["mentor", "Somebody's always watching. Up you go."],
      ],
    ],
  },
  {
    label: "One minute of silence",
    hint: "+10 energy for all · −5 mood for all (silence is heavy too)",
    after: [
      [
        ["narrator", "You can hear the speaker humming. One by one, they open their eyes."],
        ["t", "Ready."],
      ],
      [
        ["narrator", "One whole minute. Around second forty, a stomach growls. Everyone pretends they didn't hear it."],
        ["t", "That was me. You can open the curtain."],
      ],
      [
        ["narrator", "Nobody speaks. {n} reaches out to the side without looking. By the end of the minute, it's a chain."],
        ["mentor", "Now let go. You're going to need those hands on stage."],
      ],
    ],
  },
];

const enNoctyra = (call: string, choices: [SceneChoice, SceneChoice]): SceneText => ({
  title: "NOCTYRA",
  lines: [
    ["news", "Vanta Entertainment announces NOCTYRA, its new girl group. The debut is set for this winter."],
    ["narrator", call],
    ["rival", "A misunderstanding. They needed the same day, and we pay better."],
    ["rival", "But I'm a reasonable man. Match the price and the slot is yours again."],
    ["mentor", "He never steals. He just buys whatever was already in your hand."],
  ],
  choices,
});
const EN_NOCTYRA: Record<NoctyraCase, SceneText> = {
  none: enNoctyra("Ten minutes later the mixing studio calls: the slot they were saving for our first song now belongs to NOCTYRA.", [
    {
      label: "Match the price",
      hint: "+3 fame, and our recording will take 5 days less · −₩15M",
      after: [[
        ["rival", "Paid on time. Admirable."],
        ["narrator", "The engineer shows them the room. {n} tests the mic with the only lyrics in her pocket: the grocery list."],
        ["t", "Onions, garlic, dish soooap..."],
        ["mentor", "Hold on to that high note. We'll find you the words."],
      ]],
    },
    {
      label: "Give it up, rebook",
      hint: "Our recording will cost 20% less · and take 14 days longer",
      after: [[
        ["mentor", "I know a sound engineer who left Vanta. She works nights and gives a discount to anyone Baek annoys."],
        ["narrator", "The address is a garage. Egg cartons on the wall, a single mic, and our name already on her waiting list."],
        ["t", "It smells like gasoline. This is where we get famous."],
      ]],
    },
  ]),
  recording: enNoctyra("Ten minutes later the mixing studio calls: the slot for our song now belongs to NOCTYRA.", [
    {
      label: "Match the price",
      hint: "+3 fame, and our song stays on schedule · −₩15M",
      after: [[
        ["rival", "Paid on time. Admirable. Enjoy your session."],
        ["narrator", "The engineer plays our song twice. The second time, he takes off his headphones and asks who they are."],
        ["t", "I froze. I said “{agency}”, bowed, and hit my forehead on the glass."],
      ]],
    },
    {
      label: "Give it up, rebook",
      hint: "+4 points on the song's release score · the song is delayed 14 days",
      after: [[
        ["mentor", "I know a sound engineer who left Vanta. She works nights, in a garage, and she's never in a hurry."],
        ["narrator", "Egg cartons on the wall. She plays our song with her eyes closed and changes one tiny thing. It changes everything."],
        ["t", "It smells like gasoline and it feels like magic. This is where we get famous."],
      ]],
    },
  ]),
  out: enNoctyra("Ten minutes later the live session studio calls: the slot where we were going to sing now belongs to NOCTYRA.", [
    {
      label: "Match the price",
      hint: "+3 fame, +10 hype · −₩15M",
      after: [[
        ["rival", "Paid on time. Admirable. Enjoy your session."],
        ["narrator", "Live, no second takes. On the last chorus, the engineer lets go of the knobs and sings along."],
        ["t", "They asked who we were. I said “{agency}”, bowed, and hit my forehead on the mic."],
      ]],
    },
    {
      label: "Give it up, sing at home",
      hint: "+5 harmony · −5 hype (the live session waits for another day)",
      after: [[
        ["narrator", "At the hour that was ours, they sing in the kitchen. Wooden spoon, pot lid, a neighbor at the window."],
        ["o", "That was our best version ever. Did anyone record it?"],
        ["mentor", "I did. It's blurry, it's dark and my thumb is in it. I'm keeping it forever."],
      ]],
    },
  ]),
};

const en: Record<Phase1SceneId, SceneText> = {
  newYear: {
    title: "Happy New Year",
    lines: [
      ["narrator", "Seoul, January 1, 2023. Five past midnight. Nobody went to bed."],
      ["news", "YG Entertainment posts the first video of its new girl group and reveals the name: BABYMONSTER. There are seven members."],
      ["narrator", "On the office TV, seven girls are rehearsing. On the couch, ours forget their noodles are getting cold."],
      ["t", "We've got seven too. Seven cracks in the mirror."],
      ["mentor", "The race is on. A year from now, I want our seven on a stage."],
      ["mentor", "And long races are won with routine: an evaluation every month, a building that works, good people on staff."],
      ["mentor", "The year's first sunrise is a few hours away. They say it's lucky. What do we do with them?"],
    ],
    choices: [
      {
        label: "Watch the sunrise",
        hint: "+8 mood for all, +4 harmony · −10 energy for all",
        after: [[
          ["narrator", "Almost eight in the morning, top of the park, freezing wind. The sun shows up and nobody remembers to film it."],
          ["t", "I made seven wishes. One for each spot."],
          ["mentor", "You spent them all on the same thing. I like it."],
        ]],
      },
      {
        label: "Bed. Practice tomorrow",
        hint: "+12 energy for all · −3 mood for all",
        after: [[
          ["narrator", "The lights go out one by one. Down the hallway, someone is still humming."],
          ["t", "I'm asleep! I'm singing in my sleep!"],
          ["mentor", "Well. The year's off to a good start."],
        ]],
      },
    ],
  },
  firstEvaluation: {
    title: "The panel",
    lines: [
      ["narrator", "Last day of the month. The community hall, same one as the first audition. One table, four chairs."],
      ["mentor", "Our first evaluation. Nobody gets cut here. But nobody leaves without hearing the truth."],
      ["vocal", "Hi, girls. I listen for the breath before the note. So first of all: breathe."],
      ["dance", "I count to eight. So do you. That's all the small talk we need."],
      ["rap", "And I'm here for the energy, team! Forgot the lyrics? Make some up. But they'd better rhyme."],
      ["narrator", "{n} raises her hand, like at school."],
      ["t", "Are the comments going to be in front of everyone?"],
    ],
    choices: [
      {
        label: "Yes, everyone learns",
        hint: "+1 in each one's weakest stat · −3 mood for all",
        after: [[
          ["narrator", "Every comment turns into a lesson for the whole room. By the third one, everybody's taking notes."],
          ["t", "I was about to make the exact same mistake. Not anymore."],
          ["dance", "See? One lecture, and it covered everybody."],
        ]],
      },
      {
        label: "No, one at a time",
        hint: "+5 mood for all · −4 energy for all (the talks run late)",
        after: [[
          ["narrator", "One at a time, door closed, tea on the table. The last talk ends close to eleven."],
          ["t", "I cried a little. But it was the kind that tidies you up inside."],
          ["vocal", "They're starting an hour later tomorrow. I insist."],
        ]],
      },
    ],
  },
  investor: {
    title: "The bow tie",
    guest: "Pyo Gwangsik",
    lines: [
      ["narrator", "February. An older man in a bow tie walks in, knocks on the hallway wall and listens."],
      ["guest", "Hollow. Seol, you swore this wall was soundproof."],
      ["mentor", "This is Gwangsik. He used to own a guitar shop. Now he invests in stubborn people."],
      ["guest", "I saw the December showcase. The girls are good. The building, not so much."],
      ["guest", "I'll help pay for the next renovation. In return, I want the group averaging a B or better in May."],
      ["mentor", "Money with a deadline is money with an alarm clock. It's your call."],
    ],
    choices: [
      {
        label: "Take the money",
        hint: "+₩40M now · if the May average is below B, he collects (−₩20M, −8 fame)",
        after: [[
          ["guest", "Splendid. I'll be back after May. Same tie, higher standards."],
          ["t", "He left a guitar pick on the table. Is that like a contract?"],
          ["mentor", "It's like a reminder."],
        ]],
      },
      {
        label: "Thank him, say no",
        hint: "+6 mood for all, no strings · the renovation comes out of our own cash",
        after: [[
          ["guest", "Nobody's turned me down that politely in twenty years. I like you."],
          ["narrator", "Word gets around the dorm: this place is still all ours."],
          ["t", "So the hollow wall is all ours too?"],
        ]],
      },
    ],
  },
  investorSmall: {
    title: "The bow tie",
    guest: "Pyo Gwangsik",
    lines: [
      ["narrator", "February. An older man in a bow tie walks in, knocks on the hallway wall and listens."],
      ["guest", "Hollow. Seol, you swore this wall was soundproof."],
      ["mentor", "This is Gwangsik. He used to own a guitar shop. Now he invests in stubborn people."],
      ["guest", "What I've heard from them so far is longer on heart than on breath. I'm not putting money in yet."],
      ["guest", "But I do have a mixing desk sitting in my garage and a free afternoon. Pick one."],
    ],
    choices: [
      {
        label: "The mixing desk",
        hint: "+2 vocal for all · −₩2M (delivery and repairs)",
        after: [[
          ["narrator", "The desk arrives in a vegetable truck, smelling of spring onions. It works on the first try."],
          ["t", "My voice tastes like soup now!"],
          ["mentor", "That desk has heard a lot of good people start out. Be nice to it."],
        ]],
      },
      {
        label: "The free afternoon",
        hint: "+2 charisma for all · −6 energy for all (he does talk a lot)",
        after: [[
          ["guest", "Rule number one: nobody buys a song from someone staring at the floor."],
          ["narrator", "Four hours and eleven stories later, they can all sell a guitar, a group and a bad cup of coffee."],
          ["t", "I could sell him a hollow wall right now."],
        ]],
      },
    ],
  },
  teacherOffer: {
    title: "Double",
    lines: [
      ["narrator", "March. The black car is back. This time, Baek Jinho isn't here about a trainee."],
      ["rival", "Good teachers are rare. I've offered {teacher} double the salary. Nothing personal."],
      ["narrator", "{teacher} appears in the doorway, not sure where to put both hands."],
      ["teacher", "I didn't say yes. I just wanted you to hear it from me."],
      ["mentor", "Anyone who tells you before leaving still has one foot in the door."],
    ],
    choices: [
      {
        label: "Match the offer",
        hint: "{teacher} stays and goes up 1 level · +₩2M in salary every month",
        after: [[
          ["teacher", "Settled, then. Tomorrow, eight sharp. Tell the girls I woke up with ideas."],
          ["rival", "Quite an expense for a studio this size."],
          ["mentor", "We only pay a lot for what's worth a lot."],
        ]],
      },
      {
        label: "Let go",
        hint: "Saves the salary · 10 days without hiring for that subject, −4 mood for all",
        after: [[
          ["teacher", "I left a notebook for each of them. With notes. A lot of notes."],
          ["narrator", "The girls line up to say goodbye. Nobody gets the length of the hug right."],
          ["mentor", "The door stays open. Good people know the way back."],
        ]],
      },
    ],
  },
  blossoms: {
    title: "Petals in the dance room",
    lines: [
      ["narrator", "April. Every cherry tree in the neighborhood agreed to bloom in the same week."],
      ["t", "{m}! There are petals blowing in through the dance room window!"],
      ["narrator", "A sign has appeared on the door: “SLIPPERY FLOOR. NO REHEARSING.” It's in {o}'s handwriting."],
      ["o", "I don't make the rules. The sign does."],
      ["mentor", "It lasts a week. Spring is worse than a pop star: shows up late, leaves early."],
    ],
    choices: [
      {
        label: "Group picnic",
        hint: "+10 mood for all, +6 harmony · nobody trains today",
        after: [[
          ["narrator", "Kimbap, a checkered blanket, the river. {n} dozes off with a petal on her nose and nobody tells her."],
          ["t", "Why are you all laughing? ...Is there something on my face?"],
          ["mentor", "Keep that photo. When people ask how it all started, show them her nose."],
        ]],
      },
      {
        label: "Practice, windows open",
        hint: "+1.5 in each one's current training · −5 mood for all",
        after: [[
          ["narrator", "The chorus comes out clean at four in the afternoon. Outside, some kids walk by singing."],
          ["mentor", "There it is. You may go to the window. Five minutes."],
          ["t", "Five minutes of spring. I'm using every last second."],
        ]],
      },
    ],
  },
  videoDiary: {
    title: "Han Seol's camcorder",
    lines: [
      ["narrator", "May. Han Seol puts a camcorder the size of a brick on the table."],
      ["mentor", "Found it. Twenty years old and it still turns on. More than I can say for the elevator."],
      ["mentor", "Nobody roots for a name on a list. People root for someone they know."],
      ["mentor", "What if the girls filmed their days? A video diary, no script."],
      ["t", "Like... with my hair like this?"],
      ["o", "Especially with your hair like that."],
    ],
    choices: [
      {
        label: "Film the diary",
        hint: "+10 hype, +60 fans · −10 energy for all",
        after: [[
          ["narrator", "Episode 1: {n} shows you how to make rice. Episode 2: {n} shows you how to get smoke out of a kitchen."],
          ["t", "Two thousand people watched my rice."],
          ["mentor", "And all two thousand want to know what you'll burn tomorrow."],
        ]],
      },
      {
        label: "Protect the routine",
        hint: "+8 energy for all · −3 mood for all (they'd already picked their angles)",
        after: [[
          ["t", "It's okay... We'll film when we have more to show."],
          ["narrator", "The camcorder goes on the shelf, pointed at the door. Waiting."],
          ["mentor", "It waited twenty years. It can wait a little longer."],
        ]],
      },
    ],
  },
  investorHappy: {
    title: "The bow tie is back",
    guest: "Pyo Gwangsik",
    lines: [
      ["guest", "I read the May scores twice. The second time was just for fun."],
      ["mentor", "Go on, Gwangsik. Say it. I'll wait."],
      ["guest", "You were right, Seol. There. I left a little extra in the envelope: spend it on something beautiful."],
      ["t", "He smiled! The tie moved!"],
    ],
    outcome: "+₩15M, +5 fame",
  },
  investorUpset: {
    title: "The bow tie is back",
    guest: "Pyo Gwangsik",
    lines: [
      ["guest", "A deal is a deal. The May average didn't make it to B."],
      ["guest", "I'm taking half the money back. People will ask me why, and that'll hurt me more than you."],
      ["mentor", "It won't. But it's fair."],
      ["t", "The guitar pick from February is still on the table. He saw it. He left it there."],
      ["guest", "Seol, I'm not here to close a door. Invite me to the next stage. I'll buy a ticket."],
    ],
    outcome: "−₩20M, −8 fame",
  },
  summerFair: {
    title: "Paid in watermelon",
    guest: "Mrs. Ryu",
    lines: [
      ["narrator", "June. The head of the neighborhood association shows up with a watermelon and a favor to ask."],
      ["guest", "You held your first audition in our hall. Now the summer fair needs somebody on stage."],
      ["guest", "Our singer canceled. It's going to rain. And the fee is this watermelon."],
      ["t", "For the watermelon, I'm in."],
      ["mentor", "Some stages you do to grow. And some stages you do to say thank you."],
    ],
    choices: [
      {
        label: "Go on, rain or shine",
        hint: "+90 fans, +3 fame, +6 harmony · −15 energy for all",
        after: [[
          ["narrator", "The rain hits on the second chorus. Nobody leaves: forty umbrellas sway on the beat."],
          ["o", "I slipped and pretended it was choreography."],
          ["guest", "The front row copied you. It's choreography now."],
        ]],
      },
      {
        label: "Help behind the scenes",
        hint: "+6 mood and +2 variety for all · −₩1M (the tent's on us), no new fans",
        after: [[
          ["narrator", "They put up the tent, pour the tea and run the bingo. {n} becomes the official voice of bingo."],
          ["t", "Twenty-two, two little ducks! ...Was that too much?"],
          ["guest", "Far too much. You're coming back next year. I've written it down."],
        ]],
      },
    ],
  },
  airConditioning: {
    title: "The hottest day",
    lines: [
      ["narrator", "July. Ninety-three degrees. At two in the afternoon, the building's air conditioner coughs, shakes and gives up."],
      ["o", "The chorus has melted."],
      ["t", "The mirror is sweating. The MIRROR."],
      ["mentor", "That thing is older than you are. I asked it to hang on until September. It tried."],
    ],
    choices: [
      {
        label: "Fix it today",
        hint: "+5 mood for all, normal training · −₩8M (emergency repair)",
        after: [[
          ["narrator", "The repairman leaves at seven. The entire agency is standing in front of the air vent, eyes closed."],
          ["t", "I've never loved a machine before."],
          ["mentor", "The repairman left with everyone's autograph. He says it's an investment."],
        ]],
      },
      {
        label: "Train early and late",
        hint: "Costs nothing, +3 harmony · training gives 30% less for 7 days",
        after: [[
          ["narrator", "Practice at six in the morning and nine at night. In between, shade, popsicles and traded secrets."],
          ["o", "I found out I exist at six in the morning. I didn't enjoy it, but I found out."],
          ["mentor", "You all talk less at six. I might keep it this way forever."],
          ["t", "NO."],
        ]],
      },
    ],
  },
  moonveil: {
    title: "Moonveil, rehearsal 3",
    lines: [
      ["narrator", "August. In the bottom drawer of the office, {n} finds a cassette tape: “Moonveil, rehearsal 3”."],
      ["t", "Is that you singing? Han Seol... You were SO good."],
      ["mentor", "I was. Until the night I forgot the words live and walked off. I never sang that song again."],
      ["mentor", "Now Mapo Radio wants me to sing it for the group's anniversary. I was going to say no."],
      ["t", "But you're always talking about second chances."],
      ["mentor", "...I talk too much."],
    ],
    choices: [
      {
        label: "Sing it live, together",
        hint: "+8 fame, +50 fans · −10 energy for all, nobody trains today",
        after: [[
          ["narrator", "On air, she gets to the line where she stopped twenty years ago. The girls hold the harmony. She keeps going."],
          ["t", "The host is crying. Are you allowed to cry on the radio?"],
          ["mentor", "The words were there the whole time. I was just missing the company."],
        ]],
      },
      {
        label: "Sing it just for us",
        hint: "+2 vocal for all, +5 harmony · −2 fame (the radio lost its guest)",
        after: [[
          ["narrator", "Lights low, door closed. She sings the whole song, just once."],
          ["t", "Nobody filmed that, right?"],
          ["o", "Nobody. That one's ours."],
          ["mentor", "Now you know the harmony part. You'll thank me one day."],
        ]],
      },
    ],
  },
  noctyra: EN_NOCTYRA.recording,
  lineupFear: {
    title: "The third step",
    lines: [
      ["narrator", "October. Eleven at night, the back stairs. {n} is on the third step with her headphones on and no music."],
      ["t", "What if I'm not good enough to be one of the seven?"],
      ["t", "You don't have to tell me it'll be fine. I just wanted to say it out loud."],
      ["narrator", "You sit down one step below her. Upstairs, Han Seol's light is still on."],
    ],
    choices: [
      {
        label: "Stay and talk",
        hint: "+18 mood for her, +3 harmony · −10 energy for her (it's a long talk)",
        after: [[
          ["narrator", "You talk about fear, soup and the worst group names ever. By midnight, she's laughing."],
          ["t", "If I end up a reserve, I'm staying. But I'm going to make you think REALLY hard before you choose."],
        ]],
      },
      {
        label: "Get Han Seol",
        hint: "+3 in her weakest stat · −8 energy for her (practice until midnight)",
        after: [[
          ["mentor", "Fear is strong. Let's spend all that strength on the hardest part."],
          ["narrator", "The same part, twenty times. On the last one, nothing shakes."],
          ["t", "I'm still scared. But now I'm scared and right on the beat."],
        ]],
      },
    ],
  },
  finalEvaluation: {
    title: "Final evaluation",
    lines: [
      ["narrator", "November 26, 2023. The community hall again. Today there isn't an empty chair."],
      ["news", "The countdown is on: at midnight, BABYMONSTER debuts with BATTER UP."],
      ["mentor", "The first time you walked in here, I could hear your knees knocking. Today I just want to hear music."],
      ["vocal", "Breathe."],
      ["dance", "Five, six, seven, eight."],
      ["rap", "And have fun, team. That's an order."],
      ["mentor", "After the last score, you choose the seven. Anything you want to say first?"],
    ],
    choices: EN_FINAL_CHOICES,
  },
  finalEvaluationLate: {
    title: "Final evaluation",
    lines: [
      ["narrator", "The community hall again. The same chairs, and not one of them empty."],
      ["mentor", "You waited longer than you wanted to. I can hear it in your voices, and it's beautiful."],
      ["vocal", "Breathe."],
      ["dance", "Five, six, seven, eight."],
      ["rap", "And have fun, team. That's an order."],
      ["mentor", "After the last score, you choose the seven. Anything you want to say first?"],
    ],
    choices: EN_FINAL_CHOICES,
  },
  finalPassed: {
    title: "Our seven",
    lines: [
      ["mentor", "It's you. Look to your side: that's who'll be there when the lights come on."],
      ["mentor", "And listen closely: in this house, a reserve isn't a leftover. She's the start of the next group."],
      ["mentor", "Now write this down: {date}. That's our debut."],
      ["narrator", "Midnight. On the office TV, BABYMONSTER has just debuted. Nobody blinks."],
      ["o", "They made it."],
      ["t", "We're next."],
    ],
  },
  finalPassedLate: {
    title: "Our seven",
    lines: [
      ["mentor", "It's you. Look to your side: that's who'll be there when the lights come on."],
      ["mentor", "And listen closely: in this house, a reserve isn't a leftover. She's the start of the next group."],
      ["mentor", "Now write this down: {date}. That's our debut."],
      ["narrator", "On the office board, someone wipes off “not yet” and writes the date. In permanent marker."],
      ["t", "Now nobody can erase it. Good."],
    ],
  },
  finalPostponed: {
    title: "Not yet",
    lines: [
      ["narrator", "The hall goes quiet. Han Seol slowly closes her planner, one finger still marking the page."],
      ["mentor", "{reason}"],
      ["mentor", "So we choose the seven at the end of next month. Waiting isn't quitting: nobody picks green fruit."],
      ["t", "So we get one more month?"],
    ],
    choices: [
      {
        label: "A month of boot camp",
        hint: "+20% training for 30 days · −6 mood for all",
        after: [
          [["dance", "Doors open at seven. Anyone here by six thirty earns my respect."], ["t", "And anyone here at eight?"], ["dance", "Earns sit-ups."]],
          [["narrator", "A new calendar goes up on the wall. Every day has a goal, and every goal has a drawing by {n}."], ["t", "Today's goal is a frog. The frog is hard."]],
          [["vocal", "Boot camp isn't singing louder. It's listening better."], ["narrator", "By the end of the week they sing the chorus back to back. They all come in together."]],
          [["t", "I counted: that's almost thirty choruses a day."], ["mentor", "About nine hundred to go, then. Drink water."]],
          [["rap", "Boot camp month, team! Complain in rhyme and I'll forgive you."], ["o", "No air, no chair, it isn't fair."], ["rap", "...Forgiven."]],
        ],
      },
      {
        label: "First, breathe",
        hint: "+15 energy and +8 mood for all · nobody trains for 2 days",
        after: [
          [["narrator", "Two days without music. On the first, everyone sleeps. On the second, someone starts dancing at the sink."], ["mentor", "There it is. It's back."]],
          [["t", "We spent the afternoon at the jjimjilbang with towels on our heads. My shoulders dropped two inches."], ["vocal", "Those shoulders were sitting on your voice."]],
          [["narrator", "They spend the afternoon watching the tape of their first evaluation. They laugh. Then they go quiet."], ["o", "We got so much better, didn't we?"]],
          [["mentor", "I made soup for an army. Nobody mentions scores at the table."], ["t", "Can we mention dessert?"], ["mentor", "You must."]],
          [["narrator", "One day at the movies, one day of nothing. On the third, {n} is the first one in the room."], ["t", "I missed it. Don't tell anyone."]],
        ],
      },
    ],
  },
  ...BM1_TEXTS.en,
};

export const PHASE1_SCENE_IDS = Object.keys(PHASE1_SCENES) as Phase1SceneId[];

export const getPhase1Scenes = (locale: Locale): Record<Phase1SceneId, SceneText> => (locale === "pt-BR" ? pt : en);

export const getPostponedReason = (locale: Locale, reason: PostponedReason): string => REASONS[locale][reason];

/** Where the pre-debut song was on the day Vanta took the studio: each case has its own words and its own effects. */
export type NoctyraCase = "none" | "recording" | "out";
/** Numbers of each case. `songDays`, `songDiscount` (0.2 = 20%) and `songPoints` change the pre-debut song; the rest is a normal effect. */
export type NoctyraEffect = ChoiceEffect & { songDays?: number; songDiscount?: number; songPoints?: number };
export const NOCTYRA_BY_SONG: Record<NoctyraCase, [NoctyraEffect, NoctyraEffect]> = {
  none: [{ money: -15, fame: 3, songDays: -5 }, { songDays: 14, songDiscount: 0.2 }],
  recording: [{ money: -15, fame: 3 }, { songDays: 14, songPoints: 4 }],
  out: [{ money: -15, fame: 3, hype: 10 }, { hype: -5, harmony: 5 }],
};
/** The scene in the version that fits this save: `out` when the song came out, `recording` also when it is ready and waits for the stage. */
export const getNoctyra = (locale: Locale, song: NoctyraCase): SceneText => (locale === "pt-BR" ? PT_NOCTYRA : EN_NOCTYRA)[song];

type SceneBackdrops = Pick<SceneMeta, "bg" | "bgAfter">;
/** Places of each case: the live session has a studio of its own, and giving it up ends in our kitchen. */
export const NOCTYRA_BG: Record<NoctyraCase, SceneBackdrops> = {
  none: { bg: PHASE1_SCENES.noctyra.bg, bgAfter: ["studio", "garage"] },
  recording: { bg: PHASE1_SCENES.noctyra.bg, bgAfter: ["studio", "garage"] },
  out: { bg: PHASE1_SCENES.noctyra.bg, bgAfter: ["radio", "agency"] },
};

/** Where a moment of a scene happens: line `line` of the scene, or its follow-up when there is a `choice`. */
export function sceneBackdrop(id: Phase1SceneId, line: number, choice?: 0 | 1, song: NoctyraCase = "recording"): BackdropId {
  const { bg, bgAfter } = id === "noctyra" ? NOCTYRA_BG[song] : PHASE1_SCENES[id];
  if (choice !== undefined) return bgAfter?.[choice] ?? bg[bg.length - 1];
  return bg[Math.min(line, bg.length - 1)];
}
