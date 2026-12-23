import type { Locale } from "@/lib/i18n/config";

import type { Attr } from "../engine";
import type { SongStyle } from "../stage/contract";

/**
 * Road to the debut (package P4): what is said around the videos and the song. Labels: p4-copy.ts.
 *
 * 1. Introduction videos: one idea for each strongest attribute. `idea` is what the player approves,
 *    `says` is what she says on camera, `post` is the text under the video and `comments` are fans.
 * 2. The pre-debut song: genre x theme x killing part. songSheet() gives the title (the same in both
 *    languages, like the other songs), the mood and a chorus of four lines. The fourth line is the
 *    killing part and changes with who sings it: a long note, a move or a spoken line.
 *
 * 3. What the windows need (getRoadWindows): people on the street at each hype step, the three singers in
 *    the recording room, the place in the weekly chart, and Han Seol when the hype climbs a step.
 *
 * Everything is original and fictional. No love songs: these girls sing about practice, home, nerve and
 * each other. The chorus of each language rhymes on its own; it is not a translation of the other.
 * Placeholders: {n} the trainee of the video. In PT the player has no gender.
 * Sizes: ideas up to 110 characters, what she says 90, posts 90, comments 60, moods 80, verses 50; on the
 * windows, who speaks 28, passers-by 80, singers 90, chart 80, Han Seol 110.
 *
 * What has to be true: comments fit any take and any quality; `weak` comments are for a video on her
 * weakest attribute (VideoFit "weak"). Nobody on the street says the name of the group, of the fan club or
 * of the song: at any step they may not exist yet.
 */

export type SongTheme = "night" | "home" | "dare" | "us";
export type KillingStyle = "voice" | "move" | "line";
export const SONG_THEMES: SongTheme[] = ["night", "home", "dare", "us"];
export const KILLING_STYLES: KillingStyle[] = ["voice", "move", "line"];

/** The killing part that suits whoever gets it, by her strongest attribute. */
export const KILLING_OF: Record<Attr, KillingStyle> = { vocal: "voice", charisma: "voice", dance: "move", visual: "move", rap: "line", variety: "line" };

type Two<T> = [T, T];
type Three<T> = [T, T, T];
type Four<T> = [T, T, T, T];
type Five<T> = [T, T, T, T, T];
type Six<T> = [T, T, T, T, T, T];
/** `weak`: comments for a video on her weakest attribute (see premiereComments). */
export type IntroVideo = { title: string; idea: string; says: Three<string>; post: string; comments: Six<string>; weak: Three<string> };
type Choice = { name: string; hint: string };
export type RoadCopy = {
  videos: Record<Attr, IntroVideo>;
  themes: Record<SongTheme, Choice>;
  killing: Record<KillingStyle, Choice>;
};

