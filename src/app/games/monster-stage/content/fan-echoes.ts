import type { Locale } from "@/lib/i18n/config";

import type { Letter } from "../meeting.ts";
import { NICKNAMES } from "./launch-copy.ts";
import type { SceneId } from "./scenes.ts";

/**
 * What came back from the fans (Fase 2, package 6): after a choice that reaches people, the scene goes to where they are, reading,
 * watching or listening, and then to what they posted. It never changes a number: the choice was already paid. After the debut the
 * post also goes to the wall (phase2.ts and meeting.ts), with the same words and the same signature.
 *
 * Every text is read alone. Fans talk about the music, the videos and the gesture, never about looks, age, health or private life.
 * {n} is only used in the letters of the meeting: who wrote it. Sizes: lines and posts 120 characters, comments 90, `when` 60.
 */
export type EchoPic = "letter" | "mailbox" | "bus" | "friends" | "sofa" | "bakery" | "post" | "poster";
type Words = [pt: string, en: string];
export type Echo = { when: Words; shots: { pic: EchoPic; line: Words }[]; post: Words; comments: [Words, Words, Words] };

/** Who is in each picture, as the plate over the line says it. */
export const ECHO_WHO: Record<EchoPic, Words> = {
  letter: ["Uma fã", "A fan"], mailbox: ["Um fã", "A fan"], bus: ["Um fã", "A fan"], friends: ["Três amigos", "Three friends"], sofa: ["Uma avó e a neta", "A grandma and her granddaughter"],
  bakery: ["A dona da padaria", "The baker"], post: ["Uma fã", "A fan"], poster: ["Vizinhos da rua", "Neighbors"],
};

const finale = (when: Words): Echo => ({
  when,
  shots: [
    { pic: "sofa", line: ["Olha a foto oficial! Elas estão gritando. Eu gostei muito mais assim.", "Look at the official photo! They're shouting. I like it so much better this way."] },
    { pic: "mailbox", line: ["Eu comecei a ouvir na semana do debut. Parece que foi ontem.", "I started listening the week they debuted. It feels like yesterday."] },
  ],
  post: ["Esta é a foto oficial mais feliz que eu já vi. Que venha o mini álbum delas!", "This is the happiest official photo I've ever seen. Bring on their mini album!"],
  comments: [
    ["Um single, um fã-clube e uma foto em que todo mundo ri. Que começo bonito!", "A single, a fan club and a photo where everyone's laughing. What a start!"],
    ["Mini álbum? Eu li direito? Vou contar para todo mundo.", "A mini album? Did I read that right? I'm telling everyone."],
    ["Já é o fundo de tela do meu celular e do computador.", "It's already the wallpaper on my phone and my computer."],
  ],
});

