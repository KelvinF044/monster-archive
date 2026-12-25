import type { Locale } from "@/lib/i18n/config";

import { REHEARSAL, SHARE_HARMONY, type Concept, type Extra, type Part, type Single, type SingleBudget } from "../debut.ts";
import type { SongStyle } from "../stage/contract.ts";

/**
 * Fase 2, package 1: words of the room of the debut. Songs: debut-songs.ts. News of the day and log: debut-news.ts.
 *
 * In PT the player has no gender; the seven are "integrantes" (EN "members") from here on. The three composers are
 * fictional adults, each with a habit and a way of speaking: Ban Sunok talks low and treats songs like guests, Ma Dori
 * counts everything to eight, Bong Taeri is dry and collects noises.
 * What has to be true: nobody says the name of the group, of a member or of the song; `says.passed` is never sad; the
 * numbers of harmony, Hype and energy come from debut.ts; no text says why the date moved.
 * Sizes: labels up to 24 characters, everything else 90. Lists: 3 to 5 versions, any of them fits.
 */
/** When a composer says something: the demo is playing, it was chosen, or another one was. */
export type DemoMoment = "played" | "chosen" | "passed";
export type DebutCopy = {
  room: {
    open: string; title: string; hint: string;
    /** The four pieces on the wall. */
    pieces: Record<"concept" | "single" | "video" | "date", string>;
    empty: Record<"concept" | "single" | "video", string>;
    /** Pieces of the next packages. */
    soon: string;
    debutIn: (days: number) => string; date: (date: string) => string; moved: string;
    recording: (days: number) => string; ready: string; go: string; change: string;
    /** Han Seol on the state of the room: nothing chosen, concept chosen, recording, ready. */
    mentor: Record<"concept" | "free" | "recording" | "ready", string[]>;
  };
  concept: {
    title: string; hint: string; fit: string; suggested: string; choose: string; chosen: string; fixed: string;
    list: Record<Concept, { name: string; line: string; look: string; fans: string; /** Han Seol when it is chosen. */ mentor: string }>;
  };
  single: {
    title: string; steps: Record<"demo" | "voices" | "budget", string>;
    demoHint: string; voicesHint: string; listen: string; stop: string; next: string; back: string; start: string; poor: string; suggest: string;
    composers: Record<SongStyle, { name: string; role: string; line: string; /** A small thing to see on the card. */ habit: string; /** In their own voice, 3 versions each. */ says: Record<DemoMoment, string[]> }>;
    parts: Record<Part, { name: string; hint: string }>;
    extras: Record<Extra, { name: string; hint: string }>;
    extrasHint: string; seconds: (n: number) => string; fit: string;
    share: Record<Single["share"], { name: string; hint: string }>;
    budget: Record<SingleBudget, { name: string; hint: string }>; days: (n: number) => string; points: (n: number) => string;
    bSide: (title: string) => string;
  };
  rehearsal: {
    title: string; hint: string; go: string; again: string; gain: string; wait: (days: number) => string; tired: string; away: (names: string) => string;
    result: string; best: string; lines: Record<"low" | "mid" | "high", string[]>; done: string;
  };
};

