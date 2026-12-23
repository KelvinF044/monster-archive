import type { Locale } from "@/lib/i18n/config";

import type { Concept } from "../debut.ts";
import type { Teaser } from "../teasers.ts";

/**
 * Fase 2, package 2: words of the countdown. News of the day and log: debut-news.ts.
 *
 * `caption` is the post as the agency writes it: true for any concept, any place of the calendar and any song. `mood` is one
 * more version for each concept: it has the feeling (and the clothes) of that concept and never says its name.
 * `comments` are fans, with no name and no handle: they talk about the music, the clothes, the light and the mystery,
 * never about bodies, faces or private life, and never guess right. No text says which teaser came before.
 * `flat` is true for both cases of the rule (it showed less than the last one, or far too much at once).
 * Sizes: labels up to 24 characters, buttons 20, the rest 90. In PT the player has no gender.
 */
export type TeaserText = {
  name: string; line: string;
  /** The post itself, as the agency writes it. */
  caption: string[];
  /** The post with the feeling of the concept: use it together with `caption` (teaserCaption below). */
  mood: Record<Concept, string>;
  /** What the fans answer: 6 or 7, no real people. */
  comments: string[];
};
export type TeaserCopy = {
  title: string; hint: string; open: string; place: (days: number) => string; empty: string; suggest: string; clear: string; back: string; today: string; posted: string; plan: string;
  reveal: string; revealOf: Record<1 | 2 | 3 | 4, string>; rises: string; flat: string; cold: string; hype: (n: number) => string; fans: (n: number) => string;
  needs: Record<"single" | "video" | "rehearsal" | "concept", string>; notYet: (days: number) => string; over: string;
  list: Record<Teaser, TeaserText>;
  /** Han Seol: nothing on the calendar, planned and waiting, some already out, the countdown ended. */
  mentor: Record<"empty" | "planned" | "running" | "over", string[]>;
};

