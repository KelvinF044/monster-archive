import type { Locale } from "@/lib/i18n/config";

import { debutWork, theSeven, type Concept, type Part } from "../debut.ts";
import { formatWon } from "../copy.ts";
import type { GameState, Rank, SoloType } from "../engine.ts";
import { isDebuted, launchOf, releaseResult, type Reply, type ReplyEffect, type ReleasePiece } from "../launch.ts";
import { mvOf, type MvSet } from "../mv.ts";
import { shortName } from "../phone.ts";
import { roadOf } from "../road.ts";
import { countdownOf, type Teaser } from "../teasers.ts";
import { singleSheet } from "./debut-songs.ts";
import { songSheet } from "./road-copy.ts";

/**
 * Fase 2, package 3: words of the night of the debut, of what changes after it (solo jobs, goals, the evaluation of the
 * reserves) and the comments of the first night. The wall of the fans: fan-wall.ts. News and log: debut-news.ts.
 *
 * Every text has to make sense for somebody who only sees that screen: what happened, what the person feels or asks.
 * Han Seol debuted once with Moonveil, in the 2000s, and once forgot the words live: she says it plainly, no riddles.
 * Numbers of the rules always come in through the functions. In PT the player has no gender; the seven are "integrantes".
 * Sizes: buttons and labels up to 24 characters, Han Seol 110, hints 110, comments 110.
 */

export type LaunchCopy = {
  /** Before midnight: the seven around one computer. `mentor`: Han Seol. `late`: the clock turned and nobody pressed. */
  eve: { title: string; hint: string; mentor: string[]; press: string; late: string; seconds: (n: number) => string; clock: string };
  /** The song is out: views, comments, and one comment to answer. */
  out: { title: string; views: (n: string) => string; chart: (n: number) => string; bSide: (title: string) => string; next: string; mentor: string[]; comments: string; skip: string; grade: string; fans: (n: string) => string; answer: string };
  reply: {
    title: string; hint: string; mentor: string[]; gives: string; costs: string; who: string; send: string; sent: string; back: string;
    /** `hint`: what is written in the answer. `text`: the answer itself ({n} is who it is about). `gives` and `costs` take replyEffects() whole: each one writes only its side. */
    list: Record<Reply, { name: string; hint: string; text: string; gives: (e: ReplyEffect) => string; costs: (e: ReplyEffect) => string }>;
  };
  /** Behind the curtain. */
  door: { title: string; hint: string; mentor: string[]; go: string; auto: string };
  result: {
    title: string; release: string; stage: string; pieces: Record<ReleasePiece, string>; sale: (won: string) => string; share: string; wall: string; done: string; next: string; lines: Record<"low" | "mid" | "high", string[]>;
    total: string; views: string; chart: string; fans: string; fame: string; saleHint: string; made: string; audience: string; sharing: string; shared: string; failed: string; shareText: (title: string, group: string, grade: string) => string;
  };
  /** After the debut: a company asks for one of them by name. */
  solo: {
    tag: string; asked: (name: string, client: string) => string; why: (fans: string) => string; gives: string; costs: string; days: (n: number) => string; refuse: string; refuseHint: string; accept: string;
    /** She did the last one too: `harmony` is soloHarmony() in solo.ts, what the group loses if she takes it. */
    same: (name: string, harmony: number) => string; list: Record<SoloType, { name: string; client: string; pitch: string }>;
  };
  /** A job that would end after the day of the debut doesn't take one of the seven. */
  pastDebut: { short: string; hint: string };
  /** The four goals of Fase 2, in the Goals tab. */
  /** `soon`: when the story of the Fase closes. `later`: when the meeting opens. */
  phase2: { title: string; goals: { single: string; stages: (n: number, of: number) => string; fans: (n: string, of: string) => string; meeting: string }; soon: string; later: string };
  /** After the debut the monthly evaluation is only for the reserves. */
  reserves: { title: (month: string) => string; hint: string; auto: string; autoHint: string; none: string; inDays: (days: number) => string; seven: string };
};

