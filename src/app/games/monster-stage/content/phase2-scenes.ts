import type { Locale } from "@/lib/i18n/config";

import { BM2_SCENES, BM2_TEXTS, type Bm2Id } from "./bm-scenes.ts";
import type { SceneMeta, SceneText } from "./phase1-scenes";

/**
 * Dated story scenes of Fase 2 (package 5), from the morning after the final evaluation to the end of the Fase.
 * Same shape and same rules as phase1-scenes.ts: play `lines`, then the two buttons, then `after`.
 *
 * `date` is the day in a game that debuts on 27 Jan 2024. When `when` is there, the day moves with the debut of the
 * save: `before` or `after` that many days. Without it the calendar decides (Christmas, New Year, Seollal).
 *
 * Every line is true in every save: any concept, any name of the single, with or without reserves, trophies or money. So nobody
 * says the title of the song, how many people live in the house, that there was a street stage, or that they went up the hill the
 * year before (it was a choice). One of the seven may be away on a job, so no line counts who is in a place, except in `snowShoot`
 * and in the last scene. {n} and {o} are two of the seven; in `halfHour`, {n} is the leader.
 * In this file BABYMONSTER is only in `morningAfter` and `yearHalf` (their other scenes: bm-scenes.ts), both checked: BATTER UP, 27 Nov 2023, midnight KST (soompi.com/article/1628534wpp);
 * BABYMONS7ER, 1 Apr 2024, midnight KST (soompi.com/article/1652218wpp). Never how many debuted in November, or why.
 * Before the debut the bar is Expectativa / Hype; after it, Embalo / Momentum. "Moraebi" and Eom Sora are made up.
 */
export type Phase2SceneId =
  | "morningAfter" | "morningAfterLate" | "contract" | "secretFriend" | "firstSun" | "firstSunSeven" | "snowShoot" | "lateCostume" | "halfHour"
  | "seollal" | "corridor" | "firstWin" | "firstFan" | "yearHalf" | "yearHalfLate"
  /** Our group and BABYMONSTER (bm-scenes.ts). */
  | Bm2Id;

export type Phase2SceneMeta = SceneMeta & { when?: { before: number } | { after: number } | "plan" };

export const PHASE2_SCENES: Record<Phase2SceneId, Phase2SceneMeta> = {
  morningAfter: {
    date: "2023-11-27", when: "plan", condition: "The morning after the lineup, only on 27 Nov 2023: BATTER UP came out at midnight.",
    bg: ["agency"], bgAfter: ["agency", "studio"], effects: [{ all: { mood: 8, energy: 10 }, skipDay: "all" }, { harmony: 3, all: { energy: -8 } }],
  },
  morningAfterLate: {
    date: "2024-01-01", when: "plan", condition: "The same, for whoever passed the final evaluation in a later month.",
    bg: ["agency"], bgAfter: ["agency", "studio"], effects: [{ all: { mood: 8, energy: 10 }, skipDay: "all" }, { harmony: 3, all: { energy: -8 } }],
  },
  contract: {
    date: "2023-12-09", when: { before: 49 }, bg: ["agency"], bgAfter: ["bank", "agency"],
    effects: [{ money: 15, rule: "Half of the sales of the single go to the distributor for 6 months, counted from the release." }, { all: { mood: 5 }, rule: "All the sales stay with the agency." }],
  },
  secretFriend: {
    date: "2023-12-24", bg: ["christmas"], bgAfter: ["christmas", "street"],
    effects: [{ money: -3, harmony: 6, all: { mood: 8 } }, { money: -1, all: { mood: 5, energy: 6 } }],
  },
  firstSun: {
    date: "2024-01-01", condition: "There is at least one reserve.", bg: ["sunrise"],
    effects: [{ harmony: 5, hype: 3, all: { energy: -4 } }, { rule: "Each reserve: +10 mood and +2 in her weakest attribute. Each of the seven: -3 mood." }],
  },
  firstSunSeven: {
    date: "2024-01-01", condition: "Nobody stayed in reserve.", bg: ["sunrise"],
    effects: [{ harmony: 5, hype: 3, all: { energy: -4 } }, { fans: 150, all: { energy: -5 } }],
  },
  snowShoot: {
    date: "2024-01-10", when: { before: 17 }, condition: "The MV is filmed, the debut has not happened and it is December, January or February.", bg: ["snowset"], bgAfter: ["snowset", "studio"],
    effects: [{ all: { energy: -12 }, rule: "The MV gets 4 more points." }, { harmony: 4, all: { mood: 4 } }],
  },
  lateCostume: {
    date: "2024-01-20", when: { before: 7 }, bg: ["studio"], bgAfter: ["sewing", "agency"],
    effects: [{ harmony: 5, all: { energy: -12, mood: 4 } }, { money: -6, all: { energy: 5 } }],
  },
  halfHour: {
    date: "2024-01-26", when: { before: 1 }, condition: "The debut is going to happen tomorrow. {n} is the leader.", bg: ["offstage"],
    effects: [{ all: { mood: 8 }, t: { mood: -4 } }, { harmony: 3, t: { mood: 6, energy: -5, attrs: { charisma: 2 } } }],
  },
  seollal: {
    date: "2024-02-10", condition: "They already debuted. It plays at night, after the day of the agenda.", bg: ["seollal"], bgAfter: ["seollal", "studio"],
    effects: [{ all: { mood: 12, energy: 8 }, hype: -5 }, { all: { mood: -4, energy: -6, attrs: { current: 1.5 } }, harmony: 2 }],
  },
  corridor: {
    date: "2024-02-24", when: { after: 28 }, condition: "NOCTYRA already debuted and they already went to a show.", bg: ["corridor"], bgAfter: ["corridor", "offstage"],
    effects: [{ t: { mood: 8 }, hype: 4, all: { energy: -4 } }, { harmony: 4, t: { mood: -3 } }],
  },
  firstWin: {
    date: "2024-02-18", condition: "The day of the first trophy, back home.", bg: ["agency"],
    effects: [{ harmony: 5, all: { mood: 8, energy: -6 } }, { fans: 400, harmony: -2, all: { mood: 5 } }],
  },
  firstFan: {
    date: "2024-03-11", when: { after: 44 }, condition: "Six weeks of promotion and no trophy yet.", bg: ["street"], bgAfter: ["agency", "street"],
    effects: [{ harmony: 5, all: { mood: 10, energy: -5 } }, { hype: 6, fans: 200, all: { energy: -8 } }],
  },
  yearHalf: { date: "2024-03-31", condition: "The four goals are done on 31 March 2024, the eve of BABYMONS7ER. Ends the Fase.", bg: ["agency"] },
  yearHalfLate: { date: "2024-04-30", condition: "The same, on the last day of a later month.", bg: ["agency"] },
  ...BM2_SCENES,
};
export const PHASE2_SCENE_IDS = Object.keys(PHASE2_SCENES) as Phase2SceneId[];

