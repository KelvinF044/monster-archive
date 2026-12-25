import type { Locale } from "@/lib/i18n/config";

import type { GuideChapter, GuideId } from "../guide.ts";

/** Texts of Han Seol's guide (package P6). `{name}` are numbers of the rules: guideVars in guide.ts. Always PT and EN together. */
export type GuideText = { title: string; /** What Han Seol says, in her own words. */ says: string; points: [string, string, string]; /** Shown while the topic is closed. */ when?: string };
type GuideCopy = {
  title: string; hint: string; open: string; tip: string; fresh: string; isNew: string; locked: string; show: string; previous: string; next: string; topics: string;
  unread: (n: number) => string; unreadShort: (n: number) => string;
  chapters: Record<GuideChapter, string>;
  topicsText: Record<GuideId, GuideText>;
};

/**
 * Fase 2. Package 1: {debut} (it exists), {shareHarmony}, {rehearsalDays}, {rehearsalHarmony}, {rehearsalHype}, {rehearsalEnergy}.
 * Package 2: {mvEnergy} (SHOOT.energy), {teaserFirst} (the first of PLACES) and {teaserEvery} (days from one place to the next).
 * Package 3: {sharedFans} (SHARED, as a percent), {soloEvery}, {soloLow}, {soloHigh} (SOLO), {soloHarmony} (SAME_AGAIN), {momentumCold} (MOMENTUM), {goalStages} and {goalFans} (PHASE2).
 * Package 4: the numbers of promo.ts: {promoWeeks} {showEnergy} {showPay} {grandAfter} {practicePoints} {practiceDays} {restEnergy} {restMood} {restHarmony} {stageMax} {tasteMax} {backupPoints} {backupEnergy} {backupDance} {posePoints} {poseAgain} {poseFans} {signingFans} {signingFit} {signingOther} {signingEnergy}.
 * Package 5: the numbers of meeting.ts and phase2.ts: {meetingOpens} {meetingDays} {meetingLast} {quizLength} {stepRounds} {writerFans} {phase2Days} {hallSmall} {hallMedium} {hallLarge} {hallSmallCost} {hallMediumCost} {hallLargeCost}.
 */