export const SCENE_ECHOES: Partial<Record<`${SceneId}:${0 | 1 | "-"}`, Echo>> = {
  /* Fase 0 */
  "posterNight:0": {
    when: ["No dia seguinte, perto da agência", "The next day, near the agency"],
    shots: [{ pic: "poster", line: ["Quem são elas? O pôster só tem sombras, mas dá para ver que estão se divertindo.", "Who are they? The poster only has shadows, but you can tell they're having fun."] }],
    post: ["Colaram um pôster de sombras dançando na minha rua. Alguém sabe quem são? Quero ouvir a música.", "Someone put up a poster of dancing shadows on my street. Does anyone know who they are? I want to hear them."],
    comments: [
      ["É a agência pequena de Mapo. Da calçada dá para ouvir o ensaio!", "It's the small agency in Mapo. You can hear them rehearse from the sidewalk!"],
      ["O pôster está um pouco torto e eu gostei ainda mais por isso.", "The poster is a little crooked, and I like it even more for that."],
      ["Vou seguir a página só para descobrir quem é quem.", "I'm following the page just to find out who's who."],
    ],
  },
  /* Fase 1 */
  "danceCover:0": {
    when: ["Dois dias depois, em um parque", "Two days later, in a park"],
    shots: [{ pic: "friends", line: ["Volta dez segundos! Olha a troca de lugares. Ninguém esbarra em ninguém!", "Go back ten seconds! Look at them switch places. Nobody bumps into anybody!"] }],
    post: ["Passei a tarde vendo um cover de dança com os meus amigos. Elas ainda nem estrearam!", "I spent the afternoon watching a dance cover with my friends. They haven't even debuted yet!"],
    comments: [
      ["Vi o vídeo do BABYMONSTER e depois o cover. Gosto dos dois.", "I watched the BABYMONSTER video and then the cover. I like them both."],
      ["Tentei aprender a coreografia no quarto e derrubei a luminária.", "I tried to learn the choreography in my room and knocked over the lamp."],
      ["Dá para ver que ensaiaram muito a troca de lugares.", "You can tell they rehearsed switching places a lot."],
    ],
  },
  "videoDiary:0": {
    when: ["Na noite do episódio 2", "The night of episode 2"],
    shots: [{ pic: "sofa", line: ["Fogo alto demais, menina! Eu avisei a tela, mas ela não me ouviu.", "The heat's too high, dear! I told the screen, but she didn't hear me."] }],
    post: ["A minha avó virou fã de um grupo que ainda nem estreou. Ela dá dica de cozinha para a tela.", "My grandma became a fan of a group that hasn't debuted yet. She gives cooking tips to the screen."],
    comments: [
      ["O arroz do episódio 1 ficou melhor que o meu.", "The rice in episode 1 turned out better than mine."],
      ["Comecei a ver por causa da música e fiquei por causa da cozinha.", "I started watching for the music and stayed for the cooking."],
      ["Quero um episódio com a Han Seol na cozinha!", "I want an episode with Han Seol in the kitchen!"],
    ],
  },
  "summerFair:0": {
    when: ["Na mesma noite, depois da festa", "That same night, after the fair"],
    shots: [{ pic: "post", line: ["Voltei da festa com a roupa encharcada e feliz. Preciso contar isso para alguém!", "I came home from the fair soaked and happy. I have to tell someone about this!"] }],
    post: ["Choveu no meio do show da festa do bairro e ninguém foi embora. Elas cantaram até o fim!", "It rained in the middle of the show at the neighborhood fair and nobody left. They sang to the very end!"],
    comments: [
      ["Eu estava na fila da frente e copiei o escorregão. Virou coreografia!", "I was in the front row and copied the slip. It's choreography now!"],
      ["Chamem o grupo de novo no ano que vem, por favor.", "Please invite them again next year."],
      ["O cachê foi uma melancia? Elas merecem duas.", "They got paid with a watermelon? They deserve two."],
    ],
  },
  "moonveil:0": {
    when: ["Na mesma hora, na padaria da rua", "At that same moment, in the bakery down the street"],
    shots: [{ pic: "bakery", line: ["Eu ouvia essa música quando abri a padaria. Que bom escutar a Han Seol de novo.", "I used to play this song when I opened the bakery. It's so good to hear Han Seol again."] }],
    post: ["Parei o balcão para ouvir a Han Seol no rádio. Quem veio comprar pão ficou e ouviu comigo.", "I stopped serving to listen to Han Seol on the radio. Everyone who came for bread stayed and listened with me."],
    comments: [
      ["Há vinte anos ela parou naquele verso. Hoje ela cantou até o fim.", "Twenty years ago she stopped at that line. Today she sang to the end."],
      ["Que coro bonito! São as meninas da agência dela?", "What a lovely chorus! Are those the girls from her agency?"],
      ["Liguei para a rádio e pedi para tocar de novo.", "I called the station and asked them to play it again."],
    ],
  },
  "sameFan:0": {
    when: ["No dia seguinte, com amigos da Bomi", "The next day, with Bomi's friends"],
    shots: [{ pic: "friends", line: ["A Bomi cantou “DREAM” com elas na calçada! Olha a cara de felicidade dela no vídeo!", "Bomi sang “DREAM” with them on the sidewalk! Look how happy she is in the video!"] }],
    post: ["Cantei “DREAM” com as meninas da agência da minha rua. Agora eu torço por dois grupos!", "I sang “DREAM” with the girls from the agency on my street. Now I cheer for two groups!"],
    comments: [
      ["Dois grupos? Eu torço por quatro e ainda cabe mais um.", "Two groups? I cheer for four and there's still room for one more."],
      ["Eu estava no ponto de ônibus e bati palma no ritmo!", "I was at the bus stop, clapping along!"],
      ["Elas cantaram na rua, de graça, com uma fã. Já gostei.", "They sang on the street, for free, with a fan. I like them already."],
    ],
  },
  "sameFan:1": {
    when: ["No dia seguinte, com amigos da Bomi", "The next day, with Bomi's friends"],
    shots: [{ pic: "friends", line: ["Você viu um ensaio de verdade e perdeu o ônibus de propósito? Conta tudo, Bomi!", "You watched a real rehearsal and missed the bus on purpose? Tell us everything, Bomi!"] }],
    post: ["Vi um ensaio de verdade! Elas erraram, riram e repetiram até dar certo. Vou torcer muito por elas.", "I watched a real rehearsal! They messed up, laughed and tried again until it worked. I'm rooting for them."],
    comments: [
      ["Repetir até dar certo é a parte que quase ninguém mostra.", "Trying again until it works is the part almost nobody shows."],
      ["Perder o ônibus por isso valeu a pena.", "That was worth missing the bus for."],
      ["Deixaram uma fã entrar no ensaio? Que gentileza!", "They let a fan into rehearsal? How kind!"],
    ],
  },
  /* Fase 2 */
  "batterCover:0": {
    when: ["Na mesma noite, em um ônibus", "That same night, on a bus"],
    shots: [{ pic: "bus", line: ["Um cover de “BATTER UP” com o título “Parabéns pela estreia!”. Que gesto legal!", "A “BATTER UP” cover titled “Congratulations on your debut!”. What a nice thing to do!"] }],
    post: ["Sou fã do BABYMONSTER e achei este cover no ônibus. Dançam bem e deram parabéns. Já sigo!", "I'm a BABYMONSTER fan and found this cover on the bus. They dance well and said congrats. I'm following them!"],
    comments: [
      ["Dá para torcer pelos dois grupos, sim. Eu já comecei.", "You can cheer for both groups. I already started."],
      ["O refrão ficou forte! Quero ouvir uma música só delas.", "The chorus is so strong! I want to hear a song of their own."],
      ["Quando esse grupo estreia? Respondam, por favor!", "When does this group debut? Please answer!"],
    ],
  },
  "secretFriend:0": {
    when: ["Na manhã seguinte, com a foto da festa na internet", "The next morning, with the party photo online"],
    shots: [{ pic: "sofa", line: ["Um cachecol de três pontas! Nele cabe você, eu e mais um.", "A scarf with three ends! It fits you, me and one more."] }],
    post: ["Na foto do Natal delas tem um cachecol de três pontas. A minha avó já está fazendo um igual.", "There's a scarf with three ends in their Christmas photo. My grandma is already knitting one just like it."],
    comments: [
      ["Presente feito à mão é outra coisa. Feliz Natal para a casa toda!", "Handmade gifts are something else. Merry Christmas to the whole house!"],
      ["Um vale-abraço! Vou copiar a ideia no meu trabalho.", "A hug voucher! I'm stealing that idea for my office."],
      ["Passei o Natal trabalhando, e essa foto me fez companhia.", "I worked on Christmas, and this photo kept me company."],
    ],
  },
  "secretFriend:1": {
    when: ["Na manhã seguinte, com a foto do jantar na internet", "The next morning, with the dinner photo online"],
    shots: [{ pic: "bus", line: ["Três pessoas usando o mesmo cachecol, na neve. Que foto boa!", "Three people wearing the same scarf in the snow. What a great photo!"] }],
    post: ["A foto de Natal delas é uma mesa cheia de sopa quente. Deu fome e vontade de ligar para casa.", "Their Christmas photo is a table full of hot soup. It made me hungry, and it made me want to call home."],
    comments: [
      ["A dona do restaurante também saiu na foto. Ela merece!", "The restaurant owner is in the photo too. She deserves it!"],
      ["Já liguei para casa. Obrigada pela ideia.", "I just called home. Thanks for the idea."],
      ["Feliz Natal! Descansem bastante antes do debut.", "Merry Christmas! Get plenty of rest before the debut."],
    ],
  },
  "firstSunSeven:1": {
    when: ["Na noite de 1º de janeiro", "The night of January 1"],
    shots: [{ pic: "post", line: ["Elas gravaram no frio, com os dentes batendo, só para fazer uma promessa para a gente!", "They filmed it in the cold, teeth chattering, just to make us a promise!"] }],
    post: ["Elas prometeram um debut feito com carinho. Eu prometo ouvir no primeiro minuto.", "They promised a debut made with care. I promise to listen in the very first minute."],
    comments: [
      ["Primeira promessa do ano, e já é a minha favorita.", "First promise of the year, and it's already my favorite."],
      ["No próximo vídeo, usem um casaco mais quente!", "Wear a warmer coat in the next video!"],
      ["Marquei o dia do debut no calendário da cozinha.", "I marked the debut on the kitchen calendar."],
    ],
  },
  "balladNight:0": {
    when: ["Na noite seguinte, no último ônibus", "The next night, on the last bus"],
    shots: [{ pic: "bus", line: ["Passei do meu ponto! A culpa é desta balada.", "I missed my stop! This ballad is to blame."] }],
    post: ["Ouvi o cover da balada no último ônibus e passei do ponto. Voltei a pé, ouvindo de novo.", "I played their ballad cover on the last bus and missed my stop. I walked home playing it again."],
    comments: [
      ["Sem corte e sem coreografia, só as vozes. Que presente!", "No cuts, no choreography, just the voices. What a gift!"],
      ["Dá para ouvir a cadeira rangendo no começo. Adorei esse detalhe.", "You can hear the chair creak at the start. I love that detail."],
      ["Gravem mais uma balada, por favor!", "Please record another ballad!"],
    ],
  },
  "firstWin:1": {
    when: ["Na mesma hora, na casa de duas fãs", "At that same moment, at two fans' home"],
    shots: [{ pic: "sofa", line: ["Elas colocaram o troféu do lado da panela de arroz! Agora eu confio nesse grupo.", "They put the trophy next to the rice pot! Now I trust this group."] }],
    post: ["Eu e a minha avó vimos as sete mostrarem o troféu na cozinha. Ela gritou mais do que eu.", "My grandma and I watched the seven show the trophy in their kitchen. She screamed louder than me."],
    comments: [
      ["Fui eu que acordei o prédio. Os vizinhos já me perdoaram.", "I'm the one who woke up the building. The neighbors have forgiven me."],
      ["Quinze minutos de transmissão e quinze minutos de choro.", "Fifteen minutes of live video and fifteen minutes of tears."],
      ["No próximo troféu, guardem arroz para os fãs!", "Save some rice for the fans when you win the next one!"],
    ],
  },
  "firstFan:0": {
    when: ["À noite, na casa de uma amiga dela", "That night, at a friend's place"],
    shots: [{ pic: "post", line: ["A minha amiga tomou chá com o grupo inteiro! Eu quero saber todos os detalhes!", "My friend had tea with the whole group! I want to know every detail!"] }],
    post: ["A minha amiga guardou um cartaz por meses, com vergonha. Hoje ele está na geladeira das sete!", "My friend kept a sign for months, too shy to hold it up. Today it's on the seven's fridge!"],
    comments: [
      ["Nunca é tarde para levantar um cartaz.", "It's never too late to hold up a sign."],
      ["Eu também ouvia da calçada! Queria ter falado com ela.", "I used to listen from the sidewalk too! I wish I'd talked to her."],
      ["Na geladeira! É o melhor lugar da casa.", "On the fridge! That's the best spot in the house."],
    ],
  },
  "firstFan:1": {
    when: ["Na noite seguinte, no quarto de outra fã", "The next night, in another fan's room"],
    shots: [{ pic: "letter", line: ["Eu também guardei o meu cartaz. Depois desse vídeo, tomei coragem de mostrar.", "I kept my sign too. After that video, I found the courage to show it."] }],
    post: ["Este é o meu cartaz do debut. Fiquei na última fileira e ninguém viu. Agora vocês viram!", "This is my sign from the debut. I was in the last row and nobody saw it. Now you have!"],
    comments: [
      ["Eu vi! Estava na fileira da frente da sua e achei lindo.", "I saw it! I was one row ahead of you and thought it was lovely."],
      ["O meu tem um erro de escrita, e eu gosto dele mesmo assim.", "Mine has a spelling mistake, and I love it anyway."],
      ["Vamos levar todos juntos no próximo programa?", "Shall we all bring them to the next show?"],
    ],
  },
  "tourTalk:0": {
    when: ["Três dias depois, quando o correio chegou", "Three days later, when the mail came"],
    shots: [
      { pic: "mailbox", line: ["Eu esperava só contas. Tem um cartão delas aqui, escrito à mão!", "I was only expecting bills. There's a card from them here, written by hand!"] },
      { pic: "letter", line: ["“Obrigada por ouvir a gente.” Ela escreveu o meu nome e desenhou uma estrela do lado.", "“Thank you for listening to us.” She wrote my name and drew a star next to it."] },
    ],
    post: ["Chegou um cartão escrito à mão! A tinta borrou um pouco, então foi feito de verdade, um por um.", "I got a handwritten card! The ink is a bit smudged, so they really made them one by one."],
    comments: [
      ["O meu chegou hoje também! Guardei dentro da capa do single.", "Mine came today too! I put it inside the cover of the single."],
      ["No meu, ela escreveu “obrigada” quatro vezes no mesmo cartão.", "On mine, she wrote “thank you” four times on the same card."],
      ["Vou responder com uma carta. Alguém tem papel bonito?", "I'm going to write back. Does anyone have nice paper?"],
    ],
  },
  "tourTalk:1": {
    when: ["Na noite seguinte, em um ônibus", "The next night, on a bus"],
    shots: [{ pic: "bus", line: ["Ela errou o próprio nome e deixaram no vídeo! É por isso que eu gosto delas.", "She got her own name wrong and they left it in! This is why I like them."] }],
    post: ["Dois minutos de vídeo, e parecia que elas falavam só comigo. Sorri até o meu ponto.", "Two minutes of video, and it felt like they were talking just to me. I smiled all the way to my stop."],
    comments: [
      ["Elas agradeceram? Quem agradece sou eu!", "They're thanking us? I'm the one who's thankful!"],
      ["A parte do nome errado é a melhor do vídeo.", "The part with the wrong name is the best bit of the video."],
      ["Assistam até o fim. Vale cada segundo.", "Watch it to the end. It's worth every second."],
    ],
  },
  "yearHalf:-": finale(["No dia seguinte, com a foto oficial na internet", "The next day, with the official photo online"]),
  "yearHalfLate:-": finale(["No dia seguinte, com a foto oficial na internet", "The next day, with the official photo online"]),
};