const pt: RoadCopy = {
  videos: {
    vocal: {
      title: "O melhor eco do prédio",
      idea: "Escada dos fundos, sem microfone, uma tomada só. Se alguém abrir a porta no meio, fica.",
      says: ["Oi. Eu sou a {n}.", "Eu testei todos os cantos daqui. O melhor eco é o desta escada.", "Se bater uma porta no meio, ela já faz parte da música."],
      post: "{n}, na escada, de primeira. A porta não foi ensaiada.",
      comments: ["Voltei quatro vezes só pra ouvir a porta.", "Que voz. E que escada!", "Eu moro num prédio com escada e nunca pensei nisso.", "Coloquei no fone e olhei pra trás na escada.", "Dó maior, ré menor e PORTA. Obra-prima.", "Minha vizinha perguntou quem cantava. Era o vídeo."],
      weak: ["Dá pra ouvir o nervoso. E dá pra ouvir ela indo mesmo assim.", "Voz de quem tá só começando. Eu fico pra ver.", "A escada ajudou. A coragem foi toda dela."],
    },
    dance: {
      title: "Ela tinha um texto",
      idea: "Sala de dança, uma lâmpada só, de meia. Ela tenta falar por dez segundos e desiste.",
      says: ["Oi, eu sou a {n}, e eu queria dizer que... é que...", "Posso mostrar?", "Pronto. Era isso que eu queria dizer."],
      post: "{n} tinha um texto decorado. Preferiu dançar.",
      comments: ["Entendi cada palavra.", "O giro no final respondeu a minha pergunta.", "De MEIA? Eu escorrego parada.", "Tentei fazer na cozinha. Devo desculpas ao armário.", "Ela desistiu de falar no segundo nove. Eu contei.", "Dez segundos de fala, mil anos de giro."],
      weak: ["Não foi perfeito. Já vi onze vezes.", "Foi pro lado errado e ficou melhor.", "Não parou nem um segundo. Virei fã dessa teimosia."],
    },
    rap: {
      title: "Lista de compras",
      idea: "Corredor do mercado, celular na mão. Ela faz um verso com a lista de compras da casa.",
      says: ["Me deram um minuto e uma lista de compras.", "Arroz, alface, sabão, macarrão. Escuta só.", "...Esqueci o ovo. Mas rimou."],
      post: "{n} foi ao mercado. Voltou com um verso e sem ovo.",
      comments: ["O moço do caixa balançando a cabeça!!", "Agora eu só decoro lista assim.", "Alguém leva um ovo pra ela.", "Saí pra comprar arroz e voltei rimando com sabão.", "Quero a lista da semana que vem.", "Rimou alface com... não importa. Rimou."],
      weak: ["Tropeçou no macarrão e seguiu em frente. Comprei a ideia.", "Perdeu a rima no sabão e achou no corredor seguinte.", "A próxima lista já sai melhor. Eu espero."],
    },
    visual: {
      title: "Já está gravando?",
      idea: "Ela acha que é foto e fica parada, séria, um minuto inteiro. Ninguém avisa que é vídeo.",
      says: ["...", "Por que essa foto tá demorando tanto?", "É VÍDEO? Tá. Oi. Eu sou a {n}."],
      post: "{n} achou que era foto. A gente deixou.",
      comments: ["O segundo 41 devia ir pra um museu.", "Ela piscou e eu pisquei junto.", "Todo mundo que grava devia fazer isso.", "Um minuto inteiro e eu esqueci de piscar.", "“Por que tá demorando tanto?” Eu em qualquer fila.", "Mandei pra minha irmã sem avisar que era vídeo."],
      weak: ["Dá pra ver que ela não sabe onde pôr a mão. Nem eu.", "Achou que era foto e ficou ali, firme. Respeito.", "Quando ela entendeu, eu entendi tudo."],
    },
    charisma: {
      title: "Dez segundos sem sorrir",
      idea: "Uma cadeira, uma luz, nenhuma música. O desafio: olhar para a câmera sem sorrir.",
      says: ["Me pediram dez segundos sem sorrir.", "Eu consigo.", "Nove! Nove é quase dez."],
      post: "{n}, nove segundos sem sorrir. O décimo é o melhor.",
      comments: ["Perdi no três.", "Ela me encarou e eu arrumei a postura.", "O sorriso no final devia vir com aviso.", "Mostrei pro meu pai. Ele perdeu no dois.", "Tentei com o meu gato. O gato ganhou.", "Nove segundos e eu esqueci o que ia fazer."],
      weak: ["Dá pra ver ela juntando coragem no segundo cinco.", "Quem não consegue ficar séria tem o meu voto.", "Riu no nove. Eu teria rido no zero."],
    },
    variety: {
      title: "Visita guiada",
      idea: "Ela mostra o prédio como se fosse uma mansão. O prédio não ajuda.",
      says: ["Bem-vindos à nossa mansão. Este é o elevador. Vamos de escada.", "Aqui a gente ri, chora e janta. Às vezes ao mesmo tempo.", "E esta é a Dolores, a caixa de som. Não encosta. Ela chia."],
      post: "{n} mostra a casa. A casa não estava pronta.",
      comments: ["Quero um vídeo só da Dolores.", "Eu alugaria.", "“Vamos de escada” é o meu novo lema.", "Cinco estrelas. Voltaria só pela caixa de som.", "A minha mãe viu e quer mandar uma cortina.", "O elevador tem mais personalidade do que o meu prédio."],
      weak: ["A piada não saiu. A cara dela saiu melhor.", "Guia em treinamento. Eu faria a visita de novo.", "Esqueceu o texto e mostrou a casa mesmo assim."],
    },
  },
  themes: {
    night: { name: "Madrugada", hint: "A luz da sala que fica acesa quando a rua já dormiu." },
    home: { name: "Casa", hint: "De onde cada uma veio, e o que trouxe na mala." },
    dare: { name: "Coragem", hint: "O passo antes de ter certeza." },
    us: { name: "A gente", hint: "Dividir o quarto, o verso e o último pedaço." },
  },
  killing: {
    voice: { name: "A nota", hint: "Uma nota comprida, para quem segura a plateia com a voz." },
    move: { name: "O passo", hint: "Um movimento que todo mundo vai copiar no espelho." },
    line: { name: "A frase", hint: "Uma frase dita na cara da câmera. Vira figurinha." },
  },
};