type DebutTopic = "debutRoom" | "parts" | "rehearsal" | "mv" | "countdown" | "debutNight" | "fans" | "solo" | "momentum" | "promo" | "shows" | "finalPose" | "signing" | "rivals" | "meeting" | "story2";
const debutPt: Record<DebutTopic, GuideText> = {
  debutRoom: {
    title: "A sala do debut", says: "Aqui você vê o que falta para o debut. São quatro coisas, e a gente faz uma de cada vez.", when: "Abre quando as sete são escolhidas.",
    points: ["Conceito, single, MV e data: cada peça acende quando fica pronta. O MV abre quando a gravação do single começa.", "O conceito é a cara do grupo, e o encaixe vem de dois atributos das sete. Dá para mudar até a gravação começar.", "Três pessoas trazem uma demo cada. Se a data chegar antes de tudo ficar pronto, o debut muda para outra noite."],
  },
  parts: {
    title: "Quem canta o quê", says: "Não existe parte pequena. Já vi uma frase só ganhar a noite inteira.", when: "Abre quando as sete são escolhidas.",
    points: ["São {debut} partes, uma para cada integrante, e três vozes a mais para quem você quiser.", "Cada parte pede um atributo forte e um de apoio. O encaixe vira nota no Palco.", "Tempo bem dividido dá {shareHarmony} de harmonia. Se uma canta bem mais do que as outras, ela vira o destaque da música."],
  },
  rehearsal: {
    title: "Ensaio geral", says: "Plateia vazia não mente. Se arrepiar a cadeira, está pronto.", when: "Abre quando as sete são escolhidas.",
    points: ["Com o single gravado, as sete sobem ao Palco. As três da frente trocam a cada parte, e quem canta fica no meio.", "A cada {rehearsalDays} dias um ensaio conta: +{rehearsalHarmony} de harmonia, +{rehearsalHype} de Expectativa e −{rehearsalEnergy} de energia para cada uma.", "Repetir por diversão é livre e não gasta nada. Se preferir assistir, deixe no automático."],
  },
  mv: {
    title: "O MV", says: "Assisti à filmagem de um cantinho, sem encostar em nada. Derrubei um cabo só.", when: "Abre quando as sete são escolhidas.",
    points: ["São quatro cenas: escolha o lugar, quem aparece e a câmera. Três lugares têm a cara do conceito. Na nota, o que mais pesa é o treino delas.", "Filmando, aperte quando o rosto estiver no ponto, ou deixe com a equipe. Na montagem, combine a energia da cena com o momento da música.", "Só se paga ao finalizar, com roupas e cenários inclusos, e cada uma gasta {mvEnergy} de energia. O MV nunca fica pronto antes da música."],
  },
  countdown: {
    title: "A contagem", says: "Curiosidade é sopa: fogo baixo, tampa quase fechada e ninguém tira da panela antes.", when: "Abre quando as sete são escolhidas.",
    points: ["São sete lugares no calendário. O primeiro fica {teaserFirst} dias antes do debut, e os outros vêm de {teaserEvery} em {teaserEvery} dias. O que já saiu, saiu.", "Mostre um pouco mais a cada teaser e a curiosidade sobe. Mostrar tudo cedo gasta a surpresa. Depois do primeiro que você colocar, lugar vazio esfria.", "Trecho e capa precisam do single gravado. Bastidor precisa do MV filmado, e dança, de um ensaio geral."],
  },
  debutNight: {
    title: "A noite do debut", says: "Eu já vivi uma noite dessas. Dá medo, e depois você quer viver tudo de novo.", when: "Abre quando as sete são escolhidas.",
    points: ["No dia do debut, com single e MV prontos, o tempo para. À meia-noite você lança a música. Não dá para apertar errado: se ninguém apertar, ela sai sozinha.", "A nota do lançamento vem da música, do MV, da contagem, da Expectativa e dos fãs. Depois, você responde um comentário: cada resposta dá uma coisa e custa outra.", "O primeiro palco vem em seguida, para tocar ou deixar no automático. As metas da Fase 2 incluem {goalStages} apresentações e {goalFans} fãs."],
  },
  fans: {
    title: "Mural e fãs", says: "Leia o mural com elas. Os pedidos também são carinho: quem pede quer ver mais.", when: "Abre depois do debut.",
    points: ["No mural, os fãs escrevem sobre o que você fez: a divisão das vozes, as cenas do MV, os teasers e o palco. Chega recado novo de tempos em tempos.", "Muitos fãs têm uma favorita. Pelo menos {sharedFans} gostam das sete igual. As duas partes juntas dão o total de fãs do grupo.", "Uma integrante ganha fãs quando aparece: cantando, no MV, no palco e em trabalhos. Nenhuma precisa ter o mesmo número das outras."],
  },
  solo: {
    title: "Trabalho solo", says: "Quando chamam uma pelo nome, é bom sinal. Mas veja antes se ela está descansada.", when: "Abre depois do debut.",
    points: ["Empresas pedem uma integrante pelo nome, no máximo uma vez a cada {soloEvery} dias. Veja na aba Trabalhos. Só ela pode ir, e não em dias marcados como “ir” na agenda.", "Paga de {soloLow} a {soloHigh}, conforme os fãs que ela tem, e traz mais fãs para ela. Em troca, ela passa uns dias fora e volta cansada.", "Se a mesma for duas vezes seguidas, a harmonia cai {soloHarmony}, e cai mais na terceira. Recusar não custa nada: outra proposta aparece depois."],
  },
  momentum: {
    title: "Embalo", says: "Depois da estreia, todo dia tem um grupo novo. É preciso dar notícia mais vezes.", when: "Abre depois do debut.",
    points: ["Depois do debut, a Expectativa passa a se chamar Embalo. Ele mostra o quanto o público está falando do grupo.", "Com mais de {momentumCold} dias sem novidade, o Embalo começa a cair um pouco por dia. É mais rápido do que antes do debut.", "Programas de música, autógrafos, palco de rua e trabalhos fazem o Embalo subir. Quanto mais alto, mais fãs chegam."],
  },
  promo: {
    title: "A agenda da promoção", says: "Dois ou três compromissos por semana já é bastante. O resto do tempo é para ensaiar e dormir.", when: "Abre na segunda-feira depois do debut.",
    points: ["Terça, quinta, sexta e domingo têm programa de música; sábado tem autógrafos. Em cada dia, escolha ir, ensaiar ou descansar. Eu já deixo uma sugestão.", "Um programa gasta {showEnergy} de energia e paga {showPay}. Um dia de folga dá +{restEnergy} de energia, +{restMood} de humor e +{restHarmony} de harmonia.", "A promoção dura {promoWeeks} semanas, ou mais, se faltarem apresentações ou fãs para as metas. O Sunday Stairs só convida quem já fez {grandAfter} apresentações."],
  },
  shows: {
    title: "Os programas de música", says: "Cada programa gosta de uma coisa. Leia antes de escolher: isso eu demorei para aprender.", when: "Abre na segunda-feira depois do debut.",
    points: ["Lantern Vote (terça) conta os fãs. Replay Box (quinta), a música e o MV. Red Brick Live (sexta), o treino e o palco. Sunday Stairs (domingo), tudo junto.", "O palco vale até {stageMax} pontos, e o que o programa olha, até {tasteMax}. Um ensaio nos últimos {practiceDays} dias dá mais {practicePoints}.", "Trainees da reserva podem dançar atrás. Cada uma gasta {backupEnergy} de energia e dá 1 ponto, ou 2 se tiver dança {backupDance}. O máximo é {backupPoints}."],
  },
  finalPose: {
    title: "A pose final", says: "A última imagem é a que as pessoas guardam. Eu ainda me lembro da minha.", when: "Abre na segunda-feira depois do debut.",
    points: ["No fim da música, a câmera para em uma integrante. Escolha quem, a expressão e a hora da foto. Vale até {posePoints} pontos.", "Olhe a personalidade dela e o conceito do grupo: a expressão que combina vale mais. Repetir a mesma pessoa ou a mesma expressão tira {poseAgain} pontos.", "Uma pose muito boa pode viralizar e trazer até {poseFans} fãs extras para ela. Se preferir, deixe com a equipe: a foto sai boa."],
  },
  signing: {
    title: "A tarde de autógrafos", says: "Um minuto de atenção vale mais do que cem assinaturas.", when: "Abre na segunda-feira depois do debut.",
    points: ["Aos sábados, se a agenda disser “ir”, {signingFans} fãs passam pela mesa. Cada um faz um pedido ou conta uma lembrança para uma das sete.", "Escolha a resposta que combina com a personalidade dela: +{signingFit} fãs. As outras também agradam: +{signingOther}.", "A tarde gasta {signingEnergy} de energia, bem menos do que um programa. Isso ajuda, porque elas fazem menos pontos quando estão cansadas."],
  },
  rivals: {
    title: "Quem mais canta", says: "Os outros grupos não são inimigos. São as únicas pessoas que entendem a sua semana.", when: "Abre na segunda-feira depois do debut.",
    points: ["Em cada programa há dois concorrentes. A agenda mostra quem são e quantos pontos vão fazer: esse número não muda.", "Todos são bons e melhoram um pouco por semana. A NOCTYRA, da Vanta, entra nos programas em 15 de fevereiro de 2024.", "Primeiro lugar dá um troféu para a recepção, mas não é obrigatório. Segundo e terceiro lugar também trazem fãs."],
  },
  meeting: {
    title: "O encontro com o fã-clube", says: "Um lugar pequeno e cheio é mais gostoso do que um grande com metade das cadeiras vazias.", when: "O convite chega {meetingOpens} dias depois do debut.",
    points: ["O lugar pode ter {hallSmall}, {hallMedium} ou {hallLarge} cadeiras, por {hallSmallCost}, {hallMediumCost} ou {hallLargeCost}. A tela diz quanta gente deve vir.", "A brincadeira tem {quizLength} perguntas ou {stepRounds} rodadas de passos. Quem lê a carta ganha pelo menos {writerFans} fãs. Tudo pode ficar no automático.", "É em um sábado, pelo menos {meetingDays} dias depois do debut. Se faltarem {meetingLast} dias e nada estiver reservado, passa para a outra semana, sem multa."],
  },
  story2: {
    title: "Como a Fase 2 termina", says: "Não tem corrida. A história espera o tempo de vocês.", when: "Vale desde a noite do debut.",
    points: ["São quatro metas: lançar o single, fazer {goalStages} apresentações, chegar a {goalFans} fãs e fazer o encontro com o fã-clube.", "Com as quatro cumpridas, a cena final toca na última noite do mês, a partir de {phase2Days} dias depois do debut. A aba Metas mostra a data.", "Se faltar alguma coisa, nada se perde: a próxima chance é o fim do mês seguinte. Depois do final, a agência continua aberta."],
  },
};
const debutEn: Record<DebutTopic, GuideText> = {
  debutRoom: {
    title: "The debut room", says: "This is where you see what the debut still needs. It's four things, and we'll do them one at a time.", when: "Opens when the seven are chosen.",
    points: ["Concept, single, MV and date: each piece lights up when it's ready. The MV opens when the single starts recording.", "The concept is the face of the group, and its fit comes from two stats of the seven. You can change it until recording starts.", "Three people bring one demo each. If the date comes before everything is ready, the debut moves to another night."],
  },
  parts: {
    title: "Who sings what", says: "There are no small parts. I've seen a single line win the whole night.", when: "Opens when the seven are chosen.",
    points: ["There are {debut} parts, one for each member, and three extra voices for anyone you like.", "Each part asks for one main stat and one that helps. The fit becomes score on the Stage.", "Evenly shared time gives {shareHarmony} harmony. If one of them sings much more than the others, she becomes the star of the song."],
  },
  rehearsal: {
    title: "Full rehearsal", says: "Empty seats don't lie. If you give a chair goosebumps, you're ready.", when: "Opens when the seven are chosen.",
    points: ["Once the single is recorded, all seven go on the Stage. The front three change with every part, and whoever sings stands in the middle.", "Every {rehearsalDays} days a rehearsal counts: +{rehearsalHarmony} harmony, +{rehearsalHype} Hype and −{rehearsalEnergy} energy for each member.", "Replaying it for fun is free and costs nothing. If you'd rather watch, leave it on automatic."],
  },
  mv: {
    title: "The MV", says: "I watched the shoot from a corner and didn't touch a thing. I tripped over one cable. One.", when: "Opens when the seven are chosen.",
    points: ["There are four scenes: pick the place, who's in it and the camera. Three places look like your concept. What counts most for the score is their training.", "While filming, press when her face is just right, or leave it to the crew. In the edit, match the energy of each scene to its moment of the song.", "You only pay at the end, with clothes and sets included, and each member spends {mvEnergy} energy. The MV is never ready before the song."],
  },
  countdown: {
    title: "The countdown", says: "Curiosity is soup: low heat, lid almost shut, and nobody takes it off the stove early.", when: "Opens when the seven are chosen.",
    points: ["The calendar has seven places. The first is {teaserFirst} days before the debut, and there's one every {teaserEvery} days. What's out is out.", "Show a little more with each teaser and curiosity goes up. Showing it all early spoils the surprise. Once you place the first one, empty places cool things down.", "The snippet and the cover need the recorded single. Backstage needs the MV shoot, and the dance needs a full rehearsal."],
  },
  debutNight: {
    title: "The debut night", says: "I've lived through a night like that. It's scary, and then you want to do it all over again.", when: "Opens when the seven are chosen.",
    points: ["On debut day, with the single and the MV ready, time stops. At midnight you release the song. You can't get it wrong: if nobody presses, it comes out by itself.", "The release grade comes from the song, the MV, the countdown, the Hype and the fans. Then you answer one comment: each answer gives something and costs something.", "The first stage comes next, and you can play it or leave it on automatic. The goals of Phase 2 include {goalStages} stages and {goalFans} fans."],
  },
  fans: {
    title: "Fan wall and fans", says: "Read the wall with them. Requests are love too: people ask because they want to see more.", when: "Opens after the debut.",
    points: ["On the wall, fans write about what you did: who sings what, the MV scenes, the teasers and the stage. New notes come in from time to time.", "Many fans have a favorite. At least {sharedFans} like all seven the same. Both groups together make the total number of fans.", "A member gains fans when people see her: singing, in the MV, on stage and in jobs. They don't all need to have the same number."],
  },
  solo: {
    title: "Solo jobs", says: "When a company asks for one by name, that's a good sign. Just check that she's rested first.", when: "Opens after the debut.",
    points: ["Companies ask for one member by name, at most once every {soloEvery} days. See the Jobs tab. Only she can take it, and not on days marked “go” on the agenda.", "It pays {soloLow} to {soloHigh}, depending on how many fans she has, and brings her more. In return, she's away for a few days and comes back tired.", "Send the same one twice in a row and harmony drops by {soloHarmony}, and by more the third time. Declining costs nothing: another offer comes along later."],
  },
  momentum: {
    title: "Momentum", says: "After a debut, there's a new group every day. You have to give people news more often.", when: "Opens after the debut.",
    points: ["After the debut, Hype is called Momentum. It shows how much people are talking about the group.", "After more than {momentumCold} days without news, Momentum drops a little each day. That's faster than before the debut.", "Music shows, autographs, street stages and jobs make Momentum go up. The higher it is, the more fans arrive."],
  },
  promo: {
    title: "Promotion agenda", says: "Two or three commitments a week is plenty. The rest of the time is for rehearsing and sleeping.", when: "Opens on the Monday after the debut.",
    points: ["Tuesday, Thursday, Friday and Sunday have a music show, and Saturday has autographs. For each day choose to go, rehearse or rest. I always leave a suggestion.", "A show costs {showEnergy} energy and pays {showPay}. A day off gives +{restEnergy} energy, +{restMood} mood and +{restHarmony} harmony.", "The promotion lasts {promoWeeks} weeks, or more if you still need stages or fans for the goals. Sunday Stairs only invites groups with {grandAfter} stages behind them."],
  },
  shows: {
    title: "The music shows", says: "Every show likes something different. Read before you choose: it took me a while to learn that.", when: "Opens on the Monday after the debut.",
    points: ["Lantern Vote (Tuesday) counts fans. Replay Box (Thursday), the song and the MV. Red Brick Live (Friday), training and the stage. Sunday Stairs, all of it.", "The stage is worth up to {stageMax} points, and what the show looks at, up to {tasteMax}. A rehearsal in the last {practiceDays} days adds {practicePoints}.", "Reserve trainees can dance along. Each one spends {backupEnergy} energy and adds 1 point, or 2 if her dance is {backupDance}. The maximum is {backupPoints}."],
  },
  finalPose: {
    title: "The final pose", says: "The last image is the one people keep. I still remember mine.", when: "Opens on the Monday after the debut.",
    points: ["At the end of the song the camera stops on one member. Choose who, her expression and when to click. It's worth up to {posePoints} points.", "Look at her personality and the group's concept: a good match is worth more. Repeating the same member or the same expression takes away {poseAgain} points.", "A very good pose can go viral and bring her up to {poseFans} extra fans. If you'd rather, leave it to the crew: the photo turns out fine."],
  },
  signing: {
    title: "The autograph session", says: "One minute of attention is worth more than a hundred signatures.", when: "Opens on the Monday after the debut.",
    points: ["On Saturdays, if the agenda says “go,” {signingFans} fans come to the table. Each one has a request or a memory for one of the seven.", "Pick the answer that suits her personality: +{signingFit} fans. The others go down well too: +{signingOther}.", "The afternoon costs {signingEnergy} energy, much less than a show. That helps, because they score lower when they're tired."],
  },
  rivals: {
    title: "Who else is singing", says: "The other groups aren't enemies. They're the only people who understand what your week was like.", when: "Opens on the Monday after the debut.",
    points: ["Every show has two other acts. The agenda tells you who they are and how many points they'll get: that number doesn't change.", "They're all good, and they get a little better every week. NOCTYRA, from Vanta, joins the shows on February 15, 2024.", "First place brings a trophy to reception, but you never have to win. Second and third place bring fans too."],
  },
  meeting: {
    title: "The fan club meeting", says: "A small hall that's full feels better than a big one with half the seats empty.", when: "The invitation arrives {meetingOpens} days after the debut.",
    points: ["The hall can have {hallSmall}, {hallMedium} or {hallLarge} seats, for {hallSmallCost}, {hallMediumCost} or {hallLargeCost}. You can see how many people should come.", "The game is {quizLength} questions or {stepRounds} rounds of steps. Whoever reads the letter wins at least {writerFans} fans. All of it can be automatic.", "It's on a Saturday, at least {meetingDays} days after the debut. If it's {meetingLast} days away and nothing is booked, it moves a week, at no cost."],
  },
  story2: {
    title: "How Phase 2 ends", says: "It isn't a race. The story waits until you're ready.", when: "Starts counting on the night of the debut.",
    points: ["There are four goals: release the single, perform on {goalStages} stages, reach {goalFans} fans and hold the fan club meeting.", "Once all four are done, the final scene plays on the last night of the month, at least {phase2Days} days after the debut. The Goals tab shows the date.", "If something is missing, nothing is lost: the next chance is the end of the following month. After the ending, the agency stays open."],
  },
};

