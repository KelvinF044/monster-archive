import type { Locale } from "@/lib/i18n/config";

import type { ChoiceEffect } from "./effects";
import type { SceneLine } from "./phase1-scenes";

/**
 * Eight random events of living together for Fase 1 (package P5), on top of the Fase 0 ones.
 * Same idea as events-copy.ts: a situation, two buttons with what they really give and take, a
 * short follow-up. The type asks for exactly five follow-ups per choice, so none can be forgotten
 * (use nextVariant from phase0.ts to rotate them).
 *
 * "{n}" is the trainee in the event and "{o}" the second one. `stamp` is the word stamped when the
 * follow-up starts, like fx-copy.ts. Situations up to 150 characters, lines up to 140, labels up to
 * 24, hints up to 110, stamps up to 16.
 *
 * There may be nobody hired to teach: only `impression`, which asks for Lee Dongmin, has a teacher speaking.
 */

export type Phase1EventId =
  | "languageClass" | "cafeCook" | "danceClub" | "pinkLaundry" | "bathroomLine" | "bakeryCat" | "impression" | "missingHoodie";

type Five = [SceneLine[], SceneLine[], SceneLine[], SceneLine[], SceneLine[]];
type EventChoice = { label: string; hint: string; stamp: string; after: Five };
export type Phase1EventText = { title: string; body: string; choices: [EventChoice, EventChoice] };

export type Phase1EventMeta = {
  /** Uses {o}: needs a second trainee who is not on a job. */
  other?: true;
  condition?: string;
  effects: [ChoiceEffect, ChoiceEffect];
};

export const PHASE1_EVENTS: Record<Phase1EventId, Phase1EventMeta> = {
  languageClass: {
    other: true,
    condition: "{n} and {o} come from different countries.",
    effects: [
      { money: -0.5, harmony: 3, t: { energy: -6, attrs: { variety: 2 } }, o: { energy: -6, attrs: { variety: 2 } } },
      { t: { mood: 8, energy: -5 }, o: { mood: 8, energy: -5 } },
    ],
  },
  cafeCook: {
    condition: "The café is renovated.",
    effects: [
      { money: -0.5, t: { mood: 10 }, others: { mood: 4 } },
      { harmony: 3, t: { attrs: { variety: 2 } }, skipDay: "t" },
    ],
  },
  danceClub: {
    condition: "{n}'s introduction video is out.",
    effects: [
      { fans: 80, t: { mood: 8, energy: -12, attrs: { charisma: 1 } }, skipDay: "t" },
      { fans: 40, t: { mood: -2, energy: -5, attrs: { dance: 1 } } },
    ],
  },
  pinkLaundry: {
    other: true,
    effects: [
      { harmony: 5, fans: 30, t: { mood: -6 } },
      { money: -1, t: { mood: 6 }, o: { mood: 6 } },
    ],
  },
  bathroomLine: {
    other: true,
    condition: "Five trainees or more and the dorm is not renovated yet.",
    effects: [
      { all: { energy: 6, mood: -4 } },
      { harmony: 4, all: { mood: 5, energy: -6 } },
    ],
  },
  bakeryCat: {
    effects: [
      { fans: 20, all: { mood: 6, energy: -5 } },
      { t: { mood: -5, energy: 4, attrs: { current: 1.5 } } },
    ],
  },
  impression: {
    condition: "Lee Dongmin (dance) is hired.",
    effects: [
      { fans: 60, t: { energy: -8, attrs: { variety: 2 } } },
      { t: { mood: -6, attrs: { dance: 2.5 } } },
    ],
  },
  missingHoodie: {
    other: true,
    effects: [
      { harmony: 6, t: { energy: -5 }, o: { energy: -5 }, skipDay: "both" },
      { money: -0.3, harmony: -2, t: { mood: 10 }, o: { mood: 10 } },
    ],
  },
};

