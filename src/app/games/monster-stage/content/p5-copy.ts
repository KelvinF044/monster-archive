import type { Locale } from "@/lib/i18n/config";

import type { Rank } from "../engine";
import type { FinalGoal, Position } from "../final";
import type { EvalType } from "../phase1";

/**
 * Words of package P5 outside the dated scenes: the final evaluation, the lineup of seven, the end of the
 * Fase, the BABYMONSTER news and the diary. In PT nothing agrees with the player, who has no gender here.
 *
 * Lists are read through the helpers at the end of the file (finalComment, lineupLine, finalTip).
 * Sizes: titles up to 28 characters, buttons up to 24, everything else up to 110 with a 10-letter name in {n}.
 */
export type FinalBand = "high" | "mid" | "low";
export type LineupKind = "same" | "close" | "bold";
type Band6 = Record<FinalBand, string[]>;
type P5Copy = {
  scene: { choose: string; next: string; skip: string; close: string; changed: string };
  goals: { title: string; ready: string; items: Record<FinalGoal, string>; night: (days: number) => string; passed: string;
    /** What to do about a goal that is still open; `left` is how many are missing. */
    missing: Record<FinalGoal, (left: number) => string>;
  };
  /** Han Seol in the last week, from 7 days before to the day before. Only with the four goals met: with one missing, say goals.missing. */
  finalTips: string[];
  final: {
    title: string; hint: string; solo: string; song: string; songHint: string; go: string;
    resultTitle: string; line: string; soloAverage: string; songScore: string; average: string; passed: string; failed: string; toLineup: string; toMentor: string;
    /** What the panel says about a solo; {n} is the trainee. Han Seol's lines of `panel.free`: they fit any performance. */
    comments: Band6;
    /** The same, in the voice of who judges that type: Choi Hana (vocal), Lee Dongmin (dance), Oh Taeyang (rap), Han Seol (free). */
    panel: Record<EvalType, Band6>;
  };
  positions: Record<Position, { name: string; what: string }>;
  lineup: {
    title: string; hint: string; reserve: string; suggest: string; clear: string; empty: string; panel: string; fit: string; confirm: string; sure: string; missing: (n: number) => string;
    /** Han Seol about a set of positions, from the closest to the panel's idea to the most daring. */
    mentor: Record<LineupKind, string>;
    /** Three versions of each; the first is the one of `mentor`. */
    mentorLines: Record<LineupKind, string[]>;
    /** A position given to somebody the panel had not suggested for it; {n} is who got it. */
    against: Record<Position, string>;
  };
  done: { title: string; text: string; debut: (date: string) => string; keep: string; keepHint: string; newGame: string; share: string; next: string; numbers: { days: string; evals: string; fans: string; hype: string; harmony: string };
    /** The poster of the seven: who presents, the title over the faces and the line under them. */
    poster: { presents: (agency: string) => string; title: string; caption: string };
  };
  news: { title: string; fresh: string; empty: string; source: string; watch: string; real: string };
  diary: { title: string; empty: string; chose: string; ahead: string; again: string };
};