type Lang = "pt" | "en";
const EFFECTS: Record<Lang, Record<keyof ReplyEffect, (n: string) => string>> = {
  pt: { fans: (n) => `${n} fãs`, hype: (n) => `${n} de Expectativa`, harmony: (n) => `${n} de harmonia`, sale: (n) => `${n} todo dia 1º`, mood: (n) => `${n} de humor`, others: (n) => `${n} de humor para as outras seis` },
  en: { fans: (n) => `${n} fans`, hype: (n) => `${n} Hype`, harmony: (n) => `${n} harmony`, sale: (n) => `${n} on every 1st`, mood: (n) => `${n} mood`, others: (n) => `${n} mood for the other six` },
};
/** The effects of one side, with their signs: "+3 de Expectativa e +₩600 mil todo dia 1º". */
function effects(lang: Lang, e: ReplyEffect, side: 1 | -1, whose: string, none: string) {
  const locale: Locale = lang === "pt" ? "pt-BR" : "en", sign = side > 0 ? "+" : "−";
  const said = (Object.keys(EFFECTS[lang]) as (keyof ReplyEffect)[]).filter((k) => e[k] * side > 0)
    .map((k) => EFFECTS[lang][k](`${sign}${k === "sale" ? formatWon(Math.abs(e[k]), locale) : Math.abs(e[k]).toLocaleString(locale)}`) + (k === "mood" ? whose : ""));
  return said.length > 1 ? `${said.slice(0, -1).join(", ")}${lang === "pt" ? " e " : " and "}${said.at(-1)}` : said[0] ?? none;
}
const gains = (lang: Lang, whose = "") => (e: ReplyEffect) => effects(lang, e, 1, whose, lang === "pt" ? "Nada muda: já está no máximo" : "Nothing changes: it's already at the top");
const losses = (lang: Lang, whose = "") => (e: ReplyEffect) => effects(lang, e, -1, whose, lang === "pt" ? "Não custa nada desta vez" : "It costs nothing this time");

