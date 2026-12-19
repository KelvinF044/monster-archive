import type { Locale } from "@/lib/i18n/config";

/**
 * Fase 0 story scenes. Every character and company here is fictional, except the closing news,
 * which reports what YG really published: the poster "YG NEXT MOVEMENT", 30 Dec 2022 at 3 p.m. KST,
 * with seven silhouettes and "COMING SOON 2023.01.01 0AM (KST)" (sources: soompi.com/article/1560786wpp,
 * kpop.fandom.com/wiki/BABYMONSTER). "First new YG girl group in seven years, since BLACKPINK":
 * starnewskorea.com/stview.php?no=2023010108011575038 and udiscovermusic.com (6 Feb 2023).
 */

import type { BackdropId } from "./backdrops";

export type Line = { speaker: "narrator" | "mentor" | "news" | "rival"; text: string; bg?: BackdropId };
export type SceneId = "intro" | "auditionIntro" | "afterAudition" | "tutorialDone" | "vanta" | "invite" | "news" | "rosterEight";

type Vars = { agency: string; manager: string };

const scenes: Record<Locale, Record<SceneId, (v: Vars) => Line[]>> = {
  "pt-BR": {
    intro: () => [
      { speaker: "narrator", text: "Seul, outubro de 2022." },
      { speaker: "narrator", text: "Por seis anos você coordenou trainees na Halcyon Entertainment, uma das maiores agências do país." },
      { speaker: "narrator", text: "E por seis anos viu meninas talentosas serem cortadas numa única avaliação, sem uma segunda chance." },
      { speaker: "narrator", text: "Na semana passada, você entregou sua carta de demissão." },
      { speaker: "mentor", text: "Então é verdade. Você saiu da Halcyon." },
      { speaker: "narrator", text: "Han Seol foi vocalista do Moonveil nos anos 2000. Hoje é dona de um velho estúdio de ensaio em Mapo. Foi sua primeira chefe, antes da Halcyon." },
      { speaker: "mentor", text: "Eu estou me aposentando. O estúdio é velho, só uma sala funciona, mas é seu se prometer uma coisa." },
      { speaker: "mentor", text: "Dê a essas meninas a segunda chance que quase ninguém dá." },
      { speaker: "narrator", text: "Você junta suas economias e pega um empréstimo no banco: ₩200 milhões no total. O banco cobra em 24 parcelas, a partir de outubro de 2023." },
      { speaker: "mentor", text: "Ninguém conhece sua agência. As boas candidatas vão preferir as grandes. E a Vanta Entertainment já está de olho neste bairro." },
      { speaker: "mentor", text: "Vamos começar pelo começo: dê um nome pra essa empresa." },
    ],
    auditionIntro: ({ agency }) => [
      { speaker: "mentor", text: `${agency}... gostei. Tem cara de nome que vai pro palco.` },
      { speaker: "mentor", text: "Aluguei o salão da associação do bairro no sábado. Espalhei cartazes pelas escolas de dança da região." },
      { speaker: "mentor", text: "Vieram cinco meninas. Você só pode ficar com três. Olhe os atributos com calma." },
      { speaker: "mentor", text: "Ah, e uma delas é especial. Eu senti isso no momento em que ela entrou." },
    ],
    afterAudition: () => [
      { speaker: "mentor", text: "Três trainees. Agora a agência existe de verdade." },
      { speaker: "mentor", text: "Mas dinheiro não cai do céu. Todo dia 1º chegam aluguel, salários e a ajuda de custo delas." },
      { speaker: "mentor", text: "Primeiro, contrate um professor. Depois, monte a rotina de treino e deixe uma semana passar." },
      { speaker: "mentor", text: "E aceite um trabalho pago. Revistas e cantores sempre precisam de rostos novos e de backing vocals." },
      { speaker: "mentor", text: "Cuide da energia e do humor delas. Trainee cansada não aprende nada." },
    ],
    tutorialDone: () => [
      { speaker: "mentor", text: "Professor contratado, uma semana de treino e o primeiro cachê. Nada mal para quem começou do zero." },
      { speaker: "mentor", text: "Continue assim até o fim do ano. Treine, aceite trabalhos e, se puder pagar, faça uma nova audição." },
      { speaker: "mentor", text: "Lembre: um grupo só debuta com sete integrantes." },
    ],
    vanta: (v) => [
      { speaker: "narrator", text: "Fim de outubro. Chove em Mapo, e um carro preto está parado em frente à agência há uma hora." },
      { speaker: "rival", text: `Então esta é a famosa ${v.agency}. Um estúdio velho e muito entusiasmo.` },
      { speaker: "narrator", text: "Baek Jinho, diretor de talentos da Vanta Entertainment. Ele não tira o casaco." },
      { speaker: "rival", text: "Vou ser direto. Uma das suas trainees tem futuro. Na Vanta, ela teria estrutura de verdade." },
      { speaker: "mentor", text: "Ele faz isso com toda agência pequena. Compra as melhores antes que a gente cresça." },
      { speaker: "rival", text: "A oferta é boa. Pense com carinho. Ou com a calculadora." },
    ],
    rosterEight: () => [
      { speaker: "narrator", text: "O dormitório ganhou mais uma cama. Na hora do jantar, já falta cadeira." },
      { speaker: "mentor", text: "Oito. Gosto de casa cheia, mas preciso ser honesta: aqui cabem dez, no máximo. Mais que isso, a gente não cuida direito." },
      { speaker: "mentor", text: "Na escalação, sete vão debutar. Quem ficar de fora não vai embora: segue treinando como reserva, a base do próximo grupo." },
      { speaker: "mentor", text: "Se a casa encher e aparecer alguém especial, você vai ter que encerrar um contrato. Quem sai, sai de vez. Pense com calma." },
    ],
    invite: () => [
      { speaker: "mentor", text: "Tenho uma notícia. Um velho amigo meu agora investe em agências novas." },
      { speaker: "mentor", text: "Ele topou vir ver as meninas num showcase pequeno, aqui no estúdio, em 20 de dezembro." },
      { speaker: "mentor", text: "Três trainees, uma música. Se ele gostar, o dinheiro do ano que vem está garantido." },
      { speaker: "mentor", text: "Até lá: treine o que a música pedir, cuide da energia e do humor delas e não chegue no dia com ninguém exausta." },
    ],
    news: () => [
      { speaker: "narrator", text: "30 de dezembro de 2022. Três da tarde, intervalo do ensaio." },
      { speaker: "mentor", text: "Venham ver isso. Todo mundo, agora!" },
      { speaker: "news", text: "A YG Entertainment divulga o pôster \"YG NEXT MOVEMENT\": sete silhuetas de garotas e um aviso. Em breve, 1º de janeiro de 2023, meia-noite." },
      { speaker: "narrator", text: "É o primeiro girl group novo da YG em sete anos, desde o BLACKPINK. Na sala de ensaio, ninguém fala nada por alguns segundos." },
      { speaker: "mentor", text: "Sete garotas. Aposto que tem anos de treino por trás dessa foto. É assim que nasce um grupo que muda tudo." },
      { speaker: "mentor", text: "Nós somos pequenos. Mas também vamos ter as nossas sete." },
    ],
  },
  en: {
    intro: () => [
      { speaker: "narrator", text: "Seoul, October 2022." },
      { speaker: "narrator", text: "For six years you coordinated trainees at Halcyon Entertainment, one of the biggest agencies in the country." },
      { speaker: "narrator", text: "And for six years you watched talented girls get cut after a single evaluation, with no second chance." },
      { speaker: "narrator", text: "Last week, you handed in your resignation." },
      { speaker: "mentor", text: "So it's true. You left Halcyon." },
      { speaker: "narrator", text: "Han Seol was Moonveil's lead vocalist in the 2000s. Today she owns an old rehearsal studio in Mapo. She was your first boss, before Halcyon." },
      { speaker: "mentor", text: "I'm retiring. The studio is old and only one room works, but it's yours if you promise me one thing." },
      { speaker: "mentor", text: "Give these girls the second chance almost nobody gives." },
      { speaker: "narrator", text: "You pool your savings and take a bank loan: ₩200 million in total. The bank collects it in 24 installments, starting October 2023." },
      { speaker: "mentor", text: "Nobody knows your agency. Good candidates will prefer the big ones. And Vanta Entertainment already has its eye on this neighborhood." },
      { speaker: "mentor", text: "Let's start at the start: give this company a name." },
    ],
    auditionIntro: ({ agency }) => [
      { speaker: "mentor", text: `${agency}... I like it. Sounds like a name made for the stage.` },
      { speaker: "mentor", text: "I rented the community hall for Saturday and put up posters at every dance school nearby." },
      { speaker: "mentor", text: "Five girls came. You can only keep three. Take your time with their stats." },
      { speaker: "mentor", text: "Oh, and one of them is special. I felt it the moment she walked in." },
    ],
    afterAudition: () => [
      { speaker: "mentor", text: "Three trainees. Now the agency really exists." },
      { speaker: "mentor", text: "But money doesn't fall from the sky. Every 1st of the month brings rent, salaries and their allowance." },
      { speaker: "mentor", text: "First, hire a teacher. Then set up a training routine and let a week go by." },
      { speaker: "mentor", text: "And take a paid job. Magazines and singers always need new faces and backing vocals." },
      { speaker: "mentor", text: "Watch their energy and mood. A tired trainee learns nothing." },
    ],
    tutorialDone: () => [
      { speaker: "mentor", text: "A teacher, a week of training and your first paycheck. Not bad for starting from nothing." },
      { speaker: "mentor", text: "Keep going until the end of the year. Train, take jobs and, if you can afford it, hold a new audition." },
      { speaker: "mentor", text: "Remember: a group only debuts with seven members." },
    ],
    vanta: (v) => [
      { speaker: "narrator", text: "Late October. It's raining in Mapo, and a black car has been parked outside the agency for an hour." },
      { speaker: "rival", text: `So this is the famous ${v.agency}. An old studio and a lot of enthusiasm.` },
      { speaker: "narrator", text: "Baek Jinho, talent director at Vanta Entertainment. He doesn't take off his coat." },
      { speaker: "rival", text: "I'll be direct. One of your trainees has a future. At Vanta, she'd have real support." },
      { speaker: "mentor", text: "He does this to every small agency. Buys the best ones before we can grow." },
      { speaker: "rival", text: "It's a good offer. Think it over carefully. Or with a calculator." },
    ],
    rosterEight: () => [
      { speaker: "narrator", text: "The dorm got one more bed. At dinner, there aren't enough chairs." },
      { speaker: "mentor", text: "Eight. I love a full house, but let me be honest: ten fits here, tops. Any more and we can't look after them properly." },
      { speaker: "mentor", text: "At the line-up, seven will debut. The rest don't leave: they keep training as reserves, the core of the next group." },
      { speaker: "mentor", text: "If the house is full and someone special shows up, you'll have to end a contract. Whoever leaves, leaves for good. Take your time." },
    ],
    invite: () => [
      { speaker: "mentor", text: "I have news. An old friend of mine now invests in new agencies." },
      { speaker: "mentor", text: "He agreed to see the girls at a small showcase, here in the studio, on December 20." },
      { speaker: "mentor", text: "Three trainees, one song. If he likes it, next year's money is secured." },
      { speaker: "mentor", text: "Until then: train what the song needs, watch their energy and mood, and don't show up with anyone exhausted." },
    ],
    news: () => [
      { speaker: "narrator", text: "December 30, 2022. Three in the afternoon, a rehearsal break." },
      { speaker: "mentor", text: "Come and see this. Everyone, now!" },
      { speaker: "news", text: "YG Entertainment unveils the \"YG NEXT MOVEMENT\" poster: seven girls in silhouette and a note. Coming soon, January 1, 2023, midnight." },
      { speaker: "narrator", text: "It's YG's first new girl group in seven years, since BLACKPINK. In the practice room, nobody says a word for a few seconds." },
      { speaker: "mentor", text: "Seven girls. I bet there are years of training behind that photo. That's how a group that changes everything is born." },
      { speaker: "mentor", text: "We're small. But we'll have our seven too." },
    ],
  },
};

const BACKDROPS: Record<SceneId, BackdropId[]> = {
  intro: ["city", "office", "office", "office", "studio", "studio", "studio", "studio", "bank", "studio", "studio"],
  auditionIntro: ["hall"],
  afterAudition: ["agency"],
  tutorialDone: ["agency"],
  vanta: ["street", "street", "street", "street", "agency", "street"],
  invite: ["studio", "showcase", "showcase", "agency"],
  news: ["agency", "agency", "phone", "phone", "agency", "agency"],
  rosterEight: ["agency"],
};

export function getScene(locale: Locale, id: SceneId, vars: Vars): Line[] {
  const list = BACKDROPS[id];
  return scenes[locale][id](vars).map((line, i) => ({ ...line, bg: list[Math.min(i, list.length - 1)] }));
}