const en: RoadCopy = {
  videos: {
    vocal: {
      title: "Best echo in the building",
      idea: "The back stairs, no microphone, one take. If somebody opens a door halfway through, it stays.",
      says: ["Hi. I'm {n}.", "I've tried every corner of this place. The best echo is on these stairs.", "If a door slams in the middle, it's part of the song now."],
      post: "{n}, on the stairs, in one take. The door was not rehearsed.",
      comments: ["Came back four times just for the door.", "What a voice. What a staircase!", "I live in a building with stairs and never thought of this.", "Listened with headphones and looked behind me.", "C major, A minor, DOOR. A masterpiece.", "My neighbor asked who was singing. It was this video."],
      weak: ["You can hear the nerves. You can hear her go for it too.", "A voice that's just getting started. I'm staying.", "The stairs helped. The nerve was all hers."],
    },
    dance: {
      title: "She had a speech",
      idea: "The dance room, one lamp, socks on. She tries to talk for ten seconds and gives up.",
      says: ["Hi, I'm {n}, and I wanted to say that... it's just...", "Can I show you instead?", "There. That's what I wanted to say."],
      post: "{n} had a speech memorized. She danced it instead.",
      comments: ["I understood every word.", "That last spin answered my question.", "In SOCKS? I slip standing still.", "Tried it in my kitchen. I owe the cabinet an apology.", "She gave up talking at second nine. I counted.", "Ten seconds of talking, a thousand years of spinning."],
      weak: ["Not perfect. I've watched it eleven times.", "She went the wrong way and it looked better.", "She never stopped. I'm a fan of that stubbornness."],
    },
    rap: {
      title: "Grocery list",
      idea: "A supermarket aisle, a phone in her hand. She turns the house grocery list into a verse.",
      says: ["They gave me one minute and a grocery list.", "Rice, lettuce, soap, noodles. Listen to this.", "...I forgot the eggs. But it rhymed."],
      post: "{n} went to the store. She came back with a verse and no eggs.",
      comments: ["The cashier nodding along!!", "This is how I memorize lists now.", "Somebody bring this girl an egg.", "Went out for rice, came home rhyming about soap.", "I need next week's list.", "She rhymed lettuce with... who cares. It rhymed."],
      weak: ["She tripped over the noodles and kept going. I'm sold.", "Lost the rhyme at the soap, found it one aisle over.", "The next list will be even better. I'll wait."],
    },
    visual: {
      title: "Is this recording?",
      idea: "She thinks it's a photo and holds still for a full minute. Nobody tells her it's a video.",
      says: ["...", "Why is this photo taking so long?", "It's a VIDEO? Okay. Hi. I'm {n}."],
      post: "{n} thought it was a photo. We let her.",
      comments: ["Second 41 belongs in a museum.", "She blinked and I blinked with her.", "Every intro video should be this.", "A full minute and I forgot to blink.", "“Why is this taking so long?” Me in any line, ever.", "Sent it to my sister. Didn't tell her it was a video."],
      weak: ["She has no idea what to do with her hands. Same.", "Thought it was a photo and just stood there. Respect.", "The second she got it, I got it."],
    },
    charisma: {
      title: "Ten serious seconds",
      idea: "One chair, one light, no music. The challenge: look at the camera without smiling.",
      says: ["They asked me for ten seconds without smiling.", "I can do that.", "Nine! Nine is basically ten."],
      post: "{n}, nine seconds without smiling. The tenth is the best one.",
      comments: ["I lost at three.", "She looked at me and I fixed my posture.", "That smile should come with a warning.", "Showed my dad. He lost at two.", "Tried it with my cat. The cat won.", "Nine seconds and I forgot what I came here to do."],
      weak: ["You can see her gather the nerve at second five.", "Anyone who can't keep a straight face has my vote.", "She cracked at nine. I'd have cracked at zero."],
    },
    variety: {
      title: "The grand tour",
      idea: "She shows the building around as if it were a mansion. The building doesn't help.",
      says: ["Welcome to our mansion. This is the elevator. We'll take the stairs.", "This is where we laugh, cry and have dinner. Sometimes all at once.", "And this is Dolores, the speaker. Don't touch her. She hisses."],
      post: "{n} shows you the house. The house wasn't ready.",
      comments: ["I need a video that's only Dolores.", "I'd rent it.", "“We'll take the stairs” is my new motto.", "Five stars. Would come back just for the speaker.", "My mom saw this and wants to send them a curtain.", "That elevator has more personality than my building."],
      weak: ["The joke didn't land. Her face did.", "Tour guide in training. I'd take the tour again.", "Forgot her lines and showed us the house anyway."],
    },
  },
  themes: {
    night: { name: "After hours", hint: "The one light still on when the street has gone to sleep." },
    home: { name: "Home", hint: "Where each of them came from, and what she packed." },
    dare: { name: "Nerve", hint: "The step you take before you're sure." },
    us: { name: "Us", hint: "Sharing the room, the verse and the last slice." },
  },
  killing: {
    voice: { name: "The note", hint: "One long note, for whoever holds a crowd with her voice." },
    move: { name: "The move", hint: "One move everybody will copy in the mirror." },
    line: { name: "The line", hint: "One line said straight to the camera. It becomes a sticker." },
  },
};