const PT: LaunchCopy = {
  eve: {
    title: "Um minuto para a meia-noite", hint: "O single sai à meia-noite. As sete estão em volta do mesmo computador.",
    mentor: [
      "O single e o MV estão prontos. Quando der meia-noite, é só apertar o botão.",
      "Não tem jeito errado: se ninguém apertar, a música sai sozinha na mesma hora.",
      "Na noite em que o Moonveil estreou, eu fiquei olhando para o relógio igual a vocês.",
      "Eu tinha medo de ninguém ouvir a nossa música. Muita gente ouviu. Com vocês vai ser igual.",
      "Quando a música sair, tem macarrão para todo mundo. A água já está no fogo.",
    ],
    press: "Lançar", late: "Deu meia-noite e a música saiu sozinha. Deu tudo certo!", seconds: (n) => (n === 1 ? "Falta 1 segundo" : `Faltam ${n} segundos`), clock: "Relógio do escritório",
  },
  out: {
    title: "A música saiu!", views: (n) => `${n} visualizações`, chart: (n) => `${n}º na parada da semana`, bSide: (title) => `Lado B: ${title}`, next: "Ir para o palco",
    mentor: [
      "Pronto, saiu. A partir de agora, qualquer pessoa pode ouvir a música de vocês.",
      "Olhem o número subindo. Cada visualização é alguém que parou para assistir ao MV.",
      "No meu debut, a gente só soube o que acharam no dia seguinte. Vocês podem ler agora.",
      "Não precisam ler todos os comentários hoje. Amanhã eles continuam aí.",
      "Eu vou ligar o MV na TV do escritório. Quero ver de novo com todo mundo.",
    ],
    comments: "Comentários chegando", skip: "Ver tudo de uma vez", grade: "Nota do lançamento", fans: (n) => `+${n} fãs esta noite`, answer: "Responder um comentário",
  },
  reply: {
    title: "Um comentário para responder", hint: "Já é tarde e só dá tempo de responder um. Escolha o assunto da resposta.",
    mentor: [
      "Todo mundo precisa dormir para o palco, então é uma resposta só. Escolha com calma.",
      "Nenhuma das três é errada. Cada uma ajuda em uma coisa e custa outra.",
      "Eu ainda tenho as cartas que recebi quando estreei. Quem ler a sua resposta vai guardar também.",
      "Se falar de uma, ela ganha fãs. Se falar das sete, o grupo fica mais unido.",
    ],
    gives: "Dá", costs: "Custa", who: "Sobre qual delas?", send: "Enviar resposta", sent: "Resposta enviada", back: "Escolher outro assunto",
    list: {
      song: { name: "Sobre a música", hint: "Contar como a música foi gravada. Mais gente volta para ouvir, mas as sete esperavam uma palavra sobre elas.", text: "Que bom que você gostou da música! Gravamos o refrão muitas vezes até ficar assim.", gives: gains("pt"), costs: losses("pt") },
      member: { name: "Sobre uma delas", hint: "Elogiar uma integrante pelo nome. Ela ganha fãs, e as outras seis ficam um pouco tristes.", text: "A {n} leu o seu comentário e ficou muito feliz. Ela ensaiou essa parte todos os dias!", gives: gains("pt", " para ela"), costs: losses("pt", " para ela") },
      group: { name: "Sobre as sete", hint: "Falar do grupo inteiro. Elas ficam mais unidas, mas uma resposta assim chama menos atenção.", text: "As sete leram o seu comentário juntas. Que bom ter você aqui na nossa primeira noite!", gives: gains("pt", " para cada uma"), costs: losses("pt", " para cada uma") },
    },
  },
  door: {
    title: "Atrás da cortina", hint: "A plateia já entrou. Este é o primeiro palco das sete como grupo.",
    mentor: [
      "Eu também tremi antes do meu primeiro palco. O medo passou quando a música começou.",
      "É a mesma música do ensaio. A diferença é que agora tem gente para ouvir.",
      "Uma vez eu esqueci a letra ao vivo. Se acontecer com uma de vocês, as outras cantam junto.",
      "Antes de entrar, olhem umas para as outras. Vocês não estão sozinhas lá em cima.",
      "Eu vou assistir daqui do lado. Se alguém ficar com medo, é só olhar para mim.",
      "Escutem a plateia: tem gente que esperou o dia inteiro para ver vocês.",
    ],
    go: "Subir no palco", auto: "Você pode tocar a música ou deixar no automático.",
  },
  result: {
    title: "O debut", release: "Lançamento", stage: "Primeiro palco", pieces: { song: "Música", video: "MV", countdown: "Contagem", hype: "Expectativa", fans: "Fãs" },
    sale: (won) => `${won} por mês`, share: "Compartilhar", wall: "Ver o mural dos fãs", done: "Voltar para a agência", next: "Na próxima segunda-feira começam as semanas de promoção do single.",
    lines: {
      low: [
        "Teve erro, teve nervoso, e a plateia aplaudiu até o fim. Foi uma primeira noite linda.",
        "O meu primeiro palco também não foi perfeito. É dele que eu mais tenho saudade.",
        "A próxima nota pode ser maior. O que importa hoje é que vocês sete debutaram.",
        "Eu vi a Han Seol de vinte anos atrás em cada uma de vocês. Estou muito orgulhosa.",
      ],
      mid: [
        "Vocês cantaram bem, dançaram bem e ainda agradeceram à plateia. Que bela estreia!",
        "Na metade da música, vocês pararam de ter medo. Deu para ver daqui do lado.",
        "Ouvi gente indo embora e cantando o refrão. É assim que um grupo começa.",
        "Já sei o que a gente pode melhorar. Mas hoje não: hoje a gente comemora.",
      ],
      high: [
        "Trabalho com música há mais de vinte anos. Foi uma das melhores estreias que eu já vi.",
        "A plateia pediu mais uma e vocês nem têm outra música ensaiada. Isso é ótimo sinal!",
        "Eu ia dar dicas no final. Não tenho nenhuma. Foi lindo do começo ao fim.",
        "Vocês mereceram cada aplauso. Eu vi quantas noites de ensaio tem aí.",
      ],
    },
    total: "Nota do debut", views: "Visualizações", chart: "Parada da semana", fans: "Fãs novos", fame: "Fama", saleHint: "O single rende este valor todo dia 1º.", made: "De onde veio a nota", audience: "Plateia", sharing: "Preparando a imagem...", shared: "Imagem pronta", failed: "Não deu certo. Tente de novo.",
    shareText: (title, group, grade) => `${group} debutou com “${title}” e tirou nota ${grade} no Monster Stage.`,
  },
  solo: {
    tag: "Trabalho solo", asked: (name, client) => `${client} quer trabalhar com ${name}.`, why: (fans) => `Pediram por ela porque ${fans} fãs têm ela como favorita.`,
    gives: "Paga bem e traz fãs para ela.", costs: "Ela fica fora da casa nesses dias e volta cansada.", days: (n) => (n === 1 ? "1 dia fora" : `${n} dias fora`), refuse: "Recusar", refuseHint: "Recusar não custa nada. Outra empresa vai aparecer.", accept: "Aceitar",
    same: (name, n) => `O último trabalho solo também foi de ${name}. Se ela aceitar este, a harmonia do grupo cai ${n.toLocaleString("pt-BR")}.`,
    list: {
      magazine: { name: "Ensaio de revista", client: "Revista Nabiran", pitch: "Seis páginas de fotos e uma entrevista sobre o debut." },
      commercial: { name: "Comercial", client: "Chá Sollami", pitch: "Um comercial de TV: ela bebe um chá gelado e canta uma frase." },
      variety: { name: "Programa de variedades", client: "Quarto Andar, Sem Elevador", pitch: "Os convidados sobem uma escada e respondem a uma pergunta engraçada por andar." },
      ost: { name: "Música de série", client: "Último Ônibus para Mapo", pitch: "Gravar a música que toca no episódio final da série." },
      host: { name: "Apresentadora por um dia", client: "Sábado às Seis e Dez", pitch: "Apresentar os convidados de um programa de música, ao vivo." },
    },
  },
  pastDebut: { short: "Volta depois do debut", hint: "Este trabalho termina depois do dia do debut, e as sete precisam estar em casa nessa noite." },
  phase2: {
    title: "Metas da Fase 2",
    goals: { single: "Lançar o single de debut com o MV", stages: (n, of) => `Fazer ${of} apresentações com o single (${n}/${of})`, fans: (n, of) => `Chegar a ${of} fãs (${n}/${of})`, meeting: "Fazer o primeiro encontro com o fã-clube" },
    soon: "A história da Fase 2 termina no último dia do mês, com as quatro metas cumpridas e pelo menos oito semanas depois do debut. Não há prazo.", later: "O convite do fã-clube chega seis semanas depois do debut.",
  },
  reserves: {
    title: (month) => `Avaliação das reservas · ${month}`, hint: "As sete já debutaram e não são mais avaliadas. Só as trainees da reserva se apresentam para a banca.", auto: "Deixar no automático", autoHint: "Cada uma apresenta o ponto forte dela, e você vê só as notas.",
    none: "Não há trainees na reserva, então não tem avaliação este mês.", inDays: (d) => (d <= 0 ? "Avaliação das reservas hoje" : d === 1 ? "Avaliação das reservas amanhã" : `Avaliação das reservas em ${d} dias`), seven: "Já debutou",
  },
};

