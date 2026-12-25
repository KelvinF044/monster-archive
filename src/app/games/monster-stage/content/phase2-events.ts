import type { Locale } from "@/lib/i18n/config";

import type { Phase1EventMeta, Phase1EventText } from "./phase1-events";

/**
 * Ten events of living together for the seven, after the debut (package 5). Same shape as phase1-events.ts: a situation,
 * two buttons with what they really give and take, and exactly five follow-ups for each. "{n}" is the member of the
 * event and "{o}" the second one: both are always two of the seven, never a reserve.
 *
 * They are members now, not trainees: {n} and {o} are in a group with a single out, seen on shows and known by strangers. The
 * single may have any name and any concept, NOCTYRA and trophies may not exist yet, and `teachReserve` is the only one where a
 * reserve appears. Situations up to 150 characters, lines 140, labels 24, hints 110, stamps 16. In PT the player has no gender.
 */
export const PHASE2_EVENT_LIST = [
  "firstLetter", "songInStore", "vanWindow", "nameTag", "teachReserve", "dishDuty", "kitchenLive", "melodyAtTwo", "posterOnWall", "oldShoes",
] as const;
export type Phase2EventId = (typeof PHASE2_EVENT_LIST)[number];

export const PHASE2_EVENTS: Record<Phase2EventId, Phase1EventMeta> = {
  /** {n} got a letter with three pages: answer by hand, or read it aloud to the seven. */
  firstLetter: { effects: [{ fans: 120, t: { mood: 8, energy: -8 } }, { harmony: 4, all: { mood: 4, energy: -3 } }] },
  /** The single plays in a shop while {n} buys shampoo: sing along, or listen quietly. */
  songInStore: { effects: [{ fans: 150, t: { energy: -6 } }, { t: { mood: 10 }, hype: -2 }] },
  /** {n} and {o} want the same window seat of the van. */
  vanWindow: { other: true, effects: [{ harmony: 4, t: { energy: -3 }, o: { energy: -3 } }, { money: -0.5, t: { mood: 6 }, o: { mood: 6 } }] },
  /** The dressing room door has the name of the group written wrong. */
  nameTag: { effects: [{ hype: 4, all: { energy: -3 } }, { all: { mood: 5 }, fame: -1 }] },
  /** A reserve asks {n} to teach her the choreography of the single. */
  teachReserve: { condition: "There is at least one reserve.", effects: [{ t: { energy: -10, attrs: { dance: 1.5 } }, harmony: 3 }, { t: { energy: 6, mood: -3 } }] },
  /** Nobody washed the dishes this week, and everybody has a reason. */
  dishDuty: { other: true, effects: [{ harmony: 5, all: { mood: -3 } }, { money: -1.5, all: { mood: 5 } }] },
  /** {n} wants to go live from the kitchen at eleven at night. */
  kitchenLive: { effects: [{ fans: 220, hype: 3, t: { energy: -12 } }, { t: { energy: 8, mood: -3 } }] },
  /** {n} and {o} made up a melody at two in the morning. */
  melodyAtTwo: { other: true, effects: [{ harmony: 3, t: { energy: -10, attrs: { vocal: 1.5 } }, o: { energy: -10, attrs: { vocal: 1.5 } } }, { t: { energy: 6 }, o: { energy: 6 }, all: { mood: -1 } }] },
  /** The owner of the restaurant on the corner put their poster on the wall. */
  posterOnWall: { effects: [{ fans: 100, all: { mood: 4, energy: -4 } }, { money: 1, all: { mood: -2 } }] },
  /** {n} still rehearses in the shoes of her first audition. */
  oldShoes: { effects: [{ money: -0.8, t: { mood: 6, energy: 4 } }, { t: { mood: 10, energy: -6 } }] },
};
export const isPhase2Event = (id: string): id is Phase2EventId => Object.hasOwn(PHASE2_EVENTS, id);

