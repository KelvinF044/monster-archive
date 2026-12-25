import type { Locale } from "@/lib/i18n/config";

import type { ChoiceEffect } from "./effects";

/**
 * What our group does after watching each piece of BABYMONSTER news (content/bm-news.ts): two ideas, one answer, once for each piece.
 * The numbers become the chips on the two buttons, so no text repeats them. Every idea gives something and costs something.
 *
 * `after` is what happened, told by the narrator: up to 120 characters, true in every save (nothing about what the group has, how many
 * people live in the house, or who teaches). {n} and {o} are the two who watched. BABYMONSTER never answer: they are real people, and
 * what our group does stays in our group.
 */
type Idea = [label: string, after: string];
export type NewsIdea = { effects: [ChoiceEffect, ChoiceEffect]; text: Record<Locale, [Idea, Idea]> };

/** Everybody trains one thing a bit. */
const train = (attr: "vocal" | "dance" | "rap" | "visual" | "charisma" | "variety", more: ChoiceEffect = {}): ChoiceEffect => ({ ...more, all: { attrs: { [attr]: 0.5 }, energy: -4 } });
const together: ChoiceEffect = { harmony: 2, all: { energy: -3 } };
const party: ChoiceEffect = { money: -0.5, all: { mood: 5 } };
const rest: ChoiceEffect = { hype: -1, all: { energy: 6 } };
const post = (fans: number): ChoiceEffect => ({ fans, all: { energy: -4 } });