const evening: Words = ["Naquela noite, depois do encontro", "That night, after the meeting"];
const seat: Echo["comments"] = [
  ["Eu estava na terceira fileira e ouvi cada palavra da carta.", "I was in the third row and heard every word of the letter."],
  ["Não consegui ingresso. Obrigada por contar aqui!", "I couldn't get a ticket. Thank you for telling us here!"],
  ["Já quero o próximo encontro. Quem vai comigo?", "I already want the next meeting. Who's coming with me?"],
];
/** After the fan club meeting, by the letter that {n} read. */
export const LETTER_ECHOES: Record<Letter, Echo> = {
  thanks: {
    when: evening,
    shots: [
      { pic: "letter", line: ["Anotei a parte da carta de que eu mais gostei. Vou colar na parede do quarto.", "I wrote down my favorite part of the letter. I'm putting it up on my bedroom wall."] },
      { pic: "bus", line: ["Ainda estou cantando o single, e o ônibus inteiro já percebeu.", "I'm still singing the single, and the whole bus has noticed."] },
    ],
    post: ["Fui ao encontro para agradecer, e a {n} leu uma carta de obrigada para a gente. Que tarde!", "I went to the meeting to thank them, and {n} read us a thank-you letter. What an afternoon!"], comments: seat,
  },
  road: {
    when: evening,
    shots: [
      { pic: "letter", line: ["Agora eu sei como foi o começo delas. Vou ouvir o single de outro jeito.", "Now I know how it all started for them. I'll hear the single in a new way."] },
      { pic: "bus", line: ["Ainda estou cantando o single, e o ônibus inteiro já percebeu.", "I'm still singing the single, and the whole bus has noticed."] },
    ],
    post: ["A {n} leu uma carta sobre o começo do grupo. Eu já gostava das músicas, e agora conheço a história.", "{n} read a letter about how the group began. I already liked the songs, and now I know the story."], comments: seat,
  },
  next: {
    when: evening,
    shots: [
      { pic: "letter", line: ["Ela contou o que o grupo ainda quer fazer. Anotei tudo para lembrar daqui a um ano.", "She told us what the group still wants to do. I wrote it all down to remember a year from now."] },
      { pic: "bus", line: ["Ainda estou cantando o single, e o ônibus inteiro já percebeu.", "I'm still singing the single, and the whole bus has noticed."] },
    ],
    post: ["Na carta, a {n} contou o que o grupo quer fazer daqui para a frente. Quero ver tudo acontecer.", "In the letter, {n} told us what the group wants to do next. I want to see it all happen."], comments: seat,
  },
};

