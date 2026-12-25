import type { Locale } from "@/lib/i18n/config";

import type { Camera, Moment, MvBudget, MvPiece, MvSet } from "../mv.ts";

/**
 * Fase 2, package 2: words of the music video. News of the day and log: debut-news.ts.
 *
 * The director is a fictional adult, Tak Nari. She looks at everything through a cardboard tube and tells life as if it were
 * a script: place, time of day, what happens, cut. Short sentences. She never scolds: a lost take is an extra.
 * What has to be true: nobody says which places were chosen, who is in a scene, the name of the group or of the song
 * (only shareText, with its vars). `miss` never says that it costs a lot. The lines of the places are the pictures.
 * `premiere.lines` are Han Seol's, true for any four places. In PT the player has no gender.
 * Sizes: labels up to 24 characters (places and buttons 20), the rest 90. Lists: 4 versions, any of them fits.
 */
export type MvCopy = {
  studio: {
    title: string; hint: string; steps: Record<"scenes" | "shoot" | "edit" | "send", string>;
    scene: (n: number) => string; pickSet: string; pickCast: string; pickCamera: string; castSizes: string; loved: string; missing: (names: string) => string; suggest: string;
    /** `line`: who she is. `habit`: a small thing to see on the card. The lists are her own voice, on the set. */
    director: { name: string; role: string; line: string; habit: string; plan: string[]; rolling: string[]; perfect: string[]; good: string[]; miss: string[]; edit: string[]; sent: string[] };
    action: string; cut: string; shoot: string; shootAll: string; again: string; next: string; back: string; send: string; poor: string; tired: (names: string) => string; away: (names: string) => string;
    editHint: string; energy: Record<1 | 2 | 3, string>; energyOf: string; days: (n: number) => string; points: (n: number) => string; takes: string; editing: (days: number) => string;
  };
  sets: Record<MvSet, { name: string; line: string }>;
  cameras: Record<Camera, { name: string; hint: string }>;
  moments: Record<Moment, { name: string; asks: string }>;
  budget: Record<MvBudget, { name: string; hint: string }>;
  premiere: {
    title: string; ready: string; play: string; pause: string; again: string; save: string; saving: string; saved: string; cantSave: string; share: string; shareText: (title: string, group: string) => string;
    score: string; pieces: Record<MvPiece, string>; /** The scene filmed in the snow (story). */ snow: string; done: string; lines: Record<"low" | "mid" | "high", string[]>;
    /** On the last card of the video. The name of the group comes after `by`, the director's after `directed`. */
    credits: { by: string; directed: string; starring: string; thanks: string };
  };
  /** On the wall of the room. */
  wall: Record<"locked" | "free" | "editing" | "ready", string>;
};