export const NEWS_IDEAS: Record<string, NewsIdea> = {
  haram: {
    effects: [train("vocal"), post(20)],
    text: {
      "pt-BR": [["Cantar com pouca luz", "Só uma luz acesa e um microfone. Uma de cada vez, todas cantam sem dançar, e dá para ouvir cada detalhe."], ["Gravar a {n} cantando", "O vídeo da {n} tem um minuto. A padaria inteira já assistiu."]],
      en: [["Sing in low light", "One light and one microphone. One at a time, they all sing without dancing, and you can hear every detail."], ["Film {n} singing", "{n}'s video is one minute long. The whole bakery has already watched it."]],
    },
  },
  ahyeon: {
    effects: [train("rap"), together],
    text: {
      "pt-BR": [["Todas tentam o rap", "Quem só canta tenta o rap, e quem só faz rap ajuda. {o} descobre que gosta."], ["Trocar de função", "Por uma tarde, cada uma ensina à outra o que sabe fazer melhor."]],
      en: [["Everybody tries rap", "The singers try rapping, and the rappers help them. {o} finds out that she likes it."], ["Swap roles", "For one afternoon, each of them teaches another what she does best."]],
    },
  },
  "dance-video": {
    effects: [train("dance"), rest],
    text: {
      "pt-BR": [["Estudar os passos", "Elas param o vídeo a cada oito tempos e repetem na frente do espelho."], ["Assistir do sofá", "Hoje ninguém treina a mais. Elas assistem deitadas e dormem cedo."]],
      en: [["Study the steps", "They pause the video every eight counts and repeat it in front of the mirror."], ["Watch from the couch", "No extra training today. They watch it lying down and go to bed early."]],
    },
  },
  chiquita: {
    effects: [party, train("vocal")],
    text: {
      "pt-BR": [["Ligar para as famílias", "O celular passa de mão em mão. No fim, as famílias ganham pacotes de biscoito pelo correio."], ["Escolher uma balada", "Cada uma escolhe uma balada para cantar na sexta. {n} já escolheu a dela."]],
      en: [["Call their families", "The phone goes from hand to hand. Later, each family gets a box of cookies in the mail."], ["Pick a ballad", "Each of them picks a ballad to sing on Friday. {n} has already chosen hers."]],
    },
  },
  asa: {
    effects: [train("rap"), train("variety")],
    text: {
      "pt-BR": [["Escrever um rap", "O rap da {n} fala da lista do mercado. Tem três versos, e o melhor é o do ovo."], ["Batalha de rimas", "Uma rima, a outra responde. {o} ganha com uma rima sobre chinelo."]],
      en: [["Write a rap", "{n}'s rap is about the grocery list. It has three verses, and the best one is about eggs."], ["Rhyme battle", "One rhymes, the other answers. {o} wins with a rhyme about slippers."]],
    },
  },
  rora: {
    effects: [train("vocal"), { harmony: 2, all: { mood: 3, energy: -4 } }],
    text: {
      "pt-BR": [["Treinar a respiração", "Dez minutos só respirando do jeito certo. {n} achou que ia ser fácil, e não foi."], ["Cantar em dupla", "Elas cantam em duplas, e cada uma respira quando a outra canta."]],
      en: [["Practice breathing", "Ten minutes of nothing but breathing the right way. {n} thought it would be easy. It wasn't."], ["Sing in pairs", "They sing in pairs, and each one breathes while the other sings."]],
    },
  },
  pharita: {
    effects: [train("charisma"), rest],
    text: {
      "pt-BR": [["Cantar sem se mexer", "Sem dançar e sem mexer as mãos: só o rosto conta a história da música."], ["Tarde de silêncio", "Celular na gaveta e duas horas de silêncio. {n} aguentou quase até o fim."]],
      en: [["Sing without moving", "No dancing and no hand gestures: only their faces tell the story of the song."], ["A quiet afternoon", "Phones in the drawer and two hours of silence. {n} almost made it to the end."]],
    },
  },
  ruka: {
    effects: [post(30), train("rap")],
    text: {
      "pt-BR": [["Mostrar as nossas", "Uma foto de cada uma com o nome embaixo. Os vizinhos já acertam quem é quem."], ["Aula de rap em grupo", "A letra é difícil e rápida. {n} erra o final quatro vezes e acerta na quinta."]],
      en: [["Introduce our girls", "One photo of each, with her name below. The neighbors can already tell who is who."], ["Group rap class", "The lyrics are hard and fast. {n} gets the ending wrong four times and right on the fifth."]],
    },
  },
  socials: {
    effects: [post(30), train("visual")],
    text: {
      "pt-BR": [["Publicar todo dia", "Uma foto por dia durante uma semana. A mais curtida é a do almoço queimado."], ["Treinar para as fotos", "Elas testam a luz de cada janela da casa. A melhor é a da cozinha, às quatro da tarde."]],
      en: [["Post every day", "One photo a day for a week. The most liked one is the burned lunch."], ["Practice for photos", "They test the light of every window in the house. The best is the kitchen, at four in the afternoon."]],
    },
  },
  "last-evaluation-teaser": {
    effects: [{ harmony: 3, all: { mood: -2 } }, { all: { attrs: { weakest: 1 }, energy: -6 } }],
    text: {
      "pt-BR": [["Falar sobre o medo", "Ninguém gosta do assunto, mas todas falam. Depois da conversa, {n} abraça a {o}."], ["Fazer uma prova surpresa", "Cada uma mostra o que tem mais dificuldade de fazer, e as outras dão conselhos."]],
      en: [["Talk about the fear", "Nobody likes the subject, but they all talk. After it, {n} gives {o} a hug."], ["Run a surprise test", "Each of them shows what she finds hardest, and the others give advice."]],
    },
  },
  "last-evaluation": {
    effects: [party, train("charisma")],
    text: {
      "pt-BR": [["Criar a sexta da pipoca", "Toda sexta, uma delas escolhe o sabor. {o} escolheu canela, e ninguém reclamou."], ["Brincar de banca", "Uma se apresenta e as outras dão nota com colheres levantadas."]],
      en: [["Start popcorn Fridays", "Every Friday, one of them picks the flavor. {o} chose cinnamon, and nobody complained."], ["Play judges", "One performs and the others hold up spoons to give her a score."]],
    },
  },
  seven: {
    effects: [party, together],
    text: {
      "pt-BR": [["Gritar na janela", "Elas gritam “PARABÉNS!” pela janela. Um vizinho grita “OBRIGADO!” sem saber por quê."], ["Ensaiar em roda", "Hoje o ensaio é em roda, para todas se verem o tempo inteiro."]],
      en: [["Yell out the window", "They yell “CONGRATULATIONS!” out the window. A neighbor yells “THANK YOU!” without knowing why."], ["Rehearse in a circle", "Today they rehearse in a circle, so everybody can see each other the whole time."]],
    },
  },
  dream: {
    effects: [train("vocal"), post(30)],
    text: {
      "pt-BR": [["Aprender a letra", "A letra de “DREAM” está colada na geladeira. {n} canta toda vez que vai pegar água."], ["Contar o nosso sonho", "Cada uma diz o seu sonho em cinco segundos de vídeo. {o} chora no terceiro segundo."]],
      en: [["Learn the lyrics", "The lyrics of “DREAM” are on the fridge. {n} sings every time she gets some water."], ["Share our own dreams", "Each of them says her dream in a five-second video. {o} cries in the third second."]],
    },
  },
  "dream-billboard": {
    effects: [{ all: { mood: 4, energy: -3 } }, train("charisma")],
    text: {
      "pt-BR": [["Fazer a parada da casa", "As músicas mais tocadas da casa ganham um quadro na parede. “DREAM” está em primeiro."], ["Treinar uma entrevista", "{n} segura uma escova de cabelo e entrevista a {o} como se fosse na TV."]],
      en: [["Make a house chart", "The most played songs in the house get a board on the wall. “DREAM” is number one."], ["Practice an interview", "{n} holds a hairbrush and interviews {o} as if they were on TV."]],
    },
  },
  "september-plan": {
    effects: [together, rest],
    text: {
      "pt-BR": [["Planejar o nosso mês", "O calendário da cozinha ganha uma cor para cada uma. Agora todas sabem o dia de todas."], ["Tirar a noite de folga", "Elas marcam no calendário uma noite sem ensaio e cumprem à risca."]],
      en: [["Plan our month", "The kitchen calendar gets one color for each of them. Now everybody knows everybody's day."], ["Take the night off", "They mark one night without rehearsal on the calendar, and they stick to it."]],
    },
  },
  "three-million": {
    effects: [post(40), train("variety")],
    text: {
      "pt-BR": [["Pedir ajuda aos fãs", "Elas pedem que cada fã mostre um vídeo delas a uma pessoa. A tia da {n} mostrou a doze."], ["Vídeo de brincadeiras", "Dez minutos tentando não rir. {o} perde no quarto segundo."]],
      en: [["Ask the fans for help", "They ask each fan to show one of their videos to one person. {n}'s aunt showed it to twelve."], ["Film some games", "Ten minutes of trying not to laugh. {o} loses in the fourth second."]],
    },
  },
  "dream-50": {
    effects: [train("dance"), { all: { mood: 4, energy: -3 } }],
    text: {
      "pt-BR": [["Decorar mais uma dança", "Elas aprendem uma dança nova em uma noite e dormem com a música na cabeça."], ["Ver o clipe mais uma vez", "Elas assistem de novo e apostam quanto tempo falta para chegar a 100 milhões."]],
      en: [["Learn one more dance", "They learn a new dance in one night and fall asleep with the song in their heads."], ["Watch it one more time", "They watch it again and bet on how long it will take to reach 100 million."]],
    },
  },
  "november-plan": {
    effects: [{ all: { attrs: { weakest: 1 }, energy: -6 } }, rest],
    text: {
      "pt-BR": [["Usar bem a espera", "Cada uma escolhe uma coisa para melhorar até novembro e escreve no espelho."], ["Descansar sem culpa", "Um domingo inteiro sem despertador. {n} dorme até o meio-dia."]],
      en: [["Make the wait count", "Each of them picks one thing to improve by November and writes it on the mirror."], ["Rest without guilt", "A whole Sunday with no alarm clock. {n} sleeps until noon."]],
    },
  },
  "debut-date": {
    effects: [together, train("charisma")],
    text: {
      "pt-BR": [["Fazer um grito de guerra", "Mãos no meio, uma palavra só. Demoraram uma hora para escolher a palavra."], ["Ensaiar como se fosse hoje", "Luz, roupa e ordem de entrada. Elas ensaiam a noite inteira da avaliação, do começo ao fim."]],
      en: [["Invent a team cheer", "Hands in the middle and one single word. It took them an hour to choose the word."], ["Rehearse it for real", "Lights, outfits and order of entry. They go through the whole evaluation night from start to finish."]],
    },
  },
  "batter-up": {
    effects: [train("dance"), party],
    text: {
      "pt-BR": [["Dançar até cansar", "Elas dançam com energia de final de campeonato. Ninguém fica no banco."], ["Jogar beisebol no corredor", "O taco é um rolo de papel, e a bola é uma meia. {o} faz o primeiro ponto."]],
      en: [["Dance it all out", "They dance like it's the last game of the season. Nobody sits on the bench."], ["Baseball in the hallway", "The bat is a paper roll and the ball is a sock. {o} scores the first run."]],
    },
  },
  "batter-up-out": {
    effects: [party, train("dance")],
    text: {
      "pt-BR": [["Festa de estreia no sofá", "Tem bolo, chapéu de papel e um cartaz de parabéns. A festa é para um grupo que nem sabe dela."], ["Estudar o clipe", "Elas anotam cada mudança de lugar no clipe. O caderno fica cheio de setas."]],
      en: [["Debut party on the couch", "There's cake, paper hats and a congratulations sign, for a group that doesn't even know about it."], ["Study the video", "They write down every change of position in the video. The notebook is full of arrows."]],
    },
  },
  "batter-up-24h": {
    effects: [post(100), train("visual")],
    text: {
      "pt-BR": [["Aproveitar o movimento", "Muita gente procura girl groups novos hoje. Um vídeo curto das nossas aparece na hora certa."], ["Escolher a nossa foto", "Elas tiram duzentas fotos para escolher uma. Escolhem a primeira."]],
      en: [["Ride the wave", "Lots of people are looking for new girl groups today. A short video of ours shows up at the right time."], ["Choose our photo", "They take two hundred photos to choose one. They choose the first."]],
    },
  },
  "batter-up-billboard": {
    effects: [train("variety"), { harmony: 2, all: { mood: 2, energy: -4 } }],
    text: {
      "pt-BR": [["Dizer oi em cinco idiomas", "Elas aprendem a dizer “oi” e “obrigada” em cinco idiomas. A pronúncia ainda precisa de treino."], ["Colar um mapa na parede", "Cada uma marca com um alfinete um lugar onde quer cantar um dia."]],
      en: [["Say hi in five languages", "They learn “hi” and “thank you” in five languages. The pronunciation still needs work."], ["Put a map on the wall", "Each of them pins a place where she wants to sing one day."]],
    },
  },
  "batter-up-100": {
    effects: [{ all: { mood: 5, energy: -4 } }, post(120)],
    text: {
      "pt-BR": [["Comemorar com um coral", "Elas cantam “BATTER UP” inteira, só com as vozes e palmas na mesa da cozinha."], ["Agradecer aos nossos fãs", "O número delas ainda é pequeno, então dá para agradecer a muita gente pelo nome."]],
      en: [["Celebrate with a choir", "They sing all of “BATTER UP” with just their voices and claps on the kitchen table."], ["Thank our own fans", "Our number is still small, so they can thank lots of people by name."]],
    },
  },
  "plan-2024": {
    effects: [together, train("charisma")],
    text: {
      "pt-BR": [["Fazer o plano do ano", "Uma folha grande, doze meses e muitas canetas. Janeiro já não tem mais espaço."], ["Fazer uma promessa", "Cada uma olha no espelho e diz em voz alta o que vai fazer em 2024."]],
      en: [["Plan the whole year", "One big sheet, twelve months and lots of pens. January has already run out of space."], ["Make a promise", "Each of them looks in the mirror and says out loud what she will do in 2024."]],
    },
  },
  "batter-up-200": {
    effects: [{ hype: 2, all: { energy: -4 } }, rest],
    text: {
      "pt-BR": [["Responder comentários", "Durante uma hora, elas respondem a tudo que os fãs perguntam. A pergunta campeã é sobre comida."], ["Apagar a luz mais cedo", "Nada de vigiar números hoje. Às dez da noite, a casa inteira já dorme."]],
      en: [["Answer comments", "For one hour, they answer everything the fans ask. The top question is about food."], ["Lights out early", "No watching numbers tonight. By ten, the whole house is asleep."]],
    },
  },
  "seven-versions": {
    effects: [{ all: { mood: 5, energy: -4 } }, train("vocal")],
    text: {
      "pt-BR": [["Cantar todas juntas", "Hoje ninguém tem parte: todas cantam a música inteira, ao mesmo tempo."], ["Refazer uma gravação", "Elas escutam uma gravação antiga e cantam de novo. A diferença aparece no primeiro verso."]],
      en: [["Sing it all together", "Nobody has a part today: they all sing the whole song at the same time."], ["Redo a recording", "They listen to an old recording and sing it again. You can hear the difference in the first verse."]],
    },
  },
  "stuck-in-the-middle": {
    effects: [train("vocal"), rest],
    text: {
      "pt-BR": [["Treinar notas longas", "Quem segura a nota por mais tempo ganha a última fatia de bolo. {n} ganhou."], ["Ouvir no escuro", "Luz apagada e música baixa. Ninguém fala, e metade delas dorme ali mesmo."]],
      en: [["Practice long notes", "Whoever holds the note longest gets the last slice of cake. {n} won."], ["Listen in the dark", "Lights off and the music low. Nobody talks, and half of them fall asleep right there."]],
    },
  },
  "mini-album-name": {
    effects: [{ harmony: 2, all: { mood: 2, energy: -4 } }, train("visual")],
    text: {
      "pt-BR": [["Inventar nomes de álbum", "A lista já tem quarenta nomes. O preferido da {o} é “Panela de Pressão”."], ["Desenhar uma capa", "Cada uma desenha a capa de um álbum imaginário. A da {n} tem um gato de óculos."]],
      en: [["Invent album names", "The list already has forty names. {o}'s favorite is “Pressure Cooker”."], ["Draw an album cover", "Each of them draws the cover of an imaginary album. {n}'s has a cat with glasses."]],
    },
  },
  "fan-meeting-tour": {
    effects: [post(150), train("variety")],
    text: {
      "pt-BR": [["Ler cartas dos fãs", "Elas leem as cartas em voz alta e respondem a dez. A mais longa tem quatro páginas."], ["Testar brincadeiras", "Elas testam cinco brincadeiras de palco. Três dão certo, e uma quebra um copo."]],
      en: [["Read fan letters", "They read the letters out loud and answer ten. The longest is four pages."], ["Test some games", "They try out five games for the stage. Three of them work, and one breaks a glass."]],
    },
  },
  babymons7er: {
    effects: [party, { hype: 2, all: { attrs: { charisma: 0.5 }, energy: -5 } }],
    text: {
      "pt-BR": [["Noite de álbum completo", "Uma faixa, um lanche. Elas chegam à última música sem conseguir comer mais nada."], ["Sonhar com o nosso álbum", "Elas gravam um áudio contando como seria o primeiro mini álbum delas. Os fãs adoram as ideias."]],
      en: [["Full album night", "One track, one snack. By the last song, nobody can eat another bite."], ["Dream of our own album", "They record a voice note about what their first mini album would be like. The fans love the ideas."]],
    },
  },
};