type Texts = Record<Phase2SceneId, SceneText>;
type Pair = NonNullable<SceneText["choices"]>;

const PT_MORNING: Pair = [
  {
    label: "Dia de folga",
    hint: "+8 humor e +10 energia para todas · ninguém treina hoje",
    after: [[
      ["narrator", "As cortinas ficam fechadas até o meio-dia. Depois, panquecas, sofá e um filme que ninguém termina de ver."],
      ["t", "Eu ia só cochilar. Acordei às duas da tarde no travesseiro da {o}."],
      ["mentor", "Ótimo. Amanhã eu acordo todo mundo às sete."],
    ]],
  },
  {
    label: "Começar agora",
    hint: "+3 harmonia · −8 energia para todas (elas quase não dormiram)",
    after: [[
      ["narrator", "Às oito, a sala de ensaio já está cheia de cabelo molhado e copo de café."],
      ["o", "Fiz a lista do debut: conceito, música, roupa, ensaio. Dormir ficou em último."],
      ["mentor", "Dormir vai para o primeiro lugar. O resto da lista está perfeito."],
    ]],
  },
];
const EN_MORNING: Pair = [
  {
    label: "Take the day off",
    hint: "+8 mood and +10 energy for all · nobody trains today",
    after: [[
      ["narrator", "The curtains stay closed until noon. Then it's pancakes, the couch and a movie nobody finishes."],
      ["t", "I was only going to nap. I woke up at two in the afternoon on {o}'s pillow."],
      ["mentor", "Good. Tomorrow I'm waking everybody up at seven."],
    ]],
  },
  {
    label: "Start right now",
    hint: "+3 harmony · −8 energy for all (they barely slept)",
    after: [[
      ["narrator", "By eight, the practice room is full of wet hair and coffee cups."],
      ["o", "I made a debut list: concept, song, outfits, rehearsal. Sleep came last."],
      ["mentor", "Sleep goes to the top. The rest of the list is perfect."],
    ]],
  },
];

const PT_TO_SEVEN: Pair[0] = {
  label: "Às sete",
  hint: "+5 harmonia, +3 expectativa · −4 energia para todas (elas cantam ali mesmo, no frio)",
  after: [[
    ["narrator", "Você promete que as sete vão subir juntas no palco e que ninguém vai enfrentar um dia ruim sozinha."],
    ["o", "Então a gente promete também. Juntas até no ensaio das seis da manhã."],
    ["t", "Alguém gravou? Eu quero ouvir isso de novo no dia do debut."],
    ["mentor", "Não precisa gravar. Eu repito toda semana."],
  ]],
};
const EN_TO_SEVEN: Pair[0] = {
  label: "To the seven",
  hint: "+5 harmony, +3 hype · −4 energy for all (they sing right there, in the cold)",
  after: [[
    ["narrator", "You promise that all seven will walk on stage together, and that nobody will face a bad day alone."],
    ["o", "Then we promise too. Together, even at the six a.m. rehearsal."],
    ["t", "Did anyone record that? I want to hear it again on the day of the debut."],
    ["mentor", "No need. I'll say it again every week."],
  ]],
};

