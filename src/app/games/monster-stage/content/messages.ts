import type { Locale } from "@/lib/i18n/config";

import type { Concept } from "../debut";
import type { Trait } from "../engine";
import type { RoomId } from "./effects";

/**
 * Phone messages from the trainees (package P3). Short chat bubbles that answer something the
 * player did: a day off, a job on an empty battery, the Vanta offer, a new room.
 *
 * How to pick one: filter by trigger and `when`, prefer the ones whose `traits` include one of
 * hers, then the ones without `traits`; "once" never comes back in the same save, "repeatable"
 * may, but not twice in a row. PT and EN sit together so nobody can change only one of them.
 *
 * Placeholders: {m} the manager's name, {n} who writes, {o} the other trainee in the story,
 * {client} the company of the job, {attr} what she trains today (copy.attrs).
 * In PT the player has no gender: never "obrigado/obrigada" or an adjective in the player's mouth.
 *
 * What has to be true for a text to make sense: with {attr}, she trains it today (not resting, not on a
 * job); with {o}, there is another trainee in the house, and in showcaseGood and showcaseBad with about
 * "self" she was on stage too; about "other" is for who watched. A showcase graded B has no message.
 * lastPlace needs two or more people in the evaluation.
 * videoOut is written by who filmed, with no idea, take or number in the text; it comes up to seven times
 * in a game, so every version is repeatable. songOut is written by somebody who sang on the first stage
 * (the killing part, when she is still here), happens once, and has to be true for any grade.
 * finalSoon may come again a month later, and a goal may still be missing. finalPassed is written by one of
 * the seven, reserve by somebody who is not (the house has eight or more then). finalPostponed is written by
 * anybody and never says why: a goal or the score.
 * Fase 2 (concept to rehearsal): always written by one of the seven, never by a reserve. killingPart, shortPart and
 * starShare come when the recording starts, each one from the member it is about. rehearsal is true for any grade and
 * for a rehearsal that counts or not.
 * mvShoot, mvScene, mvReady and teaserOut: also one of the seven. mvShoot may come from somebody who is in no scene;
 * mvScene only from who was alone in one. No text says which places, how a take went, the grade of the MV, which teaser
 * came out or how many are left. The director is Tak Nari: here she is only "the director", with her cardboard tube.
 *
 * Sizes for a phone: 1 to 4 bubbles, up to 90 characters each; replies up to 24.
 */

export type MessageTrigger =
  | "restAfterTired" | "workTired" | "traineeOfMonth" | "lastPlace" | "firstStreet" | "showcaseGood" | "showcaseBad"
  | "birthday" | "arrived" | "friendLeft" | "vantaRefused" | "vantaAccepted" | "renovated" | "longSilence"
  | "goodMorning" | "goodNight" | "videoOut" | "songOut"
  /** P5: a week before the final evaluation, the night it passed or was postponed, and who stayed in the reserve. */
  | "finalSoon" | "finalPassed" | "finalPostponed" | "reserve"
  /** Fase 2: the concept, who got the killing part, the shortest and the longest time of voice, the single and a full rehearsal. */
  | "concept" | "killingPart" | "shortPart" | "starShare" | "singleReady" | "rehearsal"
  /** Fase 2, package 2: the day of the MV shoot, who had a scene all to herself, the MV is ready, and a teaser came out. */
  | "mvShoot" | "mvScene" | "mvReady" | "teaserOut";

/** Extra condition, when the trigger alone is not enough. */
export type MessageWhen = {
  /** The room that was just renovated. */
  room?: RoomId;
  /** Birthday event: what the player picked. */
  choice?: "party" | "cake";
  /** "self": it happened to who writes. "other": it happened to {o}. */
  about?: "self" | "other";
  /** Fase 2: the concept that was chosen. Without it, only the texts that don't say which one are used. */
  concept?: Concept;
};

/** Hint for the programmer; {} means the reply only changes the conversation. */
export type ReplyEffect = { mood?: number; energy?: number };

type Reply = { label: string; after: string[] };
type Common = { id: string; trigger: MessageTrigger; traits?: Trait[]; when?: MessageWhen; repeat: "once" | "repeatable" };
type Plain = Common & { effects?: undefined; text: Record<Locale, { lines: string[]; replies?: undefined }> };
type WithReplies = Common & { effects: [ReplyEffect, ReplyEffect]; text: Record<Locale, { lines: string[]; replies: [Reply, Reply] }> };
export type PhoneMessage = Plain | WithReplies;

