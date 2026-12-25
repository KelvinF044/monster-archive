/** What the test page offers, in the order of the story. `id` is the save in saves.ts, `bg` the picture in public/games/monster-stage/bg. */
export type Words = [pt: string, en: string];
export type Stage = { id: string; bg: string; title: Words; look: Words };
export type Group = { id: string; title: Words; text: Words; stages: Stage[] };

export const GROUPS: Group[] = [
  {
    id: "fixes", title: ["O que você pediu para corrigir", "The fixes you asked for"], text: ["Para testar agora", "To test now"],
    stages: [
      { id: "phase2-done", bg: "showcase", title: ["Fase 2 concluída", "Phase 2 complete"], look: ["Textos dentro dos cartões, e o filme de fotos que arrasta.", "Texts inside the cards, and the photo film you can drag."] },
      { id: "snowShoot", bg: "snowset", title: ["Mais uma cena", "One more scene"], look: ["O novo visual da diretora de câmera.", "The new look of the camera director."] },
      { id: "wallFull", bg: "fanwall-wide", title: ["Mural dos fãs cheio", "The full fan wall"], look: ["Abra a agenda no botão redondo e toque em Mural dos fãs.", "Open the agenda on the round button and tap Fan wall."] },
    ],
  },
  {
    id: "bm", title: ["O nosso grupo e o BABYMONSTER", "Our group and BABYMONSTER"], text: ["Para testar agora", "To test now"],
    stages: [
      { id: "newsIdeas", bg: "office", title: ["Notícias com resposta", "News with an answer"], look: ["Abra as notícias na mesa: no fim de cada uma, o grupo responde.", "Open the news on the desk: at the end of each, the group answers."] },
      { id: "twoNames", bg: "office", title: ["Dois nomes registrados", "Two registered names"], look: ["Fase 0. Treinar até tarde ou uma noite de palpites.", "Phase 0. Train until late or a night of guesses."] },
      { id: "posterNight", bg: "studio", title: ["A noite do pôster", "The night of the poster"], look: ["Fase 0. O pôster de estreia delas e o de vocês.", "Phase 0. Their debut poster and yours."] },
      { id: "danceCover", bg: "studio", title: ["O vídeo de dança", "The dance video"], look: ["Fase 1. Publicar o cover ou aprender por diversão.", "Phase 1. Post the cover or learn it for fun."] },
      { id: "evaluationNight", bg: "agency", title: ["Sexta-feira na TV", "Friday on TV"], look: ["Fase 1. Assistir à avaliação delas e anotar.", "Phase 1. Watch their evaluation and take notes."] },
      { id: "allSeven", bg: "agency", title: ["Entraram as sete", "All seven made it"], look: ["Fase 1. As sete foram escolhidas. E as nossas?", "Phase 1. All seven were chosen. What about ours?"] },
      { id: "sameFan", bg: "street", title: ["A garota do chaveiro", "The girl with the keychain"], look: ["Fase 1. Uma fã das duas agências aparece no ensaio.", "Phase 1. A fan of both groups comes to the rehearsal."] },
      { id: "beforeThem", bg: "agency", title: ["Vez de rebater", "Next one up"], look: ["Fase 1. Dias antes do debut delas e da nossa prova.", "Phase 1. Days before their debut and our own test."] },
      { id: "batterCover", bg: "studio", title: ["O refrão de “BATTER UP”", "The “BATTER UP” chorus"], look: ["Fase 2. O grupo aprende o refrão do debut delas.", "Phase 2. The group learns the chorus of their debut."] },
      { id: "balladNight", bg: "agency", title: ["Uma balada na cozinha", "A ballad in the kitchen"], look: ["Fase 2. Um cover que aparece no mural dos fãs.", "Phase 2. A cover that shows up on the fan wall."] },
      { id: "tourTalk", bg: "agency", title: ["Cinco cidades", "Five cities"], look: ["Fase 2. A turnê delas e um agradecimento de vocês.", "Phase 2. Their tour and a thank-you from your group."] },
    ],
  },
  {
    id: "meeting", title: ["Encontro com o fã-clube", "Fan club meeting"], text: ["Pacote 5, para testar agora", "Package 5, to test now"],
    stages: [
      { id: "plan", bg: "fanwall-wide", title: ["Planejar o encontro", "Plan the meeting"], look: ["Escolha lugar, música, brincadeira e carta, e reserve.", "Choose the hall, song, game and letter, then book it."] },
      { id: "meeting", bg: "meeting", title: ["O dia do encontro", "The day of the meeting"], look: ["Jogue a tarde inteira: música, brincadeira, carta e foto.", "Play the whole afternoon: song, game, letter and photo."] },
      { id: "lastDay", bg: "agency", title: ["Véspera do fim da Fase 2", "The eve of the end of Phase 2"], look: ["Deixe passar um dia e veja o fechamento chegar.", "Let one day pass and see the closing arrive."] },
    ],
  },
  {
    id: "story", title: ["Cenas da história", "Story scenes"], text: ["Pacote 5, para testar agora", "Package 5, to test now"],
    stages: [
      { id: "morningAfter", bg: "office", title: ["A manhã seguinte", "The morning after"], look: ["Descansar ou começar já o debut.", "Take the day off or start on the debut right away."] },
      { id: "contract", bg: "bank", title: ["A pasta azul", "The blue folder"], look: ["A proposta da distribuidora: aceitar ou recusar.", "The distributor's offer: take it or refuse it."] },
      { id: "secretFriend", bg: "christmas", title: ["Amigo secreto", "Secret Santa"], look: ["O Natal das sete na agência ou no restaurante.", "Christmas at the agency or at the restaurant."] },
      { id: "firstSun", bg: "sunrise", title: ["Primeiro de janeiro", "January first"], look: ["Uma promessa: às sete ou a quem está na reserva.", "A promise: to the seven or to the reserves."] },
      { id: "firstSunSeven", bg: "sunrise", title: ["Primeiro de janeiro, sem reservas", "January first, no reserves"], look: ["A mesma cena quando a agência só tem as sete.", "The same scene when the agency has only the seven."] },
      { id: "lateCostume", bg: "sewing", title: ["Sete roupas", "Seven outfits"], look: ["O figurino atrasou: costurar ou alugar.", "The outfits are late: sew them or rent them."] },
      { id: "halfHour", bg: "offstage", title: ["O que eu queria ter ouvido", "What I wish I'd heard"], look: ["Véspera do debut: quem fala com o grupo, você ou a líder.", "Eve of the debut: who talks to the group, you or the leader."] },
      { id: "firstWin", bg: "backstage", title: ["O troféu na cozinha", "A trophy in the kitchen"], look: ["A cena depois da primeira vitória em um programa.", "The scene after the first win on a music show."] },
      { id: "seollal", bg: "seollal", title: ["Ano-Novo coreano", "Korean New Year"], look: ["Parar por hoje ou manter um ensaio curto.", "Stop for today or keep a short rehearsal."] },
      { id: "corridor", bg: "corridor", title: ["No corredor da TV", "In the TV station hallway"], look: ["O encontro com a NOCTYRA.", "Meeting NOCTYRA."] },
      { id: "firstFan", bg: "fanwall-wide", title: ["O cartaz dobrado", "The folded sign"], look: ["A visita de uma fã que ouvia o grupo antes do debut.", "A visit from a fan who listened before the debut."] },
      { id: "event", bg: "agency", title: ["Um dia comum das sete", "An ordinary day"], look: ["Um dos 10 eventos do dia a dia depois do debut.", "One of the 10 everyday events after the debut."] },
      { id: "yearHalf", bg: "stairs", title: ["Um ano e meio", "A year and a half"], look: ["A cena que fecha a Fase 2, e depois o resumo.", "The scene that closes Phase 2, then the summary."] },
    ],
  },
  {
    id: "before", title: ["Etapas já aprovadas", "Stages already approved"], text: ["Pacotes 1 a 4, se quiser rever", "Packages 1 to 4, if you want to see them again"],
    stages: [
      { id: "debutRoom", bg: "debut-room-wide", title: ["Sala do debut", "Debut room"], look: ["Escolha o conceito e grave o single.", "Choose the concept and record the single."] },
      { id: "video", bg: "studio", title: ["Gravar o MV", "Film the MV"], look: ["O single está pronto: abra a sala do debut e filme.", "The single is ready: open the debut room and film."] },
      { id: "countdown", bg: "city", title: ["Contagem regressiva", "Countdown"], look: ["Assista ao MV e monte os sete teasers.", "Watch the MV and set up the seven teasers."] },
      { id: "debut-night", bg: "midnight", title: ["Noite do debut", "Debut night"], look: ["Lance o single à meia-noite e suba no palco.", "Release the single at midnight and go on stage."] },
      { id: "wall", bg: "fanwall-wide", title: ["O dia depois do debut", "The day after the debut"], look: ["Leia o mural dos fãs.", "Read the fans' wall."] },
      { id: "agenda", bg: "city", title: ["Agenda da promoção", "Promotion agenda"], look: ["Escolha ir, ensaiar ou descansar em cada dia.", "Choose to go, rehearse or rest on each day."] },
      { id: "show", bg: "show-plays", title: ["Programa de música", "Music show"], look: ["Dos bastidores ao placar.", "From backstage to the scoreboard."] },
      { id: "signing", bg: "signing", title: ["Tarde de autógrafos", "Autograph session"], look: ["Cinco fãs e uma resposta para cada um.", "Five fans and one answer for each."] },
      { id: "noctyra", bg: "noctyra", title: ["Dia da NOCTYRA", "NOCTYRA's day"], look: ["O primeiro programa contra o grupo da Vanta.", "The first show against Vanta's group."] },
    ],
  },
];
