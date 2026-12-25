import type { Locale } from "@/lib/i18n/config";

import type { SceneMeta, SceneText } from "./phase1-scenes";

/**
 * Scenes that cross the story of our group with the one of BABYMONSTER, in every Fase (asked by Kelvin on 25 Dec 2026).
 * Something real happened to them, on its real date, and our group does something about it: that is the choice.
 *
 * Rules: BABYMONSTER are real people, so they never speak, never appear and never meet our characters. Only the narrator and the
 * "news" speaker say the name of the group. Nothing about ages, health, who was missing or why, and no invented number. `source`
 * is the page where the fact was checked. The rest (the student, the bakery, the covers) is fiction.
 *
 * The scenes of each Fase join the family of that Fase (phase1-scenes.ts, phase2-scenes.ts), so the rules of those files are the rules
 * here too: every line is true in every save, no line counts the trainees, and a scene may play some days after its date. The two of
 * Fase 0 are opened by phase0.ts: the first one on its day, the second right after the news that closes the Fase.
 */
export type BmSceneMeta = SceneMeta & { source: string };

export type Bm0Id = "twoNames" | "posterNight";
export type Bm1Id = "danceCover" | "evaluationNight" | "allSeven" | "sameFan" | "beforeThem";
export type Bm2Id = "batterCover" | "balladNight" | "tourTalk";

export const BM0_SCENES: Record<Bm0Id, BmSceneMeta> = {
  // YG in May 2021: "It is true that we are preparing to launch a new girl group." The two names: allkpop.com/article/2022/12/more-information-and-rumors-about-yg-entertainments-new-girl-group
  twoNames: {
    date: "2022-11-15", source: "https://www.soompi.com/article/1469830wpp/yg-entertainment-to-reportedly-launch-new-girl-group-this-year-agency-comments",
    bg: ["agency", "agency", "agency"], bgAfter: ["studio", "agency"],
    effects: [{ all: { attrs: { weakest: 1 }, energy: -8 } }, { all: { mood: 8, energy: 6 }, skipDay: "all" }],
  },
  posterNight: {
    date: "2022-12-30", source: "https://www.soompi.com/article/1560786wpp",
    condition: "Right after the news of the poster, the last evening of Fase 0.",
    bg: ["studio"],
    effects: [{ money: -1, fans: 40, all: { mood: 3 } }, { all: { mood: 2, energy: -4, attrs: { weakest: 1 } } }],
  },
};
export const BM1_SCENES: Record<Bm1Id, BmSceneMeta> = {
  danceCover: {
    date: "2023-01-21", source: "https://www.soompi.com/article/1563511wpp/watch-ygs-new-girl-group-babymonster-shows-off-their-dance-moves-in-new-performance-video",
    bg: ["studio"],
    effects: [{ fans: 80, all: { energy: -8, attrs: { dance: 1 } } }, { harmony: 4, all: { mood: 5, energy: -4 } }],
  },
  evaluationNight: {
    date: "2023-03-17", source: "https://cms.yg-life.com/archives/181799?lang=en",
    bg: ["agency"],
    effects: [{ all: { mood: -2, attrs: { weakest: 1.5 } } }, { money: -1, fans: 50, all: { mood: 5 } }],
  },
  allSeven: {
    date: "2023-05-13", source: "https://www.soompi.com/article/1586616wpp/watch-yg-entertainment-founder-yang-hyun-suk-announces-final-babymonster-lineup-in-plot-twist-reveal",
    bg: ["agency"],
    effects: [{ money: -1, all: { mood: 8 } }, { harmony: 5, all: { mood: -2 } }],
  },
  sameFan: {
    date: "2023-08-27", source: "https://cms.yg-life.com/archives/185282?lang=en",
    bg: ["street"], bgAfter: ["street", "studio"],
    effects: [{ fans: 60, all: { energy: -5, attrs: { vocal: 1 } } }, { hype: 5, all: { mood: 4, energy: -3 } }],
  },
  beforeThem: {
    date: "2023-11-21", source: "https://www.soompi.com/article/1625879wpp/watch-yg-kicks-off-countdown-to-babymonsters-debut-with-1st-teasers-of-chiquita",
    bg: ["agency"], bgAfter: ["street", "studio"],
    effects: [{ money: -1, all: { mood: 9, energy: -5 } }, { harmony: 2, all: { energy: -8, attrs: { weakest: 1 } } }],
  },
};
export const BM2_SCENES: Record<Bm2Id, BmSceneMeta> = {
  batterCover: {
    date: "2023-12-02", source: "https://www.soompi.com/article/1628534wpp/watch-ygs-new-girl-group-babymonster-makes-long-awaited-debut-with-batter-up-mv",
    bg: ["studio"],
    effects: [{ fans: 200, hype: 4, all: { energy: -10 } }, { harmony: 4, all: { mood: 6, energy: -3 } }],
  },
  balladNight: {
    date: "2024-02-03", condition: "They already debuted. The cover goes to the wall of the fans.", source: "https://www.soompi.com/article/1640281wpp/watch-babymonster-returns-with-enchanting-mv-for-new-single-stuck-in-the-middle",
    bg: ["agency"], bgAfter: ["studio", "agency"],
    effects: [{ fans: 250, all: { energy: -8, attrs: { vocal: 1 } }, rule: "The fans write about the cover on the wall." }, { hype: -3, all: { mood: 6, energy: 8 } }],
  },
  tourTalk: {
    date: "2024-03-19", condition: "They already debuted.", source: "https://cms.yg-life.com/archives/187477?lang=en",
    bg: ["agency"],
    effects: [{ fans: 300, all: { energy: -8, mood: 3 } }, { money: -2, hype: 5, all: { attrs: { charisma: 1 } } }],
  },
};

