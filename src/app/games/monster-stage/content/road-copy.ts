import type { Locale } from "@/lib/i18n/config";

import type { Attr } from "../engine";
import type { SongStyle } from "../stage/contract";

/**
 * Road to the debut (package P4), FIRST DRAFT: nothing in the game reads this file yet.
 *
 * 1. Introduction videos: one idea for each strongest attribute. `idea` is what the player approves,
 *    `says` is what she says on camera, `post` is the text under the video and `comments` are fans.
 * 2. The pre-debut song: genre x theme x killing part. songSheet() gives the title (the same in both
 *    languages, like the other songs), the mood and a chorus of four lines. The fourth line is the
 *    killing part and changes with who sings it: a long note, a move or a spoken line.
 *
 * Everything is original and fictional. No love songs: these girls sing about practice, home, nerve and
 * each other. The chorus of each language rhymes on its own; it is not a translation of the other.
 * Placeholders: {n} the trainee of the video. In PT the player has no gender.
 * Sizes: ideas up to 110 characters, what she says 90, posts 90, comments 60, moods 80, verses 50.
 */

export type SongTheme = "night" | "home" | "dare" | "us";
export type KillingStyle = "voice" | "move" | "line";
export const SONG_THEMES: SongTheme[] = ["night", "home", "dare", "us"];
export const KILLING_STYLES: KillingStyle[] = ["voice", "move", "line"];

/** The killing part that suits whoever gets it, by her strongest attribute. */
export const KILLING_OF: Record<Attr, KillingStyle> = { vocal: "voice", charisma: "voice", dance: "move", visual: "move", rap: "line", variety: "line" };