export const getRoadCopy = (locale: Locale): RoadCopy => (locale === "pt-BR" ? pt : en);

/** The six comments of a premiere, in the order they come in. On her weakest attribute, the ones that saw her trying come first. */
export function premiereComments(locale: Locale, format: Attr, weak = false): string[] {
  const video = getRoadCopy(locale).videos[format];
  return weak ? [...video.weak, ...video.comments.slice(0, 3)] : [...video.comments];
}

/** Who says it, what she or he says: the same shape as the people of the street stage (stage-copy.ts). */
export type PasserBy = [who: string, line: string];
export type SongRole = "verse" | "chorus" | "killing";
export type ChartBand = "top10" | "top50" | "rest";
/** The roles in the order of SongPlan.voices. */
export const SONG_ROLES: SongRole[] = ["verse", "chorus", "killing"];
export const chartBand = (place: number): ChartBand => (place <= 10 ? "top10" : place <= 50 ? "top50" : "rest");

export type RoadWindows = {
  /** The street in front of the agency, one list for each step of HYPE_STEPS (index 0 to 4). */
  street: Five<Four<PasserBy>>;
  /** Recording room: what each singer says, by the killing part of the song. */
  booth: Record<KillingStyle, Record<SongRole, Two<string>>>;
  /** Under the place in the weekly chart. */
  chart: Record<ChartBand, Four<string>>;
  /** Han Seol when the hype climbs: index 0 is the arrival at step 1, index 3 at step 4. */
  mentorSteps: Four<Two<string>>;
};