type Texts<Id extends string> = Record<Locale, Record<Id, SceneText>>;

export const BM0_TEXTS: Texts<Bm0Id> = {
  "pt-BR": {
    twoNames: {
      title: "Dois nomes registrados",
      lines: [
        ["narrator", "Novembro de 2022. No sofá do escritório, os celulares mostram o assunto do momento nos fóruns de K-pop."],
        ["news", "A YG já confirmou que prepara um novo girl group. Em 2020, ela registrou dois nomes: “Baby Monsters” e “BaeMon”."],
        ["narrator", "Ninguém sabe quantas integrantes são, nem quando elas estreiam."],
        ["t", "Então tem um grupo treinando agora mesmo, igual à gente, e ninguém viu o rosto delas ainda."],
        ["o", "E se elas estrearem muito antes de nós?"],
        ["mentor", "Vão estrear quando estiverem prontas. Vocês também. Agora, ninguém aqui vai conseguir dormir. O que a gente faz?"],
      ],
      choices: [
        {
          label: "Treinar até mais tarde",
          hint: "+1 no ponto mais fraco de cada uma · −8 energia para todas",
          after: [[
            ["narrator", "Elas repetem a mesma coreografia até as onze da noite. A última a sair apaga a luz e tranca a porta."],
            ["t", "Quando esse grupo aparecer, eu quero lembrar que a gente também estava treinando."],
            ["mentor", "Então anota a data de hoje no caderno. Um dia você vai contar essa história."],
          ]],
        },
        {
          label: "Noite de palpites",
          hint: "+8 humor e +6 energia para todas · ninguém treina hoje",
          after: [[
            ["narrator", "Cada uma escreve um palpite num papel: quantas integrantes, que estilo de música e que mês de estreia."],
            ["o", "Eu escrevi sete integrantes. Sete é um número bonito para um grupo."],
            ["mentor", "Vou guardar os papéis na gaveta. Quando sair a notícia, a gente confere."],
          ]],
        },
      ],
    },
    posterNight: {
      title: "A noite do pôster",
      lines: [
        ["narrator", "Noite de 30 de dezembro. O pôster da YG está aberto em todos os celulares da sala de ensaio."],
        ["t", "São sete sombras. Dá para ver a pose de cada uma, mas não o rosto."],
        ["o", "No dia 1º, à meia-noite, a gente descobre quem são. Falta tão pouco!"],
        ["mentor", "Vocês estão com muita vontade de fazer alguma coisa. Eu também estou. Vamos aproveitar?"],
      ],
      choices: [
        {
          label: "Fazer o nosso pôster",
          hint: "+40 fãs, +3 humor para todas · −₩1 mi (lençol, lâmpada e impressão)",
          after: [[
            ["narrator", "Com um lençol e uma lâmpada, as sombras delas na parede viram o primeiro pôster da agência."],
            ["t", "Ficou um pouco torto, mas eu sei direitinho qual sombra é a minha."],
            ["mentor", "Já publiquei. Tem gente nos comentários perguntando quem são vocês."],
          ]],
        },
        {
          label: "Escrever as metas do ano",
          hint: "+2 humor e +1 no ponto mais fraco de cada uma · −4 energia para todas",
          after: [[
            ["narrator", "Cada uma escreve uma meta para 2023, cola no espelho e treina essa meta até a hora de dormir."],
            ["o", "A minha é cantar uma música inteira dançando, sem perder o ar."],
            ["mentor", "Boa meta. No fim do ano que vem a gente lê todas de novo."],
          ]],
        },
      ],
    },
  },
  en: {
    twoNames: {
      title: "Two registered names",
      lines: [
        ["narrator", "November 2022. On the office couch, every phone shows what the K-pop forums are talking about."],
        ["news", "YG has already confirmed that it's preparing a new girl group. In 2020 it registered two names: “Baby Monsters” and “BaeMon”."],
        ["narrator", "Nobody knows how many members there are, or when they will debut."],
        ["t", "So there's a group training right now, just like us, and nobody has seen their faces yet."],
        ["o", "What if they debut long before we do?"],
        ["mentor", "They'll debut when they're ready. So will you. Now, nobody here is going to sleep. What do we do?"],
      ],
      choices: [
        {
          label: "Train until late",
          hint: "+1 in each one's weakest stat · −8 energy for all",
          after: [[
            ["narrator", "They repeat the same routine until eleven at night. The last one out turns off the light and locks the door."],
            ["t", "When that group shows up, I want to remember that we were training too."],
            ["mentor", "Then write today's date in your notebook. One day you'll tell this story."],
          ]],
        },
        {
          label: "A night of guesses",
          hint: "+8 mood and +6 energy for all · nobody trains today",
          after: [[
            ["narrator", "Each of them writes her guesses on paper: how many members, what kind of music and which month they debut."],
            ["o", "I wrote seven members. Seven is a nice number for a group."],
            ["mentor", "I'll keep the papers in the drawer. When the news comes out, we'll check."],
          ]],
        },
      ],
    },
    posterNight: {
      title: "The night of the poster",
      lines: [
        ["narrator", "The night of December 30. YG's poster is open on every phone in the practice room."],
        ["t", "Seven shadows. You can see how each of them is posing, but not their faces."],
        ["o", "On January 1, at midnight, we find out who they are. It's so close!"],
        ["mentor", "You all want to do something right now. So do I. Shall we?"],
      ],
      choices: [
        {
          label: "Make our own poster",
          hint: "+40 fans, +3 mood for all · −₩1M (bedsheet, lamp and printing)",
          after: [[
            ["narrator", "With a bedsheet and a lamp, their shadows on the wall become the agency's first poster."],
            ["t", "It came out a little crooked, but I know exactly which shadow is mine."],
            ["mentor", "I've posted it. People in the comments are asking who you are."],
          ]],
        },
        {
          label: "Write next year's goals",
          hint: "+2 mood and +1 in each one's weakest stat · −4 energy for all",
          after: [[
            ["narrator", "Each of them writes a goal for 2023, sticks it on the mirror and works on it until bedtime."],
            ["o", "Mine is to sing a whole song while dancing without running out of breath."],
            ["mentor", "Good goal. At the end of next year we'll read them all again."],
          ]],
        },
      ],
    },
  },
};

