import type { Locale } from "@/lib/i18n/config";

import { EXTRA_EN, EXTRA_PT } from "./events-extra";
import type { Phase0EventId } from "./phase0";

/**
 * Event texts: the situation, the two choices (with their real gains and costs) and a short
 * follow-up scene for each choice. "t" is the trainee in the event, "o" the second one (solo).
 */
export type Who = "t" | "o" | "mentor" | "rival" | "narrator";
export type Beat = [Who, string];

type EventText = {
  title: string;
  body: (n: string, o: string) => string;
  a: (n: string) => string;
  ah: string;
  b: string;
  bh: string;
  ra: (n: string, o: string) => Beat[];
  rb: (n: string, o: string) => Beat[];
};

const pt: Record<Phase0EventId, EventText> = {
  homesick: {
    title: "Saudade de casa",
    body: (n) => `${n} passou a noite olhando fotos da família. Ela tenta disfarçar, mas os olhos estão inchados.`,
    a: () => "Dar uma folga para ela ligar para casa",
    ah: "+25 humor, +20 energia · perde o treino de hoje",
    b: "Conversar e seguir com o treino",
    bh: "+1 no treino atual, −5 energia · −4 humor (Esforçada: +4)",
    ra: (n) => [
      ["narrator", `${n} passa a tarde no telefone com a mãe, rindo e chorando ao mesmo tempo.`],
      ["t", "Obrigada. Eu precisava ouvir a voz dela. Amanhã eu volto com tudo!"],
      ["mentor", "Um dia parada não mata ninguém. Uma trainee triste por um mês, sim."],
    ],
    rb: (n) => [
      ["t", "Tá bom... eu sei que não dá pra parar agora."],
      ["narrator", `${n} volta para a sala de ensaio. Ela acerta o passo, mas sem sorrir.`],
      ["mentor", "Ela foi forte hoje. Só não deixe isso virar rotina."],
    ],
  },
  solo: {
    title: "Disputa pelo solo",
    body: (n, o) => `${n} e ${o} querem a mesma parte solo do cover que estão ensaiando. O clima na sala ficou pesado.`,
    a: (n) => `Dar o solo para ${n}`,
    ah: "Ela ganha +15 humor e +1 vocal · a outra perde 12 de humor",
    b: "Fazer um teste justo entre as duas",
    bh: "As duas ganham +1,5 vocal e dança · −12 energia e −2 humor cada",
    ra: (n, o) => [
      ["t", "Sério?! Eu não vou te decepcionar!"],
      ["o", "...Tudo bem. Da próxima vez eu canto melhor que ela."],
      ["mentor", `Fique de olho na ${o}. Ela vai treinar dobrado para provar alguma coisa.`],
    ],
    rb: (n, o) => [
      ["narrator", `As duas cantam a parte três vezes cada uma. Ninguém quer perder.`],
      ["o", "Ufa... ela foi bem. Mas eu também."],
      ["t", `Valeu, ${o}. Acho que nós duas melhoramos hoje.`],
    ],
  },
  cover: {
    title: "Pedido de cover",
    body: (n) => `${n} quer gravar um cover para as redes da agência. "Prometo que fica bom!"`,
    a: () => "Liberar e pagar a gravação (₩1 mi)",
    ah: "+fãs (Estrela nata: o dobro), +10 humor, +0,5 carisma · −₩1 mi, −12 energia",
    b: "Agora não",
    bh: "Economiza e ela descansa (+10 energia) · −8 humor",
    ra: (n) => [
      ["narrator", `O vídeo sai na sexta à noite. Os comentários chegam mais rápido do que ${n} consegue ler.`],
      ["t", "Olha isso! Tem gente pedindo a versão completa!"],
      ["mentor", "Ela está exausta, mas feliz. Às vezes vale o investimento."],
    ],
    rb: (n) => [
      ["t", "Tá... eu entendo. Fica pra próxima."],
      ["narrator", `${n} vai dormir cedo pela primeira vez na semana. Mas dá para ver que ficou chateada.`],
    ],
  },
  cold: {
    title: "Resfriado",
    body: (n) => `${n} chegou espirrando e com a voz rouca.`,
    a: () => "Levar ao médico (₩0,5 mi) e mandar descansar",
    ah: "+30 energia · −₩0,5 mi, perde o treino de hoje",
    b: "Ela insiste em treinar",
    bh: "+1 no treino atual · −20 energia, −4 humor (Competitiva: +8)",
    ra: (n) => [
      ["narrator", `O médico receita repouso e chá de gengibre. ${n} dorme a tarde inteira.`],
      ["t", "Desculpa dar trabalho... amanhã já tô melhor."],
    ],
    rb: (n) => [
      ["t", "Eu tô bem! É só um resfriadinho!"],
      ["narrator", `${n} termina o ensaio pálida e com a voz falhando.`],
      ["mentor", "Garra ela tem. Juízo, ainda não. Fique de olho na energia dela."],
    ],
  },
  birthday: {
    title: "Aniversário!",
    body: (n) => `Hoje é aniversário da ${n}. As outras trainees estão cochichando pelos corredores.`,
    a: () => "Festa para todo mundo (₩2 mi)",
    ah: "+12 humor para todas · −₩2 mi, −8 energia para todas (dormiram tarde)",
    b: "Um bolinho simples (₩0,1 mi)",
    bh: "+15 humor para ela · as outras −2 humor (queriam festa)",
    ra: () => [
      ["narrator", "Balões, frango, karaokê até meia-noite. O vizinho reclama do barulho."],
      ["t", "Essa é a melhor família que eu já tive. Sério."],
      ["mentor", "Amanhã ninguém vai acordar cedo. Mas valeu a pena."],
    ],
    rb: (n) => [
      ["narrator", `Uma vela num bolinho de morango. ${n} faz um pedido de olhos fechados.`],
      ["t", "É pequeno, mas eu adorei. Obrigada!"],
    ],
  },
  scout: {
    title: "Olheiro na rua",
    body: (n) => `Um produtor de moda viu ${n} na rua e quer fazer umas fotos hoje mesmo.`,
    a: () => "Aceitar as fotos",
    ah: "+₩3 mi, +30 fãs, +1 visual · −15 energia, perde o treino de hoje",
    b: "Recusar e manter o foco no treino",
    bh: "+0,8 no treino atual, +5 energia · −5 humor",
    ra: (n) => [
      ["narrator", `Quatro horas de fotos num estúdio em Seongsu. ${n} volta com os pés doendo e um sorriso enorme.`],
      ["t", "Ele disse que eu tenho 'cara de capa'! Será que é verdade?"],
    ],
    rb: (n) => [
      ["t", "Eu sei que o treino vem primeiro... mas era uma chance."],
      ["mentor", `Ela vai lembrar disso. Mostre para a ${n} que o foco vai valer a pena.`],
    ],
  },
  lateNight: {
    title: "Treino escondido",
    body: (n) => `Você encontrou ${n} treinando sozinha às 2 da manhã.`,
    a: () => "Elogiar o esforço",
    ah: "+2,5 no ponto mais fraco, +6 humor · −15 energia",
    b: "Mandar dormir",
    bh: "+15 energia · −3 humor (ela queria ser vista)",
    ra: (n) => [
      ["t", "Você viu? Eu finalmente acertei aquela parte!"],
      ["narrator", `${n} treina mais meia hora, radiante. Amanhã vai ser um dia longo.`],
    ],
    rb: (n) => [
      ["t", "Mas eu tava quase acertando..."],
      ["narrator", `${n} apaga a luz da sala, meio emburrada. Pelo menos vai dormir.`],
      ["mentor", "Descanso também é treino. Ela vai entender com o tempo."],
    ],
  },
  chicken: {
    title: "Frango à meia-noite",
    body: (n) => `${n} e as outras pediram frango frito escondido à meia-noite e foram pegas no flagra.`,
    a: () => "Sentar e comer junto (₩0,3 mi)",
    ah: "+8 humor para todas · −₩0,3 mi, −0,5 visual para todas (dormiram tarde)",
    b: "Lembrar das regras da casa",
    bh: "+0,5 visual e +5 energia para todas (cama cedo) · −5 humor para todas",
    ra: () => [
      ["narrator", "Você pega uma coxa e senta no chão com elas. Por um segundo, todo mundo trava."],
      ["t", "Espera... você não vai brigar com a gente?"],
      ["narrator", "Ninguém dorme antes da uma. Mas ninguém esquece essa noite."],
    ],
    rb: (n) => [
      ["t", "Desculpa... a gente tava com muita fome."],
      ["narrator", `A caixa vai para a geladeira, para o almoço de amanhã. ${n} e as outras sobem em silêncio.`],
      ["mentor", "Regra é regra. Só não esqueça que elas são adolescentes."],
    ],
  },
  fanLetter: {
    title: "Primeira carta de fã",
    body: (n) => `Chegou uma carta escrita à mão para ${n}! Ela leu três vezes seguidas.`,
    a: () => "Guardar num quadro na sala de descanso",
    ah: "+18 humor, +1 carisma",
    b: "Responder a carta nas redes",
    bh: "+25 fãs, +8 humor · −8 energia (passou a noite respondendo)",
    ra: () => [
      ["narrator", `A carta ganha uma moldura rosa na parede da sala de descanso.`],
      ["t", "Toda vez que eu cansar, eu vou olhar pra ela."],
    ],
    rb: (n) => [
      ["narrator", `${n} grava um vídeo agradecendo. Outros fãs começam a mandar mensagens também.`],
      ["t", "Eu respondi todo mundo! ...Acho que dormi umas três horas."],
    ],
  },
  vanta: {
    title: "Proposta da Vanta",
    body: (n) => `Baek Jinho, diretor da Vanta Entertainment, oferece ₩60 milhões pelo contrato de ${n}. "Pense no futuro dela. E no seu caixa."`,
    a: () => "Vender o contrato (+₩60 mi)",
    ah: "+₩60 mi · ela vai embora e as outras perdem 12 de humor",
    b: "Recusar. Ela fica com a gente",
    bh: "+25 humor para ela, +6 para as outras, +3 fama · a Vanta tira sua melhor proposta de trabalho",
    ra: (n) => [
      ["rival", "Decisão inteligente. Ela vai brilhar... com o nosso logo no figurino."],
      ["narrator", `${n} arruma as malas em silêncio. Ninguém sabe o que dizer na despedida.`],
      ["mentor", "O caixa respira. Mas as meninas viram que qualquer uma pode ser vendida. Reconquiste a confiança delas."],
    ],
    rb: () => [
      ["rival", "Você vai se arrepender. Uma agência desse tamanho não aguenta um inverno."],
      ["rival", "Vou garantir que nenhum cliente bom bata na sua porta. Até mais."],
      ["t", "Você... recusou aquele dinheiro todo por mim? Eu não vou esquecer isso."],
      ["mentor", "Ele já ligou para um dos nossos clientes. Vamos ter que trabalhar dobrado. Mas o grupo está mais unido do que nunca."],
    ],
  },
};