/** What a fan writes back when the group likes the comment. One screen has three comments, so three in a row never repeat. */
export const LIKED: Words[] = [
  ["ELAS CURTIRAM! Vou guardar um print desta tela.", "THEY LIKED IT! I'm saving a screenshot of this."],
  ["Espera, foram elas mesmo? Preciso sentar.", "Wait, was that really them? I need to sit down."],
  ["Já mandei para a família inteira!", "I already sent it to my whole family!"],
  ["O meu dia acabou de ficar ótimo.", "My day just got great."],
  ["Curtiram! Agora vou comentar em tudo.", "They liked it! Now I'm commenting on everything."],
  ["Li, reli e estou sorrindo até agora.", "I've read it twice and I'm still smiling."],
];

const COPY = {
  "pt-BR": { feed: "O que postaram", hint: "Toque no coração para o grupo curtir o comentário.", like: "Curtir o comentário de", liked: (g: string) => `${g} curtiu`, next: "Continuar", skip: "Pular", likes: "curtidas", wall: "Este recado também foi para o mural dos fãs." },
  en: { feed: "What they posted", hint: "Tap a heart and the group likes the comment.", like: "Like the comment by", liked: (g: string) => `Liked by ${g}`, next: "Continue", skip: "Skip", likes: "likes", wall: "This note is on the fan wall too." },
};
export const getEchoCopy = (locale: Locale) => COPY[locale === "pt-BR" ? locale : "en"];