export const BM1_TEXTS: Texts<Bm1Id> = {
  "pt-BR": {
    danceCover: {
      title: "O vídeo de dança",
      lines: [
        ["narrator", "O primeiro vídeo de dança do BABYMONSTER saiu há poucos dias. Na sala de ensaio, ele toca sem parar."],
        ["news", "No vídeo, cinco integrantes do BABYMONSTER dançam uma coreografia de Leejung Lee."],
        ["t", "Eu já aprendi o começo só de olhar. Falta a parte em que elas trocam de lugar."],
        ["o", "Eu fico no meio! Quer dizer, se vocês deixarem."],
        ["mentor", "Muita gente publica cover na internet. É um bom treino, mas as pessoas vão comparar. O que vocês preferem?"],
      ],
      choices: [
        {
          label: "Gravar e publicar",
          hint: "+80 fãs, +1 dança para todas · −8 energia para todas",
          after: [[
            ["narrator", "Elas gravam doze vezes. Na décima terceira, ninguém erra a troca de lugares."],
            ["o", "Olha este comentário: “Eu procurava covers e acabei gostando de vocês”."],
            ["t", "Já li três vezes. Vou ler de novo."],
          ]],
        },
        {
          label: "Aprender só por diversão",
          hint: "+4 harmonia, +5 humor para todas · −4 energia para todas",
          after: [[
            ["narrator", "Sem câmera ligada, elas erram, riem e ensinam os passos umas às outras até o fim da tarde."],
            ["t", "Eu ensinei a troca de lugares para a {o}, e ela me ensinou o giro."],
            ["mentor", "Hoje vocês dançaram olhando uma para a outra. Quero ver isso em todo ensaio."],
          ]],
        },
      ],
    },
    evaluationNight: {
      title: "Sexta-feira na TV",
      lines: [
        ["narrator", "Toda sexta sai um episódio de “Last Evaluation”, a série que mostra a avaliação final do BABYMONSTER."],
        ["news", "As sete candidatas se preparam para a última avaliação. O resultado ainda não foi anunciado."],
        ["t", "Elas cantam na frente da banca e depois escutam os comentários. Igual à nossa avaliação do fim do mês!"],
        ["o", "Eu escuto cada comentário e penso: será que falariam isso para mim também?"],
        ["mentor", "Dá para estudar com um caderno na mão. Também dá para só torcer, com pipoca. Como vai ser hoje?"],
      ],
      choices: [
        {
          label: "Assistir e anotar",
          hint: "+1,5 no ponto mais fraco de cada uma · −2 humor para todas (virou aula)",
          after: [[
            ["narrator", "Um caderno passa de mão em mão. No fim do episódio, ele tem duas páginas de conselhos."],
            ["t", "Anotei três conselhos, e os três servem para mim."],
            ["mentor", "Ótimo. No próximo ensaio a gente começa por eles."],
          ]],
        },
        {
          label: "Chamar os vizinhos",
          hint: "+50 fãs, +5 humor para todas · −₩1 mi (pipoca e refrigerante)",
          after: [[
            ["narrator", "A dona da padaria traz pão doce, e os filhos dela trazem cartazes. Falta lugar no sofá."],
            ["o", "A dona da padaria me perguntou quando é a NOSSA estreia!"],
            ["mentor", "Eu respondi que ela vai ser a primeira a saber."],
          ]],
        },
      ],
    },
    allSeven: {
      title: "Entraram as sete",
      lines: [
        ["narrator", "A YG anunciou a escalação do BABYMONSTER. Primeiro, cinco nomes. No fim do vídeo, a surpresa: entraram as sete."],
        ["t", "Eu chorei quando falaram que eram as sete. E eu nem conheço elas!"],
        ["o", "Fiquei tão feliz por elas. Depois fiquei pensando em como vai ser aqui."],
        ["mentor", "O nosso grupo vai ter sete lugares. Não posso prometer um lugar para ninguém, mas prometo dizer sempre a verdade."],
        ["narrator", "A sala fica quieta. {n} olha para {o}, e as duas olham para você."],
      ],
      choices: [
        {
          label: "Comemorar com um bolo",
          hint: "+8 humor para todas · −₩1 mi (o bolo é grande)",
          after: [[
            ["narrator", "O bolo tem sete velas, uma para cada integrante do BABYMONSTER. As nossas sopram todas juntas."],
            ["t", "Fiz um pedido. Não posso contar, mas acho que todo mundo aqui pediu a mesma coisa."],
            ["mentor", "Comam devagar. Amanhã a gente trabalha por esse pedido."],
          ]],
        },
        {
          label: "Conversar com calma",
          hint: "+5 harmonia · −2 humor para todas (o assunto é difícil)",
          after: [[
            ["narrator", "Cada uma diz em voz alta por que quer estrear. Ninguém interrompe ninguém."],
            ["o", "Eu achava que só eu tinha medo de ficar de fora."],
            ["mentor", "Agora vocês sabem o que cada uma sente. É assim que se vira um grupo."],
          ]],
        },
      ],
    },
    sameFan: {
      title: "A garota do chaveiro",
      guest: "Bomi",
      lines: [
        ["narrator", "Na porta da agência, uma estudante chamada Bomi para quando vê {n}. Na mochila dela, um chaveiro do BABYMONSTER."],
        ["guest", "Eu passo aqui todo dia depois da aula! Vocês são as meninas que ensaiam aí dentro, não são?"],
        ["t", "Somos! E você gosta de “DREAM”, né? Vi o chaveiro. O clipe passou de 50 milhões de visualizações agora em agosto!"],
        ["guest", "Eu ouço no ônibus todos os dias! Vocês acham que dá para ser fã de dois grupos ao mesmo tempo?"],
        ["o", "Claro que dá! Eu sou fã de uns vinte."],
        ["mentor", "Ela tem dez minutos até o ônibus. O que a gente mostra para ela?"],
      ],
      choices: [
        {
          label: "Cantar “DREAM” com ela",
          hint: "+60 fãs, +1 vocal para todas · −5 energia para todas",
          after: [[
            ["narrator", "Elas cantam o refrão com a Bomi ali mesmo, na calçada. Quem espera o ônibus bate palma no ritmo."],
            ["guest", "Vocês cantam muito bem! Hoje eu ganhei o meu segundo grupo favorito!"],
            ["t", "E eu ganhei a minha primeira fã de mochila."],
          ]],
        },
        {
          label: "Abrir o ensaio para ela",
          hint: "+5 expectativa, +4 humor para todas · −3 energia para todas",
          after: [[
            ["narrator", "Bomi assiste ao ensaio sentada no chão, com a mochila no colo, e perde o ônibus de propósito."],
            ["guest", "Vou contar para a escola inteira que eu vi um ensaio de verdade. Posso?"],
            ["mentor", "Pode. E avisa a sua mãe que você vai pegar o próximo ônibus."],
          ]],
        },
      ],
    },
    beforeThem: {
      title: "Vez de rebater",
      lines: [
        ["narrator", "Faltam poucos dias para a estreia do BABYMONSTER e para a noite da nossa avaliação final."],
        ["news", "O single de estreia é “BATTER UP”, a frase do beisebol que chama a próxima pessoa a rebater. Sai em 27 de novembro."],
        ["t", "Eu gosto dessa frase. Parece que estão chamando a gente também."],
        ["o", "Eu estou tão nervosa que arrumei o armário duas vezes."],
        ["mentor", "Tem um lugar para treinar rebatida aqui perto. Gritar e acertar uma bola ajuda bastante. Ou a gente ensaia mais uma vez."],
      ],
      choices: [
        {
          label: "Ir rebater bolas",
          hint: "+9 humor para todas · −5 energia para todas, −₩1 mi (as fichas)",
          after: [[
            ["narrator", "{n} erra dez bolas seguidas. Quando acerta a décima primeira, dá um grito que assusta o dono do lugar."],
            ["t", "ACERTEI! Vocês viram? Alguém filmou?"],
            ["mentor", "Eu filmei. Lembra dessa sensação na noite da avaliação."],
          ]],
        },
        {
          label: "Ensaiar mais uma vez",
          hint: "+2 harmonia, +1 no ponto mais fraco de cada uma · −8 energia para todas",
          after: [[
            ["narrator", "Uma vez vira cinco. Na última, ninguém precisa contar os tempos em voz alta."],
            ["o", "Acabou o nervosismo. Acho que eu gastei tudo dançando."],
            ["mentor", "Agora descansem. Vocês já sabem o que fazer."],
          ]],
        },
      ],
    },
  },
  en: {
    danceCover: {
      title: "The dance video",
      lines: [
        ["narrator", "BABYMONSTER's first dance video came out a few days ago. In the practice room, it plays nonstop."],
        ["news", "In the video, five BABYMONSTER members dance to choreography by Leejung Lee."],
        ["t", "I learned the beginning just by watching. I'm missing the part where they switch places."],
        ["o", "I'll take the middle! I mean, if you let me."],
        ["mentor", "Lots of people post covers online. It's good training, but people will compare. What would you rather do?"],
      ],
      choices: [
        {
          label: "Film it and post it",
          hint: "+80 fans, +1 dance for all · −8 energy for all",
          after: [[
            ["narrator", "They film it twelve times. On the thirteenth, nobody misses the switch."],
            ["o", "Look at this comment: “I was looking for covers and ended up liking you”."],
            ["t", "I've read it three times. I'm going to read it again."],
          ]],
        },
        {
          label: "Learn it just for fun",
          hint: "+4 harmony, +5 mood for all · −4 energy for all",
          after: [[
            ["narrator", "With no camera on, they make mistakes, laugh and teach each other the steps until the evening."],
            ["t", "I taught {o} the switch, and she taught me the turn."],
            ["mentor", "Today you danced looking at each other. I want to see that in every rehearsal."],
          ]],
        },
      ],
    },
    evaluationNight: {
      title: "Friday on TV",
      lines: [
        ["narrator", "Every Friday there's a new episode of “Last Evaluation”, the series about BABYMONSTER's final evaluation."],
        ["news", "The seven candidates are getting ready for their last evaluation. The result hasn't been announced yet."],
        ["t", "They sing in front of the judges and then listen to the comments. Just like our evaluation at the end of the month!"],
        ["o", "I listen to every comment and wonder if they'd say the same to me."],
        ["mentor", "You can study it with a notebook. Or you can just cheer, with popcorn. What will it be tonight?"],
      ],
      choices: [
        {
          label: "Watch and take notes",
          hint: "+1.5 in each one's weakest stat · −2 mood for all (it turned into class)",
          after: [[
            ["narrator", "A notebook goes from hand to hand. By the end of the episode, it has two pages of advice."],
            ["t", "I wrote down three tips, and all three are for me."],
            ["mentor", "Great. That's where we start at the next rehearsal."],
          ]],
        },
        {
          label: "Invite the neighbors",
          hint: "+50 fans, +5 mood for all · −₩1M (popcorn and soda)",
          after: [[
            ["narrator", "The bakery owner brings sweet bread, and her kids bring signs. There's no room left on the couch."],
            ["o", "The bakery owner asked me when OUR debut is!"],
            ["mentor", "I told her she'll be the first to know."],
          ]],
        },
      ],
    },
    allSeven: {
      title: "All seven made it",
      lines: [
        ["narrator", "YG announced BABYMONSTER's lineup. First, five names. At the end of the video, the surprise: all seven made it."],
        ["t", "I cried when they said it was all seven. And I don't even know them!"],
        ["o", "I was so happy for them. Then I started thinking about how it will be here."],
        ["mentor", "Our group will have seven places. I can't promise one to anybody, but I promise to always tell you the truth."],
        ["narrator", "The room goes quiet. {n} looks at {o}, and they both look at you."],
      ],
      choices: [
        {
          label: "Celebrate with a cake",
          hint: "+8 mood for all · −₩1M (it's a big cake)",
          after: [[
            ["narrator", "The cake has seven candles, one for each BABYMONSTER member. Our girls blow them out together."],
            ["t", "I made a wish. I can't tell you, but I think everybody here wished for the same thing."],
            ["mentor", "Eat slowly. Tomorrow we work for that wish."],
          ]],
        },
        {
          label: "Have an honest talk",
          hint: "+5 harmony · −2 mood for all (it's a hard subject)",
          after: [[
            ["narrator", "Each of them says out loud why she wants to debut. Nobody interrupts anybody."],
            ["o", "I thought I was the only one afraid of being left out."],
            ["mentor", "Now you all know how each other feels. That's how you become a group."],
          ]],
        },
      ],
    },
    sameFan: {
      title: "The girl with the keychain",
      guest: "Bomi",
      lines: [
        ["narrator", "At the agency's door, a student named Bomi stops when she sees {n}. There's a BABYMONSTER keychain on her backpack."],
        ["guest", "I walk by here every day after school! You're the girls who rehearse in there, aren't you?"],
        ["t", "We are! And you like “DREAM”, right? I saw the keychain. The video passed 50 million views this August!"],
        ["guest", "I listen to it on the bus every single day! Do you think you can be a fan of two groups at once?"],
        ["o", "Of course you can! I'm a fan of about twenty."],
        ["mentor", "She has ten minutes until her bus. What do we show her?"],
      ],
      choices: [
        {
          label: "Sing “DREAM” with her",
          hint: "+60 fans, +1 vocal for all · −5 energy for all",
          after: [[
            ["narrator", "They sing the chorus with Bomi right there on the sidewalk. People at the bus stop clap along."],
            ["guest", "You're such good singers! Today I got my second favorite group!"],
            ["t", "And I got my first fan with a backpack."],
          ]],
        },
        {
          label: "Let her watch rehearsal",
          hint: "+5 hype, +4 mood for all · −3 energy for all",
          after: [[
            ["narrator", "Bomi watches the rehearsal sitting on the floor, backpack in her lap, and misses her bus on purpose."],
            ["guest", "I'm telling my whole school that I saw a real rehearsal. Can I?"],
            ["mentor", "You can. And tell your mom you're taking the next bus."],
          ]],
        },
      ],
    },
    beforeThem: {
      title: "Next one up",
      lines: [
        ["narrator", "BABYMONSTER's debut and the night of our final evaluation are only a few days away."],
        ["news", "The debut single is “BATTER UP”, what they call out in baseball for the next hitter. It comes out on November 27."],
        ["t", "I like that phrase. It feels like they're calling us too."],
        ["o", "I'm so nervous that I've tidied my closet twice."],
        ["mentor", "There's a batting cage near here. Yelling and hitting a ball helps a lot. Or we can rehearse one more time."],
      ],
      choices: [
        {
          label: "Go hit some balls",
          hint: "+9 mood for all · −5 energy for all, −₩1M (the tokens)",
          after: [[
            ["narrator", "{n} misses ten balls in a row. When she hits the eleventh, her scream startles the owner."],
            ["t", "I HIT IT! Did you see? Did anybody film that?"],
            ["mentor", "I did. Remember this feeling on the night of the evaluation."],
          ]],
        },
        {
          label: "Rehearse one more time",
          hint: "+2 harmony, +1 in each one's weakest stat · −8 energy for all",
          after: [[
            ["narrator", "One time turns into five. On the last one, nobody needs to count out loud."],
            ["o", "I'm not nervous anymore. I think I danced it all out."],
            ["mentor", "Now get some rest. You already know what to do."],
          ]],
        },
      ],
    },
  },
};

