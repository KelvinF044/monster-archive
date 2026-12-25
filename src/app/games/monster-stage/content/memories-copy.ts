import type { Locale } from "@/lib/i18n/config";

import type { MemoryId } from "../memories";

/**
 * Texts of the memory album (package P3). Each photo has a title, a caption (written by hand under
 * the photo, the manager remembering) and a hint for the empty frame, which never spoils the story.
 *
 * Placeholders in captions: {n} {o} {p} the first three people of the photo, {names} everybody,
 * {agency}, {m} the manager, and the facts of memories.ts: {grade} {client} {song} {staff} {room}.
 * `left` is the other caption of the Vanta memory, when she went away.
 * Sizes: title up to 28 characters, caption up to 110, hint up to 70.
 *
 * The captions tell what the picture can't show, so they stay true with any cast, grade or room. Only
 * firstClick needs a second person ({o}); all the others use at most {n}, the main one of the photo.
 * {grade} is needed by streetTop, showcaseTop and evalTop, {staff} (the person's name, not the id) by
 * firstStaff and staffStayed. blossoms, fair and radio are the choice that goes out (the first button of the scene);
 * finalNight is true for any score. Hints have no placeholders: they are read before anything happened.
 * In PT nothing agrees with {staff} (men and women) nor with the manager.
 */
export type MemoryText = { title: string; caption: string; hint: string; left?: string };

/**
 * Fase 2. Package 1: the wall got its first piece, and the seven sang the whole single to empty seats (any grade).
 * Package 2: the day of the shoot (nobody says which places nor who was in a scene) and a teaser on the big screen of the
 * street (any of the seven teasers). Both only need {n}, one of the seven.
 * Package 3: the release at midnight and the first stage, both true for any grade.
 * Package 4: the first music show (any place on the scoreboard), a trophy (any show, it may happen again) and the first autographs.
 * Package 5: the photos of the scenes, each one only for the choice that made it (firstSun and officialPhoto: any), the meeting
 * with the fan club ({n} is who read the letter) and the official photo of the seven.
 */
type DebutMemory = "concept" | "firstRehearsal" | "mvSet" | "countdown" | "midnight" | "firstStage" | "firstShow" | "trophy" | "signing"
  | "secretFriend" | "firstSun" | "snowShoot" | "sewingNight" | "seollal" | "corridor" | "fanMeeting" | "officialPhoto";