const EN: LaunchCopy = {
  eve: {
    title: "One minute to midnight", hint: "The single comes out at midnight. All seven are around the same computer.",
    mentor: [
      "The single and the MV are ready. When it's midnight, just press the button.",
      "You can't get it wrong: if nobody presses it, the song comes out by itself at the same time.",
      "The night Moonveil debuted, I stared at the clock just like you're doing now.",
      "I was afraid nobody would listen to our song. Plenty of people did. They will for you too.",
      "Once the song is out, there are noodles for everyone. The water is already on the stove.",
    ],
    press: "Release", late: "It's midnight and the song came out by itself. Everything went fine!", seconds: (n) => (n === 1 ? "1 second to go" : `${n} seconds to go`), clock: "Office clock",
  },
  out: {
    title: "The song is out!", views: (n) => `${n} views`, chart: (n) => `No. ${n} on the weekly chart`, bSide: (title) => `B-side: ${title}`, next: "Go to the stage",
    mentor: [
      "There, it's out. From now on, anybody can listen to your song.",
      "Look at that number going up. Every view is somebody who stopped to watch the MV.",
      "When I debuted, we had to wait until the next day to hear what people thought. You can read it now.",
      "You don't have to read every comment tonight. They'll still be there tomorrow.",
      "I'm putting the MV on the office TV. I want to watch it again with everyone.",
    ],
    comments: "Comments coming in", skip: "Show everything", grade: "Release grade", fans: (n) => `+${n} fans tonight`, answer: "Answer a comment",
  },
  reply: {
    title: "One comment to answer", hint: "It's late and there's only time for one. Choose what the answer is about.",
    mentor: [
      "Everyone needs sleep before the stage, so it's one answer only. Take your time choosing.",
      "None of the three is wrong. Each one helps with one thing and costs another.",
      "I still have the letters I got when I debuted. Whoever reads your answer will keep it too.",
      "Talk about one of them and she gains fans. Talk about all seven and the group grows closer.",
    ],
    gives: "Gives", costs: "Costs", who: "Which one of them?", send: "Send the answer", sent: "Answer sent", back: "Pick another topic",
    list: {
      song: { name: "About the song", hint: "Tell them how the song was recorded. More people play it again, but the seven were hoping for a word about them.", text: "We're so glad you like the song! We recorded that chorus many times to get it right.", gives: gains("en"), costs: losses("en") },
      member: { name: "About one of them", hint: "Praise one member by name. She gains fans, and the other six are a little sad.", text: "{n} read your comment and it made her so happy. She rehearsed that part every single day!", gives: gains("en", " for her"), costs: losses("en", " for her") },
      group: { name: "About all seven", hint: "Talk about the whole group. They grow closer, but an answer like that gets less attention.", text: "All seven read your comment together. Thank you for being here on our first night!", gives: gains("en", " for each member"), costs: losses("en", " for each member") },
    },
  },
  door: {
    title: "Behind the curtain", hint: "The audience is in. This is the seven's first stage as a group.",
    mentor: [
      "I was shaking before my first stage too. The fear went away when the music started.",
      "It's the same song as in rehearsal. The only difference is that now there's an audience.",
      "I forgot the words live once. If that happens to one of you, the others will sing along.",
      "Before you go on, look at each other. None of you is alone up there.",
      "I'll be watching from right here, on the side. If you get scared, just look at me.",
      "Listen to that crowd: some of those people waited all day to see you.",
    ],
    go: "Go on stage", auto: "You can play the song or leave it on automatic.",
  },
  result: {
    title: "The debut", release: "Release", stage: "First stage", pieces: { song: "Song", video: "MV", countdown: "Countdown", hype: "Hype", fans: "Fans" },
    sale: (won) => `${won} a month`, share: "Share", wall: "See the fan wall", done: "Back to the agency", next: "The single's promotion weeks start next Monday.",
    lines: {
      low: [
        "There were mistakes, there were nerves, and the crowd clapped to the end. What a lovely first night.",
        "My first stage wasn't perfect either. It's the one I miss the most.",
        "The next grade can be higher. What matters today is that all seven of you debuted.",
        "I saw myself, twenty years ago, in every one of you. I'm so proud.",
      ],
      mid: [
        "You sang well, you danced well, and you remembered to thank the crowd. What a good debut!",
        "Halfway through the song, you stopped being scared. I could see it from the side.",
        "I heard people singing the chorus on their way out. That's how a group begins.",
        "I already know what we can work on. But not today: today we celebrate.",
      ],
      high: [
        "I've worked in music for over twenty years. That was one of the best debuts I've ever seen.",
        "The crowd asked for one more, and you haven't even rehearsed another song. That's a great sign!",
        "I was going to give you notes at the end. I don't have any. It was beautiful from start to finish.",
        "You earned every bit of that applause. I saw how many nights of practice went into it.",
      ],
    },
    total: "Debut grade", views: "Views", chart: "Weekly chart", fans: "New fans", fame: "Fame", saleHint: "The single brings in this much on every 1st.", made: "Where the grade came from", audience: "Audience", sharing: "Making the image...", shared: "Image ready", failed: "That didn't work. Try again.",
    shareText: (title, group, grade) => `${group} debuted with “${title}” and got a grade ${grade} in Monster Stage.`,
  },
  solo: {
    tag: "Solo job", asked: (name, client) => `${client} wants to work with ${name}.`, why: (fans) => `They asked for her because ${fans} fans have her as their favorite.`,
    gives: "It pays well and brings her new fans.", costs: "She's away from the house on those days and comes back tired.", days: (n) => (n === 1 ? "1 day away" : `${n} days away`), refuse: "Decline", refuseHint: "Declining costs nothing. Another company will come along.", accept: "Accept",
    same: (name, n) => `${name} did the last solo job too. If she takes this one, the group's harmony drops by ${n.toLocaleString("en")}.`,
    list: {
      magazine: { name: "Magazine shoot", client: "Nabiran Magazine", pitch: "Six pages of photos and an interview about the debut." },
      commercial: { name: "Commercial", client: "Sollami Tea", pitch: "A TV commercial: she drinks an iced tea and sings one line." },
      variety: { name: "Variety show", client: "Fourth Floor, No Elevator", pitch: "The guests climb a staircase and answer one funny question on each floor." },
      ost: { name: "Drama song", client: "Last Bus to Mapo", pitch: "Recording the song that plays in the last episode of the drama." },
      host: { name: "Host for a day", client: "Saturday at Ten Past Six", pitch: "Introducing the guests of a music show, live." },
    },
  },
  pastDebut: { short: "Back after the debut", hint: "This job ends after the day of the debut, and all seven have to be home that night." },
  phase2: {
    title: "Phase 2 goals",
    goals: { single: "Release the debut single with its MV", stages: (n, of) => `Perform the single on ${of} stages (${n}/${of})`, fans: (n, of) => `Reach ${of} fans (${n}/${of})`, meeting: "Hold the first meeting with the fan club" },
    soon: "The story of Phase 2 ends on the last day of a month, once the four goals are done and at least eight weeks after the debut. There's no deadline.", later: "The fan club's invitation arrives six weeks after the debut.",
  },
  reserves: {
    title: (month) => `Reserve evaluation · ${month}`, hint: "The seven have debuted and aren't evaluated anymore. Only the reserve trainees perform for the judges.", auto: "Leave it on automatic", autoHint: "Each one performs her strong point, and you only see the scores.",
    none: "There are no trainees in reserve, so there's no evaluation this month.", inDays: (d) => (d <= 0 ? "Reserve evaluation today" : d === 1 ? "Reserve evaluation tomorrow" : `Reserve evaluation in ${d} days`), seven: "Debuted",
  },
};
export const getLaunchCopy = (locale: Locale): LaunchCopy => (locale === "pt-BR" ? PT : EN);