const en: Record<Phase0EventId, EventText> = {
  homesick: {
    title: "Homesick",
    body: (n) => `${n} spent the night looking at family photos. She tries to hide it, but her eyes are puffy.`,
    a: () => "Give her time off to call home",
    ah: "+25 mood, +20 energy · loses today's training",
    b: "Talk it through and keep training",
    bh: "+1 in current training, −5 energy · −4 mood (Hardworking: +4)",
    ra: (n) => [
      ["narrator", `${n} spends the afternoon on the phone with her mom, laughing and crying at the same time.`],
      ["t", "Thank you. I needed to hear her voice. Tomorrow I'm back at full speed!"],
      ["mentor", "One day off never hurt anyone. A sad trainee for a month does."],
    ],
    rb: (n) => [
      ["t", "Okay... I know we can't stop now."],
      ["narrator", `${n} goes back to the practice room. She hits every step, but without a smile.`],
      ["mentor", "She was strong today. Just don't let it become a habit."],
    ],
  },
  solo: {
    title: "Battle for the solo",
    body: (n, o) => `${n} and ${o} both want the same solo part in the cover they're rehearsing. The room got tense.`,
    a: (n) => `Give the solo to ${n}`,
    ah: "She gets +15 mood and +1 vocal · the other loses 12 mood",
    b: "Hold a fair test between them",
    bh: "Both get +1.5 vocal and dance · −12 energy and −2 mood each",
    ra: (n, o) => [
      ["t", "Really?! I won't let you down!"],
      ["o", "...Fine. Next time I'll sing it better than her."],
      ["mentor", `Keep an eye on ${o}. She'll train twice as hard to prove something.`],
    ],
    rb: (n, o) => [
      ["narrator", "They each sing the part three times. Nobody wants to lose."],
      ["o", "Phew... she was good. But so was I."],
      ["t", `Thanks, ${o}. I think we both got better today.`],
    ],
  },
  cover: {
    title: "Cover request",
    body: (n) => `${n} wants to record a cover for the agency's socials. "I promise it'll be good!"`,
    a: () => "Allow it and pay for the recording (₩1M)",
    ah: "+fans (Natural star: double), +10 mood, +0.5 charisma · −₩1M, −12 energy",
    b: "Not now",
    bh: "Saves money and she rests (+10 energy) · −8 mood",
    ra: (n) => [
      ["narrator", `The video goes up on Friday night. Comments pour in faster than ${n} can read them.`],
      ["t", "Look at this! People are asking for the full version!"],
      ["mentor", "She's exhausted, but happy. Sometimes it's worth the investment."],
    ],
    rb: (n) => [
      ["t", "Okay... I get it. Maybe next time."],
      ["narrator", `${n} goes to bed early for the first time this week. But you can tell she's upset.`],
    ],
  },
  cold: {
    title: "A cold",
    body: (n) => `${n} came in sneezing with a hoarse voice.`,
    a: () => "Take her to the doctor (₩0.5M) and let her rest",
    ah: "+30 energy · −₩0.5M, loses today's training",
    b: "She insists on training",
    bh: "+1 in current training · −20 energy, −4 mood (Competitive: +8)",
    ra: (n) => [
      ["narrator", `The doctor prescribes rest and ginger tea. ${n} sleeps all afternoon.`],
      ["t", "Sorry for the trouble... I'll be better tomorrow."],
    ],
    rb: (n) => [
      ["t", "I'm fine! It's just a little cold!"],
      ["narrator", `${n} finishes practice pale, her voice cracking.`],
      ["mentor", "She has grit. Common sense, not yet. Watch her energy."],
    ],
  },
  birthday: {
    title: "Birthday!",
    body: (n) => `It's ${n}'s birthday. The other trainees are whispering in the halls.`,
    a: () => "Party for everyone (₩2M)",
    ah: "+12 mood for all · −₩2M, −8 energy for all (late night)",
    b: "A simple cake (₩0.1M)",
    bh: "+15 mood for her · the others −2 mood (they wanted a party)",
    ra: () => [
      ["narrator", "Balloons, chicken, karaoke until midnight. The neighbor complains about the noise."],
      ["t", "This is the best family I've ever had. Seriously."],
      ["mentor", "Nobody's waking up early tomorrow. But it was worth it."],
    ],
    rb: (n) => [
      ["narrator", `One candle on a strawberry cake. ${n} makes a wish with her eyes closed.`],
      ["t", "It's small, but I loved it. Thank you!"],
    ],
  },
  scout: {
    title: "Street scout",
    body: (n) => `A fashion producer saw ${n} on the street and wants a photoshoot today.`,
    a: () => "Accept the photoshoot",
    ah: "+₩3M, +30 fans, +1 visual · −15 energy, loses today's training",
    b: "Decline and stay focused",
    bh: "+0.8 in current training, +5 energy · −5 mood",
    ra: (n) => [
      ["narrator", `Four hours of photos at a studio in Seongsu. ${n} comes back with sore feet and a huge smile.`],
      ["t", "He said I have a 'cover face'! Do you think it's true?"],
    ],
    rb: (n) => [
      ["t", "I know training comes first... but it was a chance."],
      ["mentor", `She'll remember this. Show ${n} that the focus will pay off.`],
    ],
  },
  lateNight: {
    title: "Secret practice",
    body: (n) => `You found ${n} training alone at 2 a.m.`,
    a: () => "Praise her effort",
    ah: "+2.5 in her weakest stat, +6 mood · −15 energy",
    b: "Send her to bed",
    bh: "+15 energy · −3 mood (she wanted to be noticed)",
    ra: (n) => [
      ["t", "Did you see? I finally nailed that part!"],
      ["narrator", `${n} trains another half hour, glowing. Tomorrow will be a long day.`],
    ],
    rb: (n) => [
      ["t", "But I was almost getting it..."],
      ["narrator", `${n} switches off the lights, a little sulky. At least she'll sleep.`],
      ["mentor", "Rest is training too. She'll understand in time."],
    ],
  },
  chicken: {
    title: "Midnight chicken",
    body: (n) => `${n} and the others secretly ordered fried chicken at midnight and got caught.`,
    a: () => "Sit down and eat with them (₩0.3M)",
    ah: "+8 mood for all · −₩0.3M, −0.5 visual for all (late night)",
    b: "Remind them of the house rules",
    bh: "+0.5 visual and +5 energy for all (early night) · −5 mood for all",
    ra: () => [
      ["narrator", "You grab a drumstick and sit on the floor with them. For a second, everyone freezes."],
      ["t", "Wait... you're not going to scold us?"],
      ["narrator", "Nobody sleeps before one. But nobody forgets that night."],
    ],
    rb: (n) => [
      ["t", "Sorry... we were really hungry."],
      ["narrator", `The box goes in the fridge for tomorrow's lunch. ${n} and the others go upstairs in silence.`],
      ["mentor", "Rules are rules. Just don't forget they're teenagers."],
    ],
  },
  fanLetter: {
    title: "First fan letter",
    body: (n) => `A handwritten letter arrived for ${n}! She read it three times in a row.`,
    a: () => "Frame it in the lounge",
    ah: "+18 mood, +1 charisma",
    b: "Answer it on social media",
    bh: "+25 fans, +8 mood · −8 energy (up all night replying)",
    ra: () => [
      ["narrator", "The letter gets a pink frame on the lounge wall."],
      ["t", "Every time I'm tired, I'll look at it."],
    ],
    rb: (n) => [
      ["narrator", `${n} records a thank-you video. Other fans start sending messages too.`],
      ["t", "I answered everyone! ...I think I slept three hours."],
    ],
  },
  vanta: {
    title: "Vanta's offer",
    body: (n) => `Baek Jinho, director of Vanta Entertainment, offers ₩60 million for ${n}'s contract. "Think about her future. And your cash."`,
    a: () => "Sell the contract (+₩60M)",
    ah: "+₩60M · she leaves and the others lose 12 mood",
    b: "Refuse. She stays with us",
    bh: "+25 mood for her, +6 for the others, +3 fame · Vanta takes away your best job offer",
    ra: (n) => [
      ["rival", "Smart decision. She'll shine... with our logo on her outfit."],
      ["narrator", `${n} packs her bags in silence. Nobody knows what to say at the goodbye.`],
      ["mentor", "The cash can breathe. But the girls saw that any of them can be sold. Win back their trust."],
    ],
    rb: () => [
      ["rival", "You'll regret this. An agency this size won't survive a winter."],
      ["rival", "I'll make sure no good client knocks on your door. See you around."],
      ["t", "You... turned down all that money for me? I'll never forget this."],
      ["mentor", "He already called one of our clients. We'll have to work twice as hard. But the group is closer than ever."],
    ],
  },
};

export function getEventCopy(locale: Locale) {
  return locale === "pt-BR" ? pt : en;
}

/** Every follow-up version for one choice: the original plus the extra ones, names filled in. */
export function getFollowUps(locale: Locale, id: Phase0EventId, choice: 0 | 1, n: string, o: string): Beat[][] {
  const base = getEventCopy(locale)[id];
  const first = (choice === 0 ? base.ra : base.rb)(n, o);
  const extra = (locale === "pt-BR" ? EXTRA_PT : EXTRA_EN)[id]?.[choice] ?? [];
  const fill = (s: string) => s.replaceAll("{n}", n).replaceAll("{o}", o);
  return [first, ...extra.map((v) => v.map(([who, line]) => [who, fill(line)] as Beat))];
}