export const PHONE_MESSAGES: PhoneMessage[] = [
  /* ---------------- A day off after being exhausted ---------------- */
  {
    id: "rest-any", trigger: "restAfterTired", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Dormi onze horas.", "ONZE.", "Acordei e não sabia que dia era. Obrigada por me mandar parar."] },
      en: { lines: ["I slept eleven hours.", "ELEVEN.", "Woke up with no idea what day it was. Thanks for making me stop."] },
    },
  },
  {
    id: "rest-hardworking", trigger: "restAfterTired", traits: ["hardworking"], repeat: "repeatable",
    effects: [{ energy: 4, mood: -1 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: ["Você me mandou descansar e eu descansei.", "Mais ou menos.", "Fiz alongamento, mas deitada! Deitada conta, né?"],
        replies: [
          { label: "Deitada não vale", after: ["Tá bom, tá bom...", "Larguei o tapetinho. Boa noite."] },
          { label: "Conta. Hoje conta", after: ["Eu sabia que você ia entender!"] },
        ],
      },
      en: {
        lines: ["You told me to rest, so I rested.", "Sort of.", "I did stretch, but lying down! Lying down counts, right?"],
        replies: [
          { label: "Nice try. Go rest", after: ["Fine, fine...", "I put the mat away. Good night."] },
          { label: "Okay, today it counts", after: ["I knew you'd get it!"] },
        ],
      },
    },
  },
  {
    id: "rest-lazy", trigger: "restAfterTired", traits: ["lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Melhor ordem que eu já recebi nesta empresa.", "Se precisar de alguém pra descansar amanhã também, tô livre."] },
      en: { lines: ["Best order I've ever gotten at this company.", "If you need someone to rest tomorrow too, I'm free."] },
    },
  },
  {
    id: "rest-perfectionist", trigger: "restAfterTired", traits: ["perfectionist"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Eu disse que não precisava de folga.", "Precisava.", "Não conta pra ninguém que eu admiti isso."] },
      en: { lines: ["I said I didn't need a day off.", "I needed a day off.", "Don't tell anyone I admitted that."] },
    },
  },
  {
    id: "rest-sensitive", trigger: "restAfterTired", traits: ["sensitive", "shy"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -2 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Você percebeu que eu tava no limite antes de mim.", "Como você faz isso?"],
        replies: [
          { label: "Eu presto atenção", after: ["Então agora eu vou prestar atenção em você também.", "Já jantou?"] },
          { label: "Segredo. Vai dormir", after: ["Tá bom.", "Boa noite, {m}."] },
        ],
      },
      en: {
        lines: ["You noticed I was running on empty before I did.", "How do you do that?"],
        replies: [
          { label: "I pay attention", after: ["Then I'm going to pay attention to you too.", "Have you had dinner?"] },
          { label: "Secret. Go to sleep", after: ["Okay.", "Good night, {m}."] },
        ],
      },
    },
  },
  {
    id: "rest-trip", trigger: "restAfterTired", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 4 }],
    text: {
      "pt-BR": {
        lines: ["Acordei, comi, dormi, acordei e comi de novo.", "As meninas acharam que eu tinha viajado."],
        replies: [
          { label: "Traz uma lembrancinha", after: ["Trouxe uma marca de travesseiro na bochecha. Serve?"] },
          { label: "Fica mais um pouquinho", after: ["Você é que manda.", "zzz"] },
        ],
      },
      en: {
        lines: ["I woke up, ate, slept, woke up and ate again.", "The girls thought I'd left town."],
        replies: [
          { label: "Bring me a souvenir", after: ["I brought a pillow crease on my cheek. Will that do?"] },
          { label: "Stay a little longer", after: ["You're the boss.", "zzz"] },
        ],
      },
    },
  },
  {
    id: "rest-cheerful", trigger: "restAfterTired", traits: ["cheerful", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Relatório completo da minha folga:", "1. nada", "2. nada, mas de lado", "Recomendo muito."] },
      en: { lines: ["Full report on my day off:", "1. nothing", "2. nothing, but on my side", "Highly recommend."] },
    },
  },
  {
    id: "rest-competitive", trigger: "restAfterTired", traits: ["competitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Hoje eu descansei mais do que todo mundo.", "Não era competição?", "Enfim, ganhei."] },
      en: { lines: ["I out-rested everybody today.", "It wasn't a competition?", "Anyway, I won."] },
    },
  },

  /* ---------------- Sent to work exhausted ---------------- */
  {
    id: "work-any", trigger: "workTired", repeat: "repeatable",
    effects: [{ energy: 5, mood: 1 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: ["Terminei o trabalho de hoje ({client}).", "Deu tudo certo!", "Mas dormi no ônibus e acordei no ponto final."],
        replies: [
          { label: "Pega um táxi pra casa", after: ["Sério? Tô chamando antes que você mude de ideia."] },
          { label: "Você salvou o dia", after: ["Salvei, né?", "Agora só falta alguém me salvar deste ponto de ônibus."] },
        ],
      },
      en: {
        lines: ["Done with today's job ({client}).", "It went fine!", "But I fell asleep on the bus and woke up at the last stop."],
        replies: [
          { label: "Take a taxi home", after: ["Really? Calling one before you change your mind."] },
          { label: "You saved the day", after: ["I did, didn't I?", "Now someone just has to save me from this bus stop."] },
        ],
      },
    },
  },
  {
    id: "work-competitive", trigger: "workTired", traits: ["competitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fui trabalhar sem energia nenhuma e ainda ganhei elogio.", "Imagina eu descansada.", "Não é indireta.", "Tá, é indireta."] },
      en: { lines: ["I went to work on zero energy and still got a compliment.", "Imagine me rested.", "That's not a hint.", "Okay, it's a hint."] },
    },
  },
  {
    id: "work-cheerful", trigger: "workTired", traits: ["cheerful"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Sorri seis horas seguidas hoje 😄", "Minha bochecha pediu demissão.", "Amanhã posso trabalhar de travesseiro?"] },
      en: { lines: ["I smiled for six hours straight today 😄", "My cheeks handed in their notice.", "Can I work as a pillow tomorrow?"] },
    },
  },
  {
    id: "work-shy", trigger: "workTired", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 4 }, { energy: 4, mood: 1 }],
    text: {
      "pt-BR": {
        lines: ["oi... cheguei", "eu tava bem cansada hoje e não tive coragem de avisar", "da próxima vez eu aviso"],
        replies: [
          { label: "Avisa sempre, tá?", after: ["tá", "vou escrever na mão pra não esquecer"] },
          { label: "Amanhã você descansa", after: ["mesmo?", "então o bolo que eu trouxe do trabalho é seu"] },
        ],
      },
      en: {
        lines: ["hi... I'm back", "I was really tired today and didn't dare to say so", "next time I'll tell you"],
        replies: [
          { label: "Always tell me, okay?", after: ["okay", "I'll write it on my hand so I don't forget"] },
          { label: "Take tomorrow easy", after: ["really?", "then the cake I brought back from work is yours"] },
        ],
      },
    },
  },
  {
    id: "work-lazy", trigger: "workTired", traits: ["lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Trabalhar com sono é contra os meus princípios.", "E mesmo assim eu fui.", "Quero isso escrito na minha biografia."] },
      en: { lines: ["Working while sleepy is against my principles.", "And I went anyway.", "I want that in my biography."] },
    },
  },
  {
    id: "work-afternoon", trigger: "workTired", repeat: "repeatable",
    effects: [{ energy: 4 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: ["Acabou o trabalho ({client}).", "Me perguntaram se eu tava cansada e eu respondi “boa tarde”.", "Eram nove da noite."],
        replies: [
          { label: "Come alguma coisa e cama", after: ["Comi. Deitei. Boa tarde."] },
          { label: "Boa tarde pra você", after: ["Para, eu tô rindo sozinha no metrô.", "Eu precisava disso. Obrigada."] },
        ],
      },
      en: {
        lines: ["The job's done ({client}).", "They asked if I was tired and I said “good afternoon”.", "It was nine at night."],
        replies: [
          { label: "Eat something, then bed", after: ["Ate. Lying down. Good afternoon."] },
          { label: "Good afternoon to you", after: ["Stop, I'm laughing by myself on the subway.", "I needed that. Thank you."] },
        ],
      },
    },
  },
  {
    id: "work-perfectionist", trigger: "workTired", traits: ["perfectionist", "hardworking"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fiz tudo certo e conferi duas vezes.", "Aí fui embora com o crachá deles no pescoço.", "Amanhã eu devolvo. Com um pedido de desculpas por escrito."] },
      en: { lines: ["I did everything right and checked it twice.", "Then I walked out still wearing their badge.", "I'll return it tomorrow. With a written apology."] },
    },
  },
  {
    id: "work-natural", trigger: "workTired", traits: ["natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Dei um bocejo enorme no meio do trabalho.", "Disseram que ficou “muito espontâneo”.", "Vou bocejar mais."] },
      en: { lines: ["I let out a huge yawn in the middle of the job.", "They said it felt “so spontaneous”.", "I'm going to yawn more often."] },
    },
  },

  /* ---------------- Trainee of the month ---------------- */
  {
    id: "month-any", trigger: "traineeOfMonth", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fui conferir o quadro do mês de novo.", "Continua sendo o meu nome!", "Aquela rotina que você montou funcionou mesmo."] },
      en: { lines: ["I went to check the monthly board again.", "It's still my name!", "That routine you set up really worked."] },
    },
  },
  {
    id: "month-shy", trigger: "traineeOfMonth", traits: ["shy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["meu nome tá no quadro", "passei na frente quatro vezes fingindo que ia beber água", "agora tô com muita água na barriga"] },
      en: { lines: ["my name is on the board", "I walked past it four times pretending I was getting water", "now I'm full of water"] },
    },
  },
  {
    id: "month-competitive", trigger: "traineeOfMonth", traits: ["competitive"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Primeiro lugar.", "Eu não vou me gabar.", "Só vou passar na frente do quadro a cada cinco minutos."],
        replies: [
          { label: "Pode se gabar hoje", after: ["VOCÊ QUE DISSE", "vou acordar o dormitório inteiro"] },
          { label: "Mês que vem tem mais", after: ["Eu sei. Já tô indo dormir pra ganhar esse também."] },
        ],
      },
      en: {
        lines: ["First place.", "I'm not going to brag.", "I'm just going to walk past the board every five minutes."],
        replies: [
          { label: "You can brag today", after: ["YOU SAID IT", "I'm waking up the whole dorm"] },
          { label: "Now win it again", after: ["That's the plan. Going to bed so I can."] },
        ],
      },
    },
  },
  {
    id: "month-perfectionist", trigger: "traineeOfMonth", traits: ["perfectionist", "hardworking"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Primeiro lugar, mas a nota podia ser maior.", "Já sei onde perdi ponto.", "Posso comemorar? Uns quinze minutinhos."] },
      en: { lines: ["First place, but the score could be higher.", "I already know where I lost points.", "Can I celebrate? Fifteen minutes, tops."] },
    },
  },
  {
    id: "month-natural", trigger: "traineeOfMonth", traits: ["natural", "lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Ué, eu ganhei?", "Foi a {o} que veio me contar.", "Vou pagar um sorvete pra ela. Ela treina muito mais que eu."] },
      en: { lines: ["Wait, I won?", "{o} had to come and tell me.", "I'm buying her an ice cream. She practices way more than I do."] },
    },
  },

  /* ---------------- Last in the evaluation ---------------- */
  {
    id: "last-any", trigger: "lastPlace", repeat: "repeatable",
    effects: [{ mood: 5 }, { energy: 3, mood: 1 }],
    text: {
      "pt-BR": {
        lines: ["Último lugar.", "Na minha escola antiga, quem ficava em último ia embora.", "Aqui também é assim?"],
        replies: [
          { label: "Aqui, não. Nunca", after: ["Então eu já posso desfazer essa cara.", "Obrigada. De verdade."] },
          { label: "Aqui a gente treina", after: ["Combinado.", "Amanhã eu começo pelo básico."] },
        ],
      },
      en: {
        lines: ["Last place.", "At my old academy, whoever came last went home.", "Is it like that here too?"],
        replies: [
          { label: "Not here. Never", after: ["Then I can stop making this face.", "Thank you. I mean it."] },
          { label: "Here we practice", after: ["Deal.", "Tomorrow I'm starting with the basics."] },
        ],
      },
    },
  },
  {
    id: "last-competitive", trigger: "lastPlace", traits: ["competitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Tirei foto da lista com o meu nome lá embaixo.", "Vai ser meu fundo de tela até eu subir.", "Mês que vem você me ajuda a trocar."] },
      en: { lines: ["I took a picture of the list with my name at the bottom.", "It's my wallpaper until I move up.", "Help me change it next month."] },
    },
  },
  {
    id: "last-cheerful", trigger: "lastPlace", traits: ["cheerful"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Alguém tinha que segurar a lista por baixo, né? 😅", "Mas se tiver um treino extra sobrando, eu quero.", "Agora é sério."] },
      en: { lines: ["Someone had to hold the list up from below, right? 😅", "But if there's an extra practice going, I want it.", "Serious this time."] },
    },
  },
  {
    id: "last-sensitive", trigger: "lastPlace", traits: ["sensitive", "shy"], repeat: "repeatable",
    effects: [{ mood: 5, energy: -2 }, { mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["Li o comentário da banca umas dez vezes.", "Na décima eu achei a parte boa.", "Era pequena, mas tava lá."],
        replies: [
          { label: "Lê ela pra mim", after: ["“Ela não desiste no meio.”", "Li em voz alta. Ficou maior."] },
          { label: "Mês que vem ela cresce", after: ["Vou regar todo dia, então."] },
        ],
      },
      en: {
        lines: ["I read the panel's comment about ten times.", "On the tenth I found the good part.", "It was small, but it was there."],
        replies: [
          { label: "Read it to me", after: ["“She doesn't quit halfway.”", "I read it out loud. It got bigger."] },
          { label: "It'll grow next month", after: ["I'll water it every day, then."] },
        ],
      },
    },
  },
  {
    id: "last-hardworking", trigger: "lastPlace", traits: ["hardworking", "perfectionist"], repeat: "repeatable",
    effects: [{ energy: 6, mood: -1 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: ["Treinei mais do que todo mundo e fiquei em último.", "A Han Seol disse que eu treino bem e descanso mal.", "O que eu faço?"],
        replies: [
          { label: "Hoje, dorme cedo", after: ["Dormir como estratégia...", "Estranho. Vou testar."] },
          { label: "Confia no seu ritmo", after: ["Confio.", "É que às vezes o ritmo podia confiar em mim também."] },
        ],
      },
      en: {
        lines: ["I practiced more than anyone and came last.", "Han Seol says I'm good at training and bad at resting.", "What do I do?"],
        replies: [
          { label: "Sleep early tonight", after: ["Sleep as a strategy...", "Weird. I'll test it."] },
          { label: "Trust your own pace", after: ["I do.", "I just wish my pace would trust me back sometimes."] },
        ],
      },
    },
  },

  /* ---------------- First street stage ---------------- */
  {
    id: "street-any", trigger: "firstStreet", repeat: "once",
    text: {
      "pt-BR": { lines: ["Eu cantei na rua hoje.", "NA RUA.", "Um senhor parou, ouviu até o fim e perguntou o meu nome.", "O MEU."] },
      en: { lines: ["I sang on the street today.", "ON THE STREET.", "An old man stopped, listened to the end and asked for my name.", "MINE."] },
    },
  },
  {
    id: "street-shy", trigger: "firstStreet", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { energy: 3, mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["achei que a minha voz não ia sair", "ela saiu", "foi você que me botou lá", "obrigada? eu acho?"],
        replies: [
          { label: "Eu sabia que ia sair", after: ["da próxima vez me avisa antes", "eu ia ter ficado bem mais calma"] },
          { label: "Descansa, estrela", after: ["não me chama assim...", "pode chamar mais uma vez"] },
        ],
      },
      en: {
        lines: ["I thought my voice wouldn't come out", "it came out", "you're the one who put me there", "thank you? I think?"],
        replies: [
          { label: "I knew it would", after: ["next time tell me beforehand", "I'd have been a lot calmer"] },
          { label: "Get some rest, star", after: ["don't call me that...", "you can say it one more time"] },
        ],
      },
    },
  },
  {
    id: "street-natural", trigger: "firstStreet", traits: ["natural", "cheerful"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Dá pra fazer isso todo dia?", "Eu comecei a cantar e a rua ficou pequena.", "Me coloca na próxima também!"] },
      en: { lines: ["Can we do that every day?", "I started singing and the street got small.", "Put me in the next one too!"] },
    },
  },
  {
    id: "street-perfectionist", trigger: "firstStreet", traits: ["perfectionist"], repeat: "once",
    text: {
      "pt-BR": { lines: ["A caixa de som ficou dois palmos longe do lugar certo.", "Fora isso, foi a melhor tarde do meu ano.", "Mas a caixa de som, {m}..."] },
      en: { lines: ["The speaker was two feet away from where it should be.", "Other than that, best afternoon of my year.", "But the speaker, {m}..."] },
    },
  },

  /* ---------------- Showcase, good night (A or better) ---------------- */
  {
    id: "showcase-good-any", trigger: "showcaseGood", when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Ainda tô ouvindo as palmas.", "Liguei pra minha mãe e a gente só gritou, as duas.", "Obrigada por me colocar entre as três."] },
      en: { lines: ["I can still hear the clapping.", "I called my mom and we just screamed, both of us.", "Thank you for making me one of the three."] },
    },
  },
  {
    id: "showcase-good-competitive", trigger: "showcaseGood", traits: ["competitive", "natural"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Você viu a cara do investidor no refrão?", "Eu ensaiei só pra ver aquela cara.", "Quando é o próximo palco?"] },
      en: { lines: ["Did you see the investor's face at the chorus?", "I practiced just to see that face.", "When's the next stage?"] },
    },
  },
  {
    id: "showcase-good-watched", trigger: "showcaseGood", when: { about: "other" }, repeat: "once",
    effects: [{ mood: 6 }, { energy: 4, mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["Vi tudo da coxia. Gritei tanto que fiquei sem voz.", "Da próxima vez eu queria gritar do palco."],
        replies: [
          { label: "Seu palco vai chegar", after: ["Printei essa mensagem.", "É só pra ter prova."] },
          { label: "Hoje poupa essa voz", after: ["*sinal de joinha*", "*sinal de zíper na boca*"] },
        ],
      },
      en: {
        lines: ["I watched it all from the wings. Screamed until my voice was gone.", "Next time I want to scream from the stage."],
        replies: [
          { label: "Your stage is coming", after: ["I took a screenshot of that.", "Just so I have proof."] },
          { label: "Save that voice today", after: ["*thumbs up*", "*zips mouth*"] },
        ],
      },
    },
  },
  {
    id: "showcase-good-sensitive", trigger: "showcaseGood", traits: ["sensitive", "shy"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["quando a luz apagou, a {o} segurou a minha mão", "ninguém ensaiou essa parte", "foi a minha favorita"] },
      en: { lines: ["when the lights went out, {o} grabbed my hand", "nobody rehearsed that part", "it was my favorite"] },
    },
  },

  /* ---------------- Showcase, hard night (C or D) ---------------- */
  {
    id: "showcase-bad-any", trigger: "showcaseBad", when: { about: "self" }, repeat: "once",
    effects: [{ mood: 6 }, { energy: 4, mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["Desculpa por hoje.", "Esqueci a segunda parte e fiquei olhando pra luz.", "Você apostou em mim e eu olhei pra uma lâmpada."],
        replies: [
          { label: "Eu apostaria de novo", after: ["...", "Tá. Então eu treino de novo."] },
          { label: "Descansa. Amanhã é novo", after: ["Tá bom.", "Vou dormir de luz apagada. Chega de lâmpada."] },
        ],
      },
      en: {
        lines: ["I'm sorry about today.", "I blanked on the second verse and stared at the light.", "You bet on me and I stared at a lightbulb."],
        replies: [
          { label: "I'd bet on you again", after: ["...", "Okay. Then I'll practice again."] },
          { label: "Rest. New day tomorrow", after: ["Okay.", "Sleeping with the lights off. I'm done with lightbulbs."] },
        ],
      },
    },
  },
  {
    id: "showcase-bad-cheerful", trigger: "showcaseBad", traits: ["cheerful", "lazy"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Foi ruim? Foi.", "Mas a gente errou o mesmo passo, juntas, no mesmo segundo.", "Isso é sincronia, tá?"] },
      en: { lines: ["Was it bad? It was.", "But we all missed the same step, together, at the same second.", "That's called being in sync."] },
    },
  },
  {
    id: "showcase-bad-perfectionist", trigger: "showcaseBad", traits: ["perfectionist", "hardworking"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Fiz uma lista do que deu errado. Duas páginas.", "A {o} fez uma do que deu certo.", "A dela ficou maior. Que irritante."] },
      en: { lines: ["I made a list of everything that went wrong. Two pages.", "{o} made one of what went right.", "Hers is longer. So annoying."] },
    },
  },
  {
    id: "showcase-bad-watched", trigger: "showcaseBad", when: { about: "other" }, repeat: "once",
    effects: [{ mood: 4, energy: -2 }, { mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["A {o} acha que decepcionou você.", "Ela não vai falar, então eu tô falando."],
        replies: [
          { label: "Vamos lá falar com ela", after: ["Já tô no corredor.", "Traz o chocolate da sua gaveta. Todo mundo sabe da gaveta."] },
          { label: "Diz que tenho orgulho", after: ["Falei.", "Ela fingiu que era alergia."] },
        ],
      },
      en: {
        lines: ["{o} thinks she let you down.", "She won't tell you, so I'm telling you."],
        replies: [
          { label: "Let's go talk to her", after: ["I'm already in the hallway.", "Bring the chocolate from your drawer. We all know about the drawer."] },
          { label: "Tell her I'm proud", after: ["I told her.", "She said it was allergies."] },
        ],
      },
    },
  },

  /* ---------------- Birthday ---------------- */
  {
    id: "birthday-party", trigger: "birthday", when: { choice: "party", about: "self" }, repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Acabei de achar confete dentro do meu tênis.", "E no travesseiro. E na geladeira, não me pergunta como.", "Melhor aniversário da minha vida."] },
      en: { lines: ["I just found confetti in my shoe.", "And on my pillow. And in the fridge, don't ask me how.", "Best birthday of my life."] },
    },
  },
  {
    id: "birthday-cake", trigger: "birthday", when: { choice: "cake", about: "self" }, repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Guardei a velinha do bolo.", "As meninas acham brega.", "Eu acho que você lembrou, e isso não é brega."] },
      en: { lines: ["I kept the candle from the cake.", "The girls think it's cheesy.", "I think you remembered, and that's not cheesy."] },
    },
  },
  {
    id: "birthday-cake-shy", trigger: "birthday", traits: ["shy", "sensitive"], when: { choice: "cake", about: "self" }, repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["ainda bem que foi só um bolinho", "se fosse festa com todo mundo me olhando, eu ia morar no banheiro", "foi perfeito"] },
      en: { lines: ["I'm glad it was just a little cake", "with a party and everyone looking at me, I'd have moved into the bathroom", "it was perfect"] },
    },
  },
  {
    id: "birthday-party-other", trigger: "birthday", when: { choice: "party", about: "other" }, repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["A {o} tá de coroa de papel até agora.", "Ela dormiu de coroa.", "Meu aniversário também tá na sua agenda, né? Só conferindo."] },
      en: { lines: ["{o} is still wearing the paper crown.", "She slept in it.", "My birthday's in your calendar too, right? Just checking."] },
    },
  },

  /* ---------------- New trainee ---------------- */
  {
    id: "arrived-any", trigger: "arrived", when: { about: "self" }, repeat: "once",
    effects: [{ mood: 5 }, { energy: 4 }],
    text: {
      "pt-BR": {
        lines: ["Oi! Aqui é a {n}, da audição.", "Salvei seu número com uma estrelinha do lado.", "Obrigada por me escolher. Eu vou dar trabalho, mas do tipo bom."],
        replies: [
          { label: "Bem-vinda! A casa é sua", after: ["Cuidado, que eu acredito.", "Já escolhi até a minha caneca."] },
          { label: "Dorme bem. Treino às 8", after: ["8 da manhã?", "Tá, 8 da manhã. Já tô deitada!"] },
        ],
      },
      en: {
        lines: ["Hi! It's {n}, from the audition.", "I saved your number with a little star next to it.", "Thanks for picking me. I'll be trouble, but the good kind."],
        replies: [
          { label: "Welcome home!", after: ["“Home”... careful, I'll believe you.", "I've already picked my mug."] },
          { label: "Sleep. Practice at 8", after: ["8 in the morning?", "Okay, 8 in the morning. Already in bed!"] },
        ],
      },
    },
  },
  {
    id: "arrived-shy", trigger: "arrived", traits: ["shy", "sensitive"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["oi", "é a {n}", "da audição. a que derrubou o suporte do microfone", "obrigada por me escolher mesmo assim"] },
      en: { lines: ["hi", "it's {n}", "from the audition. the one who knocked over the mic stand", "thank you for picking me anyway"] },
    },
  },
  {
    id: "arrived-lazy", trigger: "arrived", traits: ["lazy", "natural"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Cheguei no dormitório! É a {n}.", "Fiquei com a cama de cima.", "Já avisei que de manhã eu desço devagar. Bem devagar."] },
      en: { lines: ["Made it to the dorm! It's {n}.", "I got the top bunk.", "I warned everyone that I come down slowly in the morning. Very slowly."] },
    },
  },
  {
    id: "arrived-about", trigger: "arrived", when: { about: "other" }, repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Conheci a {o}, a novata que você trouxe.", "Ela dobra as meias por cor.", "Acho que a gente vai se dar bem. Ou não. Vou te contando."] },
      en: { lines: ["I met {o}, the new girl you brought in.", "She folds her socks by color.", "I think we'll get along. Or not. I'll keep you posted."] },
    },
  },

  /* ---------------- A friend's contract ended ---------------- */
  {
    id: "left-any", trigger: "friendLeft", repeat: "repeatable",
    effects: [{ mood: 5, energy: -2 }, { mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["O dormitório ficou quieto sem a {o}.", "Eu sei que não foi fácil pra você.", "Mas passa aqui hoje? As meninas tão estranhas."],
        replies: [
          { label: "Levo o jantar às sete", after: ["Traz bastante.", "Ninguém fica triste de boca cheia."] },
          { label: "Hoje não dá. Amanhã?", after: ["Amanhã.", "Vou guardar um lugar pra você na mesa."] },
        ],
      },
      en: {
        lines: ["The dorm's quiet without {o}.", "I know it wasn't easy for you.", "Can you come by today though? Everyone's a bit off."],
        replies: [
          { label: "I'll bring dinner at 7", after: ["Bring a lot.", "Nobody's sad with their mouth full."] },
          { label: "Can't today. Tomorrow?", after: ["Tomorrow.", "I'll save you a seat at the table."] },
        ],
      },
    },
  },
  {
    id: "left-cheerful", trigger: "friendLeft", traits: ["cheerful", "lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fiz a {o} prometer uma foto do almoço por dia.", "Hoje foi macarrão.", "Sinto falta dela, mas o macarrão parecia bom."] },
      en: { lines: ["I made {o} promise me one lunch photo a day.", "Today was noodles.", "I miss her, but the noodles looked good."] },
    },
  },
  {
    id: "left-competitive", trigger: "friendLeft", traits: ["competitive", "hardworking", "perfectionist"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["A {o} era quem me fazia chegar mais cedo.", "Hoje cheguei cedo e não tinha ninguém pra ganhar de mim.", "Vou treinar por nós duas."] },
      en: { lines: ["{o} was the reason I came in early.", "I came in early today and there was nobody to beat me.", "I'll practice for both of us."] },
    },
  },
  {
    id: "left-sensitive", trigger: "friendLeft", traits: ["sensitive", "shy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["a {o} deixou o moletom dela comigo", "disse que é empréstimo, até a gente se ver num palco", "então eu preciso chegar num palco, {m}"] },
      en: { lines: ["{o} left me her hoodie", "she says it's a loan, until we meet on a stage", "so I have to make it to a stage, {m}"] },
    },
  },

  /* ---------------- Refused Vanta's offer ---------------- */
  {
    id: "vanta-no-self", trigger: "vantaRefused", when: { about: "self" }, repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Sessenta milhões.", "SESSENTA.", "Você sabe quanto frango frito isso dá?", "E você disse não. Por mim."],
        replies: [
          { label: "Frango acaba. Você não", after: ["Vou bordar essa frase numa almofada."] },
          { label: "Faz valer a pena", after: ["Vou fazer.", "Começando por dormir na hora certa. Viu? Já tô valendo."] },
        ],
      },
      en: {
        lines: ["Sixty million.", "SIXTY.", "Do you know how much fried chicken that is?", "And you said no. For me."],
        replies: [
          { label: "Chicken runs out", after: ["And I don't. Got it. That's going on a pillow."] },
          { label: "Make it worth it", after: ["I will.", "Starting with going to bed on time. See? Worth it already."] },
        ],
      },
    },
  },
  {
    id: "vanta-no-self-shy", trigger: "vantaRefused", traits: ["shy", "sensitive"], when: { about: "self" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["eu ouvi atrás da porta. desculpa", "já tinha separado minhas meias, caso precisasse fazer a mala", "guardei tudo de volta", "obrigada"] },
      en: { lines: ["I was listening behind the door. sorry", "I'd already set my socks aside in case I had to pack", "I just put them back", "thank you"] },
    },
  },
  {
    id: "vanta-no-other", trigger: "vantaRefused", traits: ["competitive", "cheerful", "natural"], when: { about: "other" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Soube que a Vanta queria a {o}.", "SÓ a {o}?", "Brincadeira.", "Obrigada por segurar a gente aqui."] },
      en: { lines: ["I heard Vanta wanted {o}.", "ONLY {o}?", "Kidding.", "Thank you for holding on to us."] },
    },
  },
  {
    id: "vanta-no-work", trigger: "vantaRefused", when: { about: "other" }, repeat: "once",
    effects: [{ mood: 3 }, { mood: 5, energy: -4 }],
    text: {
      "pt-BR": {
        lines: ["Você disse não pra Vanta por causa da {o}.", "Eles vão querer dar o troco. Se faltar trabalho, eu faço o de duas.", "Tô falando sério."],
        replies: [
          { label: "Deixa que eu resolvo", after: ["Tá bom.", "Mas a minha oferta não vence."] },
          { label: "Topo. Uma vez só", after: ["Já calcei o tênis!"] },
        ],
      },
      en: {
        lines: ["You said no to Vanta because of {o}.", "They'll want to get back at us. If jobs dry up, I'll work for two.", "I'm serious."],
        replies: [
          { label: "I'll handle this one", after: ["Okay.", "But my offer doesn't expire."] },
          { label: "Deal. Just this once", after: ["My shoes are already on!"] },
        ],
      },
    },
  },

  /* ---------------- Accepted Vanta's offer (from who stayed) ---------------- */
  {
    id: "vanta-yes-any", trigger: "vantaAccepted", repeat: "once",
    effects: [{ mood: 5, energy: -2 }, { mood: 2 }],
    text: {
      "pt-BR": {
        lines: ["A {o} levou a caneca dela.", "O gancho ficou lá, vazio.", "Eu entendo as contas, {m}. Só queria que você soubesse que a gente sente."],
        replies: [
          { label: "Eu também sinto", after: ["Então vem jantar com a gente hoje.", "Pode trazer a sua caneca."] },
          { label: "Fiz pela casa toda", after: ["Eu sei.", "Me dá uns dias pra eu saber de verdade."] },
        ],
      },
      en: {
        lines: ["{o} took her mug with her.", "The hook's just there, empty.", "I get the math, {m}. I just wanted you to know we feel it."],
        replies: [
          { label: "I feel it too", after: ["Then come have dinner with us tonight.", "You can bring your own mug."] },
          { label: "It was for all of us", after: ["I know.", "Give me a few days to really know it."] },
        ],
      },
    },
  },
  {
    id: "vanta-yes-sensitive", trigger: "vantaAccepted", traits: ["sensitive", "shy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["botei um prato pra {o} hoje, sem querer", "ninguém tirou", "a gente jantou assim mesmo"] },
      en: { lines: ["I set a plate for {o} tonight by accident", "nobody took it away", "we just had dinner like that"] },
    },
  },
  {
    id: "vanta-yes-competitive", trigger: "vantaAccepted", traits: ["competitive", "hardworking", "perfectionist"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Então a {o} valia sessenta milhões.", "Eu quero valer mais do que qualquer oferta.", "E quero que você diga não."] },
      en: { lines: ["So {o} was worth sixty million.", "I want to be worth more than any offer.", "And I want you to say no."] },
    },
  },
  {
    id: "vanta-yes-later", trigger: "vantaAccepted", traits: ["cheerful", "natural", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Falei com a {o}!", "Ela disse que lá tem três elevadores e ninguém ri no corredor.", "Mandou um beijo pra todo mundo. Pra você também."] },
      en: { lines: ["I talked to {o}!", "She says they have three elevators and nobody laughs in the hallway.", "She sends everyone a hug. You too."] },
    },
  },

  /* ---------------- Room renovated ---------------- */
  {
    id: "room-studio", trigger: "renovated", when: { room: "studio" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["O estúdio novo tem cheiro de carro zero.", "Gravei só a minha respiração pra testar.", "Ficou LINDA, {m}. Imagina quando eu cantar."] },
      en: { lines: ["The new studio smells like a brand-new car.", "I recorded myself breathing, just to test it.", "It sounds GORGEOUS, {m}. Imagine when I sing."] },
    },
  },
  {
    id: "room-dorm", trigger: "renovated", when: { room: "dorm" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["O chuveiro novo esquenta DE PRIMEIRA.", "Teve gente chorando no corredor.", "Fui eu. Obrigada pela obra."] },
      en: { lines: ["The new shower gets hot RIGHT AWAY.", "Someone was crying in the hallway.", "It was me. Thank you for fixing this place up."] },
    },
  },
  {
    id: "room-cafe", trigger: "renovated", when: { room: "cafe" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["O café abriu e eu já tenho mesa favorita.", "É a da janela.", "Você que mandou fazer, então avisa as outras que ela é minha?"] },
      en: { lines: ["The café's open and I already have a favorite table.", "The one by the window.", "You had it built, so can you tell the others it's mine?"] },
    },
  },
  {
    id: "room-practice", trigger: "renovated", when: { room: "practice" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Abri os braços na sala nova e não bati em ninguém!", "Fiz de novo só pra ter certeza.", "A {o} agradece. O nariz dela também."] },
      en: { lines: ["I spread my arms in the new room and didn't hit anyone!", "Did it again just to be sure.", "{o} says thanks. So does her nose."] },
    },
  },
  {
    id: "room-dorm-lazy", trigger: "renovated", traits: ["lazy"], when: { room: "dorm" }, repeat: "once",
    effects: [{ mood: 4 }, { energy: 4 }],
    text: {
      "pt-BR": {
        lines: ["Minha cama nova não range.", "Agora ninguém sabe a hora que eu levanto pra comer.", "Você investiu no meu sonho, {m}. Literalmente."],
        replies: [
          { label: "Agora eu sei a hora", after: ["Droga.", "Divido o pudim com você se ficar entre nós."] },
          { label: "Então vai sonhar", after: ["Ordem da chefia é ordem da chefia."] },
        ],
      },
      en: {
        lines: ["My new bed doesn't creak.", "Now nobody knows what time I get up to eat.", "You invested in my dreams, {m}. Literally."],
        replies: [
          { label: "Well, now I know", after: ["Darn.", "I'll split my pudding with you if this stays between us."] },
          { label: "Then go dream", after: ["Orders are orders."] },
        ],
      },
    },
  },

  /* ---------------- A long time without talking ---------------- */
  {
    id: "silence-any", trigger: "longSilence", repeat: "repeatable",
    effects: [{ mood: 5, energy: -2 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Oi! Só pra lembrar que eu ainda moro aqui.", "Faz um tempo que a gente não conversa."],
        replies: [
          { label: "Me conta tudo", after: ["TUDO?", "Senta que lá vem. Primeiro: a guerra do pote de kimchi."] },
          { label: "Semana corrida, desculpa", after: ["Eu vi. Tem luz na sua sala até tarde.", "Dorme também, tá?"] },
        ],
      },
      en: {
        lines: ["Hi! Just a reminder that I still live here.", "We haven't talked in a while."],
        replies: [
          { label: "Tell me everything", after: ["EVERYTHING?", "Get comfortable. First up: the great kimchi jar war."] },
          { label: "Busy week, I'm sorry", after: ["I noticed. Your office light is on until late.", "You sleep too, okay?"] },
        ],
      },
    },
  },
  {
    id: "silence-shy", trigger: "longSilence", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 6, energy: -2 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: ["escrevi essa mensagem três vezes e apaguei as três", "oi"],
        replies: [
          { label: "Oi! O que dizia a 1ª?", after: ["que eu aprendi a assobiar", "e não tinha pra quem contar"] },
          { label: "Que bom que mandou", after: ["era só isso mesmo", "mas agora tô mais feliz"] },
        ],
      },
      en: {
        lines: ["I wrote this message three times and deleted all three", "hi"],
        replies: [
          { label: "Hi! What did #1 say?", after: ["that I learned how to whistle", "and had nobody to tell"] },
          { label: "Glad you sent this one", after: ["that was all, really", "but I'm happier now"] },
        ],
      },
    },
  },
  {
    id: "silence-competitive", trigger: "longSilence", traits: ["competitive", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fiz uma aposta com a {o}: quem de nós duas você chama primeiro.", "Já faz dias. Ninguém tá ganhando.", "Me salva aí."] },
      en: { lines: ["{o} and I have a bet on which one of us you'd text first.", "It's been days. Nobody's winning.", "Help me out here."] },
    },
  },
  {
    id: "silence-knock", trigger: "longSilence", traits: ["cheerful", "lazy"], repeat: "repeatable",
    effects: [{ mood: 5, energy: -2 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: ["Testando. Um, dois, três.", "Se você estiver aí, dá uma batidinha na parede."],
        replies: [
          { label: "*toc toc*", after: ["ESCUTEI!", "A casa inteira escutou. Agora tá todo mundo acordado."] },
          { label: "Tô aqui. Fala comigo", after: ["Era só saudade mesmo.", "Mas já que perguntou: acabou o papel higiênico."] },
        ],
      },
      en: {
        lines: ["Testing. One, two, three.", "If you're there, knock on the wall."],
        replies: [
          { label: "*knock knock*", after: ["I HEARD IT!", "The whole house heard it. Everybody's up now."] },
          { label: "I'm here. Talk to me", after: ["I just missed you, really.", "But since you asked: we're out of toilet paper."] },
        ],
      },
    },
  },
  {
    id: "silence-subject", trigger: "longSilence", traits: ["hardworking", "perfectionist"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 5, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["Assunto: notícias (nada grave).", "Estou bem. Dormi direito. Treinei direito.", "Falta só uma resposta direito. Um “oi” já serve."],
        replies: [
          { label: "Oi", after: ["Recebido. Muito obrigada.", "(Eu sorri.)"] },
          { label: "Assunto: desculpa", after: ["Assunto: tudo bem.", "Assunto 2: você jantou?"] },
        ],
      },
      en: {
        lines: ["Subject: news (nothing serious).", "I'm well. I slept properly. I practiced properly.", "All that's missing is a proper reply. A “hi” will do."],
        replies: [
          { label: "Hi", after: ["Received. Thank you very much.", "(I smiled.)"] },
          { label: "Subject: sorry", after: ["Subject: it's okay.", "Subject 2: have you had dinner?"] },
        ],
      },
    },
  },
  {
    id: "silence-pudding", trigger: "longSilence", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Oi, {m}! Outro dia eu deixei um pudim na sua mesa.", "Voltei mais tarde e ele tinha sumido.", "Se foi você, de nada. Se não foi, a gente tem um problema."] },
      en: { lines: ["Hi, {m}! The other day I left a pudding on your desk.", "I came back later and it was gone.", "If it was you, you're welcome. If it wasn't, we have a problem."] },
    },
  },

  /* ---------------- Her introduction video went online (she writes): true for any idea, any take ---------------- */
  {
    id: "video-any", trigger: "videoOut", repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Meu vídeo tá no ar!", "Eu disse que ia olhar os comentários uma vez só.", "Já sei todos de cor."],
        replies: [
          { label: "Qual é o seu favorito?", after: ["O que diz “quem é ela?”.", "Eu fico respondendo em voz alta: sou EU."] },
          { label: "Agora guarda o celular", after: ["Guardei.", "Na mão. Mas guardei."] },
        ],
      },
      en: {
        lines: ["My video's online!", "I said I'd check the comments just once.", "I know them all by heart now."],
        replies: [
          { label: "Which one's your fave?", after: ["The one that says “who IS she?”", "I keep answering out loud: it's ME."] },
          { label: "Okay, phone away now", after: ["It's away.", "In my hand. But away."] },
        ],
      },
    },
  },
  {
    id: "video-grandma", trigger: "videoOut", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Minha avó viu o vídeo e me ligou na hora.", "Quis saber se eu já tinha jantado e por que ninguém me deu um casaco.", "Melhor crítica até agora."] },
      en: { lines: ["My grandma saw the video and called me right away.", "She asked if I'd had dinner and why nobody gave me a coat.", "Best review so far."] },
    },
  },
  {
    id: "video-stranger", trigger: "videoOut", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["Uma pessoa que eu não conheço escreveu o meu nome.", "Certinho. Com todas as letras."],
        replies: [
          { label: "Vai se acostumando", after: ["Não quero me acostumar, não.", "Quero achar estranho pra sempre."] },
          { label: "Responde com um oi", after: ["Respondi “oi”.", "Levei vinte minutos. Ficou bom."] },
        ],
      },
      en: {
        lines: ["Somebody I've never met wrote my name.", "Spelled right. Every letter."],
        replies: [
          { label: "Get used to it", after: ["I don't want to get used to it.", "I want it to feel weird forever."] },
          { label: "Write back. Say hi", after: ["I wrote “hi”.", "It took me twenty minutes. It's a good one."] },
        ],
      },
    },
  },
  {
    id: "video-curtain", trigger: "videoOut", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["oi", "assisti ao vídeo atrás da cortina", "não adiantou. era eu do mesmo jeito", "acho que gostei dela"],
        replies: [
          { label: "Eu também gostei dela", after: ["vou contar pra ela", "contei. ela tá sorrindo"] },
          { label: "Já pode sair da cortina", after: ["saí", "aqui fora também é bom"] },
        ],
      },
      en: {
        lines: ["hi", "I watched the video from behind the curtain", "it didn't help. it was still me", "I think I liked her"],
        replies: [
          { label: "I liked her too", after: ["I'll let her know", "told her. she's smiling"] },
          { label: "You can come out now", after: ["I'm out", "it's nice out here too"] },
        ],
      },
    },
  },
  {
    id: "video-mute", trigger: "videoOut", traits: ["shy", "perfectionist"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Primeiro eu assisti sem som.", "Depois, só o som, sem olhar.", "Amanhã eu junto os dois. Com calma."] },
      en: { lines: ["First I watched it with no sound.", "Then just the sound, no looking.", "Tomorrow I'll put the two together. Slowly."] },
    },
  },
  {
    id: "video-list", trigger: "videoOut", traits: ["perfectionist", "hardworking"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Fiz uma lista do que eu mudaria no meu vídeo. Nove itens.", "A {o} pegou a caneta e riscou oito.", "Sobrou “respirar antes do oi”. Esse eu aceito."] },
      en: { lines: ["I made a list of what I'd change in my video. Nine items.", "{o} took the pen and crossed out eight.", "“Breathe before saying hi” is still on there. Fair enough."] },
    },
  },
  {
    id: "video-next", trigger: "videoOut", traits: ["hardworking", "competitive"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Já sei o que fazer melhor no próximo vídeo.", "É só um por pessoa?", "Então eu guardo pra quando a gente tiver um clipe."],
        replies: [
          { label: "Guarda. Vai ter clipe", after: ["Anotei a data desta conversa.", "Agora é promessa."] },
          { label: "Hoje, só comemora", after: ["Comemorar. Certo.", "Quanto tempo leva, em média?"] },
        ],
      },
      en: {
        lines: ["I already know what I'd do better in my next video.", "It's only one each?", "Then I'm saving it for when we have a music video."],
        replies: [
          { label: "Save it. We'll have one", after: ["I wrote down today's date.", "That's a promise now."] },
          { label: "Tonight, just celebrate", after: ["Celebrate. Right.", "How long does that take, on average?"] },
        ],
      },
    },
  },
  {
    id: "video-elevator", trigger: "videoOut", traits: ["competitive", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["O moço que veio ver o elevador me reconheceu do vídeo!", "O elevador continua quebrado.", "Mas ele me RECONHECEU."] },
      en: { lines: ["The guy who came to look at the elevator recognized me from the video!", "The elevator's still broken.", "But he RECOGNIZED me."] },
    },
  },
  {
    id: "video-sticker", trigger: "videoOut", traits: ["natural", "cheerful"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Eu nem lembrava que tinha feito aquela cara no vídeo!", "A câmera ligou e eu fui indo.", "Já fizeram figurinha. A {o} me mandou catorze."] },
      en: { lines: ["I didn't even remember making that face in the video!", "The camera came on and I just went with it.", "It's a sticker now. {o} has sent it to me fourteen times."] },
    },
  },
  {
    id: "video-pajamas", trigger: "videoOut", traits: ["cheerful", "lazy"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Meu vídeo tá no ar e eu tô de pijama.", "Famosa E de pijama.", "Eu não sabia que dava pra ter os dois."],
        replies: [
          { label: "Pijama de estrela", after: ["Vou desenhar uma estrelinha nele!", "Duas. Uma pra você."] },
          { label: "Volta pra cama, famosa", after: ["Melhor cargo que eu já tive."] },
        ],
      },
      en: {
        lines: ["My video's online and I'm in my pajamas.", "Famous AND in pajamas.", "I didn't know you could have both."],
        replies: [
          { label: "Those are star pajamas", after: ["I'm drawing a little star on them!", "Two. One's for you."] },
          { label: "Back to bed, superstar", after: ["Best job title I've ever had."] },
        ],
      },
    },
  },
  {
    id: "video-shortest", trigger: "videoOut", traits: ["lazy", "sensitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Três tomadas. Foi o trabalho mais curto da minha vida.", "E é o que eu mais fico lembrando.", "Vou deitar e lembrar mais um pouco."] },
      en: { lines: ["Three takes. Shortest job of my life.", "And it's the one I keep thinking about.", "I'm going to lie down and think about it some more."] },
    },
  },

  /* ---------------- The group's own song came out (from somebody who sang it on stage): true for any grade ---------------- */
  {
    id: "song-wings", trigger: "songOut", repeat: "once",
    effects: [{ mood: 4 }, { mood: 5, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["A gente cantou uma música NOSSA.", "No último refrão eu olhei pra coxia.", "Você tava cantando também. Eu vi."],
        replies: [
          { label: "Eu só mexi a boca", after: ["Então você mexe a boca muito alto."] },
          { label: "Sei a letra inteira", after: ["Prova.", "...", "Tá, provou. Ensaio amanhã às oito. Você no coro."] },
        ],
      },
      en: {
        lines: ["We sang a song that's OURS.", "In the last chorus I looked into the wings.", "You were singing too. I saw you."],
        replies: [
          { label: "I just moved my lips", after: ["Then you have very loud lips."] },
          { label: "I know every word", after: ["Prove it.", "...", "Okay, proven. Rehearsal's at eight tomorrow. You're on backup."] },
        ],
      },
    },
  },
  {
    id: "song-three-blocks", trigger: "songOut", repeat: "once",
    text: {
      "pt-BR": { lines: ["A nossa música saiu de um carro parado no sinal.", "O sinal abriu e eu fui andando atrás. Três quarteirões.", "Eu canto nela e mesmo assim queria ouvir o final."] },
      en: { lines: ["Our song came out of a car stopped at a red light.", "The light changed and I walked after it. Three blocks.", "I'm ON it, and I still wanted to hear the end."] },
    },
  },
  {
    id: "song-tea-stain", trigger: "songOut", repeat: "once",
    text: {
      "pt-BR": { lines: ["Guardei a folha da letra que a gente rabiscou no estúdio.", "Tem uma mancha de chá bem em cima da minha parte.", "É a minha parte favorita da folha."] },
      en: { lines: ["I kept the lyric sheet we scribbled all over in the studio.", "There's a tea stain right on top of my part.", "It's my favorite part of the page."] },
    },
  },
  {
    id: "song-lights-on", trigger: "songOut", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["na gravação eu pedi pra apagarem a luz do estúdio", "no palco não dava pra pedir", "cantei com todas acesas"],
        replies: [
          { label: "E todo mundo te viu", after: ["eu também me vi", "não foi ruim"] },
          { label: "Hoje pode apagar", after: ["apaguei", "boa noite. ainda tô cantando baixinho"] },
        ],
      },
      en: {
        lines: ["when we recorded, I asked them to turn off the studio lights", "you can't ask for that on stage", "I sang with every single one on"],
        replies: [
          { label: "And everybody saw you", after: ["I saw me too", "it wasn't bad"] },
          { label: "Lights off tonight", after: ["they're off", "good night. I'm still singing, just quietly"] },
        ],
      },
    },
  },
  {
    id: "song-four-seconds", trigger: "songOut", traits: ["shy", "perfectionist"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Na minha parte eu olhei direto pra plateia.", "Quatro segundos. Eu contei.", "Da próxima vez eu chego a cinco."] },
      en: { lines: ["During my part I looked straight at the crowd.", "Four seconds. I counted.", "Next time I'm going for five."] },
    },
  },
  {
    id: "song-smile", trigger: "songOut", traits: ["perfectionist", "hardworking"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Comparei a versão do palco com a do estúdio.", "Tem uma palavra que saiu diferente. Fui ver por quê.", "A gente tava sorrindo no meio dela. Não vou corrigir."] },
      en: { lines: ["I compared the stage version with the studio one.", "One word came out different. I went back to see why.", "We were smiling in the middle of it. I'm not fixing that."] },
    },
  },
  {
    id: "song-weekly", trigger: "songOut", traits: ["hardworking", "competitive"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Perguntei pra Han Seol de quanto em quanto tempo sai a parada.", "Uma vez por semana.", "Uma VEZ. Por SEMANA. Como é que as pessoas esperam?"],
        replies: [
          { label: "Ensaiando a próxima", after: ["Faz sentido.", "Já tô na sala."] },
          { label: "Dormindo, por exemplo", after: ["Interessante.", "Sete noites. Dá pra fazer."] },
        ],
      },
      en: {
        lines: ["I asked Han Seol how often the chart comes out.", "Once a week.", "ONCE. A WEEK. How do people wait that long?"],
        replies: [
          { label: "They rehearse the next", after: ["That makes sense.", "I'm already in the practice room."] },
          { label: "They sleep, mostly", after: ["Interesting.", "Seven nights. I can do that."] },
        ],
      },
    },
  },
  {
    id: "song-better", trigger: "songOut", traits: ["competitive", "natural"], repeat: "once",
    effects: [{ mood: 4 }, { mood: 3, energy: 1 }],
    text: {
      "pt-BR": {
        lines: ["Na minha parte eu ia fazer igual ao ensaio.", "Aí a luz bateu e eu fiz melhor.", "Quer dizer, diferente. Você decide."],
        replies: [
          { label: "Melhor", after: ["Vou fingir que eu já sabia."] },
          { label: "Diferente. E eu gostei", after: ["Isso é “melhor” com educação.", "Aceito."] },
        ],
      },
      en: {
        lines: ["I was going to do my part just like in rehearsal.", "Then the light hit and I did it better.", "I mean, different. You decide."],
        replies: [
          { label: "Better", after: ["I'm going to act like I already knew."] },
          { label: "Different. I liked it", after: ["That's a polite “better”.", "I'll take it."] },
        ],
      },
    },
  },
  {
    id: "song-last-line", trigger: "songOut", traits: ["natural", "cheerful"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Tinha uma moça na plateia cantando a última linha com a gente!", "A música tinha TRÊS MINUTOS de vida!", "Como ela já sabia?"] },
      en: { lines: ["There was a girl in the crowd singing the last line with us!", "The song was THREE MINUTES old!", "How did she already know it?"] },
    },
  },
  {
    id: "song-shower", trigger: "songOut", traits: ["cheerful", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Cantei a nossa música no chuveiro e a {o} fez o coro lá do corredor.", "Alguém bateu o ritmo numa panela.", "Este prédio não tem mais silêncio. Que delícia."] },
      en: { lines: ["I sang our song in the shower and {o} did the backup from the hallway.", "Somebody kept the beat on a pot.", "This building doesn't do quiet anymore. I love it."] },
    },
  },
  {
    id: "song-floor", trigger: "songOut", traits: ["lazy", "sensitive"], repeat: "once",
    effects: [{ mood: 1, energy: 4 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: ["Depois do palco eu deitei no chão da sala de ensaio.", "Foi aqui que a gente aprendeu a música. O chão sabe a letra.", "Posso ficar mais um pouquinho?"],
        replies: [
          { label: "Fica. Eu apago a luz", after: ["Obrigada.", "O chão também agradece."] },
          { label: "Levanta, que tem bolo", after: ["Que bolo?", "JÁ LEVANTEI"] },
        ],
      },
      en: {
        lines: ["After the stage I went and lay down on the practice room floor.", "This is where we learned the song. The floor knows the words.", "Can I stay a little longer?"],
        replies: [
          { label: "Stay. I'll get the light", after: ["Thank you.", "The floor says thanks too."] },
          { label: "Get up, there's cake", after: ["What cake?", "I'M UP"] },
        ],
      },
    },
  },

  /* ---------------- A week before the final evaluation: with or without every goal met, so nobody says it is certain ---------------- */
  {
    id: "final-soon-stairs", trigger: "finalSoon", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Subi a escada inteira cantando a minha parte da avaliação final.", "No degrau trinta e dois eu lembrei que era pra respirar."],
        replies: [
          { label: "Respira no dezesseis", after: ["Testei.", "Cheguei lá em cima viva E afinada."] },
          { label: "Amanhã, de elevador", after: ["Elevador tem eco.", "Você acabou de criar um monstro."] },
        ],
      },
      en: {
        lines: ["I climbed the whole staircase singing my part for the final evaluation.", "On step thirty-two I remembered I was supposed to breathe."],
        replies: [
          { label: "Breathe on sixteen", after: ["Tested it.", "I got to the top alive AND in tune."] },
          { label: "Take the elevator", after: ["Elevators have echo.", "You've just created a monster."] },
        ],
      },
    },
  },
  {
    id: "final-soon-star", trigger: "finalSoon", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Marquei a avaliação final no calendário com um X.", "Parecia que tinham cancelado.", "Troquei por uma estrela. Agora parece aniversário."] },
      en: { lines: ["I marked the final evaluation on the calendar with an X.", "It looked like it was canceled.", "I changed it to a star. Now it looks like a birthday."] },
    },
  },
  {
    id: "final-soon-dream", trigger: "finalSoon", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Sonhei com a avaliação final.", "A banca inteira era o gato da padaria.", "Ele me deu B e dormiu. Acordei muito confiante."] },
      en: { lines: ["I dreamed about the final evaluation.", "The whole panel was the bakery cat.", "He gave me a B and fell asleep. I woke up feeling great."] },
    },
  },
  {
    id: "final-soon-plant", trigger: "finalSoon", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["ensaiei pra avaliação final na frente da planta do escritório", "ela não desviou o olhar nenhuma vez", "agora só falta fazer isso com pessoas"],
        replies: [
          { label: "Começa comigo", after: ["tá", "mas você vai ter que ficar na janela sem piscar, igual a ela"] },
          { label: "A planta aprovou", after: ["ela mexeu uma folha", "eu vi. vou dormir com isso"] },
        ],
      },
      en: {
        lines: ["I rehearsed for the final evaluation in front of the office plant", "it never once looked away", "now I just have to do that with people"],
        replies: [
          { label: "Start with me", after: ["okay", "but you have to stand by the window and not blink, like the plant"] },
          { label: "The plant approves", after: ["it moved a leaf", "I saw it. I'm going to sleep on that"] },
        ],
      },
    },
  },
  {
    id: "final-soon-thirty", trigger: "finalSoon", traits: ["competitive", "hardworking"], repeat: "repeatable",
    effects: [{ energy: 4, mood: -1 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["Passei a minha apresentação trinta vezes hoje.", "A {o} passou trinta e uma.", "Alguém precisa parar uma de nós."],
        replies: [
          { label: "As duas, pro sofá", after: ["Empate técnico.", "O sofá é bom. Não conta pra ela."] },
          { label: "Trinta já bastam", after: ["Ouviu, {o}? TRINTA JÁ BASTAM.", "Ela fez trinta e duas só de birra."] },
        ],
      },
      en: {
        lines: ["I ran my performance thirty times today.", "{o} did thirty-one.", "Somebody needs to stop one of us."],
        replies: [
          { label: "Both of you, couch", after: ["A technical tie.", "It's a nice couch. Don't tell her I said so."] },
          { label: "Thirty is plenty", after: ["Hear that, {o}? THIRTY IS PLENTY.", "She did thirty-two out of spite."] },
        ],
      },
    },
  },
  {
    id: "final-soon-thanks", trigger: "finalSoon", traits: ["cheerful", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Ensaiei até o agradecimento da avaliação final!", "Agradeci a você, ao padeiro, à escada e ao meu tênis esquerdo.", "O direito ficou chateado. Vou refazer."] },
      en: { lines: ["I even rehearsed my thank-you speech for the final evaluation!", "I thanked you, the baker, the stairs and my left shoe.", "The right one got upset. I'm redoing it."] },
    },
  },
  {
    id: "final-soon-plan", trigger: "finalSoon", traits: ["lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Meu plano pra semana da avaliação final:", "1. dormir", "2. brilhar", "Não é preguiça. É estratégia em dois passos."] },
      en: { lines: ["My plan for final evaluation week:", "1. sleep", "2. shine", "It's not laziness. It's a two-step strategy."] },
    },
  },
  {
    id: "final-soon-iron", trigger: "finalSoon", traits: ["perfectionist"], repeat: "repeatable",
    effects: [{ energy: 4 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["Passei a ferro a minha roupa da avaliação final.", "Depois a da {o}. Depois a cortina.", "Acho que eu tô nervosa."],
        replies: [
          { label: "Larga o ferro. Chá", after: ["Larguei.", "O chá ajudou. A toalha da mesa vai ficar amassada e eu vou ser forte."] },
          { label: "Tenho uma camisa aqui", after: ["ME DÁ", "Obrigada. Eu precisava disso."] },
        ],
      },
      en: {
        lines: ["I ironed my outfit for the final evaluation.", "Then {o}'s. Then the curtain.", "I think I'm nervous."],
        replies: [
          { label: "Iron down. Have tea", after: ["It's down.", "The tea helped. The tablecloth will stay wrinkled and I will be strong."] },
          { label: "I have a shirt here", after: ["GIVE IT", "Thank you. I needed that."] },
        ],
      },
    },
  },

  /* ---------------- The seven are chosen: written by one of the seven, whatever her position ---------------- */
  {
    id: "final-passed-name", trigger: "finalPassed", repeat: "once",
    effects: [{ mood: 5 }, { mood: 3, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Quando você disse o meu nome, eu olhei pra trás.", "Pra ver se tinha outra pessoa com o mesmo nome.", "Não tinha. Era eu."],
        replies: [
          { label: "Sempre foi você", after: ["...", "Vou guardar essa mensagem junto com a chave do dormitório."] },
          { label: "Respira e liga pra casa", after: ["Liguei.", "Minha mãe gritou tanto que a vizinha dela me deu parabéns também."] },
        ],
      },
      en: {
        lines: ["When you said my name, I looked behind me.", "To see if there was somebody else with the same name.", "There wasn't. It was me."],
        replies: [
          { label: "It was always you", after: ["...", "I'm keeping this message with my dorm key."] },
          { label: "Breathe, then call home", after: ["I called.", "My mom screamed so loud that her neighbor congratulated me too."] },
        ],
      },
    },
  },
  {
    id: "final-passed-board", trigger: "finalPassed", repeat: "once",
    text: {
      "pt-BR": { lines: ["Três da manhã. Fui beber água e parei na frente do quadro.", "Li os sete nomes em voz alta.", "Aí apaguei a luz e li de novo. Já sei de cor."] },
      en: { lines: ["Three in the morning. I went for water and stopped at the board.", "I read the seven names out loud.", "Then I turned off the light and read them again. I know them by heart."] },
    },
  },
  {
    id: "final-passed-write", trigger: "finalPassed", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["eu tô entre as sete", "escrevi isso pra ver se parecia verdade", "pareceu um pouquinho"],
        replies: [
          { label: "É verdade inteira", after: ["eu tô entre as sete", "agora pareceu mais"] },
          { label: "Dorme e lê amanhã", after: ["tá", "vou deixar aberto no travesseiro"] },
        ],
      },
      en: {
        lines: ["I'm one of the seven", "I typed that to see if it looked true", "it did, a little"],
        replies: [
          { label: "It's completely true", after: ["I'm one of the seven", "it looks truer now"] },
          { label: "Sleep, read it again", after: ["okay", "I'll leave it open on my pillow"] },
        ],
      },
    },
  },
  {
    id: "final-passed-face", trigger: "finalPassed", traits: ["competitive", "perfectionist"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Eu tinha ensaiado uma cara de surpresa, bem elegante.", "Não usei.", "Saiu uma de verdade. Tem foto. Apaga essa foto."] },
      en: { lines: ["I had rehearsed a very elegant surprised face.", "I didn't use it.", "A real one came out. There's a photo. Delete the photo."] },
    },
  },
  {
    id: "final-passed-grandma", trigger: "finalPassed", traits: ["cheerful", "natural"], repeat: "once",
    text: {
      "pt-BR": { lines: ["LIGUEI PRA TODO MUNDO", "Minha avó quis saber se tem alguém fazendo sopa pra mim.", "Passei pra Han Seol. Faz duas horas. Agora elas trocam receita."] },
      en: { lines: ["I CALLED EVERYBODY", "My grandma wanted to know if someone's making me soup.", "I handed the phone to Han Seol. That was two hours ago. They're trading recipes."] },
    },
  },
  {
    id: "final-passed-shoe", trigger: "finalPassed", traits: ["hardworking", "lazy"], repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 3, energy: 1 }],
    text: {
      "pt-BR": {
        lines: ["Meu tênis de ensaio furou hoje. Justo hoje.", "Como se dissesse: “pronto, chegamos”.", "Posso pendurar ele na sala?"],
        replies: [
          { label: "Na parede, com moldura", after: ["A {o} achou nojento.", "Depois pediu pra pendurar o dela do lado."] },
          { label: "Lava antes, por favor", after: ["Justo.", "Lavei. Agora ele é o mais bonito da casa."] },
        ],
      },
      en: {
        lines: ["My practice shoe got a hole in it today. Today, of all days.", "Like it was saying: “okay, we're here”.", "Can I hang it in the practice room?"],
        replies: [
          { label: "On the wall, framed", after: ["{o} said it was gross.", "Then she asked to hang hers next to it."] },
          { label: "Wash it first, please", after: ["Fair.", "It's clean. It's now the best-looking thing in the building."] },
        ],
      },
    },
  },

  /* ---------------- The final evaluation moved to the end of next month: a goal is missing, or the score. No text says which ---------------- */
  {
    id: "final-later-outfit", trigger: "finalPostponed", repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Fui guardar a roupa da apresentação.", "Aí pensei: pra quê? Mês que vem eu uso.", "Ficou pendurada na porta. Toda manhã a gente se cumprimenta."],
        replies: [
          { label: "Dá um nome pra ela", after: ["Falta Pouco.", "Bom dia, Falta Pouco."] },
          { label: "Descansem, vocês duas", after: ["Ela no cabide, eu na cama.", "Ninguém amassa."] },
        ],
      },
      en: {
        lines: ["I went to put my stage outfit away.", "Then I thought: why? I'm wearing it next month.", "It's hanging on my door. We greet each other every morning."],
        replies: [
          { label: "Give it a name", after: ["Almost There.", "Good morning, Almost There."] },
          { label: "Get some rest, you two", after: ["It gets the hanger, I get the bed.", "Nobody wrinkles."] },
        ],
      },
    },
  },
  {
    id: "final-later-dinners", trigger: "finalPostponed", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Mais um mês.", "Fiz a conta: são uns trinta jantares com todo mundo na mesma mesa.", "Dito assim, nem dá pra reclamar."] },
      en: { lines: ["One more month.", "I did the math: that's about thirty dinners with everyone at the same table.", "When you put it like that, I can't even complain."] },
    },
  },
  {
    id: "final-later-list", trigger: "finalPostponed", traits: ["competitive", "hardworking", "perfectionist"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Fiz uma lista do que dá pra melhorar em um mês.", "Coube numa página.", "Quando eu cheguei aqui, ia precisar de um caderno."],
        replies: [
          { label: "Cola na geladeira", after: ["Colei.", "Alguém já riscou o item 3. Era “rir menos no ensaio”."] },
          { label: "Item 1: dormir", after: ["Esse não tava na lista.", "...Agora tá."] },
        ],
      },
      en: {
        lines: ["I made a list of what I can improve in a month.", "It fits on one page.", "When I first got here, I'd have needed a notebook."],
        replies: [
          { label: "Put it on the fridge", after: ["Done.", "Someone already crossed out number 3. It was “laugh less in practice”."] },
          { label: "Number 1: sleep", after: ["That wasn't on the list.", "...It is now."] },
        ],
      },
    },
  },
  {
    id: "final-later-relief", trigger: "finalPostponed", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["posso contar uma coisa?", "eu fiquei um pouquinho aliviada", "a minha coragem tava quase chegando. agora dá tempo dela estacionar"],
        replies: [
          { label: "Eu guardo a vaga dela", after: ["obrigada", "ela é meio lenta, mas é grande"] },
          { label: "Ela dorme bem também?", after: ["melhor do que eu", "vou copiar"] },
        ],
      },
      en: {
        lines: ["can I tell you something?", "I was a little bit relieved", "my courage was almost here. now it has time to park"],
        replies: [
          { label: "I'll save it a spot", after: ["thank you", "it's kind of slow, but it's big"] },
          { label: "Does it sleep well?", after: ["better than I do", "I'm going to copy it"] },
        ],
      },
    },
  },
  {
    id: "final-later-baker", trigger: "finalPostponed", traits: ["cheerful", "natural", "lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Avisei o padeiro que vai ter mais um mês de ensaio.", "Ele disse “oba” e pôs mais um pão no saco.", "Pelo menos alguém aqui planejou isso direito."] },
      en: { lines: ["I told the baker we've got one more month of practice.", "He said “great” and put an extra bun in the bag.", "At least somebody planned this well."] },
    },
  },

  /* ---------------- Not one of the seven: she stays, she trains, and she is fine. Warm, never a complaint ---------------- */
  {
    id: "reserve-poster", trigger: "reserve", repeat: "once",
    text: {
      "pt-BR": { lines: ["Escolhi o melhor lugar do corredor pro cartaz das sete.", "Sobrou um espaço do lado.", "Eu medi. Cabe outro cartaz."] },
      en: { lines: ["I picked the best spot in the hallway for the poster of the seven.", "There was some space left next to it.", "I measured. Another poster fits."] },
    },
  },
  {
    id: "reserve-pancakes", trigger: "reserve", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 3, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Conferi tudo hoje: mesma cama, mesma caneca, mesmo lugar na mesa.", "Reserva é igualzinho.", "Amanhã tem treino, né?"],
        replies: [
          { label: "Tem. Panqueca antes", after: ["ENTÃO NÃO É IGUAL.", "É melhor. Já tô de avental."] },
          { label: "Às oito, como sempre", after: ["“Como sempre.”", "Gostei dessa parte."] },
        ],
      },
      en: {
        lines: ["I checked everything today: same bed, same mug, same seat at the table.", "Being a reserve is exactly the same.", "We've got practice tomorrow, right?"],
        replies: [
          { label: "Yes. Pancakes first", after: ["THEN IT'S NOT THE SAME.", "It's better. I've got my apron on."] },
          { label: "At eight, as always", after: ["“As always.”", "I like that part."] },
        ],
      },
    },
  },
  {
    id: "reserve-notebook", trigger: "reserve", traits: ["competitive", "hardworking"], repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 3, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Comecei um caderno novo.", "Na capa eu escrevi “Próximo grupo”.", "Na primeira página: “lugar 1: eu”. Faltam seis."],
        replies: [
          { label: "Bom começo de lista", after: ["Eu sei.", "Aceito sugestões pro lugar 2, mas eu que decido."] },
          { label: "Começa amanhã às oito", after: ["Sete e meia.", "Eu levo a caneta."] },
        ],
      },
      en: {
        lines: ["I started a new notebook.", "On the cover I wrote “Next group”.", "Page one: “spot 1: me”. Six to go."],
        replies: [
          { label: "That's a good start", after: ["I know.", "I'm taking suggestions for spot 2, but I decide."] },
          { label: "Start at eight tomorrow", after: ["Seven thirty.", "I'll bring the pen."] },
        ],
      },
    },
  },
  {
    id: "reserve-hands", trigger: "reserve", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 3, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["segurei a mão da {o} na hora dos nomes", "ela apertou mais forte do que eu", "acho que eu sou boa nisso. em segurar"],
        replies: [
          { label: "É a melhor da casa", after: ["vou pôr no meu currículo", "logo abaixo de “canta bem”. porque eu canto"] },
          { label: "E quem segura a sua?", after: ["três pessoas", "é um problema de logística"] },
        ],
      },
      en: {
        lines: ["I held {o}'s hand while you read the names", "she squeezed harder than I did", "I think I'm good at that. at holding on"],
        replies: [
          { label: "Best in the building", after: ["I'm putting it on my resume", "right under “sings well”. because I do"] },
          { label: "And who holds yours?", after: ["three people", "it's a logistics problem"] },
        ],
      },
    },
  },
  {
    id: "reserve-cheer", trigger: "reserve", traits: ["cheerful", "natural", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Virei presidente da torcida das sete! Eu me elegi.", "Já tenho faixa, apito e um grito de guerra.", "O próximo grito vai ser pra mim, então caprichei na rima."] },
      en: { lines: ["I'm the president of the seven's cheering section! I elected myself.", "I've got a banner, a whistle and a chant.", "The next chant will be for me, so I worked hard on the rhyme."] },
    },
  },
  {
    id: "reserve-thursday", trigger: "reserve", traits: ["perfectionist", "competitive"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Assisti ao ensaio das sete e anotei quatro coisas.", "Elas pediram pra ver a lista. Depois pediram pra eu voltar.", "Agora eu tenho hora marcada toda quinta."] },
      en: { lines: ["I watched the seven rehearse and wrote down four things.", "They asked to see the list. Then they asked me to come back.", "I now have an appointment every Thursday."] },
    },
  },

  /* ---------------- Fase 2: the group has a concept. Written by one of the seven; only the ones with `when.concept` say which one ---------------- */
  {
    id: "concept-mirror", trigger: "concept", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Experimentei o conceito novo no espelho do banheiro.", "Ainda sem a roupa. Só a cara.", "Alguém bateu na porta e perguntou se eu tava bem."],
        replies: [
          { label: "E você tava bem?", after: ["Eu tava EM CONCEITO.", "Vou voltar pro espelho. Ele me entende."] },
          { label: "Deixa a cara descansar", after: ["Descansou.", "Caiu no sofá e levou o resto de mim junto."] },
        ],
      },
      en: {
        lines: ["I tried on the new concept in the bathroom mirror.", "No outfit yet. Just the face.", "Somebody knocked and asked if I was okay."],
        replies: [
          { label: "And were you okay?", after: ["I was IN CONCEPT.", "Going back to the mirror. It gets me."] },
          { label: "Give the face a rest", after: ["It's resting.", "It fell on the couch and took the rest of me with it."] },
        ],
      },
    },
  },
  {
    id: "concept-wall", trigger: "concept", repeat: "once",
    text: {
      "pt-BR": { lines: ["Fui ver a parede da sala do debut antes de dormir.", "A peça do conceito tá acesa.", "Apaguei a luz do corredor pra ela iluminar sozinha. Ela dá conta."] },
      en: { lines: ["I went to look at the wall in the debut room before bed.", "The concept piece is lit up.", "I turned off the hallway light so it could do it alone. It can."] },
    },
  },
  {
    id: "concept-door", trigger: "concept", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["a gente tem um conceito agora", "eu falei o nome dele baixinho, três vezes", "posso ensaiar a pose com a porta fechada?"],
        replies: [
          { label: "Até você querer abrir", after: ["tá", "hoje fica fechada. amanhã eu deixo uma fresta"] },
          { label: "Pode. E depois, cama", after: ["combinado", "a pose vai dormir comigo. ela também tá cansada"] },
        ],
      },
      en: {
        lines: ["we have a concept now", "I said its name very quietly, three times", "can I practice the pose with the door closed?"],
        replies: [
          { label: "Till you want it open", after: ["okay", "closed today. tomorrow I'll leave it open a crack"] },
          { label: "Yes. Then off to bed", after: ["deal", "the pose is sleeping over. it's tired too"] },
        ],
      },
    },
  },
  {
    id: "concept-folder", trigger: "concept", traits: ["perfectionist", "competitive"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Montei uma pasta do conceito.", "Trinta e duas referências, em ordem de cor.", "A pasta tem índice. O índice tem capa."],
        replies: [
          { label: "Quero ver o índice", after: ["Versão três ou versão final?", "Vou mandar as duas. Tem diferença. Eu juro que tem."] },
          { label: "Fecha a pasta por hoje", after: ["Fechei.", "Tô olhando pra ela. Fechada. Linda."] },
        ],
      },
      en: {
        lines: ["I made a folder for the concept.", "Thirty-two references, sorted by color.", "The folder has an index. The index has a cover."],
        replies: [
          { label: "Show me the index", after: ["Version three or the final version?", "I'll send both. There's a difference. I swear there is."] },
          { label: "Close it for today", after: ["Closed.", "I'm just looking at it. Closed. Gorgeous."] },
        ],
      },
    },
  },
  {
    id: "concept-plant", trigger: "concept", traits: ["cheerful", "natural"], repeat: "once",
    text: {
      "pt-BR": { lines: ["PERGUNTEI PRA PLANTA DO ESCRITÓRIO O QUE ELA ACHOU DO CONCEITO", "Ela tava virada pra janela. Muito fria.", "Virei o vaso. Agora ela adorou."] },
      en: { lines: ["I ASKED THE OFFICE PLANT WHAT IT THINKS OF THE CONCEPT", "It was facing the window. Very cold of it.", "I turned the pot around. Now it loves it."] },
    },
  },
  {
    id: "concept-dishes", trigger: "concept", traits: ["hardworking", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Testei o conceito novo em tudo o que eu fiz hoje.", "Lavar louça: funciona. Subir escada: funciona.", "Acordar cedo: não existe conceito que resolva."] },
      en: { lines: ["I tested the new concept on everything I did today.", "Washing dishes: works. Climbing stairs: works.", "Getting up early: no concept can fix that."] },
    },
  },
  {
    id: "concept-elegant", trigger: "concept", when: { concept: "elegant" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Passei o dia de costas retas, por causa do conceito elegante.", "Comi macarrão de costas retas.", "Foi uma luta justa. O macarrão ganhou."] },
      en: { lines: ["I kept my back straight all day, for the elegant concept.", "I ate noodles with my back straight.", "It was a fair fight. The noodles won."] },
    },
  },
  {
    id: "concept-rebel", trigger: "concept", when: { concept: "rebel" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Contei pra minha mãe que o nosso conceito é rebelde.", "Ela perguntou se rebelde leva casaco.", "Leva, mãe. Leva casaco e avisa quando chega."] },
      en: { lines: ["I told my mom our concept is rebel.", "She asked if rebels take a coat.", "Yes, Mom. We take a coat and we text when we get there."] },
    },
  },
  {
    id: "concept-colorful", trigger: "concept", when: { concept: "colorful" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Abri o armário pra entrar no clima do conceito colorido.", "Três blusas pretas e uma cinza.", "A cinza é a alegre."] },
      en: { lines: ["I opened my closet to get in the mood for the colorful concept.", "Three black tops and a gray one.", "The gray one is the fun one."] },
    },
  },
  {
    id: "concept-retro", trigger: "concept", when: { concept: "retro" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Arranjei uma fita cassete pra entrar no clima retrô.", "Passei dez minutos procurando onde aperta o play.", "É só a fita. Falta o aparelho. Tenho muito o que estudar."] },
      en: { lines: ["I found a cassette tape to get in a retro mood.", "I spent ten minutes looking for the play button.", "It's just the tape. You need a machine. I have a lot to learn."] },
    },
  },
  {
    id: "concept-dreamy", trigger: "concept", when: { concept: "dreamy" }, repeat: "once",
    text: {
      "pt-BR": { lines: ["Dormi pensando no nosso conceito sonhador.", "Sonhei que eu chegava atrasada no ensaio.", "Acordei correndo e cheguei antes de todo mundo."] },
      en: { lines: ["I fell asleep thinking about our dreamy concept.", "I dreamed I was late for practice.", "I woke up running and got there before everybody."] },
    },
  },

  /* ---------------- The parts are given out and the recording starts: she got the killing part ---------------- */
  {
    id: "killing-bus", trigger: "killingPart", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Treinei a killing part no ponto de ônibus.", "Um moço perguntou se era com ele.", "Falei que era com o mundo."],
        replies: [
          { label: "E o mundo respondeu?", after: ["O ônibus buzinou.", "Eu conto como sim."] },
          { label: "Guarda pro estúdio", after: ["Guardei.", "Escapou mais uma na catraca. AGORA guardei."] },
        ],
      },
      en: {
        lines: ["I practiced the killing part at the bus stop.", "A man asked if I was talking to him.", "I said I was talking to the world."],
        replies: [
          { label: "Did the world answer?", after: ["The bus honked.", "I'm taking that as a yes."] },
          { label: "Save it for the studio", after: ["Saved.", "One more slipped out at the gate. NOW it's saved."] },
        ],
      },
    },
  },
  {
    id: "killing-note", trigger: "killingPart", repeat: "once",
    text: {
      "pt-BR": { lines: ["A killing part é minha.", "É uma linha só. Cabe num bilhete.", "Colei o bilhete no espelho e dei bom dia pra ela."] },
      en: { lines: ["The killing part is mine.", "It's one line. It fits on a sticky note.", "I put the note on the mirror and told it good morning."] },
    },
  },
  {
    id: "killing-sheet", trigger: "killingPart", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["a linha mais importante da música ficou comigo", "eu conferi o nome na folha", "depois eu conferi de novo"],
        replies: [
          { label: "Eu escolhi com calma", after: ["então eu vou acreditar com calma também", "acho que até quinta eu consigo"] },
          { label: "Lê só mais uma vez", after: ["li", "ainda é o meu nome. boa noite, {m}"] },
        ],
      },
      en: {
        lines: ["the most important line of the song is mine", "I checked the name on the sheet", "then I checked again"],
        replies: [
          { label: "I took my time choosing", after: ["then I'll take my time believing it", "I think I can get there by Thursday"] },
          { label: "Read it one last time", after: ["I did", "it's still my name. good night, {m}"] },
        ],
      },
    },
  },
  {
    id: "killing-twenty-three", trigger: "killingPart", traits: ["perfectionist", "hardworking"], repeat: "once",
    effects: [{ mood: 4, energy: -2 }, { energy: 4 }],
    text: {
      "pt-BR": {
        lines: ["Gravei a killing part quarenta vezes no celular, pra treinar.", "A vinte e três ficou perfeita.", "Apaguei a vinte e três sem querer."],
        replies: [
          { label: "A quarenta e uma vem aí", after: ["Veio.", "É melhor que a vinte e três. Não conta pra ela."] },
          { label: "Descansa a voz hoje", after: ["Tá.", "Vou só pensar nela. Pensar não gasta."] },
        ],
      },
      en: {
        lines: ["I recorded the killing part forty times on my phone, for practice.", "Number twenty-three was perfect.", "I deleted number twenty-three by accident."],
        replies: [
          { label: "Here comes forty-one", after: ["It came.", "It's better than twenty-three. Don't tell her."] },
          { label: "Rest your voice today", after: ["Okay.", "I'll just think about it. Thinking is free."] },
        ],
      },
    },
  },
  {
    id: "killing-caps", trigger: "killingPart", traits: ["competitive", "cheerful"], repeat: "once",
    text: {
      "pt-BR": { lines: ["KILLING PART", "EU", "Desculpa. Eu precisava contar pra alguém que ainda não tinha ouvido hoje."] },
      en: { lines: ["KILLING PART", "ME", "Sorry. I needed to tell somebody who hadn't heard it yet today."] },
    },
  },
  {
    id: "killing-deal", trigger: "killingPart", traits: ["natural", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Uma linha só, e é a que todo mundo vai lembrar.", "É o melhor negócio que eu já vi.", "Já ensaiei. Deitada. Ficou ótima."] },
      en: { lines: ["One single line, and it's the one everybody will remember.", "Best deal I've ever seen.", "I already rehearsed it. Lying down. It was great."] },
    },
  },

  /* ---------------- The same day: she has the fewest seconds. Never a complaint about the others, and no text says how many or which part ---------------- */
  {
    id: "short-frame", trigger: "shortPart", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 3, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Contei os meus segundos no single.", "São poucos.", "Vou caprichar na moldura."],
        replies: [
          { label: "Poucos e inesquecíveis", after: ["Escrevi isso na mão.", "Agora eu tenho lema."] },
          { label: "Quer conversar?", after: ["Quero. Amanhã, com chá.", "Já melhorou só de você perguntar."] },
        ],
      },
      en: {
        lines: ["I counted my seconds in the single.", "There aren't many.", "So I'm going to build them a really nice frame."],
        replies: [
          { label: "Few and unforgettable", after: ["I wrote that on my hand.", "I have a motto now."] },
          { label: "Want to talk about it?", after: ["Yes. Tomorrow, with tea.", "It's better already, just because you asked."] },
        ],
      },
    },
  },
  {
    id: "short-microwave", trigger: "shortPart", repeat: "once",
    text: {
      "pt-BR": { lines: ["O micro-ondas demora mais do que a minha parte. Eu testei.", "Cantei a minha parte pra ele, várias vezes, até o apito.", "Foi um show completo."] },
      en: { lines: ["The microwave takes longer than my part. I tested it.", "I sang my part to it, over and over, until the beep.", "It was a full concert."] },
    },
  },
  {
    id: "short-relief", trigger: "shortPart", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 3, energy: 2 }, { mood: 5, energy: -1 }],
    text: {
      "pt-BR": {
        lines: ["a minha parte é pequenininha", "primeiro eu fiquei aliviada", "depois eu quis mais. isso é novo"],
        replies: [
          { label: "Guarda essa vontade", after: ["guardei", "tá do lado do travesseiro"] },
          { label: "Conta isso pras outras", after: ["contei", "elas gritaram. eu gritei um pouquinho também"] },
        ],
      },
      en: {
        lines: ["my part is tiny", "first I was relieved", "then I wanted more. that's new"],
        replies: [
          { label: "Hold on to that", after: ["I am", "it's right next to my pillow"] },
          { label: "Tell the others that", after: ["I told them", "they screamed. I screamed a little too"] },
        ],
      },
    },
  },
  {
    id: "short-next", trigger: "shortPart", traits: ["competitive", "hardworking"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Vi a divisão das partes. Eu tenho menos tempo que todo mundo.", "Ótimo.", "Então sobra mais tempo pra ensaiar a próxima."],
        replies: [
          { label: "Gostei dessa resposta", after: ["Eu também.", "Já escrevi “próxima” no topo de uma folha. Só isso, por enquanto."] },
          { label: "Uma música por vez", after: ["Tá. Uma.", "...Duas. Desculpa. Vou deitar."] },
        ],
      },
      en: {
        lines: ["I saw who sings what. I have less time than everybody else.", "Great.", "That leaves me more time to practice for the next one."],
        replies: [
          { label: "I like that answer", after: ["Me too.", "I wrote “next one” at the top of a page. That's all, for now."] },
          { label: "One song at a time", after: ["Okay. One.", "...Two. Sorry. I'm going to lie down."] },
        ],
      },
    },
  },
  {
    id: "short-syllable", trigger: "shortPart", traits: ["perfectionist", "natural"], repeat: "once",
    text: {
      "pt-BR": { lines: ["A minha parte é curta, então eu estudei cada sílaba.", "A terceira é a minha favorita.", "Todo mundo tem uma sílaba favorita, né?"] },
      en: { lines: ["My part is short, so I studied every syllable.", "The third one is my favorite.", "Everyone has a favorite syllable, right?"] },
    },
  },
  {
    id: "short-faces", trigger: "shortPart", traits: ["cheerful", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Menos letra pra decorar e mais tempo pra dançar lá atrás fazendo careta!", "Brincadeira.", "Meia brincadeira."] },
      en: { lines: ["Fewer words to learn and more time to dance in the back making faces!", "Kidding.", "Half kidding."] },
    },
  },

  /* ---------------- The same day: she sings much more than the others ---------------- */
  {
    id: "star-dishes", trigger: "starShare", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Eu apareço mais do que todo mundo nesse single.", "Fiquei feliz por dez minutos.", "Aí lavei a louça da casa inteira. Não sei por quê."],
        replies: [
          { label: "Pode ficar feliz", after: ["Posso?", "Tá. Vou voltar pros dez minutos."] },
          { label: "Canta com elas hoje", after: ["Chamei todas pra cantar a minha parte comigo.", "Ficou mais bonita. E eu respirei."] },
        ],
      },
      en: {
        lines: ["I'm in this single more than anybody else.", "I was happy for ten minutes.", "Then I washed everybody's dishes. I don't know why."],
        replies: [
          { label: "You can be happy", after: ["I can?", "Okay. Going back to my ten minutes."] },
          { label: "Sing it with them today", after: ["I got them all to sing my part with me.", "It sounded better. And I could breathe."] },
        ],
      },
    },
  },
  {
    id: "star-page", trigger: "starShare", repeat: "once",
    text: {
      "pt-BR": { lines: ["A minha folha da letra tem verso.", "Verso do papel, eu digo.", "Verso da música também. É muita coisa. Eu amei."] },
      en: { lines: ["My lyric sheet has a second page.", "Everybody else's fits on one.", "It's a lot. I love it."] },
    },
  },
  {
    id: "star-scarf", trigger: "starShare", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["eu canto muito nessa música", "muito mesmo", "e se as pessoas cansarem da minha voz?"],
        replies: [
          { label: "Eu não cansei ainda", after: ["você escuta a gente todo dia", "então é uma fonte confiável"] },
          { label: "Dorme. A voz também", after: ["coloquei um cachecol nela", "boa noite de nós duas"] },
        ],
      },
      en: {
        lines: ["I sing a lot in this song", "like, a lot", "what if people get tired of my voice?"],
        replies: [
          { label: "I'm not tired of it", after: ["you hear us every single day", "so that's a reliable source"] },
          { label: "Sleep. Your voice too", after: ["I put a scarf on it", "good night from both of us"] },
        ],
      },
    },
  },
  {
    id: "star-fridge", trigger: "starShare", traits: ["competitive", "cheerful"], repeat: "once",
    text: {
      "pt-BR": { lines: ["EU TÔ EM TODO LUGAR DESSA MÚSICA", "Só falta sair cantando de dentro da geladeira.", "Sim, eu divido o microfone. Não, ninguém precisou pedir. Duas vezes."] },
      en: { lines: ["I'M EVERYWHERE IN THIS SONG", "The only thing left is to pop out of the fridge singing.", "Yes, I'll share the mic. No, nobody had to ask. Twice."] },
    },
  },
  {
    id: "star-table", trigger: "starShare", traits: ["hardworking", "perfectionist"], repeat: "once",
    effects: [{ energy: 4 }, { mood: 4, energy: -2 }],
    text: {
      "pt-BR": {
        lines: ["Quem canta mais, ensaia mais. É justo.", "Fiz uma tabela.", "Não sobrou espaço na tabela pra dormir."],
        replies: [
          { label: "Põe o sono na tabela", after: ["Coloquei. Em amarelo.", "Ocupou a folha quase toda. Ficou até bonito."] },
          { label: "Só hoje, então", after: ["Só hoje.", "Se amanhã eu disser “só hoje”, me mostra esta mensagem."] },
        ],
      },
      en: {
        lines: ["Whoever sings more, practices more. That's fair.", "I made a chart.", "There was no room left on the chart for sleep."],
        replies: [
          { label: "Put sleep on the chart", after: ["Done. In yellow.", "It takes up most of the page. It's actually pretty."] },
          { label: "Just for today, then", after: ["Just for today.", "If I say “just for today” tomorrow, show me this message."] },
        ],
      },
    },
  },
  {
    id: "star-secret", trigger: "starShare", traits: ["natural", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Perguntaram como eu faço pra cantar tanta parte sem esforço.", "Falei que é natural.", "Eu ensaio escondida, embaixo do cobertor. Não espalha."] },
      en: { lines: ["Someone asked how I sing so many parts without even trying.", "I said it comes naturally.", "I practice in secret, under a blanket. Don't tell."] },
    },
  },

  /* ---------------- The single is ready and only the house has heard it ---------------- */
  {
    id: "single-who", trigger: "singleReady", repeat: "once",
    effects: [{ mood: 5 }, { mood: 3, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Ouvi o single inteiro pela primeira vez.", "Numa hora eu pensei: quem é que tá cantando tão bem?", "Era eu."],
        replies: [
          { label: "E tá lindo mesmo", after: ["Fala mais.", "Não, pera. Se falar mais eu choro no ônibus."] },
          { label: "Ouve mais uma e dorme", after: ["Só mais uma.", "Foram cinco. Mas as cinco eu ouvi deitada."] },
        ],
      },
      en: {
        lines: ["I listened to the whole single for the first time.", "At one point I thought: who's that singing so well?", "It was me."],
        replies: [
          { label: "It really is beautiful", after: ["Say more.", "No, wait. If you say more I'll cry on the bus."] },
          { label: "Once more, then sleep", after: ["Just once more.", "It was five. But I was lying down for all five."] },
        ],
      },
    },
  },
  {
    id: "single-speaker", trigger: "singleReady", repeat: "once",
    text: {
      "pt-BR": { lines: ["Toquei o single na Dolores, a caixa de som velha da sala.", "Ela chia com tudo. Com TUDO.", "Com a nossa música, não chiou. Do começo ao fim."] },
      en: { lines: ["I played the single on Dolores, the old speaker in the practice room.", "She crackles at everything. EVERYTHING.", "Not at our song. Not once, start to finish."] },
    },
  },
  {
    id: "single-breath", trigger: "singleReady", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["ouvi a música pronta no escuro, com fone", "dá pra ouvir a gente puxar o ar antes do refrão", "todo mundo junto. ninguém ensaiou isso"],
        replies: [
          { label: "Minha parte favorita", after: ["a minha também", "vou respirar igual no palco"] },
          { label: "Agora tira o fone", after: ["tirei", "o quarto tá em silêncio, mas a música continua um pouquinho"] },
        ],
      },
      en: {
        lines: ["I listened to the finished song in the dark, with headphones", "you can hear us breathe in right before the chorus", "all together. nobody rehearsed that"],
        replies: [
          { label: "That's my favorite part", after: ["mine too", "I'm going to breathe just like that on stage"] },
          { label: "Headphones off now", after: ["they're off", "the room is quiet, but the song keeps going for a bit"] },
        ],
      },
    },
  },
  {
    id: "single-flaw", trigger: "singleReady", traits: ["perfectionist", "competitive"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Ouvi o single inteiro procurando um defeito.", "Achei um.", "Ele acaba."] },
      en: { lines: ["I listened to the whole single looking for a flaw.", "I found one.", "It ends."] },
    },
  },
  {
    id: "single-secret", trigger: "singleReady", traits: ["cheerful", "natural"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 3, energy: 1 }],
    text: {
      "pt-BR": {
        lines: ["Ninguém de fora pode ouvir o single ainda, né?", "Então eu só contei pra minha mãe que existe um segredo.", "Ela chorou de emoção. Pelo segredo."],
        replies: [
          { label: "Segredo bem guardado", after: ["Eu sou um cofre.", "Um cofre que cantarola o refrão."] },
          { label: "Manda um beijo pra ela", after: ["Mandei.", "Ela mandou você dormir mais. Ela nem te conhece."] },
        ],
      },
      en: {
        lines: ["Nobody outside can hear the single yet, right?", "So I just told my mom that a secret exists.", "She got emotional. About the secret."],
        replies: [
          { label: "A well-kept secret", after: ["I'm a vault.", "A vault that hums the chorus."] },
          { label: "Tell her I said hi", after: ["I did.", "She says you should sleep more. She hasn't even met you."] },
        ],
      },
    },
  },
  {
    id: "single-light", trigger: "singleReady", traits: ["hardworking", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Acordei pronta pra gravar. A gente já gravou tudo.", "Fui até o estúdio mesmo assim. A luz vermelha tava apagada.", "Sentei lá um pouquinho. Foi bom não fazer nada."] },
      en: { lines: ["I woke up ready to record. We've already recorded everything.", "I went to the studio anyway. The red light was off.", "I sat there for a while. It was nice to do nothing."] },
    },
  },

  /* ---------------- After a full rehearsal of the single: true for any grade, and it comes back ---------------- */
  {
    id: "rehearsal-squeak", trigger: "rehearsal", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["Meu tênis guinchou no ensaio geral.", "Bem na pausa. No silêncio total.", "A música ganhou um agudo novo."],
        replies: [
          { label: "Deixa na versão final", after: ["Contei pro tênis.", "Agora ele quer cachê."] },
          { label: "Passa um pano na sola", after: ["Passei.", "A gente perdeu o agudo e ganhou o silêncio de volta."] },
        ],
      },
      en: {
        lines: ["My shoe squeaked during the full rehearsal.", "Right on the pause. In total silence.", "The song has a new high note."],
        replies: [
          { label: "Keep it in", after: ["I told the shoe.", "Now it wants to be paid."] },
          { label: "Wipe the sole", after: ["Wiped.", "We lost the high note and got the silence back."] },
        ],
      },
    },
  },
  {
    id: "rehearsal-foot", trigger: "rehearsal", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Do palco dá pra ver você na plateia vazia.", "Você bate o pé a música inteira.", "Meio fora do tempo. Com muita vontade. Não para nunca."] },
      en: { lines: ["From the stage we can see you out there in the empty seats.", "You tap your foot the whole song.", "A bit off the beat. With all your heart. Never stop."] },
    },
  },
  {
    id: "rehearsal-middle", trigger: "rehearsal", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 5 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["hoje no ensaio chegou a minha parte e eu fui pro meio", "a luz é quente ali", "eu fiquei até o fim da minha parte"],
        replies: [
          { label: "E como foi?", after: ["eu esqueci de ter medo", "lembrei depois, já no banheiro"] },
          { label: "Agora, água e cama", after: ["água: feito", "cama: a caminho"] },
        ],
      },
      en: {
        lines: ["today at rehearsal my part came and I walked to the middle", "the light is warm there", "I stayed until my part was over"],
        replies: [
          { label: "How did it feel?", after: ["I forgot to be scared", "I remembered later, in the bathroom"] },
          { label: "Now water, then bed", after: ["water: done", "bed: on my way"] },
        ],
      },
    },
  },
  {
    id: "rehearsal-map", trigger: "rehearsal", traits: ["hardworking", "perfectionist"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Desenhei todas as trocas de lugar do ensaio geral.", "Ficou igual a um mapa de metrô.", "Eu sou a linha verde. A linha verde não atrasa."],
        replies: [
          { label: "Quero ver esse mapa", after: ["Mandei.", "Repara na baldeação do refrão. Tenho muito orgulho dela."] },
          { label: "Fecha o caderno", after: ["Fechei.", "O metrô também fecha de noite. É justo."] },
        ],
      },
      en: {
        lines: ["I drew every position change from the full rehearsal.", "It looks like a subway map.", "I'm the green line. The green line is never late."],
        replies: [
          { label: "Show me that map", after: ["Sent.", "Look at the transfer at the chorus. I'm very proud of it."] },
          { label: "Close the notebook", after: ["Closed.", "The subway shuts down at night too. Fair enough."] },
        ],
      },
    },
  },
  {
    id: "rehearsal-look", trigger: "rehearsal", traits: ["competitive", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["No ensaio de hoje eu troquei de lugar sem olhar.", "Depois olhei, pra conferir se alguém tinha visto.", "Tinham visto. Ótimo."] },
      en: { lines: ["At rehearsal today I switched places without looking.", "Then I looked, to check if anyone saw.", "They saw. Good."] },
    },
  },
  {
    id: "rehearsal-dinner", trigger: "rehearsal", traits: ["cheerful", "lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["ENSAIO GERAL É IGUAL A SHOW, SÓ QUE DEPOIS TEM JANTA", "Quer dizer, depois do show também tem janta.", "Então é igual a show!"] },
      en: { lines: ["A FULL REHEARSAL IS JUST LIKE A SHOW, BUT WITH DINNER AFTER", "I mean, there's dinner after a show too.", "So it's just like a show!"] },
    },
  },

  /* ---------------- Fase 2: the day of the MV shoot. All seven were there, in a scene or next to the camera, and no text says which places ---------------- */
  {
    id: "mvshoot-sandwich", trigger: "mvShoot", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["No almoço da filmagem, a diretora narrou o meu sanduíche.", "“Interior. Dia. Queijo.”", "Eu mastiguei com mais emoção."],
        replies: [
          { label: "E qual foi a crítica?", after: ["“Corta. Essa vale.”", "O sanduíche tá insuportável desde então."] },
          { label: "Come o próximo em paz", after: ["Comi atrás do cenário.", "Sem narração tem outro gosto. Gosto de folga."] },
        ],
      },
      en: {
        lines: ["At lunch on set, the director narrated my sandwich.", "“Interior. Day. Cheese.”", "I started chewing with more feeling."],
        replies: [
          { label: "How was the review?", after: ["“Cut. We'll use it.”", "The sandwich has been unbearable ever since."] },
          { label: "Eat the next one alone", after: ["I had it behind the set.", "Without narration it tastes different. Like a day off."] },
        ],
      },
    },
  },
  {
    id: "mvshoot-clapper", trigger: "mvShoot", repeat: "once",
    text: {
      "pt-BR": { lines: ["Me deixaram bater a claquete hoje.", "TAC.", "Aí eu bati mais doze vezes. Parece que uma já bastava."] },
      en: { lines: ["They let me do the clapperboard today.", "CLACK.", "Then I did it twelve more times. Apparently one is enough."] },
    },
  },
  {
    id: "mvshoot-nineteen", trigger: "mvShoot", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["tinha muita gente olhando na filmagem", "eu contei todo mundo pra me acalmar", "a número dezenove acenou pra mim"],
        replies: [
          { label: "Quem era a dezenove?", after: ["a moça da luz", "ela também tava contando"] },
          { label: "Já passou. Respira", after: ["respirei", "o microfone pegou. ficou bonito, disseram"] },
        ],
      },
      en: {
        lines: ["there were so many people watching at the shoot", "I counted everyone to calm down", "number nineteen waved at me"],
        replies: [
          { label: "Who was nineteen?", after: ["the lighting lady", "she was counting too"] },
          { label: "It's over. Breathe", after: ["I did", "the mic picked it up. they said it sounded nice"] },
        ],
      },
    },
  },
  {
    id: "mvshoot-cables", trigger: "mvShoot", traits: ["perfectionist", "hardworking"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Ajudei a equipe a enrolar os cabos da filmagem.", "Eram quarenta e um.", "Contei de novo no fim. Quarenta e dois."],
        replies: [
          { label: "De onde veio esse?", after: ["Ninguém sabe. Ninguém dorme.", "Já interroguei o tripé."] },
          { label: "Deixa ele com a equipe", after: ["Deixei. Coloquei uma etiqueta: “visita”.", "Agora sim eu durmo."] },
        ],
      },
      en: {
        lines: ["I helped the crew roll up the cables after the shoot.", "There were forty-one.", "I counted again at the end. Forty-two."],
        replies: [
          { label: "Where did it come from?", after: ["Nobody knows. Nobody sleeps.", "I've already questioned the tripod."] },
          { label: "Leave it to the crew", after: ["I did. I put a label on it: “guest.”", "Now I can sleep."] },
        ],
      },
    },
  },
  {
    id: "mvshoot-inside-out", trigger: "mvShoot", traits: ["competitive", "cheerful"], repeat: "once",
    text: {
      "pt-BR": { lines: ["RECORDE DE TROCA DE FIGURINO: EU, QUARENTA SEGUNDOS", "Tava tudo do avesso.", "O regulamento não falava nada sobre avesso."] },
      en: { lines: ["COSTUME CHANGE RECORD: ME, FORTY SECONDS", "It was all inside out.", "The rules said nothing about inside out."] },
    },
  },
  {
    id: "mvshoot-couch", trigger: "mvShoot", traits: ["lazy", "natural"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Filmar um MV é esperar duas horas e correr três minutos.", "Eu nasci pra parte das duas horas.", "Tem um sofá atrás do cenário. Não espalha."] },
      en: { lines: ["Shooting an MV is two hours of waiting and three minutes of running.", "I was born for the two hours.", "There's a couch behind the set. Keep it quiet."] },
    },
  },

  /* ---------------- The same day, from who had a scene all to herself: never the place, the camera nor how the take went ---------------- */
  {
    id: "mvscene-tripod", trigger: "mvScene", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Fiz uma cena só minha hoje.", "Virei pro lado pra rir com alguém e só tinha um tripé.", "Ele levou a sério."],
        replies: [
          { label: "E você riu mesmo assim?", after: ["Ri. Ele tremeu um pouquinho.", "Acho que foi a risada dele."] },
          { label: "Ri com a gente depois", after: ["Guardei a piada no bolso.", "Contei no jantar. O tripé tinha razão, era fraca."] },
        ],
      },
      en: {
        lines: ["I had a scene all to myself today.", "I turned to laugh with someone and there was only a tripod.", "It took things very seriously."],
        replies: [
          { label: "Did you laugh anyway?", after: ["I did. It shook a little.", "I think that's how it laughs."] },
          { label: "Laugh with us later", after: ["I put the joke in my pocket.", "Told it at dinner. The tripod was right, it's not that good."] },
        ],
      },
    },
  },
  {
    id: "mvscene-second", trigger: "mvScene", repeat: "once",
    text: {
      "pt-BR": { lines: ["Quando a cena é de uma só, o silêncio antes do “ação” é inteiro seu.", "Peguei um pedacinho e trouxe pra casa.", "Vou usar no dia do debut."] },
      en: { lines: ["When a scene is just you, the silence before “action” is all yours.", "I took a little piece of it home.", "I'm saving it for debut day."] },
    },
  },
  {
    id: "mvscene-backs", trigger: "mvScene", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["era uma cena só comigo", "eu pedi pra todo mundo virar de costas", "eles viraram. até a câmera, no começo"],
        replies: [
          { label: "E depois, a câmera?", after: ["depois eu pedi pra ela virar de volta", "eu pedi. eu mesma"] },
          { label: "Boa. Agora descansa", after: ["tá", "vou dormir virada pra parede. em homenagem à equipe"] },
        ],
      },
      en: {
        lines: ["it was a scene with only me in it", "I asked everybody to turn around", "they did. even the camera, at first"],
        replies: [
          { label: "And then the camera?", after: ["then I asked it to turn back", "I asked. me"] },
          { label: "Well done. Now rest", after: ["okay", "I'm sleeping facing the wall. in honor of the crew"] },
        ],
      },
    },
  },
  {
    id: "mvscene-blink", trigger: "mvScene", traits: ["perfectionist", "hardworking"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Vi a minha cena no monitor.", "Eu pisco no segundo nove.", "Pedi pra ver o segundo nove onze vezes."],
        replies: [
          { label: "É uma boa piscada", after: ["Na décima eu comecei a achar isso também.", "Agora ela é de propósito. Avisei a edição."] },
          { label: "Fecha os olhos e dorme", after: ["Uma piscada de oito horas.", "Gostei. Essa eu faço de primeira."] },
        ],
      },
      en: {
        lines: ["I watched my scene on the monitor.", "I blink at second nine.", "I asked to see second nine eleven times."],
        replies: [
          { label: "It's a good blink", after: ["By the tenth time I thought so too.", "It's on purpose now. I told the editing room."] },
          { label: "Close your eyes. Sleep", after: ["An eight-hour blink.", "I like it. I can do that one in a single take."] },
        ],
      },
    },
  },
  {
    id: "mvscene-applause", trigger: "mvScene", traits: ["cheerful", "competitive"], repeat: "once",
    text: {
      "pt-BR": { lines: ["UMA CENA INTEIRA SÓ PRA MIM", "No fim eu agradeci à plateia. A plateia era a moça da luz.", "Ela aplaudiu com uma mão só. A outra segurava a luz."] },
      en: { lines: ["A WHOLE SCENE JUST FOR ME", "At the end I took a bow for the audience. The audience was the lighting lady.", "She clapped with one hand. The other one was holding the light."] },
    },
  },
  {
    id: "mvscene-nothing", trigger: "mvScene", traits: ["lazy", "natural"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Na minha cena, a diretora falou: “entra, escuta a música e não faz nada”.", "Eu me preparei a vida inteira pra isso.", "Foi o papel da minha carreira."] },
      en: { lines: ["For my scene the director said, “walk in, listen to the song and do nothing.”", "I've been training for this my whole life.", "It was the role of my career."] },
    },
  },

  /* ---------------- The MV came back from the editing room: true for any grade, and the player may not have watched it yet ---------------- */
  {
    id: "mvready-broom", trigger: "mvReady", repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["O MV FICOU PRONTO", "Fui avisar o prédio inteiro, porta por porta.", "Avisei o armário de vassouras também."],
        replies: [
          { label: "E como ele reagiu?", after: ["Caiu um rodo.", "Eu entendo. Eu quase caí também."] },
          { label: "Senta um pouquinho", after: ["Sentei. No corredor, do lado do rodo.", "A gente precisava desse momento."] },
        ],
      },
      en: {
        lines: ["THE MV IS READY", "I went door to door to tell the whole building.", "I told the broom closet too."],
        replies: [
          { label: "How did it take it?", after: ["A mop fell over.", "I get it. I nearly did too."] },
          { label: "Sit down for a second", after: ["I'm sitting. In the hallway, next to the mop.", "We both needed this."] },
        ],
      },
    },
  },
  {
    id: "mvready-chair", trigger: "mvReady", repeat: "once",
    text: {
      "pt-BR": { lines: ["Perguntei pra Han Seol o que ela achou do MV.", "Ela endireitou uma cadeira que já tava reta.", "Eu conheço essa cadeira. É coisa boa."] },
      en: { lines: ["I asked Han Seol what she thought of the MV.", "She straightened a chair that was already straight.", "I know that chair. That's good news."] },
    },
  },
  {
    id: "mvready-whisper", trigger: "mvReady", traits: ["shy", "sensitive"], repeat: "once",
    effects: [{ mood: 5, energy: -1 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: ["a gente tem um mv", "eu fico andando no corredor e falando isso baixinho", "a gente tem um mv. viu? de novo"],
        replies: [
          { label: "Fala alto só uma vez", after: ["A GENTE TEM UM MV", "pronto. gastei a voz da semana. valeu a pena"] },
          { label: "Baixinho também vale", after: ["que bom", "então eu vou falar pro travesseiro. boa noite, {m}"] },
        ],
      },
      en: {
        lines: ["we have an mv", "I keep walking down the hallway saying it under my breath", "we have an mv. see? again"],
        replies: [
          { label: "Say it loud, just once", after: ["WE HAVE AN MV", "there. that was this week's voice. worth it"] },
          { label: "Quiet counts too", after: ["oh good", "then I'm telling my pillow. good night, {m}"] },
        ],
      },
    },
  },
  {
    id: "mvready-corner", trigger: "mvReady", traits: ["perfectionist", "competitive"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Num MV, todo mundo olha o meio da tela.", "Eu olho o canto de cima, à esquerda. É lá que os erros se escondem.", "Se o canto estiver limpo, eu durmo. Já separei o travesseiro."] },
      en: { lines: ["When people watch an MV, they look at the middle of the screen.", "I look at the top left corner. That's where mistakes hide.", "If the corner is clean, I sleep. My pillow's on standby."] },
    },
  },
  {
    id: "mvready-popcorn", trigger: "mvReady", traits: ["cheerful", "natural"], repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["COMPREI PIPOCA PRO MV", "Três sabores.", "O MV acaba antes do primeiro sabor."],
        replies: [
          { label: "É só repetir o MV", after: ["MATEMÁTICA!", "Um balde dá pra dezesseis vezes. Já calculei."] },
          { label: "Guarda pra amanhã", after: ["Guardei dois sabores.", "O de queijo não ouviu a sua mensagem a tempo."] },
        ],
      },
      en: {
        lines: ["I GOT POPCORN FOR THE MV", "Three flavors.", "The MV ends before the first flavor does."],
        replies: [
          { label: "Just replay the MV", after: ["MATH!", "One bucket covers sixteen viewings. I worked it out."] },
          { label: "Save some for later", after: ["I saved two flavors.", "The cheese one didn't get your message in time."] },
        ],
      },
    },
  },
  {
    id: "mvready-tea", trigger: "mvReady", traits: ["hardworking", "lazy"], repeat: "once",
    text: {
      "pt-BR": { lines: ["Fiz as contas: dias e dias de trabalho, e o MV termina antes de o meu chá esfriar.", "Achei pouco.", "Aí eu fiz outro chá. Pra poder ver de novo."] },
      en: { lines: ["I did the math: days and days of work, and the MV ends before my tea gets cold.", "That seemed short.", "So I made another tea. For a second round."] },
    },
  },

  /* ---------------- A teaser came out today: it happens up to seven times, so no text says which one nor how many are left ---------------- */
  {
    id: "teaser-soup", trigger: "teaserOut", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Li todos os comentários do teaser.", "Um deles só diz “sopa”.", "Não consigo pensar em mais nada."],
        replies: [
          { label: "Só pode ser elogio", after: ["Também acho.", "A gente já fala assim aqui em casa. “Hoje o ensaio foi sopa.”"] },
          { label: "Vai tomar uma sopa", after: ["Tomei.", "Entendi o comentário. Ele tem toda a razão."] },
        ],
      },
      en: {
        lines: ["I read every comment on the teaser.", "One of them just says “soup.”", "I can't think about anything else."],
        replies: [
          { label: "It has to be praise", after: ["That's what I think.", "We all say it at home now. “Practice was soup today.”"] },
          { label: "Go have some soup", after: ["I had some.", "I understand the comment now. They're absolutely right."] },
        ],
      },
    },
  },
  {
    id: "teaser-screen", trigger: "teaserOut", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Parei na rua pra ver o nosso teaser no telão.", "Um moço parou do meu lado e perguntou: “você sabe quem é?”", "Falei “nem imagino” e saí correndo."] },
      en: { lines: ["I stopped on the street to watch our teaser on the big screen.", "A man stopped next to me and asked, “do you know who that is?”", "I said “no idea” and ran."] },
    },
  },
  {
    id: "teaser-change", trigger: "teaserOut", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Quase contei tudo na padaria.", "A moça do caixa viu o teaser e perguntou o que vem depois.", "Respondi “o troco”."] },
      en: { lines: ["I almost told the bakery everything.", "The cashier saw the teaser and asked what comes next.", "I said “my change.”"] },
    },
  },
  {
    id: "teaser-pillow", trigger: "teaserOut", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 5 }, { mood: 2, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["li um comentário do teaser em voz alta", "bem baixinho", "o travesseiro pediu pra repetir"],
        replies: [
          { label: "Lê pra mim também?", after: ["“eu espero o tempo que for”", "só isso. já sei de cor"] },
          { label: "Boa noite pros dois", after: ["boa noite, {m}", "ele já dormiu. eu vou logo atrás"] },
        ],
      },
      en: {
        lines: ["I read one of the teaser comments out loud", "very quietly", "my pillow asked me to read it again"],
        replies: [
          { label: "Read it to me too?", after: ["“I'll wait as long as it takes”", "that's all. I know it by heart"] },
          { label: "Good night, you two", after: ["good night, {m}", "it's already asleep. I'm right behind it"] },
        ],
      },
    },
  },
  {
    id: "teaser-theories", trigger: "teaserOut", traits: ["perfectionist", "hardworking"], repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Tô anotando as teorias sobre o teaser num caderno.", "Uma delas acertou uma coisa.", "Não vou dizer qual. Nem escrevendo."],
        replies: [
          { label: "Nem pra mim?", after: ["Nem pra você. Protocolo.", "Tá. Vou piscar quando você passar o dedo em cima."] },
          { label: "Fecha o caderno agora", after: ["Fechei. E sentei em cima.", "Segurança máxima. Também é confortável."] },
        ],
      },
      en: {
        lines: ["I'm writing down all the theories about the teaser.", "One of them got something right.", "I'm not saying which. Not even in writing."],
        replies: [
          { label: "Not even to me?", after: ["Not even to you. Protocol.", "Fine. Run your finger down the page and I'll blink."] },
          { label: "Close the notebook now", after: ["Closed. I'm sitting on it.", "Maximum security. Also pretty comfortable."] },
        ],
      },
    },
  },
  {
    id: "teaser-slow", trigger: "teaserOut", traits: ["competitive", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Tem gente procurando pista no teaser com lupa.", "Entrei na disputa.", "Eu sei todas as respostas e tô perdendo."] },
      en: { lines: ["People are going over the teaser with a magnifying glass.", "I joined the hunt.", "I know all the answers and I'm losing."] },
    },
  },
  {
    id: "teaser-dog", trigger: "teaserOut", traits: ["cheerful", "lazy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["MANDEI O TEASER PRA MINHA MÃE", "Ela respondeu com onze corações e uma foto do cachorro.", "O cachorro tá olhando pra tela. Mais um fã."] },
      en: { lines: ["I SENT MY MOM THE TEASER", "She answered with eleven hearts and a picture of the dog.", "The dog is looking at the screen. That's one more fan."] },
    },
  },

  /* ---------------- Good morning ---------------- */
  {
    id: "morning-any", trigger: "goodMorning", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Bom dia, {m}!", "Vi que hoje você me colocou em {attr}. Já tô aquecendo."] },
      en: { lines: ["Good morning, {m}!", "Saw you've got me on {attr} today. Already warming up."] },
    },
  },
  {
    id: "morning-cheerful", trigger: "goodMorning", traits: ["cheerful", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["BOM DIAAA", "O padeiro da esquina me deu um pão a mais!", "Deixei na sua mesa. Come antes que a {o} veja."] },
      en: { lines: ["GOOD MORNIIING", "The baker on the corner gave me an extra bun!", "It's on your desk. Eat it before {o} sees it."] },
    },
  },
  {
    id: "morning-lazy", trigger: "goodMorning", traits: ["lazy"], repeat: "repeatable",
    effects: [{}, { mood: 3, energy: -2 }],
    text: {
      "pt-BR": {
        lines: ["Bom dia, em tese.", "Você marcou {attr} pra hoje. A cama marcou outra coisa.", "Quem tem prioridade?"],
        replies: [
          { label: "Eu tenho. Levanta!", after: ["Ela disse que não ia desistir de mim fácil assim.", "Tá, levantei."] },
          { label: "Corrida até a sala?", after: ["Isso é golpe baixo.", "TÔ GANHANDO"] },
        ],
      },
      en: {
        lines: ["Good morning, in theory.", "You booked me for {attr} today. My bed booked something else.", "Who has priority?"],
        replies: [
          { label: "Me. Get up!", after: ["The bed said it wouldn't give me up that easily.", "Okay, I'm up."] },
          { label: "Race you to the room?", after: ["That's a low blow.", "I'M WINNING"] },
        ],
      },
    },
  },
  {
    id: "morning-hardworking", trigger: "goodMorning", traits: ["hardworking", "perfectionist"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Bom dia! Já cheguei.", "A sala ainda tava trancada, então treinei {attr} no corredor.", "O moço da limpeza bateu palma no final."] },
      en: { lines: ["Good morning! I'm already here.", "The room was still locked, so I practiced {attr} in the hallway.", "The janitor clapped at the end."] },
    },
  },
  {
    id: "morning-socks", trigger: "goodMorning", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Bom dia! Saí do quarto com uma meia de cada cor.", "Só percebi agora.", "Se alguém perguntar, é estilo."] },
      en: { lines: ["Good morning! I left my room in two different socks.", "I only just noticed.", "If anyone asks, it's fashion."] },
    },
  },
  {
    id: "morning-eyes", trigger: "goodMorning", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Bom dia! Pergunta rápida.", "Quanto tempo dá pra ficar de olho fechado em pé antes de virar sono?"],
        replies: [
          { label: "Uns cinco segundos", after: ["Então eu dormi no elevador.", "Três vezes."] },
          { label: "Lava o rosto, vai", after: ["Lavei.", "Era isso. Agora sim, bom dia."] },
        ],
      },
      en: {
        lines: ["Good morning! Quick question.", "How long can you stand with your eyes closed before it counts as sleep?"],
        replies: [
          { label: "About five seconds", after: ["Then I slept in the elevator.", "Three times."] },
          { label: "Go wash your face", after: ["Done.", "That was it. Okay, NOW good morning."] },
        ],
      },
    },
  },
  {
    id: "morning-shy", trigger: "goodMorning", traits: ["shy", "sensitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["bom dia", "bate um solzinho na escada, no terceiro degrau", "se você passar lá, eu deixei o lugar quente"] },
      en: { lines: ["good morning", "there's a patch of sun on the stairs, on the third step", "if you walk by, I left it warm for you"] },
    },
  },
  {
    id: "morning-competitive", trigger: "goodMorning", traits: ["competitive"], repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Bom dia. Fui a primeira a acordar.", "A {o} diz que foi ela, mas ela acordou com o MEU despertador.", "Quem ganhou?"],
        replies: [
          { label: "Ganhou o despertador", after: ["...", "Justo. Vou dar os parabéns pra ele."] },
          { label: "Empate. Café pras duas", after: ["Empate não existe.", "Café existe. Já tô indo."] },
        ],
      },
      en: {
        lines: ["Good morning. I was the first one up.", "{o} says it was her, but she woke up to MY alarm.", "So who wins?"],
        replies: [
          { label: "The alarm clock wins", after: ["...", "Fair. I'll go congratulate it."] },
          { label: "It's a tie. Breakfast?", after: ["There's no such thing as a tie.", "There is such a thing as breakfast. On my way."] },
        ],
      },
    },
  },
  {
    id: "morning-giraffe", trigger: "goodMorning", traits: ["natural", "cheerful"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Bom dia! Sonhei com uma coreografia inteira.", "Levantei e fiz. Ficou boa!", "Só não sei explicar a parte da girafa."] },
      en: { lines: ["Good morning! I dreamed up a whole routine.", "I got up and tried it. It's good!", "I just can't explain the part with the giraffe."] },
    },
  },

  {
    id: "morning-petal", trigger: "goodMorning", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Bom dia! Abri o meu caderno e caiu uma pétala de cerejeira, sequinha.", "Tava na página do passo que eu nunca acertava.", "Tentei agora no corredor. Acertei."] },
      en: { lines: ["Good morning! I opened my notebook and a dried cherry petal fell out.", "It was on the page with the move I could never get.", "I just tried it in the hallway. I got it."] },
    },
  },

  /* ---------------- Good night ---------------- */
  {
    id: "night-any", trigger: "goodNight", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite, {m}.", "Contei os degraus da escada hoje. Trinta e dois.", "Amanhã eu confiro."] },
      en: { lines: ["Good night, {m}.", "I counted the stairs today. Thirty-two.", "I'll double-check tomorrow."] },
    },
  },
  {
    id: "night-sensitive", trigger: "goodNight", traits: ["sensitive", "shy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["da janela do dormitório dá pra ver a luz da sua sala na calçada", "enquanto ela tá acesa eu durmo tranquila", "mas apaga logo, tá? boa noite"] },
      en: { lines: ["from the dorm window I can see your office light on the sidewalk", "I sleep fine while it's on", "but turn it off soon, okay? good night"] },
    },
  },
  {
    id: "night-competitive", trigger: "goodNight", traits: ["competitive", "perfectionist", "hardworking"], repeat: "repeatable",
    effects: [{ energy: 4, mood: -1 }, { mood: 3, energy: -3 }],
    text: {
      "pt-BR": {
        lines: ["Boa noite. Eu ia dormir.", "Mas a {o} ainda tá treinando.", "Então eu não vou dormir."],
        replies: [
          { label: "As duas, pra cama", after: ["Só se ela for primeiro.", "Ela foi. Ganhei?"] },
          { label: "Dez minutos e acabou", after: ["Dá tempo de sobra pra ganhar."] },
        ],
      },
      en: {
        lines: ["Good night. I was about to sleep.", "But {o} is still practicing.", "So I'm not going to sleep."],
        replies: [
          { label: "Both of you, bed", after: ["Only if she goes first.", "She went. Did I win?"] },
          { label: "Ten minutes, that's it", after: ["Plenty of time to win."] },
        ],
      },
    },
  },
  {
    id: "night-lazy", trigger: "goodNight", traits: ["lazy", "cheerful", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite! Chegou a minha hora de brilhar.", "Ninguém dorme melhor do que eu."] },
      en: { lines: ["Good night! My time to shine.", "Nobody out-sleeps me."] },
    },
  },
  {
    id: "night-three", trigger: "goodNight", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite! Três coisas boas de hoje:", "Sobrou arroz. Ninguém usou a minha toalha. A {o} riu da minha piada.", "Eu não tinha contado piada nenhuma, mas vou contar essa."] },
      en: { lines: ["Good night! Three good things about today:", "There was rice left. Nobody used my towel. {o} laughed at my joke.", "I hadn't told a joke, but I'm counting it."] },
    },
  },
  {
    id: "night-yogurt", trigger: "goodNight", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["Boa noite! Alguém escreveu “não é seu” no meu iogurte.", "Era meu."],
        replies: [
          { label: "Fui eu. Era um teste", after: ["E EU PASSEI?", "Vou comer com calma, então. Boa noite."] },
          { label: "Dorme. Eu investigo", after: ["Obrigada, detetive.", "O iogurte fica de prova."] },
        ],
      },
      en: {
        lines: ["Good night! Somebody wrote “not yours” on my yogurt.", "It was mine."],
        replies: [
          { label: "Me. It was a test", after: ["DID I PASS?", "Then I'm eating it in peace. Good night."] },
          { label: "Sleep. I'll look into it", after: ["Thank you, detective.", "The yogurt stays as evidence."] },
        ],
      },
    },
  },
  {
    id: "night-hello", trigger: "goodNight", traits: ["shy", "sensitive"], repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 3 }],
    text: {
      "pt-BR": {
        lines: ["boa noite", "hoje eu dei bom dia primeiro. pra duas pessoas", "ninguém percebeu, mas eu queria te contar"],
        replies: [
          { label: "Amanhã, três pessoas?", after: ["calma", "duas e meia"] },
          { label: "Dorme com esse orgulho", after: ["tá", "ele é quentinho"] },
        ],
      },
      en: {
        lines: ["good night", "today I said good morning first. to two people", "nobody noticed, but I wanted to tell you"],
        replies: [
          { label: "Three people tomorrow?", after: ["easy", "two and a half"] },
          { label: "Go to sleep proud", after: ["okay", "it's warm in here"] },
        ],
      },
    },
  },
  {
    id: "night-tuesday", trigger: "goodNight", traits: ["cheerful", "natural"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite! O quarto inteiro dormiu e eu tô rindo no travesseiro.", "Lembrei de uma coisa engraçada de terça.", "Na terça não foi engraçada. Agora é."] },
      en: { lines: ["Good night! The whole room's asleep and I'm laughing into my pillow.", "I remembered something funny from Tuesday.", "It wasn't funny on Tuesday. It is now."] },
    },
  },
  {
    id: "night-pillow", trigger: "goodNight", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite! Descobri a melhor coisa do mundo: o lado frio do travesseiro.", "Dura quatro minutos.", "Aí a gente vira e começa tudo de novo."] },
      en: { lines: ["Good night! I found the best thing in the world: the cold side of the pillow.", "It lasts four minutes.", "Then you flip it and start all over."] },
    },
  },
  {
    id: "night-let-her-win", trigger: "goodNight", traits: ["competitive"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite. A {o} dormiu primeiro.", "Eu deixei ela ganhar.", "Anota isso em algum lugar."] },
      en: { lines: ["Good night. {o} fell asleep first.", "I let her win.", "Write that down somewhere."] },
    },
  },
];

export type MessageView = {
  id: string;
  lines: string[];
  replies: { label: string; after: string[]; effect: ReplyEffect }[];
};

/** A message ready to show: language picked and names filled in (unknown placeholders stay visible). */
export function getMessage(locale: Locale, id: string, vars: Partial<Record<"m" | "n" | "o" | "client" | "attr", string>>): MessageView | null {
  const message = PHONE_MESSAGES.find((m) => m.id === id);
  if (!message) return null;
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (all, key: string) => (vars as Record<string, string | undefined>)[key] ?? all);
  const { lines, replies } = message.text[locale];
  return {
    id,
    lines: lines.map(fill),
    replies: (replies ?? []).map((r, i) => ({ label: r.label, after: r.after.map(fill), effect: message.effects?.[i] ?? {} })),
  };
}