const pt: Record<Phase2EventId, Phase1EventText> = {
  firstLetter: {
    title: "Três páginas",
    body: "Chegou uma carta de três páginas, escrita à mão, só para {n}. O fã conta que ouve o single todo dia, no caminho da escola.",
    choices: [
      {
        label: "Responder à mão",
        hint: "+120 fãs, +8 humor para ela · −8 energia para ela (ela escreve até tarde)",
        stamp: "Com carinho",
        after: [
          [["narrator", "{n} escreve quatro páginas, uma a mais do que recebeu."], ["t", "Eu tinha muita coisa pra contar também!"]],
          [["t", "Errei uma palavra e desenhei uma flor em cima. Aí errei outra."], ["narrator", "A carta vai com nove flores."]],
          [["narrator", "Dias depois, a foto da resposta aparece no mural dos fãs, com moldura e tudo."], ["t", "Ele colocou MOLDURA na minha letra!"]],
          [["mentor", "Eu ainda tenho cartas que respondi errado de tão nervosa. E as pessoas guardaram."], ["t", "Então eu vou responder nervosa mesmo."]],
          [["t", "Perguntei qual é o verso favorito dele. Assim ele tem que escrever de novo."], ["mentor", "Muito esperta. É assim que começa uma amizade por carta."]],
        ],
      },
      {
        label: "Ler para as sete",
        hint: "+4 harmonia, +4 humor para todas · −3 energia para todas (a leitura vira conversa)",
        stamp: "Lê de novo!",
        after: [
          [["narrator", "Na segunda página, alguém já está procurando um lenço. Na terceira, o lenço passa de mão em mão."], ["t", "Ele escreveu “obrigado” sete vezes. Uma pra cada."]],
          [["t", "Ele disse que ouve o single quando a mochila está pesada."], ["mentor", "Guardem essa frase para os dias em que o ensaio pesar."]],
          [["narrator", "Depois da leitura, ninguém vai dormir. Cada uma quer contar qual parte achou mais bonita."], ["t", "A minha é o PS. Ele mandou um abraço pra Han Seol!"]],
          [["narrator", "{n} lê com voz de apresentadora. Na segunda página, a voz falha, e as outras terminam a frase com ela."], ["t", "Eu não chorei. Eu fiz uma pausa."]],
          [["mentor", "Essa carta merece um lugar bom."], ["narrator", "Ela vai para a porta da geladeira, bem na altura dos olhos de quem vem buscar água."]],
        ],
      },
    ],
  },
  songInStore: {
    title: "Tocando na loja",
    body: "{n} entrou numa loja para comprar xampu e parou no corredor: o single do grupo está tocando ali dentro. Ela liga para você, cochichando.",
    choices: [
      {
        label: "Cantar junto",
        hint: "+150 fãs · −6 energia para ela (todo mundo pede uma foto)",
        stamp: "Corredor 3",
        after: [
          [["narrator", "Ela canta o refrão ao lado das escovas de dentes. A loja inteira bate palma, e o caixa pede bis."], ["t", "Esqueci o xampu. Vou ter que voltar lá."]],
          [["t", "Uma menina me perguntou se eu gostava muito dessa música."], ["t", "Eu disse: “gosto tanto que fui lá e gravei”."]],
          [["narrator", "Alguém filma. O vídeo termina com {n} fazendo reverência para uma prateleira de sabonetes."], ["t", "Eu estava agradecendo a uma senhora! Ela é que não apareceu no vídeo."]],
          [["t", "O gerente me deu um cupom de desconto autografado. Por ELE."], ["mentor", "Guarde. Um dia ele vai contar que te descobriu."]],
          [["narrator", "Três pessoas perguntam o nome da música. {n} escreve o título na mão de cada uma, porque ninguém tem papel."], ["t", "Agora eu ando com um bloquinho."]],
        ],
      },
      {
        label: "Só escutar",
        hint: "+10 humor para ela · −2 Embalo (ninguém percebe que era ela)",
        stamp: "Shh",
        after: [
          [["narrator", "Ela ouve a música inteira olhando para o mesmo frasco de xampu."], ["t", "Sei tudo sobre esse xampu agora. E chorei um pouquinho."]],
          [["t", "Uma moça passou por mim cantando a minha parte. Baixinho, sem perceber."], ["t", "Eu fiquei quieta. Foi o melhor segredo da minha vida."]],
          [["narrator", "Quando a música acaba, ela pega o xampu e sai sorrindo para todo mundo."], ["t", "Comprei condicionador. Era xampu que eu precisava. Tudo bem."]],
          [["t", "Fiquei na loja até tocar de novo. Demorou quarenta minutos."], ["mentor", "Eu fiz isso em 2003, numa loja de sapatos."]],
          [["narrator", "Ela grava dez segundos do som da loja e manda para o grupo. As respostas são só pontos de exclamação."], ["t", "A gente toca em LOJA, gente. Em loja!"]],
        ],
      },
    ],
  },
  vanWindow: {
    title: "O banco da janela",
    body: "{n} e {o} querem o mesmo lugar na van do grupo: o banco da janela, à direita. As duas já estão com o cinto na mão.",
    choices: [
      {
        label: "Trocar na metade",
        hint: "+4 harmonia · −3 energia para as duas (ninguém consegue cochilar)",
        stamp: "Metade, metade",
        after: [
          [["narrator", "A troca é no meio da ponte. As duas contam os postes para achar o meio exato."], ["o", "São quarenta e dois. O meio é o vinte e um."]],
          [["t", "Combinado: ela fica com a ida, e eu, com a volta."], ["narrator", "Na volta já é noite, e as duas acabam olhando pela mesma janela."]],
          [["narrator", "Ninguém dorme, porque a troca vira um jogo de adivinhar a cor do próximo carro."], ["o", "Branco. Sempre diz branco. É estatística."]],
          [["mentor", "Resolveram sozinhas?"], ["t", "Fizemos até um contrato. Está escrito no guardanapo."], ["o", "Com testemunha: o motorista."]],
          [["o", "Na minha vez, choveu e não deu pra ver nada."], ["t", "Então a próxima metade também é sua. É justo."]],
        ],
      },
      {
        label: "Almofadas para as duas",
        hint: "+6 humor para as duas · −₩0,5 mi (duas almofadas de viagem)",
        stamp: "Bem macio",
        after: [
          [["narrator", "Com as almofadas novas, as duas dormem antes do primeiro semáforo. A janela fica para ninguém."], ["mentor", "Silêncio na van. Vale cada won."]],
          [["t", "A minha é de nuvem, a da {o} é de torrada."], ["o", "Quem escolhe a torrada dorme melhor. Eu testei."]],
          [["narrator", "Na chegada, as duas estão dormindo encostadas uma na outra, bem longe da janela."], ["t", "Cinco minutinhos."]],
          [["o", "Agora as outras também querem uma almofada."], ["mentor", "Eu sabia. Já perguntei o preço de sete."]],
          [["narrator", "O motorista pede para ver a almofada de torrada e fica com ela no colo até o farol abrir."], ["o", "Ele quer uma no aniversário. Anotei."]],
        ],
      },
    ],
  },
  nameTag: {
    title: "Quase o nosso nome",
    body: "Na porta do camarim, colaram um papel com o nome do grupo escrito errado. Duas letras trocadas. {n} já está com uma caneta na mão.",
    choices: [
      {
        label: "Corrigir com desenhos",
        hint: "+4 Embalo · −3 energia para todas (vira uma obra de arte)",
        stamp: "Agora sim",
        after: [
          [["narrator", "O nome certo ganha estrelas, um gato e sete assinaturas. A foto da porta roda as redes."], ["t", "Ficou tão bonito que a gente queria levar a porta."]],
          [["t", "A moça da produção pediu desculpas e depois pediu para guardar o papel."], ["mentor", "Errar o nome uma vez faz a pessoa nunca mais esquecer."]],
          [["narrator", "{n} corrige as letras e desenha setas em volta, para ninguém se perder de novo."], ["t", "Fiz também a do camarim do lado. Eles gostaram."]],
          [["t", "Pus sete carinhas, uma pra cada. A minha ficou parecendo uma batata."], ["mentor", "Uma batata muito simpática."]],
          [["narrator", "Quando elas voltam do palco, alguém escreveu embaixo: “agora eu sei o nome de vocês”."], ["t", "Quem foi? Eu quero abraçar essa pessoa!"]],
        ],
      },
      {
        label: "Rir e tirar uma foto",
        hint: "+5 humor para todas · −1 fama (o papel errado fica na porta)",
        stamp: "Nome artístico",
        after: [
          [["narrator", "Pelo resto do dia, elas só se chamam pelo nome errado."], ["t", "Prazer, somos as erradas. Quer dizer, as certas."]],
          [["t", "Fiz uma foto de cada uma apontando para uma letra."], ["mentor", "Guardem bem. Daqui a uns anos, ela vai valer mais que a certa."]],
          [["narrator", "Um rapaz da equipe lê o papel em voz alta, com o nome errado, e as sete respondem “presente!”."], ["t", "A gente ensaiou isso por uns dois segundos."]],
          [["mentor", "Uma vez escreveram “Moonwell” no nosso camarim. A gente riu até a hora de cantar."], ["t", "Moonwell! Parece nome de xampu."]],
          [["narrator", "Na hora de ir embora, {n} pede o papel de lembrança e dobra com cuidado."], ["t", "Vai para a parede do meu quarto, do lado do certo."]],
        ],
      },
    ],
  },
  teachReserve: {
    title: "Ensina para mim?",
    body: "Uma trainee da reserva para {n} no corredor: ela quer aprender a dança do single. Já ensaiou o começo sozinha, vendo o vídeo.",
    choices: [
      {
        label: "Ensinar hoje",
        hint: "+1,5 dança para {n}, +3 harmonia · −10 energia para {n}",
        stamp: "Cinco, seis...",
        after: [
          [["narrator", "Elas param no refrão, voltam, param de novo. No fim, as duas acertam juntas."], ["t", "Ensinar é difícil! Tive que entender o passo de verdade."]],
          [["t", "Ela me perguntou por que o braço sobe naquela hora. Eu nunca tinha pensado nisso."], ["mentor", "Quem ensina aprende duas vezes."]],
          [["narrator", "No fim da aula, a trainee mostra o que aprendeu para a casa inteira, e a casa inteira bate palma."], ["t", "Eu fiquei mais nervosa por ela do que por mim!"]],
          [["t", "Ela copiou até o meu tropeço, achando que era da coreografia."], ["mentor", "Então agora é da coreografia."]],
          [["narrator", "A aula acaba, mas a música não. As duas dançam mais três vezes, só por diversão."], ["t", "Já combinamos a próxima aula. Ela traz a água."]],
        ],
      },
      {
        label: "Hoje, só descansar",
        hint: "+6 energia para {n} · −3 humor para {n} (ela queria ter ajudado)",
        stamp: "Outro dia",
        after: [
          [["t", "Pedi desculpas, e ela disse que tudo bem. Mas eu vi a carinha dela."], ["mentor", "Marque um dia certo com ela. Dia marcado consola."]],
          [["narrator", "{n} deixa um bilhete com o desenho do primeiro passo na porta do quarto da trainee."], ["t", "Assim ela não espera de mãos vazias."]],
          [["t", "Eu ia dizer sim, mas as minhas pernas disseram não."], ["mentor", "Suas pernas estão certas. Amanhã elas ensinam melhor."]],
          [["narrator", "{n} se deita e, de longe, ouve a trainee ensaiando o começo de novo."], ["t", "Ela já está ótima. Amanhã eu digo isso pra ela."]],
          [["t", "Dormi, acordei e a primeira coisa que eu pensei foi: a aula!"], ["mentor", "Calma. Ela também estava dormindo."]],
        ],
      },
    ],
  },
  dishDuty: {
    title: "A pia",
    body: "Ninguém lavou a louça esta semana. {n} diz que é a vez da {o}. {o} diz que é a vez da {n}. A pilha já passou da torneira.",
    choices: [
      {
        label: "Todas lavam juntas",
        hint: "+5 harmonia · −3 humor para todas (ninguém queria ir)",
        stamp: "Espuma",
        after: [
          [["narrator", "Uma lava, uma enxágua, uma seca, e as outras dizem onde ficou sujo."], ["o", "Eu sou da equipe de apontar. É um trabalho sério."]],
          [["t", "Achei a minha caneca! Eu estava bebendo água em uma tigela fazia uma semana."], ["mentor", "Eu vi. Não quis comentar."]],
          [["narrator", "Alguém coloca o single para tocar. Os pratos são guardados no tempo da música."], ["o", "Lavamos tudo em três refrões."]],
          [["o", "No fundo da pilha tinha uma panela que ninguém conhece."], ["t", "Será que ela já morava aqui antes da gente?"], ["mentor", "Essa panela é minha. Desde 2004."]],
          [["narrator", "No fim, elas fazem uma tabela com o nome de cada uma. O primeiro da lista é o seu."], ["t", "É justo. A gente viu você jantando também."]],
        ],
      },
      {
        label: "Pagar uma ajuda",
        hint: "+5 humor para todas · −₩1,5 mi",
        stamp: "Pia brilhando",
        after: [
          [["narrator", "Em duas horas, a cozinha está irreconhecível. {n} entra e sai, achando que errou de porta."], ["t", "A nossa pia é BRANCA?"]],
          [["o", "A moça da limpeza perguntou quantas pessoas moram aqui. Achou que eram trinta."], ["mentor", "No fim do mês, eu também acho."]],
          [["narrator", "Com a pia limpa, todo mundo tem muito cuidado. Por um dia inteiro, ninguém usa um prato."], ["o", "Comemos pão. De pé. Em cima do papel."]],
          [["t", "Escrevi um bilhete de agradecimento e ela deixou um embaixo: “lavem o copo na hora”."], ["mentor", "Vou emoldurar esse conselho."]],
          [["narrator", "A moça vai embora cantando o refrão do single, que tocou a tarde toda."], ["o", "Ganhamos uma cozinha limpa e uma fã."]],
        ],
      },
    ],
  },
  kitchenLive: {
    title: "Ao vivo da cozinha",
    body: "Onze da noite. {n} quer abrir uma transmissão ao vivo da cozinha para contar aos fãs como foi o dia. O arroz já está na panela.",
    choices: [
      {
        label: "Pode transmitir",
        hint: "+220 fãs, +3 Embalo · −12 energia para ela (dura até meia-noite e meia)",
        stamp: "Ao vivo",
        after: [
          [["narrator", "Os fãs acompanham o arroz como se fosse uma final de campeonato. Ele não queima."], ["t", "Eles aplaudiram o MEU ARROZ."]],
          [["t", "Perguntaram o que eu estava comendo. Mostrei. Pediram a receita. É ovo."], ["mentor", "Um clássico."]],
          [["narrator", "No meio da transmissão, Han Seol passa atrás de pijama. É o momento mais comentado da noite."], ["mentor", "Alguém podia ter avisado."]],
          [["t", "Um fã disse que estava jantando sozinho e que agora não estava mais."], ["narrator", "Ela fica mais dez minutos no ar, só para ele terminar o prato."]],
          [["narrator", "Ela se despede cinco vezes. Na quinta, desliga de verdade."], ["t", "É que sempre chegava alguém novo pra dar boa noite!"]],
        ],
      },
      {
        label: "Hoje, cama",
        hint: "+8 energia para ela · −3 humor para ela (ela já tinha arrumado a luz)",
        stamp: "Boa noite",
        after: [
          [["t", "Tá bom. Mas o arroz já estava pronto, então eu comi por todo mundo."], ["mentor", "Obrigada pelo seu sacrifício."]],
          [["narrator", "Ela posta só uma foto da panela com um “boa noite”. Os fãs respondem com fotos das panelas deles."], ["t", "Tem panela do mundo inteiro aqui."]],
          [["t", "Amanhã eu faço mais cedo. Tipo às dez."], ["mentor", "Às oito."], ["t", "Às nove?"], ["mentor", "Às oito e meia. Boa noite."]],
          [["narrator", "Dez minutos depois, {n} já está dormindo. Com a luz da transmissão acesa."], ["mentor", "Boa iluminação, por sinal."]],
          [["t", "Anotei tudo o que eu ia contar, pra não esquecer."], ["narrator", "De manhã, o bilhete tem uma palavra só: “arroz”."]],
        ],
      },
    ],
  },
  melodyAtTwo: {
    title: "Uma melodia às duas",
    body: "Duas da manhã. {n} e {o} inventaram uma melodia no corredor e não conseguem parar de cantar. Querem gravar agora, antes que esqueçam.",
    choices: [
      {
        label: "Gravar agora",
        hint: "+1,5 vocal para as duas, +3 harmonia · −10 energia para as duas",
        stamp: "Gravando",
        after: [
          [["narrator", "Elas gravam no celular, dentro do armário, para não acordar ninguém."], ["o", "A acústica dos casacos é muito boa."]],
          [["t", "Ainda não tem letra, então a gente canta “na na na”."], ["mentor", "Muita música boa começou com “na na na”."]],
          [["narrator", "Na décima tentativa, as duas vozes se encontram na mesma nota, e as duas arregalam os olhos."], ["o", "Você ouviu isso? OUVIU?"]],
          [["mentor", "Quem está cantando a esta hora?"], ["t", "Ninguém!"], ["mentor", "Ninguém está muito afinada. Mais uma vez, e depois cama."]],
          [["o", "Dei o nome de “Melodia 1”."], ["t", "Já tem a “Melodia 2”. Surgiu na escada, agora mesmo."]],
        ],
      },
      {
        label: "Cama, amanhã gravam",
        hint: "+6 energia para as duas · −1 humor para todas (de manhã, ninguém lembra a melodia)",
        stamp: "Sumiu",
        after: [
          [["o", "Era assim: na na... não. Na NA... também não."], ["t", "Era linda. Eu lembro que era linda."]],
          [["narrator", "No café da manhã, a casa inteira tenta ajudar. Cada uma canta uma coisa diferente."], ["mentor", "Agora temos sete melodias. Nenhuma é a certa."]],
          [["t", "Eu dormi cantando e acordei com a música da propaganda de macarrão na cabeça."], ["o", "Talvez fosse essa desde o começo."]],
          [["mentor", "O que é bom volta. Comigo sempre voltou, e geralmente no banho."], ["t", "Então eu vou tomar banho."]],
          [["narrator", "Desde então, as duas dormem com um gravador ao lado da cama."], ["o", "Por enquanto, ele só gravou a {n} roncando."], ["t", "É percussão."]],
        ],
      },
    ],
  },
  posterOnWall: {
    title: "O pôster do restaurante",
    body: "A dona do restaurante da rua colou o pôster do grupo na parede, bem ao lado do cardápio. Ela convidou {n} e as outras para ver.",
    choices: [
      {
        label: "Ir lá e autografar",
        hint: "+100 fãs, +4 humor para todas · −4 energia para todas",
        stamp: "Mesa 7",
        after: [
          [["narrator", "Elas assinam o pôster, e a dona cobre tudo com plástico no mesmo minuto."], ["t", "Ela disse que é por causa do vapor da sopa."]],
          [["t", "Tinha um casal na mesa do lado olhando pro pôster, pra gente, pro pôster..."], ["narrator", "No fim, os dois ganham um autógrafo no guardanapo."]],
          [["narrator", "A dona mudou o nome de um prato: agora ele se chama “Sopa do Refrão”."], ["mentor", "É a mesma sopa de sempre. Está mais gostosa."]],
          [["t", "Ela contou que ouvia o nosso ensaio pela janela da cozinha, com o rádio desligado."], ["mentor", "Ela ouviu muita nota errada e nunca reclamou."]],
          [["narrator", "A mesa embaixo do pôster vira a mais disputada do lugar."], ["t", "A gente mesma não conseguiu sentar nela!"]],
        ],
      },
      {
        label: "Mandar um pôster novo",
        hint: "+₩1 mi (ela insiste em pagar um almoço à agência) · −2 humor para todas",
        stamp: "Entregue",
        after: [
          [["narrator", "O pôster vai pelo correio, com uma dedicatória curta. A dona responde com um envelope e uma foto da parede."], ["t", "Ficou bonito. Queria ter visto de perto."]],
          [["mentor", "Ela mandou o almoço em dinheiro, porque diz que artista não tem hora para comer."], ["t", "Ela tem razão. São quatro da tarde e eu não almocei."]],
          [["t", "Agora são dois pôsteres: o velho e o novo. Ela não teve coragem de tirar o primeiro."], ["mentor", "Eu também não teria."]],
          [["narrator", "No envelope vem um bilhete: “a mesa de vocês está sempre livre”."], ["t", "Na semana que vem, a gente vai. Está decidido."]],
          [["narrator", "À noite, {n} passa pela rua e vê o pôster aceso pela janela do restaurante fechado."], ["t", "A gente parece tão grande ali."]],
        ],
      },
    ],
  },
  oldShoes: {
    title: "O tênis da audição",
    body: "{n} ainda ensaia com o tênis da primeira audição dela. A sola abriu na frente, e ele parece estar sorrindo.",
    choices: [
      {
        label: "Comprar um novo",
        hint: "+6 humor e +4 energia para ela · −₩0,8 mi",
        stamp: "Passo novo",
        after: [
          [["narrator", "Ela sai da loja com o tênis novo no pé e o velho na caixa, embrulhado no papel."], ["t", "Ele se aposentou. Mereceu."]],
          [["t", "Consigo girar! Era o tênis! ESTE TEMPO TODO ERA O TÊNIS!"], ["mentor", "Um pouco era o tênis."]],
          [["narrator", "O velho vai para uma prateleira da sala de ensaio, com uma etiqueta: “ele começou tudo”."], ["t", "Dou bom dia pra ele quando entro."]],
          [["t", "O novo ainda é muito limpo. Tenho pena de pisar."], ["narrator", "No fim do primeiro ensaio, ele já tem um risco. Ela tira uma foto do risco."]],
          [["mentor", "Escolheu a cor?"], ["t", "Igualzinho ao outro. Eu sou fiel."]],
        ],
      },
      {
        label: "Consertar o velho",
        hint: "+10 humor para ela · −6 energia para ela (a cola precisa de uma noite inteira)",
        stamp: "Como novo",
        after: [
          [["narrator", "Cola, prendedor de roupa e muita paciência. De manhã, a sola está no lugar."], ["t", "Ele parou de sorrir. Agora ele está concentrado."]],
          [["t", "O sapateiro da rua me ensinou a costurar a sola. Ele cobrou uma música."], ["mentor", "Preço justo. Cantou inteira?"], ["t", "Com bis."]],
          [["narrator", "O conserto leva linha rosa, a única que tinha em casa."], ["t", "Ficou melhor do que antes. Agora todas querem linha rosa."]],
          [["t", "Fiz a primeira audição com ele. Queria que ele visse mais um palco."], ["mentor", "Então amarre bem os cadarços e leve."]],
          [["narrator", "Ela fica segurando a sola colada até as duas da manhã, vendo vídeos com a outra mão."], ["t", "Dormi abraçada com um tênis. Não me arrependo."]],
        ],
      },
    ],
  },
};