const ptWindows: RoadWindows = {
  street: [
    [
      ["Moço com pressa", "Ensaio, aí dentro? Eu achava que era um depósito."],
      ["Senhora do cachorrinho", "Ele sempre para nesta porta. Nunca descobri por quê."],
      ["Carteiro", "Para este endereço? Só conta. Por enquanto."],
      ["Menina de uniforme", "Toda tarde sai música dessa janela. Deve ser rádio."],
    ],
    [
      ["Estudante de mochila", "Eu já vi esse rosto. Onde foi que eu vi esse rosto?"],
      ["Moça da padaria", "Uma delas canta na fila do pão. Baixinho, mas canta."],
      ["Dono da banca", "Hoje perguntaram por elas. Duas pessoas. Eu contei."],
      ["Avô com o neto", "Ele me fez ler o cartaz inteiro. Duas vezes."],
    ],
    [
      ["Garota de gorro", "A gente só ia passar. Isso foi às três da tarde."],
      ["Trio de amigas", "Cada uma já escolheu a sua favorita. O clima está tenso."],
      ["Entregador", "Abriram a janela bem no refrão. O pedido que espere."],
      ["Vizinha do segundo andar", "Fui estender roupa e ganhei uma plateia."],
    ],
    [
      ["Primeira da fila", "Cheguei às seis. Da manhã. Trouxe biscoito para todo mundo."],
      ["Rapaz do cartaz", "Errei uma letra no cartaz. Agora virou estilo."],
      ["Dona da barraquinha", "Esta calçada nunca vendeu tanto bolinho de peixe."],
      ["Pai de mochila rosa", "A mochila é da minha filha. A luz na mão é minha."],
    ],
    [
      ["Guarda de trânsito", "Parou a rua inteira. Eu ia reclamar, mas estou no coro."],
      ["Repórter do bairro", "Perguntei quem chegou primeiro. Vinte mãos levantaram."],
      ["Carteiro", "Três sacos de cartas. E nenhuma é conta!"],
      ["Senhora do cachorrinho", "Agora entendi por que ele sempre parava nesta porta."],
    ],
  ],
  booth: {
    voice: {
      verse: ["Eu entro baixinho, pra nota dela ter de onde subir.", "Meu verso acaba e eu fico imóvel até a nota chegar. Sem piscar."],
      chorus: ["No refrão eu abro a porta. Quem passa por ela é a nota.", "Gravei o refrão de olho fechado. No fim, espiei pelo vidro."],
      killing: ["Segurei a nota até a luz vermelha apagar. A luz cansou primeiro.", "Posso fazer mais uma? Essa foi boa. A próxima vai morar no teto."],
    },
    move: {
      verse: ["Disseram que microfone não vê passo. Dancei o verso mesmo assim.", "Gravei o verso marcando o tempo com o dedo na estante."],
      chorus: ["O refrão saiu com barulho de tênis no fundo. A gente deixou.", "No refrão eu conto até oito com o ombro. Prometo que não aparece."],
      killing: ["Cantei a minha parte e fiz o passo. Do outro lado do vidro, fizeram também.", "É um passo só, e eu já esbarrei na estante três vezes. Vale a pena."],
    },
    line: {
      verse: ["Eu arrumo o verso como quem põe a mesa. Aí ela chega e fala.", "Termino o meu pedaço e deixo um silêncio. É pra ela."],
      chorus: ["Canto o refrão inteiro esperando aquela frase. Todo mundo vai esperar.", "Ela fala, e eu não posso rir no microfone. Já foram três tentativas."],
      killing: ["Falei a frase de doze jeitos. Escolheram o primeiro.", "“É só falar”, disseram. SÓ falar. Me dá um minuto."],
    },
  },
  chart: {
    top10: [
      "Dá para ler o nome de vocês sem rolar a tela.",
      "A padaria tocou duas vezes seguidas. A segunda foi a pedidos.",
      "Han Seol imprimiu a lista. E mandou plastificar.",
      "Aqui em cima venta mais. Segurem o chapéu.",
    ],
    top50: [
      "Metade de cima da lista. Tem gente grande olhando para trás.",
      "Passou um táxi tocando o refrão. Um táxi qualquer!",
      "Um degrau por vez, sem elevador. Vocês têm prática.",
      "Já toca na lavanderia da esquina, entre dois sucessos.",
    ],
    rest: [
      "Ontem a música não existia. Hoje ela tem um número.",
      "Fica no fim da página, com nome e tudo. Já é na página.",
      "Alguém que vocês não conhecem ouviu até o fim. E deu play de novo.",
      "Toda parada tem uma porta dos fundos. Vocês acabaram de entrar.",
    ],
  },
  mentorSteps: [
    ["Um rapaz leu o nosso cartaz inteiro, até as letras miúdas. É assim que começa.", "Perguntaram por vocês na padaria. Fiquei tão feliz que comprei dois pães a mais."],
    ["Tem gente parada do outro lado da rua, e ali não é ponto de ônibus.", "Olhei pela janela três vezes hoje. Continuam lá. Alguém devia levar um chá para eles."],
    ["A fila dobrou a esquina. Fui andando até o fim dela, só para acreditar.", "Trinta e dois degraus até a nossa sala, e deu para ouvir a rua em todos."],
    ["Já toquei para casa cheia. Nunca tinha visto uma calçada cheia esperando a casa abrir.", "Hoje, pela porta dos fundos. Mas antes acenem da janela, que eles merecem."],
  ],
};