type Three<T> = [T, T, T];
export type IntroVideo = { title: string; idea: string; says: Three<string>; post: string; comments: Three<string> };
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
      comments: ["Voltei quatro vezes só pra ouvir a porta.", "Que voz. E que escada!", "Eu moro num prédio com escada e nunca pensei nisso."],
    },
    dance: {
      title: "Ela tinha um texto",
      idea: "Sala de dança, uma lâmpada só, de meia. Ela tenta falar por dez segundos e desiste.",
      says: ["Oi, eu sou a {n}, e eu queria dizer que... é que...", "Posso mostrar?", "Pronto. Era isso que eu queria dizer."],
      post: "{n} tinha um texto decorado. Preferiu dançar.",
      comments: ["Entendi cada palavra.", "O giro no final respondeu a minha pergunta.", "De MEIA? Eu escorrego parada."],
    },
    rap: {
      title: "Lista de compras",
      idea: "Corredor do mercado, celular na mão. Ela faz um verso com a lista de compras da casa.",
      says: ["Me deram um minuto e uma lista de compras.", "Arroz, alface, sabão, macarrão. Escuta só.", "...Esqueci o ovo. Mas rimou."],
      post: "{n} foi ao mercado. Voltou com um verso e sem ovo.",
      comments: ["O moço do caixa balançando a cabeça!!", "Agora eu só decoro lista assim.", "Alguém leva um ovo pra ela."],
    },
    visual: {
      title: "Já está gravando?",
      idea: "Ela acha que é foto e fica parada, séria, um minuto inteiro. Ninguém avisa que é vídeo.",
      says: ["...", "Por que essa foto tá demorando tanto?", "É VÍDEO? Tá. Oi. Eu sou a {n}."],
      post: "{n} achou que era foto. A gente deixou.",
      comments: ["O segundo 41 devia ir pra um museu.", "Ela piscou e eu pisquei junto.", "Todo mundo que grava devia fazer isso."],
    },
    charisma: {
      title: "Dez segundos sem sorrir",
      idea: "Uma cadeira, uma luz, nenhuma música. O desafio: olhar para a câmera sem sorrir.",
      says: ["Me pediram dez segundos sem sorrir.", "Eu consigo.", "Nove! Nove é quase dez."],
      post: "{n}, nove segundos sem sorrir. O décimo é o melhor.",
      comments: ["Perdi no três.", "Ela me encarou e eu arrumei a postura.", "O sorriso no final devia vir com aviso."],
    },
    variety: {
      title: "Visita guiada",
      idea: "Ela mostra o prédio como se fosse uma mansão. O prédio não ajuda.",
      says: ["Bem-vindos à nossa mansão. Este é o elevador. Vamos de escada.", "Aqui a gente ri, chora e janta. Às vezes ao mesmo tempo.", "E esta é a Dolores, a caixa de som. Não encosta. Ela chia."],
      post: "{n} mostra a casa. A casa não estava pronta.",
      comments: ["Quero um vídeo só da Dolores.", "Eu alugaria.", "“Vamos de escada” é o meu novo lema."],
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
      comments: ["Came back four times just for the door.", "What a voice. What a staircase!", "I live in a building with stairs and never thought of this."],
    },
    dance: {
      title: "She had a speech",
      idea: "The dance room, one lamp, socks on. She tries to talk for ten seconds and gives up.",
      says: ["Hi, I'm {n}, and I wanted to say that... it's just...", "Can I show you instead?", "There. That's what I wanted to say."],
      post: "{n} had a speech memorized. She danced it instead.",
      comments: ["I understood every word.", "That last spin answered my question.", "In SOCKS? I slip standing still."],
    },
    rap: {
      title: "Grocery list",
      idea: "A supermarket aisle, a phone in her hand. She turns the house grocery list into a verse.",
      says: ["They gave me one minute and a grocery list.", "Rice, lettuce, soap, noodles. Listen to this.", "...I forgot the eggs. But it rhymed."],
      post: "{n} went to the store. She came back with a verse and no eggs.",
      comments: ["The cashier nodding along!!", "This is how I memorize lists now.", "Somebody bring this girl an egg."],
    },
    visual: {
      title: "Is this recording?",
      idea: "She thinks it's a photo and holds still for a full minute. Nobody tells her it's a video.",
      says: ["...", "Why is this photo taking so long?", "It's a VIDEO? Okay. Hi. I'm {n}."],
      post: "{n} thought it was a photo. We let her.",
      comments: ["Second 41 belongs in a museum.", "She blinked and I blinked with her.", "Every intro video should be this."],
    },
    charisma: {
      title: "Ten serious seconds",
      idea: "One chair, one light, no music. The challenge: look at the camera without smiling.",
      says: ["They asked me for ten seconds without smiling.", "I can do that.", "Nine! Nine is basically ten."],
      post: "{n}, nine seconds without smiling. The tenth is the best one.",
      comments: ["I lost at three.", "She looked at me and I fixed my posture.", "That smile should come with a warning."],
    },
    variety: {
      title: "The grand tour",
      idea: "She shows the building around as if it were a mansion. The building doesn't help.",
      says: ["Welcome to our mansion. This is the elevator. We'll take the stairs.", "This is where we laugh, cry and have dinner. Sometimes all at once.", "And this is Dolores, the speaker. Don't touch her. She hisses."],
      post: "{n} shows you the house. The house wasn't ready.",
      comments: ["I need a video that's only Dolores.", "I'd rent it.", "“We'll take the stairs” is my new motto."],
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
          killing: { voice: "diz que eu ainda vou cantar", move: "diz que eu não parei de girar", line: "fala baixo. Eu vou contar." },
        },
        en: {
          mood: "An empty room, one light on, one more try.",
          chorus: ["One more light and one more floor,", "one more time behind the door.", "If the morning asks for me,"],
          killing: { voice: "say I'm where I'm meant to be", move: "say I'm spinning, let me be", line: "say I'm busy. Count to three." },
        },
      },
    },
    home: {
      title: "Two Time Zones",
      text: {
        "pt-BR": {
          mood: "Uma ligação de madrugada com quem está tomando café.",
          chorus: ["É manhã na minha rua,", "aqui em cima é só a lua.", "Guardo um prato pra você,"],
          killing: { voice: "canto alto pra você me ver", move: "danço até o dia nascer", line: "já comi, mãe. Pode crer." },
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
          killing: { voice: "vou segurar até o céu ouvir", move: "um passo só e eu vou subir", line: "tô com medo. E tô aqui." },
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
          killing: { voice: "sustenta a nota, eu seguro o chão", move: "vem no meu passo, me dá a mão", line: "olha pra mim: eu sopro o refrão" },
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
          killing: { voice: "cochicha agudo e tira o pé do chão", move: "escorrega, para, congela a mão", line: "o vizinho bateu. Quer a canção." },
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
          chorus: ["Poeira da rua no meu pé,", "trouxe pra cá pra ver como é.", "Carimba o chão e deixa voar,"],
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
          killing: { voice: "Hear that high note? Go tell everyone", move: "Knee drop, chin up, now everyone", line: "“Who's next in line?” Hi. I'm the one." },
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
          killing: { voice: "one high note and it fills the cup", move: "knees down, hands up, hands up, hands up", line: "We split the verse like we split the cup." },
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