const pt: GuideCopy = {
  title: "Guia da Han Seol",
  hint: "Tudo o que existe na agência, em poucas linhas. Volte quando quiser.",
  open: "Guia",
  tip: "Ficou na dúvida? Eu anotei tudo aqui.",
  fresh: "Assunto novo",
  isNew: "novo",
  locked: "Ainda não abriu",
  show: "Me mostra",
  previous: "Assunto anterior",
  next: "Próximo assunto",
  topics: "Assuntos",
  unread: (n) => (n === 1 ? "1 assunto novo" : `${n} assuntos novos`),
  unreadShort: (n) => (n === 1 ? "1 novo" : `${n} novos`),
  chapters: { house: "Dia a dia", agency: "Agência", stage: "Palco", road: "Até o debut", stories: "Histórias" },
  topicsText: {
    time: {
      title: "O tempo", says: "Aqui um dia dura segundos. Quando você precisar pensar, pause. Ninguém vai te apressar.",
      points: ["Use ▶ para andar e pausar. No computador, espaço pausa e 1, 2 e 3 mudam a velocidade.", "Com uma janela aberta, o relógio para sozinho.", "O jogo se salva sozinho neste aparelho. Em ⚙ você leva a partida para outro."],
    },
    trainees: {
      title: "As trainees", says: "Elas não são fichas. Quem dorme bem e está de bom humor canta melhor. Eu já vi isso mil vezes.",
      points: ["Treinar gasta energia, descansar recupera. Cansada ou triste, ela rende menos.", "São 6 atributos. O melhor deles diz onde ela brilha.", "Depois de {traitDays} dias em casa, você descobre o jeito de cada uma, e ele muda o treino."],
    },
    planner: {
      title: "A semana", says: "Monte uma semana boa e deixe rodar. Sobra tempo para o que importa.", when: "Abre depois da primeira semana.",
      points: ["Monte a semana do grupo e ela se repete sozinha.", "Dá para fazer uma semana só dela para quem precisa de outra coisa.", "O que você muda à mão vale só naquele dia."],
    },
    group: {
      title: "Treino em grupo", says: "Sozinha você fica boa. Junto, vocês viram um grupo. São coisas diferentes.", when: "Abre depois da primeira semana, com duas trainees.",
      points: ["Com {groupMin} ou mais na mesma sala, a harmonia sobe. Cada uma aprende um pouco menos.", "A harmonia vale até {harmonyPoints} pontos em toda avaliação e ajuda no Palco.", "Depois de {groupCold} dias sem ensaio juntas, ela começa a cair."],
    },
    jobs: {
      title: "Trabalhos", says: "Trabalho pequeno também paga o aluguel. Só não mande quem mal está de pé.",
      points: ["As propostas vão de D a SS e mudam a cada {jobDays} dias. As grandes somem rápido.", "Cada dia de trabalho gasta {jobEnergy} de energia. O jogo avisa quando é demais para ela.", "Quanto mais o talento dela combina com o pedido, melhor o pagamento."],
    },
    money: {
      title: "O caixa", says: "Já fechei uma agência por não olhar o dia 1º. Olhe o dia 1º.",
      points: ["Todo dia 1º saem o aluguel ({rent}), os salários e {allowance} por trainee.", "O banco cobra o empréstimo a partir de outubro de 2023, em {loanMonths} parcelas. Atraso custa {loanFine} de multa e {loanFame} de fama.", "Aulas abertas, trabalhos e, mais tarde, a lojinha do fã-clube trazem dinheiro todo mês."],
    },
    auditions: {
      title: "Audições", says: "Não procure a mais pronta. Procure a que você quer ver daqui a um ano.",
      points: ["Cada audição traz 5 candidatas. A local custa {local}.", "A nacional custa {national}, traz gente mais forte e abre depois do anúncio de 30 de dezembro.", "Cabem {roster} trainees na casa. O debut é com {debut}: as outras ficam na reserva."],
    },
    works: {
      title: "Reformas", says: "O refeitório primeiro. Ninguém dança de barriga vazia.", when: "Abre no fim de outubro, com o refeitório.",
      points: ["Uma obra por vez, paga na hora. O refeitório anima todas, todo dia.", "O dormitório descansa mais e tira a ajuda de custo das contas do dia 1º.", "Sala de treino reformada passa de {seats} para {seatsAfter} lugares. O estúdio é onde nasce a música de vocês."],
    },
    staff: {
      title: "A equipe", says: "Contrate quem fica até tarde sem ninguém pedir. Eu te digo quem é.", when: "Abre em janeiro de 2023.",
      points: ["Coreografia, produção, estilo e redes: cada pessoa ajuda numa coisa e recebe todo mês.", "Quem fica {staffDays} dias com a gente sobe de nível, com o mesmo salário.", "Às vezes a Vanta liga para alguém daqui. Dá para conversar ou cobrir a oferta."],
    },
    show: {
      title: "O Palco", says: "O treino é a base da nota. O que você faz na hora é o brilho por cima.", when: "Abre em 15 de outubro de 2022.",
      points: ["Toque no ritmo, em três pistas. No teclado, use as teclas que aparecem embaixo delas.", "Escolha entre dois níveis, ou deixe no automático: a nota fica na média.", "Junte trainees fortes no estilo da música. Harmonia e equipe também somam."],
    },
    street: {
      title: "Palco de rua", says: "Eu comecei na rua, com um microfone emprestado. É onde se aprende a olhar para as pessoas.", when: "Abre em 15 de outubro de 2022.",
      points: ["Abre a cada {streetDays} dias, na aba Trabalhos. Vão até {streetMax} trainees.", "Traz fãs e bom humor, e gasta {streetEnergy} de energia de cada uma.", "Na Fase 1 também conta como novidade do grupo e segura a Expectativa."],
    },
    evaluation: {
      title: "Avaliação mensal", says: "A nota não diz quem você é. Diz o que treinar no mês que vem.", when: "Abre em janeiro de 2023.",
      points: ["No último dia do mês, cada uma se apresenta para a banca. Escolha o ponto forte dela.", "A nota usa 2 atributos, mais a energia e o humor do dia. Descansem na véspera.", "A primeira colocada fica feliz, e quem fica atrás às vezes volta com mais vontade. Depois do debut, só as reservas são avaliadas."],
    },
    hype: {
      title: "Expectativa", says: "O público não esquece por maldade. Esquece porque ninguém contou nada.", when: "Abre em 12 de janeiro de 2023.",
      points: ["Vídeos, a música, boas avaliações e palcos de rua fazem ela subir.", "Depois de {hypeCold} dias sem novidade do grupo, ela esfria um pouco por dia, até metade do recorde.", "No máximo, tudo o que traz fãs traz {hypeFans} a mais. Olhe a rua: ela enche junto."],
    },
    videos: {
      title: "Vídeos de apresentação", says: "A câmera gosta de quem esquece que ela existe. Deixe rolar.", when: "Abre em 12 de janeiro de 2023.",
      points: ["Um vídeo por trainee: {videoCost}, {videoEnergy} de energia e {videoDays} dias de edição. Um de cada vez.", "Escolha a ideia que combina com o talento dela.", "Na filmagem, aperte quando o rosto dela estiver no ponto. São {videos} vídeos até a final."],
    },
    song: {
      title: "A música de vocês", says: "Escolha a base que faz o seu pé bater. O pé não mente.", when: "Abre em 12 de janeiro de 2023.",
      points: ["Precisa do estúdio pronto. Escolha estilo, tema e uma entre {demos} bases.", "Divida as partes entre as vozes certas e decida quanto investir na gravação.", "No dia do lançamento, vocês cantam no Palco. A música rende todo mês e vira a de vocês em todo palco."],
    },
    names: {
      title: "Nomes e fã-clube", says: "Dar nome é prometer que vai continuar existindo.", when: "Abre em 12 de janeiro de 2023.",
      points: ["O nome do grupo pode mudar até o lançamento da música.", "Com {clubHype} de Expectativa nasce o fã-clube: você escolhe o nome e a cor dos lightsticks.", "Todo dia 1º, a lojinha do fã-clube rende {fanShop} por fã."],
    },
    final: {
      title: "A avaliação final", says: "Eu vou estar na primeira fila. Do resto, elas dão conta.", when: "Abre em 12 de janeiro de 2023.",
      points: ["Na noite de 26 de novembro de 2023. Antes: {debut} trainees, {evals} avaliações, {videos} vídeos e a música lançada.", "Os solos valem {solo} e a música, {song}. Com média B, você escolhe as sete e as posições.", "Não deu? Tem outra noite no mês seguinte, e a banca exige {barStep} pontos a menos."],
    },
    phone: {
      title: "O celular", says: "Leia com calma. Elas lembram do que você respondeu.",
      points: ["As trainees escrevem quando algo acontece com elas.", "Suas respostas mudam o humor e ficam na memória da conversa.", "Só dá para responder a última mensagem de cada conversa. Se chegar outra, a pergunta antiga fica sem resposta, e tudo bem."],
    },
    diary: {
      title: "O diário", says: "Escrevo para não esquecer. E para você ver o quanto já andou.", when: "Abre em janeiro de 2023.",
      points: ["A história da Fase 1 acontece em dias marcados. Quando ela chama, o tempo para.", "Toda escolha dá uma coisa e tira outra. Está escrito no botão.", "Cada cena vivida vira uma página, e dá para reler."],
    },
    news: {
      title: "A TV do escritório", says: "Assistir a outro grupo dar certo também é treino.", when: "Abre em janeiro de 2023.",
      points: ["As notícias do BABYMONSTER chegam no dia em que saíram de verdade.", "Assistir junto pela primeira vez anima a casa inteira. Cada notícia tem a fonte, para você ler a história real.", "Depois de assistir, as trainees têm duas ideias. Escolha uma: ela dá uma coisa, custa outra e só vale uma vez por notícia."],
    },
    echoes: {
      title: "Os fãs respondem", says: "Tem gente que guarda uma carta nossa na gaveta por anos. Pense nisso antes de assinar.", when: "Abre em janeiro de 2023.",
      points: ["Quando uma escolha chega aos fãs, como uma carta, um cartaz ou um vídeo, você vê onde eles receberam e o que postaram.", "Toque no coração de um comentário para o grupo curtir. O fã responde na hora.", "É só história: não muda fãs nem dinheiro. Depois do debut, o post também aparece no mural, e dá para rever cada cena no diário."],
    },
    album: {
      title: "O álbum", says: "Guarde as fotos ruins também. São as que a gente mais gosta depois.",
      points: ["Os momentos que marcam a agência viram foto.", "Os quadros vazios dão uma dica do que ainda vem.", "Quem foi embora continua nas fotos."],
    },
    daily: {
      title: "Audição do dia", says: "Um quebra-cabeça com o meu café. Todo dia, um só.",
      points: ["Cinco candidatas por dia, as mesmas para todo mundo.", "É só diversão: não muda nada na agência.", "No fim dá para mandar o resultado para os amigos."],
    },
    ...debutPt,
  },
};