const pt: DebutCopy = {
  room: {
    open: "Sala do debut", title: "Sala do debut", hint: "Quatro peças na parede. Cada uma acende quando fica pronta.",
    pieces: { concept: "Conceito", single: "Single", video: "MV", date: "Data" },
    empty: { concept: "Quem são vocês no palco?", single: "A parede quer uma música", video: "Ninguém gritou “ação”" }, soon: "Em breve",
    debutIn: (d) => (d <= 0 ? "É hoje" : d === 1 ? "Falta 1 dia" : `Faltam ${d} dias`), date: (d) => `Debut em ${d}`, moved: "A data mudou. O que já está pronto continua pronto.",
    recording: (d) => (d <= 1 ? "Fica pronto amanhã" : `Fica pronto em ${d} dias`), ready: "Gravado", go: "Abrir", change: "Mudar",
    mentor: {
      concept: [
        "Antes da música vem outra pergunta: quem entra quando a luz acende?",
        "Me deram uma parede em branco. Limpei duas vezes. Agora é com vocês.",
        "Escolham uma roupa em que dê para ser vocês. E correr.",
        "Parede vazia não me assusta. Parede enfeitada às pressas, sim.",
      ],
      free: [
        "Já sei a cara do grupo. Agora quero ouvir a voz.",
        "Tem três pessoas no corredor, cada uma com uma demo e muita opinião.",
        "Música de debut a gente canta para sempre. Escolham uma que aguente.",
        "Se vocês saírem da sala cantando uma delas, a escolha já foi feita.",
      ],
      recording: [
        "Luz vermelha acesa. O prédio inteiro anda na ponta do pé.",
        "Fui só entregar água no estúdio. Fiquei uma hora do lado de fora do vidro.",
        "Gravação não se apressa. Eu tentei uma vez. Gravei um soluço.",
        "Pendurei um “silêncio” na porta. O bilhete range. Já troquei a fita.",
        "Para filmar o MV basta a guia. A câmera não precisa esperar a gravação acabar.",
      ],
      ready: [
        "Está pronto. Ouvi três vezes no carro, com o motor desligado.",
        "A voz já sabe. Agora falta contar para os pés.",
        "Sete vozes, uma música. Falta um palco vazio e tênis confortável.",
        "A capa está na parede. Endireitei quatro vezes. Não estava torta.",
      ],
    },
  },
  concept: {
    title: "Conceito", hint: "A cara do grupo no palco e na capa. Dá para mudar até a gravação começar.", fit: "Encaixe com as sete", suggested: "A cara delas", choose: "É esse!", chosen: "Escolhido",
    fixed: "A gravação começou com este conceito. Agora ele fica.",
    list: {
      elegant: {
        name: "Elegante", line: "Queixo alto, passo firme e nenhuma pressa.", look: "Jaqueta branca de corte militar, botões prateados e fita preta.",
        fans: "Esperam pose de capa e uma voz que cale o salão. Pede visual e vocal.", mentor: "Vou passar tudo a ferro, duas vezes. Ninguém senta até o palco.",
      },
      rebel: {
        name: "Rebelde", line: "Ninguém pediu licença. Ninguém vai pedir desculpa.", look: "Jaqueta preta de zíper, tiras vermelhas e tachinhas.",
        fans: "Esperam verso afiado e olho no olho com a câmera. Pede rap e carisma.", mentor: "Ainda tenho uma jaqueta dessas. Quem desistiu foi o zíper.",
      },
      colorful: {
        name: "Colorido", line: "Três cores por pessoa e volume no máximo.", look: "Jaqueta bomber rosa, amarela e azul, com estrela e coração.",
        fans: "Esperam bagunça boa e um passo para copiar. Pede variedades e dança.", mentor: "Já perdi gente em estação de metrô. Com essa jaqueta, nunca mais.",
      },
      retro: {
        name: "Retrô", line: "Um globo de espelho e saudade emprestada.", look: "Jaqueta esportiva laranja e vinho sobre gola alta creme.",
        fans: "Esperam pista cheia e refrão para cantar junto. Pede dança e vocal.", mentor: "Para vocês é retrô. No meu armário, é a prateleira do meio.",
      },
      dreamy: {
        name: "Sonhador", line: "Cabeça na nuvem, dois pés na marca do chão.", look: "Blusa de babados lilás e azul-céu, salpicada de estrelinhas.",
        fans: "Esperam nota comprida e um olhar que fica. Pede vocal e carisma.", mentor: "Bonito. Podem flutuar à vontade, desde que seja no tempo da música.",
      },
    },
  },
  single: {
    title: "Single de debut", steps: { demo: "Demo", voices: "Quem canta o quê", budget: "Gravação" },
    demoHint: "Três pessoas, três demos para o conceito de vocês. Ouvir não custa nada.", voicesHint: "Sete partes, uma para cada integrante. Quanto melhor o encaixe, melhor a nota.",
    listen: "Ouvir", stop: "Parar", next: "Continuar", back: "Voltar", start: "Começar a gravar", poor: "Falta dinheiro no caixa", suggest: "Sugestão da casa",
    composers: {
      ballad: {
        name: "Ban Sunok", role: "Balada", line: "Escreve a lápis, na janela, e no dia seguinte apaga metade das notas.", habit: "Apaga a luz antes de tocar a demo.",
        says: {
          played: ["Espera. Esse silêncio do começo também é música.", "Fiz de madrugada. Escutem como se fosse.", "Se alguém respirar fundo no refrão, eu acertei."],
          chosen: ["Obrigada. Agora eu vou ali no corredor, chorar por quatro compassos.", "Vou apontar os lápis. Todos.", "Cuidem bem dela. Ela acorda com barulho."],
          passed: ["Tudo bem. Música boa sabe esperar na gaveta.", "Vai voltar para o envelope. O envelope já é dela.", "Escolheram bem. Eu também fechei o olho naquela."],
        },
      },
      dance: {
        name: "Ma Dori", role: "Dance", line: "Conta tudo até oito: degrau, gole de chá, fila de banco.", habit: "Testa o refrão dançando na fila da padaria.",
        says: {
          played: ["Cinco, seis, sete e... sentiu o joelho? Ele já decidiu!", "Espera o refrão. Espera. ESPERA. Agora!", "Dancei isso na padaria. A fila veio junto."],
          chosen: ["OITO! Quer dizer, SIM! Cinco, seis, sete, SIM!", "Já tem passo. Tem três. O porteiro está ensaiando o segundo.", "Vou ligar para a minha mãe. Ela atende no oito."],
          passed: ["Sem drama! Cinco, seis, sete, próxima!", "Guardo para a festa. Vai ter festa, né? Eu levo a música.", "A outra é ótima. O meu pé esquerdo já me traiu com ela."],
        },
      },
      hiphop: {
        name: "Bong Taeri", role: "Hip-hop", line: "Anda com um gravador no bolso e faz bateria com barulho de porta.", habit: "Pergunta “ouviu isso?” e grava antes da resposta.",
        says: {
          played: ["Esse bumbo é a porta da sala de vocês. De nada.", "Ouviu o estalo? É um guarda-chuva. Dos baratos.", "Tem um grilo no segundo verso. Contratado."],
          chosen: ["Fechou. Preciso de sete palmas e uma tampa de panela.", "Gostei desse silêncio que vocês fizeram. Gravei.", "Esta é a minha cara de feliz. Podem conferir."],
          passed: ["Justo. Posso ficar com o barulho desta cadeira?", "Tranquilo. O grilo entende.", "A outra tem um bumbo honesto. Respeito bumbo honesto."],
        },
      },
    },
    parts: {
      opening: { name: "Abertura", hint: "A primeira voz da noite. Pede visual e um pouco de carisma." },
      verse: { name: "Verso", hint: "Conta a história antes do barulho. Pede vocal e um pouco de variedades." },
      rap: { name: "Rap", hint: "Quatro linhas sem tropeçar em nenhuma. Pede rap e um pouco de carisma." },
      pre: { name: "Pré-refrão", hint: "O último degrau antes do refrão. Pede vocal e um pouco de dança." },
      chorus: { name: "Refrão", hint: "O que a calçada vai cantar amanhã. Pede vocal e um pouco de carisma." },
      bridge: { name: "Ponte", hint: "A luz baixa e todo mundo escuta. Pede vocal e um pouco de visual." },
      killing: { name: "Killing part", hint: "Uma frase, um passo, mil prints. Pede carisma e um pouco de dança." },
    },
    extras: {
      echo: { name: "Eco do verso", hint: "Repete baixinho o fim do verso, como quem concorda." },
      harmony: { name: "Voz do refrão", hint: "Canta por baixo do refrão. Só se nota quando falta." },
      final: { name: "Última frase", hint: "A última voz antes de a luz apagar." },
    },
    extrasHint: "Três vozes a mais, para quem você quiser: equilibrar o tempo ou dar destaque.", seconds: (n) => `${n} s`, fit: "Encaixe das vozes",
    share: {
      even: { name: "Bem dividido", hint: `Todo mundo canta quase o mesmo tempo. +${SHARE_HARMONY} de harmonia quando a gravação começar.` },
      normal: { name: "Umas mais, outras menos", hint: "Diferença pequena entre a que mais canta e a que menos canta. A harmonia não muda." },
      star: { name: "Uma em destaque", hint: "Uma voz aparece bem mais do que as outras. A harmonia não muda." },
    },
    budget: {
      simple: { name: "Simples", hint: "Um microfone bom, sete vozes e mais nada. O mais barato e o mais rápido." },
      full: { name: "Completo", hint: "Violinos de verdade e tempo para errar. Dá um empurrão na nota do palco." },
      grand: { name: "Grandioso", hint: "Coral, orquestra e o dobro de café. O maior empurrão na nota, e o mais caro." },
    },
    days: (n) => (n === 1 ? "1 dia" : `${n} dias`), points: (n) => (n > 0 ? `+${n} na nota do palco` : "Sem extra na nota"), bSide: (t) => `Lado B: ${t}`,
  },
  rehearsal: {
    title: "Ensaio geral", hint: "As sete no palco vazio, com o single inteiro. Repetir por diversão é livre.", go: "Subir ao palco", again: "Ensaiar de novo",
    gain: `Este conta: +${REHEARSAL.harmony} de harmonia, +${REHEARSAL.hype} de Expectativa e −${REHEARSAL.energy} de energia para cada uma.`,
    wait: (d) => (d <= 1 ? "O próximo que conta é amanhã. Hoje é só por diversão." : `O próximo que conta é em ${d} dias. Até lá, é só por diversão.`),
    tired: "Tem gente quase sem energia. Um dia de descanso e o palco continua aqui.", away: (n) => `Ainda no trabalho: ${n}.`, result: "Como foi o ensaio", best: "Melhor ensaio",
    lines: {
      low: [
        "Hoje quem ganhou foi o palco. Amanhã a gente pede revanche.",
        "Teve esbarrão e teve risada. O esbarrão a gente conserta.",
        "Todo grupo tem um ensaio assim. Os bons têm vários.",
        "O palco é novo para os pés também. De novo, do começo.",
      ],
      mid: [
        "Está nascendo. Ainda tem cara de amassado, mas está nascendo.",
        "Nas trocas do meio, vocês já se acham sem olhar. Guardem isso.",
        "O refrão já mora aqui. Falta o resto trazer a mala.",
        "Vi sete pessoas e, por uns segundos, um grupo. Quero mais segundos.",
      ],
      high: [
        "Esqueci de anotar. O caderno está em branco, e eu estou ótima.",
        "Se a noite do debut for assim, vou precisar de um lenço maior.",
        "As cadeiras estavam vazias. Eu juro que uma delas aplaudiu.",
        "É isso. Agora guardem no corpo e vão jantar.",
      ],
    },
    done: "Voltar à sala",
  },
};