const DEBUT_PT: Record<DebutMemory, MemoryText> = {
  concept: { title: "A primeira peça", caption: "{n} leu o conceito em voz alta e a peça acendeu. A sala inteira aplaudiu uma parede.", hint: "Uma parede em branco, à espera de uma resposta." },
  firstRehearsal: { title: "Cadeiras vazias", caption: "As sete no palco, ninguém na plateia. No fim, {n} agradeceu assim mesmo, fila por fila.", hint: "Um palco inteiro e nenhum ingresso vendido." },
  mvSet: { title: "Ação!", caption: "{n} pediu a claquete emprestada “só até amanhã”. Ela mora em cima da geladeira desde então.", hint: "Um lugar que só existe enquanto a luz está acesa." },
  countdown: { title: "Do tamanho de um prédio", caption: "O nosso teaser no telão da rua. {n} tirou uma foto do telão, e eu tirei uma foto dela tirando a foto.", hint: "Uma calçada inteira olhando para cima." },
  midnight: { title: "Meia-noite no escritório", caption: "As sete em volta do mesmo computador. Quando a música saiu, {n} gritou tão alto que acordou a vizinha.", hint: "A noite em que sai o single de debut." },
  firstStage: { title: "O primeiro palco das sete", caption: "Antes de cantar, {n} me procurou do lado do palco e sorriu. Eu sorri de volta. Aí a música começou.", hint: "O dia em que as sete cantam juntas para uma plateia cheia." },
  firstShow: { title: "O primeiro programa", caption: "{n} achou a câmera certa no último segundo. Depois me contou que tinha procurado a música inteira.", hint: "O dia em que o grupo canta em um programa de música." },
  trophy: { title: "Primeiro lugar!", caption: "{n} segurou o troféu com as duas mãos e não soltou mais. No carro, ele foi com cinto de segurança.", hint: "Um troféu com o nome do grupo gravado na frente." },
  signing: { title: "Tarde de autógrafos", caption: "{n} assinou até acabar a tinta da caneta. Aí pediu outra emprestada para o primeiro fã da fila.", hint: "Uma mesa, uma caneta e uma fila de fãs." },
  secretFriend: { title: "O cachecol de três pontas", caption: "{n} e mais duas pessoas no mesmo cachecol, na festa de Natal da agência. Ninguém quis desfazer o nó.", hint: "Um Natal longe de casa, com presentes feitos à mão." },
  firstSun: { title: "Primeira manhã de 2024", caption: "{n} subiu a colina quase dormindo. Quando o céu clareou, foi a primeira a gritar “feliz ano novo”!", hint: "Uma colina, muito frio e o primeiro dia do ano." },
  snowShoot: { title: "Gravando na neve", caption: "Entre uma tomada e outra, {n} fez um boneco de neve. Dá para ver o boneco no fundo do MV.", hint: "Uma cena do MV que só existe porque nevou." },
  sewingNight: { title: "Sete agulhas", caption: "{n} costurou botões até tarde e pregou um deles na própria manga. O figurino ficou pronto a tempo.", hint: "Uma noite de agulha e linha antes do debut." },
  seollal: { title: "Sopa de Ano-Novo", caption: "{n} mostrou a tigela de tteokguk para a família na chamada de vídeo. A avó pediu a receita.", hint: "O Ano-Novo coreano, com a família na tela do celular." },
  corridor: { title: "Dois grupos, um corredor", caption: "{n} trocou balas com uma integrante da NOCTYRA. As duas estavam nervosas, e as duas riram disso.", hint: "Uma conversa com a NOCTYRA antes de subir ao palco." },
  fanMeeting: { title: "Todo mundo na foto", caption: "As sete na frente, os fãs atrás, todos de braços levantados. {n} ainda está com a carta na mão.", hint: "A primeira tarde só do grupo e do fã-clube." },
  officialPhoto: { title: "A foto oficial", caption: "O fotógrafo pediu para as sete pararem de rir. {n} tentou. A foto escolhida tem todas rindo.", hint: "Um retrato das sete para a parede do escritório." },
};
const DEBUT_EN: Record<DebutMemory, MemoryText> = {
  concept: { title: "The first piece", caption: "{n} read the concept out loud and the piece lit up. The whole room gave a wall a round of applause.", hint: "A blank wall, waiting for an answer." },
  firstRehearsal: { title: "Empty seats", caption: "All seven on stage, nobody in the seats. At the end {n} bowed anyway, one row at a time.", hint: "A whole stage and not one ticket sold." },
  mvSet: { title: "Action!", caption: "{n} borrowed the clapperboard “just until tomorrow.” It has lived on top of the fridge ever since.", hint: "A place that only exists while the lights are on." },
  countdown: { title: "As tall as a building", caption: "Our teaser on the big screen downtown. {n} took a photo of it. I took a photo of her taking the photo.", hint: "A whole sidewalk looking up." },
  midnight: { title: "Midnight at the office", caption: "All seven around one computer. When the song came out, {n} screamed so loud she woke up the neighbor.", hint: "The night the debut single comes out." },
  firstStage: { title: "The seven's first stage", caption: "Before the song, {n} looked at me from the stage and smiled. I smiled back. Then the music started.", hint: "The day all seven sing together for a full house." },
  firstShow: { title: "The first music show", caption: "{n} found the right camera in the very last second. She'd been looking for it the whole song.", hint: "The day the group sings on a music show." },
  trophy: { title: "First place!", caption: "{n} held the trophy with both hands and wouldn't let go. In the car, it got its own seat belt.", hint: "A trophy with the group's name engraved on the front." },
  signing: { title: "Autograph session", caption: "{n} signed until her pen ran out of ink. Then she borrowed one from the first fan in line.", hint: "A table, a pen and a line of fans." },
  secretFriend: { title: "The scarf with three ends", caption: "{n} and two others in the same scarf at the agency's Christmas party. Nobody wanted to untie it.", hint: "A Christmas away from home, with handmade presents." },
  firstSun: { title: "First morning of 2024", caption: "{n} climbed the hill half asleep. When the sky got light, she was the first to shout “happy new year.”", hint: "A hill, a lot of cold and the first day of the year." },
  snowShoot: { title: "Filming in the snow", caption: "Between takes, {n} built a snowman. Tak Nari let it stay in the background of the MV.", hint: "An MV scene that only exists because it snowed." },
  sewingNight: { title: "Seven needles", caption: "{n} sewed buttons until late and stitched one to her own sleeve. The outfits were ready in time.", hint: "A night of needles and thread before the debut." },
  seollal: { title: "New Year's soup", caption: "{n} held up her bowl of tteokguk on the video call. Her grandma asked for the recipe.", hint: "Korean New Year, with family on the phone screen." },
  corridor: { title: "Two groups, one hallway", caption: "{n} traded candy with a member of NOCTYRA. They were both nervous, and they both laughed about it.", hint: "A chat with NOCTYRA before going on stage." },
  fanMeeting: { title: "Everyone in the photo", caption: "The seven in front and the fans behind them, arms up. {n} was still holding the letter she'd just read.", hint: "The first afternoon with just the group and the fan club." },
  officialPhoto: { title: "The official photo", caption: "The photographer told the seven to stop laughing. {n} tried. In the one we chose, they're all laughing.", hint: "A portrait of the seven for the office wall." },
};

