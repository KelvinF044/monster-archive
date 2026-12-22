import type { Locale } from "@/lib/i18n/config";

import type { StaffId } from "./facilities-copy";
import type { SceneLine } from "./phase1-scenes";

/**
 * Package P2: Vanta Entertainment tries to take someone from the new team (GameState.poach). The
 * teacher has a scene of its own (teacherOffer in phase1-scenes.ts); this one is for the 8 people
 * of STAFF_CANDIDATES.
 *
 * How to play it:
 *   1. one version of `openings`;
 *   2. the person speaks: ["staff", personal[staffId]];
 *   3. the four buttons, in the order of POACH_CHOICES (label + hint);
 *   4. one version of `after[result]`. "talk" has two results: talkStays or talkLeaves.
 * Vanta may call twice, so rotate the versions (nextVariant in phase0.ts).
 * When the person leaves (talkLeaves, letGo) their own goodbye fits as a last line:
 * getFacilitiesCopy(locale).staff.people[id].bye.
 *
 * Speakers: "staff" is the person Vanta wants (name in STAFF_CANDIDATES), besides "narrator",
 * "mentor" (Han Seol) and "rival" (Baek Jinho). No trainee speaks, so nobody has to be picked.
 *
 * Placeholders, all filled by fillPoach: {name} the person, {salary} the monthly salary today,
 * {extra} what the raise adds per month, {fame} the fame of letting go. The only number written
 * here is the raise of 20%. Lines are shared by men and women, so in PT nothing agrees with {name}.
 * Limits: labels up to 24 characters, hints up to 110, lines up to 140.
 */

export const POACH_CHOICES = ["raise", "bonus", "talk", "letGo"] as const;
export type PoachChoice = (typeof POACH_CHOICES)[number];
/** What happened: "talk" can go either way. */
export const POACH_RESULTS = ["raise", "bonus", "talkStays", "talkLeaves", "letGo"] as const;
export type PoachResult = (typeof POACH_RESULTS)[number];

type Three<T> = [T, T, T];
type Five<T> = [T, T, T, T, T];

export type PoachCopy = {
  title: string;
  openings: Three<SceneLine[]>;
  /** Said by the person ("staff") after the opening, in their own way. */
  personal: Record<StaffId, string>;
  choices: Record<PoachChoice, { label: string; hint: string }>;
  /** Next to the bonus when the cash is not enough for it. */
  noMoney: string;
  after: Record<PoachResult, Five<SceneLine[]>>;
};

