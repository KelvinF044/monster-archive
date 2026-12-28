import type { HabitQuestion, ScaleQuestion } from "./quiz";

/** Habits and tastes the members shared. Sources of every option: docs/which-member.md. */
export const HABITS: readonly HabitQuestion[] = [
  {
    kind: "habit", ask: { pt: "O dia foi péssimo. Como você melhora?", en: "It was an awful day. How do you feel better?" },
    options: [
      { member: "ruka", text: { pt: "Danço até o estresse ir embora", en: "I dance until the stress is gone" } },
      { member: "pharita", text: { pt: "Escrevo no diário o que senti", en: "I write what I felt in my journal" } },
      { member: "ahyeon", text: { pt: "Ouço música olhando para o teto", en: "I listen to music staring at the ceiling" } },
      { member: "rora", text: { pt: "Durmo. Amanhã já passou", en: "I sleep. It is over by tomorrow" } },
      { member: "chiquita", text: { pt: "Converso com a minha mãe", en: "I talk to my mom" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Na hora de arrumar a casa, você é quem…", en: "When it is time to tidy up, you are the one who…" },
    options: [
      { member: "ruka", text: { pt: "filma a confusão dando risada", en: "films the mess while laughing" } },
      { member: "asa", text: { pt: "lembra cada pessoa da sua tarefa", en: "reminds everyone of their chores" } },
      { member: "rora", text: { pt: "vai para o fogão e cuida da comida", en: "heads to the kitchen and takes care of the food" } },
      { member: "chiquita", text: { pt: "torce para ninguém lembrar da sua louça", en: "hopes nobody remembers your dishes" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Uma tarde inteira livre. O que você faz?", en: "A whole afternoon off. What do you do?" },
    options: [
      { member: "ruka", text: { pt: "Faço pilates", en: "I do Pilates" } },
      { member: "pharita", text: { pt: "Ando sem pressa por um lugar novo", en: "I take a slow walk somewhere new" } },
      { member: "asa", text: { pt: "Escrevo letras ou crio uma música", en: "I write lyrics or make a song" } },
      { member: "ahyeon", text: { pt: "Procuro uma roupa que combine comigo", en: "I look for clothes that suit me" } },
      { member: "rami", text: { pt: "Tento aprender algo que nunca fiz", en: "I try to learn something I have never done" } },
      { member: "rora", text: { pt: "Fotografo a paisagem com uma câmera antiga", en: "I photograph the scenery with an old camera" } },
      { member: "chiquita", text: { pt: "Abro caixinhas surpresa para a coleção", en: "I open blind boxes for my collection" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Primeiro dia em um lugar onde você não conhece ninguém:", en: "First day somewhere you know nobody:" },
    options: [
      { member: "pharita", text: { pt: "falo pouco no começo, por timidez", en: "I say little at first, out of shyness" } },
      { member: "asa", text: { pt: "faço muitas perguntas", en: "I ask a lot of questions" } },
      { member: "ahyeon", text: { pt: "observo e tento resolver por conta própria", en: "I watch and try to work things out by myself" } },
      { member: "rami", text: { pt: "solto uma piada para quebrar o gelo", en: "I tell a joke to break the ice" } },
      { member: "chiquita", text: { pt: "logo já falo com todo mundo", en: "I am soon talking to everyone" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "O que mais dizem sobre você?", en: "What do people say about you the most?" },
    options: [
      { member: "ruka", text: { pt: "Que tenho carisma", en: "That I have charisma" } },
      { member: "pharita", text: { pt: "Que tenho elegância e estilo", en: "That I am elegant and have style" } },
      { member: "asa", text: { pt: "Que busco a perfeição", en: "That I am a perfectionist" } },
      { member: "ahyeon", text: { pt: "Que tenho maturidade", en: "That I am mature" } },
      { member: "rami", text: { pt: "Que faço todo mundo rir", en: "That I make everyone laugh" } },
      { member: "rora", text: { pt: "Que passo calma e explico bem", en: "That I am calm and explain things well" } },
      { member: "chiquita", text: { pt: "Que sou uma fofura e falo com todo mundo", en: "That I am cute and outgoing" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Faltam cinco minutos para subir no palco. Você…", en: "Five minutes before going on stage, you…" },
    options: [
      { member: "ruka", text: { pt: "passa a coreografia mais uma vez", en: "go through the choreography once more" } },
      { member: "ahyeon", text: { pt: "pensa: “vou me divertir, sem arrependimentos”", en: "think: “I will have fun, with no regrets”" } },
      { member: "rami", text: { pt: "já imagina o que vai improvisar", en: "are already imagining what to improvise" } },
      { member: "chiquita", text: { pt: "nem sente medo, só quer entrar logo", en: "feel no fear, you just want to get out there" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Noite de filme com a turma. Você…", en: "Movie night with everyone. You…" },
    options: [
      { member: "ruka", text: { pt: "já tem um drama para indicar", en: "already have a drama to recommend" } },
      { member: "pharita", text: { pt: "sugere um anime", en: "suggest an anime" } },
      { member: "asa", text: { pt: "ri tão alto que ninguém ouve o filme", en: "laugh so loud nobody hears the movie" } },
      { member: "ahyeon", text: { pt: "aceita tudo, menos terror", en: "are fine with anything but horror" } },
      { member: "rora", text: { pt: "leva uma sobremesa de chocolate", en: "bring a chocolate dessert" } },
      { member: "chiquita", text: { pt: "escolhe Harry Potter", en: "pick Harry Potter" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Qual roupa é a sua cara?", en: "Which outfit is so you?" },
    options: [
      { member: "ruka", text: { pt: "Estilo de rua, com boné e óculos escuros", en: "Streetwear with a cap and sunglasses" } },
      { member: "pharita", text: { pt: "Jaqueta de couro preta e um colar", en: "A black leather jacket and a necklace" } },
      { member: "asa", text: { pt: "Um look que só fica pronto com chapéu ou cachecol", en: "A look that is only ready with a hat or a scarf" } },
      { member: "ahyeon", text: { pt: "Calça justa, jaqueta e bota pesada", en: "Skinny pants, a jacket and chunky boots" } },
      { member: "rami", text: { pt: "Calça bem larga, no estilo hip-hop", en: "Very wide pants, hip-hop style" } },
      { member: "rora", text: { pt: "Saia com uma blusa fofa", en: "A skirt with a cute top" } },
      { member: "chiquita", text: { pt: "Camiseta bem grande e óculos escuros", en: "An oversized T-shirt and sunglasses" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Qual frase você colocaria na parede do quarto?", en: "Which line would you put on your bedroom wall?" },
    options: [
      { member: "ruka", text: { pt: "“Viver sem arrependimentos”", en: "“Live with no regrets”" } },
      { member: "pharita", text: { pt: "“Encarar muitos desafios”", en: "“Take on many challenges”" } },
      { member: "asa", text: { pt: "“Viver do meu jeito”", en: "“Live as myself”" } },
      { member: "ahyeon", text: { pt: "“Nunca perder a humildade”", en: "“Always stay humble”" } },
      { member: "rami", text: { pt: "“Esforço”", en: "“Effort”" } },
      { member: "rora", text: { pt: "“Quanto mais treino, mais resultado”", en: "“The more I practice, the more it pays off”" } },
      { member: "chiquita", text: { pt: "“Viver feliz e sem estresse”", en: "“Live happily, without stress”" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Você acabou de chegar a um país novo. Primeira parada:", en: "You just arrived in a new country. First stop:" },
    options: [
      { member: "ruka", text: { pt: "um café famoso da cidade", en: "a well-known local café" } },
      { member: "pharita", text: { pt: "qualquer rua que eu ainda não conheça", en: "any street I have not seen yet" } },
      { member: "asa", text: { pt: "as lojas de roupa", en: "the clothes shops" } },
      { member: "ahyeon", text: { pt: "um lugar para provar a comida típica", en: "somewhere to try the local food" } },
      { member: "rora", text: { pt: "a beira do mar, sem pressa", en: "the seaside, with no hurry" } },
      { member: "chiquita", text: { pt: "o parque temático", en: "the theme park" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "A turma quer pular de bungee jump. Você…", en: "Everyone wants to go bungee jumping. You…" },
    options: [
      { member: "ruka", text: { pt: "diz: “segurança em primeiro lugar!”", en: "say: “safety first!”" } },
      { member: "pharita", text: { pt: "gosta de emoção, mas não dessa altura toda", en: "like a bit of a thrill, but not that high up" } },
      { member: "ahyeon", text: { pt: "quer ver como é, por pura curiosidade", en: "want to see what it is like, out of curiosity" } },
      { member: "rami", text: { pt: "topa, porque adora um desafio", en: "are in, because you love a challenge" } },
      { member: "chiquita", text: { pt: "já está no começo da fila", en: "are already first in line" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Deu fome. O que você quer agora?", en: "You are hungry. What do you want right now?" },
    options: [
      { member: "ruka", text: { pt: "Malatang, que me deixa feliz", en: "Malatang, it makes me happy" } },
      { member: "asa", text: { pt: "Balas de goma, para comparar os sabores", en: "Gummies, to compare the flavors" } },
      { member: "ahyeon", text: { pt: "Algo apimentado, mesmo que eu sofra", en: "Something spicy, even if I suffer" } },
      { member: "rami", text: { pt: "Um café, com calma", en: "A coffee, taking my time" } },
      { member: "rora", text: { pt: "Uma sobremesa de chocolate", en: "A chocolate dessert" } },
      { member: "chiquita", text: { pt: "Ramen", en: "Ramen" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Você tem uma noite só para criar. O que sai?", en: "You have a night just to create. What do you make?" },
    options: [
      { member: "pharita", text: { pt: "Um desenho para colorir, cheio de cor", en: "A coloring page, full of color" } },
      { member: "asa", text: { pt: "Um verso novo", en: "A new verse" } },
      { member: "ahyeon", text: { pt: "Um desenho de flores e borboletas", en: "A drawing of flowers and butterflies" } },
      { member: "rami", text: { pt: "Uma melodia que inventei na hora", en: "A melody I made up on the spot" } },
      { member: "rora", text: { pt: "Uma música no piano", en: "A song on the piano" } },
      { member: "chiquita", text: { pt: "Uma arte digital", en: "A piece of digital art" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "No grupo de amigos, você é quem…", en: "In your group of friends, you are the one who…" },
    options: [
      { member: "ruka", text: { pt: "manda memes e fotos engraçadas", en: "sends memes and funny photos" } },
      { member: "pharita", text: { pt: "parece a irmã mais velha", en: "feels like the older sister" } },
      { member: "asa", text: { pt: "percebe na hora quem está sem energia", en: "notices right away who is tired" } },
      { member: "ahyeon", text: { pt: "mantém a calma quando algo sai errado", en: "stays calm when something goes wrong" } },
      { member: "rami", text: { pt: "faz palhaçada até todo mundo rir", en: "clowns around until everyone laughs" } },
      { member: "rora", text: { pt: "toma a frente e guia a turma", en: "takes the lead and guides everyone" } },
      { member: "chiquita", text: { pt: "ri das menores coisas", en: "laughs at the smallest things" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Dia de chuva, sem sair de casa. Você…", en: "A rainy day at home. You…" },
    options: [
      { member: "ruka", text: { pt: "limpa o quarto e adora", en: "clean your room and love it" } },
      { member: "pharita", text: { pt: "liga para a família e para os amigos", en: "call your family and friends" } },
      { member: "asa", text: { pt: "testa uma receita nova", en: "try a new recipe" } },
      { member: "rami", text: { pt: "lê um livro com calma", en: "read a book in peace" } },
      { member: "rora", text: { pt: "vê filmes e séries enquanto desenha", en: "watch movies and shows while drawing" } },
      { member: "chiquita", text: { pt: "pede comida gostosa para dividir com a turma", en: "order something tasty to share with everyone" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Apareceu um problema difícil. O que você faz?", en: "A hard problem shows up. What do you do?" },
    options: [
      { member: "ruka", text: { pt: "Vou direto procurar a solução", en: "I go straight for the solution" } },
      { member: "pharita", text: { pt: "Converso com pessoas que pensam diferente", en: "I talk to people who think differently" } },
      { member: "asa", text: { pt: "Repito até ficar perfeito", en: "I do it over until it is perfect" } },
      { member: "ahyeon", text: { pt: "Testo primeiro o que acho certo", en: "I first try what I think is right" } },
      { member: "rami", text: { pt: "Confio em mim para resolver", en: "I trust myself to work it out" } },
      { member: "rora", text: { pt: "Treino mais, e o resultado vem", en: "I practice more, and it pays off" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Qual presente faria o seu dia?", en: "Which gift would make your day?" },
    options: [
      { member: "ruka", text: { pt: "Uma peça de uma loja que eu acompanho", en: "Something from a shop I keep an eye on" } },
      { member: "pharita", text: { pt: "Um passeio para ver girafas e aves", en: "A trip to see giraffes and birds" } },
      { member: "asa", text: { pt: "Uma bolsa ou um acessório novo", en: "A new bag or accessory" } },
      { member: "rami", text: { pt: "Aulas de um instrumento", en: "Lessons on an instrument" } },
      { member: "rora", text: { pt: "Algo de Harry Potter", en: "Something from Harry Potter" } },
      { member: "chiquita", text: { pt: "Uma pelúcia para a coleção", en: "A plushie for the collection" } },
    ],
  },
  {
    kind: "habit", ask: { pt: "Qual destas coisas você dispensa?", en: "Which of these can you do without?" },
    options: [
      { member: "ruka", text: { pt: "Lugares muito altos", en: "Very high places" } },
      { member: "pharita", text: { pt: "Areia da praia nos pés", en: "Beach sand on my feet" } },
      { member: "ahyeon", text: { pt: "Filme de terror", en: "A horror movie" } },
      { member: "rora", text: { pt: "Sorvete de menta com chocolate", en: "Mint chocolate ice cream" } },
      { member: "chiquita", text: { pt: "Louça para lavar", en: "Dishes to wash" } },
    ],
  },
];

/** Six questions for each scale of the MBTI. The answer to the left goes to the first letter. */
export const SCALES: readonly ScaleQuestion[] = [
  {
    kind: "scale", axis: 0, ask: { pt: "Depois de um dia cheio de gente, você…", en: "After a day full of people, you…" },
    left: { pt: "quer continuar com a turma", en: "want to stay with everyone" }, right: { pt: "precisa de um tempo só seu", en: "need some time alone" },
  },
  {
    kind: "scale", axis: 0, ask: { pt: "Quando surge uma ideia, você…", en: "When you have an idea, you…" },
    left: { pt: "já conta para todo mundo", en: "tell everyone right away" }, right: { pt: "guarda até ter certeza", en: "keep it until you are sure" },
  },
  {
    kind: "scale", axis: 0, ask: { pt: "Em uma festa, você…", en: "At a party, you…" },
    left: { pt: "conversa com muita gente", en: "talk to a lot of people" }, right: { pt: "fica com duas ou três pessoas", en: "stay with two or three people" },
  },
  {
    kind: "scale", axis: 0, ask: { pt: "Uma chamada de vídeo sem avisar. Você…", en: "A video call out of the blue. You…" },
    left: { pt: "atende na hora", en: "pick up right away" }, right: { pt: "prefere que mandem mensagem", en: "would rather get a message" },
  },
  {
    kind: "scale", axis: 0, ask: { pt: "Para pensar melhor, você…", en: "To think better, you…" },
    left: { pt: "fala em voz alta com alguém", en: "talk it over with someone" }, right: { pt: "fica em silêncio", en: "stay quiet" },
  },
  {
    kind: "scale", axis: 0, ask: { pt: "Seu fim de semana perfeito tem…", en: "Your perfect weekend has…" },
    left: { pt: "encontros do começo ao fim", en: "people to meet from start to finish" }, right: { pt: "sofá, coberta e nenhum compromisso", en: "a couch, a blanket and no plans" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Para aprender uma coreografia nova, você…", en: "To learn a new choreography, you…" },
    left: { pt: "repete passo por passo até sair igual", en: "repeat it step by step until it matches" }, right: { pt: "pega a ideia e completa do seu jeito", en: "get the idea and fill in the rest your way" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Uma conversa boa é sobre…", en: "A good conversation is about…" },
    left: { pt: "coisas que aconteceram de verdade", en: "things that really happened" }, right: { pt: "teorias e “e se…?”", en: "theories and “what if…?”" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Em uma música nova, você repara primeiro…", en: "In a new song, you first notice…" },
    left: { pt: "nos sons e nos detalhes", en: "the sounds and the details" }, right: { pt: "no que ela faz imaginar", en: "what it makes you imagine" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Para montar um móvel, você…", en: "To put furniture together, you…" },
    left: { pt: "segue o manual, passo a passo", en: "follow the manual, step by step" }, right: { pt: "olha a foto e vai descobrindo", en: "look at the picture and figure it out" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Você confia mais…", en: "You trust more…" },
    left: { pt: "no que já viveu", en: "what you have been through" }, right: { pt: "no seu pressentimento", en: "your gut feeling" },
  },
  {
    kind: "scale", axis: 1, ask: { pt: "Contando uma história, você…", en: "Telling a story, you…" },
    left: { pt: "conta tudo na ordem certa", en: "tell everything in the right order" }, right: { pt: "pula de uma ideia para a outra", en: "jump from one idea to another" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Uma pessoa amiga conta um problema. Primeiro você…", en: "A friend tells you about a problem. First you…" },
    left: { pt: "procura uma solução", en: "look for a solution" }, right: { pt: "acolhe o que ela sente", en: "care for how they feel" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Em uma decisão difícil, pesa mais…", en: "In a hard decision, what counts more is…" },
    left: { pt: "o que faz mais sentido", en: "what makes the most sense" }, right: { pt: "como cada pessoa vai se sentir", en: "how each person will feel" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Quando alguém critica o seu trabalho, você prefere…", en: "When someone reviews your work, you prefer…" },
    left: { pt: "que fale direto", en: "to hear it straight" }, right: { pt: "que fale com cuidado", en: "to hear it gently" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Qual elogio faria o seu dia?", en: "Which compliment would make your day?" },
    left: { pt: "“Você é muito competente”", en: "“You are so good at this”" }, right: { pt: "“Você faz bem para as pessoas”", en: "“You make people feel good”" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Duas pessoas da turma brigaram. Você…", en: "Two of your friends had a fight. You…" },
    left: { pt: "tenta entender quem tem razão", en: "try to work out who is right" }, right: { pt: "cuida para ninguém sair magoado", en: "make sure nobody ends up hurt" },
  },
  {
    kind: "scale", axis: 2, ask: { pt: "Para dar um presente, você procura algo…", en: "When you give a gift, you look for something…" },
    left: { pt: "que vai ser útil", en: "useful" }, right: { pt: "que vai emocionar", en: "touching" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Sua viagem ideal tem…", en: "Your ideal trip has…" },
    left: { pt: "roteiro pronto, com horários", en: "a plan ready, with times" }, right: { pt: "só a passagem, o resto se decide lá", en: "just the ticket, the rest is decided there" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Com um prazo pela frente, você…", en: "With a deadline ahead, you…" },
    left: { pt: "termina antes e fica em paz", en: "finish early and relax" }, right: { pt: "rende mais na última hora", en: "work best at the last minute" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Sua mala de viagem fica pronta…", en: "Your suitcase is ready…" },
    left: { pt: "dias antes", en: "days before" }, right: { pt: "quase na hora de sair", en: "almost when it is time to leave" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Mudaram os planos de última hora. Você…", en: "The plans changed at the last minute. You…" },
    left: { pt: "sente um incômodo e reorganiza tudo", en: "feel uneasy and rearrange everything" }, right: { pt: "acha até mais divertido", en: "find it even more fun" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Sua mesa costuma ficar…", en: "Your desk is usually…" },
    left: { pt: "com cada coisa no lugar", en: "with everything in its place" }, right: { pt: "em uma bagunça que só você entende", en: "a mess only you understand" },
  },
  {
    kind: "scale", axis: 3, ask: { pt: "Suas listas de tarefas…", en: "Your to-do lists…" },
    left: { pt: "acabam com tudo riscado", en: "end up all crossed off" }, right: { pt: "somem antes de você terminar", en: "vanish before you finish" },
  },
];