const PT: Record<MemoryId, MemoryText> = {
  // Fase 0
  opening: {
    title: "A chave da porta",
    caption: "A Han Seol me deu a chave e um aviso: “puxa e empurra com o joelho”. A porta abriu na terceira.",
    hint: "O dia em que a porta abriu.",
  },
  firstThree: {
    title: "Três malas",
    caption: "Três meninas, três malas, duas camas. A terceira a gente montou às onze da noite, com uma faca de manteiga.",
    hint: "As primeiras a chegar.",
  },
  firstJob: {
    title: "O primeiro cachê",
    caption: "{n} voltou com o cachê num envelope. “Segura, pra ver quanto pesa.” Não pesava nada. Segurei um tempão.",
    hint: "O primeiro dinheiro que a casa ganhou.",
  },
  firstStreet: {
    title: "A primeira calçada",
    caption: "Antes de começar, {n} contou até três. Depois até oito. Depois até vinte. No vinte e um, cantou.",
    hint: "Tem palco que não vende ingresso.",
  },
  firstClick: {
    title: "A mesma piada",
    caption: "{n} e {o} riram da mesma coisa no mesmo segundo. Mais ninguém achou graça. Nem precisava.",
    hint: "Algumas duplas se entendem sem combinar.",
  },
  birthday: {
    title: "Um pedido só dela",
    caption: "{n} soprou a vela e não contou o pedido. Passou a noite olhando pra gente como se já tivesse ganhado.",
    hint: "Um dia por ano, a casa inteira cochicha.",
  },
  lateNight: {
    title: "Duas da manhã",
    caption: "A luz da sala estava acesa. Fiquei um minuto na porta antes de falar. {n} ainda não sabe desse minuto.",
    hint: "Nem toda luz acesa é esquecimento.",
  },
  vanta: {
    title: "O carro preto",
    caption: "O não mais caro da minha vida. {n} perguntou se eu tinha certeza. Eu tinha, desde o primeiro ensaio.",
    left: "Assinei, e a casa ficou mais rica e mais quieta. {n} deixou a cama arrumada. Ela nunca arrumava.",
    hint: "Uma visita que não tira o casaco.",
  },
  cafeOpen: {
    title: "A mesa grande",
    caption: "Comprei uma mesa grande demais. No primeiro jantar, as cadeiras chegaram mais perto, e ela deixou de ser.",
    hint: "Um dia a escada vai ter cheiro de pão.",
  },
  streetTop: {
    title: "Mais uma! Mais uma!",
    caption: "Nota {grade}. Ninguém queria ir embora. {n} agradeceu tanto que a gente perdeu o último ônibus.",
    hint: "Quando a calçada ficar pequena.",
  },
  fullHouse: {
    title: "Casa cheia",
    caption: "Sete escovas de dentes no mesmo copo. Comprei um copo maior. Depois comprei outro, por via das dúvidas.",
    hint: "Quando não couber mais uma escova no copo.",
  },
  christmas: {
    title: "Natal em Mapo",
    caption: "O amigo secreto durou nove minutos. Todo mundo já sabia de todo mundo. A Han Seol ganhou três pares de meia.",
    hint: "Um 25 de dezembro com gente em casa.",
  },
  showcase: {
    title: "Vinte de dezembro",
    caption: "{n} foi a primeira a pisar no palco. Parou, olhou pro chão e pisou de novo, pra ter certeza.",
    hint: "Uma noite, uma música, três nomes no cartaz.",
  },
  showcaseTop: {
    title: "O cartão do investidor",
    caption: "Nota {grade}. Guardei o cartão do investidor. Atrás, {n} escreveu “que medo” e desenhou uma estrela.",
    hint: "Uma noite de dezembro em que deu tudo certo.",
  },
  newsDay: {
    title: "Sete silhuetas",
    caption: "Um pôster da YG no celular e a sala inteira em silêncio. Até alguém dizer: “tá, vamos ensaiar?”",
    hint: "O dia em que o ensaio parou.",
  },
  // Fase 1
  newYear: {
    title: "Primeiro de janeiro",
    caption: "{n} escreveu uma promessa, dobrou e me pediu pra guardar até dezembro. Está na gaveta. Eu não li.",
    hint: "A primeira foto do calendário novo.",
  },
  firstEval: {
    title: "A primeira lista",
    caption: "{n} em primeiro. Prendi a lista na geladeira com o ímã de melancia. O papel ficou todo marcado de dedo.",
    hint: "Uma folha presa na geladeira.",
  },
  traineeOfMonth: {
    title: "A foto do mês",
    caption: "Pendurei a foto da {n} no mural. De manhã, tinha uma coroa desenhada. A caneta era dela.",
    hint: "Tem um lugar vazio no mural.",
  },
  evalTop: {
    title: "Lê de novo",
    caption: "Nota {grade}. {n} pediu pra Han Seol ler de novo. A Han Seol leu três vezes, cada vez mais alto.",
    hint: "Um dia a banca fica sem ter o que corrigir.",
  },
  firstStaff: {
    title: "Mais uma caneca",
    caption: "{staff} chegou com uma caixa e perguntou onde tinha tomada. Em duas horas, sabia o nome de todo mundo.",
    hint: "Quem não canta também faz falta.",
  },
  staffStayed: {
    title: "O barquinho",
    caption: "{staff} me deu o convite da Vanta dobrado em barquinho. Está na minha mesa, navegando em cima das contas.",
    hint: "Tem convite que volta dobrado.",
  },
  studioOpen: {
    title: "Doze segundos",
    caption: "Primeira gravação no estúdio novo: doze segundos de risada. Não apaguei. Não vou apagar.",
    hint: "A porta fecha e o bairro some.",
  },
  dormOpen: {
    title: "Luz apagada às onze",
    caption: "Cama nova pra todo mundo. Às onze fui apagar a luz e os colchões estavam no chão, um do lado do outro.",
    hint: "Uma noite com banho quente de primeira.",
  },
  practiceOpen: {
    title: "Três portas",
    caption: "Três salas novas, e ensaiaram todas na mesma. Perguntei por quê. “Porque sim” foi a resposta inteira.",
    hint: "Lugar de sobra pra abrir os braços.",
  },
  harmonyHigh: {
    title: "Sem música",
    caption: "Esbarrei no botão e desliguei a música no meio do ensaio. Ninguém percebeu. Foram no tempo até o fim.",
    hint: "Quando uma respira e as outras entram.",
  },
  fans3000: {
    title: "Três mil",
    caption: "Três mil fãs. {n} quis responder todo mundo. Parou no 41 pra jantar, voltou, e ainda está lá.",
    hint: "Mais gente do que cabe na nossa rua.",
  },
  firstVideo: {
    title: "O primeiro play",
    caption: "{n} viu o próprio vídeo por entre os dedos. No terceiro replay, tirou a mão. No quinto, pediu pipoca.",
    hint: "Um minuto só dela.",
  },
  allVideos: {
    title: "Sete minutos",
    caption: "Sete vídeos em fila, na parede da sala. Cada uma tapou os olhos no próprio e gritou no das outras.",
    hint: "Quando todas tiverem dito oi.",
  },
  recording: {
    title: "Luz vermelha",
    caption: "{n} pediu silêncio até pra geladeira. A luz acendeu, e o corredor inteiro prendeu o ar atrás da porta.",
    hint: "Atrás do vidro do estúdio.",
  },
  songOut: {
    title: "Agora é de todo mundo",
    caption: "Na volta pra casa, uma janela tocava a nossa música. {n} parou embaixo e não falou nada até o fim.",
    hint: "Uma música que só este prédio conhece.",
  },
  fandom: {
    title: "Eles têm nome",
    caption: "{n} escreveu o nome num papel e colou na janela, virado pra rua. Lá embaixo, acendeu uma luz. E outra.",
    hint: "Quem espera na calçada também merece um nome.",
  },
  blossoms: { title: "Uma semana por ano", caption: "Pétala no kimbap, pétala na toalha, pétala no nariz da {n}. Ninguém avisou. Eu também não.", hint: "Dura uma semana, em abril." },
  fair: { title: "Cachê: uma melancia", caption: "Choveu no segundo refrão e ninguém foi embora. {n} jura que tinha combinado com a nuvem.", hint: "Um palco pequeno, no verão, perto de casa." },
  radio: { title: "A letra inteira", caption: "Han Seol cantou até o fim. {n} segurou a segunda voz e, com a outra mão, a minha manga.", hint: "Uma fita cassete no fundo de uma gaveta." },
  finalNight: { title: "Última nota", caption: "Depois da última nota, um segundo de silêncio. {n} contou. Diz que nele coube o ano inteiro.", hint: "Uma noite diante da banca, com o ano inteiro dentro." },
  ourSeven: { title: "As nossas sete", caption: "Sete nomes no quadro, com caneta permanente. {n} foi conferir se saía. Não saiu. Nem do dedo dela.", hint: "Quando não faltar mais nenhum nome." },
  ...DEBUT_PT,
};
const EN: Record<MemoryId, MemoryText> = {
  // Fase 0
  opening: {
    title: "The key to the door",
    caption: "Han Seol gave me the key and a warning: “pull, then use your knee.” It opened on the third try.",
    hint: "The day the door opened.",
  },
  firstThree: {
    title: "Three suitcases",
    caption: "Three girls, three suitcases, two beds. We built the third one at eleven at night, with a butter knife.",
    hint: "The first ones through the door.",
  },
  firstJob: {
    title: "The first paycheck",
    caption: "{n} got her first pay in an envelope. “Feel how heavy it is.” It weighed nothing. I held it for ages.",
    hint: "The first money this house ever made.",
  },
  firstStreet: {
    title: "The first sidewalk",
    caption: "Before the song, {n} counted to three. Then to eight. Then to twenty. On twenty-one, she sang.",
    hint: "Some stages don't sell tickets.",
  },
  firstClick: {
    title: "The same joke",
    caption: "{n} and {o} laughed at the same thing at once. Nobody else got it. Nobody else had to.",
    hint: "Some pairs just get each other.",
  },
  birthday: {
    title: "A wish of her own",
    caption: "{n} blew out the candle and kept the wish to herself. All night she looked at us like it had come true.",
    hint: "One day a year, the whole house whispers.",
  },
  lateNight: {
    title: "Two in the morning",
    caption: "The practice room light was on. I stood at the door for a whole minute. {n} still doesn't know.",
    hint: "Not every light is left on by accident.",
  },
  vanta: {
    title: "The black car",
    caption: "The most expensive no of my life. {n} asked if I was sure. I had been since her very first practice.",
    left: "I signed, and the house got richer and quieter. {n} left her bed made. She never used to make it.",
    hint: "A visitor who keeps his coat on.",
  },
  cafeOpen: {
    title: "The big table",
    caption: "I bought a table that was far too big. At the first dinner every chair moved in a little, and it wasn't.",
    hint: "One day the stairs will smell like bread.",
  },
  streetTop: {
    title: "One more! One more!",
    caption: "Grade {grade}. Nobody wanted to leave. {n} said thank you so many times that we missed the last bus.",
    hint: "When the sidewalk gets too small.",
  },
  fullHouse: {
    title: "Full house",
    caption: "Seven toothbrushes in one cup. I bought a bigger cup. Then I bought another one, just in case.",
    hint: "When one more toothbrush won't fit.",
  },
  christmas: {
    title: "Christmas in Mapo",
    caption: "Our Secret Santa stayed secret for nine minutes. Han Seol got three pairs of socks and wore them all.",
    hint: "A December 25 with people in the house.",
  },
  showcase: {
    title: "December 20",
    caption: "{n} was the first to step on stage. She stopped, looked down and stepped again, just to make sure.",
    hint: "One night, one song, three names on the poster.",
  },
  showcaseTop: {
    title: "The investor's card",
    caption: "Grade {grade}. I kept the investor's card. On the back, {n} wrote “I was so scared” and drew a star.",
    hint: "A December night when it all went right.",
  },
  newsDay: {
    title: "Seven silhouettes",
    caption: "A YG poster on a phone, and the whole room went quiet. Then someone said, “so... do we practice?”",
    hint: "The day practice stopped.",
  },
  // Fase 1
  newYear: {
    title: "January first",
    caption: "{n} wrote down a promise, folded it and asked me to keep it until December. It's in my drawer. Unread.",
    hint: "The first photo on the new calendar.",
  },
  firstEval: {
    title: "The first list",
    caption: "{n} came first. I put the list on the fridge with the watermelon magnet. It's covered in fingerprints.",
    hint: "A sheet of paper on the fridge.",
  },
  traineeOfMonth: {
    title: "Photo of the month",
    caption: "I pinned {n}'s photo to the board. By morning someone had drawn a crown on it. The pen was hers.",
    hint: "There's an empty spot on the board.",
  },
  evalTop: {
    title: "Read it again",
    caption: "Grade {grade}. {n} asked Han Seol to read it again. She read it three times, louder every time.",
    hint: "One day the panel runs out of corrections.",
  },
  firstStaff: {
    title: "One more mug",
    caption: "{staff} walked in with a box, looking for an outlet. In two hours we were all on a first-name basis.",
    hint: "We also need people who don't sing.",
  },
  staffStayed: {
    title: "The paper boat",
    caption: "{staff} handed me Vanta's invitation folded into a little boat. It's on my desk, sailing over the bills.",
    hint: "Some invitations come back folded.",
  },
  studioOpen: {
    title: "Twelve seconds",
    caption: "First recording in the new studio: twelve seconds of laughing. I didn't delete it. I'm not going to.",
    hint: "The door shuts and the street disappears.",
  },
  dormOpen: {
    title: "Lights out at eleven",
    caption: "New beds for everybody. At eleven I went to turn off the light and the mattresses were on the floor, in a row.",
    hint: "A night with hot water on the first try.",
  },
  practiceOpen: {
    title: "Three doors",
    caption: "Three new rooms, and they all practiced in the same one. I asked why. “Because” was the whole answer.",
    hint: "Enough space to stretch your arms.",
  },
  harmonyHigh: {
    title: "No music",
    caption: "I bumped the switch and cut the music mid-practice. Nobody noticed. They stayed on the beat to the end.",
    hint: "When one breathes in and the others follow.",
  },
  fans3000: {
    title: "Three thousand",
    caption: "Three thousand fans. {n} wanted to answer them all. She broke for dinner at 41. She's still at it.",
    hint: "More people than our street can hold.",
  },
  firstVideo: {
    title: "The first play",
    caption: "{n} watched her own video through her fingers. By replay three, no hands. By five, she wanted popcorn.",
    hint: "One minute, all hers.",
  },
  allVideos: {
    title: "Seven minutes",
    caption: "Seven videos in a row, up on the wall. They all hid during their own and screamed during everyone else's.",
    hint: "Once everyone has said hi.",
  },
  recording: {
    title: "Red light",
    caption: "{n} even asked the fridge to be quiet. The light came on, and the whole hallway held its breath.",
    hint: "Behind the studio glass.",
  },
  songOut: {
    title: "It's everybody's now",
    caption: "On the way home, a window was playing our song. {n} stood under it and said nothing until the end.",
    hint: "A song only this building knows.",
  },
  fandom: {
    title: "They have a name",
    caption: "{n} wrote the name on paper and taped it to the window. Down below, a light came on. Then another.",
    hint: "People who wait outside deserve a name too.",
  },
  blossoms: { title: "One week a year", caption: "Petals on the kimbap, petals on the blanket, one on {n}'s nose. Nobody told her. Neither did I.", hint: "It lasts one week, in April." },
  fair: { title: "The fee: one watermelon", caption: "It rained on the second chorus and nobody left. {n} swears she had a deal with the cloud.", hint: "A small stage, in summer, around the corner." },
  radio: { title: "All the words", caption: "Han Seol sang it to the end. {n} held the harmony and, with her other hand, my sleeve.", hint: "A cassette tape at the back of a drawer." },
  finalNight: { title: "The last note", caption: "After the last note, one second of silence. {n} counted it. She says the whole year fit inside.", hint: "One night in front of the panel, with a whole year in it." },
  ourSeven: { title: "Our seven", caption: "Seven names on the board, in permanent marker. {n} tried to rub it off. It stayed. On her finger too.", hint: "When there are no names left to add." },
  ...DEBUT_EN,
};

export function getMemoryText(locale: Locale, id: MemoryId, vars: Record<string, string | number | undefined> = {}): MemoryText {
  const raw = (locale === "pt-BR" ? PT : EN)[id];
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (all, key: string) => String(vars[key] ?? all));
  return { title: fill(raw.title), caption: fill(raw.caption), hint: fill(raw.hint), ...(raw.left ? { left: fill(raw.left) } : {}) };
}