const enWindows: RoadWindows = {
  street: [
    [
      ["Man in a hurry", "They rehearse in there? I thought it was storage."],
      ["Lady with a little dog", "He always stops at this door. I never figured out why."],
      ["Mail carrier", "This address? Just bills. For now."],
      ["Girl in a school uniform", "Music comes out of that window every day. Must be a radio."],
    ],
    [
      ["Student with a backpack", "I've seen that face. Where have I seen that face?"],
      ["Girl from the bakery", "One of them sings in the bread line. Quietly, but she sings."],
      ["Newsstand owner", "People asked about them today. Two people. I counted."],
      ["Grandpa and grandson", "He made me read the whole poster. Twice."],
    ],
    [
      ["Girl in a beanie", "We were just passing by. That was at three o'clock."],
      ["Three best friends", "We each picked a favorite. Things are tense."],
      ["Delivery rider", "They opened the window right at the chorus. Lunch can wait."],
      ["Second-floor neighbor", "I went out to hang my laundry and got an audience."],
    ],
    [
      ["First in line", "I got here at six. In the morning. I brought cookies for everyone."],
      ["Guy with a sign", "I misspelled a word on my sign. It's a style now."],
      ["Food stall owner", "This sidewalk has never sold so many fish cakes."],
      ["Dad with a pink backpack", "The backpack is my daughter's. The light stick is mine."],
    ],
    [
      ["Traffic officer", "The whole street's blocked. I'd complain, but I'm singing."],
      ["Neighborhood reporter", "I asked who got here first. Twenty hands went up."],
      ["Mail carrier", "Three sacks of letters. And not a single bill!"],
      ["Lady with a little dog", "Now I get why he always stopped at this door."],
    ],
  ],
  booth: {
    voice: {
      verse: ["I come in low, so her note has somewhere to climb from.", "My verse ends and I freeze until her note lands. No blinking."],
      chorus: ["In the chorus I open the door. Her note is what walks through it.", "I sang the chorus with my eyes closed. At the end, I peeked."],
      killing: ["I held the note until the red light went off. The light gave up first.", "Can I do one more? That was good. The next one's going to live on the ceiling."],
    },
    move: {
      verse: ["They said a mic can't see dancing. I danced the verse anyway.", "I kept time on the music stand with one finger."],
      chorus: ["You can hear sneakers squeak in the chorus. We kept it.", "I count to eight with my shoulder in the chorus. I swear it doesn't show."],
      killing: ["I sang my part and did the move. Behind the glass, they did it too.", "It's just one move, and I've hit the stand three times. Worth it."],
    },
    line: {
      verse: ["I set the verse like a table. Then she walks in and says it.", "I finish my part and leave a silence. That's for her."],
      chorus: ["I sing the whole chorus waiting for that line. Everybody will.", "She says it, and I can't laugh into the mic. We're on take three."],
      killing: ["I said it twelve different ways. They picked the first one.", "“Just say it,” they told me. JUST say it. Give me a minute."],
    },
  },
  chart: {
    top10: [
      "You can read your name without scrolling.",
      "The bakery played it twice in a row. The second time was by request.",
      "Han Seol printed the list. Then she had it laminated.",
      "It's windy up here. Hold on to your hats.",
    ],
    top50: [
      "Top half of the list. Some big names are looking over their shoulders.",
      "A taxi drove by playing the chorus. Just some random taxi!",
      "One step at a time, no elevator. You've had practice.",
      "It's playing at the corner laundromat, between two big hits.",
    ],
    rest: [
      "Yesterday the song didn't exist. Today it has a number.",
      "Bottom of the page, name and all. It's still on the page.",
      "Somebody you've never met listened to the end. And hit play again.",
      "Every chart has a back door. You just walked in.",
    ],
  },
  mentorSteps: [
    ["A young man read our whole poster, fine print and all. That's how it starts.", "Somebody asked about you at the bakery. I was so happy I bought two extra buns."],
    ["There are people standing across the street, and that's not a bus stop.", "I've looked out the window three times today. Still there. Somebody should bring them tea."],
    ["The line goes around the corner. I walked to the very end of it, just to believe it.", "Thirty-two steps up to our room, and I could hear the street on every one of them."],
    ["I've played full houses. I'd never seen a full sidewalk waiting for the house to open.", "Back door today. But wave from the window first. They've earned it."],
  ],
};

export const getRoadWindows = (locale: Locale): RoadWindows => (locale === "pt-BR" ? ptWindows : enWindows);

type Verses = { mood: string; chorus: Three<string>; killing: Record<KillingStyle, string> };
type Song = { title: string; text: Record<Locale, Verses> };