export type EchoKey = keyof typeof SCENE_ECHOES | `letter:${Letter}`;
export const sceneEchoKey = (id: SceneId, choice?: 0 | 1): EchoKey | null => { const key = `${id}:${choice ?? "-"}` as const; return Object.hasOwn(SCENE_ECHOES, key) ? key : null; };
const find = (key: string): Echo | null => (key.startsWith("letter:") ? (Object.hasOwn(LETTER_ECHOES, key.slice(7)) ? LETTER_ECHOES[key.slice(7) as Letter] : null) : Object.hasOwn(SCENE_ECHOES, key) ? SCENE_ECHOES[key as keyof typeof SCENE_ECHOES]! : null);

export type EchoText = { when: string; shots: { pic: EchoPic; who: string; line: string }[]; post: { by: string; text: string }; comments: { by: string; text: string; back: string }[] };
/** An echo ready to show, always with the same signatures. `n` is who wrote the letter. */
export function echoText(locale: Locale, key: string, n = ""): EchoText | null {
  const echo = find(key), at = locale === "pt-BR" ? 0 : 1, names = NICKNAMES[locale === "pt-BR" ? locale : "en"];
  if (!echo) return null;
  const from = [...key].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7), fill = (words: Words) => words[at].replaceAll("{n}", n), by = (i: number) => names[(from + i * 3) % names.length];
  return {
    when: echo.when[at], shots: echo.shots.map(({ pic, line }) => ({ pic, who: ECHO_WHO[pic][at], line: fill(line) })),
    post: { by: by(0), text: fill(echo.post) }, comments: echo.comments.map((text, i) => ({ by: by(i + 1), text: fill(text), back: LIKED[(from + i) % LIKED.length][at] })),
  };
}
