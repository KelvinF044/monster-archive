import type { Locale } from "@/lib/i18n/config";

import { CONCEPTS, PARTS, debutWork, theSeven, type Concept, type Part } from "../debut.ts";
import { SOLO_TYPES, type GameState, type SoloType } from "../engine.ts";
import { wallOf, type PostTopic, type WallPost } from "../fanwall.ts";
import type { Reply } from "../launch.ts";
import { SETS, mvOf, type Camera, type MvSet } from "../mv.ts";
import { shortName } from "../phone.ts";
import { EXPRESSIONS, SHOWS, type Expression, type ShowId, type SigningCard } from "../promo.ts";
import { TEASERS, type Teaser } from "../teasers.ts";
import { getDebutCopy } from "./debut-copy.ts";
import { echoText } from "./fan-echoes.ts";
import { NICKNAMES, fillText } from "./launch-copy.ts";
import { getMvCopy } from "./mv-copy.ts";
import { getPromoCopy, placeName } from "./promo-copy.ts";
import { getTeaserCopy } from "./teaser-copy.ts";

/**
 * Fase 2, package 3: words of the wall of the fans.
 *
 * A post is read alone, so it says what it is about (the song, the MV, the teaser, the stage) in the sentence itself.
 * "note" asks for something better, kindly, about the music, the MV or the stage: never about a person, her voice, her
 * looks or her life. `who` in a scene may not be alone in it, so no text of the wall says that she is.
 * Placeholders: {n} who it is about, and the names of the rest of the game: {part} {set} {teaser} {concept} {solo} {show} {place}.
 * Package 4: "show" is for a second or a third place (a win is "trophy"), and no text ever calls a place the last one.
 * "echo" is what a fan posted at the end of a scene of the story, word for word (fan-echoes.ts).
 * "cover" is the ballad of BABYMONSTER that they recorded (scene balladNight of bm-scenes.ts).
 * Package 5: "meeting" and "letter" are written by people who went to the fan club meeting, in any of the halls.
 * A text whose placeholders didn't come is left out, and every topic has some that need nothing.
 * Sizes: posts up to 120 characters, labels 24, hints 90.
 */
export type WallCopy = {
  title: string; hint: string; open: string; all: string; favourite: (n: string) => string; shared: string; empty: string; likes: (n: string) => string; room: string;
  /** `allHint` and `sharedHint` explain the two kinds of fans. `none`: she has no post yet. */
  road: string; fresh: (n: number) => string; isNew: string; note: string; allHint: string; sharedHint: string; none: (name: string) => string; why: string; of: (name: string) => string; total: (n: string) => string;
};
const PT: WallCopy = {
  title: "Mural dos fãs", hint: "O que os fãs escreveram sobre a música, o MV, o palco e as sete.", open: "Abrir o mural dos fãs", all: "Todas", favourite: (n) => `Favorita de ${n} fãs`, shared: "Gostam das sete igual", empty: "Ninguém escreveu ainda. Os recados chegam depois do debut.", likes: (n) => (n === "1" ? "1 curtida" : `${n} curtidas`), room: "Sala do debut",
  road: "O caminho até aqui", fresh: (n) => (n === 1 ? "1 recado novo" : `${n} recados novos`), isNew: "novo", note: "Pedido", allHint: "Toque em uma integrante para ver quantos fãs têm ela como favorita.", sharedHint: "Estes fãs não têm uma favorita: gostam do grupo inteiro.",
  none: (name) => `Ainda não tem recado sobre ${name}. Os próximos podem ser sobre ela.`, why: "Por que gostam dela", of: (name) => `Recados sobre ${name}`, total: (n) => `${n} fãs no total`,
};
const EN: WallCopy = {
  title: "Fan wall", hint: "What fans wrote about the song, the MV, the stage and the seven.", open: "Open the fan wall", all: "Everyone", favourite: (n) => `Favorite of ${n} fans`, shared: "Like all seven the same", empty: "Nobody has written yet. Notes start coming in after the debut.", likes: (n) => (n === "1" ? "1 like" : `${n} likes`), room: "Debut room",
  road: "The road so far", fresh: (n) => (n === 1 ? "1 new note" : `${n} new notes`), isNew: "new", note: "Request", allHint: "Tap a member to see how many fans have her as their favorite.", sharedHint: "These fans don't have a favorite: they like the whole group.",
  none: (name) => `There's no note about ${name} yet. The next ones could be about her.`, why: "Why they like her", of: (name) => `Notes about ${name}`, total: (n) => `${n} fans in total`,
};
export const getWallCopy = (locale: Locale): WallCopy => (locale === "pt-BR" ? PT : EN);