const pt: Record<Phase1EventId, Phase1EventText> = {
  languageClass: {
    title: "Só vale na língua da outra",
    body: "{n} e {o} inventaram uma regra pro jantar: cada uma pede comida na língua da outra. {o} está há dez minutos tentando pedir arroz.",
    choices: [
      {
        label: "Contratar uma aula",
        hint: "+2 variedades para as duas, +3 harmonia · −₩0,5 mi e −6 energia para as duas",
        stamp: "Lição 1",
        after: [
          [["narrator", "A professora pede uma apresentação. {n} se apresenta como “uma cadeira muito feliz”."], ["t", "Foi uma letra errada. UMA."]],
          [["o", "Já sei falar “obrigada”, “de novo” e “mais arroz”."], ["mentor", "Dá pra fazer uma turnê inteira só com isso."]],
          [["narrator", "As duas gravam um “oi” pros fãs de outro país. São catorze tentativas."], ["t", "A décima quarta ficou linda."]],
          [["t", "Sabia que na língua da {o} existe uma palavra só pra saudade de comida?"], ["o", "Não existe. Eu inventei. Mas devia existir."]],
          [["narrator", "Cartõezinhos com palavras aparecem na geladeira, na porta e no espelho. Um deles está colado na {o}."], ["o", "Por que eu sou “geladeira”?"]],
        ],
      },
      {
        label: "Deixar na brincadeira",
        hint: "+8 humor para as duas · −5 energia para as duas (ninguém larga a mesa)",
        stamp: "Mais arroz!",
        after: [
          [["narrator", "Quarenta minutos depois, {o} ganha o arroz. A mesa aplaude de pé."], ["o", "Melhor arroz da minha vida."]],
          [["t", "Ela acabou de pedir “um sapato quente, por favor”."], ["o", "E veio sopa! Então funcionou!"]],
          [["narrator", "As outras entram no jogo. Às onze da noite, a mesa fala cinco línguas, todas mal."], ["mentor", "E mesmo assim elas se entendem. Bonito, isso."]],
          [["t", "Aprendi a cantar parabéns na língua da {o}!"], ["narrator", "Ninguém faz aniversário hoje. Cantam mesmo assim. Três vezes."]],
          [["o", "Ensinei uma palavra errada pra ela. De propósito."], ["t", "EU USEI ESSA PALAVRA COM O PADEIRO."]],
        ],
      },
    ],
  },
  cafeCook: {
    title: "Hoje quem cozinha sou eu",
    body: "{n} pediu a chave da cozinha do café. Quer fazer o jantar de todo mundo. Detalhe: ela nunca cozinhou na vida.",
    choices: [
      {
        label: "Entregar a chave",
        hint: "+10 humor para ela, +4 para as outras · −₩0,5 mi (ingredientes e uma panela nova)",
        stamp: "Bom apetite?",
        after: [
          [["narrator", "O arroz fica ótimo. O resto vira lenda."], ["t", "Da próxima vez eu leio a receita ANTES."]],
          [["narrator", "Ela troca o sal pelo açúcar. A sopa vira sobremesa, e tem gente que repete."], ["mentor", "Já paguei caro por coisa pior."]],
          [["t", "Todo mundo comeu! Ninguém disse nada, mas todo mundo comeu!"], ["mentor", "O silêncio era respeito. Com uma pitada de medo."]],
          [["narrator", "A panela não sobrevive. O arroz frito, sim, e some em quatro minutos."], ["t", "Quatro minutos! Eu marquei no relógio!"]],
          [["narrator", "Cada prato vem com um nome escrito em molho. O seu está sem a última letra."], ["t", "Acabou o molho. O carinho foi completo."]],
        ],
      },
      {
        label: "Primeiro, uma aula",
        hint: "+2 variedades para ela, +3 harmonia · ela perde o treino de hoje",
        stamp: "Sim, chef!",
        after: [
          [["narrator", "A cozinheira do café ensina a cortar cebola. {n} chora. A cozinheira chora. O entregador na porta também."], ["t", "Não é tristeza, é técnica."]],
          [["mentor", "Cozinha é igual coreografia: limpa a bancada antes de começar de novo."], ["t", "Então a minha bancada tá pronta pro debut."]],
          [["narrator", "No fim da aula sai um omelete perfeito. Um. Ele é dividido em fatias finíssimas."], ["t", "Dá pra ver a luz através da minha!"]],
          [["t", "Aprendi três pratos e uma regra: não dançar perto da fritura."], ["narrator", "Ela não conta como aprendeu a regra."]],
          [["narrator", "{n} cola a receita na parede do café, com desenhos. No dia seguinte, tem mais quatro do lado."], ["mentor", "Olha só. Temos um livro."]],
        ],
      },
    ],
  },
  danceClub: {
    title: "Doze fãs muito especiais",
    body: "O centro comunitário mandou um vídeo: doze senhoras dançando a coreografia da {n}. A da frente tem 81 anos e nenhum medo.",
    choices: [
      {
        label: "Ir dançar com elas",
        hint: "+80 fãs, +8 humor e +1 carisma para ela · −12 energia, perde o treino de hoje",
        stamp: "Doze avós",
        after: [
          [["narrator", "{n} foi ensinar. Em dez minutos, está aprendendo."], ["t", "A senhora da frente gira mais rápido que eu!"]],
          [["narrator", "Elas param pro chá. O intervalo dura mais que a aula."], ["t", "Me chamaram de neta doze vezes. Agora eu tenho doze avós."]],
          [["t", "Elas inventaram um passo novo pro refrão. É melhor que o nosso."], ["mentor", "Mostra."], ["narrator", "Han Seol assiste sem piscar. Depois empurra a mesa pro lado e tenta também."]],
          [["narrator", "O vídeo da visita passa o dia rodando nos celulares do bairro."], ["t", "O moço da feira me reconheceu! Ganhei um pepino!"]],
          [["t", "Elas vão no nosso debut. Todas. Já alugaram o ônibus."], ["mentor", "Separa a primeira fila. Com doze avós a gente não discute."]],
        ],
      },
      {
        label: "Mandar um tutorial",
        hint: "+40 fãs, +1 dança para ela · −5 energia e −2 humor para ela (queria ter ido)",
        stamp: "Passo a passo",
        after: [
          [["narrator", "{n} grava o passo em câmera lenta. No dia seguinte chega a resposta das doze, na velocidade normal."], ["t", "Elas não precisavam de tutorial, né?"]],
          [["t", "Gravei de costas, que é mais fácil de copiar!"], ["narrator", "As senhoras respondem de costas também. Com mais estilo."]],
          [["mentor", "Você explicou melhor do que dançou. Assiste ao seu próprio vídeo."], ["t", "...Ela tem razão. Que raiva."]],
          [["narrator", "O tutorial vira a ginástica da manhã em três centros comunitários."], ["t", "Eu sou a ginástica delas? EU SOU A GINÁSTICA DELAS!"]],
          [["narrator", "Chega uma caixa com doze cachecóis de tricô e um bilhete: “Pra dançar no frio”."], ["t", "Vou usar um por dia. Não me segura."]],
        ],
      },
    ],
  },
  pinkLaundry: {
    title: "Tudo rosa",
    body: "Uma meia vermelha da {o} caiu na máquina junto com as camisetas de treino. Agora é tudo rosa. Quem cuidava da roupa hoje era {n}.",
    choices: [
      {
        label: "Virou uniforme",
        hint: "+5 harmonia, +30 fãs (as fotos ficaram ótimas) · −6 humor para {n} (ninguém esquece)",
        stamp: "Moda rosa",
        after: [
          [["narrator", "No espelho, uma fileira de camisetas rosa. Pela primeira vez, parecem um grupo."], ["t", "A gente planejou. Se perguntarem, a gente planejou."]],
          [["mentor", "Quem teve a ideia do uniforme?"], ["o", "A minha meia."]],
          [["narrator", "A foto vai pras redes. O comentário mais curtido: “Que marca é essa?”"], ["t", "Marca Meia da {o}. Edição limitada."]],
          [["o", "Quer que eu lave as toalhas também?"], ["t", "NÃO."]],
          [["narrator", "{n} escreve “eu separo as cores” cem vezes no quadro. A ideia foi dela mesma."], ["mentor", "Cem? Eu teria parado em três."]],
        ],
      },
      {
        label: "Comprar tudo novo",
        hint: "+6 humor para as duas · −₩1 mi",
        stamp: "Branco de novo",
        after: [
          [["narrator", "Camisetas novas e uma placa na máquina: PROIBIDO MEIA."], ["o", "Eu assinei a placa. De caneta vermelha."]],
          [["t", "São tão branquinhas. Vou lavar na mão, uma por uma, pra sempre."], ["mentor", "Dou três dias."]],
          [["narrator", "As rosas viram pano de chão. Menos duas, que desaparecem."], ["t", "Que camiseta? Não sei de camiseta nenhuma."]],
          [["o", "Comprei um saquinho só pras minhas meias. Tem cadeado."], ["t", "Tem CADEADO."]],
          [["narrator", "Na volta da loja, {n} carrega a sacola como se fosse de vidro."], ["t", "Estas aqui nunca vão conhecer uma meia."]],
        ],
      },
    ],
  },
  bathroomLine: {
    title: "A fila do banheiro",
    body: "Seis e meia da manhã. Um banheiro só, fila até a escada. {n} está lá dentro há vinte minutos, cantando.",
    choices: [
      {
        label: "Tabela de horários",
        hint: "+6 energia para todas · −4 humor para todas (seis minutos cada, sem bis)",
        stamp: "Seis minutos",
        after: [
          [["narrator", "Seis minutos cada, no cronômetro. {n} canta um refrão inteiro em cinco e quarenta."], ["t", "Sobrou tempo pra um agudo."]],
          [["o", "O meu horário é cinco e quarenta e oito. QUEM inventou cinco e quarenta e oito?"], ["narrator", "Ninguém assume. Mas todo mundo chega na hora."]],
          [["t", "Perdi a vez por trinta segundos. TRINTA."], ["mentor", "No palco, trinta segundos é um refrão."]],
          [["narrator", "A tabela ganha adesivos, depois trocas, depois um mercado. O horário das sete vale dois pudins."], ["o", "Na sexta, três."]],
          [["mentor", "Quem fez esta tabela podia cuidar das nossas contas."], ["narrator", "É o maior elogio que a Han Seol já fez a uma porta de banheiro."]],
        ],
      },
      {
        label: "Elas que se entendam",
        hint: "+4 harmonia, +5 humor para todas · −6 energia para todas (a fila vira festa)",
        stamp: "Próxima!",
        after: [
          [["narrator", "A fila vira ensaio: da escada ao chuveiro, todo mundo no mesmo refrão."], ["mentor", "Que acústica! Ninguém sai daí, vou buscar o gravador."]],
          [["o", "Decidido: pedra, papel e tesoura."], ["narrator", "{n} perde nove vezes seguidas e toma banho ao meio-dia."], ["t", "Eu confiava na tesoura."]],
          [["narrator", "Alguém traz torrada, alguém traz música. Às sete e meia a fila continua, e ninguém quer sair dela."], ["mentor", "Eu só queria escovar os dentes."]],
          [["t", "Regra nova: quem conta a melhor história passa na frente."], ["o", "Agora eu sei da vida de todo mundo. De TODO mundo."]],
          [["narrator", "No espelho embaçado, um recado: “Boa sorte hoje”. Ninguém diz quem escreveu."], ["t", "Foi a {o}. Eu conheço esse coração torto."]],
        ],
      },
    ],
  },
  bakeryCat: {
    title: "O gato da padaria",
    body: "O gato da padaria entrou pela janela de novo e dormiu bem no centro da formação. {n} se recusa a acordar o bichinho.",
    choices: [
      {
        label: "Ensaiar em volta dele",
        hint: "+6 humor para todas, +20 fãs (o vídeo do gato) · −5 energia para todas",
        stamp: "Center: gato",
        after: [
          [["narrator", "Todo mundo passa por ele na ponta do pé, no tempo."], ["mentor", "Nunca vi essa ponta de pé tão limpa. Ele fica."]],
          [["t", "Ele abriu um olho no refrão! Ele GOSTOU do refrão!"], ["mentor", "É um crítico difícil. Comemorem."]],
          [["narrator", "No vídeo do ensaio, o gato boceja bem na killing part. É o trecho mais visto."], ["t", "Ele roubou a minha killing part."]],
          [["narrator", "Na pose final, o gato se levanta, se espreguiça e senta de frente pro espelho. No tempo."], ["mentor", "Contratem."]],
          [["t", "Gente, ele tem cheiro de pão."], ["narrator", "O ensaio atrasa. Todas precisam conferir."]],
        ],
      },
      {
        label: "Devolver ao padeiro",
        hint: "+1,5 no treino atual e +4 energia para ela · −5 humor para ela",
        stamp: "Tchau, bichano",
        after: [
          [["narrator", "O padeiro agradece com um saco de pão quentinho, que acaba ainda na escada."], ["t", "O gato nem olhou pra trás. Que frieza."]],
          [["t", "Ele volta amanhã, né?"], ["narrator", "Na manhã seguinte, ele chega na sala antes dela."]],
          [["narrator", "No caminho até a padaria, {n} explica a coreografia inteira pro gato."], ["t", "Ele prestou mais atenção do que eu costumo prestar."]],
          [["mentor", "Sem o gato, o centro ficou vago. Alguém?"], ["narrator", "{n} vai. E não erra nenhuma vez."]],
          [["mentor", "O padeiro disse que o nome dele é Tambor."], ["t", "TAMBOR? Eu chamava ele de Diretor."]],
        ],
      },
    ],
  },
  impression: {
    title: "A imitação",
    body: "{n} imita o professor Lee Dongmin sem errar nada: a postura, a contagem, a sobrancelha. A sala ri. Aí para de rir. Ele está na porta.",
    choices: [
      {
        label: "Filmar os dois juntos",
        hint: "+60 fãs, +2 variedades para ela · −8 energia para ela",
        stamp: "Cinco, seis...",
        after: [
          [["dance", "A sobrancelha sobe antes do oito. Não depois."], ["t", "Ele tá CORRIGINDO a imitação dele."]],
          [["narrator", "Duelo de sobrancelhas, três rodadas. Lee Dongmin ganha sem mexer o rosto."], ["t", "Eu perdi pra uma pálpebra."]],
          [["narrator", "No vídeo, os dois contam até oito com a mesma cara. Ninguém sabe quem é quem."], ["dance", "Eu sou o que não errou."]],
          [["t", "Ele riu! Juro! Foi rápido, mas foi um riso!"], ["dance", "Era poeira."]],
          [["narrator", "A imitação vira quadro fixo nas redes. A próxima da lista é a Han Seol."], ["mentor", "Podem vir. Eu imito todas vocês."]],
        ],
      },
      {
        label: "Pedir uma aula séria",
        hint: "+2,5 dança para ela · −6 humor para ela",
        stamp: "Do oito",
        after: [
          [["dance", "Você observa bem. Agora observa o meu pé."], ["narrator", "Duas horas depois, {n} imita o pé também. Aí já não é mais imitação."]],
          [["t", "Minhas pernas pedem desculpa por mim."], ["dance", "Desculpas aceitas. Do oito."]],
          [["narrator", "Na segunda hora ninguém ri. No fim, ele faz que sim com a cabeça. Uma vez."], ["t", "UM SIM! Todo mundo viu?!"]],
          [["dance", "Quem imita presta atenção. Quem presta atenção aprende."], ["t", "Então eu posso imitar de novo?"], ["dance", "Não."]],
          [["narrator", "Mais tarde, na sala vazia, {n} tenta mais uma vez. Agora sai o passo, não a piada."], ["mentor", "Esse professor sabe dar bronca em silêncio."]],
        ],
      },
    ],
  },
  missingHoodie: {
    title: "O moletom sumido",
    body: "O moletom preferido da {o} sumiu faz uma semana. Hoje {n} apareceu no café da manhã com ele. E com uma mancha de molho.",
    choices: [
      {
        label: "Conversa, só as duas",
        hint: "+6 harmonia · −5 energia para as duas, e as duas perdem o treino de hoje",
        stamp: "Posso pegar?",
        after: [
          [["o", "Eu não ligo pro moletom. Eu queria que você tivesse pedido."], ["t", "...Posso usar o seu moletom?"], ["o", "Agora pode."]],
          [["narrator", "Começa de braço cruzado e termina numa lista do que uma pode pegar da outra. Trinta itens."], ["t", "Menos a escova de dentes."], ["o", "MENOS a escova de dentes."]],
          [["t", "Eu peguei porque ele tem cheiro de casa. Da sua casa, mas é casa."], ["narrator", "{o} fica quieta. Depois empurra o moletom de volta pra ela."]],
          [["mentor", "Dividir quarto é mais difícil que dividir palco. Pro palco tem ensaio."], ["o", "Então a gente ensaia. “Posso pegar?”"], ["t", "“Pode.” Nossa, funciona mesmo."]],
          [["narrator", "A mancha não sai. {n} borda uma estrelinha em cima."], ["o", "Ficou torta. Ninguém toca nela."]],
        ],
      },
      {
        label: "Dois moletons iguais",
        hint: "+10 humor para as duas · −₩0,3 mi, −2 harmonia (as outras também queriam)",
        stamp: "Par perfeito",
        after: [
          [["narrator", "Moletons idênticos. No primeiro dia, as duas já saem trocadas."], ["o", "Esse é o meu!"], ["t", "Como você SABE?"]],
          [["t", "Agora a gente é uma dupla!"], ["o", "Dupla de moletom. Calma."]],
          [["narrator", "As outras olham os moletons. Olham pra você. Olham os moletons de novo."], ["mentor", "Parabéns. Agora você deve moletom pra casa inteira."]],
          [["o", "Escrevi meu nome no meu."], ["t", "Eu também escrevi o seu nome no meu."], ["o", "...Não é assim que funciona."]],
          [["narrator", "Dois dias depois, o moletom novo da {n} já tem mancha de molho. No mesmo lugar."], ["t", "Isso é estilo."]],
        ],
      },
    ],
  },
};