const signed = (n: number, locale: Locale) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString(locale)}`;

const pt: TeaserCopy = {
  title: "Contagem para o debut", hint: "Mostre um pouco mais a cada vez. Tudo cedo gasta a surpresa; lugar vazio esfria.", open: "Abrir calendário", place: (d) => (d === 1 ? "Falta 1 dia" : `Faltam ${d} dias`), empty: "Livre", suggest: "Sugestão da casa", clear: "Tirar", back: "Sala do debut", today: "Hoje", posted: "No ar", plan: "Teasers",
  reveal: "Quanto mostra", revealOf: { 1: "Quase nada", 2: "Um pouco", 3: "Bastante", 4: "Tudo" }, rises: "A curiosidade subiu", flat: "Curiosidade parada", cold: "Lugar vazio: esfriou", hype: (n) => `${signed(n, "pt-BR")} de Expectativa`, fans: (n) => (n === 1 ? "+1 fã" : `${signed(n, "pt-BR")} fãs`),
  needs: { single: "Precisa do single gravado", video: "Precisa do MV filmado", rehearsal: "Precisa de um ensaio geral", concept: "Precisa do conceito" }, notYet: (d) => (d <= 1 ? "A contagem começa amanhã" : `A contagem começa em ${d} dias`), over: "A contagem terminou",
  list: {
    silhouette: {
      name: "Silhueta", line: "Sete sombras. Ninguém diz de quem.",
      caption: ["Sete. Por enquanto, é tudo o que a gente pode dizer.", "Chegamos. Só falta acender a luz.", "Reconheceu alguém? Então guarda o segredo."],
      mood: {
        elegant: "Até a sombra foi passada a ferro.", rebel: "A luz pediu para entrar. A gente ainda está pensando.", colorful: "Em preto, por enquanto. As cores estão batendo na porta.", retro: "Sete sombras à espera do globo de espelhos.", dreamy: "Se parecer sonho, conta de novo: são sete.",
      },
      comments: [
        "contei sete. contei de novo. sete. amanhã eu conto no café também",
        "coloquei o brilho da tela no máximo. agora são sete sombras mais claras",
        "Sou do tempo em que mistério era carta sem remetente. Gostei.",
        "que roupa é essa??? me dá uma manga. um botão. qualquer coisa",
        "meu gato sentou na frente da tela. agora são oito",
        "alguém avisa a equipe que esqueceram a luz apagada",
        "minha teoria: não tenho teoria. mas tenho muita vontade",
      ],
    },
    letter: {
      name: "Recado", line: "Um recado escrito à mão, para quem está esperando.",
      caption: ["Escrevemos três vezes. Este é o que tem menos rabisco.", "Guarda este papel. Um dia ele vai ser o primeiro.", "Para quem espera: a gente também está contando os dias."],
      mood: {
        elegant: "Papel bom, caneta boa e nenhuma pressa.", rebel: "Era para ser um aviso. Saiu um recado.", colorful: "Tinha muito mais coisa para dizer. MUITO mais. O papel acabou.", retro: "Antes da mensagem de voz, era assim.", dreamy: "Escrito de madrugada, na hora em que as palavras vêm de meia.",
      },
      comments: [
        "imprimi e colei na geladeira. minha mãe perguntou de quem é. boa pergunta",
        "essa letra tem ritmo. dá pra cantar o bilhete inteiro, eu testei",
        "li no ônibus e perdi o ponto. valeu a caminhada",
        "Guardo cartas numa lata de biscoito. Esta vai para o topo.",
        "procurei código secreto em cada linha. só achei carinho. aceito",
        "respondi em voz alta. não tem mais ninguém em casa",
      ],
    },
    backstage: {
      name: "Bastidor", line: "Um pedacinho da filmagem do MV, visto por trás da câmera.",
      caption: ["O que acontece um segundo antes do “ação”.", "Metade do trabalho é luz. A outra metade é achar o outro sapato.", "Pode procurar pista no fundo. A gente não disse que tem."],
      mood: {
        elegant: "Quatro pessoas para uma fita ficar reta. Ficou.", rebel: "Pediram silêncio no estúdio. A gente quase conseguiu.", colorful: "Alguém tentou contar as cores do figurino. Desistiu na vinte e um.", retro: "Filmado este ano. Com jeito de fita achada no armário.", dreamy: "A luz acendeu, e ninguém mais lembrou que era um estúdio.",
      },
      comments: [
        "dei zoom até a imagem virar pintura. não achei nada. continuo procurando",
        "quero um teaser só da equipe carregando cabo. eu assisto inteiro",
        "tem câmera, tem luz, tem figurino. só falta me contarem o MV",
        "Trabalhei anos montando palco. Reconheço de longe um chão bem varrido.",
        "essa luz aí é de cena triste ou de cena de dança? é importante",
        "li a pista do fundo de trás pra frente. não era pista. era um tripé",
      ],
    },
    snippet: {
      name: "Trecho", line: "Alguns segundos da música. O bastante para grudar.",
      caption: ["Aumenta o som antes. É rápido.", "Paramos bem na melhor parte. Foi de propósito.", "O resto está trancado numa gaveta. A gaveta está dançando."],
      mood: {
        elegant: "Escute em silêncio. Depois escute de novo.", rebel: "Avise os vizinhos. Ou deixe que eles descubram.", colorful: "Cuidado: este trecho quica na cabeça o dia inteiro.", retro: "Voltou a fita? Volta de novo.", dreamy: "De olho fechado, dura um pouquinho mais. Testamos.",
      },
      comments: [
        "ACABOU? eu ainda tava sentando",
        "deixei repetindo faz uma hora. meu irmão já faz a segunda voz",
        "esses segundos moram na minha cabeça e não pagam aluguel",
        "Toco baixo há muitos anos. Já estou tirando isso de ouvido.",
        "coloquei como despertador. acordei antes dele, de tanta vontade",
        "se o trecho é assim, eu preciso me sentar pra ouvir o resto",
        "cantei pra moça da padaria. ela também quer saber como termina",
      ],
    },
    portrait: {
      name: "Retratos", line: "Sete retratos, um para cada integrante.",
      caption: ["Muito prazer. Agora com a luz acesa.", "Sete retratos. O de número oito era o dedo de quem fotografou.", "Agora você já sabe para quem acenar."],
      mood: {
        elegant: "Botão fechado, fita no lugar. Podem entrar.", rebel: "Pode olhar. A gente está olhando de volta.", colorful: "Avisamos o fotógrafo para trazer mais cor. Ele trouxe óculos escuros.", retro: "Para guardar na carteira, como se fazia.", dreamy: "Olhando para longe. O longe acenou primeiro.",
      },
      comments: [
        "a roupa conta uma história e a pose conta outra. tô anotando as duas",
        "vou precisar de sete molduras e de uma parede nova",
        "essa luz parece fim de tarde de sábado",
        "Mostrei para a minha avó. Ela quer saber quem costurou.",
        "escolhi uma favorita. um minuto depois, outra. cheguei em sete",
        "alguém repara nas costuras comigo? tem pista nessas costuras",
      ],
    },
    dance: {
      name: "Dança", line: "Um passo do refrão. Só um.",
      caption: ["Este passo já pode ser seu. O resto vem depois.", "Ensaiado no espelho, aprovado pelo corredor.", "Afaste a cadeira antes de apertar o play."],
      mood: {
        elegant: "Um passo só, do começo ao fim, sem tremer.", rebel: "O chão foi avisado.", colorful: "Funciona na fila, na cozinha e no elevador. No elevador, avise antes.", retro: "Fica melhor de meia, na sala, com o tapete enrolado.", dreamy: "Um passo tão leve que o chão perguntou se já tinha sido.",
      },
      comments: [
        "tentei na cozinha. a cozinha perdeu um copo",
        "é UM passo e eu já preciso de um mapa",
        "meu pai aprendeu antes de mim. agora ele não para",
        "Dou aula de dança. Segunda-feira, a turma inteira vai fazer isto.",
        "até a roupa entra no tempo certo. eu não entro",
        "se isso é um passo, imagina o refrão inteiro",
        "o vizinho de baixo mandou perguntar o nome da música",
      ],
    },
    cover: {
      name: "Capa", line: "A capa do single, inteira.",
      caption: ["A capa. Pode olhar de perto, de longe e outra vez.", "É por esta porta que a música entra.", "Agora só falta apertar o play."],
      mood: {
        elegant: "Endireitamos a moldura quatro vezes. Agora ninguém respira perto.", rebel: "Cole na parede. Com fita, com prego, com vontade.", colorful: "Se a sua parede era cinza, a gente sente muito.", retro: "Cabe na estante, bem entre dois discos da sua mãe.", dreamy: "Encoste o ouvido. Dizem que dá para escutar.",
      },
      comments: [
        "já é o fundo do celular. e do computador. e, se deixarem, da sala",
        "achei três detalhes escondidos. ou eu pisquei três vezes",
        "Já abri espaço na estante. Medi com régua.",
        "a cor, a roupa, a letra do título. quem fez isso dormiu bem",
        "copiei a capa num guardanapo. o guardanapo agora tem moldura",
        "tá. agora eu PRECISO ouvir",
      ],
    },
  },
  mentor: {
    empty: [
      "Sete lugares e nenhuma pressa. Comece pelo que mostra menos.",
      "Teaser é cortina: a gente abre um dedo por vez.",
      "Só vale a partir do primeiro que você colocar. Aí, lugar vazio esfria.",
      "Capa logo no primeiro dia é contar o final do filme na bilheteria.",
    ],
    planned: [
      "Está no papel. Até o dia, dá para trocar tudo de lugar.",
      "Calendário cheio, coração calmo. O meu, pelo menos.",
      "Confira o que ainda falta gravar. Teaser sem material não sai.",
      "Agora a parte difícil: não contar para ninguém na padaria.",
    ],
    running: [
      "Tem gente parada na frente do telão. Contei duas vezes.",
      "O que saiu, saiu. O que falta ainda é seu.",
      "Se cada um mostrar um pouco mais, eles voltam para ver o próximo.",
      "Li os comentários em voz alta para a planta do escritório. Ela cresceu.",
    ],
    over: [
      "Já mostramos o que dava para mostrar. O resto é ao vivo.",
      "O calendário acabou. Guardei os alfinetes numa caixinha.",
      "Agora é a vez de quem espera na calçada. E ensaiar.",
      "Não tem mais nada para colar. Fiquei alisando a parede.",
    ],
  },
};

const en: TeaserCopy = {
  title: "Countdown to the debut", hint: "Show a little more each time. Too much too early spoils it. An empty day cools it.", open: "Open the calendar", place: (d) => (d === 1 ? "1 day to go" : `${d} days to go`), empty: "Nothing yet", suggest: "House suggestion", clear: "Remove", back: "Debut room", today: "Today", posted: "It's out", plan: "Teasers",
  reveal: "How much it shows", revealOf: { 1: "Almost nothing", 2: "A little", 3: "A lot", 4: "Everything" }, rises: "Curiosity went up", flat: "Curiosity stood still", cold: "Empty day: cooled off", hype: (n) => `${signed(n, "en")} Hype`, fans: (n) => (n === 1 ? "+1 fan" : `${signed(n, "en")} fans`),
  needs: { single: "Needs the single", video: "Needs the MV shoot", rehearsal: "Needs a full rehearsal", concept: "Needs a concept" }, notYet: (d) => (d <= 1 ? "The countdown starts tomorrow" : `The countdown starts in ${d} days`), over: "The countdown is over",
  list: {
    silhouette: {
      name: "Silhouette", line: "Seven shadows. Nobody's saying whose.",
      caption: ["Seven. That's all we're allowed to say.", "We're here. Somebody just has to get the lights.", "Recognize anyone? Then you're in on it. Shh."],
      mood: {
        elegant: "Even the shadows have been ironed.", rebel: "The light asked to come in. We're thinking about it.", colorful: "In black, for now. The colors are banging on the door.", retro: "Seven shadows waiting for a mirror ball.", dreamy: "If it feels like a dream, count again. Seven.",
      },
      comments: [
        "counted seven. counted again. seven. will recount over breakfast",
        "turned my screen all the way up. now it's seven slightly lighter shadows",
        "I come from a time when a mystery was a letter with no return address. I approve.",
        "WHAT are they wearing. give me a sleeve. give me one button",
        "my cat sat down in front of the screen so now there are eight",
        "someone tell the crew they left the lights off",
        "my theory is that I have no theory and I'm thrilled about it",
      ],
    },
    letter: {
      name: "Letter", line: "A handwritten note for whoever's waiting.",
      caption: ["We wrote it three times. This is the one with the fewest scribbles.", "Hang on to this one. Someday it'll be the first.", "To everyone waiting: we're counting the days too."],
      mood: {
        elegant: "Good paper, a good pen and all the time in the world.", rebel: "It was supposed to be a warning. It came out as a letter.", colorful: "We had so much more to say. SO much. We ran out of paper.", retro: "This is how it worked before voice messages.", dreamy: "Written past midnight, when words show up in their socks.",
      },
      comments: [
        "printed it and put it on the fridge. mom asked who it's from. great question",
        "this handwriting has a beat. you can sing the whole note, I checked",
        "read it on the bus and missed my stop. worth the walk",
        "I keep letters in a cookie tin. This one goes on top.",
        "looked for a secret code in every line. only found kindness. fine by me",
        "I answered it out loud. I'm home alone",
      ],
    },
    backstage: {
      name: "Backstage", line: "A little piece of the MV shoot, from behind the camera.",
      caption: ["One second before “action.”", "Half the job is lighting. The other half is finding the other shoe.", "Go ahead, look for clues in the back. We never said there were any."],
      mood: {
        elegant: "It took four people to get one ribbon straight. It's straight.", rebel: "They asked for quiet on set. We came close.", colorful: "Someone tried to count the colors in the outfits. They quit at twenty-one.", retro: "Filmed this year. Feels like a tape you found in a closet.", dreamy: "The light came on and we all forgot it was a studio.",
      },
      comments: [
        "zoomed in until it turned into a painting. found nothing. still zooming",
        "I want a teaser that's only the crew carrying cables. I'd watch it all",
        "cameras, lights, costumes. now would somebody tell me what the MV IS",
        "I built stages for years. I know a well-swept floor when I see one.",
        "is that sad-scene lighting or dance-scene lighting? it matters",
        "followed the clue in the background for an hour. it was a tripod",
      ],
    },
    snippet: {
      name: "Snippet", line: "A few seconds of the song. Just enough to get stuck.",
      caption: ["Turn it up first. It goes by fast.", "We stopped right at the best part. Yes, on purpose.", "The rest is locked in a drawer. The drawer is dancing."],
      mood: {
        elegant: "Listen quietly. Then listen again.", rebel: "Warn the neighbors. Or let them find out.", colorful: "Careful. This one bounces around your head all day.", retro: "Did you rewind it? Rewind it again.", dreamy: "It lasts a little longer with your eyes closed. We tested it.",
      },
      comments: [
        "IT'S OVER? I was still sitting down",
        "it's been on repeat for an hour. my brother's doing the harmony now",
        "these seconds live in my head and they don't pay rent",
        "I've played bass for many years. I'm already working this out by ear.",
        "made it my alarm. woke up before it, just from the suspense",
        "if that's a snippet I'm going to need a chair for the rest",
        "sang it to the lady at the bakery. now she needs to know how it ends too",
      ],
    },
    portrait: {
      name: "Portraits", line: "Seven portraits, one for each member.",
      caption: ["Nice to meet you. This time with the lights on.", "Seven portraits. Number eight was the photographer's thumb.", "Now you know who to wave at."],
      mood: {
        elegant: "Buttons done, ribbon straight. Do come in.", rebel: "Go ahead and stare. We're staring back.", colorful: "We told the photographer to bring more color. He brought sunglasses.", retro: "Wallet size, the way it used to be.", dreamy: "Looking somewhere far away. Far away waved first.",
      },
      comments: [
        "the outfit tells one story and the pose tells another. taking notes on both",
        "I'm going to need seven frames and a new wall",
        "this light feels like late afternoon on a Saturday",
        "I showed my grandmother. She'd like to know who did the sewing.",
        "picked a favorite. a minute later, another one. I'm up to seven",
        "can we talk about the stitching? something is going on with that stitching",
      ],
    },
    dance: {
      name: "Dance", line: "One move from the chorus. Only one.",
      caption: ["This move is yours now. The rest comes later.", "Practiced in the mirror, approved by the hallway.", "Move the chair before you press play."],
      mood: {
        elegant: "One move, start to finish, not a wobble.", rebel: "The floor has been warned.", colorful: "Works in lines, kitchens and elevators. In elevators, warn people.", retro: "Best in socks, in the living room, with the rug rolled up.", dreamy: "A step so light the floor asked if we'd started.",
      },
      comments: [
        "tried it in the kitchen. the kitchen is down one glass",
        "it's ONE move and I already need a map",
        "my dad learned it before I did and now he won't stop",
        "I teach dance. On Monday my whole class is doing this.",
        "even the clothes land on the beat. I do not",
        "if that's one move, imagine the whole chorus",
        "my downstairs neighbor would like to know the name of the song",
      ],
    },
    cover: {
      name: "Cover", line: "The cover of the single, all of it.",
      caption: ["The cover. Look at it up close, from far away, then again.", "This is the door the song comes in through.", "All that's missing is somebody pressing play."],
      mood: {
        elegant: "We straightened the frame four times. Nobody breathe near it.", rebel: "Put it on your wall. Tape, nails, whatever it takes.", colorful: "If your wall used to be gray, we're very sorry.", retro: "Fits on the shelf, right between two of your mom's records.", dreamy: "Hold it to your ear. They say you can hear it.",
      },
      comments: [
        "it's on my phone. and my laptop. and, if they let me, the living room",
        "found three hidden details. or I blinked three times",
        "I've already made room on the shelf. I used a ruler.",
        "the color, the clothes, the lettering. whoever made this slept well",
        "copied the cover onto a napkin. the napkin has a frame now",
        "okay now I NEED to hear it",
      ],
    },
  },
  mentor: {
    empty: [
      "Seven days to fill and no rush. Start with the one that shows the least.",
      "A teaser is a curtain. We open it one finger at a time.",
      "It only counts once you place the first one. After that, empty days cool things down.",
      "The cover on day one? That's telling the ending at the ticket booth.",
    ],
    planned: [
      "It's on paper. Until the day comes, you can move everything around.",
      "Full calendar, calm heart. Well, mine is.",
      "Check what still has to be recorded. A teaser with nothing in it doesn't go out.",
      "Now the hard part: not telling anyone at the bakery.",
    ],
    running: [
      "There are people standing in front of the big screen. I counted them twice.",
      "What's out is out. What's left is still yours.",
      "If each one shows a bit more, they'll come back for the next.",
      "I read the comments out loud to the office plant. It grew.",
    ],
    over: [
      "We've shown what we could show. The rest happens live.",
      "The calendar's done. I put the pins away in a little box.",
      "Now it's up to the people on the sidewalk. And to rehearsal.",
      "Nothing left to pin up. I just stood there smoothing the wall.",
    ],
  },
};

export const getTeaserCopy = (locale: Locale): TeaserCopy => (locale === "pt-BR" ? pt : en);

/** The post of a teaser: one of the general captions or the one with the feeling of the concept. The same seed, the same post. */
export function teaserCaption(locale: Locale, teaser: Teaser, concept: Concept | null | undefined, seed: number): string {
  const { caption, mood } = getTeaserCopy(locale).list[teaser], all = concept ? [mood[concept], ...caption] : caption;
  return all[Math.abs(Math.trunc(seed)) % all.length];
}