type Bank = {
  love: Record<PostTopic, string[]>; note: Record<PostTopic, string[]>;
  part: Record<Part, string[]>; set: Record<MvSet, { any: string; who: string }>; camera: Record<Camera, string>; teaser: Record<Teaser, string>; concept: Record<Concept, string>; reply: Record<Reply, string[]>; solo: Record<SoloType, string[]>;
  /** Package 4: which show it was, the expression of the pose, and who wrote after sitting at the table (promo.ts, SIGNING_CARDS). */
  show: Record<ShowId, string>; expression: Record<Expression, string>; card: Partial<Record<SigningCard, string>>;
  /** Only for a grade S or SS. */
  top: string[];
  /** Why the fans like her: {n} is not needed, her name is right above it. */
  why: { part: Record<Part, string>; alone: string; solo: Record<SoloType, string> };
};
export const WALL_POSTS: Record<Locale, Bank> = {
  "pt-BR": {
    love: {
      song: ["ouvi o single no caminho do trabalho e perdi o ponto do ônibus", "o refrão é fácil de cantar junto. até o meu pai já sabe", "é a primeira música que eu coloco quando acordo", "dá pra reconhecer a voz de cada uma na música. gosto muito disso", "Toco violão e já tirei essa música de ouvido. Ficou bonita.", "coloquei o single na festa do meu primo e três pessoas perguntaram o nome", "o estilo {concept}, a roupa, a música: tudo combina"],
      part: ["reconheço a voz da {n} já na primeira palavra que ela canta", "a {n} canta com tanta vontade que eu canto junto", "minha irmã e eu brigamos pra ver quem canta a parte da {n}", "a voz da {n} foi o que me fez gostar dessa música", "aprendi a letra só pra cantar a parte da {n}", "essa música tem sete partes ótimas, uma pra cada integrante"],
      scene: ["o lugar mais bonito do MV pra mim é “{set}”", "a cada vez que eu assisto ao MV, acho um detalhe novo no cenário", "quem montou os cenários desse MV merece um prêmio", "mostrei o MV pro meu avô e ele pediu pra ver de novo", "as roupas, a luz, o cenário: dá pra pausar esse MV em qualquer segundo", "a cena “{set}” é a que eu mais espero quando dou play no MV", "a {n} em “{set}” é a imagem que eu mais lembro do MV"],
      teaser: ["a contagem dos teasers foi tão boa que eu senti falta quando acabou", "eu acordava cedo pra ver se tinha teaser novo", "o teaser “{teaser}” foi o que me trouxe até aqui", "mostrei os teasers pros meus amigos. agora somos quatro fãs", "criamos um grupo só pra falar dos teasers. ele continua aberto até hoje", "quem planejou os teasers acertou em cheio. fiquei com vontade de ouvir tudo", "o teaser “{teaser}” foi o meu favorito da contagem"],
      stage: ["assisti ao palco várias vezes e em cada uma olhei pra uma integrante diferente", "aplaudi o palco delas em pé, na sala da minha casa", "quando as luzes da plateia acenderam todas juntas, eu chorei", "no palco dá pra ver que uma confia na outra", "ouvir ao vivo é outra coisa. agora eu quero ir a um show", "elas agradeceram à plateia no fim e eu agradeci de volta, do sofá", "a {n} sorriu pra câmera no fim da música e eu sorri de volta pra televisão"],
      reply: ["vocês responderam um fã na noite do debut! achei muito bonito", "tirei uma foto da resposta de vocês e guardei", "ainda não acredito que alguém lê mesmo os nossos comentários", "a resposta de vocês foi curta e fez o meu dia", "li a resposta de vocês em voz alta aqui em casa. todo mundo gostou", "depois daquela resposta eu decidi que sou fã de verdade"],
      solo: ["conheci a {n} em um trabalho solo e hoje gosto do grupo inteiro", "a {n} foi sozinha e representou as sete muito bem", "que bom ver a {n} em outro lugar também!", "toda vez que a {n} aparece em algum lugar, eu aviso a minha irmã", "vi uma delas em um trabalho solo e procurei o grupo na mesma hora", "torço pelas sete, mesmo quando só uma vai trabalhar"],
      street: ["passei na rua e elas estavam cantando ali, bem de pertinho. que sorte!", "parei no palco de rua pra ver uma música e fiquei até o fim", "um grupo que canta na rua mesmo depois do debut. gosto ainda mais delas", "o moço da barraquinha parou de vender pra assistir ao palco de rua. eu vi!", "filmei o palco de rua inteiro. ficou tremido, porque eu dancei junto", "a {n} agradeceu a cada pessoa que parou pra ver o palco de rua"],
      quiet: ["semana sem novidade, então eu assisti ao MV de novo. continua ótimo", "sem pressa, meninas. eu continuo aqui esperando a próxima música", "não saiu nada novo hoje, mas eu ouvi o single no caminho pra escola", "aproveitei os dias calmos pra mostrar o grupo pra minha tia. ela gostou", "enquanto não sai novidade, eu tô aprendendo a dança do single", "fiz um desenho das sete enquanto espero a próxima novidade"],
      show: ["ver as sete em um programa de música foi a melhor parte da minha semana", "o programa acabou e eu assisti à apresentação delas de novo, do começo", "cada programa tem um cenário diferente, e elas combinam com todos", "eu fico de pé na sala toda vez que elas entram no palco de um programa", "a minha família inteira para o jantar quando elas aparecem na TV", "{place} lugar no {show}! fiquei muito feliz por elas", "elas aplaudiram os outros artistas no {show}. gosto demais desse grupo", "eu gravo todos os programas de música só pra guardar as apresentações delas", "minha filha aprendeu a dança assistindo ao programa em pé na frente da TV", "troquei o horário da academia pra não perder o programa. valeu a pena"],
      trophy: ["ELAS GANHARAM! eu gritei tanto que o meu gato saiu correndo", "chorei quando falaram o nome delas em primeiro lugar", "primeiro lugar no {show}! eu torci, eu gritei, agora preciso de uma soneca", "o bis foi a melhor parte: elas mal conseguiam cantar de tanto rir", "acompanho o grupo desde o debut. ver esse troféu foi lindo", "liguei pra minha irmã só pra gritar com ela: GANHAMOS", "Vi a entrega do troféu com a minha esposa. Ficamos de pé, aplaudindo a TV."],
      pose: ["a {n} no fim da apresentação é o fundo de tela do meu celular agora", "tentei imitar a pose final da {n} no espelho. preciso treinar mais", "a câmera parou na {n} e eu parei de respirar por um segundo", "eu nem conhecia o grupo. vi a pose final da {n} e vim atrás da música", "a última imagem do {show} foi a {n}. que jeito de terminar!", "que pose final! já desenhei no meu caderno", "voltei o vídeo três vezes só pra ver a pose final"],
      signing: ["fui à tarde de autógrafos e ainda estou sorrindo", "esperei na fila com a minha mãe, e ela saiu mais fã do que eu", "guardei o meu autógrafo dentro do meu livro favorito", "elas olham pra gente quando a gente fala. isso vale mais do que a assinatura", "a {n} foi tão simpática na mesa de autógrafos que eu esqueci o que ia dizer", "a {n} escreveu o meu nome certo de primeira. e o meu nome é difícil!", "a fila dos autógrafos virou uma festa: fiz dois amigos lá", "fiquei duas horas na fila dos autógrafos e o tempo passou voando", "contei uma piada na mesa de autógrafos e elas riram de verdade", "levei o meu single para os autógrafos e saí com sete assinaturas na capa", "a {n} perguntou como foi o meu dia antes de assinar", "trouxe um autógrafo para a minha amiga que não pôde ir. ela pulou de alegria", "treinei a semana toda o que ia dizer nos autógrafos e disse só “oi”"],
      meeting: ["fui ao encontro com o fã-clube e perdi a voz de tanto cantar", "eu achei que ia ficar com vergonha no encontro do fã-clube. cinco minutos depois eu tava dançando", "o cartão que estava na minha cadeira no encontro agora fica do lado da minha cama", "Levei a minha filha ao encontro do fã-clube. Na saída, ela já queria saber do próximo.", "no encontro do fã-clube eu sentei do lado de alguém que eu não conhecia e saí de lá com uma amizade", "a foto do grupo com os fãs no encontro: eu sou aquele braço levantado no canto!", "ver as sete rindo juntas no encontro foi melhor do que qualquer programa de TV"],
      letter: ["eu não chorei com a carta no encontro. quem chorou foi o meu vizinho de cadeira. (mentira, fui eu)", "a carta que elas leram para o fã-clube foi a parte mais bonita do encontro", "todo mundo ficou em silêncio durante a carta do encontro. dava pra ouvir o papel", "a {n} leu a carta com a voz tremendo e foi até o fim. que orgulho", "eu nem tinha uma favorita. depois da carta da {n}, eu tenho", "contei pra minha mãe o que a {n} falou na carta e ela pediu pra ouvir o grupo", "já escrevi muitas cartas pra grupos de que eu gosto. foi a primeira vez que um grupo leu uma pra mim"],
      cover: ["ouvi o cover de “Stuck In The Middle” antes de dormir e dormi sorrindo", "cheguei aqui pelo cover da balada do BABYMONSTER e fiquei pelo single de vocês", "sou fã do BABYMONSTER e adorei o carinho do cover. ganharam mais uma fã", "o cover foi gravado de uma vez só, sem corte. dá pra ouvir que elas cantam de verdade", "mandei o cover de “Stuck In The Middle” no grupo da família. minha avó respondeu com um coração", "dá pra perceber que elas também são fãs da música que cantaram no cover"],
      echo: ["a agência postou uma novidade e eu parei tudo para ver", "vi o vídeo novo do grupo no almoço e voltei a trabalhar sorrindo", "li os comentários do vídeo novo e todo mundo está feliz igual a mim"],
    },
    note: {
      song: ["a música acaba rápido demais! queria uma versão mais comprida", "eu adoraria ouvir uma versão do single só com piano e as vozes", "no refrão, o som do fundo quase cobre as vozes. dá pra ajustar na próxima?", "queria que a próxima música tivesse uma parte com as sete cantando juntas", "queria uma versão do single só com o instrumental, pra eu cantar em casa", "a ponte da música é tão bonita que podia durar mais"],
      part: ["queria ouvir a {n} por mais tempo na próxima música", "a parte da {n} é ótima, mas o som do fundo tá alto demais ali", "a letra na parte da {n} passa rápido. um vídeo com legenda ajudaria", "na próxima música, dividam as partes de outro jeito. quero ouvir cada uma em um estilo novo"],
      scene: ["a cena “{set}” passa muito rápido. deixem a gente ver o cenário!", "queria um vídeo só da dança, com a câmera parada, sem corte", "na cena da {n} a luz tá meio escura. queria ver melhor o cenário", "o MV corta de uma cena pra outra muito depressa. no próximo, mais calma", "publiquem um vídeo de como o MV foi gravado, por favor", "queria ver o MV em uma versão com mais cenas das sete juntas", "coloquem a letra da música na tela em uma versão do MV, para a gente cantar", "o MV acabou rápido demais. no próximo, contem uma história mais comprida"],
      teaser: ["queria mais teasers no próximo lançamento. sempre fico com vontade de ver mais", "seria bom avisar a hora dos teasers. eu perdi dois", "da próxima vez, mostrem menos nos teasers. eu queria mais surpresa no dia", "não entendi o teaser “{teaser}”. uma legenda curta teria ajudado"],
      stage: ["gostei do palco, mas a câmera cortou bem na hora da dança", "o microfone tava baixo no começo do palco. no próximo, aumentem o som!", "queria ver as sete na mesma imagem por mais tempo durante o palco", "a troca de lugares ficou meio apertada no palco. com mais ensaio vai ficar ótima", "queria um vídeo do palco gravado de longe, pra ver a dança inteira", "o cenário do palco podia ter mais cores. a música pede", "faltou um momento pra elas falarem com a plateia depois do palco", "a luz do palco ficou forte demais no final e escondeu a dança"],
      reply: ["da próxima vez, respondam mais de um comentário, por favor", "eu também escrevi naquela noite! quem sabe na próxima a resposta é pra mim", "podia ter um dia por mês só pra responder os fãs"],
      solo: ["gostei do trabalho solo da {n}, mas quero ver as sete juntas logo", "a {n} apareceu pouco! da próxima vez, escolham um trabalho com mais tempo pra ela", "queria um vídeo dos bastidores do trabalho solo da {n}", "gosto dos trabalhos solo, mas prefiro quando saem músicas novas do grupo"],
      street: ["no palco de rua quase não dava pra ouvir as vozes. uma caixa de som maior ajudaria", "avisem antes onde vai ser o próximo palco de rua! cheguei no fim", "o palco de rua foi curto. na próxima, cantem mais uma música"],
      quiet: ["faz tempo que não sai novidade do grupo. vocês estão preparando alguma coisa?", "tô com saudade do grupo. pode ser só um vídeo do ensaio", "olho o mural todo dia pra ver se tem novidade. hoje não tinha", "dá pra publicar uma foto por semana? fico feliz com qualquer uma", "queria saber se o grupo já está escolhendo a próxima música"],
      show: ["a câmera do programa mudou rápido demais no refrão. queria ver a dança inteira", "o som do microfone tava baixo no começo do programa. dá pra pedir pra aumentar?", "queria ver uma roupa diferente em cada programa", "podiam mudar um passo da dança a cada programa. ia ser uma surpresa boa"],
      trophy: ["parabéns pelo troféu! agora queria um vídeo do bis inteiro, sem cortes", "adorei a vitória! só queria que o agradecimento fosse mais longo", "depois desse troféu, podiam lançar a versão completa da dança"],
      pose: ["a câmera ficou pouco tempo na pose final. queria mais dois segundos", "na próxima vez, quero ver a pose final com uma expressão diferente", "a luz apagou cedo demais na pose final. quase não deu pra ver"],
      signing: ["cheguei tarde e a fila dos autógrafos já tinha acabado. façam mais uma, por favor!", "podiam avisar a hora da tarde de autógrafos com mais antecedência", "queria uma tarde de autógrafos com as sete cantando uma música no fim"],
      meeting: ["o encontro acabou rápido demais! no próximo, façam duas brincadeiras, por favor", "moro longe e não consegui ir ao encontro. mostrem um pouco em vídeo no próximo?", "queria mais uma música no encontro. a gente aguentava ficar até de noite"],
      letter: ["adorei a carta do encontro! no próximo, queria ouvir uma de cada integrante", "publiquem a carta do encontro inteira, por favor. eu quero ler de novo em casa", "na hora da carta o microfone tava baixo pra quem sentou no fundo. no próximo, aumentem um pouco"],
      cover: ["amei o cover da balada! agora queria um cover de uma música animada", "queria ouvir o cover inteiro em um vídeo com a letra na tela", "por favor, publiquem o áudio do cover também. quero ouvir no ônibus"],
      echo: ["postem mais vídeos do dia a dia do grupo, por favor!", "queria ver o grupo respondendo perguntas dos fãs em um vídeo", "coloquem legenda nos vídeos, para mais gente entender"],
    },
    part: {
      opening: ["a primeira voz da música é a da {n}. que jeito bom de começar!", "a música começa com a {n} e eu já sei que vou ouvir até o fim"],
      verse: ["no verso da {n} dá pra entender cada palavra. é a minha parte favorita", "por causa do verso da {n}, eu prestei atenção na letra pela primeira vez"],
      rap: ["decorei o rap da {n} inteiro! só falta achar a hora de respirar", "passo a música toda esperando o rap da {n}"],
      pre: ["quando a {n} canta o pré-refrão, eu já me levanto pra dançar o refrão", "o refrão fica ainda melhor porque a {n} canta logo antes dele"],
      chorus: ["cantei o refrão da {n} no banho e a vizinha cantou junto", "o refrão na voz da {n} não sai mais da minha cabeça"],
      bridge: ["a parte calma da música, com a {n} cantando, me arrepia toda vez", "quando chega a parte da {n} na ponte, eu paro o que tô fazendo pra ouvir"],
      killing: ["a killing part da {n} dura poucos segundos e eu já vi umas trinta vezes", "imitei a killing part da {n} no espelho. ela faz bem melhor"],
    },
    set: {
      ballroom: { any: "o salão do MV, com lustre e luar na janela, parece de um filme", who: "a {n} na cena do salão com o lustre parece que saiu de um filme" },
      warehouse: { any: "a luz vermelha da cena do galpão é a minha parte favorita do MV", who: "a {n} olhando pra câmera no galpão vermelho: voltei o MV só por causa disso" },
      laundry: { any: "nunca pensei que uma lavanderia pudesse ficar tão bonita em um MV", who: "a cena da {n} na lavanderia é a mais divertida do MV" },
      rink: { any: "a cena da pista de patins é tão legal que eu tirei o meu patins do armário", who: "a cena da {n} na pista de patins é a que eu mostro pra todo mundo" },
      clouds: { any: "a lua de papel do MV é linda. queria uma igual no meu quarto", who: "a cena da {n} com a lua de papel é a imagem mais bonita do MV" },
      rooftop: { any: "a cena do MV no terraço com neve combina com um chocolate quente", who: "a {n} no terraço com neve foi a cena do MV que mais me marcou" },
      platform: { any: "a cena do trem no MV dá vontade de viajar com elas", who: "a cena da {n} na plataforma do trem me deixou querendo saber o resto da história" },
      arcade: { any: "a cena do fliperama no MV me lembrou os sábados com os meus primos", who: "a {n} no fliperama é a minha cena favorita do MV. queria jogar com ela" },
    },
    camera: { push: "a câmera chegando perto devagar na cena da {n}: assisti em silêncio", track: "gosto de como a câmera anda junto com a {n} na cena dela do MV", orbit: "a câmera gira em volta da {n} no MV e parece que a gente tá dançando junto" },
    teaser: {
      silhouette: "no teaser das sombras, eu acertei três das sete. errei as outras quatro!", letter: "o recado escrito à mão foi o teaser que mais me emocionou", backstage: "o teaser dos bastidores me mostrou quanta gente trabalha em um MV", snippet: "o trechinho da música no teaser foi o meu despertador por uma semana",
      portrait: "escolhi uma favorita nos retratos do teaser. depois mudei de ideia seis vezes", dance: "aprendi o passo do teaser de dança com a minha irmã. ela aprendeu primeiro", cover: "achei a capa do single tão bonita no teaser que desenhei uma igual no caderno",
    },
    concept: {
      elegant: "a música é elegante igual às jaquetas brancas. combinação perfeita", rebel: "essa música me dá coragem. ouvi antes de uma prova e deu certo", colorful: "coloco essa música pra arrumar o quarto e termino dançando", retro: "minha mãe ouviu o single e disse que lembra as músicas da época dela", dreamy: "ouço essa música antes de dormir. ela me deixa calmo",
    },
    reply: {
      song: ["vocês contaram como gravaram a música e agora eu ouço cada detalhe do refrão", "que legal saber que vocês regravaram tanto o refrão. ficou lindo"],
      member: ["vi a resposta de vocês sobre a {n} e fui rever a parte dela na hora", "vocês elogiaram a {n} na resposta e ela merece muito"],
      group: ["vocês responderam falando das sete. é por isso que eu gosto desse grupo", "gostei que a resposta falou das sete juntas. ninguém ficou de fora"],
    },
    solo: {
      magazine: ["comprei a revista por causa da {n} e li tudo, até a página de receitas", "as fotos da {n} na revista ficaram lindas. a roupa era muito bonita"],
      commercial: ["o comercial da {n} passou na TV e eu gritei: “eu sou fã dela!”", "comprei o chá do comercial da {n}. é bom mesmo"],
      variety: ["a {n} no programa de variedades me fez rir alto no ônibus", "a {n} subiu todas aquelas escadas no programa e ainda fez piada"],
      ost: ["a música da {n} tocou no fim da série e eu chorei com a cena", "a voz da {n} combinou demais com aquela série"],
      host: ["a {n} apresentou o programa como se fizesse isso toda semana", "a {n} apresentando ao vivo foi uma graça. chamem ela de novo!"],
    },
    show: { votes: "votei nelas no Lantern Vote e fiz a minha tia votar também", plays: "deixei o MV tocando o dia todo por causa do Replay Box. a casa inteira já sabe a letra", live: "no Red Brick Live dá pra ouvir bem as vozes. elas cantam muito!", grand: "elas descendo a escadaria do Sunday Stairs foi lindo demais" },
    expression: { smile: "o sorriso da {n} no fim da apresentação salvou a minha semana", wink: "a {n} piscou pra câmera no último segundo e a sala inteira gritou", serious: "a {n} terminou a música com um olhar sério e eu bati palma sem perceber", heart: "a {n} fez um coração no fim da música. fiz um de volta pra TV" },
    card: { drawing: "o meu filho mostrou um desenho pra {n} na mesa de autógrafos. ele não fala de outra coisa", grandma: "a minha avó dançou pra {n} na tarde de autógrafos. filmei tudo", dictionary: "Fui comprar um dicionário e voltei com um autógrafo da {n}. Boa música, aliás.", train: "peguei quatro horas de trem pra conhecer a {n}. pegaria oito", badDay: "agradeci à {n} na mesa de autógrafos pela música, e ela me agradeceu de volta", singer: "minha irmã quer ser cantora e ganhou um conselho da {n}. já começou a treinar", note: "tenho vergonha de falar, então entreguei um bilhete pra {n}. ela entendeu tudo", sister: "minha irmã trabalhou no dia dos autógrafos, e a {n} mandou um recado pra ela" },
    top: ["já vi muitos grupos no palco. esse foi um dos melhores do ano", "as sete dançaram tão juntas no palco que eu voltei o vídeo pra conferir", "que palco! a dança e a voz, tudo no lugar certo"],
    why: {
      part: { opening: "É dela a primeira voz do single.", verse: "Canta o verso do single, que conta a história da música.", rap: "Faz o rap do single.", pre: "Canta o pré-refrão do single.", chorus: "Canta o refrão do single.", bridge: "Canta a ponte, a parte mais calma do single.", killing: "Tem a killing part, a frase mais lembrada do single." },
      alone: "Tem uma cena só dela no MV: “{set}”.", solo: { magazine: "Muita gente conheceu ela na revista.", commercial: "Muita gente conheceu ela no comercial.", variety: "Muita gente riu com ela no programa de variedades.", ost: "Muita gente conheceu a voz dela na série.", host: "Muita gente gostou dela como apresentadora." },
    },
  },
  en: {
    love: {
      song: ["I was listening to the single on my way to work and missed my stop", "the chorus is so easy to sing along to. even my dad knows it by now", "it's the first song I play when I wake up", "you can tell each member's voice apart in the song. I really like that", "I play guitar and I've already learned this song by ear. It sounds lovely.", "I played the single at my cousin's party and three people asked what it was", "the {concept} style, the outfits, the song: it all fits together"],
      part: ["I can recognize {n}'s voice from the very first word she sings", "{n} sings with so much heart that I sing along", "my sister and I fight over who gets to sing {n}'s part", "{n}'s voice is what made me like this song", "I learned the lyrics just so I could sing {n}'s part", "this song has seven great parts, one for each member"],
      scene: ["the prettiest place in the MV, for me, is “{set}”", "every time I watch the MV, I find a new detail in the sets", "whoever built the sets for this MV deserves an award", "I showed my grandpa the MV and he asked to see it again", "the outfits, the lights, the sets: you can pause this MV at any second", "the “{set}” scene is the one I wait for every time I play the MV", "{n} in “{set}” is the image I remember most from the MV"],
      teaser: ["the teaser countdown was so good that I missed it when it ended", "I used to wake up early to check for a new teaser", "the “{teaser}” teaser is what brought me here", "I showed my friends the teasers. now there are four of us fans", "we started a group chat just to talk about the teasers. it's still going", "whoever planned the teasers got it just right. I couldn't wait to hear the song", "the “{teaser}” teaser was my favorite of the whole countdown"],
      stage: ["I watched the stage again and again and followed a different member each time", "I gave their stage a standing ovation in my own living room", "when all the lights in the crowd came on together, I cried", "you can see on stage that they trust each other", "hearing them live is something else. now I want to go to a concert", "they thanked the crowd at the end and I said thank you back, from the couch", "{n} smiled at the camera at the end of the song and I smiled back at my TV"],
      reply: ["you answered a fan on the night of the debut! I thought that was so sweet", "I took a screenshot of your answer and saved it", "I still can't believe somebody really reads our comments", "your answer was short and it made my day", "I read your answer out loud at home. everybody liked it", "after that answer I decided that I'm a real fan now"],
      solo: ["I found {n} through a solo job and now I like the whole group", "{n} went on her own and made all seven look good", "it's so nice to see {n} in other places too!", "every time {n} shows up somewhere, I text my sister", "I saw one of them in a solo job and looked up the group right away", "I cheer for all seven, even when only one of them is working"],
      street: ["I was walking by and they were singing right there on the street. lucky me!", "I stopped at the street stage for one song and stayed until the end", "a group that still sings on the street after their debut. I like them even more", "the food stall guy stopped selling to watch the street stage. I saw it!", "I filmed the whole street stage. it's shaky because I was dancing too", "{n} thanked every single person who stopped to watch the street stage"],
      quiet: ["no news this week, so I watched the MV again. still great", "take your time, girls. I'm still here waiting for the next song", "nothing new came out today, but I played the single on the way to school", "I used these quiet days to show my aunt the group. she likes them", "while there's no news, I'm learning the dance to the single", "I drew all seven of them while I wait for the next bit of news"],
      show: ["seeing all seven on a music show was the best part of my week", "the show ended and I watched their performance again from the top", "every show has a different set, and they look right at home on all of them", "I stand up in my living room every time they walk on stage", "my whole family stops eating dinner when they come on TV", "{place} place on {show}! I'm so happy for them", "they clapped for all the other acts on {show}. I love this group", "I record every music show just to keep their performances", "my daughter learned the dance standing in front of the TV during the show", "I moved my gym time so I wouldn't miss the show. worth it"],
      trophy: ["THEY WON! I screamed so loud that my cat ran away", "I cried when they called their name for first place", "first place on {show}! I cheered, I screamed, now I need a nap", "the encore was the best part: they were laughing too hard to sing", "I've been here since the debut. seeing that trophy was beautiful", "I called my sister just to scream WE WON at her", "I watched the trophy moment with my wife. We stood up and clapped at the TV."],
      pose: ["{n} at the end of the performance is my phone wallpaper now", "I tried {n}'s final pose in the mirror. I need more practice", "the camera stopped on {n} and I stopped breathing for a second", "I didn't even know the group. I saw {n}'s final pose and went looking for the song", "the last thing we saw on {show} was {n}. what a way to finish!", "what a final pose! I've already drawn it in my notebook", "I rewound the video three times just for the final pose"],
      signing: ["I went to the autograph session and I'm still smiling", "I waited in line with my mom, and she came out a bigger fan than me", "I keep my autograph inside my favorite book", "they look at you when you talk. that's worth more than the signature", "{n} was so nice at the autograph table that I forgot what I wanted to say", "{n} spelled my name right the first time. and my name is hard!", "the autograph line turned into a party: I made two friends there", "I waited two hours in the autograph line and the time flew by", "I told a joke at the autograph table and they really laughed", "I took my single to the session and left with seven autographs on the cover", "{n} asked how my day was before signing", "I got an autograph for my friend who couldn't go. she jumped for joy", "I practiced all week what to say at the session and only said “hi”"],
      meeting: ["I went to the fan club meeting and sang so much that I lost my voice", "I thought I'd be too shy at the fan club meeting. five minutes later I was dancing", "the card that was on my seat at the meeting lives next to my bed now", "I took my daughter to the fan club meeting. On the way out she was already asking about the next one.", "I sat next to a stranger at the fan club meeting and left with a friend", "the photo of the group with the fans at the meeting: I'm the raised arm in the corner!", "seeing all seven laugh together at the meeting was better than any TV show"],
      letter: ["I didn't cry at the letter they read at the meeting. the person next to me did. (okay, it was me)", "the letter they read to the fan club was the most beautiful part of the meeting", "everybody went quiet during the letter at the meeting. you could hear the paper", "{n}'s voice was shaking during the letter and she read it to the end. so proud of her", "I didn't even have a favorite. after {n}'s letter, I do", "I told my mom what {n} said in her letter and she asked to hear the group", "I've written a lot of letters to groups I like. this is the first time a group read one to me"],
      cover: ["I listened to the “Stuck In The Middle” cover before bed and fell asleep smiling", "I came here for the cover of BABYMONSTER's ballad and stayed for your single", "I'm a BABYMONSTER fan and I loved how much care went into that cover. you have a new fan", "they recorded the cover in one take, no cuts. you can hear that they really sing", "I sent the “Stuck In The Middle” cover to the family group chat. my grandma answered with a heart", "you can tell they're fans of the song they sang in that cover too"],
      echo: ["the agency posted something new and I dropped everything to watch it", "I watched the group's new video at lunch and went back to work smiling", "I read the comments on the new video and everyone's as happy as I am"],
    },
    note: {
      song: ["the song ends too soon! I'd love a longer version", "I would love to hear the single with just a piano and their voices", "in the chorus the music almost covers the voices. could you fix that next time?", "I hope the next song has a part where all seven sing together", "I'd like an instrumental version of the single, so I can sing at home", "the bridge of the song is so pretty that it could last longer"],
      part: ["I'd like to hear more of {n} in the next song", "{n}'s part is great, but the music is too loud right there", "the words in {n}'s part go by fast. a lyric video would help", "for the next song, split the parts another way. I want to hear each of them try a new style"],
      scene: ["the “{set}” scene goes by so fast. let us look at the set!", "I'd love a video of just the dance, with a still camera and no cuts", "the lighting is a bit dark in {n}'s scene. I wanted to see the set better", "the MV jumps from one scene to the next too quickly. a bit slower next time", "please post a video of how the MV was made", "I'd love a version of the MV with more scenes of all seven together", "please make a version of the MV with the lyrics on screen, so we can sing along", "the MV was over too soon. next time, tell a longer story"],
      teaser: ["more teasers for the next release, please. I always want to see more", "it would help to know what time the teasers come out. I missed two", "show a little less in the teasers next time. I wanted more of a surprise on the day", "I didn't understand the “{teaser}” teaser. a short caption would have helped"],
      stage: ["I liked the stage, but the camera cut away right during the dance", "the mic was too quiet at the start of the stage. turn it up next time!", "I wanted to see all seven in the same shot for longer during the stage", "the position changes looked a bit tight on stage. more rehearsal and they'll be great", "I'd love a video of the stage filmed from far away, to see the whole dance", "the stage set could use more color. the song asks for it", "I wanted a moment for them to talk to the crowd after the stage", "the stage lights got too bright at the end and hid the dance"],
      reply: ["next time, please answer more than one comment", "I wrote to you that night too! maybe next time the answer is for me", "you could have one day a month just for answering fans"],
      solo: ["I liked {n}'s solo job, but I want to see all seven together again soon", "we barely got to see {n}! next time, pick a job that gives her more time", "I'd love a behind-the-scenes video of {n}'s solo job", "I like the solo jobs, but I like it even more when the group has new songs"],
      street: ["I could hardly hear their voices at the street stage. a bigger speaker would help", "tell us where the next street stage is ahead of time! I got there at the end", "the street stage was short. sing one more song next time"],
      quiet: ["it's been a while since the group had any news. are you working on something?", "I miss the group. even a short rehearsal video would be nice", "I check this wall every day for news. there wasn't any today", "could you post one photo a week? any photo makes me happy", "I'd like to know if the group is already choosing the next song"],
      show: ["the show's camera cut too fast in the chorus. I wanted to see the whole dance", "the mic was quiet at the start of the show. could you ask them to turn it up?", "I'd love to see a different outfit on each show", "you could change one dance move on every show. that would be a fun surprise"],
      trophy: ["congratulations on the trophy! now I'd love a video of the full encore, no cuts", "I loved the win! I just wish the thank-you speech had been longer", "after that trophy, please release the full dance version"],
      pose: ["the camera didn't stay long on the final pose. two more seconds, please", "next time I'd like to see the final pose with a different expression", "the lights went out too early on the final pose. I could hardly see it"],
      signing: ["I got there late and the autograph line was already over. please do another one!", "it would help to know the time of the autograph session further ahead", "I'd love an autograph session where the seven sing a song at the end"],
      meeting: ["the fan club meeting was over too soon! two games next time, please", "I live far away and couldn't make it to the meeting. could you show some of it on video next time?", "I wanted one more song at the meeting. we could have stayed until night"],
      letter: ["I loved the letter at the meeting! next time I'd like one from every member", "please post the whole letter from the meeting. I want to read it again at home", "the mic was a bit low during the letter if you sat in the back. turn it up a little next time"],
      cover: ["I loved the ballad cover! now I'd like a cover of an upbeat song", "I'd love to see the whole cover with the lyrics on the screen", "please post the audio of the cover too. I want to listen on the bus"],
      echo: ["please post more videos of the group's everyday life!", "I'd love a video of the group answering questions from fans", "please add subtitles to the videos, so more people can follow"],
    },
    part: {
      opening: ["{n}'s voice is the first one you hear in the song. what a way to start!", "the song opens with {n} and I already know I'll listen to the end"],
      verse: ["you can understand every word in {n}'s verse. it's my favorite part", "{n}'s verse made me pay attention to the lyrics for the first time"],
      rap: ["I memorized {n}'s whole rap! now I just need to find a place to breathe", "I spend the whole song waiting for {n}'s rap"],
      pre: ["when {n} sings the pre-chorus, I'm already standing up to dance", "the chorus is even better because {n} sings right before it"],
      chorus: ["I sang {n}'s chorus in the shower and my neighbor joined in", "{n} singing that chorus won't leave my head"],
      bridge: ["the quiet part of the song, with {n} singing, gives me goosebumps every time", "when {n}'s part in the bridge comes on, I stop what I'm doing to listen"],
      killing: ["{n}'s killing part lasts a few seconds and I've watched it about thirty times", "I tried {n}'s killing part in the mirror. she does it a lot better"],
    },
    set: {
      ballroom: { any: "the ballroom in the MV, with the chandelier and the moonlight, is like a movie", who: "{n} in the ballroom scene looks like she walked out of a movie" },
      warehouse: { any: "the red light in the warehouse scene is my favorite part of the MV", who: "{n} looking at the camera in the red warehouse: I rewound the MV just for that" },
      laundry: { any: "I never thought a laundromat could look this good in an MV", who: "{n}'s laundromat scene is the most fun one in the MV" },
      rink: { any: "I loved the roller rink scene so much that I got my old skates out", who: "{n}'s roller rink scene is the one I show everybody" },
      clouds: { any: "the paper moon in the MV is beautiful. I want one for my room", who: "{n}'s scene with the paper moon is the prettiest image in the MV" },
      rooftop: { any: "the snowy rooftop scene in the MV goes well with a hot chocolate", who: "{n} on the snowy rooftop is the scene from the MV that stayed with me" },
      platform: { any: "the train scene in the MV makes me want to go on a trip with them", who: "{n}'s train platform scene left me wanting to know the rest of the story" },
      arcade: { any: "the arcade scene in the MV reminds me of Saturdays with my cousins", who: "{n} in the arcade is my favorite scene in the MV. I want to play with her" },
    },
    camera: { push: "the camera slowly moving closer in {n}'s scene: I watched it in silence", track: "I like how the camera walks along with {n} in her MV scene", orbit: "the camera circles around {n} in the MV and it feels like we're dancing too" },
    teaser: {
      silhouette: "I guessed three of the seven shadows in the teaser. got the other four wrong!", letter: "the handwritten note was the teaser that touched me the most", backstage: "the backstage teaser showed me how many people work on an MV", snippet: "the song snippet from the teaser was my alarm sound for a week",
      portrait: "I picked a favorite from the teaser portraits. then I changed my mind six times", dance: "my sister and I learned the step from the dance teaser. she got it first", cover: "the single's cover looked so good in the teaser that I drew it in my notebook",
    },
    concept: {
      elegant: "the song is as elegant as the white jackets. a perfect match", rebel: "this song gives me courage. I played it before a test and it went well", colorful: "I put this song on to clean my room and I end up dancing", retro: "my mom heard the single and said it reminds her of the songs she grew up with", dreamy: "I listen to this song before bed. it calms me down",
    },
    reply: {
      song: ["you told us how you recorded the song and now I hear every detail in the chorus", "it's so nice to know you recorded that chorus so many times. it paid off"],
      member: ["I saw your answer about {n} and went right back to watch her part", "you praised {n} in your answer and she really deserves it"],
      group: ["you answered by talking about all seven. that's why I like this group", "I liked that your answer was about all seven. nobody was left out"],
    },
    solo: {
      magazine: ["I bought the magazine for {n} and read all of it, even the recipe page", "{n}'s photos in the magazine are beautiful. I loved the outfit"],
      commercial: ["{n}'s commercial came on TV and I yelled, “I'm a fan of hers!”", "I bought the tea from {n}'s commercial. it's actually good"],
      variety: ["{n} on that variety show made me laugh out loud on the bus", "{n} climbed all those stairs on the show and still cracked jokes"],
      ost: ["{n}'s song played at the end of the drama and that scene made me cry", "{n}'s voice was such a good match for that drama"],
      host: ["{n} hosted that show like she does it every week", "{n} was so charming as a live host. have her back again!"],
    },
    show: { votes: "I voted for them on Lantern Vote and made my aunt vote too", plays: "I played the MV all day for Replay Box. now the whole house knows the lyrics", live: "you can really hear their voices on Red Brick Live. they can sing!", grand: "the seven coming down that staircase on Sunday Stairs was so beautiful" },
    expression: { smile: "{n}'s smile at the end of the performance saved my week", wink: "{n} winked at the camera in the last second and everyone in the room screamed", serious: "{n} ended the song with a serious look and I was clapping before I knew it", heart: "{n} made a heart at the end of the song. I made one back at my TV" },
    card: { drawing: "my son showed {n} his drawing at the autograph table. he can't talk about anything else", grandma: "my grandma danced for {n} at the autograph session. I filmed all of it", dictionary: "I went to buy a dictionary and came home with {n}'s autograph. Nice song, by the way.", train: "I took a four-hour train to meet {n}. I'd do eight", badDay: "I thanked {n} for the song at the autograph table, and she thanked me back", singer: "my sister wants to be a singer and got advice from {n}. she's already practicing", note: "I'm too shy to talk, so I gave {n} a note. she understood everything", sister: "my sister had to work on autograph day, so {n} wrote her a message" },
    top: ["I've seen a lot of groups on stage. that was one of the best this year", "all seven danced so in sync on stage that I rewound the video to check", "what a stage! the dancing and the singing were both right on"],
    why: {
      part: { opening: "Hers is the first voice in the single.", verse: "She sings the verse, which tells the story of the single.", rap: "She does the rap in the single.", pre: "She sings the pre-chorus of the single.", chorus: "She sings the chorus of the single.", bridge: "She sings the bridge, the quietest part of the single.", killing: "She has the killing part, the line everyone remembers from the single." },
      alone: "She has an MV scene all to herself: “{set}”.", solo: { magazine: "Many people found her in the magazine.", commercial: "Many people found her in the commercial.", variety: "Many people laughed with her on the variety show.", ost: "Many people found her voice in the drama.", host: "Many people liked her as a host." },
    },
  },
};