const SONGS: Record<SongStyle, Record<SongTheme, Song>> = {
  ballad: {
    night: {
      title: "Last Light on the Floor",
      text: {
        "pt-BR": {
          mood: "Sala vazia, uma luz acesa e mais uma tentativa.",
          chorus: ["Uma luz e mais um chão,", "outra vez a mesma canção.", "Se a manhã me procurar,"],
          killing: { voice: "diz que eu ainda vou cantar", move: "diz que eu não parei de girar", line: "Fala baixo. Eu vou contar." },
        },
        en: {
          mood: "An empty room, one light on, one more try.",
          chorus: ["One more light and one more floor,", "one more time behind the door.", "If the morning asks for me,"],
          killing: { voice: "say I'm where I'm meant to be", move: "say I'm spinning, let me be", line: "Tell it: busy. Count to three." },
        },
      },
    },
    home: {
      title: "Two Time Zones",
      text: {
        "pt-BR": {
          mood: "Uma ligação de madrugada com quem está tomando café.",
          chorus: ["É manhã na minha rua,", "aqui em cima é só a lua.", "Guardo um prato pra você,"],
          killing: { voice: "canto alto até você me ver", move: "danço até o dia nascer", line: "Já jantei, mãe. Pode crer." },
        },
        en: {
          mood: "A late-night call to someone who's having breakfast.",
          chorus: ["It's morning where you keep my room,", "it's midnight where I learn this tune.", "I set a plate, I set a chair,"],
          killing: { voice: "I sing so loud you're almost there", move: "I spin until I'm halfway there", line: "Yes, I ate. I swear, I swear." },
        },
      },
    },
    dare: {
      title: "First Step, Barefoot",
      text: {
        "pt-BR": {
          mood: "O corredor escuro antes do palco, e um pé de cada vez.",
          chorus: ["O palco é largo, o passo é curto,", "o medo chega e eu não discuto.", "Acende tudo, deixa eu ir,"],
          killing: { voice: "vou segurar até o céu ouvir", move: "um passo só e eu vou subir", line: "Tô com medo. E tô aqui." },
        },
        en: {
          mood: "The dark hallway before the stage, one foot at a time.",
          chorus: ["The stage is wide, my steps are small,", "I've practiced how to stand and fall.", "So turn it on and let me go,"],
          killing: { voice: "I'll hold this till the back rows know", move: "one step, then everything I know", line: "Scared? I am. Enjoy the show." },
        },
      },
    },
    us: {
      title: "Save Me the Window Seat",
      text: {
        "pt-BR": {
          mood: "Alguém guardou o seu lugar sem você pedir.",
          chorus: ["Guarda um lugar do lado de cá,", "que eu guardo o teu do lado de lá.", "Se faltar letra na canção,"],
          killing: { voice: "sustenta a nota, eu seguro o chão", move: "vem no meu passo, me dá a mão", line: "Olha pra mim. Eu sopro o refrão." },
        },
        en: {
          mood: "Somebody saved your seat without being asked.",
          chorus: ["Save me the seat beside the light,", "I'll save your half of every night.", "If one of us forgets the line,"],
          killing: { voice: "you hold the note, I'll hold the time", move: "your hand goes here, your foot by mine", line: "Look left. I've got yours. You've got mine." },
        },
      },
    },
  },
  dance: {
    night: {
      title: "Fridge Light Disco",
      text: {
        "pt-BR": {
          mood: "Festa de três minutos na cozinha, de meia, sem acordar ninguém.",
          chorus: ["Geladeira aberta, luz de luar,", "colher de pau pra gente cantar.", "Meia no piso, pé no refrão,"],
          killing: { voice: "cochicha agudo e tira o pé do chão", move: "escorrega, para, congela a mão", line: "O vizinho bateu. Quer a canção." },
        },
        en: {
          mood: "A three-minute party in the kitchen, socks on, nobody woken up.",
          chorus: ["Midnight snack and a silver spoon,", "fridge door open, that's our moon.", "Socks on tiles, keep it down low,"],
          killing: { voice: "whisper it high and let it go", move: "slide to the left and freeze, like so", line: "The neighbors knocked. They want the show." },
        },
      },
    },
    home: {
      title: "Postcard Sneakers",
      text: {
        "pt-BR": {
          mood: "Um cartão-postal que se escreve com o pé.",
          chorus: ["Poeira da rua no meu pé,", "veio comigo pra ver como é.", "Carimba o chão e deixa voar,"],
          killing: { voice: "a minha voz vai sem avisar", move: "um pé aqui, o outro no ar", line: "“Tô bem. Tô dançando. Vou voltar.”" },
        },
        en: {
          mood: "A postcard you write with your feet.",
          chorus: ["Dust from my street on the side of my shoe,", "I took it dancing, it's traveling too.", "Stamp on the floor and send it away,"],
          killing: { voice: "turn up the window, I'm singing your way", move: "left foot, right foot, postmarked today", line: "Dear everyone: I'm doing okay." },
        },
      },
    },
    dare: {
      title: "Go on Two",
      text: {
        "pt-BR": {
          mood: "Contaram até três. Ela foi no dois.",
          chorus: ["Perna bamba e piso novo,", "se eu cair, eu danço de novo.", "Conta até três, eu vou no dois,"],
          killing: { voice: "abre o céu e pergunta depois", move: "pula agora e aterrissa depois", line: "Se eu tava pronta? Te conto depois." },
        },
        en: {
          mood: "They were counting to three. She went on two.",
          chorus: ["Shaky knees and a brand-new floor,", "who needs a key when you are the door?", "Count to three, I go on two,"],
          killing: { voice: "sky, move over, I'm coming through", move: "jump, and the floor will jump with you", line: "Was I ready? No. Were you?" },
        },
      },
    },
    us: {
      title: "Matching by Accident",
      text: {
        "pt-BR": {
          mood: "Uma errou, as outras erraram junto, e ficou melhor.",
          chorus: ["Mesma camisa, mesmo tom de rosa,", "mesma risada, mesma prosa.", "Uma erra e a gente erra igual,"],
          killing: { voice: "e erro em coro vira coral", move: "repete o erro: agora é oficial", line: "Quem começou? Fui eu. Normal." },
        },
        en: {
          mood: "One got it wrong, the rest joined in, and it was better.",
          chorus: ["Same old shirt in the same new pink,", "we match a lot more than you'd think.", "One goes wrong and we all go wrong,"],
          killing: { voice: "and seven wrongs will make a song", move: "do it again till the steps belong", line: "Who started it? Me. Sing along." },
        },
      },
    },
  },
  hiphop: {
    night: {
      title: "Night Shift Royalty",
      text: {
        "pt-BR": {
          mood: "Coroa de quem fecha a sala e apaga a luz.",
          chorus: ["Duas da manhã, bati meu ponto,", "vassoura é mic e o verso tá pronto.", "A cidade dorme, eu tomo nota,"],
          killing: { voice: "canto baixinho e a lua anota", move: "ombro, tênis, meia-volta", line: "Eu durmo nos créditos. Anota." },
        },
        en: {
          mood: "A crown for whoever locks up and turns off the lights.",
          chorus: ["Two a.m., I clock back in,", "mop for a mic and a crooked grin.", "City's asleep, I'm taking notes,"],
          killing: { voice: "I sing it low till the whole block floats", move: "shoulders, sneakers, watch how it goes", line: "“I'll sleep in the credits.” That's the quote." },
        },
      },
    },
    home: {
      title: "Rice Cooker Anthem",
      text: {
        "pt-BR": {
          mood: "O endereço da família dito em voz alta, no tempo certo.",
          chorus: ["Arroz da vó, batida emprestada,", "minha rua inteira na sola gastada.", "De onde eu vim? Eu digo no som:"],
          killing: { voice: "cozinha, janela, vizinho no tom", move: "pisa aqui duas vezes: é o mesmo tom", line: "Terceiro andar. Barulho. Do bom." },
        },
        en: {
          mood: "The family address, said out loud and right on the beat.",
          chorus: ["Grandma's rice and a borrowed beat,", "I carry my block in the soles of my feet.", "Ask where I'm from, I'll say it in bars:"],
          killing: { voice: "a kitchen, a window, a handful of stars", move: "stomp here twice, you can hear it from ours", line: "Third floor. Loud. No parking for cars." },
        },
      },
    },
    dare: {
      title: "No Permission Slip",
      text: {
        "pt-BR": {
          mood: "Mandaram esperar na fila. Ela agradeceu e entrou.",
          chorus: ["Sala pequena, plano gigante,", "cadarço solto e eu sigo adiante.", "Mandaram esperar. Já deu, valeu,"],
          killing: { voice: "segura esse agudo, que ele é meu", move: "joelho, queixo, o chão tremeu", line: "“Quem é a próxima?” Prazer. Sou eu." },
        },
        en: {
          mood: "They told her to wait in line. She said thanks and walked in.",
          chorus: ["Small room, loud plan, no permission slip,", "shoelace undone and I still don't trip.", "They said to wait. I waited. I'm done."],
          killing: { voice: "hear that high note? go tell everyone", move: "knee drop, chin up, spin like the sun", line: "“Who's next in line?” Hi. I'm the one." },
        },
      },
    },
    us: {
      title: "Borrowed Hoodie",
      text: {
        "pt-BR": {
          mood: "Ninguém lembra mais de quem é o moletom.",
          chorus: ["Moletom teu, meu, ninguém sabe mais,", "sete escovas no copo, e ainda cabe mais.", "Se te falta a palavra, eu cubro a tua,"],
          killing: { voice: "uma nota só, do quarto até a rua", move: "joelho, palma, palma, continua", line: "Divide o verso. Metade é tua." },
        },
        en: {
          mood: "Nobody remembers whose hoodie it was.",
          chorus: ["Your hoodie, my hoodie, nobody's sure,", "seven toothbrushes behind one door.", "You drop a word and I pick it up,"],
          killing: { voice: "one high note and it fills the cup", move: "knees down, hands up, hands up, hands up", line: "Half the verse is yours. Now what's up?" },
        },
      },
    },
  },
};

export type SongSheet = { title: string; mood: string; chorus: [string, string, string, string] };

/** The song the player built. The last line of the chorus is the killing part. */
export function songSheet(locale: Locale, genre: SongStyle, theme: SongTheme, killing: KillingStyle): SongSheet {
  const { title, text } = SONGS[genre][theme];
  const { mood, chorus, killing: last } = text[locale];
  return { title, mood, chorus: [...chorus, last[killing]] };
}