const pt: PoachCopy = {
  title: "Um convite da Vanta",
  openings: [
    [
      ["narrator", "Um envelope preto na recepção, com lacre de cera e tudo. É da Vanta, para {name}."],
      ["rival", "É só um convite para um café. O café vem com um salário, mas é um ótimo café."],
      ["mentor", "O Baek não gasta lacre com qualquer pessoa. É um elogio. Daqueles que dão trabalho."],
    ],
    [
      ["narrator", "O carro preto estaciona na porta. Baek Jinho desce com dois cafés. Nenhum é para você."],
      ["rival", "Vim ver {name}. Admiro quem faz tanto com tão pouco. Imagine com muito."],
      ["mentor", "Ele elogia e cutuca na mesma frase. É um talento, tenho que admitir."],
    ],
    [
      ["narrator", "O telefone fixo do escritório toca. Só uma pessoa no mundo ainda liga para ele: Baek Jinho."],
      ["rival", "Quero levar {name} para a Vanta e achei elegante avisar antes. Pode ficar com a cadeira."],
      ["mentor", "Ele liga antes só pra ouvir o susto. Não dá esse gosto pra ele."],
    ],
  ],
  personal: {
    "tak-eunbyul": "O piso deles esquenta o pé! Só que lá os passos têm número. Número! Quem é que dança o “passo 14”?",
    "kwak-junseong": "Ofereceram oito salas só minhas. Eu fiz “hum”. Acharam que era um sim.",
    "noh-haejin": "O estúdio deles é um sonho. Mas o elevador não faz barulho nenhum. O que eu vou gravar lá?",
    "gil-dongpil": "A proposta deles está na versão 3. E está boa. Eu nunca consegui isso na versão 3.",
    "heo-miran": "Lá a roupa chega nova, na caixa, sem história nenhuma. Já o salário não tem um furo sequer.",
    "ham-jiwook": "O cartão deles é de um preto lindo, eu admito. Mas lá escolhem a cor de cada uma por votação. Votação!",
    "do-yeram": "Eles têm dois milhões de seguidores e nenhum gato. Nenhum! Mas pagam o veterinário do meu.",
    "wi-danbi": "Fiz uma planilha de prós e contras. Às 19h10 deu empate. Esperei até as 19h12. Continua empatado.",
  },
  choices: {
    raise: { label: "Dar um aumento", hint: "{name} fica, e a Vanta desiste · salário +20% para sempre (+{extra} por mês)" },
    bonus: { label: "Pagar um bônus", hint: "{name} fica · −{salary} agora, e a Vanta pode ligar de novo" },
    talk: { label: "Conversar", hint: "De graça, e tempo de casa e harmonia ajudam · se falhar, {name} sai e a Vanta não paga nada" },
    letGo: { label: "Deixar ir", hint: "A Vanta paga {salary}, +{fame} de fama · {name} sai de vez e a vaga fica aberta" },
  },
  noMoney: "Falta caixa para o bônus.",
  after: {
    raise: [
      [
        ["narrator", "{name} lê o papel, lê de novo e pede uma caneta."],
        ["staff", "Fico. E não é só pelo número. Tá, é um pouquinho pelo número."],
      ],
      [
        ["rival", "Um aumento. Que gesto bonito. E que gesto mensal."],
        ["mentor", "Na parte do mensal ele tem razão. Vamos cuidar do caixa."],
      ],
      [
        ["staff", "Já respondi pra Vanta. Usei a palavra “gentilmente” quatro vezes."],
        ["narrator", "A resposta chega em um minuto: “Gentilmente anotado. B. J.”"],
      ],
      [
        ["mentor", "Gente boa custa caro. Ficar sem gente boa custa mais."],
        ["staff", "Posso emoldurar essa frase?"],
        ["narrator", "Antes do almoço, já está na parede."],
      ],
      [
        ["narrator", "{name} comemora pagando o lanche de todo mundo. O aumento do mês acaba na sobremesa."],
        ["staff", "Valeu cada pãozinho."],
      ],
    ],
    bonus: [
      [
        ["staff", "Combinado. Eu fico."],
        ["narrator", "O cartão da Vanta não vai para o lixo. Vai para a gaveta."],
        ["mentor", "Eu vi a gaveta."],
      ],
      [
        ["rival", "Um bônus. Elegante. Volto a ligar quando ele acabar."],
        ["mentor", "E liga mesmo. Esse homem usa agenda de papel."],
      ],
      [
        ["narrator", "{name} confere o depósito, respira fundo e volta para o trabalho."],
        ["staff", "Eu ia voltar de qualquer jeito. Só voltei mais rápido."],
      ],
      [
        ["staff", "Comprei uma cadeira boa. Se é pra ficar, que seja com conforto."],
        ["narrator", "Até sexta, a agência inteira já sentou nela. O gato da padaria também."],
      ],
      [
        ["mentor", "O bônus resolve hoje. Amanhã, a gente tem que merecer de novo."],
        ["staff", "Vocês começaram bem. Tinha bolo na minha mesa."],
        ["narrator", "Tinha. Até agora ninguém confessou."],
      ],
    ],
    talkStays: [
      [
        ["narrator", "Duas horas e três chás depois, a conversa já é sobre a semana que vem."],
        ["staff", "Olha só. Acho que eu fico."],
      ],
      [
        ["staff", "Sabe o que a Vanta esqueceu de perguntar? Se eu gosto daqui."],
        ["mentor", "E gosta?"],
        ["staff", "Gosto. Poxa, eu gosto muito."],
      ],
      [
        ["narrator", "No meio da conversa, dá pra ouvir as meninas ensaiando do outro lado da parede."],
        ["staff", "Mês passado elas não faziam isso. Tá bom. Eu fico pra ver aonde isso vai dar."],
      ],
      [
        ["rival", "Perdi para uma conversa? Preciso melhorar as minhas."],
        ["mentor", "O segredo é ouvir. E o chá."],
      ],
      [
        ["staff", "Eu já queria ficar. Só precisava ouvir que faço falta."],
        ["narrator", "Atrás da porta, alguém funga. É a Han Seol."],
        ["mentor", "Eu estava só passando."],
      ],
    ],
    talkLeaves: [
      [
        ["staff", "Foi a melhor conversa que eu já tive aqui. E mesmo assim eu vou."],
        ["mentor", "Ninguém precisa pedir desculpa por crescer. Só liga de vez em quando."],
      ],
      [
        ["narrator", "{name} ouve tudo, concorda com quase tudo e fecha a última caixa com fita."],
        ["staff", "Eu preciso tentar. E vocês entendem isso melhor do que ninguém."],
      ],
      [
        ["rival", "Nada pessoal. Mandei flores."],
        ["narrator", "As flores são lindas. Que raiva."],
        ["mentor", "Põe na água. A culpa não é delas."],
      ],
      [
        ["staff", "Deixei uma lista com tudo o que ninguém pode mexer."],
        ["narrator", "A lista tem um item só: “Podem mexer”."],
      ],
      [
        ["narrator", "A conversa não mudou a decisão. Mudou a despedida: ninguém sai daqui sem abraço."],
        ["mentor", "Às vezes a gente faz tudo certo e a pessoa vai. Amanhã tem ensaio."],
      ],
    ],
    letGo: [
      [
        ["rival", "O valor já está na sua conta. É um prazer negociar com quem tem bom olho para gente."],
        ["mentor", "Foi um elogio. Vou ficar brava só até o jantar."],
      ],
      [
        ["staff", "Valeu por facilitar. Vou falar bem daqui em todo lugar."],
        ["mentor", "Isso vale mais do que o cheque. Quase."],
      ],
      [
        ["narrator", "A notícia corre pelo bairro: a Vanta veio buscar gente AQUI."],
        ["mentor", "Viramos referência. Do jeito mais caro, mas viramos."],
      ],
      [
        ["narrator", "As meninas fazem um cartão gigante. {name} precisa dobrar em quatro pra caber na mala."],
        ["staff", "Esse vai pra parede da sala nova. Bem na frente do Baek."],
      ],
      [
        ["narrator", "{name} sai, e a cadeira ainda gira um pouquinho. Ninguém tem pressa de parar."],
        ["mentor", "Cadeira vazia é lugar pra alguém chegar. Amanhã a gente procura."],
      ],
    ],
  },
};

