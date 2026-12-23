import type { Locale } from "@/lib/i18n/config";

import type { Trait } from "../engine";
import type { ReplyEffect } from "./messages";

/**
 * Group chat of the trainees (package P3): the player is in it and mostly watches them talk.
 * Two or three of them speak, in slots a, b and c; the rules put real names in the slots.
 * The player can answer with one of two short lines, or just read.
 *
 * Placeholders: {a} {b} {c} who speaks, {m} the manager, {o} who the story is about (not speaking).
 * Sizes: 3 to 7 bubbles up to 80 characters, replies up to 24. Same rules of content/messages.ts for PT.
 * Labels have no placeholders. Slots are named in the order they speak. `casting` counts only the
 * personalities the player already knows (traitsRevealed).
 *
 * What has to be true when each one arrives (the texts take it for granted):
 *   newcomer, farewell: {o} is who arrived or left, and never speaks. The other triggers don't use {o}.
 *   streetGood, streetBad, showcaseDone, evalDone: anybody may speak, on stage or not; no text says who
 *     performed, the grade or the place. All of them fit the same day or the days right after it.
 *   showcaseWait: before 20 Dec. ygNews: 30 or 31 Dec 2022 only. christmas and newYear: that same day.
 *   socialNight: the café is open. evalWait: any of the last days of the month, Fase 1.
 * A chat that only has slots a and b works with two trainees; every trigger that repeats has one.
 *
 * Things that come back in many chats, always explained by the chat itself, because the order is not
 * guaranteed: Dolores, the old speaker; the Intern (Estagiário), the plant in the office; the cake that
 * disappears from the café, eaten by Han Seol, whose handwriting nobody can read; the chipped mug.
 */

export type GroupTrigger =
  | "groupStart" | "newcomer" | "farewell" | "streetGood" | "streetBad" | "showcaseWait" | "showcaseDone" | "evalWait" | "evalDone"
  | "cafeOpen" | "dormOpen" | "studioOpen" | "socialNight" | "christmas" | "newYear" | "ygNews" | "rain" | "everybodyTired" | "quietWeek"
  | "videoOut" | "songReady" | "songOut" | "fandomBorn";

export type Slot = "a" | "b" | "c";
export type GroupLine = [Slot, string];
export type GroupReply = { label: string; after: GroupLine[] };

export type GroupChat = {
  id: string;
  trigger: GroupTrigger;
  repeat: "once" | "repeatable";
  /** A slot that needs a personality. Slots without one take anybody. */
  casting?: Partial<Record<Slot, Trait[]>>;
  /** Effect on everybody in the chat, one per reply. */
  effects?: [ReplyEffect, ReplyEffect];
  text: Record<Locale, { lines: GroupLine[]; replies?: [GroupReply, GroupReply] }>;
};