/* What the panel says in the final evaluation: six of each. Han Seol's (free) never name what was performed. */
const PT_PANEL: Record<EvalType, Band6> = {
  vocal: {
    high: [
      "Eu ia dizer “respire”, {n}. Quem esqueceu de respirar fui eu.",
      "Fechei o caderno no primeiro verso, {n}. Não tinha o que anotar.",
      "A sua última nota ainda está lá no teto do salão, {n}. Ninguém quis tirar.",
      "{n}, você cantou para uma pessoa só. E cada um aqui achou que era para si.",
      "Guarde bem essa voz, {n}. Vão pedir por ela a vida inteira.",
      "{n}, eu procurei onde você respira. Não achei. Parabéns.",
    ],
    mid: [
      "{n}, afinada do começo ao fim. Agora pode soltar um pouco o volante.",
      "A voz é firme, {n}. Falta confiar no silêncio entre uma frase e outra.",
      "Você economizou fôlego para o final, {n}. Da próxima vez, gaste tudo.",
      "O segundo verso já era outra pessoa, {n}. Comece por ela.",
      "Bonito, {n}. A voz chegou primeiro, e o coração, meio compasso depois.",
      "Tem uma nota que só você faz assim, {n}. Descubra qual é e more nela.",
    ],
    low: [
      "Faltou ar, não faltou coragem, {n}. Ar a gente treina.",
      "A voz tremeu, {n}, mas não foi embora. É por ela que a gente começa.",
      "{n}, eu já ouvi você cantar no corredor. Traga o corredor pra cá.",
      "A nota ficou na prateleira de cima, {n}. Eu te empresto a escada.",
      "Você correu para acabar logo, {n}. Da próxima vez, passeie.",
      "{n}, chá morno, cama e amanhã de novo. A sua voz é maior que esta noite.",
    ],
  },
  dance: {
    high: [
      "Limpo. É só isso que eu tenho a dizer, {n}. É o maior elogio que eu tenho.",
      "Eu contei até oito, {n}. Você já estava no próximo oito, me esperando.",
      "Nada a corrigir, {n}. Vou rever o vídeo à noite. Não vou achar nada.",
      "{n}, minha sobrancelha subiu sozinha.",
      "O chão nem percebeu que você estava lá, {n}. A plateia percebeu.",
      "{n}, eu ia pedir “de novo”. Não por erro. Por mim.",
    ],
    mid: [
      "Sete tempos perfeitos, {n}. Depois a gente conversa sobre o oitavo.",
      "Os braços chegaram, {n}. O olhar chegou um pouco depois.",
      "Firme, {n}. Agora faça igual, sem me deixar ver que está contando.",
      "Você pisou no lugar certo, {n}. Falta pisar como dona do lugar.",
      "A primeira metade foi limpa, {n}. A segunda foi corajosa. Quero as duas juntas.",
      "Você melhorou, {n}. Eu reparo. Só não costumo avisar.",
    ],
    low: [
      "Você se perdeu no quatro e se achou no sete, {n}. Tem gente que não se acha.",
      "O pé sabia, {n}. A cabeça atrapalhou. Amanhã, menos cabeça.",
      "Do começo, {n}. Não é bronca. É convite.",
      "{n}, eu sei o que você faz na sala. Traga aquilo pra cá.",
      "Errou e continuou, {n}. Isso eu não consigo ensinar. O resto eu ensino.",
      "Faltou chão hoje, {n}. Chão se constrói. Oito tempos por dia.",
    ],
  },
  rap: {
    high: [
      "{n}! TIME! Alguém esfria esse microfone, que ele saiu pelando!",
      "Eu pisquei e perdi três rimas, {n}. Exijo replay.",
      "Cada sílaba no lugar, {n}. Até a minha avó entendeu, e ela nem veio.",
      "Você não correu atrás da batida, {n}. Ela é que correu atrás de você.",
      "Eu tinha uma crítica pronta, {n}. Rasguei. Olha os papeizinhos.",
      "{n}, eu levantei da cadeira e não lembro quando. Isso é flow, time.",
    ],
    mid: [
      "Boa, {n}! Agora diz a última palavra como se a casa fosse sua.",
      "Tá no tempo, {n}, e tá no tom. Só falta a cara de quem sabe que é bom.",
      "Primeiro verso, uau. Segundo verso, opa. No terceiro você voltou, {n}!",
      "Você sorriu no meio da rima, {n}. Faz isso SEMPRE.",
      "Gostei, {n}. Só não engole o fim da frase, que o fim é a sobremesa.",
      "A rima chegou na hora, {n}. Da próxima vez, ela chega de óculos escuros.",
    ],
    low: [
      "A letra fugiu e você inventou outra, {n}. E RIMOU. Respeito.",
      "Calma, {n}! A batida não vai embora sem você.",
      "Tropeçou na terceira linha e não caiu, {n}. Já é meio caminho, time.",
      "Energia eu senti, {n}. Palavra, só metade. Amanhã a gente acha a outra.",
      "O nervosismo pegou o seu microfone, {n}. Amanhã você pega de volta.",
      "Devagar também é flow, {n}. Vamos devagar até ficar perigoso.",
    ],
  },
  free: {
    high: [
      "{n}, eu parei de anotar no primeiro minuto.",
      "Isso já é palco, {n}. A cadeira de trainee ficou pequena.",
      "Eu conheço esse brilho, {n}. Vi de perto, há muito tempo. Cuide bem dele.",
      "Hoje eu não vi uma trainee, {n}. Vi um cartaz.",
      "Quando perguntarem quem descobriu você, {n}, diga que foi você.",
      "Entrou alguma coisa no meu olho, {n}. Pode descer. Já passa.",
    ],
    mid: [
      "{n}, firme do começo ao fim. O brilho está a um passo.",
      "Dá pra ver o caminho inteiro que você andou, {n}.",
      "Bom, {n}. Agora faça igual com vinte mil pessoas olhando.",
      "Você entrou pedindo licença e saiu em casa, {n}. Na próxima, entre em casa.",
      "Um pouco de tudo, {n}, e tudo no lugar. Falta uma pitada de ousadia.",
      "Gostei mais do que vou admitir, {n}. Pronto, admiti.",
    ],
    low: [
      "O nervosismo falou mais alto hoje, {n}. Você é maior que isso.",
      "Você quis mostrar tudo de uma vez, {n}. Me mostre uma coisa só. A melhor.",
      "Noite difícil também conta, {n}. Eu já tive uma pior, e olha eu aqui.",
      "Você olhou pro chão, {n}. A gente estava aqui em cima, torcendo.",
      "{n}, hoje sobrou pressa e faltou sopa. Eu resolvo as duas coisas.",
      "A nota é de hoje, {n}. Você não é.",
    ],
  },
};
const PT_LINEUP: Record<LineupKind, string[]> = {
  same: [
    "Igualzinho ao meu caderno. Ou você leu, ou a gente pensa parecido.",
    "Nem precisei de borracha. É essa a lista.",
    "A banca inteira concordou. Isso nunca aconteceu, nem na hora de pedir o almoço.",
  ],
  close: [
    "Eu faria uma troca ou outra. Mas gostei do seu jeito de olhar pra elas.",
    "Quase a minha lista. O “quase” é a parte que me deixou pensando.",
    "Tem uma escolha aí que eu não teria coragem de fazer. Ainda bem que quem faz é você.",
  ],
  bold: [
    "Ousado. A banca vai discutir isso até o café acabar. Eu quero ver no palco.",
    "O Dongmin pediu pra sentar. Ele já estava sentado. Continue.",
    "Não é a lista do caderno. É a lista de quem viu essas meninas todo dia. Vale também.",
  ],
};