const pt: MvCopy = {
  studio: {
    title: "Gravação do MV", hint: "Quatro cenas. O lugar, quem aparece e a câmera são escolha sua.", steps: { scenes: "Cenas", shoot: "Filmagem", edit: "Montagem", send: "Finalização" },
    scene: (n) => `Cena ${n}`, pickSet: "Lugar", pickCast: "Quem aparece", pickCamera: "Câmera", castSizes: "Uma, duas, três ou as sete.", loved: "A cara do conceito", missing: (n) => `Ainda sem cena: ${n}`, suggest: "Sugestão da casa",
    director: {
      name: "Tak Nari", role: "Direção do MV", line: "Narra a própria vida como roteiro: lugar, hora, o que acontece, corta.", habit: "Olha tudo por um canudo de papelão. Se baixar, é porque gostou.",
      plan: [
        "Interior. Cabeça da diretora. Tudo vazio. Podem mobiliar.",
        "Quatro lugares, quatro ideias, um canudo de papelão. Vamos.",
        "Perto para contar segredo, em volta para fazer festa. A câmera obedece.",
        "Mesa. Dia. Ninguém decidiu nada ainda. Adoro esta cena.",
      ],
      rolling: [
        "Esperem o rosto certo. Ele passa rápido e não avisa.",
        "Interior. Luz acesa. O estúdio inteiro prende o ar.",
        "Câmera rodando. Canudo no olho. Nenhum espirro, por favor.",
        "Silêncio no estúdio. Barriga da diretora, isso vale para você.",
      ],
      perfect: [
        "Baixei o canudo. Eu nunca baixo o canudo.",
        "Corta. Interior. Coração da diretora. Fogos de artifício.",
        "Essa fica. A claquete vai para uma moldura.",
        "Close na diretora, chorando com discrição. Corta. Corta mesmo.",
      ],
      good: [
        "Corta. Diretora com meio sorriso. O outro meio está guardado.",
        "Valeu. A montagem vai me mandar um bolo por essa.",
        "Boa. Eu assistiria a isso em pé, num elevador lotado.",
        "Gostei. O canudo balançou, e ele não balança à toa.",
      ],
      miss: [
        "O rosto certo passou correndo. Dá para usar, dá para refazer.",
        "Tomada perdida é figurante: aparece pouco e ninguém repara.",
        "Corta. A câmera piscou primeiro. Eu vi.",
        "Serve. Na montagem, um corte rápido esconde até elefante.",
      ],
      edit: [
        "Quatro cenas na mesa. A mais calma quer ser a ponte. Escutem o que ela diz.",
        "Montar é fazer mala: põe, tira, senta em cima, põe de novo.",
        "Refrão e final querem correria. A ponte quer um copo d'água.",
        "Assistam sem som. Se o pé bater mesmo assim, a ordem está certa.",
      ],
      sent: [
        "Interior. Ilha de edição. Vários dias. Eu, um biscoito e vocês na tela.",
        "Fim da filmagem. Sobem os créditos. Desce o almoço.",
        "Agora me deixem no escuro com um teclado. É assim que eu fico feliz.",
        "Vou cortar tudo o que sobrou. Começo pelo meu dedo na lente.",
      ],
    },
    action: "Ação!", cut: "Agora!", shoot: "Filmar", shootAll: "Deixar com a equipe", again: "Filmar de novo", next: "Continuar", back: "Voltar", send: "Finalizar o MV", poor: "Falta dinheiro no caixa para este orçamento.", tired: (n) => `Sem energia para filmar: ${n}`, away: (n) => `Fora a trabalho: ${n}`,
    editHint: "Cada momento da música pede uma energia. Troque as cenas de lugar até combinar.", energy: { 1: "Calma", 2: "Viva", 3: "No máximo" }, energyOf: "Energia", days: (n) => (n === 1 ? "1 dia" : `${n} dias`), points: (n) => (n > 0 ? `+${n} na nota do MV` : "Sem extra na nota"), takes: "Tomadas", editing: (d) => (d <= 1 ? "Fica pronto amanhã" : `Fica pronto em ${d} dias`),
  },
  sets: {
    ballroom: { name: "Salão ao luar", line: "Um lustre, luar pelas janelas e um chão de espelho que repete cada passo." },
    warehouse: { name: "Galpão vermelho", line: "O ventilador fatia a luz, e o andaime assiste de camarote." },
    laundry: { name: "Lavanderia", line: "Máquinas de toda cor, bolhas no ar e nenhuma meia com par." },
    rink: { name: "Pista de patins", line: "Um globo de espelhos enorme no teto e uma parede inteira de ondas laranja e creme." },
    clouds: { name: "Lua de papel", line: "Estrelas penduradas por um fio, nuvens no chão e uma escadinha até a lua." },
    rooftop: { name: "Terraço com neve", line: "Neve que ninguém pisou, um fio de luzinhas e a cidade ainda acordada." },
    platform: { name: "Plataforma vazia", line: "O trem abre a porta, quentinho por dentro. Ninguém desce. Ninguém tem pressa." },
    arcade: { name: "Fliperama", line: "Telas acesas dos dois lados e bichinhos que nenhuma garra conseguiu pegar." },
  },
  cameras: {
    push: { name: "Aproximar", hint: "Chega perto devagar, como quem vai ouvir um segredo. Acalma a cena." },
    track: { name: "Acompanhar", hint: "Anda ao lado, no mesmo passo. A energia fica a do lugar." },
    orbit: { name: "Girar", hint: "Dá a volta em todo mundo e sai tonta. Põe mais energia na cena." },
  },
  moments: {
    opening: { name: "Abertura", asks: "Pede uma cena viva, que faça a pessoa largar o que está fazendo." },
    chorus: { name: "Refrão", asks: "Pede energia no máximo. É a hora de afastar o sofá." },
    bridge: { name: "Ponte", asks: "Pede calma. A música respira, e a câmera respira junto." },
    finale: { name: "Final", asks: "Pede energia no máximo outra vez. É a imagem que fica na cabeça." },
  },
  budget: {
    simple: { name: "Simples", hint: "Roupas e cenários inclusos, e uma equipe que cabe numa van. O mais rápido." },
    full: { name: "Completo", hint: "Roupas e cenários inclusos, e tempo para acertar cada luz." },
    grand: { name: "Grandioso", hint: "Tudo incluso, até a grua. O que mais ajuda na nota, o mais caro e o mais demorado." },
  },
  premiere: {
    title: "O nosso MV", ready: "O MV está pronto", play: "Assistir", pause: "Pausar", again: "Ver de novo", save: "Salvar o vídeo", saving: "Gravando o vídeo...", saved: "Vídeo salvo neste aparelho.", cantSave: "Este navegador não grava vídeo. A imagem funciona em todos.", share: "Compartilhar imagem", shareText: (t, g) => `${g}, “${t}”: o MV que a minha agência fez no Monster Stage.`,
    score: "Nota do MV", snow: "Cena extra na neve", pieces: { sets: "Lugares", cast: "Quem aparece", takes: "Tomadas", order: "Montagem", everyone: "As sete em cena", budget: "Orçamento" }, done: "Voltar à sala",
    lines: {
      low: [
        "Tem cara de primeiro. Vou guardar justamente por isso.",
        "Tem um corte torto no meio. Já é o meu pedaço preferido.",
        "Daqui a uns anos vocês vão rir deste MV. E pedir para ver outra vez.",
        "Não é o mais caprichado do mundo. É o nosso. Aumentem o som.",
      ],
      mid: [
        "Me inclinei para a frente duas vezes. A cadeira é testemunha.",
        "Bonito. Teve uma hora em que esqueci que conhecia todo mundo.",
        "Prendi o ar no refrão. Podem anotar como elogio.",
        "Ficou bom de verdade. Procurei um defeito para dizer e achei só um.",
      ],
      high: [
        "Vou ver de novo. É trabalho. Estou conferindo.",
        "Acabou, e eu continuei olhando para a tela preta.",
        "Chamem a vizinhança. Chamem a padaria. Eu seguro a porta.",
        "Trinta segundos, e esqueci onde tinha deixado o chá.",
      ],
    },
    credits: { by: "Um MV de", directed: "Direção", starring: "Com", thanks: "Até o próximo play" },
  },
  wall: { locked: "Primeiro, a música", free: "Hora de filmar", editing: "Na ilha de edição", ready: "Pronto para assistir" },
};