/** The name of the bar that says how much people are waiting: it changes on the night of the debut, after the first stage. */
export const hypeName = (locale: Locale, game: GameState): string => (isDebuted(game) ? (locale === "pt-BR" ? "Embalo" : "Momentum") : locale === "pt-BR" ? "Expectativa" : "Hype");

/* ------------------------------------------------------------------ */
/* The comments of the first night                                     */
/* ------------------------------------------------------------------ */

/**
 * Fans who watched the MV and heard the song at midnight, before the first stage. They talk about what this save really
 * has, so every line is chosen by a fact. `{n}` the member, `{line}` her killing part, `{title}`, `{bSide}`.
 */
export type LaunchComment = { by: string; text: string; /** Trainee id, when it is about one of them. */ who?: string };
type Comments = {
  first: string[]; last: string[]; general: string[]; title: string[]; killing: string[]; bSide: string[];
  part: Record<Exclude<Part, "killing">, string>; concept: Record<Concept, string[]>; set: Record<MvSet, string>; alone: Record<MvSet, string>; teaser: Record<Teaser, string>; band: Record<"low" | "mid" | "high", string[]>;
};
export const LAUNCH_COMMENTS: Record<Locale, Comments> = {
  "pt-BR": {
    first: ["fiquei com a página aberta esperando dar meia-noite. valeu a pena!", "coloquei despertador pra não perder o lançamento e já ouvi três vezes", "CHEGUEI. nem deu tempo de sentar e já tô no refrão", "aqui no Brasil é hora do almoço. almocei assistindo ao MV"],
    general: ["Minha neta me mostrou o MV. Gostei mais do que ela.", "a voz das sete combina muito. parece que cantam juntas há anos", "deixei tocando no repeat e fui lavar a louça. lavei tudo cantando", "mandei pra três amigas. as três já responderam pedindo o nome do grupo", "vim por curiosidade, fiquei pela música", "alguém já aprendeu a dança? eu tentei e derrubei uma cadeira"],
    last: ["que horas é o primeiro palco? já separei o meu lugar no sofá", "agora só falta ver ao vivo. boa sorte no palco, meninas!", "durmam bem, meninas! hoje à noite tem o primeiro palco"],
    title: ["só ouvi “{title}” duas vezes e já sei o refrão inteiro", "“{title}” vai ser a minha música de ir pro trabalho", "que nome bom pra uma música de debut: “{title}”"],
    killing: ["quando a {n} canta “{line}”, eu volto o vídeo toda vez", "“{line}” é a melhor parte da música. {n}, você arrasou!", "quem canta “{line}”? é a {n}? já virei fã dela"],
    part: {
      opening: "a música começa com a voz da {n} e eu já parei tudo pra ouvir", verse: "o verso da {n} é tão claro que dá pra acompanhar a história toda", rap: "o rap da {n} é rápido demais! já ouvi cinco vezes pra decorar",
      pre: "o pré-refrão da {n} me faz contar os segundos pro refrão", chorus: "o refrão na voz da {n} grudou na minha cabeça", bridge: "a música fica calma na parte da {n} e eu fiquei até arrepiado",
    },
    concept: {
      elegant: ["as jaquetas brancas com botão prateado ficaram lindas no MV", "que MV elegante! parece um desfile, só que com dança"],
      rebel: ["jaqueta preta com tiras vermelhas: quero uma igual", "adorei que elas vieram com cara de bravas no primeiro MV. combinou com a música"],
      colorful: ["as jaquetas com estrela e coração são a coisa mais alegre que eu vi hoje", "que MV colorido! me deu vontade de dançar na cozinha"],
      retro: ["esse estilo retrô me lembrou as fotos antigas da minha mãe", "as jaquetas laranja e vinho parecem de um filme antigo. adorei"],
      dreamy: ["a roupa lilás com estrelinhas combinou muito com a música", "o MV inteiro parece um sonho bom. vou assistir de novo antes de dormir"],
    },
    set: {
      ballroom: "a cena do salão com aquele lustre é a mais bonita do MV", warehouse: "a cena do galpão vermelho ficou incrível. que luz!", laundry: "uma lavanderia cheia de bolhas num MV de debut! adorei a ideia", rink: "a cena da pista de patins me deu vontade de patinar",
      clouds: "a cena da lua de papel parece uma peça de teatro. que capricho", rooftop: "a cena no terraço com neve me deu frio e ficou linda", platform: "gostei muito da cena na plataforma de trem vazia. parece um filme", arcade: "a cena do fliperama é a mais divertida do MV",
    },
    alone: {
      ballroom: "a {n} sozinha naquele salão enorme e eu não consegui olhar pra mais nada", warehouse: "a {n} sozinha no galpão vermelho, encarando a câmera. que presença!", laundry: "a {n} sozinha na lavanderia, com bolhas pra todo lado: melhor cena", rink: "a {n} com a pista de patins inteira só pra ela. que cena!",
      clouds: "a cena da {n} sozinha na lua de papel já é o fundo do meu celular", rooftop: "a {n} sozinha na neve do terraço. já vi essa cena cinco vezes", platform: "a {n} sozinha na plataforma do trem: fiquei querendo saber pra onde ela ia", arcade: "a {n} sozinha no fliperama parece que tá se divertindo de verdade",
    },
    teaser: {
      silhouette: "lembram do teaser com as sete sombras? agora eu sei quem é quem!", letter: "eu guardei o recado escrito à mão do teaser. agora tenho a música também", backstage: "tentei adivinhar o MV pelo teaser dos bastidores. errei tudo e adorei", snippet: "passei dias ouvindo só o trechinho do teaser. a música inteira é ainda melhor",
      portrait: "eu cheguei pelos retratos do teaser e fiquei pela música", dance: "eu já sabia o passo do teaser de dança. agora falta aprender o resto", cover: "gostei da capa quando saiu o teaser. a música combina com ela",
    },
    bSide: ["“{bSide}” no lado B! eu já gostava dela antes do debut", "não pulem o lado B, hein? “{bSide}” é ótima"],
    band: {
      low: ["é o primeiro single e dá pra ver o carinho em tudo. vou acompanhar", "gostei mais na segunda vez que ouvi. já salvei"],
      mid: ["que debut bem feito! quero ver o que elas vão fazer depois", "gostei da música e gostei do MV. ganharam mais um fã"],
      high: ["é o PRIMEIRO single delas? parece grupo com anos de estrada", "mandei pra família inteira. até o meu tio, que só ouve rock, gostou"],
    },
  },
  en: {
    first: ["I kept the page open waiting for midnight. so worth it!", "set an alarm so I wouldn't miss the release. already on my third play", "I'M HERE. I hadn't even sat down and the chorus got me", "it's still morning where I am. this is how I'm starting my day"],
    general: ["My granddaughter showed me the MV. I like it more than she does.", "all seven voices go so well together. it's like they've been singing for years", "I put it on repeat and did the dishes. sang the whole time", "sent it to three friends. all three wrote back asking who the group is", "came because I was curious, stayed for the song", "has anyone learned the dance yet? I tried and knocked over a chair"],
    last: ["what time is the first stage? I've already claimed my spot on the couch", "now I just need to see it live. good luck on stage, girls!", "sleep well, girls! your first stage is tonight"],
    title: ["I've played “{title}” twice and I already know the whole chorus", "“{title}” is going to be my song for the ride to work", "“{title}” is such a good name for a debut song"],
    killing: ["every time {n} sings “{line}”, I rewind the video", "“{line}” is the best part of the song. {n}, you nailed it!", "who sings “{line}”? is that {n}? I'm already a fan"],
    part: {
      opening: "the song starts with {n}'s voice and I dropped everything to listen", verse: "{n}'s verse is so clear that you can follow the whole story", rap: "{n}'s rap is so fast! I've played it five times trying to learn it",
      pre: "{n}'s pre-chorus makes me so excited for the chorus", chorus: "{n} singing the chorus is stuck in my head now", bridge: "the song gets quiet for {n}'s part and it gave me goosebumps",
    },
    concept: {
      elegant: ["those white jackets with the silver buttons look beautiful in the MV", "such an elegant MV! it's like a runway show with dancing"],
      rebel: ["black jackets with red straps: I want one just like that", "I love that they came in looking so fierce in their first MV. it fits the song"],
      colorful: ["the jackets with the stars and hearts are the happiest thing I've seen today", "what a colorful MV! it made me want to dance in the kitchen"],
      retro: ["this retro style reminds me of my mom's old photos", "those orange and burgundy jackets look like an old movie. love it"],
      dreamy: ["the lilac outfits with the little stars go so well with the song", "the whole MV feels like a nice dream. watching it again before bed"],
    },
    set: {
      ballroom: "the ballroom scene with that chandelier is the prettiest one in the MV", warehouse: "the red warehouse scene looks incredible. that lighting!", laundry: "a laundromat full of bubbles in a debut MV! I love that idea", rink: "the roller rink scene made me want to go skating",
      clouds: "the paper moon scene looks like a stage play. so much care went into it", rooftop: "the snowy rooftop scene made me cold and it was gorgeous", platform: "I really like the scene on the empty train platform. it's like a movie", arcade: "the arcade scene is the most fun part of the MV",
    },
    alone: {
      ballroom: "{n} alone in that huge ballroom and I couldn't look at anything else", warehouse: "{n} alone in the red warehouse, staring down the camera. what a presence!", laundry: "{n} alone in the laundromat with bubbles everywhere: best scene", rink: "{n} with the whole roller rink to herself. what a scene!",
      clouds: "{n}'s scene alone on the paper moon is already my phone background", rooftop: "{n} alone on the snowy rooftop. I've watched that scene five times", platform: "{n} alone on the train platform: I want to know where she was going", arcade: "{n} alone in the arcade looks like she's really having fun",
    },
    teaser: {
      silhouette: "remember the teaser with the seven shadows? now I know who's who!", letter: "I saved the handwritten note from the teaser. now I have the song too", backstage: "I tried to guess the MV from the backstage teaser. got it all wrong and loved it", snippet: "I spent days playing that little teaser snippet. the full song is even better",
      portrait: "I came for the portraits in the teaser and stayed for the song", dance: "I already knew the step from the dance teaser. now I have to learn the rest", cover: "I liked the cover when the teaser came out. the song goes well with it",
    },
    bSide: ["“{bSide}” as the B-side! I already loved it before the debut", "don't skip the B-side, okay? “{bSide}” is great"],
    band: {
      low: ["it's their first single and you can see the care in everything. I'm staying", "I liked it more the second time I played it. saved"],
      mid: ["such a well-made debut! I can't wait to see what they do next", "I like the song and I like the MV. you've got one more fan"],
      high: ["this is their FIRST single? they sound like they've done this for years", "I sent it to my whole family. even my uncle who only plays rock liked it"],
    },
  },
};
/** Invented, with spaces: they are not the names of anybody's account. */
export const NICKNAMES: Record<Locale, string[]> = {
  "pt-BR": ["meia sem par", "chá das onze", "vizinha do 3º andar", "sofá da sala", "pão na chapa", "guarda-chuva amarelo", "fã do lado B", "lanterna rosa", "janela aberta", "sem sono", "bolo de cenoura", "caderno azul", "fila do ônibus", "gato na mesa", "quase terça", "manta xadrez", "copo de plástico", "chinelo trocado", "tia do refrão", "avó da plateia", "terceira fileira", "cadeira do meio", "fone emprestado", "suco de caju", "nuvem baixa", "relógio atrasado", "bicicleta verde", "pipoca doce", "escada rolante", "vaga-lume", "biscoito de polvilho", "domingo cedo", "cortina nova", "mochila cheia", "sete colheres", "lápis sem ponta", "bala de hortelã", "última página"],
  en: ["odd sock", "tea at eleven", "third floor neighbor", "living room couch", "buttered toast", "yellow umbrella", "B-side fan", "pink flashlight", "open window", "wide awake", "carrot cake", "blue notebook", "bus stop bench", "cat on the table", "almost Tuesday", "plaid blanket", "paper cup", "left slipper", "chorus auntie", "front row grandma", "third row", "middle seat", "borrowed headphones", "peach soda", "low cloud", "slow clock", "green bicycle", "sweet popcorn", "escalator", "firefly", "oatmeal cookie", "early Sunday", "new curtains", "heavy backpack", "seven spoons", "blunt pencil", "mint candy", "last page"],
};
export const fillText = (text: string, vars: Record<string, string | undefined>) => text.replace(/\{(\w+)\}/g, (hole, key: string) => vars[key] ?? hole);
/** Which of `result.lines` (and of the comments) suits a grade: the same bands of a full rehearsal. */
export const debutBand = (grade: Rank): "low" | "mid" | "high" => (grade === "D" || grade === "C" ? "low" : grade === "S" || grade === "SS" ? "high" : "mid");