const pt: P5Copy = {
  scene: { choose: "O que você faz?", next: "Continuar", skip: "Pular a cena", close: "Fechar", changed: "O que mudou" },
  goals: {
    title: "Avaliação final", ready: "Tudo pronto para a avaliação final",
    items: { team: "7 trainees na agência", evals: "6 avaliações mensais", videos: "7 vídeos de apresentação no ar", song: "Música de pré-debut lançada" },
    night: (d) => (d === 0 ? "A avaliação final é hoje!" : d === 1 ? "A avaliação final é amanhã" : `Avaliação final em ${d} dias`),
    passed: "As sete estão escolhidas",
    missing: {
      team: (n) => `${n === 1 ? "Falta 1 trainee" : `Faltam ${n} trainees`} para sermos sete. A próxima pode estar numa audição.`,
      evals: (n) => `${n === 1 ? "Falta 1 avaliação mensal" : `Faltam ${n} avaliações mensais`}. Tem uma em todo último dia do mês.`,
      videos: (n) => `${n === 1 ? "Falta 1 vídeo de apresentação" : `Faltam ${n} vídeos de apresentação`} no ar. O público quer saber o nome de todas.`,
      song: () => "Falta lançar a música de vocês. Primeiro o Estúdio, depois a gravação, depois o palco.",
    },
  },
  finalTips: [
    "Falta uma semana. Nada de passo novo agora: o que está no pé já está bom.",
    "Repare em quem anda quieta demais. Um chá e cinco minutos resolvem mais do que um ensaio.",
    "Energia e humor entram na nota. Cama também é ensaio.",
    "Ensaiem a música de vocês uma vez com a luz apagada. O ouvido aprende o caminho sozinho.",
    "Já pensou no que cada uma vai mostrar? O ponto forte dela costuma saber a resposta.",
    "São sete lugares. Olhe pra elas mais uma vez, sem olhar pras notas.",
    "É amanhã. Fiz sopa. Quem falar em nota lava a louça.",
  ],
  final: {
    title: "Avaliação final", hint: "Primeiro, cada uma sozinha diante da banca. Depois, a música de vocês, juntas. A média precisa ser B ou mais.",
    solo: "Sozinha", song: "A música do grupo", songHint: "Vale 30% da média final. O treino do ano pesa mais que o reflexo da hora.", go: "Abrir as cortinas",
    resultTitle: "A banca decidiu", line: "Linha do debut: B", soloAverage: "Média das sete melhores", songScore: "A música", average: "Média final",
    passed: "Aprovadas", failed: "Ainda não", toLineup: "Escolher as sete", toMentor: "Falar com a Han Seol",
    comments: PT_PANEL.free, panel: PT_PANEL,
  },
  positions: {
    leader: { name: "Líder", what: "Segura o grupo quando a luz apaga. Carisma, variedades e um pouco de tudo." },
    vocal: { name: "Vocal principal", what: "A nota que todo mundo espera. Vocal." },
    dance: { name: "Dançarina principal", what: "Puxa a coreografia. Dança." },
    rap: { name: "Rapper principal", what: "O verso que muda a música. Rap." },
    visual: { name: "Visual", what: "O rosto do cartaz. Visual." },
    center: { name: "Center", what: "O lugar para onde todo mundo olha. Carisma e visual." },
    maknae: { name: "Maknae", what: "A mais nova das sete." },
  },
  lineup: {
    title: "As nossas sete", hint: "Sete lugares, uma posição para cada. Toque numa trainee e depois na posição.",
    reserve: "Reservas", suggest: "Usar a sugestão da banca", clear: "Começar de novo", empty: "Vaga aberta", panel: "Sugestão da banca", fit: "Encaixe do grupo",
    confirm: "Confirmar a escalação", sure: "Depois de confirmar, as sete não mudam mais.", missing: (n) => (n === 1 ? "Falta 1 posição" : `Faltam ${n} posições`),
    mentor: { same: PT_LINEUP.same[0], close: PT_LINEUP.close[0], bold: PT_LINEUP.bold[0] }, mentorLines: PT_LINEUP,
    against: {
      leader: "{n} na liderança? Ontem ela organizou a geladeira por ordem alfabética. Pode dar muito certo.",
      vocal: "{n} na nota mais alta? Vou avisar os vidros da vizinhança.",
      dance: "{n} puxando a coreografia? O Dongmin levantou uma sobrancelha. A esquerda, que é a boa.",
      rap: "{n} no rap? O Taeyang já está batucando na mesa. É assim que ele diz sim.",
      visual: "{n} no rosto do cartaz? Então a gente imprime o cartaz maior.",
      center: "{n} no centro? Até quem sentar atrás da coluna vai ver.",
      maknae: "{n} de maknae? Hoje ela pediu o último pudim e ganhou. O talento está aí.",
    },
  },
  done: {
    title: "Fase 1 concluída", text: "Começou com três malas e uma sala que funcionava. Termina com sete nomes num cartaz.", debut: (date) => `Debut em ${date}`,
    keep: "Continuar na agência", keepHint: "O tempo segue: treine, grave, cuide delas. A Audição Global está aberta.", newGame: "Começar outra agência", share: "Baixar o cartaz", next: "A Fase 2 (Debut) ainda está sendo feita.",
    numbers: { days: "Dias de agência", evals: "Avaliações", fans: "Fãs", hype: "Expectativa", harmony: "Harmonia" },
    poster: { presents: (agency) => `${agency} apresenta`, title: "As nossas sete", caption: "Sete nomes, uma escada comprida e a luz acesa até tarde." },
  },
  news: { title: "Notícias do BABYMONSTER", fresh: "Notícia nova", empty: "A TV está ligada. Quando sair alguma coisa, aparece aqui.", source: "Fonte", watch: "Assistir com elas", real: "Notícia real, com a data de verdade. As reações são do jogo." },
  diary: { title: "Diário da agência", empty: "A primeira página está em branco.", chose: "Você escolheu", ahead: "Ainda não aconteceu", again: "Ler de novo" },
};