const en: DebutCopy = {
  room: {
    open: "Debut room", title: "The debut room", hint: "Four pieces on the wall. Each one lights up when it's ready.",
    pieces: { concept: "Concept", single: "Single", video: "MV", date: "Date" },
    empty: { concept: "Who are you on stage?", single: "The wall wants a song", video: "No one's yelled “action”" }, soon: "Coming soon",
    debutIn: (d) => (d <= 0 ? "It's today" : d === 1 ? "1 day to go" : `${d} days to go`), date: (d) => `Debut on ${d}`, moved: "The date moved. Everything that's ready stays ready.",
    recording: (d) => (d <= 1 ? "Ready tomorrow" : `Ready in ${d} days`), ready: "Recorded", go: "Open", change: "Change",
    mentor: {
      concept: [
        "Before the song there's another question: who walks in when the lights come on?",
        "They gave me a blank wall. I cleaned it twice. The rest is up to you.",
        "Pick clothes you can be yourselves in. And run in.",
        "An empty wall doesn't scare me. A wall decorated in a hurry does.",
      ],
      free: [
        "I know what the group looks like. Now I want to hear it.",
        "There are three people in the hallway, each with a demo and a lot of opinions.",
        "You'll be singing your debut song forever. Pick one that can take it.",
        "If you walk out humming one of them, you've already chosen.",
      ],
      recording: [
        "The red light is on. The whole building is on tiptoe.",
        "I only went in to drop off some water. I stood at the glass for an hour.",
        "You can't rush a recording. I tried once. I recorded a hiccup.",
        "I hung a “quiet, please” on the studio door. The door is the loud one.",
        "You can shoot the MV over the guide track. The camera doesn't have to wait for us.",
      ],
      ready: [
        "It's done. I played it three times in the car with the engine off.",
        "The voices know it. Now somebody has to tell the feet.",
        "Seven voices, one song. All you need is an empty stage and good shoes.",
        "The cover is on the wall. I straightened it four times. It was never crooked.",
      ],
    },
  },
  concept: {
    title: "Concept", hint: "The face of the group on stage and on the cover. Yours to change until recording starts.", fit: "Fit with the seven", suggested: "So them", choose: "This one!", chosen: "Chosen",
    fixed: "The recording started with this concept, so it stays.",
    list: {
      elegant: {
        name: "Elegant", line: "Chin up, steady step, no hurry at all.", look: "White military-style jacket, silver buttons and a black ribbon.",
        fans: "They expect cover poses and a voice that hushes the hall. Visual and vocal.", mentor: "I'm ironing everything. Twice. Nobody sits down until the stage.",
      },
      rebel: {
        name: "Rebel", line: "Nobody asked permission. Nobody's going to say sorry.", look: "Black zipped jacket with red straps and studs.",
        fans: "They expect sharp verses and a stare right down the lens. Rap and charisma.", mentor: "I still own a jacket like that. It was the zipper that gave up.",
      },
      colorful: {
        name: "Colorful", line: "Three colors each, volume all the way up.", look: "Pink, yellow and blue bomber with a star and a heart.",
        fans: "They expect happy chaos and a move to copy. Variety and dance.", mentor: "I've lost people in subway stations before. In that jacket? Never again.",
      },
      retro: {
        name: "Retro", line: "A mirror ball and somebody else's memories.", look: "Orange and burgundy track jacket over a cream turtleneck.",
        fans: "They expect a full dance floor and a chorus to shout. Dance and vocal.", mentor: "To you it's retro. In my closet it's the middle shelf.",
      },
      dreamy: {
        name: "Dreamy", line: "Head in the clouds, both feet on the mark.", look: "Lavender and sky blue ruffled blouse, dotted with small stars.",
        fans: "They expect long notes and a look that lingers. Vocal and charisma.", mentor: "Lovely. Float all you want, as long as you float on the beat.",
      },
    },
  },
  single: {
    title: "Debut single", steps: { demo: "Demo", voices: "Who sings what", budget: "Recording" },
    demoHint: "Three people, three demos for your concept. Listening is free.", voicesHint: "Seven parts, one for each member. The better the fit, the better the score.",
    listen: "Listen", stop: "Stop", next: "Continue", back: "Back", start: "Start recording", poor: "Not enough cash", suggest: "House suggestion",
    composers: {
      ballad: {
        name: "Ban Sunok", role: "Ballad", line: "Writes in pencil by the window and erases half the notes the next day.", habit: "Turns off the lights before playing a demo.",
        says: {
          played: ["Wait. The silence at the start is part of it.", "I wrote it at three in the morning. Listen like it's three in the morning.", "If anyone sighs at the chorus, I did my job."],
          chosen: ["Thank you. I'll be in the hallway, crying for exactly four bars.", "I'm going to sharpen my pencils. All of them.", "Be gentle with her. She wakes up easily."],
          passed: ["That's all right. A good song knows how to wait in a drawer.", "Back in the envelope she goes. It has her name on it.", "Good choice. I closed my eyes for that one too."],
        },
      },
      dance: {
        name: "Ma Dori", role: "Dance", line: "Counts everything to eight: stairs, sips of tea, the line at the bank.", habit: "Tests every chorus by dancing in line at the bakery.",
        says: {
          played: ["Five, six, seven and... feel that knee? It's made up its mind!", "Wait for the chorus. Wait. WAIT. Now!", "I danced to this at the bakery. The line joined in."],
          chosen: ["EIGHT! I mean, YES! Five, six, seven, YES!", "It has a move already. It has three. The doorman's practicing number two.", "I'm calling my mom. She picks up on eight."],
          passed: ["No drama! Five, six, seven, next!", "I'll save it for the party. There's a party, right? I'm bringing music.", "The other one's great. My left foot has already betrayed me for it."],
        },
      },
      hiphop: {
        name: "Bong Taeri", role: "Hip-hop", line: "Keeps a recorder in one pocket and builds drums out of slamming doors.", habit: "Asks “did you hear that?” and records before you answer.",
        says: {
          played: ["That kick drum is your practice room door. You're welcome.", "Hear that snap? It's an umbrella. A cheap one.", "There's a cricket in verse two. He's hired."],
          chosen: ["Deal. I'll need seven claps and the lid of a pot.", "I liked that silence you just made. I recorded it.", "This is my happy face. Feel free to check."],
          passed: ["Fair. Can I keep the squeak of this chair?", "No problem. The cricket understands.", "The other one has an honest kick drum. I respect an honest kick drum."],
        },
      },
    },
    parts: {
      opening: { name: "Opening", hint: "The first voice of the night. Asks for visual and a little charisma." },
      verse: { name: "Verse", hint: "Tells the story before it gets loud. Asks for vocal and a little variety." },
      rap: { name: "Rap", hint: "Four lines and no tripping. Asks for rap and a little charisma." },
      pre: { name: "Pre-chorus", hint: "The last stair before the chorus. Asks for vocal and a little dance." },
      chorus: { name: "Chorus", hint: "What the sidewalk will sing tomorrow. Asks for vocal and a little charisma." },
      bridge: { name: "Bridge", hint: "The lights go low and everyone listens. Asks for vocal and a little visual." },
      killing: { name: "Killing part", hint: "One line, one move, a thousand screenshots. Asks for charisma and a little dance." },
    },
    extras: {
      echo: { name: "Verse echo", hint: "Softly repeats the end of the verse, like a friend nodding." },
      harmony: { name: "Chorus harmony", hint: "Sings under the chorus. You only notice it when it's gone." },
      final: { name: "Last line", hint: "The last voice before the lights go out." },
    },
    extrasHint: "Three more voices for anyone you like: even out the time, or push one of them forward.", seconds: (n) => `${n} s`, fit: "Fit of the voices",
    share: {
      even: { name: "Evenly shared", hint: `Everyone sings for about the same time. +${SHARE_HARMONY} harmony when recording starts.` },
      normal: { name: "Give and take", hint: "Some sing a little more, some a little less. Harmony stays the same." },
      star: { name: "One stands out", hint: "One voice is heard much more than the others. Harmony stays the same." },
    },
    budget: {
      simple: { name: "Simple", hint: "One good microphone, seven voices, nothing else. The cheapest and the fastest." },
      full: { name: "Full", hint: "Real violins and time to get it wrong first. Gives the stage score a push." },
      grand: { name: "Grand", hint: "A choir, an orchestra, twice the coffee. The biggest push to the score, and the priciest." },
    },
    days: (n) => (n === 1 ? "1 day" : `${n} days`), points: (n) => (n > 0 ? `+${n} on the stage score` : "No extra points"), bSide: (t) => `B-side: ${t}`,
  },
  rehearsal: {
    title: "Full rehearsal", hint: "All seven on an empty stage, with the whole single. Replay it for fun anytime.", go: "Go on stage", again: "Rehearse again",
    gain: `This one counts: +${REHEARSAL.harmony} harmony, +${REHEARSAL.hype} Hype and −${REHEARSAL.energy} energy for each member.`,
    wait: (d) => (d <= 1 ? "The next one that counts is tomorrow. Today is just for fun." : `The next one that counts is in ${d} days. Until then it's just for fun.`),
    tired: "Somebody's almost out of energy. Rest for a day. The stage isn't going anywhere.", away: (n) => `Still at work: ${n}.`, result: "How it went", best: "Best rehearsal",
    lines: {
      low: [
        "The stage won today. Tomorrow we ask for a rematch.",
        "There was bumping and there was laughing. The bumping we can fix.",
        "Every group has a rehearsal like this. The good ones have several.",
        "The stage is new to your feet too. Again, from the top.",
      ],
      mid: [
        "It's being born. A bit wrinkled, but it's being born.",
        "You're finding each other in the changes without looking. Keep that.",
        "The chorus lives here now. The rest still has to unpack.",
        "I saw seven people and, for a few seconds, one group. I want more seconds.",
      ],
      high: [
        "I forgot to take notes. The page is blank and I feel wonderful.",
        "If debut night looks like this, I'll need a bigger handkerchief.",
        "Those seats were empty. I swear one of them clapped.",
        "That's it. Now keep it in your bones and go have dinner.",
      ],
    },
    done: "Back to the room",
  },
};

export const getDebutCopy = (locale: Locale): DebutCopy => (locale === "pt-BR" ? pt : en);