/** Words of the panel, in the news screen. */
export type IdeasCopy = { ask: string; did: string; open: (days: number) => string; go: string; stars: (n: number, all: number) => string; starHint: (each: number, harmony: number) => string; star: (harmony: number) => string; waits: string };
const COPY: Record<Locale, IdeasCopy> = {
  "pt-BR": {
    ask: "O que o nosso grupo faz depois dessa notícia?", did: "O que o nosso grupo fez", open: (d) => (d <= 0 ? "Último dia para escolher" : d === 1 ? "Dá para escolher até amanhã" : `Dá para escolher por mais ${d} dias`), go: "E o nosso grupo?",
    stars: (n, all) => `${n} de ${all} estrelas de inspiração`, starHint: (each, h) => `Cada ${each} notícias respondidas acendem uma estrela: +${h} de harmonia.`, star: (h) => `Estrela acesa: +${h} de harmonia`, waits: "Falta escolher",
  },
  en: {
    ask: "What does our group do after this news?", did: "What our group did", open: (d) => (d <= 0 ? "Last day to choose" : d === 1 ? "You can choose until tomorrow" : `You can choose for ${d} more days`), go: "And our group?",
    stars: (n, all) => `${n} of ${all} inspiration stars`, starHint: (each, h) => `Every ${each} pieces of news you answer light a star: +${h} harmony.`, star: (h) => `Star lit: +${h} harmony`, waits: "Not chosen yet",
  },
};
export const getIdeasCopy = (locale: Locale) => COPY[locale];

/** The two ideas in one language, with the names filled in. With nobody to name, the words that need a name use the group. */
export function getNewsIdeas(locale: Locale, id: string, vars: { n?: string; o?: string } = {}): { effects: NewsIdea["effects"]; ideas: { label: string; after: string }[] } | null {
  const idea = Object.hasOwn(NEWS_IDEAS, id) ? NEWS_IDEAS[id] : null;
  if (!idea) return null;
  const n = vars.n ?? "", fill = (s: string) => s.replaceAll("{n}", n).replaceAll("{o}", vars.o ?? n);
  return { effects: idea.effects, ideas: idea.text[locale].map(([label, after]) => ({ label: fill(label), after: fill(after) })) };
}