const EN_PANEL: Record<EvalType, Band6> = {
  vocal: {
    high: [
      "I was about to say “breathe”, {n}. I was the one who forgot to.",
      "I closed my notebook on the first verse, {n}. There was nothing to write down.",
      "Your last note is still up there on the ceiling, {n}. Nobody wants to take it down.",
      "{n}, you sang to one person. And everyone in here thought it was them.",
      "Take good care of that voice, {n}. People will be asking for it all your life.",
      "{n}, I tried to find where you breathe. I couldn't. Well done.",
    ],
    mid: [
      "{n}, in tune from start to finish. Now loosen your grip on the wheel a little.",
      "It's a steady voice, {n}. Next, trust the silence between the lines.",
      "You were saving air for the ending, {n}. Next time, spend it all.",
      "By the second verse you were somebody else, {n}. Start with her.",
      "Lovely, {n}. The voice got there first, and the heart half a bar later.",
      "There's one note nobody sings like you, {n}. Find it and move in.",
    ],
    low: [
      "You ran out of air, not out of courage, {n}. Air, we can practice.",
      "Your voice shook, {n}, but it didn't leave. That's where we start.",
      "{n}, I've heard you sing in the hallway. Bring the hallway in here.",
      "That note was on the top shelf, {n}. I'll lend you the ladder.",
      "You were rushing to get it over with, {n}. Next time, take a stroll.",
      "{n}, warm tea, bed, and again tomorrow. Your voice is bigger than tonight.",
    ],
  },
  dance: {
    high: [
      "Clean. That's all I have to say, {n}. It's the best thing I ever say.",
      "I counted to eight, {n}. You were already in the next eight, waiting for me.",
      "Nothing to fix, {n}. I'll go over the video tonight. I won't find anything.",
      "{n}, my eyebrow went up on its own.",
      "The floor didn't notice you were there, {n}. Everybody else did.",
      "{n}, I almost said “again”. Not to fix anything. For me.",
    ],
    mid: [
      "Seven perfect counts, {n}. We'll talk about the eighth.",
      "Your arms arrived, {n}. Your eyes got there a little later.",
      "Solid, {n}. Now do it without letting me see you count.",
      "You stepped in the right place, {n}. Now step like you own the place.",
      "The first half was clean, {n}. The second half was brave. I want both at once.",
      "You've improved, {n}. I do notice. I just don't usually mention it.",
    ],
    low: [
      "You got lost on four and found yourself on seven, {n}. Some people never do.",
      "Your feet knew it, {n}. Your head got in the way. Less head tomorrow.",
      "From the top, {n}. That's not a scolding. It's an invitation.",
      "{n}, I know what you do in the practice room. Bring that here.",
      "You slipped and kept going, {n}. That part I can't teach. The rest I can.",
      "You had no ground under you today, {n}. We build ground. Eight counts a day.",
    ],
  },
  rap: {
    high: [
      "{n}! TEAM! Somebody cool down that mic, it came back smoking!",
      "I blinked and missed three rhymes, {n}. I demand a replay.",
      "Every syllable in place, {n}. Even my grandma got it, and she isn't here.",
      "You didn't chase the beat, {n}. The beat chased you.",
      "I had a critique all ready, {n}. I tore it up. Look at the little pieces.",
      "{n}, I'm standing, and I don't remember getting up. That's flow, team.",
    ],
    mid: [
      "Nice, {n}! Now say the last word like you own the building.",
      "You're on the beat, {n}, and the beat is neat. Now bring the heat till I leave my seat.",
      "First verse, wow. Second verse, whoa there. By the third you were back, {n}!",
      "You smiled in the middle of a rhyme, {n}. Do that EVERY time.",
      "I liked it, {n}. Just don't swallow the end of the line. The end is dessert.",
      "The rhyme showed up on time, {n}. Next time, it shows up in sunglasses.",
    ],
    low: [
      "The lyrics ran away and you made up new ones, {n}. And they RHYMED. Respect.",
      "Easy, {n}! The beat isn't leaving without you.",
      "You tripped on line three and didn't fall, {n}. That's half the job, team.",
      "I felt the energy, {n}. The words, about half. We'll find the other half tomorrow.",
      "Nerves grabbed your mic tonight, {n}. Tomorrow you grab it back.",
      "Slow is flow too, {n}. We'll go slow until it gets dangerous.",
    ],
  },
  free: {
    high: [
      "{n}, I stopped taking notes a minute in.",
      "That's a stage already, {n}. The trainee chair got too small.",
      "I know that light, {n}. I saw it up close, a long time ago. Look after it.",
      "I didn't see a trainee today, {n}. I saw a poster.",
      "When they ask who discovered you, {n}, tell them you did.",
      "There's something in my eye, {n}. You can step down. I'll be fine.",
    ],
    mid: [
      "{n}, steady from start to finish. The spark is one step away.",
      "I can see the whole road you walked, {n}.",
      "Good, {n}. Now do the same with twenty thousand people looking.",
      "You came in like a guest and left like family, {n}. Next time, come in like family.",
      "A bit of everything, {n}, and all of it in place. Add a pinch of nerve.",
      "I liked it more than I'm going to admit, {n}. There, I admitted it.",
    ],
    low: [
      "Your nerves were louder than you today, {n}. You're bigger than that.",
      "You tried to show me everything at once, {n}. Show me one thing. The best one.",
      "Hard nights count too, {n}. I've had a worse one, and look, here I am.",
      "You were looking at the floor, {n}. We were up here, rooting for you.",
      "{n}, too much hurry tonight and not enough soup. I can fix both.",
      "The score is about today, {n}. It isn't about you.",
    ],
  },
};
const EN_LINEUP: Record<LineupKind, string[]> = {
  same: [
    "Exactly what's in my notebook. Either you read it, or we think alike.",
    "I didn't even need an eraser. That's the list.",
    "The whole panel agrees. That has never happened, not even over lunch.",
  ],
  close: [
    "I'd swap one or two. But I like the way you look at them.",
    "Almost my list. It's the “almost” that got me thinking.",
    "There's a choice in there I wouldn't have dared to make. Good thing it's yours.",
  ],
  bold: [
    "Bold. The panel will argue about this until the coffee runs out. I want to see it on stage.",
    "Dongmin asked to sit down. He was already sitting. Go on.",
    "It isn't the list in my notebook. It's from someone who saw these girls every day. That counts.",
  ],
};

