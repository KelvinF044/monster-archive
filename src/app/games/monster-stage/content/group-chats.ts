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
 *   newcomer, farewell: {o} is who arrived or left, and never speaks. Only these and videoOut use {o}.
 *   streetGood, streetBad, showcaseDone, evalDone: anybody may speak, on stage or not; no text says who
 *     performed, the grade or the place. All of them fit the same day or the days right after it.
 *   showcaseWait: before 20 Dec. ygNews: 30 or 31 Dec 2022 only. christmas and newYear: that same day.
 *   socialNight: the café is open. evalWait: any of the last days of the month, Fase 1.
 *   videoOut: {o} filmed it and never speaks (video-views doesn't name her: it is for a house of two).
 *   songReady: the recording is done and only the house knows it. songOut: within three days of the first
 *     stage, any grade, any speaker. fandomBorn: the fan club has a name and a color; no text says which.
 *   finalSoon: the last week before the final evaluation, with or without every goal met. finalPassed: anybody
 *     speaks, one of the seven or a reserve, so nobody says "I'm in". finalPostponed: no text says why.
 *   rain: July only (phone.ts), so it can be hot.
 *   conceptGroup, singleReadyGroup, rehearsalGroup: anybody speaks, also a reserve, so nobody says "I sang" nor which
 *     concept it is. rehearsalGroup is true for any grade.
 *   mvShootGroup, mvReadyGroup, teaserGroup: anybody speaks, also a reserve or somebody who is in no scene. No text says
 *     which places, what is in the MV, its grade, or which teaser came out. teaserGroup comes back, so all of it repeats.
 *   debutEveGroup, releasedGroup, firstStageGroup, wallGroup: anybody speaks, also a reserve who watched from the side. The first
 *     three may arrive a day or two late: no text says today, tomorrow nor the grade. wallGroup comes back, so all of it repeats.
 *   showGroup, trophyGroup, noctyraDebutGroup, weekGroup: anybody speaks, also a reserve who stayed at home. showGroup fits any place on
 *     the scoreboard and never says which show nor who else sang; trophyGroup any win. showGroup and weekGroup come back.
 *   christmasGroup, seollalGroup, meetingGroup, phase2Group: once in a save, any speaker, and true for both choices of the scene. They may
 *     arrive some days late.
 * lineupNewsGroup, coverGroup, balladGroup: once in a save, true for both choices of the scene. BABYMONSTER never answer anything.
 * A chat that only has slots a and b works with two trainees; every trigger that repeats has one.
 *
 * Things that come back in many chats, always explained by the chat itself, because the order is not
 * guaranteed: Dolores, the old speaker; the Intern (Estagiário), the plant in the office; the cake that
 * disappears from the café, eaten by Han Seol, whose handwriting nobody can read; the chipped mug.
 */

export type GroupTrigger =
  | "groupStart" | "newcomer" | "farewell" | "streetGood" | "streetBad" | "showcaseWait" | "showcaseDone" | "evalWait" | "evalDone"
  | "cafeOpen" | "dormOpen" | "studioOpen" | "socialNight" | "christmas" | "newYear" | "ygNews" | "rain" | "everybodyTired" | "quietWeek"
  | "videoOut" | "songReady" | "songOut" | "fandomBorn"
  /** P5: the same nights, in the group chat (nobody from the reserve is left out of it). */
  | "finalSoon" | "finalPassed" | "finalPostponed"
  /** Fase 2: the concept, the debut single and a full rehearsal. */
  | "conceptGroup" | "singleReadyGroup" | "rehearsalGroup"
  /** Fase 2, package 2: the day of the MV shoot, the MV is ready, and a teaser came out. */
  | "mvShootGroup" | "mvReadyGroup" | "teaserGroup"
  /** Fase 2, package 3: just before the debut, the single is out, after the first stage, and they read the fan wall. */
  | "debutEveGroup" | "releasedGroup" | "firstStageGroup" | "wallGroup"
  /** Fase 2, package 4: after a music show, they won a trophy, NOCTYRA debuted, and a full promotion week is over. */
  | "showGroup" | "trophyGroup" | "noctyraDebutGroup" | "weekGroup"
  /** Fase 2, package 5: after Secret Santa, after Seollal, after the fan club meeting, and the last night of the Fase. */
  | "christmasGroup" | "seollalGroup" | "meetingGroup" | "phase2Group"
  /** Our group and BABYMONSTER: after the lineup of the seven, the cover of BATTER UP and the ballad (bm-scenes.ts). */
  | "lineupNewsGroup" | "coverGroup" | "balladGroup";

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

  {
    id: "eval-wait-panel", trigger: "evalWait", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem da banca dá mais medo?"],
          ["b", "o Lee Dongmin. ele levanta UMA sobrancelha"],
          ["c", "a Choi Hana. ela sorri antes de falar a verdade"],
          ["a", "o Oh Taeyang me chama de “time”. eu sou uma pessoa só"],
          ["b", "e a Han Seol?"],
          ["c", "ela oferece sopa"],
          ["a", "é a pior. com sopa a gente confessa tudo"],
        ],
        replies: [
          { label: "Hoje eu faço a sopa", after: [["a", "É UMA ARMADILHA"], ["c", "eu confesso. qual é o sabor?"]] },
          { label: "Durmam antes da banca", after: [["b", "uma sobrancelha acabou de subir em algum lugar. eu senti"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who's the scariest judge?"],
          ["b", "Lee Dongmin. he raises ONE eyebrow"],
          ["c", "Choi Hana. she smiles right before she tells you the truth"],
          ["a", "Oh Taeyang calls me “team”. I'm one person"],
          ["b", "and Han Seol?"],
          ["c", "she offers you soup"],
          ["a", "she's the worst. with soup, we confess everything"],
        ],
        replies: [
          { label: "I'm making soup tonight", after: [["a", "IT'S A TRAP"], ["c", "I confess. what kind of soup?"]] },
          { label: "Sleep before you sing", after: [["b", "somewhere, an eyebrow just went up. I felt it"]] },
        ],
      },
    },
  },
  {
    id: "eval-wait-elevator", trigger: "evalWait", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "ensaiei a minha entrada no espelho do elevador"],
        ["b", "e?"],
        ["a", "a porta abriu"],
        ["b", "quem tava lá?"],
        ["a", "o entregador. ele bateu palma"],
        ["b", "e você fez o quê?"],
        ["a", "agradeci e desci no andar errado"],
      ] },
      en: { lines: [
        ["a", "I practiced my big entrance in the elevator mirror"],
        ["b", "and?"],
        ["a", "the doors opened"],
        ["b", "who was there?"],
        ["a", "the delivery guy. he clapped"],
        ["b", "what did you do?"],
        ["a", "I bowed and got off on the wrong floor"],
      ] },
    },
  },

  /* ---------------- After the monthly evaluation: true for any grade and any place ---------------- */
  {
    id: "eval-done-translate", trigger: "evalDone", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "traduzi o que a banca fala"],
          ["b", "lê"],
          ["a", "“interessante” quer dizer “de novo”"],
          ["a", "“de novo” quer dizer “gostei”"],
          ["b", "e silêncio?"],
          ["a", "silêncio a gente emoldura"],
        ],
        replies: [
          { label: "Interessante", after: [["b", "DE NOVO, {a}"], ["a", "“interessante” quer dizer... ei"]] },
          { label: "“Boa noite” é o quê?", after: [["a", "“vão dormir”. essa eu nem precisei traduzir"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I translated what the judges say"],
          ["b", "read it"],
          ["a", "“interesting” means “again”"],
          ["a", "“again” means “I liked it”"],
          ["b", "what about silence?"],
          ["a", "silence you frame and hang on the wall"],
        ],
        replies: [
          { label: "Interesting", after: [["b", "AGAIN, {a}"], ["a", "“interesting” means... hey"]] },
          { label: "What's “good night”?", after: [["a", "“go to bed”. I didn't even have to translate that one"]] },
        ],
      },
    },
  },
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

  /* ---------------- An introduction video went online: {o} filmed it and never speaks ---------------- */
  {
    id: "video-cinema", trigger: "videoOut", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "sessão de cinema: o vídeo da {o}, na parede da sala, AGORA"],
          ["b", "eu já vi seis vezes"],
          ["a", "no celular. na parede ela fica do tamanho da parede"],
          ["c", "tem uma mancha em forma de pato bem no cenário"],
          ["a", "o pato também veio assistir"],
          ["b", "shhh. começou"],
        ],
        replies: [
          { label: "Guardem um lugar", after: [["c", "do lado do pato"]] },
          { label: "Uma sessão e cama", after: [["a", "só uma, prometo"], ["b", "a sétima"]] },
        ],
      },
      en: {
        lines: [
          ["a", "movie night: {o}'s video, on the practice room wall, NOW"],
          ["b", "I've already seen it six times"],
          ["a", "on your phone. on the wall she's the size of a wall"],
          ["c", "there's a stain shaped like a duck right in the middle"],
          ["a", "the duck came to watch too"],
          ["b", "shhh. it's starting"],
        ],
        replies: [
          { label: "Save me a seat", after: [["c", "next to the duck"]] },
          { label: "One showing, then bed", after: [["a", "just one, promise"], ["b", "the seventh"]] },
        ],
      },
    },
  },
  {
    id: "video-salt", trigger: "videoOut", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "a {o} pediu o sal no jantar em três tomadas"],
        ["b", "eu vi. a primeira ficou meio travada"],
        ["a", "na segunda ela olhou pra câmera"],
        ["b", "que câmera?"],
        ["a", "a geladeira"],
        ["b", "e a terceira?"],
        ["a", "perfeita. passei o sal e a gente aplaudiu"],
      ] },
      en: { lines: [
        ["a", "{o} asked for the salt at dinner in three takes"],
        ["b", "I saw. the first one was a little stiff"],
        ["a", "on the second one she looked at the camera"],
        ["b", "what camera?"],
        ["a", "the fridge"],
        ["b", "and the third?"],
        ["a", "perfect. I passed the salt and we all clapped"],
      ] },
    },
  },
  {
    id: "video-views", trigger: "videoOut", repeat: "repeatable",
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quantas dessas visualizações são nossas?"],
          ["b", "define “nossas”"],
          ["a", "eu, você e o celular da minha tia"],
          ["b", "a TV do escritório"],
          ["a", "a TV conta em dobro. é grande"],
          ["b", "tá. tirando a gente, sobra muita gente"],
          ["a", "...sobra MUITA gente"],
        ],
        replies: [
          { label: "Contem as minhas", after: [["a", "quantas?"], ["b", "{m} não quis dizer. são muitas"]] },
          { label: "Chega de atualizar", after: [["b", "só mais uma"], ["a", "foi a última. agora sim. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "how many of these views are ours?"],
          ["b", "define “ours”"],
          ["a", "me, you and my aunt's phone"],
          ["b", "the office TV"],
          ["a", "the TV counts double. it's big"],
          ["b", "okay. take us out and there's still a lot of people"],
          ["a", "...there's SO MANY people"],
        ],
        replies: [
          { label: "Count mine too", after: [["a", "how many?"], ["b", "{m} won't say. it's a lot"]] },
          { label: "Stop hitting refresh", after: [["b", "just one more"], ["a", "that was the last one. okay NOW. good night"]] },
        ],
      },
    },
  },
  {
    id: "video-bakery", trigger: "videoOut", repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a moça da padaria viu o vídeo da {o}"],
          ["b", "e aí?"],
          ["a", "perguntou se a {o} é assim de verdade"],
          ["c", "o que você falou?"],
          ["a", "que ao vivo tem mais"],
          ["b", "resposta perfeita"],
          ["a", "ela mandou um pão com o nome da {o} escrito em açúcar"],
        ],
        replies: [
          { label: "Entreguem o pão inteiro", after: [["c", "entregamos. quase"], ["b", "faltou uma letra. tava uma delícia"]] },
          { label: "Dividam e vão dormir", after: [["a", "ela já dividiu. ela É assim de verdade"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the girl at the bakery saw {o}'s video"],
          ["b", "and?"],
          ["a", "she asked if {o}'s really like that"],
          ["c", "what did you say?"],
          ["a", "that there's more of it in person"],
          ["b", "perfect answer"],
          ["a", "she sent a bun with {o}'s name on it in sugar"],
        ],
        replies: [
          { label: "Deliver it in one piece", after: [["c", "delivered. mostly"], ["b", "it's missing a letter. it was delicious"]] },
          { label: "Share it, then sleep", after: [["a", "she already did. she IS really like that"]] },
        ],
      },
    },
  },
  {
    id: "video-research", trigger: "videoOut", repeat: "repeatable",
    casting: { a: ["competitive"] },
    text: {
      "pt-BR": { lines: [
        ["a", "li todos os comentários do vídeo da {o}"],
        ["b", "todos? por quê?"],
        ["a", "pesquisa. quero saber o que eu preciso superar"],
        ["b", "e qual é o melhor?"],
        ["a", "um que diz “nunca mudem ela”"],
        ["b", "esse é seu. tem a sua foto"],
        ["a", "...a pesquisa acabou"],
      ] },
      en: { lines: [
        ["a", "I read every comment on {o}'s video"],
        ["b", "every one? why?"],
        ["a", "research. I need to know what I have to beat"],
        ["b", "so which one's the best?"],
        ["a", "one that says “never change her”"],
        ["b", "that's yours. it has your picture on it"],
        ["a", "...research is over"],
      ] },
    },
  },

  /* ---------------- The recording is finished and nobody outside has heard it ---------------- */
  {
    id: "song-ready-door", trigger: "songReady", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a música ficou pronta"],
          ["b", "CADÊ"],
          ["a", "a Han Seol só deixa ouvir com todo mundo junto"],
          ["c", "eu já ouvi. pela porta"],
          ["b", "e aí???"],
          ["c", "a porta canta muito bem"],
          ["b", "todo mundo pra essa porta. AGORA"],
        ],
        replies: [
          { label: "Abram. Ouçam juntas", after: [["a", "acabou e ninguém falou nada por um minuto"], ["b", "aí a {c} disse “de novo”"]] },
          { label: "Primeiro, o jantar", after: [["b", "a gente tá jantando. na porta"], ["c", "ela canta e a gente mastiga"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the song is finished"],
          ["b", "WHERE IS IT"],
          ["a", "Han Seol says we all have to listen together"],
          ["c", "I already heard it. through the door"],
          ["b", "and???"],
          ["c", "that door has a great voice"],
          ["b", "everybody to that door. NOW"],
        ],
        replies: [
          { label: "Go in. Listen together", after: [["a", "it ended and nobody said a word for a whole minute"], ["b", "then {c} said “again”"]] },
          { label: "Dinner first", after: [["b", "we're having dinner. at the door"], ["c", "it sings, we chew"]] },
        ],
      },
    },
  },
  {
    id: "song-ready-wall", trigger: "songReady", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "não consigo dormir. a música ficou na minha cabeça"],
        ["b", "na minha também"],
        ["a", "em que parte você tá?"],
        ["b", "no segundo refrão"],
        ["a", "eu tô no primeiro. me espera"],
        ["b", "tá. vou repetindo"],
        ["a", "cheguei. juntas?"],
      ] },
      en: { lines: [
        ["a", "can't sleep. the song's stuck in my head"],
        ["b", "mine too"],
        ["a", "what part are you on?"],
        ["b", "second chorus"],
        ["a", "I'm on the first one. wait for me"],
        ["b", "okay. I'll keep looping"],
        ["a", "I'm here. together?"],
      ] },
    },
  },
  {
    id: "song-ready-table", trigger: "songReady", repeat: "once",
    casting: { a: ["perfectionist", "hardworking"], b: ["lazy", "natural"] },
    effects: [{ mood: 3 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "A música está pronta. Fiz uma tabela de ensaio para o primeiro palco."],
          ["b", "deixa eu adivinhar. não tem soneca"],
          ["a", "Tem."],
          ["b", "TEM?"],
          ["a", "Linha 1. Quem dorme bem canta melhor. Eu testei."],
          ["b", "quem é você e o que fez com a {a}"],
        ],
        replies: [
          { label: "Tabela aprovada", after: [["a", "Obrigada. Já está na geladeira."], ["b", "vou emoldurar a linha 1"]] },
          { label: "Comecem pela linha 1", after: [["b", "já comecei"], ["a", "Eu também. Boa noite."]] },
        ],
      },
      en: {
        lines: [
          ["a", "The song is ready. I made a rehearsal chart for the first stage."],
          ["b", "let me guess. no nap"],
          ["a", "There is a nap."],
          ["b", "THERE IS?"],
          ["a", "Line 1. People who sleep well sing better. I tested it."],
          ["b", "who are you and what did you do with {a}"],
        ],
        replies: [
          { label: "Chart approved", after: [["a", "Thank you. It is already on the fridge."], ["b", "I'm framing line 1"]] },
          { label: "Start with line 1", after: [["b", "way ahead of you"], ["a", "So am I. Good night."]] },
        ],
      },
    },
  },

  /* ---------------- The song is out: true for any grade, whoever speaks (on stage or in the wings) ---------------- */
  {
    id: "song-out-bakery", trigger: "songOut", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "TÁ TOCANDO A GENTE NA PADARIA"],
          ["b", "a gente a gente?"],
          ["a", "a gente a gente!! deixei cair a bandeja"],
          ["c", "e a moça da padaria?"],
          ["a", "“abaixa isso, que eu não escuto o pedido”"],
          ["b", "pronto. fama"],
          ["a", "depois ela aumentou. eu vi"],
        ],
        replies: [
          { label: "Pão pra casa inteira", after: [["a", "ela deu desconto de artista"], ["b", "quanto?"], ["a", "um pão"]] },
          { label: "Hoje, cantem baixinho", after: [["c", "impossível. mas dá pra tentar deitada"]] },
        ],
      },
      en: {
        lines: [
          ["a", "THE BAKERY IS PLAYING US"],
          ["b", "us us?"],
          ["a", "us us!! I dropped my tray"],
          ["c", "what did the bakery girl say?"],
          ["a", "“turn that down, I can't hear the orders”"],
          ["b", "there it is. fame"],
          ["a", "then she turned it back up. I saw"],
        ],
        replies: [
          { label: "Bread for the house", after: [["a", "she gave us the artist discount"], ["b", "how much?"], ["a", "one bun"]] },
          { label: "Sing quietly tonight", after: [["c", "impossible. but we can try it lying down"]] },
        ],
      },
    },
  },
  {
    id: "song-out-stairs", trigger: "songOut", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "descobri que a nossa música dura o tempo exato de subir a nossa escada"],
        ["b", "como você descobriu isso?"],
        ["a", "subi cantando. cheguei no último degrau na última nota"],
        ["c", "vamos testar todo mundo junto?"],
        ["b", "agora? com as compras na mão?"],
        ["a", "AGORA"],
      ] },
      en: { lines: [
        ["a", "I found out our song lasts exactly as long as our stairs"],
        ["b", "how did you find that out?"],
        ["a", "I sang on the way up. last step, last note"],
        ["c", "should we all try it together?"],
        ["b", "now? carrying the groceries?"],
        ["a", "NOW"],
      ] },
    },
  },
  {
    id: "song-out-ringtone", trigger: "songOut", repeat: "once",
    effects: [{ mood: 4 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "minha mãe pôs a nossa música como toque do celular"],
          ["b", "que fofa"],
          ["a", "agora ela não atende. fica ouvindo até o fim"],
          ["b", "liga de novo"],
          ["a", "já liguei cinco vezes"],
          ["b", "eu também. ela tá adorando"],
        ],
        replies: [
          { label: "Me passa o número dela", after: [["a", "agora são três ligando"], ["b", "ela me mandou “parem, tô no refrão”"]] },
          { label: "Deixem ela descansar", after: [["a", "ela que não quer. mas tá. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "my mom made our song her ringtone"],
          ["b", "that's so cute"],
          ["a", "now she won't pick up. she listens to the end"],
          ["b", "call her again"],
          ["a", "I've called five times"],
          ["b", "me too. she's loving it"],
        ],
        replies: [
          { label: "Send me her number", after: [["a", "that makes three of us calling"], ["b", "she texted me “stop, I'm at the chorus”"]] },
          { label: "Let your mom rest", after: [["a", "SHE'S the one who won't. but okay. good night"]] },
        ],
      },
    },
  },

  /* ---------------- The fan club got its name and its color ---------------- */
  {
    id: "fandom-window", trigger: "fandomBorn", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "eles têm NOME agora"],
          ["b", "falei o nome na janela, só pra testar"],
          ["c", "e?"],
          ["b", "a calçada inteira olhou pra cima"],
          ["a", "e o que você fez??"],
          ["b", "acenei com a escova de dentes"],
          ["c", "nossa primeira aparição oficial"],
        ],
        replies: [
          { label: "Acenem todas juntas", after: [["a", "acenamos. eles acenderam a NOSSA cor"], ["c", "agora ninguém quer sair da janela"]] },
          { label: "Deem boa noite a eles", after: [["b", "demos. eles responderam em coro"], ["a", "mais afinados do que a gente"]] },
        ],
      },
      en: {
        lines: [
          ["a", "they have a NAME now"],
          ["b", "I said it out the window, just to test it"],
          ["c", "and?"],
          ["b", "the whole sidewalk looked up"],
          ["a", "what did you DO??"],
          ["b", "I waved with my toothbrush"],
          ["c", "our first official appearance"],
        ],
        replies: [
          { label: "Go wave, all of you", after: [["a", "we did. they lit up OUR color"], ["c", "now nobody wants to leave the window"]] },
          { label: "Tell them good night", after: [["b", "we did. they said it back in unison"], ["a", "better harmony than ours"]] },
        ],
      },
    },
  },
  {
    id: "fandom-hand", trigger: "fandomBorn", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "escrevi o nome do fã-clube na mão, pra não errar no palco"],
        ["b", "você não vai errar"],
        ["a", "ontem eu me apresentei pro espelho como “boa noite”"],
        ["b", "...deixa eu ver essa mão"],
        ["a", "lavei sem querer"],
        ["b", "e agora?"],
        ["a", "agora eu já decorei"],
      ] },
      en: { lines: [
        ["a", "I wrote the fan club's name on my hand so I won't mess up on stage"],
        ["b", "you won't mess up"],
        ["a", "yesterday I introduced myself to the mirror as “good evening”"],
        ["b", "...let me see that hand"],
        ["a", "I washed it by accident"],
        ["b", "so now what?"],
        ["a", "now I know it by heart"],
      ] },
    },
  },
  {
    id: "fandom-color", trigger: "fandomBorn", repeat: "once",
    casting: { a: ["cheerful", "natural"], b: ["shy", "sensitive"] },
    text: {
      "pt-BR": { lines: [
        ["a", "VOCÊS VIRAM AS LUZES LÁ FORA"],
        ["b", "vi"],
        ["a", "TODAS DA MESMA COR"],
        ["b", "da nossa"],
        ["b", "eu não sabia que a gente podia ter uma cor"],
        ["a", "{b}, você tá sorrindo no escuro?"],
        ["b", "não tá mais escuro"],
      ] },
      en: { lines: [
        ["a", "DID YOU SEE THE LIGHTS OUTSIDE"],
        ["b", "I saw"],
        ["a", "ALL THE SAME COLOR"],
        ["b", "ours"],
        ["b", "I didn't know we could have a color"],
        ["a", "{b}, are you smiling in the dark?"],
        ["b", "it's not dark anymore"],
      ] },
    },
  },

  /* ---------------- A week before the final evaluation: it may come back a month later ---------------- */
  {
    id: "final-soon-scale", trigger: "finalSoon", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "de 0 a 10, quanto de frio na barriga?"],
          ["b", "2"],
          ["c", "ela tá de cachecol dentro de casa"],
          ["b", "3"],
          ["a", "eu tô 8"],
          ["c", "eu também"],
          ["b", "tá. 8. que alívio falar"],
        ],
        replies: [
          { label: "Aqui também é 8", after: [["a", "{m} TAMBÉM?"], ["b", "então é a temperatura da casa"]] },
          { label: "Chá quente pra todas", after: [["c", "a {b} já tá com a caneca na mão"], ["b", "e o cachecol. o cachecol fica"]] },
        ],
      },
      en: {
        lines: [
          ["a", "from 0 to 10, how many butterflies?"],
          ["b", "2"],
          ["c", "she's wearing a scarf indoors"],
          ["b", "3"],
          ["a", "I'm an 8"],
          ["c", "same"],
          ["b", "okay. 8. wow, it feels good to say it"],
        ],
        replies: [
          { label: "I'm an 8 too", after: [["a", "{m} TOO?"], ["b", "so that's just the temperature in here"]] },
          { label: "Hot tea for everyone", after: [["c", "{b} is already holding the mug"], ["b", "and the scarf. the scarf stays"]] },
        ],
      },
    },
  },
  {
    id: "final-soon-list", trigger: "finalSoon", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "fiz uma lista do que pode dar errado naquela noite"],
          ["b", "por quê???"],
          ["a", "pra riscar. número 1: esquecer o passo"],
          ["b", "você faz esse passo na fila do pão. risca"],
          ["a", "número 2: tropeçar"],
          ["b", "você tropeça todo dia e continua andando. risca"],
          ["a", "acabou a lista"],
        ],
        replies: [
          { label: "3: esquecer o jantar", after: [["b", "impossível nesta casa. risca"]] },
          { label: "Guardem essa lista", after: [["a", "tá na geladeira, toda riscada. dá um sono bom olhar"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I made a list of what could go wrong that night"],
          ["b", "WHY"],
          ["a", "to cross it out. number 1: forgetting the move"],
          ["b", "you do that move in line at the bakery. cross it out"],
          ["a", "number 2: tripping"],
          ["b", "you trip every single day and keep walking. cross it out"],
          ["a", "that's the end of the list"],
        ],
        replies: [
          { label: "3: forgetting dinner", after: [["b", "impossible in this house. cross it out"]] },
          { label: "Keep that list", after: [["a", "it's on the fridge, all crossed out. looking at it makes me sleepy"]] },
        ],
      },
    },
  },
  {
    id: "final-soon-chairs", trigger: "finalSoon", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "espiei o salão pela janela. contei as cadeiras"],
        ["b", "quantas?"],
        ["a", "parei quando começou a embaçar"],
        ["b", "a janela?"],
        ["a", "eu"],
        ["c", "imagina todo mundo de pijama. dizem que ajuda"],
        ["b", "se a gente não dormir agora, quem vai de pijama sou eu"],
      ] },
      en: { lines: [
        ["a", "I peeked into the hall. I counted the chairs"],
        ["b", "how many?"],
        ["a", "I stopped when it got foggy"],
        ["b", "the window?"],
        ["a", "me"],
        ["c", "picture everyone in pajamas. they say it helps"],
        ["b", "if we don't sleep now, I'M the one going in pajamas"],
      ] },
    },
  },

  /* ---------------- The seven are chosen: anybody may speak, one of them or a reserve ---------------- */
  {
    id: "final-passed-fridge", trigger: "finalPassed", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "gente, eu ainda tô tremendo"],
          ["b", "é a geladeira. você tá encostada nela"],
          ["a", "ah"],
          ["c", "eu tô longe da geladeira e também tô tremendo"],
          ["b", "a gente conseguiu"],
          ["a", "fala de novo"],
          ["b", "A GENTE CONSEGUIU"],
        ],
        replies: [
          { label: "A casa toda conseguiu", after: [["c", "printei"], ["a", "a geladeira também sentiu"]] },
          { label: "Durmam. Vem mais aí", after: [["b", "mais O QUÊ"], ["c", "mais tudo. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "you guys, I'm still shaking"],
          ["b", "that's the fridge. you're leaning on it"],
          ["a", "oh"],
          ["c", "I'm nowhere near the fridge and I'm shaking too"],
          ["b", "we did it"],
          ["a", "say it again"],
          ["b", "WE DID IT"],
        ],
        replies: [
          { label: "The whole house did it", after: [["c", "took a screenshot"], ["a", "the fridge felt that too"]] },
          { label: "Sleep. There's more", after: [["b", "more WHAT"], ["c", "more everything. good night"]] },
        ],
      },
    },
  },
  {
    id: "final-passed-marker", trigger: "finalPassed", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "os nomes tão no quadro com caneta permanente"],
        ["b", "permanente MESMO?"],
        ["a", "passei o dedo só pra conferir"],
        ["b", "VOCÊ O QUÊ"],
        ["a", "não saiu"],
        ["b", "ufa. e o seu dedo?"],
        ["a", "também não saiu. agora eu faço parte do quadro"],
      ] },
      en: { lines: [
        ["a", "the names on the board are in permanent marker"],
        ["b", "like PERMANENT permanent?"],
        ["a", "I rubbed it with my finger, just to check"],
        ["b", "YOU WHAT"],
        ["a", "it didn't come off"],
        ["b", "phew. and your finger?"],
        ["a", "didn't come off either. I'm part of the board now"],
      ] },
    },
  },
  {
    id: "final-passed-chair", trigger: "finalPassed", repeat: "once",
    effects: [{ mood: 4 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "contagem oficial da mesa do jantar"],
          ["b", "todo mundo aqui"],
          ["a", "então por que tem uma cadeira a mais?"],
          ["c", "a Han Seol trouxe. disse que é pro próximo grupo"],
          ["b", "..."],
          ["a", "eu não tô chorando. é a cebola"],
          ["c", "hoje é macarrão"],
        ],
        replies: [
          { label: "Guardem essa cadeira", after: [["b", "já botei uma almofada nela"], ["a", "é a cebola DO MACARRÃO"]] },
          { label: "Comam antes que esfrie", after: [["c", "esfriou. ninguém ligou"], ["b", "melhor macarrão frio do ano"]] },
        ],
      },
      en: {
        lines: [
          ["a", "official dinner table headcount"],
          ["b", "everyone's here"],
          ["a", "then why is there an extra chair?"],
          ["c", "Han Seol brought it. she says it's for the next group"],
          ["b", "..."],
          ["a", "I'm not crying. it's the onions"],
          ["c", "we're having noodles"],
        ],
        replies: [
          { label: "Save that chair", after: [["b", "I already put a cushion on it"], ["a", "there are onions IN THE NOODLES"]] },
          { label: "Eat before it's cold", after: [["c", "it went cold. nobody cared"], ["b", "best cold noodles of the year"]] },
        ],
      },
    },
  },

  /* ---------------- One more month: nobody says why (a goal or the score), and nobody is to blame ---------------- */
  {
    id: "final-later-persimmon", trigger: "finalPostponed", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a Han Seol disse que fruta verde ninguém colhe"],
          ["b", "que fruta a gente é?"],
          ["c", "caqui"],
          ["a", "caqui demora MUITO"],
          ["c", "mas quando fica bom..."],
          ["b", "fica bom demais"],
          ["a", "tá. somos caquis"],
        ],
        replies: [
          { label: "Os melhores caquis", after: [["c", "ela falou MELHORES"], ["a", "amadureci uns dois dias só de ler isso"]] },
          { label: "Caqui descansa no pé", after: [["b", "boa noite. vou ficar aqui, pendurada"]] },
        ],
      },
      en: {
        lines: [
          ["a", "Han Seol says nobody picks green fruit"],
          ["b", "what fruit are we?"],
          ["c", "persimmons"],
          ["a", "persimmons take FOREVER"],
          ["c", "but when they're ready..."],
          ["b", "they're SO good"],
          ["a", "fine. we're persimmons"],
        ],
        replies: [
          { label: "The best persimmons", after: [["c", "did you see that? THE BEST"], ["a", "I got two days riper just reading it"]] },
          { label: "Persimmons rest too", after: [["b", "good night. I'll just hang here"]] },
        ],
      },
    },
  },
  {
    id: "final-later-hungry", trigger: "finalPostponed", repeat: "repeatable",
    effects: [{ mood: 4 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "mais um mês"],
          ["b", "mais um mês"],
          ["a", "você tá triste ou tá com fome?"],
          ["b", "não sei. deixa eu comer e a gente descobre"],
          ["b", "era fome"],
          ["a", "a minha também"],
        ],
        replies: [
          { label: "Frango pra casa toda", after: [["b", "agora eu tô FELIZ e com fome"], ["a", "eu já tava na porta"]] },
          { label: "E a outra metade: sono", after: [["a", "testando"], ["b", "ela dormiu. era sono também"]] },
        ],
      },
      en: {
        lines: [
          ["a", "one more month"],
          ["b", "one more month"],
          ["a", "are you sad or are you hungry?"],
          ["b", "not sure. let me eat and we'll find out"],
          ["b", "I was hungry"],
          ["a", "same"],
        ],
        replies: [
          { label: "Chicken for everyone", after: [["b", "now I'm HAPPY and hungry"], ["a", "I'm already at the door"]] },
          { label: "The other half is sleep", after: [["a", "testing that"], ["b", "she's out. it was sleep too"]] },
        ],
      },
    },
  },
  {
    id: "final-later-dishes", trigger: "finalPostponed", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "ideia: avaliação final todo dia, no jantar"],
        ["b", "como assim?"],
        ["a", "uma se apresenta e o resto dá nota. quem tirar B não lava louça"],
        ["c", "e quem tirar C?"],
        ["a", "lava cantando"],
        ["b", "nunca ensaiei tanto na minha vida"],
        ["c", "a louça nunca brilhou tanto"],
      ] },
      en: { lines: [
        ["a", "idea: a final evaluation every night, at dinner"],
        ["b", "meaning?"],
        ["a", "one performs, the rest give a grade. a B gets you out of the dishes"],
        ["c", "and a C?"],
        ["a", "you wash them. while singing"],
        ["b", "I've never rehearsed this hard in my life"],
        ["c", "the dishes have never been this clean"],
      ] },
    },
  },

  /* ---------------- Fase 2: the group has a concept. Anybody may speak (one of the seven or a reserve) and no text says which concept ---------------- */
  {
    id: "concept-caps", trigger: "conceptGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "temos um CONCEITO"],
          ["b", "eu sei. eu tava do seu lado"],
          ["a", "eu sei que você sabe. eu queria escrever"],
          ["c", "escreve maior"],
          ["a", "TEMOS UM CONCEITO"],
          ["b", "é. maior fica melhor"],
        ],
        replies: [
          { label: "Escrevam na parede", after: [["c", "escrevi. a Han Seol viu"], ["b", "ela só corrigiu o tamanho da letra. pra maior"]] },
          { label: "Agora sussurrando", after: [["a", "temos um conceito"], ["c", "assim também é bom. dá até sono"]] },
        ],
      },
      en: {
        lines: [
          ["a", "we have a CONCEPT"],
          ["b", "I know. I was standing next to you"],
          ["a", "I know you know. I wanted to type it"],
          ["c", "type it bigger"],
          ["a", "WE HAVE A CONCEPT"],
          ["b", "yeah. bigger is better"],
        ],
        replies: [
          { label: "Write it on the wall", after: [["c", "I did. Han Seol saw it"], ["b", "she only fixed the size of the letters. bigger"]] },
          { label: "Now whisper it", after: [["a", "we have a concept"], ["c", "that's nice too. it makes me sleepy"]] },
        ],
      },
    },
  },
  {
    id: "concept-seat", trigger: "conceptGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "treinei a cara do conceito no ônibus"],
        ["b", "e aí?"],
        ["a", "uma senhora achou que eu ia chorar e me deu o lugar dela"],
        ["b", "KKKKKK"],
        ["a", "eu sentei. fiquei com vergonha de explicar"],
        ["b", "treina em casa da próxima vez"],
      ] },
      en: { lines: [
        ["a", "I practiced my concept face on the bus"],
        ["b", "and?"],
        ["a", "a lady thought I was about to cry and gave me her seat"],
        ["b", "LOL"],
        ["a", "I sat down. I was too embarrassed to explain"],
        ["b", "practice at home next time"],
      ] },
    },
  },
  {
    id: "concept-mirrors", trigger: "conceptGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "quem tá com o meu espelho?"],
        ["b", "eu. é pro conceito"],
        ["b", "mas o meu também sumiu"],
        ["c", "tá comigo. é pro conceito"],
        ["a", "e o do banheiro?"],
        ["c", "esse tá preso na parede. eu tentei"],
      ] },
      en: { lines: [
        ["a", "who has my mirror?"],
        ["b", "me. it's for the concept"],
        ["b", "but mine's gone too"],
        ["c", "I have it. it's for the concept"],
        ["a", "what about the bathroom one?"],
        ["c", "that one's screwed to the wall. I tried"],
      ] },
    },
  },
  {
    id: "concept-slides", trigger: "conceptGroup", repeat: "once",
    casting: { a: ["perfectionist", "hardworking"], b: ["lazy", "cheerful"] },
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "fiz uma apresentação sobre o conceito. catorze páginas"],
          ["b", "eu li a primeira"],
          ["a", "a primeira é a capa"],
          ["b", "linda capa. entendi tudo"],
          ["a", "então qual é o conceito?"],
          ["b", "...a capa"],
        ],
        replies: [
          { label: "Quero ver as catorze", after: [["a", "FINALMENTE"], ["b", "boa sorte, {m}. leva um lanche"]] },
          { label: "Resume em uma página", after: [["a", "impossível"], ["a", "fiz. ficou melhor. que raiva"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I made a presentation about the concept. fourteen pages"],
          ["b", "I read page one"],
          ["a", "page one is the cover"],
          ["b", "lovely cover. it all makes sense now"],
          ["a", "so what's the concept?"],
          ["b", "...the cover"],
        ],
        replies: [
          { label: "Show me all fourteen", after: [["a", "FINALLY"], ["b", "good luck, {m}. bring a snack"]] },
          { label: "Make it one page", after: [["a", "impossible"], ["a", "I did it. it's better. I'm furious"]] },
        ],
      },
    },
  },

  /* ---------------- The debut single is ready and only the house knows it: nobody says “I sang”, a reserve may be speaking ---------------- */
  {
    id: "single-dance", trigger: "singleReadyGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { energy: 3 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o single ficou pronto"],
          ["b", "eu sei. o prédio inteiro ouviu"],
          ["c", "ouviu duas vezes. a segunda fui eu"],
          ["a", "foram quatro"],
          ["c", "as outras duas foram a Han Seol"],
          ["b", "ela dança quando acha que tá sozinha"],
        ],
        replies: [
          { label: "Mais uma, bem alto", after: [["c", "já apertei"], ["a", "a vizinha pediu bis"]] },
          { label: "Agora, silêncio", after: [["b", "shhh"], ["c", "tô cantando por dentro"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the single is ready"],
          ["b", "I know. the whole building heard it"],
          ["c", "heard it twice. the second one was me"],
          ["a", "it was four times"],
          ["c", "the other two were Han Seol"],
          ["b", "she dances when she thinks she's alone"],
        ],
        replies: [
          { label: "Once more, nice and loud", after: [["c", "already pressed play"], ["a", "the neighbor wants an encore"]] },
          { label: "Quiet time now", after: [["b", "shhh"], ["c", "I'm singing on the inside"]] },
        ],
      },
    },
  },
  {
    id: "single-second", trigger: "singleReadyGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "qual é a sua parte favorita do single?"],
        ["b", "o segundo antes de começar"],
        ["a", "isso é silêncio"],
        ["b", "é. todo mundo prendendo o ar"],
        ["a", "..."],
        ["a", "agora é a minha também"],
      ] },
      en: { lines: [
        ["a", "what's your favorite part of the single?"],
        ["b", "the second before it starts"],
        ["a", "that's silence"],
        ["b", "yeah. everyone holding their breath"],
        ["a", "..."],
        ["a", "okay, now it's mine too"],
      ] },
    },
  },
  {
    id: "single-bread", trigger: "singleReadyGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "não consigo tirar o refrão da cabeça"],
        ["b", "ninguém consegue"],
        ["a", "fui à padaria e cantei o pedido na melodia"],
        ["b", "E O PADEIRO?"],
        ["a", "me deu sete pães"],
        ["b", "você pediu sete?"],
        ["a", "eu pedi dois"],
      ] },
      en: { lines: [
        ["a", "I can't get the chorus out of my head"],
        ["b", "nobody can"],
        ["a", "I went to the bakery and sang my order to the tune"],
        ["b", "AND THE BAKER?"],
        ["a", "gave me seven rolls"],
        ["b", "did you ask for seven?"],
        ["a", "I asked for two"],
      ] },
    },
  },
  {
    id: "single-blanket", trigger: "singleReadyGroup", repeat: "once",
    effects: [{ mood: 4 }, { mood: 2, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "vamos ouvir o single todo mundo junto?"],
          ["b", "no chão da sala, com a luz apagada"],
          ["c", "posso levar um cobertor?"],
          ["a", "pode"],
          ["c", "posso chorar?"],
          ["b", "é pra isso que serve o cobertor"],
        ],
        replies: [
          { label: "Guardem um lugar", after: [["c", "guardei. do lado da caixa de som"], ["a", "{m} ficou com o melhor pedaço do chão"]] },
          { label: "Levem travesseiro", after: [["a", "a {b} dormiu antes do refrão"], ["b", "eu sonhei com o refrão. conta igual"]] },
        ],
      },
      en: {
        lines: [
          ["a", "should we all listen to the single together?"],
          ["b", "on the practice room floor, lights off"],
          ["c", "can I bring a blanket?"],
          ["a", "yes"],
          ["c", "can I cry?"],
          ["b", "that's what the blanket is for"],
        ],
        replies: [
          { label: "Save me a spot", after: [["c", "saved. right next to the speaker"], ["a", "{m} gets the best piece of floor"]] },
          { label: "Bring pillows", after: [["a", "{b} fell asleep before the chorus"], ["b", "I dreamed the chorus. it still counts"]] },
        ],
      },
    },
  },

  /* ---------------- After a full rehearsal: any grade, anybody speaks (on stage or watching), and it comes back ---------------- */
  {
    id: "rehearsal-sock", trigger: "rehearsalGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem esqueceu uma meia no palco do ensaio?"],
          ["b", "que cor?"],
          ["a", "cinza"],
          ["c", "era branca quando o ensaio começou"],
          ["b", "respeito"],
          ["a", "vou emoldurar"],
        ],
        replies: [
          { label: "Moldura aprovada", after: [["a", "já achei um prego"], ["b", "essa parede agora tem história. e cheiro"]] },
          { label: "Lavem essa meia", after: [["c", "lavei"], ["c", "era azul"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who left a sock on the rehearsal stage?"],
          ["b", "what color?"],
          ["a", "gray"],
          ["c", "it was white when rehearsal started"],
          ["b", "respect"],
          ["a", "I'm framing it"],
        ],
        replies: [
          { label: "Frame approved", after: [["a", "I already found a nail"], ["b", "that wall has history now. and a smell"]] },
          { label: "Please wash that sock", after: [["c", "I washed it"], ["c", "it was blue"]] },
        ],
      },
    },
  },
  {
    id: "rehearsal-count", trigger: "rehearsalGroup", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "no ensaio eu ouvi uma voz na minha cabeça"],
        ["b", "dizendo o quê?"],
        ["a", "cinco, seis, sete, oito"],
        ["b", "era a Han Seol, do lado do palco"],
        ["a", "ah"],
        ["a", "na minha cabeça ela fala mais baixo"],
      ] },
      en: { lines: [
        ["a", "at rehearsal I heard a voice in my head"],
        ["b", "saying what?"],
        ["a", "five, six, seven, eight"],
        ["b", "that was Han Seol, at the side of the stage"],
        ["a", "oh"],
        ["a", "in my head she's quieter"],
      ] },
    },
  },
  {
    id: "rehearsal-legs", trigger: "rehearsalGroup", repeat: "repeatable",
    effects: [{ energy: 3 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "as minhas pernas mandaram um recado"],
          ["b", "o que elas disseram?"],
          ["a", "“nunca mais”"],
          ["b", "e o que você respondeu?"],
          ["a", "“amanhã às oito”"],
          ["b", "as minhas leram isso e se esconderam debaixo da coberta"],
        ],
        replies: [
          { label: "Oito e meia, então", after: [["a", "as pernas aceitaram o acordo"], ["b", "as minhas já dormiram"]] },
          { label: "Digam que valeu a pena", after: [["b", "disse. elas dançaram um pouquinho"], ["a", "as minhas pediram bis. traidoras"]] },
        ],
      },
      en: {
        lines: [
          ["a", "my legs sent me a message"],
          ["b", "what did they say?"],
          ["a", "“never again”"],
          ["b", "and what did you say?"],
          ["a", "“eight tomorrow”"],
          ["b", "mine read that and hid under the covers"],
        ],
        replies: [
          { label: "Make it eight thirty", after: [["a", "the legs accept the deal"], ["b", "mine are already asleep"]] },
          { label: "Tell them it paid off", after: [["b", "I did. they danced a little"], ["a", "mine asked for an encore. traitors"]] },
        ],
      },
    },
  },
  {
    id: "rehearsal-audience", trigger: "rehearsalGroup", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "público do ensaio de hoje: uma pessoa"],
        ["b", "quem?"],
        ["a", "a moça da limpeza"],
        ["c", "ela sentou na primeira fila"],
        ["b", "E AÍ?"],
        ["a", "no fim ela disse “de novo”"],
        ["c", "melhor crítica que a gente já teve"],
      ] },
      en: { lines: [
        ["a", "audience at today's rehearsal: one person"],
        ["b", "who?"],
        ["a", "the cleaning lady"],
        ["c", "she sat in the front row"],
        ["b", "AND?"],
        ["a", "at the end she said “again”"],
        ["c", "best review we've ever had"],
      ] },
    },
  },

  /* ---------------- The day of the MV shoot: anybody speaks, in a scene, next to the camera or from the reserve, and no text says which places ---------------- */
  {
    id: "mvshoot-tube", trigger: "mvShootGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a diretora me olhou pelo canudo de papelão"],
          ["b", "e o que ela disse?"],
          ["a", "“interior. dia. pessoa com sono”"],
          ["c", "KKKKK descreveu a casa inteira"],
          ["b", "de mim ela disse “exterior. ventania”"],
          ["a", "você tava espirrando"],
        ],
        replies: [
          { label: "E sobre mim?", after: [["c", "“sombra misteriosa com café”"], ["b", "a gente concordou na hora"]] },
          { label: "Interior. Noite. Cama", after: [["a", "corta"], ["c", "boa noite. sobem os créditos"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the director looked at me through the cardboard tube"],
          ["b", "and what did she say?"],
          ["a", "“interior. day. sleepy person”"],
          ["c", "LOL she described this entire house"],
          ["b", "I got “exterior. strong winds”"],
          ["a", "you were sneezing"],
        ],
        replies: [
          { label: "What about me?", after: [["c", "“mysterious shadow with coffee”"], ["b", "we all agreed immediately"]] },
          { label: "Interior. Night. Bed", after: [["a", "cut"], ["c", "good night. roll credits"]] },
        ],
      },
    },
  },
  {
    id: "mvshoot-tape", trigger: "mvShootGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "sobrou fita de marcar o chão da filmagem"],
        ["b", "quanta?"],
        ["a", "sobrava um rolo. agora não sobra"],
        ["b", "por isso tem um X no sofá?"],
        ["a", "é o seu lugar. a luz ali é melhor"],
        ["b", "...é mesmo. que ódio"],
      ] },
      en: { lines: [
        ["a", "there was floor tape left over from the shoot"],
        ["b", "how much?"],
        ["a", "there was a whole roll. there isn't now"],
        ["b", "is that why there's an X on the couch?"],
        ["a", "that's your spot. the light's better there"],
        ["b", "...it is. I hate this"],
      ] },
    },
  },
  {
    id: "mvshoot-cookie", trigger: "mvShootGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "quem cantou junto do lado da câmera o dia inteiro?"],
        ["b", "quem quer saber?"],
        ["a", "o moço do som"],
        ["c", "ele me pediu pra parar"],
        ["b", "ele foi grosso?"],
        ["c", "ele me deu um biscoito"],
        ["c", "aí eu cantei de novo pra ver se vinha outro"],
      ] },
      en: { lines: [
        ["a", "who was singing along next to the camera all day?"],
        ["b", "who's asking?"],
        ["a", "the sound guy"],
        ["c", "he asked me to stop"],
        ["b", "was he mean about it?"],
        ["c", "he gave me a cookie"],
        ["c", "so I sang again to see if I'd get another one"],
      ] },
    },
  },
  {
    id: "mvshoot-rice", trigger: "mvShootGroup", repeat: "once",
    effects: [{ mood: 1, energy: 2 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém mais voltou da filmagem falando igual à diretora?"],
          ["b", "interior. cozinha. fome."],
          ["a", "close no arroz"],
          ["b", "o arroz olha pela janela. pensa na vida"],
          ["a", "corta"],
          ["b", "não corta que eu ainda não me servi"],
        ],
        replies: [
          { label: "Ação! Todo mundo janta", after: [["b", "o arroz aceitou o papel"], ["a", "fim. a louça é a continuação"]] },
          { label: "Close em quem lava", after: [["a", "exterior. eu fugindo"], ["b", "a câmera acompanha. a esponja também"]] },
        ],
      },
      en: {
        lines: [
          ["a", "did anyone else come back talking like the director?"],
          ["b", "interior. kitchen. hunger."],
          ["a", "close-up on the rice"],
          ["b", "the rice looks out the window. it thinks about life"],
          ["a", "cut"],
          ["b", "don't cut, I haven't had any yet"],
        ],
        replies: [
          { label: "Action! Dinner, everyone", after: [["b", "the rice accepts the role"], ["a", "the end. the dishes are the sequel"]] },
          { label: "Close-up on the dishes", after: [["a", "exterior. me, running"], ["b", "the camera follows. so does the sponge"]] },
        ],
      },
    },
  },

  /* ---------------- The MV is ready: any grade, anybody speaks, and nobody says what is in it ---------------- */
  {
    id: "mvready-door", trigger: "mvReadyGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o mv chegou! todo mundo pra sala"],
          ["b", "ninguém sai antes do fim, hein"],
          ["c", "e se eu quiser fazer xixi?"],
          ["b", "vai agora"],
          ["a", "{b}, por que você tá segurando a porta?"],
          ["b", "é que eu tô muito nervosa"],
        ],
        replies: [
          { label: "Apaguem a luz", after: [["a", "apaguei"], ["c", "a {b} já gritou. e ainda nem começou"]] },
          { label: "Senta e respira", after: [["b", "sentei. obrigada"], ["a", "ela sentou em cima da pipoca. mas sentou"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the mv is here! everyone to the living room"],
          ["b", "nobody leaves before the end, okay"],
          ["c", "what if I need the bathroom?"],
          ["b", "go now"],
          ["a", "{b}, why are you holding the door?"],
          ["b", "because I'm really nervous"],
        ],
        replies: [
          { label: "Turn off the lights", after: [["a", "lights off"], ["c", "{b} screamed already. it hasn't even started"]] },
          { label: "Sit down and breathe", after: [["b", "I'm sitting. thanks"], ["a", "she sat on the popcorn. but she sat"]] },
        ],
      },
    },
  },
  {
    id: "mvready-bet", trigger: "mvReadyGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "aposta: quem vai ver o mv mais vezes?"],
        ["b", "eu"],
        ["a", "eu acho que é a Han Seol"],
        ["b", "ela nem sabe onde pausa"],
        ["a", "exatamente"],
        ["b", "...retiro a minha aposta"],
      ] },
      en: { lines: [
        ["a", "place your bets: who'll watch the mv the most?"],
        ["b", "me"],
        ["a", "I'm going with Han Seol"],
        ["b", "she doesn't even know where pause is"],
        ["a", "exactly"],
        ["b", "...I withdraw my bet"],
      ] },
    },
  },
  {
    id: "mvready-word", trigger: "mvReadyGroup", repeat: "once",
    text: {
      "pt-BR": { lines: [
        ["a", "o mv tá pronto e eu tô com medo de assistir"],
        ["b", "medo de quê?"],
        ["a", "de não gostar de mim"],
        ["b", "eu também tô. vamos ver de mãos dadas?"],
        ["a", "vamos"],
        ["b", "e se der vergonha, a gente fecha o olho junto"],
      ] },
      en: { lines: [
        ["a", "the mv is ready and I'm scared to watch it"],
        ["b", "scared of what?"],
        ["a", "of not liking myself in it"],
        ["b", "me too. want to watch it holding hands?"],
        ["a", "yes"],
        ["b", "and if it gets embarrassing, we close our eyes together"],
      ] },
    },
  },
  {
    id: "mvready-note", trigger: "mvReadyGroup", repeat: "once",
    casting: { c: ["competitive", "cheerful", "sensitive"] },
    effects: [{ mood: 4, energy: -1 }, { mood: 2, energy: 1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a diretora mandou o mv com um bilhete"],
          ["b", "lê!"],
          ["a", "“interior. sala. alguém diz que não vai gritar”"],
          ["c", "eu não vou gritar"],
          ["a", "“corta para: a mesma pessoa, no corredor, gritando”"],
          ["b", "ELA JÁ TÁ NO CORREDOR"],
        ],
        replies: [
          { label: "Quero ouvir daqui!", after: [["c", "AAAAAAA"], ["a", "a vizinha perguntou se é parte da música"]] },
          { label: "Guarda pra estreia", after: [["c", "guardei"], ["b", "ela tá vermelha. mas guardou"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the director sent a note with the mv"],
          ["b", "read it!"],
          ["a", "“interior. living room. someone says she won't scream”"],
          ["c", "I'm not going to scream"],
          ["a", "“cut to: same person, in the hallway, screaming”"],
          ["b", "SHE'S ALREADY IN THE HALLWAY"],
        ],
        replies: [
          { label: "I want to hear it!", after: [["c", "AAAAAAA"], ["a", "the neighbor wants to know if that's in the song"]] },
          { label: "Save it for the show", after: [["c", "I'm saving it"], ["b", "she's bright red. but she's saving it"]] },
        ],
      },
    },
  },

  /* ---------------- A teaser came out today: up to seven times, so no text says which one; anybody speaks ---------------- */
  {
    id: "teaser-pages", trigger: "teaserGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "fizeram uma teoria sobre o nosso teaser"],
          ["b", "grande?"],
          ["a", "quarenta páginas. com setas"],
          ["c", "e acertaram?"],
          ["a", "uma coisa. na página trinta e oito"],
          ["b", "a gente manda parabéns?"],
          ["c", "a gente manda SILÊNCIO"],
        ],
        replies: [
          { label: "Qual era a coisa?", after: [["a", "vou contar no seu ouvido. amanhã. de costas pra janela"], ["c", "NÃO ESCREVE AQUI"]] },
          { label: "Ninguém viu nada", after: [["b", "ninguém viu o quê?"], ["c", "perfeito. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "someone made a theory about our teaser"],
          ["b", "a big one?"],
          ["a", "forty pages. with arrows"],
          ["c", "did they get it right?"],
          ["a", "one thing. on page thirty-eight"],
          ["b", "do we send our congratulations?"],
          ["c", "we send SILENCE"],
        ],
        replies: [
          { label: "What was the thing?", after: [["a", "I'll whisper it. tomorrow. away from the windows"], ["c", "DO NOT TYPE IT HERE"]] },
          { label: "Nobody saw anything", after: [["b", "saw what?"], ["c", "perfect. good night"]] },
        ],
      },
    },
  },
  {
    id: "teaser-wave", trigger: "teaserGroup", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "passei pelo telão bem na hora do nosso teaser"],
        ["b", "E AÍ?"],
        ["a", "eu acenei"],
        ["b", "pro telão?"],
        ["a", "por educação"],
        ["b", "e alguém viu?"],
        ["a", "um senhor acenou também. a gente se respeita agora"],
      ] },
      en: { lines: [
        ["a", "I walked past the big screen right when our teaser was on"],
        ["b", "AND?"],
        ["a", "I waved"],
        ["b", "at the screen?"],
        ["a", "to be polite"],
        ["b", "did anyone see you?"],
        ["a", "an old man waved too. we have an understanding now"],
      ] },
    },
  },
  {
    id: "teaser-aunt", trigger: "teaserGroup", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "minha tia me devolveu o teaser com um círculo vermelho"],
        ["b", "em volta do quê?"],
        ["a", "de um canto vazio"],
        ["b", "e o que tem lá?"],
        ["a", "nada. ela perguntou “isso é o que eu tô pensando?”"],
        ["b", "e você?"],
        ["a", "eu falei “talvez”. o bairro inteiro já sabe"],
      ] },
      en: { lines: [
        ["a", "my aunt sent our teaser back to me with a red circle on it"],
        ["b", "around what?"],
        ["a", "an empty corner"],
        ["b", "what's in it?"],
        ["a", "nothing. she asked “is that what I think it is?”"],
        ["b", "and you said?"],
        ["a", "“maybe.” the whole neighborhood knows now"],
      ] },
    },
  },
  {
    id: "teaser-table", trigger: "teaserGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem tá lendo comentário do teaser embaixo da mesa?"],
          ["b", "ninguém"],
          ["c", "ninguém"],
          ["a", "a toalha da mesa tá brilhando"],
          ["b", "é nova"],
          ["c", "é a coleção de inverno"],
        ],
        replies: [
          { label: "Então leiam em voz alta", after: [["c", "“eu vim ver um e já vi onze vezes”"], ["b", "ONZE. eu amo essa pessoa"]] },
          { label: "Celular longe do prato", after: [["b", "guardei"], ["a", "a toalha apagou. agora dá pra ver a comida"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who's reading teaser comments under the table?"],
          ["b", "nobody"],
          ["c", "nobody"],
          ["a", "the tablecloth is glowing"],
          ["b", "it's new"],
          ["c", "it's from the winter collection"],
        ],
        replies: [
          { label: "Then read them out loud", after: [["c", "“I came to watch it once. that was eleven times ago”"], ["b", "ELEVEN. I love this person"]] },
          { label: "Phones down, eat up", after: [["b", "it's away"], ["a", "the tablecloth went out. now we can see the food"]] },
        ],
      },
    },
  },

  /* ---------------- Fase 2, package 3: just before the debut. Anybody speaks, also a reserve, and no text says how many hours are left ---------------- */
  {
    id: "eve-outfit", trigger: "debutEveGroup", repeat: "once",
    effects: [{ mood: 1, energy: 2 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "uma roupa do debut sumiu do cabide!"],
          ["b", "calma, tá na cama da {c}"],
          ["c", "eu só queria olhar mais um pouquinho"],
          ["a", "você DORMIU com a roupa?"],
          ["c", "foi um cochilo"],
          ["b", "ela tá toda amassada"],
        ],
        replies: [
          { label: "Passem a roupa já!", after: [["a", "ligando o ferro"], ["c", "eu passo. a culpa é minha"]] },
          { label: "Tirem uma foto antes", after: [["b", "já tirei. ela tá agarrada na manga"], ["c", "apaga isso, por favor"]] },
        ],
      },
      en: {
        lines: [
          ["a", "one of the debut outfits is missing from the rack!"],
          ["b", "relax, it's on {c}'s bed"],
          ["c", "I just wanted to look at it a little longer"],
          ["a", "you SLEPT with it?"],
          ["c", "it was a nap"],
          ["b", "it's all wrinkled now"],
        ],
        replies: [
          { label: "Iron it right now!", after: [["a", "plugging in the iron"], ["c", "I'll do it. it's my fault"]] },
          { label: "Take a photo first", after: [["b", "I already did. she's hugging the sleeve"], ["c", "please delete that"]] },
        ],
      },
    },
  },
  {
    id: "eve-soup", trigger: "debutEveGroup", repeat: "once",
    effects: [{ mood: 1, energy: 2 }, { mood: 4, energy: -1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "não consigo dormir pensando no debut"],
          ["b", "eu também não"],
          ["a", "quer ir pra cozinha?"],
          ["b", "eu já tô na cozinha"],
          ["a", "ah, então era você fazendo barulho"],
          ["b", "esquentei sopa. tem pra nós duas"],
        ],
        replies: [
          { label: "Comam e vão dormir", after: [["a", "tá bom! a sopa deu sono mesmo"], ["b", "louça lavada, luz apagada. boa noite"]] },
          { label: "Guardem um pouco pra mim", after: [["b", "guardei uma tigela na geladeira"], ["a", "ela escreveu o seu nome na tampa"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I can't sleep, I keep thinking about the debut"],
          ["b", "me neither"],
          ["a", "want to go to the kitchen?"],
          ["b", "I'm already in the kitchen"],
          ["a", "oh, so that noise was you"],
          ["b", "I heated up some soup. there's enough for two"],
        ],
        replies: [
          { label: "Eat, then off to bed", after: [["a", "okay! the soup did make me sleepy"], ["b", "dishes done, lights off. good night"]] },
          { label: "Save some for me", after: [["b", "I put a bowl in the fridge for you"], ["a", "she wrote your name on the lid"]] },
        ],
      },
    },
  },
  {
    id: "eve-after", trigger: "debutEveGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "qual é a primeira coisa que vocês vão fazer depois do debut?"],
          ["b", "ligar pra minha avó"],
          ["c", "comer frango frito"],
          ["a", "eu acho que vou chorar"],
          ["b", "você já tá chorando agora"],
          ["a", "é que eu comecei antes"],
        ],
      },
      en: {
        lines: [
          ["a", "what's the first thing you'll do after the debut?"],
          ["b", "call my grandma"],
          ["c", "eat fried chicken"],
          ["a", "I think I'm going to cry"],
          ["b", "you're crying right now"],
          ["a", "I got an early start"],
        ],
      },
    },
  },
  {
    id: "eve-broom", trigger: "debutEveGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a Han Seol tá varrendo o corredor de novo"],
          ["b", "mas ela já varreu hoje de manhã"],
          ["a", "ela disse que limpar ajuda a esperar o debut"],
          ["b", "ela tá mais nervosa do que a gente"],
          ["a", "levei um chá pra ela"],
          ["b", "e aí?"],
          ["a", "ela agradeceu e me deu uma vassoura"],
        ],
      },
      en: {
        lines: [
          ["a", "Han Seol is sweeping the hallway again"],
          ["b", "but she swept it this morning"],
          ["a", "she says cleaning helps her wait for the debut"],
          ["b", "she's more nervous than we are"],
          ["a", "I took her some tea"],
          ["b", "and?"],
          ["a", "she said thank you and handed me a broom"],
        ],
      },
    },
  },

  /* ---------------- The single is out: any grade, anybody speaks, up to three days later ---------------- */
  {
    id: "released-grandma", trigger: "releasedGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "qual comentário do MV vocês mais gostaram?"],
          ["b", "um de uma avó que aprendeu o refrão pra cantar com a neta"],
          ["c", "eu gostei de um que só diz “obrigado”"],
          ["a", "o meu é o de um motorista. ele ouve a música no ônibus"],
          ["b", "a gente podia guardar todos"],
          ["c", "são muitos!"],
        ],
        replies: [
          { label: "Imprimam os favoritos", after: [["a", "já imprimi o da avó. tá na geladeira"], ["c", "a geladeira vai ficar sem espaço"]] },
          { label: "Guardem um de cada uma", after: [["b", "boa. três comentários, um caderno só"], ["a", "e agora todo mundo pra cama"]] },
        ],
      },
      en: {
        lines: [
          ["a", "which comment on the MV did you like best?"],
          ["b", "one from a grandma who learned the chorus to sing it with her granddaughter"],
          ["c", "I liked one that just says “thank you”"],
          ["a", "mine is from a bus driver. he plays the song on his route"],
          ["b", "we should save them all"],
          ["c", "there are so many!"],
        ],
        replies: [
          { label: "Print your favorites", after: [["a", "I printed the grandma's. it's on the fridge"], ["c", "we're going to run out of fridge"]] },
          { label: "Save one each", after: [["b", "good idea. three comments, one notebook"], ["a", "and now everybody to bed"]] },
        ],
      },
    },
  },
  {
    id: "released-bakery", trigger: "releasedGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "tá tocando a nossa música na padaria!"],
          ["b", "SÉRIO?"],
          ["a", "o padeiro aumentou o volume quando me viu"],
          ["b", "e o que você fez?"],
          ["a", "fiquei tão feliz que comprei vinte pães"],
          ["b", "a gente não precisa de vinte pães"],
          ["a", "agora precisa"],
        ],
      },
      en: {
        lines: [
          ["a", "they're playing our song at the bakery!"],
          ["b", "SERIOUSLY?"],
          ["a", "the baker turned it up when he saw me"],
          ["b", "what did you do?"],
          ["a", "I was so happy that I bought twenty rolls"],
          ["b", "we don't need twenty rolls"],
          ["a", "we do now"],
        ],
      },
    },
  },
  {
    id: "released-bathroom", trigger: "releasedGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem tá trancada no banheiro vendo o MV?"],
          ["b", "ninguém"],
          ["c", "dá pra ouvir o refrão aqui do corredor"],
          ["b", "eu só queria ver mais uma vez"],
          ["a", "quantas vezes você já viu?"],
          ["b", "vinte e uma"],
        ],
        replies: [
          { label: "Vejam juntas, na TV", after: [["c", "boa! já liguei a TV"], ["b", "saindo! vinte e duas, então"]] },
          { label: "Libera o banheiro!", after: [["b", "desculpa, já saí"], ["a", "até que enfim. boa noite pra todo mundo"]] },
        ],
      },
      en: {
        lines: [
          ["a", "who's locked in the bathroom watching the MV?"],
          ["b", "nobody"],
          ["c", "I can hear the chorus from the hallway"],
          ["b", "I just wanted to see it one more time"],
          ["a", "how many times have you seen it?"],
          ["b", "twenty-one"],
        ],
        replies: [
          { label: "Watch it on the TV", after: [["c", "good idea! the TV is on"], ["b", "coming out! make it twenty-two"]] },
          { label: "Free the bathroom!", after: [["b", "sorry, I'm out"], ["a", "finally. good night, everyone"]] },
        ],
      },
    },
  },
  {
    id: "released-ringtone", trigger: "releasedGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "minha mãe colocou a nossa música como toque do celular"],
          ["b", "que fofa!"],
          ["a", "só que agora ela demora pra atender"],
          ["b", "por quê?"],
          ["a", "porque ela quer ouvir até o refrão"],
        ],
      },
      en: {
        lines: [
          ["a", "my mom made our song her ringtone"],
          ["b", "that's so sweet!"],
          ["a", "except now she takes forever to pick up"],
          ["b", "why?"],
          ["a", "because she wants to hear it up to the chorus"],
        ],
      },
    },
  },

  /* ---------------- After the first stage: any grade, and whoever speaks may have watched from the side ---------------- */
  {
    id: "first-sock-bag", trigger: "firstStageGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "gente, eu trouxe a sacola errada do teatro"],
          ["b", "como assim?"],
          ["a", "aqui só tem cabo e fita adesiva"],
          ["b", "e a nossa sacola?"],
          ["a", "o moço do som ligou. ele tá com sete pares de meia"],
          ["b", "fala que a gente troca amanhã"],
        ],
      },
      en: {
        lines: [
          ["a", "guys, I brought the wrong bag home from the theater"],
          ["b", "what do you mean?"],
          ["a", "there's nothing in it but cables and tape"],
          ["b", "then where's our bag?"],
          ["a", "the sound guy just called. he has seven pairs of socks"],
          ["b", "tell him we'll swap tomorrow"],
        ],
      },
    },
  },
  {
    id: "first-poster", trigger: "firstStageGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "vocês viram o cartaz na terceira fila do nosso primeiro palco?"],
          ["b", "o que dizia “acordei às cinco pra ver vocês”?"],
          ["c", "esse! quase chorei"],
          ["a", "queria agradecer de algum jeito"],
          ["c", "vamos fazer um cartaz também. “obrigada por acordar cedo”"],
        ],
        replies: [
          { label: "Façam! Eu compro o papel", after: [["c", "a gente precisa de canetinha rosa"], ["b", "de MUITA canetinha rosa"]] },
          { label: "Lindo. Façam amanhã", after: [["a", "combinado, amanhã depois do almoço"], ["c", "anotei na mão pra não esquecer"]] },
        ],
      },
      en: {
        lines: [
          ["a", "did you see the sign in the third row at our first stage?"],
          ["b", "the one that said “I got up at five to see you”?"],
          ["c", "that one! I almost cried"],
          ["a", "I wish we could thank them somehow"],
          ["c", "let's make a sign too. “thank you for getting up early”"],
        ],
        replies: [
          { label: "Do it! I'll buy paper", after: [["c", "we need pink markers"], ["b", "a LOT of pink markers"]] },
          { label: "Lovely. Do it tomorrow", after: [["a", "deal, tomorrow after lunch"], ["c", "I wrote it on my hand so I don't forget"]] },
        ],
      },
    },
  },
  {
    id: "first-both-eyes", trigger: "firstStageGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a Han Seol chorou no nosso primeiro palco"],
          ["b", "ela disse que entrou poeira no olho"],
          ["a", "nos dois olhos?"],
          ["b", "nos dois"],
          ["a", "durante a música inteira?"],
          ["b", "do começo ao fim"],
          ["a", "vou comprar uma caixa de lenços pra ela"],
        ],
      },
      en: {
        lines: [
          ["a", "Han Seol cried at our first stage"],
          ["b", "she said she got dust in her eye"],
          ["a", "in both eyes?"],
          ["b", "in both eyes"],
          ["a", "for the whole song?"],
          ["b", "from start to finish"],
          ["a", "I'm buying her a box of tissues"],
        ],
      },
    },
  },
  {
    id: "first-hoarse", trigger: "firstStageGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "ainda dá pra ouvir a plateia na minha cabeça"],
          ["b", "na minha também"],
          ["c", "vocês ouviram alguém gritando “MAIS UMA”?"],
          ["a", "sim! quem será que era?"],
          ["c", "a Han Seol. do lado do palco"],
        ],
        replies: [
          { label: "Eu gritei com ela", after: [["a", "ENTÃO ERAM DOIS GRITOS"], ["b", "a gente achou que era a plateia inteira"]] },
          { label: "Descansem, meninas", after: [["b", "já tô deitada"], ["c", "boa noite. MAIS UMA! brincadeira, boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I can still hear the crowd in my head"],
          ["b", "me too"],
          ["c", "did you hear somebody yelling “ONE MORE”?"],
          ["a", "yes! who was that?"],
          ["c", "Han Seol. from the side of the stage"],
        ],
        replies: [
          { label: "I was yelling with her", after: [["a", "SO IT WAS TWO PEOPLE"], ["b", "we thought it was the whole crowd"]] },
          { label: "Get some rest, girls", after: [["b", "I'm already lying down"], ["c", "good night. ONE MORE! just kidding, good night"]] },
        ],
      },
    },
  },

  /* ---------------- They read the fan wall: it comes back, so no text says how many notes there are nor quotes one that may not be there ---------------- */
  {
    id: "wall-ceiling", trigger: "wallGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "tem recado novo no mural dos fãs!"],
          ["b", "o que eles querem?"],
          ["a", "um pediu um vídeo do nosso ensaio"],
          ["c", "eu posso filmar!"],
          ["b", "da última vez você filmou só o teto"],
          ["c", "eu tava segurando o celular do lado errado"],
        ],
        replies: [
          { label: "Filmem, sem o teto", after: [["c", "prometo que dessa vez vai dar certo"], ["b", "eu seguro o celular, por garantia"]] },
          { label: "Mandem só uma foto", after: [["a", "foto é mais rápido, dá tempo de descansar"], ["c", "e eu não erro o lado. eu acho"]] },
        ],
      },
      en: {
        lines: [
          ["a", "there's a new note on the fan wall!"],
          ["b", "what do they want?"],
          ["a", "someone asked for a video of our rehearsal"],
          ["c", "I can film it!"],
          ["b", "last time you only filmed the ceiling"],
          ["c", "I was holding the phone the wrong way"],
        ],
        replies: [
          { label: "Film it, minus ceiling", after: [["c", "I promise it'll work this time"], ["b", "I'll hold the phone, just to be safe"]] },
          { label: "Just send a photo", after: [["a", "a photo is quicker, and we get to rest"], ["c", "and I can't mess that up. I think"]] },
        ],
      },
    },
  },
  {
    id: "wall-stain", trigger: "wallGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "um fã deixou um desenho da gente no mural"],
          ["b", "ficou parecido?"],
          ["a", "muito! ele desenhou até a mancha de molho na minha blusa"],
          ["b", "aquela que não sai mais?"],
          ["a", "essa. agora ela é famosa"],
        ],
      },
      en: {
        lines: [
          ["a", "a fan left a drawing of us on the wall"],
          ["b", "does it look like us?"],
          ["a", "so much! they even drew the sauce stain on my shirt"],
          ["b", "the one that won't come out?"],
          ["a", "that one. it's famous now"],
        ],
      },
    },
  },
  {
    id: "wall-advice", trigger: "wallGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "tem gente dando dica pra gente no mural dos fãs"],
          ["b", "dica boa ou ruim?"],
          ["a", "boa! querem ver a dança com a câmera mais longe"],
          ["c", "eu também acho que ficaria melhor"],
          ["b", "vou falar com o moço da câmera"],
          ["a", "os fãs reparam em tudo mesmo"],
        ],
      },
      en: {
        lines: [
          ["a", "people are giving us tips on the fan wall"],
          ["b", "good tips or bad ones?"],
          ["a", "good! they want to see the dance from farther away"],
          ["c", "I think that would look better too"],
          ["b", "I'll talk to the camera guy"],
          ["a", "fans really do notice everything"],
        ],
      },
    },
  },
  {
    id: "wall-slowly", trigger: "wallGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quantas vezes você já leu o mural dos fãs hoje?"],
          ["b", "uma"],
          ["a", "eu te vi lendo às oito, às dez e ao meio-dia"],
          ["b", "é a mesma vez. eu leio devagar"],
        ],
        replies: [
          { label: "Qual é o seu favorito?", after: [["b", "um que diz que a gente parece uma família"], ["a", "esse eu também leio devagar"]] },
          { label: "Chega por hoje, meninas", after: [["b", "só falta um... pronto. acabei"], ["a", "ela disse isso às oito também"]] },
        ],
      },
      en: {
        lines: [
          ["a", "how many times have you read the fan wall today?"],
          ["b", "once"],
          ["a", "I saw you reading it at eight, at ten and at noon"],
          ["b", "that's the same time. I read slowly"],
        ],
        replies: [
          { label: "Which is your favorite?", after: [["b", "one that says we look like a family"], ["a", "I read that one slowly too"]] },
          { label: "That's enough for today", after: [["b", "just one more... okay. done"], ["a", "she said that at eight, too"]] },
        ],
      },
    },
  },

  // <package 4>
  /* ---------------- Fase 2, package 4: after a music show, any place on the scoreboard. It comes back, so nothing says which show nor who else sang ---------------- */
  {
    id: "show-five-seconds", trigger: "showGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "assisti à gravação do nosso programa"],
          ["b", "e aí?"],
          ["a", "a gente aparece por três minutos. a Han Seol, por cinco segundos"],
          ["c", "a HAN SEOL?"],
          ["a", "ela tá lá no fundo, dançando o refrão. {m}, quer ver?"],
        ],
        replies: [
          { label: "Quero! Mostra agora", after: [["a", "pausei na melhor parte. ela tá com os dois braços pra cima"], ["c", "vou imprimir e pôr na geladeira"]] },
          { label: "Não contem pra ela", after: [["b", "tarde demais, ela já sabe"], ["a", "ela pediu uma cópia"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I just watched the recording of our show"],
          ["b", "and?"],
          ["a", "we're on for three minutes. Han Seol is on for five seconds"],
          ["c", "HAN SEOL?"],
          ["a", "she's in the back, dancing to the chorus. want to see, {m}?"],
        ],
        replies: [
          { label: "I need to see that!", after: [["a", "I paused at the best part. both her arms are in the air"], ["c", "I'm printing it for the fridge"]] },
          { label: "Don't tell her", after: [["b", "too late, she already knows"], ["a", "she asked for a copy"]] },
        ],
      },
    },
  },
  {
    id: "show-fishing", trigger: "showGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a minha tia gravou o nosso programa na TV!"],
          ["b", "que fofa!"],
          ["a", "ela gravou o canal errado. são duas horas de pescaria"],
          ["b", "então ela não viu a gente?"],
          ["a", "não. mas ela disse que torceu muito pelo peixe"],
        ],
      },
      en: {
        lines: [
          ["a", "my aunt recorded our show on TV!"],
          ["b", "that's so sweet!"],
          ["a", "she recorded the wrong channel. it's two hours of fishing"],
          ["b", "so she didn't see us?"],
          ["a", "no. but she says she was really rooting for the fish"],
        ],
      },
    },
  },
  {
    id: "show-sandwich", trigger: "showGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem comeu o último sanduíche do camarim?"],
          ["b", "eu não"],
          ["c", "eu também não"],
          ["a", "{c}, você tá com farelo na blusa"],
          ["c", "isso é enfeite"],
          ["b", "farelo de enfeite?"],
          ["c", "é a última moda"],
        ],
      },
      en: {
        lines: [
          ["a", "who ate the last sandwich in the dressing room?"],
          ["b", "not me"],
          ["c", "not me either"],
          ["a", "{c}, there are crumbs on your shirt"],
          ["c", "that's decoration"],
          ["b", "decorative crumbs?"],
          ["c", "it's the latest fashion"],
        ],
      },
    },
  },
  {
    id: "show-wave", trigger: "showGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "o que dá pra melhorar no próximo programa?"],
          ["b", "sorrir mais no refrão"],
          ["c", "e acenar pra câmera certa. uma de nós acenou pra um extintor"],
          ["b", "de longe parecia uma câmera!"],
          ["a", "{m}, o que mais entra na lista?"],
        ],
        replies: [
          { label: "Levar um lanche melhor", after: [["b", "anotado: sorriso, câmera e lanche"], ["c", "o lanche vai no topo da lista"]] },
          { label: "Descansar! Boa noite", after: [["a", "anotado: descansar"], ["c", "essa parte eu já sei fazer. boa noite"]] },
        ],
      },
      en: {
        lines: [
          ["a", "what can we do better on the next show?"],
          ["b", "smile more in the chorus"],
          ["c", "and wave at the right camera. one of us waved at a fire extinguisher"],
          ["b", "from far away it looked like a camera!"],
          ["a", "{m}, what else goes on the list?"],
        ],
        replies: [
          { label: "Bring better snacks", after: [["b", "noted: smile, camera and snacks"], ["c", "snacks go at the top of the list"]] },
          { label: "Rest! Good night", after: [["a", "noted: rest"], ["c", "I already know how to do that one. good night"]] },
        ],
      },
    },
  },

  /* ---------------- They won a trophy. Once each, and true for any win ---------------- */
  {
    id: "trophy-cat", trigger: "trophyGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "onde a gente vai deixar o troféu?"],
          ["b", "na recepção, pra todo mundo ver"],
          ["c", "eu queria que ele dormisse no nosso quarto"],
          ["b", "é um troféu, não é um gato"],
          ["c", "{m}, ele pode dormir com a gente só hoje?"],
        ],
        replies: [
          { label: "Só hoje. Amanhã, estante", after: [["c", "EBA! já arrumei um travesseiro pra ele"], ["b", "eu sabia que ia ser assim"]] },
          { label: "Ele fica na recepção", after: [["c", "então eu desço pra dar boa noite"], ["b", "eu vou junto. só pra conferir"]] },
        ],
      },
      en: {
        lines: [
          ["a", "where are we going to keep the trophy?"],
          ["b", "at reception, so everyone can see it"],
          ["c", "I wanted it to sleep in our room"],
          ["b", "it's a trophy, not a cat"],
          ["c", "{m}, can it sleep in our room just for tonight?"],
        ],
        replies: [
          { label: "Just tonight", after: [["c", "YAY! I already got it a pillow"], ["b", "I knew this would happen"]] },
          { label: "It stays at reception", after: [["c", "then I'm going down to say good night"], ["b", "I'll come too. just to check on it"]] },
        ],
      },
    },
  },
  {
    id: "trophy-confetti", trigger: "trophyGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "achei confete da vitória na minha bolsa"],
          ["b", "eu achei no meu sapato"],
          ["a", "eu achei no pote de arroz"],
          ["b", "NO ARROZ?"],
          ["a", "vou deixar um pedacinho lá, de lembrança"],
          ["b", "no arroz NÃO"],
        ],
      },
      en: {
        lines: [
          ["a", "I found confetti from our win in my bag"],
          ["b", "I found some in my shoe"],
          ["a", "I found some in the rice jar"],
          ["b", "IN THE RICE?"],
          ["a", "I'm leaving one piece in there as a souvenir"],
          ["b", "NOT in the rice"],
        ],
      },
    },
  },
  {
    id: "trophy-stain", trigger: "trophyGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a Han Seol tá limpando o nosso troféu de novo"],
          ["b", "é a quarta vez hoje"],
          ["a", "ela disse que tem uma mancha que não sai"],
          ["b", "onde?"],
          ["a", "na frente. é o nome do nosso grupo gravado"],
        ],
      },
      en: {
        lines: [
          ["a", "Han Seol is cleaning our trophy again"],
          ["b", "that's the fourth time today"],
          ["a", "she says there's a stain that won't come off"],
          ["b", "where?"],
          ["a", "on the front. it's our group's name engraved on it"],
        ],
      },
    },
  },
  {
    id: "trophy-elevator", trigger: "trophyGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "vocês lembram do agradecimento no programa, com o troféu na mão?"],
          ["b", "teve muito obrigada pra família"],
          ["c", "e teve uma que agradeceu ao moço do elevador"],
          ["a", "quem foi?"],
          ["b", "não vou contar. mas ela tá neste grupo"],
        ],
      },
      en: {
        lines: [
          ["a", "do you remember the thank-yous on the show, with the trophy?"],
          ["b", "I heard a lot of thanks to our families"],
          ["c", "and somebody thanked the elevator man"],
          ["a", "who was that?"],
          ["b", "I'm not saying. but she's in this chat"],
        ],
      },
    },
  },

  /* ---------------- NOCTYRA debuted. Friendly, and they are good. It may arrive a day or two late ---------------- */
  {
    id: "noctyra-good", trigger: "noctyraDebutGroup", repeat: "once",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "vocês viram a estreia da NOCTYRA?"],
          ["b", "vi! elas dançam muito bem"],
          ["c", "o refrão delas já grudou na minha cabeça"],
          ["a", "agora elas vão estar nos mesmos programas que a gente"],
          ["b", "deu até vontade de ensaiar. {m}, você também viu?"],
        ],
        replies: [
          { label: "Vi! São boas como vocês", after: [["a", "então vai ser bonito ver todo mundo no mesmo palco"], ["b", "tô na sala de ensaio. quem vem?"]] },
          { label: "Vi. Ensaiem amanhã", after: [["c", "combinado. hoje eu só vou cantarolar o refrão delas"], ["b", "e depois o nosso, pra não dar ciúme"]] },
        ],
      },
      en: {
        lines: [
          ["a", "did you see NOCTYRA's debut?"],
          ["b", "I did! they're such good dancers"],
          ["c", "their chorus is already stuck in my head"],
          ["a", "now they'll be on the same shows as us"],
          ["b", "it made me want to rehearse. {m}, did you see it too?"],
        ],
        replies: [
          { label: "Yes! They're good too", after: [["a", "it'll be fun to see everyone on the same stage"], ["b", "I'm in the practice room. who's coming?"]] },
          { label: "I did. Rehearse tomorrow", after: [["c", "deal. tonight I'll just hum their chorus"], ["b", "and then ours, so it doesn't get jealous"]] },
        ],
      },
    },
  },
  {
    id: "noctyra-flowers", trigger: "noctyraDebutGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "mandei flores pra NOCTYRA, pela estreia delas"],
          ["b", "que gentil! o que você escreveu no cartão?"],
          ["a", "“parabéns! a gente se vê nos programas”"],
          ["b", "parece um desafio"],
          ["a", "eu coloquei um coração no fim"],
          ["b", "ah, então ficou fofo"],
        ],
      },
      en: {
        lines: [
          ["a", "I sent NOCTYRA flowers for their debut"],
          ["b", "that's so kind! what did you write on the card?"],
          ["a", "“congratulations! see you at the shows”"],
          ["b", "that sounds like a challenge"],
          ["a", "I put a heart at the end"],
          ["b", "oh, then it's cute"],
        ],
      },
    },
  },
  {
    id: "noctyra-study", trigger: "noctyraDebutGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "já ouvi a música da NOCTYRA cinco vezes"],
          ["b", "cinco? a gente vai dividir o palco com elas!"],
          ["a", "por isso mesmo. eu tô estudando"],
          ["c", "estudando? você tava dançando na cozinha"],
          ["a", "eu estudo de pé"],
        ],
      },
      en: {
        lines: [
          ["a", "I've played NOCTYRA's song five times"],
          ["b", "five? we're about to share a stage with them!"],
          ["a", "that's why. I'm studying"],
          ["c", "studying? you were dancing in the kitchen"],
          ["a", "I study standing up"],
        ],
      },
    },
  },
  {
    id: "noctyra-nerves", trigger: "noctyraDebutGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a NOCTYRA debutou. lembrei da noite do nosso debut"],
          ["b", "eu também. aquele frio na barriga"],
          ["a", "elas devem ter sentido a mesma coisa"],
          ["b", "vou torcer por elas nos programas"],
          ["a", "só não torce mais do que pela gente"],
          ["b", "isso é impossível"],
        ],
      },
      en: {
        lines: [
          ["a", "NOCTYRA debuted. it made me think of our debut night"],
          ["b", "me too. all those butterflies"],
          ["a", "they must have felt the same thing"],
          ["b", "I'm going to root for them at the shows"],
          ["a", "just don't root for them more than for us"],
          ["b", "that's impossible"],
        ],
      },
    },
  },

  /* ---------------- A full week of promotion is over. It comes back ---------------- */
  {
    id: "week-socks", trigger: "weekGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "que semana cheia! alguém ainda tem roupa limpa?"],
          ["b", "eu tenho um pé de meia"],
          ["c", "eu tenho o outro pé"],
          ["a", "ótimo, então o grupo tem um par"],
          ["b", "{m}, você ajuda a gente com a roupa?"],
        ],
        replies: [
          { label: "Ajudo! Tragam os cestos", after: [["c", "são quatro cestos"], ["a", "cinco. achei mais um atrás da porta"]] },
          { label: "Amanhã. Hoje descansem", after: [["b", "melhor resposta da semana"], ["c", "boa noite. a meia tá comigo"]] },
        ],
      },
      en: {
        lines: [
          ["a", "what a week! does anybody still have clean clothes?"],
          ["b", "I have one sock"],
          ["c", "I have the other one"],
          ["a", "great, so the group has one pair"],
          ["b", "{m}, can you help us with the laundry?"],
        ],
        replies: [
          { label: "Yes! Bring the baskets", after: [["c", "there are four baskets"], ["a", "five. I found one more behind the door"]] },
          { label: "Tomorrow. Rest tonight", after: [["b", "best answer of the week"], ["c", "good night. I'm keeping the sock"]] },
        ],
      },
    },
  },
  {
    id: "week-shoes", trigger: "weekGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "qual foi o melhor momento da semana de promoção?"],
          ["b", "chegar em casa e tirar o sapato"],
          ["a", "eu esperava uma resposta mais emocionante"],
          ["b", "eu me emocionei quando tirei o sapato"],
        ],
      },
      en: {
        lines: [
          ["a", "what was the best moment of this promotion week?"],
          ["b", "getting home and taking off my shoes"],
          ["a", "I was hoping for something more touching"],
          ["b", "I was touched when I took off my shoes"],
        ],
      },
    },
  },
  {
    id: "week-van", trigger: "weekGroup", repeat: "repeatable",
    text: {
      "pt-BR": {
        lines: [
          ["a", "nesta semana a gente dormiu mais na van do que na cama"],
          ["b", "a van é muito boa pra dormir"],
          ["c", "só atrapalha o ronco da {b}"],
          ["b", "aquilo é o motor"],
          ["c", "o motor tava desligado"],
        ],
      },
      en: {
        lines: [
          ["a", "this week we slept more in the van than in our beds"],
          ["b", "the van is a great place to sleep"],
          ["c", "except for {b}'s snoring"],
          ["b", "that's the engine"],
          ["c", "the engine was off"],
        ],
      },
    },
  },
  {
    id: "week-dinner", trigger: "weekGroup", repeat: "repeatable",
    effects: [{ mood: 4, energy: -1 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "acabou a semana de promoção. como vocês estão?"],
          ["b", "cansada e feliz"],
          ["c", "feliz e com fome"],
          ["a", "eu também tô com fome"],
          ["c", "{m}, o que tem pro jantar?"],
        ],
        replies: [
          { label: "Pizza pra todo mundo!", after: [["c", "JÁ TÔ NA PORTA"], ["a", "ela nem perguntou o sabor"]] },
          { label: "Sopa quente e cama", after: [["b", "sopa e cama é o meu plano favorito"], ["c", "eu quero repetir a sopa"]] },
        ],
      },
      en: {
        lines: [
          ["a", "the promotion week is over. how is everyone?"],
          ["b", "tired and happy"],
          ["c", "happy and hungry"],
          ["a", "I'm hungry too"],
          ["c", "{m}, what's for dinner?"],
        ],
        replies: [
          { label: "Pizza for everyone!", after: [["c", "I'M ALREADY AT THE DOOR"], ["a", "she didn't even ask what kind"]] },
          { label: "Hot soup and bed", after: [["b", "soup and bed is my favorite plan"], ["c", "I want seconds of the soup"]] },
        ],
      },
    },
  },
  // </package 4>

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

  {
    id: "rain-fan", trigger: "rain", repeat: "repeatable",
    effects: [{ mood: 3 }, { mood: 1, energy: 2 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "chove E faz trinta graus. como?"],
          ["b", "abri a janela e entrou sopa"],
          ["c", "quem tá com o ventilador?"],
          ["b", "ninguém"],
          ["c", "eu tô ouvindo ele daqui"],
          ["b", "é o vento"],
          ["c", "o vento tem três velocidades?"],
        ],
        replies: [
          { label: "Todas no mesmo quarto", after: [["b", "tá. o ventilador agora é da comunidade"], ["c", "velocidade 3. isso é vida"]] },
          { label: "Eu levo picolé", after: [["c", "DE MELANCIA"], ["b", "troco um picolé pelo ventilador"]] },
        ],
      },
      en: {
        lines: [
          ["a", "it's raining AND it's boiling. how?"],
          ["b", "I opened the window and soup came in"],
          ["c", "who's got the fan?"],
          ["b", "nobody"],
          ["c", "I can hear it from here"],
          ["b", "that's the wind"],
          ["c", "the wind has three speeds?"],
        ],
        replies: [
          { label: "All in one room, then", after: [["b", "fine. the fan belongs to the people now"], ["c", "speed 3. this is living"]] },
          { label: "I'll bring popsicles", after: [["c", "WATERMELON"], ["b", "I'll trade the fan for a popsicle"]] },
        ],
      },
    },
  },
  {
    id: "rain-popsicle", trigger: "rain", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "guardei um picolé no congelador com o meu nome"],
        ["b", "vi"],
        ["a", "viu ou comeu?"],
        ["b", "como chove, né"],
        ["a", "{b}."],
        ["b", "tava escrito só “{a}”. eu achei que era o sabor"],
      ] },
      en: { lines: [
        ["a", "I put a popsicle in the freezer with my name on it"],
        ["b", "I saw"],
        ["a", "saw it or ate it?"],
        ["b", "wow, look at that rain"],
        ["a", "{b}."],
        ["b", "it just said “{a}”. I thought that was the flavor"],
      ] },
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
  {
    id: "quiet-autograph", trigger: "quietWeek", repeat: "repeatable",
    text: {
      "pt-BR": { lines: [
        ["a", "treinei o meu autógrafo a tarde inteira"],
        ["b", "mostra"],
        ["a", "*foto*"],
        ["b", "isso é uma minhoca"],
        ["a", "é a primeira letra"],
        ["b", "e as outras?"],
        ["a", "a minhoca é longa"],
      ] },
      en: { lines: [
        ["a", "I practiced my autograph all afternoon"],
        ["b", "show me"],
        ["a", "*photo*"],
        ["b", "that's a worm"],
        ["a", "that's the first letter"],
        ["b", "and the rest?"],
        ["a", "it's a long worm"],
      ] },
    },
  },
  /* ---------------- Christmas, after the Secret Santa with handmade presents (party at home or dinner out: both are true) ---------------- */
  {
    id: "santa-socks", trigger: "christmasGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "amei as meias de tricô que eu ganhei no amigo secreto"],
          ["b", "fui eu que fiz!"],
          ["a", "só que as duas são do pé esquerdo"],
          ["b", "o pé direito é mais difícil"],
        ],
      },
      en: {
        lines: [
          ["a", "I love the knitted socks I got for Secret Santa"],
          ["b", "I made those!"],
          ["a", "they're both for the left foot, though"],
          ["b", "the right foot is harder"],
        ],
      },
    },
  },
  {
    id: "santa-coupon", trigger: "christmasGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "ganhei um vale no amigo secreto: “lavo a sua louça por uma semana”"],
          ["b", "fui eu que fiz"],
          ["c", "eu também quero um desses"],
          ["b", "só fiz um, e já me arrependi"],
          ["a", "vai ter panqueca no café da manhã. com muita calda"],
        ],
      },
      en: {
        lines: [
          ["a", "I got a coupon for Secret Santa: “I'll do your dishes for a week”"],
          ["b", "that was me"],
          ["c", "I want one of those too"],
          ["b", "I only made one, and I already regret it"],
          ["a", "I'm making pancakes for breakfast. with lots of syrup"],
        ],
      },
    },
  },
  {
    id: "santa-cook", trigger: "christmasGroup", repeat: "once",
    effects: [{ mood: 4 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a minha família ligou no Natal e queria ver todas vocês"],
          ["b", "a minha também! mostrei o cachecol de três pontas"],
          ["c", "a minha avó quer saber quem cozinha pra gente"],
          ["a", "falei que às vezes é {m}"],
          ["c", "{m}, o que eu conto pra ela que você sabe fazer?"],
        ],
        replies: [
          { label: "Macarrão com queijo", after: [["c", "ela disse: “é um começo”"], ["a", "é o melhor elogio que ela já fez"]] },
          { label: "Pedir comida", after: [["b", "isso você faz muito bem"], ["c", "ela vai mandar uma caixa de comida pra cá"]] },
        ],
      },
      en: {
        lines: [
          ["a", "my family called at Christmas and wanted to see all of you"],
          ["b", "mine too! I showed them the scarf with three ends"],
          ["c", "my grandma wants to know who cooks for us"],
          ["a", "I said it's {m} sometimes"],
          ["c", "{m}, what should I tell her you can make?"],
        ],
        replies: [
          { label: "Mac and cheese", after: [["c", "she said, “it's a start”"], ["a", "that's the nicest thing she's ever said"]] },
          { label: "Phone calls to order in", after: [["b", "you're really good at that"], ["c", "she's going to send us a box of food"]] },
        ],
      },
    },
  },
  {
    id: "santa-card", trigger: "christmasGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "{b}, li o cartão que veio com o seu presente de amigo secreto"],
          ["b", "e aí?"],
          ["a", "chorei no “obrigada por dividir o cobertor comigo”"],
          ["b", "então pode devolver o cobertor?"],
          ["a", "não"],
        ],
      },
      en: {
        lines: [
          ["a", "{b}, I read the card that came with your Secret Santa present"],
          ["b", "and?"],
          ["a", "I cried at “thank you for sharing your blanket with me”"],
          ["b", "so can I have the blanket now?"],
          ["a", "no"],
        ],
      },
    },
  },

  /* ---------------- After Seollal (they went on resting or they rehearsed: both are true): the soup and the calls to the families ---------------- */
  {
    id: "seollal-seconds", trigger: "seollalGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "repeti a sopa de Seollal duas vezes"],
          ["b", "eu repeti três"],
          ["a", "a Han Seol foi ver se tinha sobrado um pouco"],
          ["b", "e tinha?"],
          ["a", "só a panela"],
        ],
      },
      en: {
        lines: [
          ["a", "I had two extra bowls of the Seollal soup"],
          ["b", "I had three"],
          ["a", "Han Seol went to see if there was any left"],
          ["b", "was there?"],
          ["a", "just the pot"],
        ],
      },
    },
  },
  {
    id: "seollal-recipe", trigger: "seollalGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "a ligação da minha avó no Seollal durou quarenta minutos"],
          ["b", "ela falou com todo mundo da casa"],
          ["c", "ela até me ensinou uma receita"],
          ["a", "ela nunca me ensinou receita nenhuma"],
          ["c", "ela disse que você queima até o arroz"],
        ],
      },
      en: {
        lines: [
          ["a", "my grandma's call on Seollal lasted forty minutes"],
          ["b", "she talked to everybody in the house"],
          ["c", "she even taught me a recipe"],
          ["a", "she never taught me any recipes"],
          ["c", "she said you even burn the rice"],
        ],
      },
    },
  },
  {
    id: "seollal-sunday", trigger: "seollalGroup", repeat: "once",
    effects: [{ mood: 4 }, { mood: 3, energy: 1 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "senti muita saudade de casa no Seollal"],
          ["b", "eu também. ligar pra família ajudou"],
          ["c", "ajudou ainda mais ligar com vocês do lado"],
          ["a", "a gente podia ligar pra casa todo domingo, juntas"],
          ["b", "{m}, dá pra deixar esse horário livre?"],
        ],
        replies: [
          { label: "Todo domingo, prometo", after: [["a", "já avisei a minha mãe"], ["c", "a minha comprou até um suporte pro celular"]] },
          { label: "Dá, e eu levo o lanche", after: [["c", "as famílias vão gostar de você"], ["b", "a gente também gosta. ainda mais com lanche"]] },
        ],
      },
      en: {
        lines: [
          ["a", "I missed home a lot on Seollal"],
          ["b", "me too. calling my family helped"],
          ["c", "calling them with you all next to me helped even more"],
          ["a", "we could call home every Sunday, all together"],
          ["b", "{m}, can we keep that time free?"],
        ],
        replies: [
          { label: "Every Sunday, promise", after: [["a", "I've already told my mom"], ["c", "mine even bought a phone stand"]] },
          { label: "Yes, and I'll bring food", after: [["c", "our families are going to like you"], ["b", "so do we. even more with food"]] },
        ],
      },
    },
  },
  {
    id: "seollal-yut", trigger: "seollalGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem quer jogar yut comigo? é um jogo de Seollal"],
          ["b", "como joga?"],
          ["a", "joga quatro varetas e anda com as peças. ganha quem der a volta primeiro"],
          ["c", "eu quero! nunca perdi"],
          ["a", "você já jogou?"],
          ["c", "não. por isso nunca perdi"],
        ],
      },
      en: {
        lines: [
          ["a", "who wants to play yut with me? it's a Seollal game"],
          ["b", "how does it work?"],
          ["a", "throw four sticks and move your pieces. first one around the board wins"],
          ["c", "me! I've never lost"],
          ["a", "have you ever played?"],
          ["c", "no. that's why I've never lost"],
        ],
      },
    },
  },

  /* ---------------- After the meeting with the fan club, any hall, any grade. Anybody speaks, also a reserve who watched from the side ---------------- */
  {
    id: "club-arm", trigger: "meetingGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "o meu braço está doendo de tanto acenar no encontro"],
          ["b", "o meu também"],
          ["a", "quando um fã dá tchau, eu não consigo parar primeiro"],
          ["b", "ninguém conseguiu. ficamos dez minutos dando tchau"],
        ],
      },
      en: {
        lines: [
          ["a", "my arm hurts from waving so much at the meeting"],
          ["b", "mine too"],
          ["a", "when a fan waves goodbye, I can't be the first to stop"],
          ["b", "nobody could. we waved goodbye for ten minutes"],
        ],
      },
    },
  },
  {
    id: "club-umbrella", trigger: "meetingGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém do fã-clube esqueceu um guarda-chuva na cadeira"],
          ["b", "tem nome?"],
          ["a", "tem uma etiqueta: “este é da vovó”"],
          ["c", "a vovó veio também!"],
          ["b", "vamos devolver com um autógrafo pra ela"],
        ],
      },
      en: {
        lines: [
          ["a", "someone from the fan club left an umbrella on their seat"],
          ["b", "is there a name on it?"],
          ["a", "there's a tag: “this one is Grandma's”"],
          ["c", "Grandma came too!"],
          ["b", "let's send it back with an autograph for her"],
        ],
      },
    },
  },
  {
    id: "club-favorite", trigger: "meetingGroup", repeat: "once",
    effects: [{ mood: 4 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "a minha parte favorita do encontro foi a carta"],
          ["b", "a minha foi a foto com todo mundo"],
          ["c", "a minha foi o lanche depois"],
          ["a", "{c}!"],
          ["c", "{m}, e a sua parte favorita, qual foi?"],
        ],
        replies: [
          { label: "Ver vocês rindo", after: [["b", "agora eu vou chorar de novo"], ["c", "tá, essa é melhor do que o lanche"]] },
          { label: "O lanche, claro", after: [["c", "EU SABIA"], ["a", "vou contar isso pro fã-clube"]] },
        ],
      },
      en: {
        lines: [
          ["a", "my favorite part of the meeting was the letter"],
          ["b", "mine was the photo with everyone"],
          ["c", "mine was the snacks afterwards"],
          ["a", "{c}!"],
          ["c", "{m}, what was your favorite part?"],
        ],
        replies: [
          { label: "Seeing you laugh", after: [["b", "now I'm going to cry again"], ["c", "okay, that's better than the snacks"]] },
          { label: "The snacks, of course", after: [["c", "I KNEW IT"], ["a", "I'm telling the fan club"]] },
        ],
      },
    },
  },
  {
    id: "club-hours", trigger: "meetingGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "um fã pediu que o próximo encontro dure seis horas"],
          ["b", "seis horas!"],
          ["c", "eu aceito"],
          ["b", "você dormiu antes de a van sair do lugar"],
          ["c", "aceito com uma soneca no meio"],
        ],
      },
      en: {
        lines: [
          ["a", "a fan asked for the next meeting to last six hours"],
          ["b", "six hours!"],
          ["c", "I'm in"],
          ["b", "you fell asleep before the van even moved"],
          ["c", "I'm in, with a nap in the middle"],
        ],
      },
    },
  },

  /* ---------------- The last night of Fase 2: the official photo and the invitation to make a mini album. Anybody speaks, also a reserve ---------------- */
  {
    id: "album-thirteen", trigger: "phase2Group", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "vai ter mini álbum!"],
          ["b", "eu sei. você já falou isso doze vezes"],
          ["a", "VAI TER MINI ÁLBUM!"],
          ["b", "treze"],
        ],
      },
      en: {
        lines: [
          ["a", "there's going to be a mini album!"],
          ["b", "I know. you've said that twelve times"],
          ["a", "THERE'S GOING TO BE A MINI ALBUM!"],
          ["b", "thirteen"],
        ],
      },
    },
  },
  {
    id: "album-name", trigger: "phase2Group", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "que nome a gente dá pro mini álbum?"],
          ["b", "“Dolores”, igual à nossa caixa de som velha"],
          ["c", "“De novo, do começo”, igual a todos os ensaios"],
          ["a", "“Quem comeu o bolo?”"],
          ["b", "esse eu comprava"],
        ],
      },
      en: {
        lines: [
          ["a", "what should we call the mini album?"],
          ["b", "“Dolores,” like our old speaker"],
          ["c", "“From the Top,” like every rehearsal"],
          ["a", "“Who Ate the Cake?”"],
          ["b", "I'd buy that one"],
        ],
      },
    },
  },
  {
    id: "album-floor", trigger: "phase2Group", repeat: "once",
    effects: [{ mood: 4 }, { mood: 4 }],
    text: {
      "pt-BR": {
        lines: [
          ["a", "quando a agência abriu, só uma sala deste prédio funcionava"],
          ["b", "e o piso fazia barulho"],
          ["c", "o piso ainda faz barulho"],
          ["a", "mas agora tem a foto oficial na parede"],
          ["b", "{m}, do que você mais lembra desse começo?"],
        ],
        replies: [
          { label: "Da primeira audição", after: [["a", "na minha audição eu errei o meu próprio nome"], ["c", "e entrou mesmo assim. que bom"]] },
          { label: "Do piso barulhento", after: [["c", "viu? ninguém conserta esse piso"], ["b", "ele faz parte da equipe"]] },
        ],
      },
      en: {
        lines: [
          ["a", "when the agency opened, only one room in this building worked"],
          ["b", "and the floor creaked"],
          ["c", "the floor still creaks"],
          ["a", "but now there's an official photo on the wall"],
          ["b", "{m}, what do you remember most from those days?"],
        ],
        replies: [
          { label: "The first audition", after: [["a", "at my audition I got my own name wrong"], ["c", "and you still got in. I'm glad"]] },
          { label: "The creaky floor", after: [["c", "see? nobody touches that floor"], ["b", "it's part of the team"]] },
        ],
      },
    },
  },
  {
    id: "album-allergy", trigger: "phase2Group", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "vi a Han Seol chorando na hora da foto oficial"],
          ["b", "ela disse que era alergia"],
          ["c", "alergia a quê?"],
          ["b", "ela não soube responder"],
          ["a", "levei um lenço. ela pediu mais dois"],
        ],
      },
      en: {
        lines: [
          ["a", "I saw Han Seol crying when they took the official photo"],
          ["b", "she said it was allergies"],
          ["c", "allergic to what?"],
          ["b", "she couldn't say"],
          ["a", "I brought her a tissue. she asked for two more"],
        ],
      },
    },
  },
  /* ---------------- Our group and BABYMONSTER ---------------- */
  {
    id: "theirs-five", trigger: "lineupNewsGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem mais achou que iam ser só cinco no BABYMONSTER?"],
          ["b", "eu! quase desliguei a TV"],
          ["a", "aí falaram que eram as sete e eu caí do sofá"],
          ["b", "caiu mesmo. eu vi"],
        ],
      },
      en: {
        lines: [
          ["a", "who else thought BABYMONSTER was going to be only five?"],
          ["b", "me! I almost turned off the TV"],
          ["a", "then they said all seven and I fell off the couch"],
          ["b", "you really did. I saw it"],
        ],
      },
    },
  },
  {
    id: "theirs-count", trigger: "lineupNewsGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "contei para a minha mãe que as sete do BABYMONSTER vão estrear"],
          ["b", "o que ela disse?"],
          ["a", "perguntou se eu já jantei"],
          ["b", "e já?"],
          ["a", "não. ela sempre sabe"],
        ],
      },
      en: {
        lines: [
          ["a", "I told my mom that all seven of BABYMONSTER are going to debut"],
          ["b", "what did she say?"],
          ["a", "she asked if I've had dinner"],
          ["b", "have you?"],
          ["a", "no. she always knows"],
        ],
      },
    },
  },
  {
    id: "cover-stuck", trigger: "coverGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "o refrão de “BATTER UP” não sai da minha cabeça"],
          ["b", "da minha também não"],
          ["a", "dancei na fila do mercado sem perceber"],
          ["b", "por isso a moça do caixa bateu palma?"],
          ["a", "achei que era para outra pessoa!"],
        ],
      },
      en: {
        lines: [
          ["a", "I can't get the “BATTER UP” chorus out of my head"],
          ["b", "me neither"],
          ["a", "I danced in line at the grocery store without noticing"],
          ["b", "is that why the cashier clapped?"],
          ["a", "I thought it was for somebody else!"],
        ],
      },
    },
  },
  {
    id: "cover-knee", trigger: "coverGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "quem deixou o rolo de papel na sala de ensaio?"],
          ["b", "é o meu taco de beisebol, para a dança de “BATTER UP”"],
          ["a", "tem o seu nome escrito nele"],
          ["b", "claro. taco de verdade tem nome"],
        ],
      },
      en: {
        lines: [
          ["a", "who left a paper roll in the practice room?"],
          ["b", "that's my baseball bat, for the “BATTER UP” dance"],
          ["a", "it has your name on it"],
          ["b", "of course. real bats have names"],
        ],
      },
    },
  },
  {
    id: "ballad-loop", trigger: "balladGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "alguém mais está ouvindo “Stuck In The Middle” antes de dormir?"],
          ["b", "eu. toda noite desta semana"],
          ["a", "dá para cantar baixinho sem acordar ninguém"],
          ["b", "dá para ouvir você do outro quarto, mas pode continuar"],
        ],
      },
      en: {
        lines: [
          ["a", "is anyone else listening to “Stuck In The Middle” before bed?"],
          ["b", "me. every night this week"],
          ["a", "you can sing it softly without waking anybody up"],
          ["b", "I can hear you from the other room, but please go on"],
        ],
      },
    },
  },
  {
    id: "ballad-range", trigger: "balladGroup", repeat: "once",
    text: {
      "pt-BR": {
        lines: [
          ["a", "descobri uma coisa: balada é mais difícil do que parece"],
          ["b", "por quê?"],
          ["a", "na música agitada, a dança esconde o erro"],
          ["b", "e na balada?"],
          ["a", "na balada o erro fica ali, sentado do seu lado"],
        ],
      },
      en: {
        lines: [
          ["a", "I found something out: ballads are harder than they look"],
          ["b", "why?"],
          ["a", "in an upbeat song, the dance hides your mistakes"],
          ["b", "and in a ballad?"],
          ["a", "in a ballad the mistake just sits there next to you"],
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