export const BM2_TEXTS: Texts<Bm2Id> = {
  "pt-BR": {
    batterCover: {
      title: "O refrão de “BATTER UP”",
      lines: [
        ["narrator", "O BABYMONSTER estreou há poucos dias com “BATTER UP”. Na sala de ensaio, o clipe já tocou umas vinte vezes."],
        ["t", "A dança do refrão não sai da minha cabeça. Olha só, é assim!"],
        ["o", "Você virou para o lado errado. Espera, acho que fui eu que virei."],
        ["mentor", "Vocês aprenderam rápido. Posso filmar e publicar um cover, ou posso guardar a câmera e deixar vocês se divertirem."],
      ],
      choices: [
        {
          label: "Filmar e publicar",
          hint: "+200 fãs, +4 expectativa · −10 energia para todas",
          after: [[
            ["narrator", "O vídeo sai com o título “Parabéns pela estreia!”. Em uma hora, os fãs delas já estão nos comentários."],
            ["o", "Eles perguntam quando a gente estreia! Vou responder: em janeiro!"],
            ["mentor", "Responde só “em breve”. Surpresa também faz parte."],
          ]],
        },
        {
          label: "Só diversão",
          hint: "+4 harmonia, +6 humor para todas · −3 energia para todas",
          after: [[
            ["narrator", "Elas dançam até o refrão virar uma competição de quem faz a careta mais séria."],
            ["t", "A {o} ganhou. Ninguém consegue ficar tão séria dançando."],
            ["mentor", "Eu não filmei, mas vou lembrar disso por muito tempo."],
          ]],
        },
      ],
    },
    balladNight: {
      title: "Uma balada na cozinha",
      lines: [
        ["narrator", "Fim de um dia cheio. No rádio da cozinha toca “Stuck In The Middle”, a balada nova do BABYMONSTER."],
        ["o", "É tão calma. Dá para prestar atenção em cada voz."],
        ["t", "Eu queria cantar uma assim: sem coreografia, só a gente e o microfone."],
        ["mentor", "A sala de ensaio está livre, e o microfone também. Mas vocês trabalharam muito hoje. O que vai ser?"],
      ],
      choices: [
        {
          label: "Gravar um cover agora",
          hint: "+250 fãs, +1 vocal para todas · −8 energia para todas. Os fãs comentam no mural",
          after: [[
            ["narrator", "Uma cadeira, um microfone e a luz baixa. Na segunda tentativa, a gravação sai inteira, sem parar."],
            ["t", "Cantei de olhos fechados. Foi a primeira vez que eu não pensei na câmera."],
            ["mentor", "Dá para ouvir isso na gravação. Vou publicar assim mesmo, sem corte."],
          ]],
        },
        {
          label: "Ouvir e ir dormir",
          hint: "+6 humor e +8 energia para todas · −3 Embalo (nada novo para os fãs)",
          after: [[
            ["narrator", "A música toca mais três vezes. Na terceira, metade da cozinha já está bocejando."],
            ["o", "Vou dormir cantando essa. Desculpa, colega de quarto."],
            ["mentor", "Boa noite. Amanhã eu acordo todo mundo mais tarde."],
          ]],
        },
      ],
    },
    tourTalk: {
      title: "Cinco cidades",
      lines: [
        ["narrator", "O BABYMONSTER anunciou encontros com os fãs em cinco cidades da Ásia. No escritório, alguém abre um mapa na mesa."],
        ["t", "Tóquio, Jacarta, Singapura, Taipei e Bangkok. Eu ia precisar de uma mala só para guardar os presentes!"],
        ["o", "Será que um dia alguém vai esperar a gente num aeroporto?"],
        ["mentor", "Comecem por quem já gosta de vocês hoje. Que tal fazer uma coisa para esses fãs?"],
      ],
      choices: [
        {
          label: "Escrever cartões à mão",
          hint: "+300 fãs, +3 humor para todas · −8 energia para todas (são muitos cartões)",
          after: [[
            ["narrator", "A mesa some debaixo dos cartões. À noite, todas têm tinta de caneta nos dedos."],
            ["t", "Escrevi “obrigada” tantas vezes que a palavra ficou engraçada."],
            ["mentor", "Amanhã eu levo tudo ao correio. Alguém vai abrir a caixa de cartas e sorrir."],
          ]],
        },
        {
          label: "Gravar um agradecimento",
          hint: "+5 Embalo, +1 carisma para todas · −₩2 mi (câmera e luz alugadas)",
          after: [[
            ["narrator", "Cada uma fala com a câmera como se falasse com um fã só. O vídeo tem dois minutos."],
            ["o", "Eu errei o meu nome. O MEU nome. Deixa no vídeo, por favor."],
            ["mentor", "Vai ficar. É a melhor parte."],
          ]],
        },
      ],
    },
  },
  en: {
    batterCover: {
      title: "The “BATTER UP” chorus",
      lines: [
        ["narrator", "BABYMONSTER debuted a few days ago with “BATTER UP”. In the practice room, the video has played about twenty times."],
        ["t", "I can't get the chorus dance out of my head. Look, it goes like this!"],
        ["o", "You turned the wrong way. Wait, I think it was me."],
        ["mentor", "You learned that fast. I can film a cover and post it, or I can put the camera away and let you have fun."],
      ],
      choices: [
        {
          label: "Film it and post it",
          hint: "+200 fans, +4 hype · −10 energy for all",
          after: [[
            ["narrator", "The video goes up with the title “Congratulations on your debut!” Within an hour, their fans are in the comments."],
            ["o", "They're asking when we debut! I'm going to answer: in January!"],
            ["mentor", "Just say “soon”. A surprise is part of it too."],
          ]],
        },
        {
          label: "Just for fun",
          hint: "+4 harmony, +6 mood for all · −3 energy for all",
          after: [[
            ["narrator", "They dance until the chorus turns into a contest for the most serious face."],
            ["t", "{o} won. Nobody can look that serious while dancing."],
            ["mentor", "I didn't film it, but I'll remember it for a long time."],
          ]],
        },
      ],
    },
    balladNight: {
      title: "A ballad in the kitchen",
      lines: [
        ["narrator", "The end of a busy day. The kitchen radio is playing “Stuck In The Middle”, BABYMONSTER's new ballad."],
        ["o", "It's so calm. You can pay attention to every voice."],
        ["t", "I'd love to sing one like this: no dancing, just us and the microphone."],
        ["mentor", "The practice room is free, and so is the microphone. But you worked hard today. What will it be?"],
      ],
      choices: [
        {
          label: "Record a cover now",
          hint: "+250 fans, +1 vocal for all · −8 energy for all. Fans write about it on the wall",
          after: [[
            ["narrator", "One chair, one microphone and low lights. On the second try, they get through the whole song in one take."],
            ["t", "I sang with my eyes closed. It's the first time I didn't think about the camera."],
            ["mentor", "You can hear that in the recording. I'm posting it just like this, with no cuts."],
          ]],
        },
        {
          label: "Listen and go to bed",
          hint: "+6 mood and +8 energy for all · −3 Momentum (nothing new for the fans)",
          after: [[
            ["narrator", "The song plays three more times. By the third, half the kitchen is yawning."],
            ["o", "I'm going to fall asleep singing this one. Sorry, roommate."],
            ["mentor", "Good night. Tomorrow I'll let everybody sleep in."],
          ]],
        },
      ],
    },
    tourTalk: {
      title: "Five cities",
      lines: [
        ["narrator", "BABYMONSTER announced fan meetings in five cities in Asia. At the office, somebody opens a map on the table."],
        ["t", "Tokyo, Jakarta, Singapore, Taipei and Bangkok. I'd need a suitcase just for the presents!"],
        ["o", "Do you think anybody will ever wait for us at an airport?"],
        ["mentor", "Start with the people who like you today. How about doing something for those fans?"],
      ],
      choices: [
        {
          label: "Write cards by hand",
          hint: "+300 fans, +3 mood for all · −8 energy for all (it's a lot of cards)",
          after: [[
            ["narrator", "The table disappears under the cards. By night, everybody has ink on her fingers."],
            ["t", "I wrote “thank you” so many times that the words started to look funny."],
            ["mentor", "I'll take them to the post office tomorrow. Somebody will open their mailbox and smile."],
          ]],
        },
        {
          label: "Film a thank-you video",
          hint: "+5 Momentum, +1 charisma for all · −₩2M (rented camera and lights)",
          after: [[
            ["narrator", "Each of them talks to the camera as if to one single fan. The video is two minutes long."],
            ["o", "I got my name wrong. MY name. Leave it in, please."],
            ["mentor", "It's staying. It's the best part."],
          ]],
        },
      ],
    },
  },
};