const en: P5Copy = {
  scene: { choose: "What do you do?", next: "Continue", skip: "Skip the scene", close: "Close", changed: "What changed" },
  goals: {
    title: "Final evaluation", ready: "All set for the final evaluation",
    items: { team: "7 trainees in the agency", evals: "6 monthly evaluations", videos: "7 introduction videos online", song: "Pre-debut song released" },
    night: (d) => (d === 0 ? "The final evaluation is today!" : d === 1 ? "The final evaluation is tomorrow" : `Final evaluation in ${d} days`),
    passed: "The seven are chosen",
    missing: {
      team: (n) => `${n === 1 ? "1 more trainee" : `${n} more trainees`} and we're seven. The next one could be at an audition.`,
      evals: (n) => `${n === 1 ? "1 monthly evaluation" : `${n} monthly evaluations`} to go. There's one on the last day of every month.`,
      videos: (n) => `${n === 1 ? "1 introduction video" : `${n} introduction videos`} still to come. People want to know every name.`,
      song: () => "Your song isn't out yet. First the Studio, then the recording, then the stage.",
    },
  },
  finalTips: [
    "One week left. No new moves now: what's in their feet is already good.",
    "Watch for anyone who's too quiet. Tea and five minutes can do more than a rehearsal.",
    "Energy and mood count in the score. Bed is practice too.",
    "Run your song once with the lights off. Ears learn the way on their own.",
    "Have you thought about what each one will show? Her strong point usually knows the answer.",
    "Seven spots. Look at them one more time, without looking at the scores.",
    "It's tomorrow. I made soup. Anyone who mentions scores does the dishes.",
  ],
  final: {
    title: "Final evaluation", hint: "First, each one alone in front of the panel. Then your song, all together. The average has to be B or better.",
    solo: "Solo", song: "The group's song", songHint: "Worth 30% of the final average. A year of training counts more than quick fingers.", go: "Open the curtains",
    resultTitle: "The panel has decided", line: "Debut line: B", soloAverage: "Average of the top seven", songScore: "The song", average: "Final average",
    passed: "They passed", failed: "Not yet", toLineup: "Choose the seven", toMentor: "Talk to Han Seol",
    comments: EN_PANEL.free, panel: EN_PANEL,
  },
  positions: {
    leader: { name: "Leader", what: "Holds the group together when the lights go out. Charisma, variety and a bit of everything." },
    vocal: { name: "Main vocal", what: "The note everybody waits for. Vocal." },
    dance: { name: "Main dancer", what: "Drives the choreography. Dance." },
    rap: { name: "Main rapper", what: "The verse that flips the song. Rap." },
    visual: { name: "Visual", what: "The face on the poster. Visual." },
    center: { name: "Center", what: "Where every eye lands. Charisma and visual." },
    maknae: { name: "Maknae", what: "The youngest of the seven." },
  },
  lineup: {
    title: "Our seven", hint: "Seven spots, one position each. Tap a trainee, then a position.",
    reserve: "Reserves", suggest: "Use the panel's idea", clear: "Start over", empty: "Open spot", panel: "Panel's idea", fit: "Group fit",
    confirm: "Confirm the lineup", sure: "Once confirmed, the seven don't change.", missing: (n) => (n === 1 ? "1 position left" : `${n} positions left`),
    mentor: { same: EN_LINEUP.same[0], close: EN_LINEUP.close[0], bold: EN_LINEUP.bold[0] }, mentorLines: EN_LINEUP,
    against: {
      leader: "{n} as leader? Yesterday she put the fridge in alphabetical order. This could really work.",
      vocal: "{n} on the highest note? I'll warn the neighbors about their windows.",
      dance: "{n} leading the choreography? Dongmin raised an eyebrow. The left one. That's the good one.",
      rap: "{n} on rap? Taeyang is already drumming on the table. That's how he says yes.",
      visual: "{n} as the face of the poster? Then we're printing a bigger poster.",
      center: "{n} in the center? Even the seats behind the pillar will see her.",
      maknae: "{n} as maknae? She asked for the last pudding today and got it. The talent is there.",
    },
  },
  done: {
    title: "Phase 1 complete", text: "It started with three suitcases and one room that worked. It ends with seven names on a poster.", debut: (date) => `Debut on ${date}`,
    keep: "Back to the agency", keepHint: "Time goes on: train, record, look after them. Global auditions are open.", newGame: "Start another agency", share: "Download the poster", next: "Phase 2 (Debut) is still being made.",
    numbers: { days: "Days in business", evals: "Evaluations", fans: "Fans", hype: "Hype", harmony: "Harmony" },
    poster: { presents: (agency) => `${agency} presents`, title: "Our seven", caption: "Seven names, one long staircase and a light on till late." },
  },
  news: { title: "BABYMONSTER news", fresh: "Breaking news", empty: "The TV is on. When something comes out, it shows up here.", source: "Source", watch: "Watch with them", real: "Real news, on its real date. The reactions are part of the game." },
  diary: { title: "Agency diary", empty: "The first page is blank.", chose: "You chose", ahead: "Hasn't happened yet", again: "Read again" },
};