const en: Record<Phase1EventId, Phase1EventText> = {
  languageClass: {
    title: "Your language, not mine",
    body: "{n} and {o} made up a dinner rule: you order food in the other one's language. {o} has spent ten minutes asking for rice.",
    choices: [
      {
        label: "Book a real lesson",
        hint: "+2 variety for both, +3 harmony · −₩0.5M and −6 energy for both",
        stamp: "Lesson 1",
        after: [
          [["narrator", "The teacher asks for introductions. {n} introduces herself as “a very happy chair”."], ["t", "It was one wrong letter. ONE."]],
          [["o", "I can say “thank you”, “again” and “more rice”."], ["mentor", "You could do a whole tour on that."]],
          [["narrator", "They record a “hello” for fans in another country. It takes fourteen tries."], ["t", "Number fourteen was gorgeous."]],
          [["t", "Did you know {o}'s language has a word just for missing food?"], ["o", "It doesn't. I made it up. But it should."]],
          [["narrator", "Little word cards appear on the fridge, the door and the mirror. One of them is stuck on {o}."], ["o", "Why am I “refrigerator”?"]],
        ],
      },
      {
        label: "Let them play",
        hint: "+8 mood for both · −5 energy for both (nobody leaves the table)",
        stamp: "More rice!",
        after: [
          [["narrator", "Forty minutes later, {o} gets her rice. The whole table gives a standing ovation."], ["o", "Best rice of my life."]],
          [["t", "She just ordered “one hot shoe, please”."], ["o", "And I got soup! So it worked!"]],
          [["narrator", "The others join in. By eleven at night the table speaks five languages, all of them badly."], ["mentor", "And they still understand each other. Isn't that something."]],
          [["t", "I learned “Happy Birthday” in {o}'s language!"], ["narrator", "It's nobody's birthday. They sing it anyway. Three times."]],
          [["o", "I taught her one wrong word. On purpose."], ["t", "I USED THAT WORD WITH THE BAKER."]],
        ],
      },
    ],
  },
  cafeCook: {
    title: "I'm cooking tonight",
    body: "{n} asked for the key to the café kitchen. She wants to make dinner for everyone. Small detail: she has never cooked before.",
    choices: [
      {
        label: "Hand over the key",
        hint: "+10 mood for her, +4 for the others · −₩0.5M (groceries and a new pan)",
        stamp: "Dig in?",
        after: [
          [["narrator", "The rice is great. The rest becomes legend."], ["t", "Next time I'll read the recipe BEFORE."]],
          [["narrator", "She mixes up the salt and the sugar. The soup becomes dessert, and a few people want seconds."], ["mentor", "I've paid good money for worse."]],
          [["t", "Everyone ate it! Nobody said a word, but everyone ate it!"], ["mentor", "The silence was respect. With a pinch of fear."]],
          [["narrator", "The pan doesn't survive. The fried rice does, and it's gone in four minutes."], ["t", "Four minutes! I timed it!"]],
          [["narrator", "Every plate has a name written in sauce. Yours is missing the last letter."], ["t", "I ran out of sauce. I didn't run out of love."]],
        ],
      },
      {
        label: "A lesson first",
        hint: "+2 variety for her, +3 harmony · she loses today's training",
        stamp: "Yes, chef!",
        after: [
          [["narrator", "The café cook teaches her to chop onions. {n} cries. The cook cries. So does the delivery guy at the door."], ["t", "It's not sadness, it's technique."]],
          [["mentor", "A kitchen is like choreography: clean your counter before you start over."], ["t", "Then my counter is ready to debut."]],
          [["narrator", "By the end there's one perfect omelette. One. It gets cut into paper-thin slices."], ["t", "I can see light through mine!"]],
          [["t", "I learned three dishes and one rule: no dancing near hot oil."], ["narrator", "She won't say how she learned the rule."]],
          [["narrator", "{n} tapes the recipe to the café wall, with drawings. The next day there are four more beside it."], ["mentor", "Well, look at that. We have a cookbook."]],
        ],
      },
    ],
  },
  danceClub: {
    title: "Twelve very special fans",
    body: "The community center sent a video: twelve grandmas doing {n}'s choreography. The one in front is 81 and afraid of nothing.",
    choices: [
      {
        label: "Go dance with them",
        hint: "+80 fans, +8 mood and +1 charisma for her · −12 energy, loses today's training",
        stamp: "Twelve grandmas",
        after: [
          [["narrator", "{n} went to teach. Ten minutes in, she's the one learning."], ["t", "The lady in front spins faster than I do!"]],
          [["narrator", "They stop for tea. The break lasts longer than the class."], ["t", "They called me granddaughter twelve times. I have twelve grandmas now."]],
          [["t", "They made up a new move for the chorus. It's better than ours."], ["mentor", "Show me."], ["narrator", "Han Seol watches without blinking. Then she pushes the desk aside and tries it too."]],
          [["narrator", "The video of the visit goes around the neighborhood all day."], ["t", "The man at the market recognized me! I got a free cucumber!"]],
          [["t", "They're coming to our debut. All of them. They've already rented a bus."], ["mentor", "Save them the front row. You don't argue with twelve grandmas."]],
        ],
      },
      {
        label: "Send them a tutorial",
        hint: "+40 fans, +1 dance for her · −5 energy and −2 mood for her (she wanted to go)",
        stamp: "Step by step",
        after: [
          [["narrator", "{n} films the move in slow motion. The next day all twelve answer, at full speed."], ["t", "They didn't need a tutorial, did they?"]],
          [["t", "I filmed it from behind so it's easier to copy!"], ["narrator", "The ladies reply from behind too. With more style."]],
          [["mentor", "You explained it better than you danced it. Watch your own video."], ["t", "...She's right. I hate that."]],
          [["narrator", "The tutorial becomes the morning workout at three community centers."], ["t", "I'm their workout? I'M THEIR WORKOUT!"]],
          [["narrator", "A box arrives with twelve hand-knit scarves and a note: “For dancing in the cold.”"], ["t", "I'm wearing one a day. Don't try to stop me."]],
        ],
      },
    ],
  },
  pinkLaundry: {
    title: "Everything's pink",
    body: "One of {o}'s red socks fell in the wash with the practice shirts. Now everything is pink. {n} was on laundry duty.",
    choices: [
      {
        label: "It's a uniform now",
        hint: "+5 harmony, +30 fans (the photos look great) · −6 mood for {n} (nobody lets it go)",
        stamp: "Pretty in pink",
        after: [
          [["narrator", "A row of pink shirts in the mirror. For the first time, they look like a group."], ["t", "We planned this. If anyone asks, we planned this."]],
          [["mentor", "Whose idea was the uniform?"], ["o", "My sock's."]],
          [["narrator", "The photo goes online. The top comment: “What brand is that?”"], ["t", "It's called {o}'s Sock. Limited edition."]],
          [["o", "Want me to wash the towels too?"], ["t", "NO."]],
          [["narrator", "{n} writes “I will separate colors” a hundred times on the board. It was her own idea."], ["mentor", "A hundred? I would've stopped at three."]],
        ],
      },
      {
        label: "Buy new ones",
        hint: "+6 mood for both · −₩1M",
        stamp: "White again",
        after: [
          [["narrator", "New shirts, and a sign on the machine: NO SOCKS."], ["o", "I signed the sign. In red pen."]],
          [["t", "They're so white. I'm washing them by hand, one by one, forever."], ["mentor", "I give it three days."]],
          [["narrator", "The pink ones become cleaning rags. Except for two, which vanish."], ["t", "What shirt? I don't know anything about a shirt."]],
          [["o", "I bought a little bag just for my socks. It has a lock."], ["t", "It has a LOCK."]],
          [["narrator", "On the way back from the store, {n} carries the bag like it's made of glass."], ["t", "These will never meet a sock."]],
        ],
      },
    ],
  },
  bathroomLine: {
    title: "The bathroom line",
    body: "Six thirty in the morning. One bathroom, a line all the way to the stairs. {n} has been in there for twenty minutes, singing.",
    choices: [
      {
        label: "Make a schedule",
        hint: "+6 energy for all · −4 mood for all (six minutes each, no encore)",
        stamp: "Six minutes",
        after: [
          [["narrator", "Six minutes each, on the clock. {n} gets through a full chorus in five forty."], ["t", "I had time left for a high note."]],
          [["o", "My slot is five forty-eight. WHO came up with five forty-eight?"], ["narrator", "Nobody confesses. But everybody's on time."]],
          [["t", "I missed my turn by thirty seconds. THIRTY."], ["mentor", "On stage, thirty seconds is a chorus."]],
          [["narrator", "The schedule gets stickers, then swaps, then a whole market. The seven o'clock slot costs two puddings."], ["o", "Three on Fridays."]],
          [["mentor", "Whoever made this schedule should be doing our bills."], ["narrator", "It's the nicest thing Han Seol has ever said to a bathroom door."]],
        ],
      },
      {
        label: "Let them sort it out",
        hint: "+4 harmony, +5 mood for all · −6 energy for all (the line turns into a party)",
        stamp: "Next!",
        after: [
          [["narrator", "The line becomes a rehearsal: from the stairs to the shower, everyone's on the same chorus."], ["mentor", "The acoustics! Nobody move, I'm getting my recorder."]],
          [["o", "It's settled: rock, paper, scissors."], ["narrator", "{n} loses nine times in a row and showers at noon."], ["t", "I believed in scissors."]],
          [["narrator", "Someone brings toast, someone brings music. At seven thirty the line's still there and nobody wants to leave it."], ["mentor", "I just wanted to brush my teeth."]],
          [["t", "New rule: whoever tells the best story goes first."], ["o", "I now know everything about everyone. EVERYONE."]],
          [["narrator", "On the foggy mirror, a message: “Good luck today.” Nobody says who wrote it."], ["t", "It was {o}. I'd know that crooked heart anywhere."]],
        ],
      },
    ],
  },
  bakeryCat: {
    title: "The bakery cat",
    body: "The bakery's cat climbed in through the window again and fell asleep dead center in the formation. {n} refuses to wake him up.",
    choices: [
      {
        label: "Rehearse around him",
        hint: "+6 mood for all, +20 fans (the cat video) · −5 energy for all",
        stamp: "Center: cat",
        after: [
          [["narrator", "Everyone tiptoes around him, right on the beat."], ["mentor", "I've never seen those tiptoes so clean. He stays."]],
          [["t", "He opened one eye at the chorus! He LIKED the chorus!"], ["mentor", "He's a tough critic. Celebrate."]],
          [["narrator", "In the rehearsal video, the cat yawns right on the killing part. It's the most replayed bit."], ["t", "He stole my killing part."]],
          [["narrator", "On the final pose, the cat gets up, stretches and sits facing the mirror. On the beat."], ["mentor", "Sign him."]],
          [["t", "You guys, he smells like bread."], ["narrator", "Rehearsal runs late. Everyone has to check."]],
        ],
      },
      {
        label: "Take him back",
        hint: "+1.5 in her current training and +4 energy for her · −5 mood for her",
        stamp: "Bye, kitty",
        after: [
          [["narrator", "The baker says thanks with a bag of warm bread. It doesn't make it past the stairs."], ["t", "The cat didn't even look back. Ice cold."]],
          [["t", "He'll be back tomorrow, right?"], ["narrator", "The next morning, he's in the room before she is."]],
          [["narrator", "All the way to the bakery, {n} explains the entire choreography to the cat."], ["t", "He paid more attention than I usually do."]],
          [["mentor", "With the cat gone, the center's open. Anyone?"], ["narrator", "{n} steps in. She doesn't miss once."]],
          [["mentor", "The baker says his name is Drum."], ["t", "DRUM? I've been calling him Director."]],
        ],
      },
    ],
  },
  impression: {
    title: "The impression",
    body: "{n} does a perfect Lee Dongmin: the posture, the counting, the eyebrow. The room laughs. Then it stops. He's standing in the doorway.",
    choices: [
      {
        label: "Film them together",
        hint: "+60 fans, +2 variety for her · −8 energy for her",
        stamp: "Five, six...",
        after: [
          [["dance", "The eyebrow goes up before the eight. Not after."], ["t", "He's giving me NOTES on my impression of him."]],
          [["narrator", "An eyebrow duel, three rounds. Lee Dongmin wins without moving his face."], ["t", "I lost to an eyelid."]],
          [["narrator", "In the video they count to eight with the exact same face. Nobody can tell who's who."], ["dance", "I'm the one who didn't miss."]],
          [["t", "He laughed! I swear! It was quick, but it was a laugh!"], ["dance", "It was dust."]],
          [["narrator", "The impressions become a regular thing online. Next on the list: Han Seol."], ["mentor", "Go ahead. I do all of you."]],
        ],
      },
      {
        label: "Ask for a real class",
        hint: "+2.5 dance for her · −6 mood for her",
        stamp: "From eight",
        after: [
          [["dance", "You observe well. Now observe my foot."], ["narrator", "Two hours later, {n} has the foot too. By then it isn't an impression anymore."]],
          [["t", "My legs would like to apologize for me."], ["dance", "Apology accepted. From eight."]],
          [["narrator", "Nobody laughs in the second hour. At the end, he nods. Once."], ["t", "A NOD! Did everyone see that?!"]],
          [["dance", "To imitate, you pay attention. If you pay attention, you learn."], ["t", "So I can do it again?"], ["dance", "No."]],
          [["narrator", "Later, in the empty room, {n} tries once more. This time it's the move that comes out, not the joke."], ["mentor", "That man can scold you without saying a word."]],
        ],
      },
    ],
  },
  missingHoodie: {
    title: "The missing hoodie",
    body: "{o}'s favorite hoodie has been missing for a week. Today {n} came to breakfast wearing it. With a sauce stain.",
    choices: [
      {
        label: "Just the two of them",
        hint: "+6 harmony · −5 energy for both, and both lose today's training",
        stamp: "Can I borrow?",
        after: [
          [["o", "I don't care about the hoodie. I wish you'd asked."], ["t", "...Can I wear your hoodie?"], ["o", "Now you can."]],
          [["narrator", "It starts with crossed arms and ends with a list of what they can borrow. Thirty items."], ["t", "Not the toothbrush."], ["o", "NOT the toothbrush."]],
          [["t", "I took it because it smells like home. Your home, but still home."], ["narrator", "{o} goes quiet. Then she pushes the hoodie back to her."]],
          [["mentor", "Sharing a room is harder than sharing a stage. For the stage, you rehearse."], ["o", "So let's rehearse. “Can I borrow this?”"], ["t", "“Sure.” Wow, it really works."]],
          [["narrator", "The stain won't come out. {n} stitches a little star over it."], ["o", "It's crooked. Nobody touches it."]],
        ],
      },
      {
        label: "Two matching hoodies",
        hint: "+10 mood for both · −₩0.3M, −2 harmony (the others wanted one too)",
        stamp: "Matching set",
        after: [
          [["narrator", "Identical hoodies. By the end of day one, they've already swapped."], ["o", "That one's mine!"], ["t", "How can you TELL?"]],
          [["t", "We're a duo now!"], ["o", "A hoodie duo. Easy."]],
          [["narrator", "The others look at the hoodies. They look at you. They look at the hoodies again."], ["mentor", "Congratulations. You now owe this whole house a hoodie."]],
          [["o", "I wrote my name in mine."], ["t", "I wrote your name in mine too."], ["o", "...That's not how it works."]],
          [["narrator", "Two days later, {n}'s new hoodie already has a sauce stain. Same spot."], ["t", "It's called style."]],
        ],
      },
    ],
  },
};

export const PHASE1_EVENT_IDS = Object.keys(PHASE1_EVENTS) as Phase1EventId[];

/** The event with the names filled in, ready to show. */
export function getPhase1Event(locale: Locale, id: Phase1EventId, n: string, o = ""): Phase1EventText {
  const fill = (s: string) => s.replaceAll("{n}", n).replaceAll("{o}", o);
  const base = (locale === "pt-BR" ? pt : en)[id];
  const choice = (c: EventChoice): EventChoice => ({
    ...c,
    hint: fill(c.hint),
    after: c.after.map((version) => version.map(([who, line]) => [who, fill(line)] as SceneLine)) as Five,
  });
  return { ...base, body: fill(base.body), choices: [choice(base.choices[0]), choice(base.choices[1])] };
}

/** Texts with the placeholders still in, for tests and tools. */
export const getPhase1EventTexts = (locale: Locale): Record<Phase1EventId, Phase1EventText> => (locale === "pt-BR" ? pt : en);
