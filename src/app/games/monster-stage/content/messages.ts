import type { Locale } from "@/lib/i18n/config";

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
 * Sizes for a phone: 1 to 4 bubbles, up to 90 characters each; replies up to 24.
 */

export type MessageTrigger =
  | "restAfterTired" | "workTired" | "traineeOfMonth" | "lastPlace" | "firstStreet" | "showcaseGood" | "showcaseBad"
  | "birthday" | "arrived" | "friendLeft" | "vantaRefused" | "vantaAccepted" | "renovated" | "longSilence"
  | "goodMorning" | "goodNight";

/** Extra condition, when the trigger alone is not enough. */
export type MessageWhen = {
  /** The room that was just renovated. */
  room?: RoomId;
  /** Birthday event: what the player picked. */
  choice?: "party" | "cake";
  /** "self": it happened to who writes. "other": it happened to {o}. */
  about?: "self" | "other";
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
          { label: "Aqui, não. Nunca", after: ["Então eu posso desfazer a cara de enterro.", "Obrigada. De verdade."] },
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
      "pt-BR": { lines: ["Eu cantei na rua hoje.", "NA RUA.", "Um senhor parou, ouviu tudo e pediu nosso nome. Você precisava ter visto."] },
      en: { lines: ["I sang on the street today.", "ON THE STREET.", "An old man stopped, heard the whole thing and asked our name. Wild."] },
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
      "pt-BR": { lines: ["Cheguei no dormitório! É a {n}.", "Fiquei com a cama de cima. Dizem que ela range.", "De manhã eu também. A gente vai se entender."] },
      en: { lines: ["Made it to the dorm! It's {n}.", "I got the top bunk. They say it creaks.", "So do I in the morning. We'll get along."] },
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
          { label: "Chicken runs out", after: ["And I don't. Got it.", "I'm stitching that on a pillow."] },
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
      "pt-BR": { lines: ["Soube que a Vanta queria a {o}.", "SÓ a {o}?", "Brincadeira.", "Obrigada por não vender a gente."] },
      en: { lines: ["I heard Vanta wanted {o}.", "ONLY {o}?", "Kidding.", "Thank you for not selling us."] },
    },
  },
  {
    id: "vanta-no-work", trigger: "vantaRefused", when: { about: "other" }, repeat: "once",
    effects: [{ mood: 3 }, { mood: 5, energy: -4 }],
    text: {
      "pt-BR": {
        lines: ["A Vanta tirou um trabalho da gente porque você ficou com a {o}.", "Se precisar, eu trabalho dobrado.", "Tô falando sério."],
        replies: [
          { label: "Deixa que eu resolvo", after: ["Tá bom.", "Mas a oferta não tem prazo de validade."] },
          { label: "Topo. Só desta vez", after: ["Já calcei o tênis!"] },
        ],
      },
      en: {
        lines: ["Vanta took a job from us because you kept {o}.", "If you need it, I'll work double.", "I'm serious."],
        replies: [
          { label: "I'll handle this one", after: ["Okay.", "But the offer has no expiry date."] },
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

  /* ---------------- Good night ---------------- */
  {
    id: "night-any", trigger: "goodNight", repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["Boa noite, {m}.", "Hoje foi puxado, mas foi bom. Amanhã tem mais."] },
      en: { lines: ["Good night, {m}.", "Today was a lot, but a good lot. More tomorrow."] },
    },
  },
  {
    id: "night-sensitive", trigger: "goodNight", traits: ["sensitive", "shy"], repeat: "repeatable",
    text: {
      "pt-BR": { lines: ["da janela do dormitório dá pra ver a luz da sua sala", "enquanto ela tá acesa eu durmo tranquila", "mas apaga logo, tá? boa noite"] },
      en: { lines: ["you can see your office light from the dorm window", "I sleep fine while it's on", "but turn it off soon, okay? good night"] },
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