/** In the order they arrive, 12 or more, always the same ones for the same save. */
export function launchComments(locale: Locale, game: GameState): LaunchComment[] {
  const c = LAUNCH_COMMENTS[locale], { concept, single } = debutWork(game), seven = theSeven(game), start = (single?.seed ?? 0) + game.day, out: LaunchComment[] = [];
  const one = (list: readonly string[], salt: number) => list[(start + salt) % list.length];
  const say = (text: string | undefined, vars: Record<string, string | undefined> = {}, who?: string) => { if (text) out.push({ by: one(NICKNAMES[locale], out.length * 5), text: fillText(text, vars), ...(who ? { who } : {}) }); };
  const member = (id: string | undefined) => seven.find((t) => t.id === id);
  const sheet = concept && single ? singleSheet(locale, concept, single.style) : null, title = sheet?.title;
  const scenes = mvOf(game)?.scenes ?? [], alone = scenes.find((x) => x.cast.length === 1 && member(x.cast[0])), other = scenes.find((x) => x !== alone);
  const posted = countdownOf(game).posted, old = roadOf(game).song, killer = member(single?.voices.parts.killing);
  const parts = (["opening", "rap", "chorus", "bridge", "verse", "pre"] as const).filter((p) => member(single?.voices.parts[p]));
  const about = (salt: number) => { const p = parts[(start + salt) % Math.max(1, parts.length)], t = p && member(single!.voices.parts[p]); if (t) say(c.part[p], { n: shortName(t.name) }, t.id); };
  const grade = launchOf(game)?.release.grade ?? releaseResult(game).grade;

  say(one(c.first, 0)); say(one(c.first, 1));
  if (other) say(c.set[other.set]);
  if (killer) say(one(c.killing, 0), { n: shortName(killer.name), line: sheet?.lines.killing[0].replace(/[.,]$/, "") }, killer.id);
  say(one(c.general, 0));
  if (concept) say(one(c.concept[concept], 0));
  if (title) say(one(c.title, 0), { title });
  if (alone) say(c.alone[alone.set], { n: shortName(member(alone.cast[0])!.name) }, alone.cast[0]);
  about(0);
  say(one(c.general, 1));
  if (posted.length) say(c.teaser[posted[start % posted.length].teaser]);
  about(1);
  if (old?.out) say(one(c.bSide, 0), { bSide: songSheet(locale, old.genre, old.theme, old.killing).title });
  say(one(c.band[debutBand(grade)], 0));
  say(one(c.general, 2)); say(one(c.general, 3));
  say(one(c.last, 0));
  return out;
}