const en: MvCopy = {
  studio: {
    title: "The MV shoot", hint: "Four scenes. The place, the faces and the camera are up to you.", steps: { scenes: "Scenes", shoot: "Shoot", edit: "Edit", send: "Finish" },
    scene: (n) => `Scene ${n}`, pickSet: "Place", pickCast: "Who's in it", pickCamera: "Camera", castSizes: "One, two, three or all seven.", loved: "So this concept", missing: (n) => `No scene yet: ${n}`, suggest: "House suggestion",
    director: {
      name: "Tak Nari", role: "MV director", line: "Narrates her own life like a script: place, time, what happens, cut.", habit: "Looks at everything through a cardboard tube. If she lowers it, she loves it.",
      plan: [
        "Interior. The director's head. Completely empty. Start moving furniture in.",
        "Four places, four ideas, one cardboard tube. Let's go.",
        "Close for a secret, all the way around for a party. The camera does as it's told.",
        "A table. Daytime. Nobody has decided anything. I love this scene.",
      ],
      rolling: [
        "Wait for the right face. It's quick, and it doesn't knock.",
        "Interior. Lights up. A whole studio holding its breath.",
        "Camera's rolling. Tube's up. No sneezing, please.",
        "Quiet on set. Director's stomach, that means you too.",
      ],
      perfect: [
        "I lowered the tube. I never lower the tube.",
        "Cut. Interior. The director's heart. Fireworks.",
        "That's the one. I'm framing the clapperboard.",
        "Close-up on the director, crying tastefully. Cut. No, really, cut.",
      ],
      good: [
        "Cut. The director gives half a smile. The other half is in storage.",
        "Got it. The editing room is going to bake me a cake for that.",
        "Nice. I'd watch that standing up in a packed elevator.",
        "I liked that. The tube wobbled, and it doesn't wobble for just anything.",
      ],
      miss: [
        "The right face ran straight past us. We can use it, or go again.",
        "A lost take is an extra. It's on screen for a second and nobody minds.",
        "Cut. The camera blinked first. I saw it.",
        "It'll do. One quick cut can hide an elephant.",
      ],
      edit: [
        "Four scenes on the table. The calm one wants to be the bridge. Hear it out.",
        "Editing is packing a suitcase: in, out, sit on it, in again.",
        "The chorus and the finale want to run. The bridge wants a glass of water.",
        "Watch it with the sound off. If your foot still taps, the order is right.",
      ],
      sent: [
        "Interior. Editing room. Several days. Me, a cookie and all of you on a screen.",
        "End of shoot. Roll credits. Bring on lunch.",
        "Now leave me in the dark with a keyboard. This is me being happy.",
        "I'm cutting everything we don't need, starting with my thumb on the lens.",
      ],
    },
    action: "Action!", cut: "Now!", shoot: "Shoot", shootAll: "Leave it to the crew", again: "Shoot it again", next: "Continue", back: "Back", send: "Finish the MV", poor: "Not enough cash for this budget.", tired: (n) => `Too tired to shoot: ${n}`, away: (n) => `Away on a job: ${n}`,
    editHint: "Every moment of the song asks for its own energy. Swap scenes until they match.", energy: { 1: "Calm", 2: "Lively", 3: "All the way up" }, energyOf: "Energy", days: (n) => (n === 1 ? "1 day" : `${n} days`), points: (n) => (n > 0 ? `+${n} on the MV score` : "No extra points"), takes: "Takes", editing: (d) => (d <= 1 ? "Ready tomorrow" : `Ready in ${d} days`),
  },
  sets: {
    ballroom: { name: "Moonlit ballroom", line: "A chandelier, moonlit windows and a mirror floor that repeats every step." },
    warehouse: { name: "Red warehouse", line: "The big fan slices up the light. The scaffolding has the best seat in the house." },
    laundry: { name: "Bubble laundromat", line: "Machines in every color, bubbles in the air, not one matching sock." },
    rink: { name: "Roller rink", line: "A giant mirror ball up top and a whole wall of orange and cream waves." },
    clouds: { name: "Paper moon", line: "Stars on strings, clouds on the floor and a little ladder up to the moon." },
    rooftop: { name: "Snowy rooftop", line: "Snow nobody has stepped on, a string of lights and a city that's still up." },
    platform: { name: "Empty platform", line: "The train opens its doors, all warm inside. Nobody gets off. Nobody's in a hurry." },
    arcade: { name: "Game arcade", line: "Glowing screens on both sides and plushies no claw has ever caught." },
  },
  cameras: {
    push: { name: "Move in", hint: "Comes closer slowly, like it's about to hear a secret. Calms the scene down." },
    track: { name: "Follow", hint: "Walks right beside them, step for step. The place sets the energy." },
    orbit: { name: "Circle", hint: "Runs a lap around everybody and comes back dizzy. Adds energy." },
  },
  moments: {
    opening: { name: "Opening", asks: "Wants a lively scene, one that makes people put down whatever they're holding." },
    chorus: { name: "Chorus", asks: "Wants the energy all the way up. Time to push the couch back." },
    bridge: { name: "Bridge", asks: "Wants calm. The song takes a breath, and so does the camera." },
    finale: { name: "Finale", asks: "All the way up again. This is the picture they'll go to bed with." },
  },
  budget: {
    simple: { name: "Simple", hint: "Clothes and sets included, and a crew that fits in one van. The fastest." },
    full: { name: "Full", hint: "Clothes and sets included, plus time to get every light right." },
    grand: { name: "Grand", hint: "Everything included, even the crane. Best for the score, slowest and priciest." },
  },
  premiere: {
    title: "Our MV", ready: "The MV is ready", play: "Watch", pause: "Pause", again: "Watch again", save: "Save the video", saving: "Recording the video...", saved: "Video saved on this device.", cantSave: "This browser can't record video. The picture works everywhere.", share: "Share the picture", shareText: (t, g) => `${g}, “${t}”: the MV my agency made in Monster Stage.`,
    score: "MV score", snow: "Extra scene in the snow", pieces: { sets: "Places", cast: "Who's in it", takes: "Takes", order: "Editing", everyone: "All seven on screen", budget: "Budget" }, done: "Back to the room",
    lines: {
      low: [
        "It looks like a first one. That's exactly why I'm keeping it.",
        "There's a crooked cut in the middle. It's already my favorite bit.",
        "A few years from now you'll laugh at this MV. Then you'll ask to see it again.",
        "It isn't the fanciest one out there. It's ours. Turn it up.",
      ],
      mid: [
        "I leaned forward twice. Ask the chair.",
        "Lovely. For a moment there I forgot I knew everybody.",
        "I held my breath at the chorus. You may write that down as a compliment.",
        "It's really good. I looked for something to complain about and found one thing.",
      ],
      high: [
        "I'm watching it again. It's work. I'm checking something.",
        "It ended, and I kept looking at the black screen.",
        "Call the neighbors. Call the bakery. I'll hold the door.",
        "Thirty seconds, and I have no idea where I put my tea.",
      ],
    },
    credits: { by: "A music video by", directed: "Directed by", starring: "Starring", thanks: "See you next play" },
  },
  wall: { locked: "First, the song", free: "Time to shoot", editing: "In the editing room", ready: "Ready to watch" },
};

export const getMvCopy = (locale: Locale): MvCopy => (locale === "pt-BR" ? pt : en);