const pt: Texts = {
  morningAfter: {
    title: "A manhã seguinte",
    lines: [
      ["narrator", "Sete da manhã, 27 de novembro. No quadro do escritório, sete nomes e uma data: {date}."],
      ["news", "O BABYMONSTER estreou à meia-noite com o single “BATTER UP”. O clipe já está no canal oficial do grupo."],
      ["t", "Já vi o clipe quatro vezes. Ontem elas estavam esperando a estreia. Agora é a nossa vez de esperar!"],
      ["o", "Eu acordei e fui conferir se o meu nome ainda estava no quadro. Estava. Conferi de novo depois do banho."],
      ["mentor", "Está lá e vai continuar. Até o debut, falta escolher o conceito, gravar o single, filmar o MV e ensaiar."],
      ["mentor", "Vocês trabalharam muito para chegar a esta manhã. Hoje é dia de descansar ou de começar?"],
    ],
    choices: PT_MORNING,
  },
  morningAfterLate: {
    title: "A manhã seguinte",
    lines: [
      ["narrator", "Sete da manhã, um dia depois da avaliação final. No quadro do escritório, sete nomes e uma data: {date}."],
      ["t", "A primeira coisa que eu pensei quando acordei foi: a gente tem uma data. A GENTE TEM UMA DATA!"],
      ["o", "Eu fui conferir se o meu nome ainda estava no quadro. Estava. Conferi de novo depois do banho."],
      ["mentor", "Está lá e vai continuar. Até o debut, falta escolher o conceito, gravar o single, filmar o MV e ensaiar."],
      ["mentor", "Vocês trabalharam muito para chegar a esta manhã. Hoje é dia de descansar ou de começar?"],
    ],
    choices: PT_MORNING,
  },
  contract: {
    title: "A pasta azul",
    guest: "Eom Sora",
    lines: [
      ["narrator", "Uma visita com uma pasta azul e uma caixa de tangerinas. É Eom Sora, da distribuidora de música Moraebi."],
      ["guest", "Eu ajudo grupos novos a pagar o primeiro single. Vim oferecer 15 milhões de won a vocês, hoje mesmo."],
      ["guest", "Em troca, metade das vendas do single de debut fica com a Moraebi nos 6 primeiros meses."],
      ["t", "E se o single vender pouco?"],
      ["guest", "Aí o prejuízo é meu, e vocês não devolvem nada."],
      ["mentor", "É uma proposta honesta. O dinheiro ajuda agora. Se o single vender bem, a gente ganharia mais sem ela."],
      ["mentor", "Eu ficaria feliz com qualquer uma das duas respostas. A decisão é sua."],
    ],
    choices: [
      {
        label: "Aceitar o adiantamento",
        hint: "+₩15 mi agora · metade das vendas do single vai para a distribuidora nos 6 primeiros meses",
        after: [[
          ["narrator", "Os ₩15 milhões caem na conta na mesma tarde. No banco, você confere o número duas vezes."],
          ["o", "Isso paga quantos ensaios? E quantos jantares?"],
          ["mentor", "Paga as contas dos próximos meses. E dá para trabalhar com mais calma."],
        ]],
      },
      {
        label: "Pagar por nossa conta",
        hint: "+5 humor para todas, e as vendas do single ficam inteiras com a agência · nenhum dinheiro agora",
        after: [[
          ["guest", "Eu entendo. O meu cartão fica com vocês, e as tangerinas também."],
          ["t", "Então cada single vendido é nosso? Inteirinho?"],
          ["mentor", "Inteirinho. As contas também são nossas, então vamos gastar com cuidado."],
        ]],
      },
    ],
  },
  secretFriend: {
    title: "Amigo secreto",
    lines: [
      ["narrator", "24 de dezembro. Neva em Mapo. Na sala, uma árvore pequena e uma pilha de presentes feitos à mão."],
      ["o", "Regra do amigo secreto deste ano: ninguém compra nada. Eu fiz um cachecol. Ele tem três pontas, não sei como."],
      ["t", "É estranho passar esta noite longe de casa. A minha mãe já ligou duas vezes pra perguntar se eu jantei."],
      ["mentor", "Quando eu era do Moonveil, passei um Natal inteiro num ônibus de turnê. Esta sala é bem melhor."],
      ["mentor", "O restaurante da rua também abriu hoje e convidou a gente. Fazemos a festa aqui ou jantamos lá?"],
    ],
    choices: [
      {
        label: "Festa na agência",
        hint: "+6 harmonia e +8 humor para todas · −₩3 mi (comida, bolo e enfeites)",
        after: [[
          ["narrator", "Abrir os presentes leva uma hora, porque todo mundo quer adivinhar primeiro. {n} ganha o cachecol de três pontas."],
          ["t", "Uma ponta pra mim, uma pra {o} e uma pra quem estiver com frio."],
          ["mentor", "Eu ganhei um vale-abraço assinado pela casa toda. Já usei três."],
        ]],
      },
      {
        label: "Jantar no restaurante",
        hint: "+5 humor e +6 energia para todas · −₩1 mi, e a festa do amigo secreto fica mais curta",
        after: [[
          ["narrator", "A dona do restaurante junta as mesas e serve sopa bem quente. Os presentes são abertos ali, em dez minutos."],
          ["o", "A volta foi a pé, na neve, e o cachecol serviu pra três pessoas ao mesmo tempo."],
          ["mentor", "Dez da noite e todo mundo na cama. Esse foi o meu presente."],
        ]],
      },
    ],
  },
  firstSun: {
    title: "Primeiro de janeiro",
    lines: [
      ["narrator", "1º de janeiro de 2024, quase oito da manhã. A casa inteira sobe até o alto do parque para ver o céu clarear."],
      ["mentor", "Um ano atrás, eu disse que queria sete de vocês num palco. Agora o palco tem data: {date}."],
      ["t", "Este ano a minha avó vai me ver cantar com um grupo. Eu contei pra ela ontem. Ela chorou, e eu também."],
      ["o", "Quem ficou na reserva acordou cedo com a gente e ainda trouxe chá quente pra todo mundo."],
      ["mentor", "O primeiro dia do ano é bom para prometer uma coisa em voz alta. Para quem vai ser a sua promessa?"],
    ],
    choices: [
      PT_TO_SEVEN,
      {
        label: "A quem está na reserva",
        hint: "+10 humor e +2 no ponto mais fraco de cada reserva · −3 humor para cada uma das sete",
        after: [[
          ["narrator", "Você promete que quem ficou na reserva vai treinar com a mesma atenção até ter o próprio palco."],
          ["o", "Eu queria uma promessa pra gente também. Mas essa é justa."],
          ["t", "A gente ajuda. Eu ensino a nossa dança pra quem quiser aprender."],
          ["mentor", "Então a promessa é da casa inteira. Eu vou cobrar."],
        ]],
      },
    ],
  },
  firstSunSeven: {
    title: "Primeiro de janeiro",
    lines: [
      ["narrator", "1º de janeiro de 2024, quase oito da manhã. A casa inteira sobe até o alto do parque para ver o céu clarear."],
      ["mentor", "Um ano atrás, eu disse que queria sete de vocês num palco. Agora o palco tem data: {date}."],
      ["t", "Este ano a minha avó vai me ver cantar com um grupo. Eu contei pra ela ontem. Ela chorou, e eu também."],
      ["o", "Tem fã acordado a esta hora só pra desejar feliz ano novo pra gente. Olha quantos recados!"],
      ["mentor", "O primeiro dia do ano é bom para prometer uma coisa em voz alta. Para quem vai ser a sua promessa?"],
    ],
    choices: [
      PT_TO_SEVEN,
      {
        label: "Aos fãs",
        hint: "+150 fãs · −5 energia para todas (o vídeo é gravado no frio)",
        after: [[
          ["narrator", "Elas gravam um vídeo curto ali mesmo e prometem aos fãs um debut feito com muito carinho."],
          ["t", "Falei tudo muito rápido, porque os meus dentes estavam batendo de frio."],
          ["o", "Já tem resposta: “feliz ano novo, estou esperando o debut!”"],
        ]],
      },
    ],
  },
  snowShoot: {
    title: "Mais uma cena",
    guest: "Tak Nari",
    lines: [
      ["narrator", "A neve começa a cair forte. Tak Nari, a diretora do MV, liga de uma rua antiga, com a câmera já montada."],
      ["guest", "Externa. Fim de tarde. Neve de verdade. Uma cena assim deixaria o MV de vocês ainda mais bonito."],
      ["guest", "O MV já está bom sem ela. Se quiserem gravar, precisa ser hoje, enquanto neva."],
      ["t", "Eu quero! Só preciso achar a minha outra luva."],
      ["o", "Lá fora está muito frio, e aqui dentro acabou de sair um chocolate quente."],
      ["mentor", "São três horas de gravação na neve. Vamos, ou deixamos o MV como está?"],
    ],
    choices: [
      {
        label: "Filmar na neve",
        hint: "+4 pontos na nota do MV · −12 energia para todas (três horas no frio)",
        after: [[
          ["narrator", "Na cena, o grupo atravessa a rua devagar enquanto a neve cai. A primeira tomada já vale."],
          ["t", "Eu escorreguei no final e comecei a rir. A diretora disse que vai deixar no MV!"],
          ["guest", "Interior do carro. Sete pessoas dividindo uma manta. Corta. Essa eu guardei só para mim."],
        ]],
      },
      {
        label: "Ficar no estúdio quente",
        hint: "+4 harmonia e +4 humor para todas · o MV não ganha a cena nova",
        after: [[
          ["guest", "Combinado. O MV continua ótimo. Bom descanso para o elenco."],
          ["narrator", "Elas passam a tarde de meia no chão do estúdio, com chocolate quente, vendo a neve pela janela."],
          ["o", "Fizemos um boneco de neve na calçada. Ele é do tamanho de uma caneca."],
        ]],
      },
    ],
  },
  lateCostume: {
    title: "Sete roupas",
    lines: [
      ["narrator", "Falta pouco para o debut. O ateliê avisa que as roupas do primeiro palco não vão ficar prontas a tempo."],
      ["t", "Nenhuma das sete?"],
      ["mentor", "Nenhuma. Eles pediram desculpas e mandaram os tecidos já cortados."],
      ["o", "Eu sei pregar botão! Quer dizer, eu já preguei UM botão."],
      ["mentor", "Eu costurava as roupas do Moonveil. Posso ensinar, mas vai levar a noite inteira."],
      ["mentor", "A outra saída é alugar sete roupas prontas. São bonitas, mas não são baratas."],
    ],
    choices: [
      {
        label: "Costurar em casa",
        hint: "+5 harmonia e +4 humor para todas · −12 energia para todas (a noite inteira)",
        after: [[
          ["narrator", "As vizinhas emprestam as máquinas. Às cinco da manhã, há sete roupas prontas penduradas na sala de ensaio."],
          ["t", "Costurei a minha manga do lado errado duas vezes. Na terceira, ficou perfeita."],
          ["mentor", "Vocês vão subir no palco com uma roupa que vocês mesmas fizeram. Isso ninguém aluga."],
        ]],
      },
      {
        label: "Alugar as roupas",
        hint: "+5 energia para todas (uma noite inteira de sono) · −₩6 mi (aluguel e ajustes)",
        after: [[
          ["narrator", "As roupas alugadas chegam de manhã, cada uma em uma capa com o nome de quem vai usar."],
          ["o", "A minha serviu de primeira. Não precisou nem de alfinete!"],
          ["mentor", "Todo mundo dormiu bem, e isso também aparece no palco."],
        ]],
      },
    ],
  },
  halfHour: {
    title: "O que eu queria ter ouvido",
    lines: [
      ["narrator", "Véspera do debut. Depois do último ensaio, Han Seol se senta na beira do palco e chama as sete para perto."],
      ["mentor", "Meia hora antes do primeiro palco do Moonveil, todo mundo me dizia a mesma coisa: “não erre”."],
      ["mentor", "Eu passei aquela meia hora só pensando em não errar. Quase não me lembro da música."],
      ["t", "E o que você queria ter ouvido?"],
      ["mentor", "“Se você errar, a gente continua com você.” Só isso. Eu teria cantado muito mais feliz."],
      ["mentor", "Alguém precisa dizer isso para elas agora. Prefere falar ou deixar a líder, {n}, falar?"],
    ],
    choices: [
      {
        label: "Eu falo com elas",
        hint: "+8 humor para todas · −4 humor para {n} (ela tinha preparado um discurso)",
        after: [[
          ["narrator", "Você diz que, se alguém errar no palco, nada muda: o grupo continua, e a casa também."],
          ["o", "Pode falar de novo? Eu quero lembrar disso na hora."],
          ["t", "Eu tinha escrito um discurso de três páginas. O seu foi melhor. Mas eu vou guardar o meu."],
        ]],
      },
      {
        label: "Deixar a líder falar",
        hint: "+3 harmonia, +6 humor e +2 carisma para {n} · −5 energia para {n} (ela fica nervosa)",
        after: [[
          ["t", "Eu não sei falar bonito. Mas, se uma de vocês esquecer a letra, eu canto junto até você lembrar."],
          ["narrator", "Ninguém responde com palavras. Elas chegam mais perto, até caber todo mundo no mesmo abraço."],
          ["mentor", "Era isso. Eu não mudaria nada."],
        ]],
      },
    ],
  },
  seollal: {
    title: "Seollal",
    lines: [
      ["narrator", "10 de fevereiro é Seollal, o Ano-Novo coreano, um dia para passar com a família. À noite, a rua está quieta."],
      ["mentor", "Fiz tteokguk, a sopa com fatias de bolo de arroz que se toma neste dia. Tem para todo mundo e dá para repetir."],
      ["narrator", "Em volta da mesa baixa, cada uma liga para a sua família. As telas passam de mão em mão."],
      ["t", "A minha avó perguntou se eu estava comendo bem. Virei a câmera pra sopa, e ela bateu palma."],
      ["o", "Senti saudade de casa hoje. Mas foi bom apresentar vocês pra minha família."],
      ["mentor", "Ainda dá tempo de um ensaio curto. Ou a gente deixa o resto da noite para a família."],
    ],
    choices: [
      {
        label: "Parar por hoje",
        hint: "+12 humor e +8 energia para todas · −5 Embalo (nenhuma novidade para os fãs)",
        after: [[
          ["narrator", "Elas repetem a sopa e jogam yut, um jogo de tabuleiro com varetas. Depois ligam de novo, para dar boa noite."],
          ["t", "Ganhei uma partida de yut! As outras quatro a gente não precisa contar."],
          ["mentor", "“Saehae bok mani badeuseyo.” Quer dizer: que vocês tenham muita sorte no ano novo."],
        ]],
      },
      {
        label: "Manter o ensaio",
        hint: "+1,5 no treino atual de cada uma e +2 harmonia · −4 humor e −6 energia para todas",
        after: [[
          ["narrator", "É um ensaio de uma hora, e a sopa fica na panela, em fogo baixo."],
          ["o", "Ensaiei com a chamada ligada. O meu tio já sabe o refrão inteiro."],
          ["mentor", "Pronto, acabou. A sopa continua quente, e o resto da noite é de vocês."],
        ]],
      },
    ],
  },
  corridor: {
    title: "No corredor da TV",
    guest: "Líder da NOCTYRA",
    lines: [
      ["narrator", "Corredor de uma emissora de TV, entre um ensaio e outro. A NOCTYRA, o grupo da Vanta, vem na direção contrária."],
      ["t", "São elas! As cinco que dançam como se fossem uma só. O que a gente faz? Acena? Faz reverência?"],
      ["guest", "Oi! A gente combinou o que ia dizer se encontrasse vocês, e eu acabei de esquecer tudo."],
      ["guest", "A gente gosta muito da música de vocês. Eu canto o refrão no carro todo dia."],
      ["o", "Olha a mão dela. Está tremendo igual à minha."],
      ["mentor", "Elas também são novas e também estão nervosas. Quer que o grupo converse um pouco ou volte ao ensaio?"],
    ],
    choices: [
      {
        label: "Conversar com elas",
        hint: "+8 humor para {n}, +4 Embalo · −4 energia para todas (o descanso acaba na conversa)",
        after: [[
          ["narrator", "Elas trocam balas e histórias de palco. A foto dos dois grupos no corredor deixa os fãs muito felizes."],
          ["t", "Ela me ensinou a respirar contando até quatro quando fico nervosa. Funciona mesmo!"],
          ["guest", "E eu aprendi um passo do refrão de vocês. Bom palco! A gente se vê no próximo programa."],
        ]],
      },
      {
        label: "Voltar ao ensaio",
        hint: "+4 harmonia · −3 humor para {n} (ela queria conversar mais)",
        after: [[
          ["t", "A gente também gosta muito da música de vocês! Bom palco, e até o próximo programa!"],
          ["narrator", "Nos bastidores, o grupo repassa a música inteira de mãos dadas, bem baixinho."],
          ["mentor", "Vocês foram gentis e voltaram ao trabalho. Está ótimo assim."],
        ]],
      },
    ],
  },
  firstWin: {
    title: "O troféu na cozinha",
    lines: [
      ["narrator", "Quase meia-noite. O primeiro troféu do grupo está no meio da mesa da cozinha, do lado da panela de arroz."],
      ["t", "Posso encostar nele de novo? Eu sei que já foram doze vezes."],
      ["o", "Falaram o nome do nosso grupo em primeiro lugar. O NOSSO. Eu ainda não acredito."],
      ["mentor", "O Moonveil cantou em muitos programas e nunca trouxe um destes para casa. Esperei vinte anos por uma noite assim."],
      ["mentor", "Esta noite é a primeira e só acontece uma vez. Fica só entre nós ou ligamos a câmera para os fãs?"],
    ],
    choices: [
      {
        label: "Só entre nós",
        hint: "+5 harmonia e +8 humor para todas · −6 energia para todas (ninguém quer ir dormir)",
        after: [[
          ["narrator", "Cada uma conta qual foi a melhor parte do dia. Às duas da manhã, ainda tem gente contando."],
          ["o", "A minha foi olhar pro lado no palco e ver vocês chorando também."],
          ["mentor", "A minha é agora. Quem quer mais arroz?"],
        ]],
      },
      {
        label: "Agradecer aos fãs",
        hint: "+400 fãs, +5 humor para todas · −2 harmonia (sobra pouco tempo só delas)",
        after: [[
          ["narrator", "A transmissão dura quinze minutos. Elas mostram o troféu, a cozinha e a panela de arroz."],
          ["t", "Li um comentário em voz alta: “gritei tanto que acordei o prédio”. Eu também!"],
          ["mentor", "Câmera desligada. Agora, cama, que amanhã o troféu ainda vai estar aqui."],
        ]],
      },
    ],
  },
  firstFan: {
    title: "O cartaz dobrado",
    guest: "A fã do cartaz",
    lines: [
      ["narrator", "Fim de tarde, na rua da agência. Uma moça espera na calçada com um cartaz velho, dobrado em quatro."],
      ["guest", "Eu ouvia vocês desta calçada antes do debut. Trouxe este cartaz naquela época e fiquei com vergonha de levantar."],
      ["t", "“VOCÊS VÃO LONGE.” Você guardou isto todo esse tempo?"],
      ["guest", "Guardei. Eu vi os programas. Não vim por causa de troféu nenhum: vim dizer que continuo aqui."],
      ["o", "Então a gente já tinha uma fã quando achava que ninguém estava ouvindo?"],
      ["mentor", "Uma primeira fã merece mais do que um autógrafo. Chamamos para um chá ou contamos a história dela aos fãs?"],
    ],
    choices: [
      {
        label: "Convidar para um chá",
        hint: "+5 harmonia e +10 humor para todas · −5 energia para todas (a conversa vai até tarde)",
        after: [[
          ["narrator", "Ela conta qual música ouviu primeiro, e o grupo conta como eram os ensaios que ela escutava da calçada."],
          ["guest", "Vim entregar um cartaz e ganhei uma tarde inteira com vocês. Muito obrigada."],
          ["t", "O cartaz vai ficar na nossa geladeira, com o ímã mais forte que a gente tem."],
        ]],
      },
      {
        label: "Contar para os fãs",
        hint: "+6 Embalo, +200 fãs · −8 energia para todas (o vídeo fica pronto de madrugada)",
        after: [[
          ["guest", "Podem mostrar o cartaz, sim. Só não mostrem o meu rosto, que eu sou tímida."],
          ["narrator", "O vídeo do cartaz emociona muita gente. Outros fãs começam a mostrar os cartazes que também guardaram."],
          ["o", "Tem um monte de gente que esperou em silêncio, igual a ela. A gente não fazia ideia."],
        ]],
      },
    ],
  },
  yearHalf: {
    title: "Um ano e meio",
    lines: [
      ["narrator", "31 de março de 2024. A agência completa um ano e meio, e as sete tiram a foto oficial do grupo no escritório."],
      ["news", "À meia-noite sai “BABYMONS7ER”, o primeiro mini álbum do BABYMONSTER."],
      ["mentor", "Quando a gente começou, só uma sala deste prédio funcionava. Hoje vocês têm um single e um fã-clube."],
      ["t", "E um fotógrafo que já pediu quatro vezes pra gente parar de rir."],
      ["o", "Sabe o que eu queria agora? Mais músicas. Uma só já ficou pequena pra gente."],
      ["mentor", "Que bom ouvir isso, porque eu tenho um convite. Vamos fazer um mini álbum, o primeiro de vocês?"],
      ["narrator", "As sete gritam “SIM” ao mesmo tempo, e a foto sai bem nessa hora. É essa que vai para a parede."],
    ],
  },
  yearHalfLate: {
    title: "A foto oficial",
    lines: [
      ["narrator", "Último dia do mês. A agência já tem mais de um ano e meio, e as sete tiram a foto oficial do grupo no escritório."],
      ["mentor", "Quando a gente começou, só uma sala deste prédio funcionava. Hoje vocês têm um single e um fã-clube."],
      ["t", "E um fotógrafo que já pediu quatro vezes pra gente parar de rir."],
      ["o", "Sabe o que eu queria agora? Mais músicas. Uma só já ficou pequena pra gente."],
      ["mentor", "Que bom ouvir isso, porque eu tenho um convite. Vamos fazer um mini álbum, o primeiro de vocês?"],
      ["narrator", "As sete gritam “SIM” ao mesmo tempo, e a foto sai bem nessa hora. É essa que vai para a parede."],
    ],
  },
  ...BM2_TEXTS["pt-BR"],
};