const known = <T extends string>(list: readonly T[], value: unknown): T | null => (list as readonly unknown[]).includes(value) ? (value as T) : null;
/** Every text that is true for this post, the ones about this very fact first. `line` is how the bank has it, before the names go in. */
function postLines(locale: Locale, { topic, tone, who, vars = {} }: Pick<WallPost, "topic" | "tone" | "who" | "vars">): { line: string; text: string }[] {
  const bank = WALL_POSTS[locale], own: string[] = [], echo = topic === "echo" ? echoText(locale, String(vars.echo ?? ""), who ? shortName(who.name) : "") : null;
  if (echo) return [{ line: echo.post.text, text: echo.post.text }];
  const part = known(PARTS, vars.part), set = known(SETS, vars.set), teaser = known(TEASERS, vars.teaser), solo = known(SOLO_TYPES, vars.solo), concept = known(CONCEPTS, vars.concept), show = known(SHOWS, vars.show), expression = known(EXPRESSIONS, vars.expression), card = String(vars.card ?? "");
  const words: Record<string, string | undefined> = {
    n: who && shortName(who.name), part: part ? getDebutCopy(locale).single.parts[part].name : undefined, set: set ? getMvCopy(locale).sets[set].name : undefined,
    teaser: teaser ? getTeaserCopy(locale).list[teaser].name : undefined, concept: concept ? getDebutCopy(locale).concept.list[concept].name.toLowerCase() : undefined,
    show: show ? getPromoCopy(locale).shows[show].name : undefined, place: Number(vars.place) > 0 ? placeName(locale, Number(vars.place)) : undefined,
  };
  if (tone === "love") {
    if (topic === "part" && part) own.push(...bank.part[part]);
    if (topic === "scene" && set) own.push(who ? bank.set[set].who : bank.set[set].any, bank.set[set].any);
    if (topic === "scene" && vars.camera && Object.hasOwn(bank.camera, vars.camera)) own.push(bank.camera[vars.camera as Camera]);
    if (topic === "teaser" && teaser) own.push(bank.teaser[teaser]);
    if (topic === "song" && concept) own.push(bank.concept[concept]);
    if (topic === "reply" && vars.reply && Object.hasOwn(bank.reply, vars.reply)) own.push(...bank.reply[vars.reply as Reply]);
    if (topic === "solo" && solo) own.push(...bank.solo[solo]);
    if (topic === "stage" && (vars.grade === "S" || vars.grade === "SS")) own.push(...bank.top);
    if (topic === "show" && show) own.push(bank.show[show]);
    if (topic === "pose" && expression) own.push(bank.expression[expression]);
    if (topic === "signing" && Object.hasOwn(bank.card, card)) own.push(bank.card[card as SigningCard]!);
  }
  return [...new Set([...own, ...bank[tone][topic]])].filter((text) => [...text.matchAll(/\{(\w+)\}/g)].every(([, k]) => words[k])).map((line) => ({ line, text: fillText(line, words) }));
}
export const postChoices = (locale: Locale, post: Pick<WallPost, "topic" | "tone" | "who" | "vars">): string[] => postLines(locale, post).map((x) => x.text);
/** The words of a post and who signs it (a made-up nickname, never a real person). The same post always reads the same. */
export function postText(locale: Locale, post: WallPost): { text: string; by: string } {
  const list = postChoices(locale, post), names = NICKNAMES[locale];
  return { text: list[post.n % list.length], by: names[(post.n * 7 + post.day) % names.length] };
}
/**
 * The whole wall, by the number of each post: nobody writes what somebody else already wrote (the same sentence about another member counts), and nobody signs twice while there
 * are names left. The oldest one speaks first, so a new post never changes the ones below it. When a subject has nothing new to
 * say, the text that was used the longest ago comes back.
 */