const en: Record<Phase2EventId, Phase1EventText> = {
  firstLetter: {
    title: "Three pages",
    body: "A three-page handwritten letter came just for {n}. The fan says he listens to the single every day on the way to school.",
    choices: [
      {
        label: "Write back by hand",
        hint: "+120 fans, +8 mood for her · −8 energy for her (she's up late writing)",
        stamp: "With love",
        after: [
          [["narrator", "{n} writes four pages, one more than she got."], ["t", "I had a lot to say too!"]],
          [["t", "I spelled a word wrong, so I drew a flower over it. Then I did it again."], ["narrator", "The letter goes out with nine flowers."]],
          [["narrator", "Days later, a photo of her answer shows up on the fan wall, in a frame."], ["t", "He FRAMED my handwriting!"]],
          [["mentor", "I was so nervous when I answered letters that I got names wrong. People kept them anyway."], ["t", "Then I'll be nervous and write it anyway."]],
          [["t", "I asked him which line is his favorite. Now he has to write again."], ["mentor", "Clever. That's how you get a pen pal."]],
        ],
      },
      {
        label: "Read it to the seven",
        hint: "+4 harmony, +4 mood for all · −3 energy for all (the reading turns into a long talk)",
        stamp: "Read it again!",
        after: [
          [["narrator", "By page two someone is looking for a tissue. By page three the tissues are going around the room."], ["t", "He wrote “thank you” seven times. One for each of us."]],
          [["t", "He says he plays the single when his backpack feels heavy."], ["mentor", "Remember that line on the days when rehearsal feels heavy."]],
          [["narrator", "After the letter, nobody goes to bed. Everyone wants to say which part was the sweetest."], ["t", "Mine is the P.S. He sent a hug to Han Seol!"]],
          [["narrator", "{n} reads it in her best TV host voice. On page two her voice cracks, and the others finish the line with her."], ["t", "I wasn't crying. It was a dramatic pause."]],
          [["mentor", "That letter deserves a good spot."], ["narrator", "It goes on the fridge door, right where you look when you come for water."]],
        ],
      },
    ],
  },
  songInStore: {
    title: "Playing in the store",
    body: "{n} went into a store to buy shampoo and froze in the aisle: the group's single is playing in there. She calls you, whispering.",
    choices: [
      {
        label: "Sing along",
        hint: "+150 fans · −6 energy for her (everyone wants a photo)",
        stamp: "Aisle 3",
        after: [
          [["narrator", "She sings the chorus next to the toothbrushes. The whole store claps, and the cashier asks for one more."], ["t", "I forgot the shampoo. I have to go back."]],
          [["t", "A girl asked me if I really liked this song."], ["t", "I said, “so much that I went and recorded it.”"]],
          [["narrator", "Somebody films it. The video ends with {n} bowing to a shelf of soap."], ["t", "I was thanking a lady! She just isn't in the video."]],
          [["t", "The manager gave me an autographed coupon. HIS autograph."], ["mentor", "Keep it. One day he'll say he discovered you."]],
          [["narrator", "Three people ask for the name of the song. {n} writes it on their hands, because nobody has paper."], ["t", "I carry a notepad now."]],
        ],
      },
      {
        label: "Just listen",
        hint: "+10 mood for her · −2 Momentum (nobody notices it was her)",
        stamp: "Shh",
        after: [
          [["narrator", "She listens to the entire song while staring at the same bottle of shampoo."], ["t", "I know everything about that shampoo now. And I cried a little."]],
          [["t", "A woman walked past me singing my part. Softly, like she didn't even notice."], ["t", "I didn't say a word. Best secret I've ever had."]],
          [["narrator", "When the song ends, she grabs a bottle and walks out smiling at everybody."], ["t", "I bought conditioner. I needed shampoo. It's fine."]],
          [["t", "I stayed in the store until it played again. It took forty minutes."], ["mentor", "I did that in 2003, in a shoe store."]],
          [["narrator", "She records ten seconds of the store and sends it to the group. The answers are all exclamation marks."], ["t", "They play us in STORES now. In stores!"]],
        ],
      },
    ],
  },
  vanWindow: {
    title: "The window seat",
    body: "{n} and {o} want the same seat in the group's van: the window, on the right. Both of them are already holding the seat belt.",
    choices: [
      {
        label: "Switch halfway",
        hint: "+4 harmony · −3 energy for both (nobody gets to nap)",
        stamp: "Half and half",
        after: [
          [["narrator", "They switch in the middle of the bridge. They count the lampposts to find the exact middle."], ["o", "There are forty-two. The middle is twenty-one."]],
          [["t", "Deal: she gets the way there, and I get the way back."], ["narrator", "It's dark on the way back, and they end up looking out of the same window."]],
          [["narrator", "Nobody naps, because the switch turns into a game: guess the color of the next car."], ["o", "White. Always say white. It's statistics."]],
          [["mentor", "Did you two work it out?"], ["t", "We even have a contract. It's on this napkin."], ["o", "With a witness: the driver."]],
          [["o", "It rained during my half and I couldn't see a thing."], ["t", "Then the next half is yours too. It's only fair."]],
        ],
      },
      {
        label: "Pillows for both",
        hint: "+6 mood for both · −₩0.5M (two travel pillows)",
        stamp: "So soft",
        after: [
          [["narrator", "With the new pillows, they're both asleep before the first traffic light. Nobody uses the window."], ["mentor", "A quiet van. Worth every won."]],
          [["t", "Mine is a cloud and {o}'s is a slice of toast."], ["o", "Toast gives you better sleep. I've tested it."]],
          [["narrator", "When they arrive, they're asleep leaning on each other, nowhere near the window."], ["t", "Five more minutes."]],
          [["o", "Now the others want a pillow too."], ["mentor", "I knew it. I've already asked the price for seven."]],
          [["narrator", "The driver asks to see the toast pillow and keeps it on his lap until the light turns green."], ["o", "He wants one for his birthday. I wrote it down."]],
        ],
      },
    ],
  },
  nameTag: {
    title: "Almost our name",
    body: "The sign on the dressing room door has the group's name spelled wrong. Two letters are switched. {n} is already holding a marker.",
    choices: [
      {
        label: "Fix it with drawings",
        hint: "+4 Momentum · −3 energy for all (it becomes a work of art)",
        stamp: "Much better",
        after: [
          [["narrator", "The right name gets stars, a cat and seven signatures. The photo of the door goes all over social media."], ["t", "It's so pretty that we wanted to take the door home."]],
          [["t", "The lady from the crew said sorry, and then she asked if she could keep the sign."], ["mentor", "Get a name wrong once and you never forget it again."]],
          [["narrator", "{n} fixes the letters and draws arrows all around, so nobody gets lost again."], ["t", "I did the sign next door too. They loved it."]],
          [["t", "I drew seven little faces, one for each of us. Mine looks like a potato."], ["mentor", "A very friendly potato."]],
          [["narrator", "When they come back from the stage, someone has written below: “now I know your name.”"], ["t", "Who was it? I want to hug that person!"]],
        ],
      },
      {
        label: "Laugh and take a photo",
        hint: "+5 mood for all · −1 fame (the wrong sign stays on the door)",
        stamp: "Stage name",
        after: [
          [["narrator", "For the rest of the day, they only call each other by the wrong name."], ["t", "Hi, we're the wrong ones. I mean, the right ones."]],
          [["t", "I took a photo of each of us pointing at a letter."], ["mentor", "Keep them safe. In a few years they'll be worth more than the right one."]],
          [["narrator", "A guy from the crew reads the sign out loud, wrong name and all, and all seven answer “here!”"], ["t", "We rehearsed that for about two seconds."]],
          [["mentor", "Somebody once wrote “Moonwell” on our door. We laughed until it was time to sing."], ["t", "Moonwell! It sounds like a shampoo."]],
          [["narrator", "On the way out, {n} asks if she can keep the sign, and folds it carefully."], ["t", "It's going on my bedroom wall, next to the right one."]],
        ],
      },
    ],
  },
  teachReserve: {
    title: "Will you teach me?",
    body: "A reserve trainee stops {n} in the hallway: she wants to learn the single's choreography. She already learned the start from the video.",
    choices: [
      {
        label: "Teach her today",
        hint: "+1.5 dance for {n}, +3 harmony · −10 energy for {n}",
        stamp: "Five, six...",
        after: [
          [["narrator", "They stop at the chorus, go back, stop again. In the end they both get it right, together."], ["t", "Teaching is hard! I had to really understand the move."]],
          [["t", "She asked why the arm goes up right there. I'd never thought about it."], ["mentor", "When you teach, you learn it twice."]],
          [["narrator", "After the lesson, the trainee shows the whole house what she learned, and the whole house claps."], ["t", "I was more nervous for her than I ever am for myself!"]],
          [["t", "She even copied my stumble, because she thought it was part of the dance."], ["mentor", "Then it's part of the dance now."]],
          [["narrator", "The lesson ends, but the music doesn't. They dance it three more times just for fun."], ["t", "We've already set the next lesson. She's bringing the water."]],
        ],
      },
      {
        label: "Rest today",
        hint: "+6 energy for {n} · −3 mood for {n} (she wanted to help)",
        stamp: "Another day",
        after: [
          [["t", "I said sorry, and she said it was okay. But I saw her face."], ["mentor", "Pick a day and tell her. It's easier to wait for a real date."]],
          [["narrator", "{n} leaves a note with a drawing of the first move on the trainee's door."], ["t", "So she has something while she waits."]],
          [["t", "I was going to say yes, but my legs said no."], ["mentor", "Your legs are right. They'll teach better tomorrow."]],
          [["narrator", "{n} lies down and, from far away, hears the trainee practicing the start again."], ["t", "She's really good already. I'm telling her tomorrow."]],
          [["t", "I slept, I woke up, and my first thought was: the lesson!"], ["mentor", "Easy. She was asleep too."]],
        ],
      },
    ],
  },
  dishDuty: {
    title: "The sink",
    body: "Nobody did the dishes this week. {n} says it's {o}'s turn. {o} says it's {n}'s. The pile is taller than the faucet.",
    choices: [
      {
        label: "Everybody washes",
        hint: "+5 harmony · −3 mood for all (nobody wanted to)",
        stamp: "Bubbles",
        after: [
          [["narrator", "One washes, one rinses, one dries, and the others point at the spots they missed."], ["o", "I'm on the pointing team. It's a serious job."]],
          [["t", "I found my mug! I'd been drinking water out of a bowl for a week."], ["mentor", "I saw that. I didn't want to say anything."]],
          [["narrator", "Someone puts on the single. The plates get put away on the beat."], ["o", "We did all of it in three choruses."]],
          [["o", "There was a pot at the bottom that nobody recognizes."], ["t", "Maybe it lived here before we did?"], ["mentor", "That pot is mine. Since 2004."]],
          [["narrator", "When they're done, they write a schedule with everyone's name. The first name on the list is yours."], ["t", "It's only fair. We saw you eating dinner too."]],
        ],
      },
      {
        label: "Pay for some help",
        hint: "+5 mood for all · −₩1.5M",
        stamp: "Sparkling",
        after: [
          [["narrator", "Two hours later nobody would know that kitchen. {n} walks in and walks out, sure it's the wrong door."], ["t", "Our sink is WHITE?"]],
          [["o", "The cleaning lady asked how many people live here. She thought it was thirty."], ["mentor", "At the end of the month, so do I."]],
          [["narrator", "The sink is so clean that everyone is careful. For one whole day, nobody uses a plate."], ["o", "We had bread. Standing up. Over a paper towel."]],
          [["t", "I left her a thank-you note, and she wrote under it: “wash your cup right away.”"], ["mentor", "I'm framing that advice."]],
          [["narrator", "She leaves singing the single's chorus, which had been playing all afternoon."], ["o", "We got a clean kitchen and a new fan."]],
        ],
      },
    ],
  },
  kitchenLive: {
    title: "Live from the kitchen",
    body: "Eleven at night. {n} wants to go live from the kitchen and tell the fans about her day. The rice is already on the stove.",
    choices: [
      {
        label: "Go live",
        hint: "+220 fans, +3 Momentum · −12 energy for her (it goes on until half past twelve)",
        stamp: "On air",
        after: [
          [["narrator", "The fans follow the rice as if it were a championship final. It doesn't burn."], ["t", "They clapped for MY RICE."]],
          [["t", "They asked what I was eating. I showed them. They asked for the recipe. It's an egg."], ["mentor", "A classic."]],
          [["narrator", "In the middle of it, Han Seol walks by in her pajamas. It's the most talked-about moment of the night."], ["mentor", "Somebody could have told me."]],
          [["t", "A fan said he was having dinner alone, and that now he wasn't anymore."], ["narrator", "She stays on for ten more minutes, just so he can finish his plate."]],
          [["narrator", "She says goodbye five times. The fifth time, she really hangs up."], ["t", "Someone new kept showing up to say good night!"]],
        ],
      },
      {
        label: "Bed, not tonight",
        hint: "+8 energy for her · −3 mood for her (she'd already set up the light)",
        stamp: "Good night",
        after: [
          [["t", "Okay. But the rice was already done, so I ate it for everyone."], ["mentor", "Thank you for your sacrifice."]],
          [["narrator", "She just posts a photo of the pot with a “good night.” The fans answer with photos of their own pots."], ["t", "There are pots from all over the world here."]],
          [["t", "I'll do it earlier tomorrow. Like at ten."], ["mentor", "Eight."], ["t", "Nine?"], ["mentor", "Eight thirty. Good night."]],
          [["narrator", "Ten minutes later, {n} is fast asleep. With her video light still on."], ["mentor", "Lovely lighting, though."]],
          [["t", "I wrote down everything I was going to say so I wouldn't forget."], ["narrator", "In the morning, the note has a single word on it: “rice.”"]],
        ],
      },
    ],
  },
  melodyAtTwo: {
    title: "A melody at two a.m.",
    body: "Two in the morning. {n} and {o} made up a melody in the hallway. They want to record it right now, before they forget it.",
    choices: [
      {
        label: "Record it now",
        hint: "+1.5 vocal for both, +3 harmony · −10 energy for both",
        stamp: "Recording",
        after: [
          [["narrator", "They record it on a phone, inside the closet, so they don't wake anybody up."], ["o", "Coats have great acoustics."]],
          [["t", "There are no words yet, so we sing “na na na.”"], ["mentor", "A lot of good songs started with “na na na.”"]],
          [["narrator", "On the tenth try their voices land on the same note, and their eyes go wide."], ["o", "Did you hear that? DID YOU?"]],
          [["mentor", "Who's singing at this hour?"], ["t", "Nobody!"], ["mentor", "Nobody sounds pretty good. One more time, and then bed."]],
          [["o", "I named it “Melody 1.”"], ["t", "There's a “Melody 2” now. It just happened, on the stairs."]],
        ],
      },
      {
        label: "Bed, record tomorrow",
        hint: "+6 energy for both · −1 mood for all (in the morning, nobody remembers the melody)",
        stamp: "Gone",
        after: [
          [["o", "It went like this: na na... no. Na NA... no, not that either."], ["t", "It was beautiful. I remember that it was beautiful."]],
          [["narrator", "At breakfast, the whole house tries to help. Everybody sings something different."], ["mentor", "Now we have seven melodies. None of them is the right one."]],
          [["t", "I fell asleep singing it and woke up with a noodle commercial in my head."], ["o", "Maybe that's what it was all along."]],
          [["mentor", "The good ones come back. Mine always did, usually in the shower."], ["t", "Then I'm going to take a shower."]],
          [["narrator", "Ever since, the two of them sleep with a recorder next to the bed."], ["o", "So far, it has only recorded {n} snoring."], ["t", "It's percussion."]],
        ],
      },
    ],
  },
  posterOnWall: {
    title: "The restaurant poster",
    body: "The owner of the restaurant down the street put the group's poster on her wall, next to the menu. She invited {n} and the others to see it.",
    choices: [
      {
        label: "Go and sign it",
        hint: "+100 fans, +4 mood for all · −4 energy for all",
        stamp: "Table 7",
        after: [
          [["narrator", "They sign the poster, and the owner covers it in plastic that very minute."], ["t", "She says it's because of the steam from the soup."]],
          [["t", "The couple at the next table kept looking at the poster, then at us, then at the poster..."], ["narrator", "In the end, they both get an autograph on a napkin."]],
          [["narrator", "The owner has renamed one of her dishes: now it's called “Chorus Soup.”"], ["mentor", "It's the same soup as always. It tastes better."]],
          [["t", "She told us she used to listen to our rehearsals from her kitchen window, with the radio off."], ["mentor", "She heard a lot of wrong notes and never complained."]],
          [["narrator", "The table under the poster is now the hardest one to get."], ["t", "WE couldn't even get it!"]],
        ],
      },
      {
        label: "Send a new poster",
        hint: "+₩1M (she insists on buying the agency lunch) · −2 mood for all",
        stamp: "Delivered",
        after: [
          [["narrator", "The poster goes by mail, with a short message. The owner writes back with an envelope and a photo of the wall."], ["t", "It looks nice. I wish I'd seen it in person."]],
          [["mentor", "She sent the lunch as cash, because she says artists never eat at lunchtime."], ["t", "She's right. It's four in the afternoon and I haven't had lunch."]],
          [["t", "Now there are two posters: the old one and the new one. She couldn't bring herself to take the first one down."], ["mentor", "I couldn't have either."]],
          [["narrator", "There's a note in the envelope: “your table is always free.”"], ["t", "We're going next week. It's decided."]],
          [["narrator", "That night {n} walks by and sees the poster lit up through the window of the closed restaurant."], ["t", "We look so big up there."]],
        ],
      },
    ],
  },
  oldShoes: {
    title: "The audition sneakers",
    body: "{n} still rehearses in the sneakers from her first audition. The sole has come open at the front, and it looks like they're smiling.",
    choices: [
      {
        label: "Buy new ones",
        hint: "+6 mood and +4 energy for her · −₩0.8M",
        stamp: "New steps",
        after: [
          [["narrator", "She leaves the store wearing the new pair, with the old one in the box, wrapped in paper."], ["t", "They're retired. They earned it."]],
          [["t", "I can spin! It was the sneakers! ALL THIS TIME IT WAS THE SNEAKERS!"], ["mentor", "It was partly the sneakers."]],
          [["narrator", "The old pair goes on a shelf in the practice room, with a label: “they started it all.”"], ["t", "I say good morning to them when I come in."]],
          [["t", "The new ones are too clean. I feel bad stepping on the floor."], ["narrator", "By the end of the first rehearsal they have a scratch. She takes a photo of the scratch."]],
          [["mentor", "What color did you get?"], ["t", "Exactly the same as the old ones. I'm loyal."]],
        ],
      },
      {
        label: "Fix the old ones",
        hint: "+10 mood for her · −6 energy for her (the glue takes all night)",
        stamp: "Good as new",
        after: [
          [["narrator", "Glue, clothespins and a lot of patience. By morning, the sole is back in place."], ["t", "They stopped smiling. Now they look focused."]],
          [["t", "The shoe repairman on our street taught me to stitch the sole. He charged me one song."], ["mentor", "Fair price. Did you sing all of it?"], ["t", "With an encore."]],
          [["narrator", "The repair is done in pink thread, the only kind in the house."], ["t", "They're better than before. Now everybody wants pink thread."]],
          [["t", "I did my first audition in these. I wanted them to see one more stage."], ["mentor", "Then tie the laces tight and take them along."]],
          [["narrator", "She holds the glued sole together until two in the morning, watching videos with her other hand."], ["t", "I fell asleep hugging a sneaker. No regrets."]],
        ],
      },
    ],
  },
};
export const getPhase2EventTexts = (locale: Locale): Record<Phase2EventId, Phase1EventText> => (locale === "pt-BR" ? pt : en);
/** With the names filled in, ready to show. */
export function getPhase2Event(locale: Locale, id: Phase2EventId, n: string, o = ""): Phase1EventText {
  const fill = (s: string) => s.replaceAll("{n}", n).replaceAll("{o}", o), base = getPhase2EventTexts(locale)[id];
  const choice = (c: Phase1EventText["choices"][0]) => ({ ...c, label: fill(c.label), hint: fill(c.hint), after: c.after.map((v) => v.map(([who, line]) => [who, fill(line)])) }) as Phase1EventText["choices"][0];
  return { ...base, body: fill(base.body), choices: [choice(base.choices[0]), choice(base.choices[1])] };
}
