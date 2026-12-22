import type { Locale } from "@/lib/i18n/config";

import type { Rank, Trait } from "../engine";
import type { Judgement, SectionId, SongStyle, StageLevel, StageMode, Venue } from "./contract";

/**
 * TEMPORARY. The first part is a snapshot of the story team's stage-copy.ts (their draft of 22 Dec 2026),
 * with the same names and shape, so the screens can be built and tried before it lands. To swap:
 * import getStageCopy, songCard, accuracyBand, trainingBand and COMBO_STEPS from "./stage-copy".
 * Only the last part (getStageExtraCopy) is new: words the screens needed and stage-copy.ts does not have.
 *
 * "{n}" is the trainee with the killing part.
 */

export type AccuracyBand = "flawless" | "great" | "good" | "rough" | "lost";
export type TrainingBand = "high" | "mid" | "low";

/** Auto mode has a fixed 0.5 and its own line (result.autoLine): do not use the bands for it. */
export function accuracyBand(accuracy: number): AccuracyBand {
  if (accuracy >= 0.95) return "flawless";
  if (accuracy >= 0.8) return "great";
  if (accuracy >= 0.6) return "good";
  if (accuracy >= 0.35) return "rough";
  return "lost";
}

/** Same cut-offs as the grades: A or better, B/C, D. */
export function trainingBand(training: number): TrainingBand {
  return training >= 54 ? "high" : training >= 30 ? "mid" : "low";
}

/** Combo sizes that get a callout, in order. Texts in StageCopy.play.combo (same positions). */
export const COMBO_STEPS = [10, 25, 50, 75, 100, 150] as const;

type Three = [string, string, string];
type Two = [string, string];
/** Who says it, what she or he says. */
type PasserBy = [string, string];
type SongCard = { title: string; line: string };

export type StageCopy = {
  screens: { start: string; howTo: string; play: string; pause: string; result: string; street: string };
  venues: Record<Venue, string>;
  start: {
    title: string;
    song: string;
    performers: string;
    levelTitle: string;
    level: Record<StageLevel, { name: string; hint: string }>;
    modeTitle: string;
    mode: Record<StageMode, { name: string; hint: string }>;
    killingTitle: string;
    killingHint: string;
    killingPick: string;
    killingPicked: (name: string) => string;
    soundTitle: string;
    soundHint: string;
    offsetTitle: string;
    offsetHint: string;
    offsetEarlier: string;
    offsetLater: string;
    offsetReset: string;
    offsetValue: (ms: number) => string;
    go: string;
    back: string;
    ready: string;
  };
  howTo: { title: string; touch: Three; keyboard: Three; gotIt: string };
  play: {
    judgement: Record<Judgement, string>;
    /** Extra words: a hold kept to the end and the star of the killing part. */
    held: string;
    star: string;
    comboLabel: string;
    combo: [string, string, string, string, string, string];
    comboLost: string;
    section: Record<SectionId, string>;
    autoBadge: string;
  };
  pause: { title: string; text: string; resume: string; restart: string; auto: string; autoHint: string; backIn: (seconds: number) => string };
  result: {
    title: string;
    training: string;
    trainingHint: string;
    trainingLine: Record<TrainingBand, string>;
    performance: string;
    performanceHint: string;
    performanceLine: Record<AccuracyBand, string>;
    autoLine: string;
    accuracy: string;
    maxCombo: string;
    noMiss: string;
    final: string;
    again: string;
  };
  mentorBefore: Record<SongStyle, Two>;
  mentorAfter: Record<Rank, Two>;
  /** Said by the trainee with the killing part when the song ends. Works with any grade. */
  killingReaction: Record<Trait, Three>;
  street: {
    name: string;
    description: string;
    card: { who: string; gain: string; cost: string; button: string };
    locked: (daysLeft: number) => string;
    wait: (daysLeft: number) => string;
    available: string;
    tooTired: string;
    pick: string;
    result: Record<Rank, string>;
    passersBy: Record<Rank, [PasserBy, PasserBy, PasserBy]>;
    log: (grade: string, fans: number) => string;
  };
  songs: Record<SongStyle, [SongCard, SongCard, SongCard, SongCard]>;
};