export const getP5Copy = (locale: Locale): P5Copy => (locale === "pt-BR" ? pt : en);
/** Versions of what the panel says in the final evaluation, in each band of each type: `lines` of runFinal. */
export const FINAL_COMMENTS = 6;

/** The band of a solo, from the grade on screen, so the words never disagree with the letter. B is the line. */
export const finalBand = (grade: Rank): FinalBand => (grade === "B" ? "mid" : grade === "C" || grade === "D" ? "low" : "high");
/** What the panel says about one solo (`type`, `grade` and `line` come from FinalEntry), with the name in. */
export function finalComment(locale: Locale, e: { type: EvalType; grade: Rank; line: number }, name: string): string {
  const list = getP5Copy(locale).final.panel[e.type][finalBand(e.grade)];
  return list[e.line % list.length].replaceAll("{n}", name);
}
/** Han Seol about the seven positions. `n`: any whole number, the same one always gives the same line. */
export const lineupLine = (locale: Locale, kind: LineupKind, n: number): string => { const list = getP5Copy(locale).lineup.mentorLines[kind]; return list[n % list.length]; };
/** Han Seol in the last week, 7 to 1 days before the final evaluation; null out of it. */
export const finalTip = (locale: Locale, daysLeft: number): string | null => getP5Copy(locale).finalTips[7 - daysLeft] ?? null;