const en: GuideCopy = {
  title: "Han Seol's guide",
  hint: "Everything there is in the agency, in a few lines. Come back anytime.",
  open: "Guide",
  tip: "Not sure about something? I wrote it all down.",
  fresh: "New topic",
  isNew: "new",
  locked: "Not open yet",
  show: "Show me",
  previous: "Previous topic",
  next: "Next topic",
  topics: "Topics",
  unread: (n) => (n === 1 ? "1 new topic" : `${n} new topics`),
  unreadShort: (n) => `${n} new`,
  chapters: { house: "Day to day", agency: "Agency", stage: "Stage", road: "To the debut", stories: "Stories" },
  topicsText: {
    time: {
      title: "Time", says: "A day here lasts seconds. When you need to think, pause. Nobody will rush you.",
      points: ["Use ▶ to start and pause. On a computer, space pauses and 1, 2 and 3 change the speed.", "While a window is open, the clock stops by itself.", "The game saves itself on this device. In ⚙ you can take it to another one."],
    },
    trainees: {
      title: "The trainees", says: "They aren't numbers. Someone rested and in a good mood sings better. I've seen it a thousand times.",
      points: ["Training costs energy, rest brings it back. Tired or sad, she improves less.", "There are 6 stats. Her best one tells you where she shines.", "After {traitDays} days with us you learn each one's personality, and it changes her training."],
    },
    planner: {
      title: "The week", says: "Set up one good week and let it run. You'll have time for what matters.", when: "Opens after the first week.",
      points: ["Set the group's week and it repeats by itself.", "You can give someone a week of her own when she needs something else.", "Anything you change by hand counts for that day only."],
    },
    group: {
      title: "Group practice", says: "Alone you get good. Together you become a group. Those are different things.", when: "Opens after the first week, with two trainees.",
      points: ["With {groupMin} or more in one room, harmony goes up. Each one learns a little less.", "Harmony is worth up to {harmonyPoints} points in every evaluation and helps on the Stage.", "After {groupCold} days without practicing together, it starts to fall."],
    },
    jobs: {
      title: "Jobs", says: "Small jobs pay the rent too. Just don't send someone who can barely stand.",
      points: ["Offers go from D to SS and change every {jobDays} days. The big ones go fast.", "Each day of work costs {jobEnergy} energy. The game warns you when it's too much for her.", "The better her talent fits the request, the better the pay."],
    },
    money: {
      title: "The cash", says: "I once closed an agency because I didn't watch the 1st. Watch the 1st.",
      points: ["On every 1st, the rent ({rent}), the salaries and {allowance} per trainee go out.", "The bank collects the loan from October 2023, in {loanMonths} installments. Being late costs a {loanFine} fine and {loanFame} fame.", "Open classes, jobs and, later, the fan club's little shop bring money every month."],
    },
    auditions: {
      title: "Auditions", says: "Don't look for the most polished one. Look for the one you want to see a year from now.",
      points: ["Each audition brings 5 candidates. A local one costs {local}.", "A national one costs {national}, brings stronger people and opens after the December 30 announcement.", "The house fits {roster} trainees. The debut has {debut}: the others stay in reserve."],
    },
    works: {
      title: "Renovations", says: "The cafeteria first. Nobody dances on an empty stomach.", when: "Opens in late October, with the cafeteria.",
      points: ["One renovation at a time, paid right away. The café cheers everyone up, every day.", "The dorm gives better rest and takes the allowances off the bills of the 1st.", "A renovated practice room goes from {seats} to {seatsAfter} spots. The studio is where your song is born."],
    },
    staff: {
      title: "The team", says: "Hire the ones who stay late without being asked. I'll tell you who.", when: "Opens in January 2023.",
      points: ["Choreography, production, styling and social media: each person helps with one thing and gets paid monthly.", "Whoever stays with us for {staffDays} days levels up, for the same salary.", "Sometimes Vanta calls someone here. You can talk to them or match the offer."],
    },
    show: {
      title: "The Stage", says: "Training is the base of the score. What you do up there is the shine on top.", when: "Opens on October 15, 2022.",
      points: ["Tap to the beat on three lanes. On a keyboard, use the keys shown under them.", "Pick one of two levels, or leave it on automatic: you get an average result.", "Bring trainees who are strong in the style of the song. Harmony and the team add up too."],
    },
    street: {
      title: "Street stage", says: "I started on the street with a borrowed mic. It's where you learn to look at people.", when: "Opens on October 15, 2022.",
      points: ["Opens every {streetDays} days, in the Jobs tab. Up to {streetMax} trainees go.", "It brings fans and good mood, and costs each one {streetEnergy} energy.", "In Phase 1 it also counts as news of the group and keeps the Hype warm."],
    },
    evaluation: {
      title: "Monthly evaluation", says: "The score doesn't say who you are. It says what to train next month.", when: "Opens in January 2023.",
      points: ["On the last day of the month each one performs for the judges. Pick her strong point.", "The score uses 2 stats, plus the energy and mood of the day. Rest the day before.", "First place goes home happy, and those behind sometimes come back hungrier. After the debut, only the reserves are evaluated."],
    },
    hype: {
      title: "Hype", says: "People don't forget you out of spite. They forget because nobody told them anything.", when: "Opens on January 12, 2023.",
      points: ["Videos, the song, good evaluations and street stages make it rise.", "After {hypeCold} days without news of the group, it cools a little each day, down to half its record.", "At the top, everything that brings fans brings {hypeFans} more. Look at the street: it fills up too."],
    },
    videos: {
      title: "Introduction videos", says: "The camera loves whoever forgets it's there. Let it roll.", when: "Opens on January 12, 2023.",
      points: ["One video per trainee: {videoCost}, {videoEnergy} energy and {videoDays} days of editing. One at a time.", "Pick the idea that fits her talent.", "While filming, press when her face is just right. You need {videos} videos for the final."],
    },
    song: {
      title: "Your song", says: "Pick the demo that gets your foot tapping. Feet don't lie.", when: "Opens on January 12, 2023.",
      points: ["You need the studio ready. Pick a style, a theme and one of {demos} demos.", "Give each part to the right voice and decide how much to spend on the recording.", "On release day you sing it on the Stage. It pays every month and becomes yours on every stage."],
    },
    names: {
      title: "Names and fan club", says: "Giving something a name is a promise that it will go on.", when: "Opens on January 12, 2023.",
      points: ["You can change the group's name until the song is released.", "At {clubHype} Hype the fan club is born: you choose its name and the color of the lightsticks.", "On every 1st, the fan club's little shop makes {fanShop} per fan."],
    },
    final: {
      title: "The final evaluation", says: "I'll be in the front row. They can handle the rest.", when: "Opens on January 12, 2023.",
      points: ["On the night of November 26, 2023. Before it: {debut} trainees, {evals} evaluations, {videos} videos and the song released.", "The solos are worth {solo} and the song {song}. With a B average, you choose the seven and their positions.", "Not this time? There's another night the next month, and the judges ask for {barStep} points less."],
    },
    phone: {
      title: "The phone", says: "Read them carefully. They remember what you answered.",
      points: ["The trainees text when something happens to them.", "Your answers change their mood and stay in the chat.", "You can only answer the last message in each chat. If a new one comes, the old question stays unanswered, and that's okay."],
    },
    diary: {
      title: "The diary", says: "I write so I don't forget. And so you can see how far you've come.", when: "Opens in January 2023.",
      points: ["The story of Phase 1 happens on set days. When it calls, time stops.", "Every choice gives something and takes something. It's written on the button.", "Each scene you live becomes a page, and you can reread it."],
    },
    news: {
      title: "The office TV", says: "Watching another group make it is training too.", when: "Opens in January 2023.",
      points: ["BABYMONSTER's news arrive on the day they really came out.", "Watching together for the first time cheers up the whole house. Each piece has its source, so you can read the real story.", "After watching, the trainees have two ideas. Pick one: it gives something, costs something and works once for each piece."],
    },
    echoes: {
      title: "The fans answer", says: "Some people keep a letter of ours in a drawer for years. Think of that before you sign it.", when: "Opens in January 2023.",
      points: ["When a choice reaches the fans, like a letter, a poster or a video, you see where they got it and what they posted.", "Tap the heart on a comment and the group likes it. The fan answers right away.", "It's only story: it doesn't change fans or money. After the debut the post is on the fan wall too, and you can see each scene again in the diary."],
    },
    album: {
      title: "The album", says: "Keep the bad photos too. They're the ones we like best later.",
      points: ["The moments that mark the agency become photos.", "The empty frames hint at what's still to come.", "Whoever left is still in the photos."],
    },
    daily: {
      title: "Audition of the day", says: "One puzzle with my coffee. Every day, just one.",
      points: ["Five candidates a day, the same for everyone.", "It's just for fun: it changes nothing at the agency.", "At the end you can send the result to your friends."],
    },
    ...debutEn,
  },
};

export const getGuideCopy = (locale: Locale): GuideCopy => (locale === "pt-BR" ? pt : en);