const pt: StageCopy = {
  screens: { start: "Antes do show", howTo: "Como jogar", play: "No palco", pause: "Pausa", result: "Depois do show", street: "Palco de rua" },
  venues: { street: "Calçadão de Hongdae", showcase: "Showcase no estúdio", hall: "Salão de avaliação" },
  start: {
    title: "O Palco",
    song: "Música",
    performers: "Quem sobe",
    levelTitle: "Nível",
    level: {
      easy: { name: "Tranquilo", hint: "Menos notas. Ótimo para o primeiro palco." },
      normal: { name: "Normal", hint: "Todas as notas da música. Mãos à obra." },
    },
    modeTitle: "Quem comanda",
    mode: {
      play: { name: "Eu jogo", hint: "Você marca o ritmo. Pode render mais, ou menos, que o automático." },
      auto: { name: "Automático", hint: "Você só assiste. O treino decide e não tem surpresa." },
    },
    killingTitle: "Killing part",
    killingHint: "É o pedacinho da música que gruda na cabeça de todo mundo. Só uma trainee fica com ele.",
    killingPick: "De quem é a killing part?",
    killingPicked: (name) => `A killing part é de ${name}`,
    soundTitle: "Ligue o som",
    soundHint: "Dá para jogar sem som, mas a música foi feita para este palco.",
    offsetTitle: "Ajuste do fone",
    offsetHint: "Fone Bluetooth atrasa o som. Se a nota chega antes da batida, toque em “Notas depois”.",
    offsetEarlier: "Notas antes",
    offsetLater: "Notas depois",
    offsetReset: "Zerar ajuste",
    offsetValue: (ms) => (ms === 0 ? "Sem ajuste" : `${ms > 0 ? "+" : "−"}${Math.abs(ms)} ms`),
    go: "Subir ao palco",
    back: "Voltar",
    ready: "Respira...",
  },
  howTo: {
    title: "Como jogar",
    touch: [
      "Cada faixa é de uma trainee. As notas descem até a luz dela.",
      "Toque na faixa quando a nota chegar na luz. Se for comprida, segure.",
      "A estrela é a killing part. Acertou, a plateia vem junto.",
    ],
    keyboard: [
      "Cada faixa é de uma trainee: teclas A, S, D ou as setas ← ↓ →.",
      "Aperte quando a nota chegar na luz. Se for comprida, segure a tecla.",
      "A estrela é a killing part. Acertou, a plateia vem junto.",
    ],
    gotIt: "Entendi",
  },
  play: {
    judgement: { perfect: "Brilhou!", good: "No tempo!", miss: "Escapou" },
    held: "Segurou!",
    star: "É dela!",
    comboLabel: "Sequência",
    combo: ["Pegou o ritmo!", "A plateia acordou!", "Tá todo mundo pulando!", "Ninguém pisca!", "Cem sem errar!", "Isso vai virar lenda!"],
    comboLost: "Respira e volta!",
    section: { intro: "Luzes...", verse: "Segue a voz", pre: "Tá chegando...", chorus: "Refrão!", killing: "Agora é a {n}!", outro: "Pose final!" },
    autoBadge: "Automático",
  },
  pause: {
    title: "Pausa",
    text: "Bebe uma água. A plateia não vai a lugar nenhum.",
    resume: "Voltar ao palco",
    restart: "Começar de novo",
    auto: "Seguir no automático",
    autoHint: "Elas terminam a música sem você. Conta como apresentação automática.",
    backIn: (seconds) => `Voltando em ${seconds}`,
  },
  result: {
    title: "Como foi o palco",
    training: "Treino",
    trainingHint: "Atributos, energia, humor e harmonia de quem subiu.",
    trainingLine: {
      high: "Elas chegaram prontas. Dava pra ver no primeiro passo.",
      mid: "A base está aí. Mais umas semanas de treino e isso cresce.",
      low: "Faltou ensaio. Aqui é o treino que muda o jogo.",
    },
    performance: "Apresentação",
    performanceHint: "O seu ritmo durante a música.",
    performanceLine: {
      flawless: "Você e a música viraram uma coisa só.",
      great: "Ritmo firme do começo ao fim. A plateia sentiu.",
      good: "Uns tropeços, muito coração. O palco foi de vocês.",
      rough: "A música correu na frente às vezes. O treino delas segurou.",
      lost: "Hoje o ritmo fugiu. Elas sorriram e foram até o fim.",
    },
    autoLine: "No automático, a nota vem quase toda do treino.",
    accuracy: "Precisão",
    maxCombo: "Maior sequência",
    noMiss: "Nenhuma nota escapou!",
    final: "Nota do palco",
    again: "Ensaiar de novo",
  },
  mentorBefore: {
    ballad: [
      "Balada não tem onde se esconder. Canta como quem conta um segredo.",
      "Não tenham medo do silêncio entre uma frase e outra. É ali que a plateia chora.",
    ],
    dance: [
      "Se errar um passo, erra sorrindo. O público acompanha o rosto, não o pé.",
      "O refrão é a parte que eles vão imitar no espelho. Façam valer.",
    ],
    hiphop: [
      "Não corram atrás da batida. Deixem a batida vir atrás de vocês.",
      "Queixo erguido, joelho solto. O resto vocês já treinaram.",
    ],
  },
  mentorAfter: {
    SS: ["Tantos anos de música e eu ainda me arrepio. Obrigada por hoje.", "Guardem este dia. Vocês vão contar essa história pra muita gente."],
    S: ["Eu estava na coxia de braços cruzados. Quando vi, estava dançando.", "Isso não foi sorte. Foi cada ensaio que vocês quiseram faltar e não faltaram."],
    A: ["Firme e bonito. Agora vocês sabem do que são capazes, e não tem volta.", "Gostei muito. E o melhor é que eu ainda vi espaço pra crescer."],
    B: ["Bom palco. Teve uma hora em que vocês pararam de pensar e só foram. Quero mais disso.", "Metade foi ensaio, metade foi vontade. A conta fechou."],
    C: ["Tremeu um pouco, mas ninguém largou o microfone. Isso conta.", "Vocês desceram com cara de quem quer voltar. É esse o sinal que eu procuro."],
    D: ["Meu primeiro palco foi pior, e eu tinha uma banda inteira. Amanhã, nove horas, com calma.", "Doeu? Que bom, é porque importa. Hoje tem sopa quente, amanhã tem ensaio."],
  },
  killingReaction: {
    hardworking: [
      "Ensaiei esses quatro segundos umas duzentas vezes. No palco pareceu um só.",
      "Fiz do jeito que ensaiei no banho, no ônibus e na fila do mercado!",
      "Já anotei três coisas pra próxima. Posso usar a sala mais tarde?",
    ],
    lazy: [
      "Quatro segundos de trabalho e a plateia toda olhando. Adorei esse horário.",
      "Deu tudo de mim. Agora alguém me carrega?",
      "Se a killing part for sempre minha, eu até acordo mais cedo. Um pouco.",
    ],
    shy: [
      "Olhei pra testa de um moço o tempo todo. Funcionou, né?",
      "Minhas mãos estão geladas. Mas eu olhei pra frente. Você viu?",
      "Todo mundo olhou pra mim e... o chão não abriu. Que bom.",
    ],
    competitive: [
      "Viu a primeira fila? Eles só vão lembrar da minha parte.",
      "Quem disse que eu não ia dar conta? Ninguém? Bom, eu queria responder mesmo assim.",
      "Na próxima eu quero a killing part e o começo. E o final também.",
    ],
    cheerful: [
      "Tinha uma menininha imitando a gente lá na frente! Ganhei o dia!",
      "Pisquei pra plateia e um senhor piscou de volta!",
      "De novo, de novo! Vamos cantar no carro, no caminho de casa?",
    ],
    perfectionist: [
      "Entrei um tiquinho antes. Ninguém percebeu. Eu percebi.",
      "O gesto da mão foi bom. O da outra mão, conversamos amanhã.",
      "Pode me mandar o vídeo? É só pra ver a minha parte. Umas vinte vezes.",
    ],
    natural: [
      "Acabou? Achei que a gente estava só começando.",
      "Nem lembro o que eu fiz. A luz acendeu e eu fui.",
      "A câmera estava ali, eu estava aqui. Foi uma conversa boa.",
    ],
    sensitive: [
      "Na minha parte ficou tudo quieto. Quase esqueci de cantar de tão bonito.",
      "Uma moça estava com os olhos cheios d’água. Foi por causa da gente?",
      "Meu coração ainda está no refrão. Me dá um minutinho?",
    ],
  },
  street: {
    name: "Palco de rua",
    description: "Uma caixa de som, um pedaço de calçada em Hongdae e quem estiver passando. É aqui que o nervosismo aprende a dançar.",
    card: { who: "De 1 a 3 trainees", gain: "Alguns fãs e experiência de palco", cost: "Gasta energia de quem for", button: "Ir para a rua" },
    locked: (daysLeft) => (daysLeft === 1 ? "Abre amanhã" : `Abre em ${daysLeft} dias`),
    wait: (daysLeft) => (daysLeft === 1 ? "A vaga na calçada volta amanhã" : `A vaga na calçada volta em ${daysLeft} dias`),
    available: "A calçada é nossa hoje!",
    tooTired: "Cansada demais para cantar na rua",
    pick: "Quem vai para a rua?",
    result: {
      SS: "A roda fechou a calçada. Um guarda veio reclamar e ficou para o bis.",
      S: "Quem ia pegar o metrô perdeu o trem. Ninguém reclamou.",
      A: "Uma roda de gente, palmas no tempo e pedidos de “mais uma”.",
      B: "Umas trinta pessoas pararam. Metade ficou até o fim.",
      C: "Pouca gente parou, mas quem parou bateu palma de verdade.",
      D: "Ventou, a caixa de som chiou e um cachorro latiu no refrão. Elas foram até o fim.",
    },
    passersBy: {
      SS: [
        ["Estudante de mochila", "Perdi a aula. Valeu a pena. Qual é o nome delas?"],
        ["Moço da barraca de tteokbokki", "Hoje é por conta da casa. Cantem mais uma!"],
        ["Turista", "Atravessei o mundo por um show e achei outro na calçada."],
      ],
      S: [
        ["Moça de fone", "Tirei o fone pra ouvir. Eu nunca tiro o fone."],
        ["Casal de cachecol", "A gente ia jantar. O jantar pode esperar."],
        ["Entregador", "O pedido vai chegar frio. Vou dizer que foi por arte."],
      ],
      A: [
        ["Menina com a mãe", "Mãe, eu quero cantar igual àquela ali!"],
        ["Rapaz de skate", "Caí olhando pra elas. Podem continuar."],
        ["Senhora com sacolas", "Voz boa. Minha neta ia gostar, vou filmar."],
      ],
      B: [
        ["Universitária", "Parei pra amarrar o tênis e fiquei até o fim."],
        ["Moço de terno", "Essa música ficou na minha cabeça. A reunião que lute."],
        ["Dono da banca", "Voltem na sexta. Sexta tem mais gente."],
      ],
      C: [
        ["Vovô no banco", "No refrão melhorou bastante. Gostei da coragem."],
        ["Garota de guarda-chuva", "Dá pra ver que estão nervosas. Dá vontade de torcer."],
        ["Moço do café", "Levei uma água pra elas. Cantar na rua dá sede."],
      ],
      D: [
        ["Menino de uniforme", "A caixa de som estragou tudo. Elas foram bem corajosas."],
        ["Vendedora de meias", "Meu primeiro dia aqui também foi assim. Voltem amanhã!"],
        ["Dono do cachorro", "Desculpa pelo refrão. Ele canta junto quando gosta."],
      ],
    },
    log: (grade, fans) => `Palco de rua: nota ${grade}, +${fans} fãs.`,
  },
  songs: {
    ballad: [
      { title: "Small Room, Big Moon", line: "Para cantar baixinho num quarto pequeno." },
      { title: "Voicemail for Winter", line: "O recado que ninguém teve coragem de apagar." },
      { title: "Slow Train to Mapo", line: "A última viagem do dia, com a testa no vidro." },
      { title: "Barley Tea at 3 A.M.", line: "Chá quente, casa quieta, conversa comprida." },
    ],
    dance: [
      { title: "Neon Homework", line: "A lição de casa pode esperar o refrão." },
      { title: "Sugar Voltage", line: "Doce na entrada, choque no refrão." },
      { title: "Jelly Thunder", line: "Treme tudo, mas com um sorriso." },
      { title: "Elevator Confetti", line: "Do térreo ao último andar em três minutos." },
    ],
    hiphop: [
      { title: "Basement Crown", line: "Coroa de papelão, atitude de verdade." },
      { title: "Loud Sneakers", line: "O chão da sala de ensaio vira bateria." },
      { title: "Mic Before Breakfast", line: "Rima antes do café, sem pedir licença." },
      { title: "Stairs Only", line: "O elevador quebrou. A gente sobe mesmo assim." },
    ],
  },
};