export const GROUP_CHATS: GroupChat[] = [
  /* ---------------- The first days ---------------- */
  {
    id: "start-name", trigger: "groupStart", repeat: "once",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "oi!! criei um grupo pra gente"],
          ["b", "Boa noite. Meu nome é {b}. É um prazer conhecer todas vocês."],
          ["c", "{b}, a gente dorme no mesmo quarto"],
          ["b", "Eu não sabia como começar."],
          ["a", "e o nome do grupo?"],
          ["c", "o que a gente mais vai ouvir aqui dentro?"],
          ["b", "“De novo, do começo.”"],
        ],
        replies: [
          { label: "Quem me adicionou?", after: [["a", "eu! agora {m} não escapa"], ["c", "pode só ler. a gente finge que não percebe"]] },
          { label: "Luz apagada às onze", after: [["b", "Entendido. Boa noite."], ["c", "a {b} já apagou. eu tava no meio do corredor"]] },
        ],
      },
      en: {
        lines: [
          ["a", "hi!! I made us a group"],
          ["b", "Good evening. My name is {b}. It is a pleasure to meet you all."],
          ["c", "{b}, we sleep in the same room"],
          ["b", "I did not know how to start."],
          ["a", "what do we call it?"],
          ["c", "what are we going to hear the most in this place?"],
          ["b", "“From the top.”"],
        ],
        replies: [
          { label: "Who added me?", after: [["a", "me! no escape now, {m}"], ["c", "you can just read. we'll pretend not to notice"]] },
          { label: "Lights out at eleven", after: [["b", "Understood. Good night."], ["c", "{b} already hit the switch. I was halfway down the hall"]] },
        ],
      },
    },
  },

  /* ---------------- Somebody new: {o} is in the group and only reads ---------------- */
  {
    id: "new-rules", trigger: "newcomer", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "{o}, bem-vinda! três regras da casa:"],
          ["a", "1. a caixa de som se chama Dolores. se ela chiar, faz carinho"],
          ["b", "2. a planta do escritório é o Estagiário. ele gosta de bom dia"],
          ["c", "3. meia vermelha não entra na máquina. NUNCA"],
          ["b", "ela tá lendo tudo e não responde"],
          ["a", "{o}, se você tá bem, pisca a luz do quarto"],
          ["c", "piscou"],
        ],
        replies: [
          { label: "Cuidem bem dela", after: [["b", "já demos pra ela a caneca sem lasca"], ["c", "a ÚNICA sem lasca"]] },
          { label: "Regra 4: dormir", after: [["a", "essa ninguém tinha contado pra gente"], ["c", "piscou de novo. acho que foi boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "{o}, welcome! three house rules:"],
          ["a", "1. the speaker is called Dolores. if she hisses, pet her"],
          ["b", "2. the office plant is the Intern. he likes a good morning"],
          ["c", "3. red socks never go in the washing machine. EVER"],
          ["b", "she's reading all this and not saying a word"],
          ["a", "{o}, if you're okay, blink your bedroom light"],
          ["c", "it blinked"],
        ],
        replies: [
          { label: "Take good care of her", after: [["b", "we gave her the mug with no chips"], ["c", "the ONLY mug with no chips"]] },
          { label: "Rule 4: sleep", after: [["a", "nobody ever told us that one"], ["c", "it blinked again. I think that was good night"]] },
        ],
      },
    },
  },
  {
    id: "new-bed", trigger: "newcomer", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "a {o} chegou faz uma hora e já arrumou a cama"],
        ["b", "com lençol esticado, igual hotel. eu vi"],
        ["a", "deu vergonha. arrumei a minha também"],
        ["b", "e a minha?"],
        ["a", "arrumei"],
        ["b", "eu tava DORMINDO nela"],
        ["a", "eu sei. você é o volume embaixo da colcha"],
      ] },
      en: { lines: [
        ["a", "{o} got here an hour ago and she's already made her bed"],
        ["b", "tight corners, like a hotel. I saw"],
        ["a", "I felt so bad I made mine too"],
        ["b", "and mine?"],
        ["a", "yours too"],
        ["b", "I was SLEEPING in it"],
        ["a", "I know. you're the lump under the covers"],
      ] },
    },
  },

  /* ---------------- Somebody left: {o} is not in the group any more ---------------- */
  {
    id: "bye-beep", trigger: "farewell", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "liguei a Dolores pro treino"],
          ["a", "ela ficou um minuto apitando, procurando o celular da {o}"],
          ["b", "a caixa de som tá com saudade"],
          ["c", "não desconecta"],
          ["a", "nem pensei nisso"],
          ["c", "falei com a {o}. ela ainda aquece no mesmo horário que a gente"],
          ["a", "então a Dolores tem razão"],
        ],
        replies: [
          { label: "Deixa a Dolores apitar", after: [["a", "deixei. depois ela achou o meu e tocou baixinho"]] },
          { label: "Jantar às sete, eu levo", after: [["b", "a gente põe a mesa"], ["c", "vai ter um copo a mais. força do hábito"]] },
        ],
      },
      en: {
        lines: [
          ["a", "turned Dolores on for practice"],
          ["a", "she spent a whole minute beeping, looking for {o}'s phone"],
          ["b", "the speaker misses her"],
          ["c", "don't unpair it"],
          ["a", "wouldn't dream of it"],
          ["c", "I talked to {o}. she still warms up at the same time we do"],
          ["a", "then Dolores has a point"],
        ],
        replies: [
          { label: "Let Dolores beep", after: [["a", "I did. then she found mine and played it softly"]] },
          { label: "Dinner at seven, on me", after: [["b", "we'll set the table"], ["c", "there'll be one cup too many. old habits"]] },
        ],
      },
    },
  },
  {
    id: "bye-pudding", trigger: "farewell", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "a {o} deixou uma caixa no corredor: “podem brigar por isso”"],
        ["b", "o que tem dentro?"],
        ["a", "um secador, três carregadores e o pudim dela"],
        ["b", "O PUDIM É MEU"],
        ["a", "tem bilhete: “o pudim é da {a}, ela vai dividir”"],
        ["b", "..."],
        ["a", "já peguei duas colheres. vem"],
      ] },
      en: { lines: [
        ["a", "{o} left a box in the hallway: “feel free to fight over this”"],
        ["b", "what's in it?"],
        ["a", "a hair dryer, three chargers and her pudding"],
        ["b", "THE PUDDING IS MINE"],
        ["a", "there's a note: “the pudding is {a}'s, she'll share”"],
        ["b", "..."],
        ["a", "I've got two spoons. come here"],
      ] },
    },
  },

  /* ---------------- Street stage, good day ---------------- */
  {
    id: "street-good-bakery", trigger: "streetGood", repeat: "repeatable",
    effects: [{ energy: 3 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a moça da padaria tava cantarolando a nossa música da rua"],
          ["b", "que parte??"],
          ["a", "a parte que a gente sempre erra"],
          ["c", "ela errou também?"],
          ["a", "igualzinho"],
          ["b", "então virou oficial"],
          ["c", "ninguém conserta mais nada"],
        ],
        replies: [
          { label: "Pão pra todo mundo", after: [["a", "ela mandou um a mais. era pra você"], ["b", "era"]] },
          { label: "Ensaiem do jeito dela", after: [["b", "o jeito errado certo"], ["c", "vou ter que treinar pra errar igual"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the girl at the bakery was humming the song from the street"],
          ["b", "which part??"],
          ["a", "the part we always get wrong"],
          ["c", "did she get it wrong too?"],
          ["a", "exactly the same way"],
          ["b", "then it's official"],
          ["c", "nobody fixes anything ever again"],
        ],
        replies: [
          { label: "Bread for everyone", after: [["a", "she sent an extra one. it was for you"], ["b", "was"]] },
          { label: "Sing it her way, then", after: [["b", "so the right wrong way"], ["c", "I'll need practice to mess it up that well"]] },
        ],
      },
    },
  },
  {
    id: "street-good-dolores", trigger: "streetGood", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "a Dolores não chiou NENHUMA vez hoje"],
        ["b", "caixa de som do ano"],
        ["a", "passei um paninho nela"],
        ["b", "merecido"],
        ["a", "e creme de mão"],
        ["b", "você passou CREME DE MÃO na caixa de som?"],
        ["a", "ela tá tão macia"],
      ] },
      en: { lines: [
        ["a", "Dolores didn't hiss ONCE today"],
        ["b", "speaker of the year"],
        ["a", "I wiped her down"],
        ["b", "she earned it"],
        ["a", "and put some hand cream on her"],
        ["b", "you put HAND CREAM on the speaker?"],
        ["a", "she's so soft now"],
      ] },
    },
  },

  /* ---------------- Street stage, hard day ---------------- */
  {
    id: "street-bad-report", trigger: "streetBad", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "Relatório da apresentação de hoje. Item 1: ventou."],
          ["b", "item 2: a caixa de som chiou"],
          ["c", "item 3: um moço que parou só tava esperando o ônibus"],
          ["a", "Item 4: o ônibus passou."],
          ["b", "e ele?"],
          ["c", "ficou até o fim"],
          ["a", "Conclusão: foi um bom dia."],
        ],
        replies: [
          { label: "Assino o relatório", after: [["a", "Obrigada. Já está na geladeira."], ["b", "com o ímã bonito"]] },
          { label: "Item 5: sopa e cama", after: [["c", "aprovado"], ["a", "Vou incluir em anexo."]] },
        ],
      },
      en: {
        lines: [
          ["a", "Report on today's performance. Item 1: it was windy."],
          ["b", "item 2: the speaker hissed"],
          ["c", "item 3: one guy only stopped because he was waiting for the bus"],
          ["a", "Item 4: the bus came."],
          ["b", "and him?"],
          ["c", "he stayed until the end"],
          ["a", "Conclusion: it was a good day."],
        ],
        replies: [
          { label: "I'll sign that report", after: [["a", "Thank you. It is already on the fridge."], ["b", "with the nice magnet"]] },
          { label: "Item 5: soup and bed", after: [["c", "approved"], ["a", "I will attach it as an appendix."]] },
        ],
      },
    },
  },
  {
    id: "street-bad-hands", trigger: "streetBad", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem ficou triste com hoje levanta a mão"],
          ["b", "✋"],
          ["a", "✋"],
          ["a", "quem quer tentar de novo levanta a mão"],
          ["b", "✋"],
          ["a", "✋✋🦶"],
          ["b", "pé também vale"],
        ],
        replies: [
          { label: "✋ Eu também quero", after: [["b", "três mãos, um pé e {m}"], ["a", "já dá um grupo"]] },
          { label: "Hoje, só descansar", after: [["b", "abaixando a mão devagar"], ["a", "o pé fica. por garantia"]] },
        ],
      },
      en: {
        lines: [
          ["a", "raise your hand if today made you sad"],
          ["b", "✋"],
          ["a", "✋"],
          ["a", "raise your hand if you want to try again"],
          ["b", "✋"],
          ["a", "✋✋🦶"],
          ["b", "feet count"],
        ],
        replies: [
          { label: "✋ Me too", after: [["b", "three hands, one foot and {m}"], ["a", "that's basically a group"]] },
          { label: "Tonight, just rest", after: [["b", "lowering my hand slowly"], ["a", "the foot stays up. just in case"]] },
        ],
      },
    },
  },

  /* ---------------- The December showcase ---------------- */
  {
    id: "showcase-wait-cucumber", trigger: "showcaseWait", repeat: "once",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o showcase tá chegando"],
          ["b", "não fala essa palavra. minha mão sua"],
          ["c", "a gente troca por outra"],
          ["a", "qual?"],
          ["c", "pepino"],
          ["b", "ok. eu tô pronta pro pepino"],
          ["a", "o investidor vem até aqui só pra ver o pepino"],
        ],
        replies: [
          { label: "Vai ser um belo pepino", after: [["b", "eu ri. a mão secou"]] },
          { label: "Pepino pede sono", after: [["c", "boa noite. sonhem verde"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the showcase is coming up"],
          ["b", "don't say that word. my hands start sweating"],
          ["c", "we'll swap it for another one"],
          ["a", "like what?"],
          ["c", "cucumber"],
          ["b", "okay. I am ready for the cucumber"],
          ["a", "an investor is coming all this way to see the cucumber"],
        ],
        replies: [
          { label: "It'll be a fine cucumber", after: [["b", "I laughed. my hands are dry"]] },
          { label: "Cucumbers need sleep", after: [["c", "good night. dream green"]] },
        ],
      },
    },
  },
  {
    id: "showcase-done-awake", trigger: "showcaseDone", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém acordada?"],
          ["b", "não"],
          ["c", "não"],
          ["a", "eu fecho o olho e vejo o palco"],
          ["c", "eu fecho o olho e escuto a música"],
          ["b", "eu fecho o olho e escuto vocês duas"],
        ],
        replies: [
          { label: "Eu também não durmo", after: [["c", "então somos quatro"], ["b", "três e meia. eu tava quase"]] },
          { label: "Luz apagada, estrelas", after: [["b", "OBRIGADA"], ["c", "boa noite, {m}"]] },
        ],
      },
      en: {
        lines: [
          ["a", "anybody awake?"],
          ["b", "no"],
          ["c", "no"],
          ["a", "I close my eyes and I see the stage"],
          ["c", "I close my eyes and I hear the music"],
          ["b", "I close my eyes and I hear you two"],
        ],
        replies: [
          { label: "I can't sleep either", after: [["c", "that makes four of us"], ["b", "three and a half. I was so close"]] },
          { label: "Lights out, superstars", after: [["b", "THANK YOU"], ["c", "good night, {m}"]] },
        ],
      },
    },
  },

  /* ---------------- Before the monthly evaluation ---------------- */
  {
    id: "eval-wait-plant", trigger: "evalWait", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "apresentei tudo pra planta do escritório"],
          ["b", "pro Estagiário? e aí?"],
          ["a", "nenhuma reação"],
          ["b", "ele é o jurado mais difícil"],
          ["a", "aí caiu uma folha. bem no refrão"],
          ["b", "ELE CHOROU"],
          ["a", "vou anotar como nota S"],
        ],
        replies: [
          { label: "Reguem o Estagiário", after: [["a", "já dei água. ele pediu bis"]] },
          { label: "O jurado foi dormir", after: [["b", "então a gente também vai"], ["a", "boa noite, Estagiário"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I performed the whole thing for the office plant"],
          ["b", "for the Intern? and?"],
          ["a", "no reaction"],
          ["b", "he's the toughest judge we have"],
          ["a", "then a leaf fell off. right on the chorus"],
          ["b", "HE CRIED"],
          ["a", "I'm counting that as an S"],
        ],
        replies: [
          { label: "Water the Intern", after: [["a", "done. he wants an encore"]] },
          { label: "The judge went to bed", after: [["b", "then so do we"], ["a", "good night, Intern"]] },
        ],
      },
    },
  },
  {
    id: "eval-wait-secret", trigger: "evalWait", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o que vocês vão apresentar na avaliação?"],
          ["b", "segredo"],
          ["c", "segredo"],
          ["a", "{b}, você ensaia dormindo. eu ouço tudo"],
          ["b", "e tá bom?"],
          ["a", "melhor do que acordada"],
          ["c", "eu gravei"],
        ],
        replies: [
          { label: "Eu quero esse áudio", after: [["c", "mandei. no fim ela agradece a plateia"], ["b", "EU O QUÊ"]] },
          { label: "Deixem ela dormir", after: [["b", "obrigada. eu preciso ensaiar"]] },
        ],
      },
      en: {
        lines: [
          ["a", "what are you two doing for the evaluation?"],
          ["b", "secret"],
          ["c", "secret"],
          ["a", "{b}, you rehearse in your sleep. I hear everything"],
          ["b", "is it any good?"],
          ["a", "better than when you're awake"],
          ["c", "I recorded it"],
        ],
        replies: [
          { label: "I want that recording", after: [["c", "sent. at the end she thanks the audience"], ["b", "I DO WHAT"]] },
          { label: "Let her sleep", after: [["b", "thank you. I need to rehearse"]] },
        ],
      },
    },
  },
  {
    id: "eval-wait-schedule", trigger: "evalWait", repeat: "repeatable",
    casting: { a: ["perfectionist", "hardworking"], b: ["lazy"] },
    effects: [{ energy: 3 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "Montei um cronograma para a avaliação. Todas receberam?"],
          ["b", "que horas é o lanche"],
          ["a", "Linha 14."],
          ["b", "e a soneca"],
          ["a", "Não existe soneca."],
          ["b", "linha 15, então"],
          ["a", "...Quinze minutos. Não conta para ninguém."],
        ],
        replies: [
          { label: "Aprovo a linha 15", after: [["b", "EU AMO ESTA EMPRESA"], ["a", "Quinze. Eu vou cronometrar."]] },
          { label: "Quero uma cópia", after: [["a", "Está na sua mesa. Plastificada."], ["b", "ela plastificou a minha enquanto eu dormia"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I made a schedule for the evaluation. Did everyone get it?"],
          ["b", "what time is snack"],
          ["a", "Line 14."],
          ["b", "and the nap"],
          ["a", "There is no nap."],
          ["b", "line 15 then"],
          ["a", "...Fifteen minutes. Tell no one."],
        ],
        replies: [
          { label: "Line 15 is approved", after: [["b", "I LOVE THIS COMPANY"], ["a", "Fifteen. I will be timing it."]] },
          { label: "I want a copy", after: [["a", "It is on your desk. Laminated."], ["b", "she laminated mine while I was asleep"]] },
        ],
      },
    },
  },

  /* ---------------- After the monthly evaluation: true for any grade and any place ---------------- */
  {
    id: "eval-done-noodles", trigger: "evalDone", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "regra da noite: ninguém fala de nota até o macarrão acabar"],
          ["b", "acabou"],
          ["a", "você comeu em quatro minutos??"],
          ["b", "eu precisava muito falar"],
          ["c", "então fala"],
          ["b", "foi bonito ver vocês lá na frente"],
          ["b", "pronto. tem mais macarrão?"],
        ],
        replies: [
          { label: "Mais macarrão na mesa", after: [["b", "eu diria outra coisa bonita, mas tô de boca cheia"]] },
          { label: "Amanhã, uma hora a mais", after: [["a", "de treino ou de sono?"], ["c", "de sono. por favor, de sono"]] },
        ],
      },
      en: {
        lines: [
          ["a", "tonight's rule: no talking about scores until the noodles are gone"],
          ["b", "they're gone"],
          ["a", "you finished in four minutes??"],
          ["b", "I really needed to talk"],
          ["c", "so talk"],
          ["b", "you guys looked so good up there"],
          ["b", "okay that's it. are there more noodles?"],
        ],
        replies: [
          { label: "More noodles, coming up", after: [["b", "I'd say another nice thing but my mouth is full"]] },
          { label: "One extra hour tomorrow", after: [["a", "of practice or of sleep?"], ["c", "of sleep. please say sleep"]] },
        ],
      },
    },
  },
  {
    id: "eval-done-handwriting", trigger: "evalDone", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém entende a letra da Han Seol?"],
          ["b", "manda foto"],
          ["a", "é “mais respiração” ou “mais repetição”?"],
          ["b", "nem ideia. o meu é “mais coragem” ou “mais garagem”"],
          ["a", "faz os dois"],
          ["b", "tô ensaiando na garagem"],
          ["b", "morrendo de coragem"],
        ],
        replies: [
          { label: "Respiração. E coragem", after: [["a", "ufa. eu já tava na décima repetição"], ["b", "então posso sair da garagem?"]] },
          { label: "Amanhã eu traduzo", after: [["a", "combinado. até lá eu respiro repetido"]] },
        ],
      },
      en: {
        lines: [
          ["a", "can anyone read Han Seol's handwriting?"],
          ["b", "send a pic"],
          ["a", "is that “more breathing” or “more repeating”?"],
          ["b", "no clue. mine says “more courage” or “more cabbage”"],
          ["a", "do both to be safe"],
          ["b", "I'm eating a cabbage"],
          ["b", "very bravely"],
        ],
        replies: [
          { label: "Breathing. And courage", after: [["a", "phew. I was on my tenth repeat"], ["b", "so I can put the cabbage down?"]] },
          { label: "I'll translate tomorrow", after: [["a", "deal. until then I'll breathe repeatedly"]] },
        ],
      },
    },
  },
  {
    id: "eval-done-milk", trigger: "evalDone", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a lista das notas tá na geladeira"],
          ["b", "eu vi. fui beber leite"],
          ["c", "eu também. fui beber leite"],
          ["a", "a gente tem leite?"],
          ["b", "não"],
          ["c", "não"],
          ["a", "vou lá beber leite também"],
        ],
        replies: [
          { label: "Comprei leite", after: [["b", "pronto. acabou a nossa desculpa"]] },
          { label: "Uma olhada e cama", after: [["c", "uma olhada. respirando fundo"], ["a", "e o leite de verdade, um dia?"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the scores are up on the fridge"],
          ["b", "I saw. I went to get milk"],
          ["c", "same. went to get milk"],
          ["a", "do we have milk?"],
          ["b", "no"],
          ["c", "no"],
          ["a", "I'm going to go get milk too"],
        ],
        replies: [
          { label: "I bought milk", after: [["b", "great. there goes our excuse"]] },
          { label: "One look, then bed", after: [["c", "one look. deep breath"], ["a", "and real milk, someday?"]] },
        ],
      },
    },
  },

  /* ---------------- New rooms ---------------- */
  {
    id: "cafe-open", trigger: "cafeOpen", repeat: "once",
    effects: [{ mood: 2 }, { mood: 1, energy: 1 }],
    text: {
      "pt-BR": {
        lines: [["a", "GENTE"], ["a", "o café abriu"], ["b", "eu já tô aqui dentro"], ["c", "desde que horas??"], ["b", "desde ontem"]],
        replies: [
          { label: "Hoje eu pago", after: [["a", "{m}, você acabou de virar lenda"]] },
          { label: "Deixem bolo pra mim", after: [["b", "sobre isso..."], ["c", "tinha bolo?"]] },
        ],
      },
      en: {
        lines: [["a", "GUYS"], ["a", "the café is open"], ["b", "I'm already inside"], ["c", "since when??"], ["b", "since yesterday"]],
        replies: [
          { label: "First round is on me", after: [["a", "{m}, you just became a legend"]] },
          { label: "Save me some cake", after: [["b", "about that..."], ["c", "there was cake?"]] },
        ],
      },
    },
  },
  {
    id: "dorm-creak", trigger: "dormOpen", repeat: "once",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "tá silêncio demais"],
          ["b", "as camas novas não rangem"],
          ["a", "eu dormia com o barulho da sua"],
          ["b", "quer que eu faça?"],
          ["a", "..."],
          ["a", "quero"],
          ["b", "nhéc. nhéc."],
        ],
        replies: [
          { label: "Paguei pelo silêncio", after: [["b", "é lindo. a gente já se acostuma"], ["a", "um nhéc de agradecimento"]] },
          { label: "Nhéc. Boa noite", after: [["a", "{m} range muito bem"]] },
        ],
      },
      en: {
        lines: [
          ["a", "it's too quiet"],
          ["b", "the new beds don't creak"],
          ["a", "I used to fall asleep to yours"],
          ["b", "want me to do it?"],
          ["a", "..."],
          ["a", "yes please"],
          ["b", "creeeak. creeeak."],
        ],
        replies: [
          { label: "I paid for that silence", after: [["b", "it's lovely. we'll get used to it"], ["a", "one creak of gratitude"]] },
          { label: "Creak. Good night", after: [["a", "{m} creaks beautifully"]] },
        ],
      },
    },
  },
  {
    id: "studio-dolores", trigger: "studioOpen", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o estúdio novo já veio com caixa de som"],
          ["b", "e a Dolores?"],
          ["c", "a velha? aposenta. ela chia"],
          ["b", "ela chiou com a gente todo santo dia"],
          ["a", "e nunca faltou"],
          ["c", "tá. mas ela fica no cantinho"],
          ["a", "já levei. é a melhor vista da sala"],
        ],
        replies: [
          { label: "Gravem o chiado dela", after: [["b", "vai abrir o nosso primeiro álbum"], ["c", "ela vai querer crédito"]] },
          { label: "A Dolores fica", after: [["a", "ela ouviu. chiou de felicidade"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the new studio came with its own speakers"],
          ["b", "what about Dolores?"],
          ["c", "our old one? let her retire. she hisses"],
          ["b", "she hissed with us every single day"],
          ["a", "and never called in sick"],
          ["c", "fine. but she stays in the corner"],
          ["a", "already moved her in. best view in the room"],
        ],
        replies: [
          { label: "Record her hiss", after: [["b", "it's opening our first album"], ["c", "she'll want a credit"]] },
          { label: "Dolores stays", after: [["a", "she heard you. that was a happy hiss"]] },
        ],
      },
    },
  },

  /* ---------------- Friday night at the café ---------------- */
  {
    id: "night-cake", trigger: "socialNight", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem comeu o último pedaço do bolo do café?"],
          ["b", "eu não"],
          ["c", "eu sei quem foi e não vou contar"],
          ["a", "FALA"],
          ["c", "a pessoa deixou um bilhete"],
          ["b", "“estava perfeito” ou “estava parafuso”? que letra é essa"],
          ["a", "um ladrão educado com letra de médico"],
        ],
        replies: [
          { label: "Não fui eu", after: [["a", "ninguém perguntou, {m}"], ["b", "anotado. com letra bonita"]] },
          { label: "Amanhã tem outro bolo", after: [["c", "faz dois. um é pro ladrão"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who ate the last slice of the café cake?"],
          ["b", "not me"],
          ["c", "I know who it was and I'm not telling"],
          ["a", "TELL ME"],
          ["c", "whoever it was left a note"],
          ["b", "“it was perfect” or “it was parrot”? who writes like this"],
          ["a", "a polite thief with a doctor's handwriting"],
        ],
        replies: [
          { label: "It wasn't me", after: [["a", "nobody asked, {m}"], ["b", "noted. in nice handwriting"]] },
          { label: "More cake tomorrow", after: [["c", "make it two. one's for the thief"]] },
        ],
      },
    },
  },
  {
    id: "night-dark", trigger: "socialNight", repeat: "repeatable",
    effects: [{ energy: 3 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem foi a última a sair do café?"],
          ["b", "eu. até apaguei a luz"],
          ["a", "apagou mesmo"],
          ["a", "EU AINDA TÔ AQUI DENTRO"],
          ["b", "KKKKKKK NÃO"],
          ["b", "tô descendo. não come o bolo"],
          ["a", "tarde demais"],
        ],
        replies: [
          { label: "Alguém solta ela", after: [["b", "soltei. ela não queria sair"]] },
          { label: "Já que ficou, lava tudo", after: [["a", "lavei no escuro. ficou abstrato"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who was the last one out of the café?"],
          ["b", "me. I even got the lights"],
          ["a", "you sure did"],
          ["a", "I'M STILL IN HERE"],
          ["b", "HAHAHA NO"],
          ["b", "coming down. don't eat the cake"],
          ["a", "too late"],
        ],
        replies: [
          { label: "Somebody let her out", after: [["b", "I did. she didn't want to leave"]] },
          { label: "Do the dishes, then", after: [["a", "did them in the dark. they're abstract"]] },
        ],
      },
    },
  },
  {
    id: "night-kiwi", trigger: "socialNight", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "KIWI"],
          ["b", "são duas da manhã"],
          ["a", "fruta com K. no jogo eu deixei em branco"],
          ["c", "o jogo acabou faz quatro horas"],
          ["a", "pra mim não"],
          ["b", "tá. dez pontos"],
          ["a", "AGORA eu durmo"],
        ],
        replies: [
          { label: "Kiwi vale dez pontos", after: [["a", "{m} VALIDOU"], ["c", "então o meu caqui com K também vale"]] },
          { label: "Dormir, com D", after: [["b", "vale dez. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "KIWI"],
          ["b", "it's two in the morning"],
          ["a", "fruit with a K. I left it blank in the game"],
          ["c", "the game ended four hours ago"],
          ["a", "not for me"],
          ["b", "fine. ten points"],
          ["a", "NOW I can sleep"],
        ],
        replies: [
          { label: "Ten points for kiwi", after: [["a", "{m} SAID IT COUNTS"], ["c", "then so does my “korange”"]] },
          { label: "Sleep. With an S", after: [["b", "ten points. good night"]] },
        ],
      },
    },
  },
  {
    id: "night-fork", trigger: "socialNight", repeat: "once",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "fui beber água e a luz do café tava acesa"],
          ["a", "era a Han Seol. com um garfo"],
          ["b", "É ELA QUE COME O BOLO?"],
          ["a", "ela me olhou. eu olhei pra ela"],
          ["a", "ela disse “isto é um sonho, volta pra cama”"],
          ["b", "e você?"],
          ["a", "voltei. foi um sonho lindo"],
        ],
        replies: [
          { label: "Que bolo?", after: [["b", "{m} TAMBÉM TÁ NO ESQUEMA"]] },
          { label: "Deixem uma fatia pra ela", after: [["a", "já deixamos. com plaquinha: “sonho”"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I went to get some water and the café light was on"],
          ["a", "it was Han Seol. with a fork"],
          ["b", "SHE'S the one eating the cake?"],
          ["a", "she looked at me. I looked at her"],
          ["a", "she said “this is a dream, go back to bed”"],
          ["b", "and you?"],
          ["a", "I went. it was a beautiful dream"],
        ],
        replies: [
          { label: "What cake?", after: [["b", "{m} IS IN ON IT"]] },
          { label: "Save her a slice", after: [["a", "already did. the label says “dream”"]] },
        ],
      },
    },
  },
  {
    id: "night-song", trigger: "socialNight", repeat: "once",
    casting: { a: ["cheerful"], b: ["shy", "sensitive"] },
    text: {
      "pt-BR": { lines: [
        ["a", "A {b} CANTOU NA FRENTE DE TODO MUNDO"],
        ["b", "era só a gente"],
        ["a", "E A COZINHEIRA"],
        ["b", "ela tava de costas"],
        ["a", "ELA VIROU PRA OUVIR"],
        ["b", "eu vi"],
        ["b", "vou dormir. tô sorrindo demais"],
      ] },
      en: { lines: [
        ["a", "{b} SANG IN FRONT OF EVERYBODY"],
        ["b", "it was only us"],
        ["a", "AND THE COOK"],
        ["b", "she had her back to me"],
        ["a", "SHE TURNED AROUND TO LISTEN"],
        ["b", "I saw"],
        ["b", "going to bed. I'm smiling too much"],
      ] },
    },
  },

  /* ---------------- Dates ---------------- */
  {
    id: "christmas-intern", trigger: "christmas", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 2, energy: 1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "feliz natal! faltou uma árvore no escritório"],
          ["b", "tem o Estagiário"],
          ["c", "a planta? ele bate no meu joelho"],
          ["b", "botei pisca-pisca nele"],
          ["a", "MANDA FOTO"],
          ["b", "tá lindo. parece que foi promovido"],
          ["c", "tem um pacote embaixo. tá escrito “{m}”"],
        ],
        replies: [
          { label: "O que tem no pacote?", after: [["c", "uma caneca. a sua tá com uma lasca desde outubro"]] },
          { label: "Quem regou ele hoje?", after: [["a", "eu. com água com gás. é natal"]] },
        ],
      },
      en: {
        lines: [
          ["a", "merry christmas! we forgot a tree for the office"],
          ["b", "we have the Intern"],
          ["c", "the plant? he comes up to my knee"],
          ["b", "I put string lights on him"],
          ["a", "SEND A PHOTO"],
          ["b", "he's gorgeous. he looks like he got promoted"],
          ["c", "there's a present under him. it says “{m}”"],
        ],
        replies: [
          { label: "What's in the present?", after: [["c", "a mug. yours has been chipped since October"]] },
          { label: "Who watered him today?", after: [["a", "me. sparkling water. it's christmas"]] },
        ],
      },
    },
  },
  {
    id: "new-year-promises", trigger: "newYear", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "feliz ano novo! cada uma manda uma promessa pra 2023"],
          ["b", "acordar cedo todo dia"],
          ["c", "são duas da tarde"],
          ["b", "a partir de amanhã"],
          ["c", "a minha é parar de dormir no ônibus"],
          ["a", "a minha é terminar o ano com todas vocês"],
          ["b", "ah não. agora a minha ficou feia"],
        ],
        replies: [
          { label: "A minha é igual à dela", after: [["b", "TODO MUNDO MELHOR DO QUE EU"], ["a", "{m}, não faz isso. eu acabei de lavar o rosto"]] },
          { label: "A minha é dormir mais", after: [["c", "essa é a mais difícil de todas"], ["b", "em dezembro a gente cobra"]] },
        ],
      },
      en: {
        lines: [
          ["a", "happy new year! everybody send one promise for 2023"],
          ["b", "wake up early every day"],
          ["c", "it's two in the afternoon"],
          ["b", "starting tomorrow"],
          ["c", "mine is to stop falling asleep on the bus"],
          ["a", "mine is to end the year with all of you"],
          ["b", "oh no. now mine looks bad"],
        ],
        replies: [
          { label: "Same as hers", after: [["b", "EVERYONE IS BETTER THAN ME"], ["a", "{m}, don't. I just washed my face"]] },
          { label: "Mine is to sleep more", after: [["c", "that's the hardest one here"], ["b", "we're checking in December"]] },
        ],
      },
    },
  },
  {
    id: "yg-poster", trigger: "ygNews", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "vocês viram o pôster da YG?"],
          ["b", "vi. dei zoom até virar pixel"],
          ["c", "sete silhuetas"],
          ["c", "eu tô com medo e tô animada. pode as duas coisas?"],
          ["b", "pode. eu tô as duas e com fome"],
          ["a", "dia 1º, meia-noite, na TV do escritório?"],
          ["b", "eu levo o macarrão"],
        ],
        replies: [
          { label: "Um dia, as nossas sete", after: [["c", "printei. agora eu tô só animada"]] },
          { label: "Vejam e depois durmam", after: [["a", "a parte do “vejam” tá garantida"]] },
        ],
      },
      en: {
        lines: [
          ["a", "did you guys see the YG poster?"],
          ["b", "yes. zoomed in until it was all pixels"],
          ["c", "seven silhouettes"],
          ["c", "I'm scared and excited. can I be both?"],
          ["b", "you can. I'm both, plus hungry"],
          ["a", "January 1st, midnight, office TV?"],
          ["b", "I'll bring the noodles"],
        ],
        replies: [
          { label: "One day, our own seven", after: [["c", "took a screenshot. now I'm just excited"]] },
          { label: "Watch it, then sleep", after: [["a", "the “watch it” part is guaranteed"]] },
        ],
      },
    },
  },

  /* ---------------- A rainy day ---------------- */
  {
    id: "rain-umbrella", trigger: "rain", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "tá chovendo. quem pegou o meu guarda-chuva?"],
        ["b", "eu não"],
        ["b", "o amarelo?"],
        ["a", "eu não falei a cor"],
        ["b", "..."],
        ["b", "tô na padaria. quer pão?"],
        ["a", "quero"],
      ] },
      en: { lines: [
        ["a", "it's raining. who took my umbrella?"],
        ["b", "not me"],
        ["b", "the yellow one?"],
        ["a", "I didn't say what color"],
        ["b", "..."],
        ["b", "I'm at the bakery. want some bread?"],
        ["a", "yes"],
      ] },
    },
  },
  {
    id: "rain-laundry", trigger: "rain", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "eu amo barulho de chuva"],
          ["b", "eu também"],
          ["c", "dá uma paz"],
          ["a", "né"],
          ["b", "quem tirou a roupa do varal?"],
          ["c", "..."],
          ["a", "acabou a paz"],
        ],
        replies: [
          { label: "CORRAM", after: [["c", "SALVAMOS DUAS MEIAS"], ["b", "nenhuma é par"]] },
          { label: "Amanhã seca", after: [["a", "voltou a paz"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I love the sound of rain"],
          ["b", "me too"],
          ["c", "so peaceful"],
          ["a", "right?"],
          ["b", "who brought the laundry in?"],
          ["c", "..."],
          ["a", "okay the peace is over"],
        ],
        replies: [
          { label: "RUN", after: [["c", "WE SAVED TWO SOCKS"], ["b", "they don't match"]] },
          { label: "It'll dry tomorrow", after: [["a", "the peace is back"]] },
        ],
      },
    },
  },
  {
    id: "rain-soup", trigger: "rain", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quando chove, a Dolores pega rádio"],
          ["b", "a caixa de som?"],
          ["a", "só pega uma estação. é um senhor ensinando sopa"],
          ["c", "ele tá na cebola"],
          ["a", "corre que ele vai pôr o alho"],
          ["b", "a gente não ia ensaiar?"],
          ["c", "shhh"],
        ],
        replies: [
          { label: "Deixem ele terminar", after: [["c", "ele disse “sirva com amor”. a gente aplaudiu"]] },
          { label: "Eu faço essa sopa", after: [["b", "ensaio adiado por motivo de sopa"], ["a", "a gente leva as tigelas"]] },
        ],
      },
      en: {
        lines: [
          ["a", "when it rains, Dolores picks up a radio station"],
          ["b", "the speaker does?"],
          ["a", "just the one. it's an old man explaining soup"],
          ["c", "he's on the onions"],
          ["a", "hurry, he's about to add the garlic"],
          ["b", "weren't we going to rehearse?"],
          ["c", "shhh"],
        ],
        replies: [
          { label: "Let him finish", after: [["c", "he said “serve with love”. we clapped"]] },
          { label: "I'll make that soup", after: [["b", "rehearsal postponed due to soup"], ["a", "we'll bring the bowls"]] },
        ],
      },
    },
  },

  /* ---------------- Everybody is exhausted ---------------- */
  {
    id: "tired-cheek", trigger: "everybodyTired", repeat: "repeatable",
    effects: [{ energy: 3 }, { mood: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "gente amanhã a gente podia passar o refrão de trás pra fren"],
          ["b", "pra fren?"],
          ["b", "{a}?"],
          ["a", "ggggggggggggggg"],
          ["b", "ah. dormiu em cima do celular"],
          ["b", "boa noite, bochecha"],
        ],
        replies: [
          { label: "Tira o celular dela", after: [["b", "tirei. ela falou “do começo” e virou pro lado"]] },
          { label: "ggggg pra vocês também", after: [["b", "{m} TAMBÉM?"], ["b", "esta agência inteira é uma bochecha"]] },
        ],
      },
      en: {
        lines: [
          ["a", "guys tomorrow we should run the chorus backwards and th"],
          ["b", "and th?"],
          ["b", "{a}?"],
          ["a", "ggggggggggggggg"],
          ["b", "ah. she fell asleep on her phone"],
          ["b", "good night, cheek"],
        ],
        replies: [
          { label: "Take her phone away", after: [["b", "done. she said “from the top” and rolled over"]] },
          { label: "ggggg to you too", after: [["b", "{m} TOO?"], ["b", "this whole agency is one big cheek"]] },
        ],
      },
    },
  },
  {
    id: "tired-floor", trigger: "everybodyTired", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém?"],
          ["b", "chão"],
          ["a", "qual"],
          ["b", "sala de dança"],
          ["c", "guarda um lugar"],
          ["a", "é o chão. tem bastante"],
          ["c", "cheguei. boa noite, chão"],
        ],
        replies: [
          { label: "Levo travesseiros", after: [["b", "deita aqui também. o chão é ótimo"]] },
          { label: "Cama. Todas. Agora", after: [["c", "tchau, chão"], ["b", "foi bom enquanto durou"]] },
        ],
      },
      en: {
        lines: [
          ["a", "anyone?"],
          ["b", "floor"],
          ["a", "which"],
          ["b", "dance room"],
          ["c", "save me a spot"],
          ["a", "it's the floor. there's plenty"],
          ["c", "made it. good night, floor"],
        ],
        replies: [
          { label: "I'll bring pillows", after: [["b", "lie down too. it's a great floor"]] },
          { label: "Beds. All of you. Now", after: [["c", "bye, floor"], ["b", "it was good while it lasted"]] },
        ],
      },
    },
  },
  {
    id: "tired-class", trigger: "everybodyTired", repeat: "repeatable",
    casting: { a: ["lazy"], b: ["hardworking", "perfectionist"] },
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "boa noite, alunas. bem-vindas à minha aula de descanso"],
          ["b", "anotando"],
          ["a", "passo 1: deita"],
          ["b", "feito. passo 2?"],
          ["a", "não tem passo 2"],
          ["b", "e se eu fizer mais rápido?"],
          ["a", "reprovada"],
        ],
        replies: [
          { label: "Quero me matricular", after: [["a", "a mensalidade é um pudim"]] },
          { label: "Aula prática, já", after: [["a", "você ouviu. deita"], ["b", "deitei. tô indo bem?"]] },
        ],
      },
      en: {
        lines: [
          ["a", "good evening, class. welcome to Resting 101"],
          ["b", "taking notes"],
          ["a", "step 1: lie down"],
          ["b", "done. step 2?"],
          ["a", "there is no step 2"],
          ["b", "what if I do it faster?"],
          ["a", "you fail"],
        ],
        replies: [
          { label: "I'd like to enroll", after: [["a", "tuition is one pudding"]] },
          { label: "Hands-on lesson, now", after: [["a", "you heard that. lie down"], ["b", "lying down. am I doing well?"]] },
        ],
      },
    },
  },

  /* ---------------- Nothing happened for days ---------------- */
  {
    id: "quiet-leaf", trigger: "quietWeek", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "NOTÍCIA: a planta do escritório tem uma folha nova"],
          ["b", "o Estagiário cresceu??"],
          ["c", "é que eu reguei"],
          ["b", "EU reguei"],
          ["a", "eu também reguei"],
          ["c", "gente"],
          ["c", "ele tá nadando"],
        ],
        replies: [
          { label: "Eu também reguei", after: [["a", "SOCORRO"], ["b", "vou comprar uma boia pra ele"]] },
          { label: "Ele merece um aumento", after: [["b", "de vaso. a gente fez vaquinha"]] },
        ],
      },
      en: {
        lines: [
          ["a", "NEWS: the office plant has a new leaf"],
          ["b", "the Intern is growing??"],
          ["c", "because I watered him"],
          ["b", "wait, I watered him"],
          ["a", "I watered him too"],
          ["c", "guys"],
          ["c", "he's swimming"],
        ],
        replies: [
          { label: "I watered him too", after: [["a", "HELP"], ["b", "I'm buying him a life vest"]] },
          { label: "He deserves a raise", after: [["b", "a bigger pot. we're all chipping in"]] },
        ],
      },
    },
  },
  {
    id: "quiet-yesterday", trigger: "quietWeek", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "sim"],
          ["b", "sim o quê?"],
          ["a", "você perguntou se alguém queria pizza"],
          ["b", "isso foi ontem"],
          ["a", "eu pensei bem"],
          ["c", "eu também quero"],
          ["b", "tá. quem liga?"],
        ],
        replies: [
          { label: "Uma de queijo pra mim", after: [["a", "vou pensar e te respondo amanhã"]] },
          { label: "Eu ligo", after: [["b", "{m} salvou a noite"], ["c", "pede duas. a {a} já tá pensando na segunda"]] },
        ],
      },
      en: {
        lines: [
          ["a", "yes"],
          ["b", "yes what?"],
          ["a", "you asked if anyone wanted pizza"],
          ["b", "that was yesterday"],
          ["a", "I gave it some thought"],
          ["c", "I want some too"],
          ["b", "fine. who's calling?"],
        ],
        replies: [
          { label: "Make mine cheese", after: [["a", "I'll think about it and get back to you tomorrow"]] },
          { label: "I'll call", after: [["b", "{m} saves the night"], ["c", "get two. {a} is already thinking about seconds"]] },
        ],
      },
    },
  },
  {
    id: "quiet-voice", trigger: "quietWeek", repeat: "repeatable",
    effects: [{ mood: 4, energy: -2 }, { mood: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "*áudio de 6 minutos*"],
          ["b", "resume"],
          ["a", "*áudio de 4 minutos*"],
          ["b", "RESUME"],
          ["a", "achei a minha meia"],
          ["b", "qual das duas?"],
          ["a", "*áudio de 8 minutos*"],
        ],
        replies: [
          { label: "Ouvi tudo. Que história", after: [["a", "EU SABIA QUE ALGUÉM IA OUVIR"], ["b", "{m} ouviu DEZOITO minutos?"]] },
          { label: "Parabéns pela meia", after: [["a", "*áudio de 2 minutos agradecendo*"]] },
        ],
      },
      en: {
        lines: [
          ["a", "*6-minute voice note*"],
          ["b", "summarize"],
          ["a", "*4-minute voice note*"],
          ["b", "SUMMARIZE"],
          ["a", "I found my sock"],
          ["b", "the left or the right?"],
          ["a", "*8-minute voice note*"],
        ],
        replies: [
          { label: "I heard it all. Wow", after: [["a", "I KNEW SOMEONE WOULD LISTEN"], ["b", "{m} listened to EIGHTEEN minutes?"]] },
          { label: "Congrats on the sock", after: [["a", "*2-minute thank-you voice note*"]] },
        ],
      },
    },
  },
];

export type GroupChatView = { id: string; lines: GroupLine[]; replies: { label: string; after: GroupLine[]; effect: ReplyEffect }[] };

/** A group chat ready to show: language picked and names filled in (unknown placeholders stay visible). */
export function getGroupChat(locale: Locale, id: string, vars: Partial<Record<"a" | "b" | "c" | "m" | "o", string>>): GroupChatView | null {
  const chat = GROUP_CHATS.find((c) => c.id === id);
  if (!chat) return null;
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (all, key: string) => (vars as Record<string, string | undefined>)[key] ?? all);
  const lines = (list: GroupLine[]) => list.map(([slot, text]): GroupLine => [slot, fill(text)]);
  const { lines: said, replies } = chat.text[locale];
  return { id, lines: lines(said), replies: (replies ?? []).map((r, i) => ({ label: r.label, after: lines(r.after), effect: chat.effects?.[i] ?? {} })) };
}