export function wallTexts(locale: Locale, posts: WallPost[]): Map<number, { text: string; by: string }> {
  const names = NICKNAMES[locale], said = new Map<string, number>(), signed = new Map<string, number>(), out = new Map<number, { text: string; by: string }>();
  const free = (list: string[], from: number, used: Map<string, number>) => {
    const turn = list.map((_, i) => (from + i) % list.length);
    return turn.find((i) => !used.has(list[i])) ?? turn.reduce((a, b) => (used.get(list[b])! < used.get(list[a])! ? b : a));
  };
  for (const post of [...posts].sort((a, b) => a.n - b.n)) {
    const lines = postLines(locale, post), { line, text } = lines[free(lines.map((x) => x.line), post.n, said)], echo = post.topic === "echo" ? echoText(locale, String(post.vars?.echo ?? "")) : null, by = echo && !signed.has(echo.post.by) ? echo.post.by : names[free(names, post.n * 7 + post.day, signed)];
    said.set(line, post.n);
    signed.set(by, post.n);
    out.set(post.n, { text, by });
  }
  return out;
}

/** One or two short sentences about why the fans like her, from what the player really chose: her part, a scene of her own, her last solo job. */
export function whyFans(locale: Locale, game: GameState, traineeId: string): string[] {
  const { why } = WALL_POSTS[locale], { single } = debutWork(game), out: string[] = [];
  if (!theSeven(game).some((t) => t.id === traineeId)) return out;
  const part = PARTS.find((p) => single?.voices.parts[p] === traineeId), scene = mvOf(game)?.scenes.find((x) => x.cast.length === 1 && x.cast[0] === traineeId);
  const solo = known(SOLO_TYPES, wallOf(game).find((p) => p.topic === "solo" && p.who?.id === traineeId)?.vars?.solo);
  if (part) out.push(why.part[part]);
  if (solo) out.push(why.solo[solo]);
  if (scene) out.push(fillText(why.alone, { set: getMvCopy(locale).sets[scene.set].name }));
  return out.slice(0, 2);
}