const en: StageCopy = {
  screens: { start: "Before the show", howTo: "How to play", play: "On stage", pause: "Paused", result: "After the show", street: "Street stage" },
  venues: { street: "Hongdae sidewalk", showcase: "Studio showcase", hall: "Evaluation hall" },
  start: {
    title: "The Stage",
    song: "Song",
    performers: "Who's on",
    levelTitle: "Level",
    level: {
      easy: { name: "Relaxed", hint: "Fewer notes. Great for a first stage." },
      normal: { name: "Normal", hint: "Every note in the song. Hands ready." },
    },
    modeTitle: "Who's in charge",
    mode: {
      play: { name: "I'll play", hint: "You keep the beat. It can score higher, or lower, than automatic." },
      auto: { name: "Automatic", hint: "You just watch. Training decides, no surprises." },
    },
    killingTitle: "Killing part",
    killingHint: "The few seconds of the song that get stuck in everyone's head. Only one trainee gets them.",
    killingPick: "Who gets the killing part?",
    killingPicked: (name) => `${name} has the killing part`,
    soundTitle: "Turn the sound on",
    soundHint: "You can play on mute, but this song was made for this stage.",
    offsetTitle: "Headphone timing",
    offsetHint: "Bluetooth headphones delay the sound. If notes land before the beat, tap “Notes later”.",
    offsetEarlier: "Notes earlier",
    offsetLater: "Notes later",
    offsetReset: "Reset timing",
    offsetValue: (ms) => (ms === 0 ? "No change" : `${ms > 0 ? "+" : "−"}${Math.abs(ms)} ms`),
    go: "Go on stage",
    back: "Back",
    ready: "Deep breath...",
  },
  howTo: {
    title: "How to play",
    touch: [
      "Each lane belongs to one trainee. Notes fall toward her light.",
      "Tap the lane when the note reaches the light. If it's long, hold it.",
      "The star is the killing part. Hit it and the crowd is yours.",
    ],
    keyboard: [
      "Each lane belongs to one trainee: keys A, S, D or the arrows ← ↓ →.",
      "Press when the note reaches the light. If it's long, hold the key.",
      "The star is the killing part. Hit it and the crowd is yours.",
    ],
    gotIt: "Got it",
  },
  play: {
    judgement: { perfect: "Shining!", good: "On beat!", miss: "Slipped" },
    held: "Held it!",
    star: "All hers!",
    comboLabel: "Streak",
    combo: ["Found the groove!", "The crowd woke up!", "Everybody's jumping!", "Nobody's blinking!", "A hundred straight!", "Legend in the making!"],
    comboLost: "Breathe, jump back in!",
    section: { intro: "Lights...", verse: "Follow the voice", pre: "Here it comes...", chorus: "Chorus!", killing: "All eyes on {n}!", outro: "Final pose!" },
    autoBadge: "Automatic",
  },
  pause: {
    title: "Paused",
    text: "Have some water. The crowd isn't going anywhere.",
    resume: "Back on stage",
    restart: "Start over",
    auto: "Finish on automatic",
    autoHint: "They'll finish the song without you. It counts as an automatic show.",
    backIn: (seconds) => `Back in ${seconds}`,
  },
  result: {
    title: "How it went",
    training: "Training",
    trainingHint: "Stats, energy, mood and harmony of everyone on stage.",
    trainingLine: {
      high: "They walked on ready. You could tell from the first step.",
      mid: "The foundation is there. A few more weeks and it grows.",
      low: "They needed more practice. Training is what turns this around.",
    },
    performance: "Performance",
    performanceHint: "How well you kept the beat.",
    performanceLine: {
      flawless: "You and the song became the same thing.",
      great: "Steady from start to finish. The crowd felt it.",
      good: "A few stumbles, a lot of heart. The stage was yours.",
      rough: "The song got ahead of you at times. Their training held it together.",
      lost: "The beat ran away today. They smiled and made it to the end.",
    },
    autoLine: "On automatic, the score is almost all training.",
    accuracy: "Accuracy",
    maxCombo: "Best streak",
    noMiss: "Not a single note slipped!",
    final: "Stage score",
    again: "Rehearse again",
  },
  mentorBefore: {
    ballad: [
      "There's nowhere to hide in a ballad. Sing it like you're telling a secret.",
      "Don't be afraid of the quiet between two lines. That's where people cry.",
    ],
    dance: [
      "If you miss a step, miss it smiling. They watch your face, not your feet.",
      "The chorus is the bit they'll copy in the mirror tonight. Make it count.",
    ],
    hiphop: [
      "Don't chase the beat. Let the beat chase you.",
      "Chin up, knees loose. You've already practiced the rest.",
    ],
  },
  mentorAfter: {
    SS: ["All these years in music and I still get goosebumps. Thank you for today.", "Hold on to this day. You'll be telling this story for years."],
    S: ["I was in the wings with my arms crossed. Next thing I knew, I was dancing.", "That wasn't luck. That was every practice you wanted to skip and didn't."],
    A: ["Solid and beautiful. Now you know what you can do, and there's no going back.", "I loved it. And the best part is, I still saw room to grow."],
    B: ["Good stage. There was a moment when you stopped thinking and just went. More of that.", "Half practice, half heart. It added up."],
    C: ["A bit shaky, but nobody let go of the mic. That counts.", "You came off looking like you want to go back. That's the sign I look for."],
    D: ["My first stage was worse, and I had a whole band. Tomorrow, nine o'clock, nice and slow.", "Did it sting? Good, it means you care. Hot soup today, practice tomorrow."],
  },
  killingReaction: {
    hardworking: [
      "I practiced those four seconds about two hundred times. On stage they felt like one.",
      "I did it just like I practiced in the shower, on the bus and in line at the store!",
      "I already wrote down three things for next time. Can I use the room later?",
    ],
    lazy: [
      "Four seconds of work and the whole crowd looking. I love these hours.",
      "I gave it everything. Can someone carry me now?",
      "If the killing part is always mine, I might even get up earlier. A little.",
    ],
    shy: [
      "I stared at one guy's forehead the whole time. It worked, right?",
      "My hands are freezing. But I looked straight ahead. Did you see?",
      "Everyone looked at me and... the floor didn't open up. Phew.",
    ],
    competitive: [
      "Did you see the front row? My part is all they'll remember.",
      "Who said I couldn't do it? Nobody? Well, I wanted to answer anyway.",
      "Next time I want the killing part and the opening. And the ending.",
    ],
    cheerful: [
      "There was a little girl copying us right at the front! Made my day!",
      "I winked at the crowd and a grandpa winked back!",
      "Again, again! Can we sing it in the car on the way home?",
    ],
    perfectionist: [
      "I came in a hair early. Nobody noticed. I noticed.",
      "The hand gesture was good. The other hand and I will talk tomorrow.",
      "Can you send me the video? Just to see my part. About twenty times.",
    ],
    natural: [
      "It's over? I thought we were just getting started.",
      "I don't even remember what I did. The light came on and I went.",
      "The camera was there, I was here. We had a nice chat.",
    ],
    sensitive: [
      "It went so quiet during my part. It was so pretty I almost forgot to sing.",
      "There was a woman with tears in her eyes. Was that because of us?",
      "My heart's still in the chorus. Can I have a minute?",
    ],
  },
  street: {
    name: "Street stage",
    description: "A speaker, a patch of sidewalk in Hongdae and whoever walks by. This is where nerves learn to dance.",
    card: { who: "1 to 3 trainees", gain: "A few fans and stage experience", cost: "Costs energy for whoever goes", button: "Hit the street" },
    locked: (daysLeft) => (daysLeft === 1 ? "Opens tomorrow" : `Opens in ${daysLeft} days`),
    wait: (daysLeft) => (daysLeft === 1 ? "Our spot is free again tomorrow" : `Our spot is free again in ${daysLeft} days`),
    available: "The sidewalk is ours today!",
    tooTired: "Too tired to sing outside",
    pick: "Who's going out there?",
    result: {
      SS: "The circle blocked the sidewalk. An officer came to complain and stayed for the encore.",
      S: "People heading for the subway missed their train. Nobody minded.",
      A: "A ring of people, claps on the beat and shouts of “one more”.",
      B: "About thirty people stopped. Half of them stayed to the end.",
      C: "Not many stopped, but the ones who did really clapped.",
      D: "It was windy, the speaker hissed and a dog barked through the chorus. They finished anyway.",
    },
    passersBy: {
      SS: [
        ["Student with a backpack", "I missed class. Worth it. What are they called?"],
        ["Tteokbokki stall owner", "Tonight's on the house. Sing one more!"],
        ["Tourist", "I crossed the world for a concert and found one on the sidewalk."],
      ],
      S: [
        ["Girl with headphones", "I took my headphones off to listen. I never do that."],
        ["Couple in scarves", "We were on our way to dinner. Dinner can wait."],
        ["Delivery rider", "This order's going to be cold. I'll say it was for art."],
      ],
      A: [
        ["Little girl with her mom", "Mom, I want to sing like that one!"],
        ["Skater", "I fell over watching them. Please keep going."],
        ["Lady with shopping bags", "Good voice. My granddaughter would love this, I'm filming."],
      ],
      B: [
        ["College student", "I stopped to tie my shoe and stayed till the end."],
        ["Man in a suit", "That song's stuck in my head now. Good luck to my meeting."],
        ["Newsstand owner", "Come back Friday. Fridays are busier."],
      ],
      C: [
        ["Grandpa on the bench", "It got a lot better in the chorus. I like their nerve."],
        ["Girl with an umbrella", "You can tell they're nervous. Makes you want to cheer."],
        ["Guy from the café", "I brought them some water. Singing outside is thirsty work."],
      ],
      D: [
        ["Boy in a school uniform", "The speaker ruined it. They were really brave, though."],
        ["Sock seller", "My first day out here was like that too. Come back tomorrow!"],
        ["Dog owner", "Sorry about the chorus. He sings along when he likes it."],
      ],
    },
    log: (grade, fans) => `Street stage: grade ${grade}, +${fans} fans.`,
  },
  songs: {
    ballad: [
      { title: "Small Room, Big Moon", line: "For singing softly in a tiny bedroom." },
      { title: "Voicemail for Winter", line: "The message nobody had the heart to delete." },
      { title: "Slow Train to Mapo", line: "Last ride of the day, forehead on the glass." },
      { title: "Barley Tea at 3 A.M.", line: "Warm tea, quiet house, long talk." },
    ],
    dance: [
      { title: "Neon Homework", line: "Homework can wait until after the chorus." },
      { title: "Sugar Voltage", line: "Sweet on the way in, a jolt on the chorus." },
      { title: "Jelly Thunder", line: "Everything shakes, but with a smile." },
      { title: "Elevator Confetti", line: "Ground floor to rooftop in three minutes." },
    ],
    hiphop: [
      { title: "Basement Crown", line: "Cardboard crown, real attitude." },
      { title: "Loud Sneakers", line: "The practice room floor is the drum kit." },
      { title: "Mic Before Breakfast", line: "Rhymes before coffee, no permission asked." },
      { title: "Stairs Only", line: "The elevator broke. We're going up anyway." },
    ],
  },
};