const en: Texts = {
  morningAfter: {
    title: "The morning after",
    lines: [
      ["narrator", "Seven in the morning, November 27. On the office board, seven names and one date: {date}."],
      ["news", "BABYMONSTER debuted at midnight with the single “BATTER UP.” The video is up on the group's official channel."],
      ["t", "I've watched the video four times. Yesterday they were waiting to debut. Now it's our turn to wait!"],
      ["o", "I got up and checked that my name was still on the board. It was. I checked again after my shower."],
      ["mentor", "It's there and it's staying there. Before the debut: pick a concept, record a single, film an MV and rehearse."],
      ["mentor", "You worked hard to get to this morning. So, is today for resting or for getting started?"],
    ],
    choices: EN_MORNING,
  },
  morningAfterLate: {
    title: "The morning after",
    lines: [
      ["narrator", "Seven in the morning, one day after the final evaluation. On the office board, seven names and one date: {date}."],
      ["t", "The first thing I thought when I woke up was: we have a date. WE HAVE A DATE!"],
      ["o", "I went to check that my name was still on the board. It was. I checked again after my shower."],
      ["mentor", "It's there and it's staying there. Before the debut: pick a concept, record a single, film an MV and rehearse."],
      ["mentor", "You worked hard to get to this morning. So, is today for resting or for getting started?"],
    ],
    choices: EN_MORNING,
  },
  contract: {
    title: "The blue folder",
    guest: "Eom Sora",
    lines: [
      ["narrator", "A visitor with a blue folder and a box of tangerines: Eom Sora, from the music distributor Moraebi."],
      ["guest", "I help new groups pay for their first single. I'm here to offer you 15 million won, today."],
      ["guest", "In return, Moraebi keeps half of the debut single's sales for its first 6 months."],
      ["t", "What if the single doesn't sell much?"],
      ["guest", "Then that's my problem, and you don't pay anything back."],
      ["mentor", "It's an honest offer. The money helps now. If the single sells well, we'd earn more without it."],
      ["mentor", "I'd be happy with either answer. It's your call."],
    ],
    choices: [
      {
        label: "Take the advance",
        hint: "+₩15M now · half of the single's sales go to the distributor for the first 6 months",
        after: [[
          ["narrator", "The ₩15 million arrives the same afternoon. At the bank, you check the number twice."],
          ["o", "How many rehearsals does that pay for? And how many dinners?"],
          ["mentor", "It covers the bills for the next few months. We can all work with a lighter mind."],
        ]],
      },
      {
        label: "Pay our own way",
        hint: "+5 mood for all, and the agency keeps every sale of the single · no money now",
        after: [[
          ["guest", "I understand. Keep my card. Keep the tangerines too."],
          ["t", "So every single we sell is ours? The whole thing?"],
          ["mentor", "The whole thing. So are the bills, so let's spend carefully."],
        ]],
      },
    ],
  },
  secretFriend: {
    title: "Secret Santa",
    lines: [
      ["narrator", "December 24. It's snowing in Mapo. In the living room, a small tree and a pile of handmade presents."],
      ["o", "This year's Secret Santa rule: nobody buys anything. I knitted a scarf. It has three ends. I don't know how."],
      ["t", "It's strange to spend tonight away from home. My mom has called twice to ask if I've had dinner."],
      ["mentor", "When I was in Moonveil, I spent a whole Christmas on a tour bus. This room is much better."],
      ["mentor", "The restaurant down the street is open tonight, and they've invited us. Party here or dinner there?"],
    ],
    choices: [
      {
        label: "Party at the agency",
        hint: "+6 harmony and +8 mood for all · −₩3M (food, cake and decorations)",
        after: [[
          ["narrator", "Opening the presents takes an hour, because everyone wants to guess first. {n} gets the scarf with three ends."],
          ["t", "One end for me, one for {o}, and one for whoever gets cold."],
          ["mentor", "I got a book of hug coupons signed by the whole house. I've used three already."],
        ]],
      },
      {
        label: "Dinner down the street",
        hint: "+5 mood and +6 energy for all · −₩1M, and Secret Santa is a lot shorter",
        after: [[
          ["narrator", "The owner pushes the tables together and serves hot soup. The presents are opened right there, in ten minutes."],
          ["o", "We walked home in the snow, and the scarf kept three people warm at once."],
          ["mentor", "Ten o'clock and everyone's in bed. That was my present."],
        ]],
      },
    ],
  },
  firstSun: {
    title: "January first",
    lines: [
      ["narrator", "January 1, 2024, almost eight in the morning. The whole house climbs the hill in the park to watch the sky get light."],
      ["mentor", "A year ago I said I wanted seven of you on a stage. Now that stage has a date: {date}."],
      ["t", "This year my grandma is going to see me sing with a group. I told her yesterday. She cried, and so did I."],
      ["o", "The reserves got up early to come with us, and they even brought hot tea for everybody."],
      ["mentor", "The first day of the year is a good day to make a promise out loud. Who is yours for?"],
    ],
    choices: [
      EN_TO_SEVEN,
      {
        label: "To the reserves",
        hint: "+10 mood and +2 in each reserve's weakest stat · −3 mood for each of the seven",
        after: [[
          ["narrator", "You promise that the reserves will be trained with the same care until they have a stage of their own."],
          ["o", "I was hoping for a promise too. But that one's fair."],
          ["t", "We'll help. I'll teach our choreography to anyone who wants to learn."],
          ["mentor", "Then it's a promise from the whole house. I'll hold you to it."],
        ]],
      },
    ],
  },
  firstSunSeven: {
    title: "January first",
    lines: [
      ["narrator", "January 1, 2024, almost eight in the morning. The whole house climbs the hill in the park to watch the sky get light."],
      ["mentor", "A year ago I said I wanted seven of you on a stage. Now that stage has a date: {date}."],
      ["t", "This year my grandma is going to see me sing with a group. I told her yesterday. She cried, and so did I."],
      ["o", "There are fans awake at this hour just to wish us a happy new year. Look at all these messages!"],
      ["mentor", "The first day of the year is a good day to make a promise out loud. Who is yours for?"],
    ],
    choices: [
      EN_TO_SEVEN,
      {
        label: "To the fans",
        hint: "+150 fans · −5 energy for all (they film the video in the cold)",
        after: [[
          ["narrator", "They film a short video right there and promise the fans a debut made with a lot of care."],
          ["t", "I said it all way too fast because my teeth were chattering."],
          ["o", "Somebody already answered: “happy new year, I'm waiting for the debut!”"],
        ]],
      },
    ],
  },
  snowShoot: {
    title: "One more scene",
    guest: "Tak Nari",
    lines: [
      ["narrator", "It starts to snow hard. Tak Nari, the director of the MV, calls from an old street with her camera already set up."],
      ["guest", "Exterior. Late afternoon. Real snow. A scene like this would make your MV even prettier."],
      ["guest", "The MV is already good without it. If you want to shoot, it has to be today, while it's snowing."],
      ["t", "I want to! I just need to find my other glove."],
      ["o", "It's freezing out there, and there's fresh hot chocolate in here."],
      ["mentor", "It's three hours of filming in the snow. Do we go, or leave the MV as it is?"],
    ],
    choices: [
      {
        label: "Film in the snow",
        hint: "+4 points for the MV's score · −12 energy for all (three hours in the cold)",
        after: [[
          ["narrator", "In the scene, the group slowly crosses the street while the snow falls. They get it on the first take."],
          ["t", "I slipped at the end and started laughing. The director says she's keeping it in the MV!"],
          ["guest", "Interior, car. Seven people sharing one blanket. Cut. That one I kept just for me."],
        ]],
      },
      {
        label: "Stay in and keep warm",
        hint: "+4 harmony and +4 mood for all · the MV doesn't get the new scene",
        after: [[
          ["guest", "Got it. The MV is still great. Tell the cast to rest well."],
          ["narrator", "They spend the afternoon in their socks on the studio floor, with hot chocolate, watching the snow."],
          ["o", "We built a snowman on the sidewalk. He's the size of a mug."],
        ]],
      },
    ],
  },
  lateCostume: {
    title: "Seven outfits",
    lines: [
      ["narrator", "The debut is close. The workshop calls: the outfits for the first stage won't be ready in time."],
      ["t", "None of the seven?"],
      ["mentor", "None. They're very sorry, and they sent over the fabric, already cut."],
      ["o", "I can sew on a button! I mean, I've sewn on ONE button."],
      ["mentor", "I used to sew Moonveil's outfits. I can teach you, but we'd be up all night."],
      ["mentor", "Or we rent seven outfits that are ready to wear. They're pretty, but they aren't cheap."],
    ],
    choices: [
      {
        label: "Sew them ourselves",
        hint: "+5 harmony and +4 mood for all · −12 energy for all (it takes all night)",
        after: [[
          ["narrator", "The neighbors lend us their machines. At five in the morning, seven finished outfits hang in the practice room."],
          ["t", "I sewed my sleeve on backwards twice. The third time it was perfect."],
          ["mentor", "You're going on stage in clothes you made yourselves. Nobody can rent that."],
        ]],
      },
      {
        label: "Rent the outfits",
        hint: "+5 energy for all (a full night's sleep) · −₩6M (rental and fittings)",
        after: [[
          ["narrator", "The rented outfits arrive in the morning, each in a bag with the name of whoever is wearing it."],
          ["o", "Mine fit on the first try. It didn't even need a pin!"],
          ["mentor", "Everybody slept well, and that shows on stage too."],
        ]],
      },
    ],
  },
  halfHour: {
    title: "What I wish I'd heard",
    lines: [
      ["narrator", "The night before the debut. After the last rehearsal, Han Seol sits on the edge of the stage and calls the seven over."],
      ["mentor", "Half an hour before Moonveil's first stage, everyone told me the same thing: “don't make a mistake.”"],
      ["mentor", "I spent that half hour thinking only about mistakes. I barely remember the song."],
      ["t", "What did you want to hear?"],
      ["mentor", "“If you make a mistake, we're still with you.” That's all. I would have been so much happier up there."],
      ["mentor", "Somebody should tell them that now. Will you say it, or should their leader, {n}?"],
    ],
    choices: [
      {
        label: "I'll tell them",
        hint: "+8 mood for all · −4 mood for {n} (she had a speech ready)",
        after: [[
          ["narrator", "You tell them that if somebody makes a mistake, nothing changes: the group goes on, and so does this house."],
          ["o", "Can you say that again? I want to remember it when we're up there."],
          ["t", "I'd written a three-page speech. Yours was better. I'm still keeping mine, though."],
        ]],
      },
      {
        label: "Let the leader speak",
        hint: "+3 harmony, +6 mood and +2 charisma for {n} · −5 energy for {n} (she gets nervous)",
        after: [[
          ["t", "I'm no good at speeches. But if one of you forgets the words, I'll sing along until you remember."],
          ["narrator", "Nobody answers with words. They just move closer, until everyone fits in the same hug."],
          ["mentor", "That was it. I wouldn't change a thing."],
        ]],
      },
    ],
  },
  seollal: {
    title: "Seollal",
    lines: [
      ["narrator", "February 10 is Seollal, Korean New Year, a day to spend with family. By evening, the street is quiet."],
      ["mentor", "I made tteokguk, the soup with sliced rice cakes we eat on this day. There's plenty, so have seconds."],
      ["narrator", "Around the low table, each of them calls her family. The screens go from hand to hand."],
      ["t", "My grandma asked if I was eating well. I pointed the camera at the soup, and she clapped."],
      ["o", "I've been missing home today. But it was nice to introduce you all to my family."],
      ["mentor", "There's still time for a short rehearsal. Or we leave the rest of the evening for family."],
    ],
    choices: [
      {
        label: "Call it a day",
        hint: "+12 mood and +8 energy for all · −5 Momentum (nothing new for the fans)",
        after: [[
          ["narrator", "They have seconds and play yut, a board game with wooden sticks. Then they call home again to say good night."],
          ["t", "I won a round of yut! We don't need to talk about the other four."],
          ["mentor", "“Saehae bok mani badeuseyo.” It means: may you have lots of luck in the new year."],
        ]],
      },
      {
        label: "Keep the rehearsal",
        hint: "+1.5 in each one's current training and +2 harmony · −4 mood and −6 energy for all",
        after: [[
          ["narrator", "The rehearsal lasts one hour, and the soup stays on the stove, on low heat."],
          ["o", "I rehearsed with the call still on. My uncle knows the whole chorus now."],
          ["mentor", "There, all done. The soup is still hot, and the rest of the night is yours."],
        ]],
      },
    ],
  },
  corridor: {
    title: "In the TV station hallway",
    guest: "NOCTYRA's leader",
    lines: [
      ["narrator", "A hallway at a TV station, between rehearsals. NOCTYRA, Vanta's group, is walking toward us."],
      ["t", "It's them! The five who dance as if they were one person. What do we do? Wave? Bow?"],
      ["guest", "Hi! We practiced what to say if we ever ran into you, and I just forgot all of it."],
      ["guest", "We really love your song. I sing the chorus in the car every day."],
      ["o", "Look at her hand. It's shaking just like mine."],
      ["mentor", "They're new too, and they're nervous too. Should the group stay and talk, or get back to rehearsal?"],
    ],
    choices: [
      {
        label: "Stay and talk",
        hint: "+8 mood for {n}, +4 Momentum · −4 energy for all (there goes the break)",
        after: [[
          ["narrator", "They trade candy and stage stories. A photo of both groups in the hallway makes a lot of fans happy."],
          ["t", "She taught me to breathe and count to four when I'm nervous. It really works!"],
          ["guest", "And I learned a step from your chorus. Have a great stage! See you on the next show."],
        ]],
      },
      {
        label: "Back to rehearsal",
        hint: "+4 harmony · −3 mood for {n} (she wanted to talk longer)",
        after: [[
          ["t", "We really like your song too! Have a great stage, and see you on the next show!"],
          ["narrator", "Backstage, the group holds hands and goes through the whole song, very softly."],
          ["mentor", "You were kind, and then you got back to work. That's just fine."],
        ]],
      },
    ],
  },
  firstWin: {
    title: "A trophy in the kitchen",
    lines: [
      ["narrator", "Almost midnight. The group's first trophy is in the middle of the kitchen table, next to the rice pot."],
      ["t", "Can I touch it again? I know, I know, that makes twelve times."],
      ["o", "They called our group's name for first place. OURS. I still can't believe it."],
      ["mentor", "Moonveil sang on a lot of shows and never brought one of these home. I've waited twenty years for a night like this."],
      ["mentor", "This is the first one, and tonight only happens once. Just us, or do we turn on the camera for the fans?"],
    ],
    choices: [
      {
        label: "Just us",
        hint: "+5 harmony and +8 mood for all · −6 energy for all (nobody wants to go to bed)",
        after: [[
          ["narrator", "Each one tells the best part of her day. At two in the morning they're still going."],
          ["o", "Mine was looking to the side on stage and seeing all of you crying too."],
          ["mentor", "Mine is right now. Who wants more rice?"],
        ]],
      },
      {
        label: "Thank the fans",
        hint: "+400 fans, +5 mood for all · −2 harmony (little time left just for them)",
        after: [[
          ["narrator", "The live video lasts fifteen minutes. They show the trophy, the kitchen and the rice pot."],
          ["t", "I read a comment out loud: “I screamed so loud I woke up the building.” Me too!"],
          ["mentor", "Camera's off. Now bed. The trophy will still be here tomorrow."],
        ]],
      },
    ],
  },
  firstFan: {
    title: "The folded sign",
    guest: "The fan with the sign",
    lines: [
      ["narrator", "Late afternoon, outside the agency. A young woman is waiting on the sidewalk with an old sign, folded in four."],
      ["guest", "I used to listen to you from this sidewalk before the debut. I made this sign back then and was too shy to hold it up."],
      ["t", "“YOU'LL GO FAR.” You kept this the whole time?"],
      ["guest", "I did. I watched the shows. I'm not here about any trophy: I came to say I'm still around."],
      ["o", "So we already had a fan back when we thought nobody was listening?"],
      ["mentor", "A first fan deserves more than an autograph. Do we invite her in for tea, or tell the fans her story?"],
    ],
    choices: [
      {
        label: "Invite her for tea",
        hint: "+5 harmony and +10 mood for all · −5 energy for all (they talk until late)",
        after: [[
          ["narrator", "She tells them which song she heard first, and they tell her about the rehearsals she used to hear from outside."],
          ["guest", "I came to drop off a sign and I got a whole afternoon with you. Thank you so much."],
          ["t", "The sign is going on our fridge, with the strongest magnet we have."],
        ]],
      },
      {
        label: "Tell the fans",
        hint: "+6 Momentum, +200 fans · −8 energy for all (the video isn't done until late at night)",
        after: [[
          ["guest", "Sure, you can show the sign. Just not my face, please. I'm shy."],
          ["narrator", "The video of the sign touches a lot of people. Other fans start showing the signs they had kept too."],
          ["o", "So many people were waiting quietly, just like her. We had no idea."],
        ]],
      },
    ],
  },
  yearHalf: {
    title: "A year and a half",
    lines: [
      ["narrator", "March 31, 2024. The agency is a year and a half old, and the seven are taking their official group photo at the office."],
      ["news", "“BABYMONS7ER,” BABYMONSTER's first mini album, comes out at midnight."],
      ["mentor", "When we started, only one room in this building worked. Now you have a single and a fan club."],
      ["t", "And a photographer who has asked us to stop laughing four times."],
      ["o", "You know what I want now? More songs. Just one isn't enough for us anymore."],
      ["mentor", "I'm glad you said that, because I have an invitation. Shall we make a mini album, your very first?"],
      ["narrator", "All seven shout “YES” at once, and that's exactly when the camera clicks. That's the one that goes on the wall."],
    ],
  },
  yearHalfLate: {
    title: "The official photo",
    lines: [
      ["narrator", "The last day of the month. The agency is over a year and a half old, and the seven are taking their official photo."],
      ["mentor", "When we started, only one room in this building worked. Now you have a single and a fan club."],
      ["t", "And a photographer who has asked us to stop laughing four times."],
      ["o", "You know what I want now? More songs. Just one isn't enough for us anymore."],
      ["mentor", "I'm glad you said that, because I have an invitation. Shall we make a mini album, your very first?"],
      ["narrator", "All seven shout “YES” at once, and that's exactly when the camera clicks. That's the one that goes on the wall."],
    ],
  },
  ...BM2_TEXTS.en,
};
export const getPhase2Scenes = (locale: Locale): Record<Phase2SceneId, SceneText> => (locale === "pt-BR" ? pt : en);