const en: PoachCopy = {
  title: "An invitation from Vanta",
  openings: [
    [
      ["narrator", "A black envelope at the front desk, wax seal and all. It's from Vanta, for {name}."],
      ["rival", "It's just an invitation to coffee. The coffee comes with a salary, but it's excellent coffee."],
      ["mentor", "Baek doesn't waste wax on just anyone. It's a compliment. The kind that means trouble."],
    ],
    [
      ["narrator", "The black car stops at the door. Baek Jinho gets out with two coffees. Neither one is for you."],
      ["rival", "I'm here for {name}. I admire anyone who does so much with so little. Imagine with a lot."],
      ["mentor", "A compliment and a jab in one breath. It's a talent, I'll give him that."],
    ],
    [
      ["narrator", "The office landline rings. Only one person in the world still calls it: Baek Jinho."],
      ["rival", "I'd like {name} at Vanta, and it seemed elegant to tell you first. You may keep the chair."],
      ["mentor", "He only calls first so he can hear you gasp. Don't give him the pleasure."],
    ],
  ],
  personal: {
    "tak-eunbyul": "Their floor warms your feet! But over there the moves have numbers. Numbers! Who wants to dance “move 14”?",
    "kwak-junseong": "They offered me eight rooms of my own. I said “hm”. They took it as a yes.",
    "noh-haejin": "Their studio is a dream. But the elevator doesn't make a single sound. What would I record?",
    "gil-dongpil": "Their offer is on version 3. And it's good. I've never been good by version 3.",
    "heo-miran": "Clothes show up there brand new, in a box, with no story at all. The salary has no holes in it, though.",
    "ham-jiwook": "Their card is a gorgeous black, I admit. But they pick everyone's color by vote. By vote!",
    "do-yeram": "They have two million followers and no cat. Not one! But they'd pay for my cat's vet.",
    "wi-danbi": "I made a pros and cons spreadsheet. At 7:10 p.m. it was a tie. I waited until 7:12. Still a tie.",
  },
  choices: {
    raise: { label: "Give a raise", hint: "{name} stays, and Vanta gives up · salary +20% for good (+{extra} a month)" },
    bonus: { label: "Pay a bonus", hint: "{name} stays · −{salary} now, and Vanta may call again" },
    talk: { label: "Talk it over", hint: "Free, and time here and harmony help · if it fails, {name} leaves and Vanta pays nothing" },
    letGo: { label: "Let go", hint: "Vanta pays {salary}, +{fame} fame · {name} leaves for good and the position is open" },
  },
  noMoney: "Not enough cash for the bonus.",
  after: {
    raise: [
      [
        ["narrator", "{name} reads the paper, reads it again and asks for a pen."],
        ["staff", "I'm staying. And it's not just the number. Okay, it's a little bit the number."],
      ],
      [
        ["rival", "A raise. What a lovely gesture. And what a monthly one."],
        ["mentor", "He's right about the monthly part. Let's keep an eye on the cash."],
      ],
      [
        ["staff", "I already wrote back to Vanta. I used the word “kindly” four times."],
        ["narrator", "The answer takes one minute: “Kindly noted. B. J.”"],
      ],
      [
        ["mentor", "Good people are expensive. Not having them costs more."],
        ["staff", "Can I frame that?"],
        ["narrator", "It's on the wall before lunch."],
      ],
      [
        ["narrator", "{name} celebrates by buying snacks for everyone. This month's raise is gone by dessert."],
        ["staff", "Worth every pastry."],
      ],
    ],
    bonus: [
      [
        ["staff", "Deal. I'm staying."],
        ["narrator", "The Vanta card doesn't go in the trash. It goes in the drawer."],
        ["mentor", "I saw the drawer."],
      ],
      [
        ["rival", "A bonus. Elegant. I'll call again when it runs out."],
        ["mentor", "And he will. That man keeps a paper planner."],
      ],
      [
        ["narrator", "{name} checks the deposit, takes a deep breath and gets back to work."],
        ["staff", "I was coming back anyway. I just came back faster."],
      ],
      [
        ["staff", "I bought a good chair. If I'm staying, I'm staying in comfort."],
        ["narrator", "By Friday the whole agency has sat in it. So has the bakery cat."],
      ],
      [
        ["mentor", "The bonus takes care of today. Tomorrow we have to earn it again."],
        ["staff", "You're off to a good start. There was cake on my desk."],
        ["narrator", "There was. So far, nobody has confessed."],
      ],
    ],
    talkStays: [
      [
        ["narrator", "Two hours and three teas later, the talk is already about next week."],
        ["staff", "Would you look at that. I think I'm staying."],
      ],
      [
        ["staff", "You know what Vanta forgot to ask? If I like it here."],
        ["mentor", "And do you?"],
        ["staff", "I do. Darn it, I really do."],
      ],
      [
        ["narrator", "In the middle of the talk, you can hear the girls rehearsing through the wall."],
        ["staff", "They couldn't do that last month. Fine. I'm staying to see where this goes."],
      ],
      [
        ["rival", "I lost to a conversation? I need to work on mine."],
        ["mentor", "The secret is listening. And the tea."],
      ],
      [
        ["staff", "I already wanted to stay. I just needed to hear I'd be missed."],
        ["narrator", "Behind the door, somebody sniffles. It's Han Seol."],
        ["mentor", "I was just walking by."],
      ],
    ],
    talkLeaves: [
      [
        ["staff", "That was the best talk I've ever had here. And I'm still going."],
        ["mentor", "Nobody says sorry for growing. Just call once in a while."],
      ],
      [
        ["narrator", "{name} hears it all, agrees with most of it and tapes up the last box."],
        ["staff", "I have to try. And you understand that better than anyone."],
      ],
      [
        ["rival", "Nothing personal. I sent flowers."],
        ["narrator", "The flowers are gorgeous. How annoying."],
        ["mentor", "Put them in water. It's not their fault."],
      ],
      [
        ["staff", "I left a list of everything nobody is allowed to touch."],
        ["narrator", "The list has one item: “Touch everything”."],
      ],
      [
        ["narrator", "The talk didn't change the decision. It changed the goodbye: nobody leaves here without a hug."],
        ["mentor", "Sometimes you do everything right and people still go. Rehearsal's tomorrow."],
      ],
    ],
    letGo: [
      [
        ["rival", "The money is in your account. A pleasure to do business with such a good eye for people."],
        ["mentor", "That was a compliment. I'll be angry until dinner, tops."],
      ],
      [
        ["staff", "Thanks for making this easy. I'll say good things about this place everywhere."],
        ["mentor", "That's worth more than the check. Almost."],
      ],
      [
        ["narrator", "Word gets around the neighborhood: Vanta came HERE to find people."],
        ["mentor", "We're officially on the map. The expensive way, but still."],
      ],
      [
        ["narrator", "The girls make a giant card. {name} has to fold it in four to fit it in the suitcase."],
        ["staff", "This is going on the wall of my new room. Right where Baek can see it."],
      ],
      [
        ["narrator", "{name} leaves, and the chair keeps spinning a little. Nobody is in a hurry to stop it."],
        ["mentor", "An empty chair is room for someone new. We'll start looking tomorrow."],
      ],
    ],
  },
};

export const getPoachCopy = (locale: Locale): PoachCopy => (locale === "pt-BR" ? pt : en);

/** Money already formatted for the screen (formatWon). */
export type PoachVars = { name: string; salary: string; extra: string; fame: number };

/** Puts the names and values into any text of this file. */
export const fillPoach = (text: string, vars: PoachVars): string =>
  text.replace(/\{(name|salary|extra|fame)\}/g, (_, key: keyof PoachVars) => String(vars[key]));