export const getStageCopy = (locale: Locale): StageCopy => (locale === "pt-BR" ? pt : en);

/** Always the same song for the same style and seed, so the title matches the music being played. */
export function songCard(locale: Locale, style: SongStyle, seed: number): SongCard {
  const list = getStageCopy(locale).songs[style];
  return list[Math.abs(Math.trunc(seed)) % list.length];
}

/* ------------------------------------------------------------------ */
/* New words the screens needed (not in stage-copy.ts)                  */
/* ------------------------------------------------------------------ */

const ptExtra = {
  /** Part of the score that came from the performance, out of the most it could give. */
  stagePart: (points: number, max: number) => `+${points} de até ${max}`,
  energyEach: (n: number) => `−${n} de energia cada`,
  nobodyFree: (energy: number) => `Ninguém livre com ${energy} de energia agora.`,
  pickUpTo: (n: number, max: number) => `${n} de até ${max}`,
  lineup: "Escolha quem sobe",
  soundIsOn: "Som ligado",
  soundIsOff: "Som desligado",
  soundTurnOn: "Ligar o som para o palco",
  laneKeys: ["A", "S", "D"],
  lab: {
    title: "Laboratório do Palco",
    intro: "Teste o Palco direto, sem jogar uma partida. Nada aqui mexe no seu save.",
    style: "Estilo", venue: "Lugar", level: "Nível", mode: "Modo", killing: "Killing part", seed: "Semente da música", shuffle: "Outra música",
    performers: "Quantas no palco", play: "Abrir o Palco", again: "Tocar de novo", results: "Números do resultado",
    accuracy: "Precisão", combo: "Maior sequência", perfect: "No brilho", good: "No tempo", miss: "Escaparam", notes: "Notas na música", duration: "Duração",
    power: "Força × harmonia", factor: "Fator do palco", score: "Nota final", seconds: (n: number) => `${n} s`,
    shorter: "No palco de rua a música é curta e não tem killing part.",
  },
};

const enExtra: typeof ptExtra = {
  stagePart: (points, max) => `+${points} of up to ${max}`,
  energyEach: (n) => `−${n} energy each`,
  nobodyFree: (energy) => `Nobody is free with ${energy} energy right now.`,
  pickUpTo: (n, max) => `${n} of up to ${max}`,
  lineup: "Pick who goes on",
  soundIsOn: "Sound on",
  soundIsOff: "Sound off",
  soundTurnOn: "Turn sound on for the stage",
  laneKeys: ["A", "S", "D"],
  lab: {
    title: "Stage lab",
    intro: "Try the Stage straight away, without playing a game. Nothing here touches your save.",
    style: "Style", venue: "Place", level: "Level", mode: "Mode", killing: "Killing part", seed: "Song seed", shuffle: "Another song",
    performers: "How many on stage", play: "Open the Stage", again: "Play again", results: "Result numbers",
    accuracy: "Accuracy", combo: "Best streak", perfect: "Shining", good: "On beat", miss: "Slipped", notes: "Notes in the song", duration: "Length",
    power: "Strength × harmony", factor: "Stage factor", score: "Final score", seconds: (n) => `${n} s`,
    shorter: "On the street the song is short and has no killing part.",
  },
};

export type StageExtraCopy = typeof ptExtra;
export const getStageExtraCopy = (locale: Locale): StageExtraCopy => (locale === "pt-BR" ? ptExtra : enExtra);
