# Fase 2 · Pacote 5 · A história e o encontro com o fã-clube

O pacote 4 foi aprovado pelo Kelvin em 25/12/2026 ("Ficou otimo, creio que podemos seguir para a proxima etapa"). GDD: https://claude.ai/artifact/4aexQFRrSNWb6voQ7HRpE3 (História da Fase, BABYMONSTER na história).
O combinado entre as três equipes. Só Preview; nada vai para produção sem o ok dele. As regras de `fase-2-pacote-1.md` a `-4.md` continuam valendo.

Começo do código (compila, com números, textos e telas provisórios): `phase2.ts` (cenas da Fase 2 e fim da Fase), `meeting.ts` (encontro), `content/phase2-scenes.ts`, `content/scenes.ts` (junta as cenas das duas Fases), `content/phase2-events.ts`, `content/meeting-copy.ts`, `sheets/meeting/MeetingPlanner.tsx`, `screens/meeting/{MeetingScreen,MeetingStage}.tsx`, `screens/final/Phase2DoneScreen.tsx`, passos `scene` (o mesmo), `meeting`, `meeting-result`, `phase2-done`, janela `meeting`, dicas `meetingPlan` e `meeting`, oito fotos novas em `memories.ts`, sete lugares novos em `BackdropId`. Os tipos exportados são o contrato: podem ganhar campos; mudar ou tirar um campo, só avisando no relatório.

## O que o jogador ganha

1. **Cenas com data** da manhã seguinte à avaliação final até 31/03/2024, cada uma com uma escolha que dá uma coisa e tira outra. As que dependem do debut andam junto com a data do debut do save; Natal, 1º de janeiro e Seollal são do calendário e tocam no próprio dia ou nunca.

| id | Quando (debut em 27/01) | O que acontece | Escolha |
| --- | --- | --- | --- |
| `morningAfter` | 27/11, dia seguinte à escolha das sete | A casa acorda com o debut do BABYMONSTER na TV e a data do próprio debut no calendário | Dia de folga ou começar já |
| `morningAfterLate` | idem, para quem passou depois | O mesmo, sem a notícia do dia | igual |
| `contract` | 49 dias antes | Uma distribuidora oferece um adiantamento em troca de metade das vendas do single por 6 meses | Aceitar ou bancar sozinho |
| `secretFriend` | 24/12 | Natal longe de casa, presentes feitos à mão, amigo secreto | Festa na agência ou jantar no restaurante da rua |
| `firstSun` / `firstSunSeven` | 01/01 | O grupo volta à colina do fim da Fase 0 | Prometer algo às sete ou às reservas (sem reservas: às sete ou aos fãs) |
| `snowShoot` | 17 dias antes, com o MV já filmado | Começa a nevar: dá para gravar mais uma cena | Filmar na neve ou deixar como está, no estúdio quente |
| `lateCostume` | 7 dias antes | O figurino atrasa | Costurar em casa ou alugar |
| `halfHour` | véspera | Han Seol conta o que queria ter ouvido antes da estreia da Moonveil | Falar com o grupo ou deixar a líder falar |
| `seollal` | 10/02, à noite, depois do compromisso do dia | Ano-Novo coreano: sopa e chamadas para a família | Parar o resto do dia ou manter o ensaio |
| `corridor` | 28 dias depois, com a NOCTYRA já em cena | O grupo cruza com a NOCTYRA nos bastidores | Puxar conversa ou se concentrar |
| `firstWin` | no dia do primeiro troféu | De volta para casa com o troféu | Guardar a noite para elas ou dividir com os fãs |
| `firstFan` | depois das 6 semanas, sem troféu | A primeira fã, que levou um cartaz ao palco de rua, aparece | (Enredo define, com ganho e custo) |
| `yearHalf` / `yearHalfLate` | 31/03, ou o último dia de um mês depois | Um ano e meio de agência: resumo, foto oficial e o convite para fazer um mini álbum | Sem escolha; leva ao final da Fase |

2. **Notícias do BABYMONSTER** de 27/11/2023 a 01/04/2024, reais e conferidas na fonte, na TV ou no celular da agência, com a reação das nossas.
3. **Dez eventos do dia a dia das sete**, depois do debut (hoje eles somem no debut), com cinco continuações por escolha. Um a cada 10 dias, nunca em dia de programa, de autógrafos, de encontro ou de cena. As reservas não entram neles, só quando a situação fala delas.
4. **Encontro com o fã-clube.** 43 dias depois do debut a janela abre: o jogador escolhe o lugar (pequeno e sempre cheio, médio, ou grande, que precisa de muitos fãs), uma música (o single, a música do pré-debut ou o single cantado com os fãs), uma brincadeira, uma carta e quem lê. A tela diz antes quantas pessoas vêm, quanto custa e quanto entra. O dia é um sábado, a partir de 56 dias do debut. Sem reserva, a data anda uma semana, sem multa.
5. **A tarde do encontro, em três partes jogáveis:** (a) **a música**, no Palco, em um cenário próprio com os fãs perto; (b) **a brincadeira**: "Quem de nós?", cinco perguntas sobre as sete tiradas do save (quem canta a killing part, quem chegou primeiro, de quem é aquela personalidade), ou "Siga os passos", memorizar uma sequência de passos que cresce a cada rodada; (c) **a carta**: uma integrante lê, frase por frase, com fatos do save, enquanto os fãs acendem as luzes na cor do fã-clube. No fim, a foto com os fãs. Tudo tem modo automático, nunca castigado.
6. **Fim da Fase.** Com as quatro metas cumpridas, no último dia do mês (a partir de 56 dias do debut) toca a cena final e abre a tela da Fase 2 concluída: a foto oficial das sete para salvar e compartilhar, os números da Fase, as fotos do álbum e a porta da Fase 3. Quem ainda não cumpriu tudo continua jogando, sem fim de jogo, e o cartão de metas diz o que falta e quando a história fecha.
7. **Mensagens novas** no celular e **oito fotos** novas no álbum.

## Regras

- Cena, evento, encontro, programa, noite do debut e avaliação do mês nunca disputam a mesma tela: um de cada vez, na ordem noite do debut, encontro, programa/autógrafos, cena, avaliação, evento. Recarregar não cobra nem dá nada duas vezes. Nada trava.
- Save antigo: o que já passou não toca atrasado (`SCENE_WINDOW` e `since`). Quem já está depois de 43 dias do debut recebe o encontro com data nova. Save que já cumpriu as metas fecha a Fase no próximo fim de mês.
- As cenas não mudam as Fases 0 e 1. A semente do save não anda (`roadDice`).
- O dia do encontro é sempre sábado: nesse dia não há autógrafos, e a agenda da promoção mostra isso. Trabalho que passaria por cima do encontro não aceita uma das sete, e a tela diz por quê.
- O adiantamento da distribuidora é um respiro no caixa, não dinheiro grátis: quem vai vender bem ganha mais recusando. A tela de escolha diz os números.
- Lugar grande vazio vale menos que lugar pequeno cheio. Nenhuma opção de lugar, música, brincadeira ou carta é sempre a melhor, e a tela diz o que cada uma dá e tira.
- Treino pesa mais que reflexo; automático nunca é castigado; a carta nunca é avaliada como "ruim".
- Alvos do simulador: abaixo de zero 0% cauteloso e até 5% equilibrado, gastador não pior que hoje; Fase 2 concluída até 31/03 em cerca de 80% dos jogos equilibrados; um primeiro lugar em cerca de metade deles, como hoje.
- **BABYMONSTER:** só fatos públicos, com data e fonte abertas e conferidas. Nunca quantas estrearam em novembro de 2023 nem por quê; nunca saúde, idade ou vida pessoal; elas nunca falam, nunca viram personagem nem rivais. A notícia de janeiro diz só que as sete gravam versões novas das duas músicas. Nada de áudio, clipe, logo ou foto oficial.
- Família, saudade e Seollal com respeito: comida, chamada de vídeo, costume contado do jeito certo e conferido na internet. **Nunca hashi em pé na comida.** Nunca raios em volta de um centro nem sol com raios (no `firstSun`, o céu clareia, sem raios).
- NOCTYRA é tratada com respeito; no corredor elas são gentis e nervosas como as nossas.
- **Todo texto precisa fazer sentido sozinho:** o que aconteceu, o que a pessoa sente ou pede, e a resposta combina com a pergunta. Nada de frase poética sem contexto. Só a última mensagem de uma conversa pode ser respondida. Nada de "—", `!!!`, `....`. Em PT o jogador não tem gênero. PT e EN sempre, naturais, sem tradução literal.
- Toda tela nova tem cenário e movimento, e é conferida em 1365x633 (`short:`), 390x844 e 320x640, em PT e EN. Texto de 12 px ou mais no celular. Nada cortado.
- Nenhuma imagem nova por IA sem o Orquestrador. Já em `public/games/monster-stage/bg/` (1344x768, originais em `/mnt/project-files/monster-stage/fase-2/pacote-5/cenarios/`): `christmas` (sala com árvore e a cidade nevando), `snowset` (rua antiga com câmera, luzes e neve), `sewing` (sala de ensaio com máquinas de costura), `seollal` (mesa baixa com sete tigelas de sopa), `corridor` (corredor da TV), `meeting` (teatro com cartões nas cadeiras e balões). Servem também `offstage`, `backstage`, `sunrise`, `midnight`, `dressing`, `noctyra`.

## Quem mexe em quê

- **Programação:** `phase2.ts`, `meeting.ts`, `promo.ts`, `launch.ts`, `mv.ts`, `popularity.ts`, `fanwall.ts`, `solo.ts`, `debut.ts`, `engine.ts`, `phase0.ts`, `phase1.ts`, `plot.ts`, `final.ts`, `road.ts`, `routine.ts`, `save.ts`, `phone.ts`, `memories.ts`, `guide.ts`, `evaluation.tsx`, `stage/` (menos `stage/scene/`), `screens/meeting/MeetingStage.tsx`, `modals/event/stage.ts`, `hud/`, `panels/`, `proposal.tsx`, `screens/HubScreen.tsx`, `scripts/` (menos os de imagem), `tests/` (menos os de texto).
- **Visual:** `screens/meeting/` (menos `MeetingStage.tsx`), `sheets/meeting/`, `screens/final/Phase2DoneScreen.tsx`, `screens/scene/`, `sheets/diary/`, `sheets/news/`, `sheets/promo/`, `stage/scene/`, `backdrops.tsx`, `building.tsx`, `agency/`, `memories/`, `final-card.ts` (ou um arquivo novo para a foto oficial), `modals/event/` (menos `stage.ts`), `portrait.tsx`, `game.css`, `icons.tsx`, `lab/fase-2-5/` (novo), `lab/pacote-5/` e `lab/pacote-3/` (só para não quebrar), `public/games/monster-stage/`, `guia-visual.md` (seção 20).
- **Enredo:** `content/` (inclui os números de `effects` das cenas e eventos, sempre iguais ao texto do botão; Programação ajusta pelo simulador e avisa), `copy.ts` (só chaves novas), `tutorial-copy.ts`, `hud/hud-copy.ts` (só chaves novas), `docs/monster-stage/enredo-fase-2.md`, `tests/monster-stage-content-f2p5.test.mjs`.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/ScreenRouter.tsx`, `next.config.ts`, este arquivo, imagens de IA, commits e envios.
- Precisa de algo no arquivo de outro: diga no relatório, não edite. Ninguém faz commit, stash, checkout ou push. A árvore é a mesma para os três: um erro de tipo no arquivo de outro é do outro.

## Peças combinadas

- As cenas tocam no mesmo `Player` da Fase 1 (`screens/scene/`), com `SCENES`, `getSceneText` e `sceneBackdrop` de `content/scenes.ts`. O diário (`sheets/diary/pages.ts`) ganha os meses de 12/2023 em diante, só com o que foi vivido. `airOf`, `faces.ts` e `onScreen` precisam das cenas novas (neve no `snowset`, vapor na sopa, TV ligada em `morningAfter` e `yearHalf`).
- Enredo pode usar em `lines` os mesmos falantes de sempre; `guest` para quem não é da casa (a representante da distribuidora, a primeira fã, a líder da NOCTYRA), com o nome em `guest`. {n} e {o} são sempre duas das sete (Programação garante em `castOf`); em `halfHour`, {n} é a líder. {date} é a data do debut. Novos campos em `sceneText`, se precisar: pedir à Programação no relatório e usar um texto que funcione sem eles.
- O que os números não dizem está em `effects[].rule` e é aplicado em `applyPhase2Rule` (Programação): adiantamento e metade das vendas, +4 pontos no MV, humor e treino das reservas.
- Eventos: Programação junta `PHASE2_EVENTS` a `EventId`, `rollEvent`, `resolveEvent` e `usesOther`, e mostra o texto por `content/event-text.ts` (Enredo liga `getPhase2Event`; use `isPhase2Event` de `content/phase2-events.ts`). Os desenhos do evento ficam em `modals/event/` (Visual).
- Encontro: `meetingQuiz(s)` devolve 5 perguntas de tipos diferentes, com fatos que existem no save; `quizText(locale, game, q)` (Enredo) escreve cada uma, sem dar a resposta. `meetingSteps(s)` dá as três sequências. A tela conta os acertos e chama `finishMeetingGame(s, hits)`; sem `hits`, automático. `letterText(locale, game)` (Enredo) devolve de 4 a 6 frases curtas para quem escreveu (`plan.writer`) e o tipo de carta (`plan.letter`), com fatos do save.
- `MeetingStage` (Programação) toca a música escolhida: `single`, `bside` (a música própria do pré-debut) ou `together`. `Venue` ganha `"meeting"` em `stage/contract.ts` (Programação põe o tipo; Visual desenha em `stage/scene/`).
- Eventos do dia: `eventMeetingOpen`, `eventMeetingMoved`, `eventMeetingToday`, `eventDealCut` (`pay`: a parte que ficou com a distribuidora). Diário de bordo: `logMeeting` (`grade`, `people`), `logDeal`, `logPhase2Done`. Textos em `content/debut-news.ts`, função `debutText`.
- Mural: temas novos `meeting` e `letter`. Celular: `meetingEve` (véspera), `meetingAfter` (depois), `snowShoot`, `reservePromise` (reserva, depois de `firstSun` com a promessa a elas), `phase2Done`; grupo: `christmasGroup`, `seollalGroup`, `meetingGroup`, `phase2Group`. Álbum: `secretFriend` (festa), `firstSun`, `snowShoot` (filmou na neve), `sewingNight` (costurou), `seollal` (parou o dia), `corridor` (conversou), `fanMeeting`, `officialPhoto`.
- Guia: assuntos novos `meeting` e `story2` (como a Fase termina). O cartão de metas perde o aviso de "Próxima atualização", ganha a porta para o encontro e diz o que falta para a Fase fechar. Depois do fim, um aviso curto de que a Fase 3 está em preparação.
- A faixa de 7 dias marca o encontro (`meeting`). Na agência, um cartaz do encontro que abre a janela quando ela está aberta.
- Marcas para o robô: `sheet-meeting`, `meeting-hall-<id>`, `meeting-song-<id>`, `meeting-game-<id>`, `meeting-letter-<id>`, `meeting-writer-<id>`, `meeting-book`, `meeting-booked`, `goals-meeting-open`; `meeting` (`data-part="arrive|song|game|letter"`), `meeting-begin`, `meeting-song-play`, `meeting-song-auto`, `meeting-stage`, `meeting-game-play`, `meeting-game-auto`, `meeting-quiz-<id>`, `meeting-move-<move>`, `meeting-next`, `meeting-photo`; `meeting-result`, `meeting-piece-<piece>`, `meeting-done`; `phase2-done`, `phase2-done-share`, `phase2-done-keep`. Cenas: as mesmas de sempre (`p1-scene` com `data-scene`).

## Como ficou

- **Adiantamento da distribuidora: ₩15 mi** (o GDD dizia ₩60 mi; o plano deste pacote, perto de ₩25 mi). Com 25, quem aceitava terminava na frente. Com 15, o equilibrado termina o dia 625 com ₩292 mi se aceita e ₩297 mi se recusa: aceitar ajuda agora, recusar rende um pouco mais depois. A distribuidora fica com metade das vendas do single por 6 meses.
- **Encontro com o fã-clube:** três lugares (300, 800 e 1.500 fãs, por ₩6, ₩18 e ₩36 mi), três escolhas de música, duas brincadeiras (perguntas ou passos) e três cartas. O programa mostra o custo e o que cada escolha dá antes de confirmar; nada é cobrado antes disso.
- **Simulador** (60 jogos por estilo, até o dia 625): abaixo de zero 0% cauteloso, 3,3% equilibrado, 60% gastador (igual ao pacote 4). Fase 2 concluída por 100% dos cautelosos, 92% dos equilibrados e 90% dos gastadores; quem não fecha em 31/03 ganha mais um mês, sem fim de jogo.
- **Nomes:** distribuidora Moraebi, Eom Sora e Tak Nari, pesquisados na internet sem resultado igual (não é garantia).
- **Notícias reais** (27/11/2023 a 01/04/2024): 11, cada uma com fonte. A de 25/01/2024 usa o endereço neutro do Inquirer.
- **Imagens por IA:** 9 no pacote, US$ 0,28 no total da Fase 2 (40 imagens).
- **Limites conhecidos:** o simulador não tem reservas. As cenas `firstSunSeven`, `morningAfterLate` e `yearHalfLate` e a música de antes do debut no encontro passam nos testes das regras, mas o robô não as abre na tela. Celular de verdade e Safari não foram testados.
- **Página de testes** (só no Preview): `/games/monster-stage/lab/testes`, um botão por etapa. Pedido do Kelvin em 25/12/2026, no lugar de baixar e importar arquivos. Etapas em `lab/testes/stages.ts`; jogos feitos por `scripts/monster-stage-test-saves.mjs`. **Todo pacote novo põe as suas etapas lá.** O jogo de quem testa fica guardado e volta com um botão.

## Ajustes pedidos pelo Kelvin em 25/12/2026

- **Fim da Fase 2:** os cartões medem a própria largura (`container-type`), então o texto cabe em qualquer tela. O filme de fotos arrasta, rola e tem setas. A tela dele tem cerca de 2560x945: conferir sempre nesse tamanho também.
- **Diretora de câmera (Tak Nari):** usa a pintura recortada (`guests/nari-cut.webp`) nas cenas e na gravação do MV; o desenho plano saiu.
- **Mural:** `wallTexts` escreve o mural inteiro de uma vez. A mesma frase não volta, nem com o nome de outra integrante, e nenhum apelido assina duas vezes enquanto houver outro livre.
- **BABYMONSTER e o nosso grupo, em todas as Fases** (regra para as próximas também): fatos reais, com data e fonte, e o que o nosso grupo faz por causa deles. As integrantes de verdade nunca falam, não aparecem em cena e não viram personagem.
  - 10 cenas com escolha em `content/bm-scenes.ts`: 2 na Fase 0, 5 na Fase 1 e 3 na Fase 2.
  - 30 notícias com duas respostas cada em `content/bm-ideas.ts` (`takeIdea` em `plot.ts`): uma vez por notícia, até 14 dias depois de ela chegar. Cada 3 respostas acendem uma estrela (+2 de harmonia), até 7 estrelas.
  - Notícia nova em `content/bm-news.ts` precisa das suas duas respostas: `tests/monster-stage-bm.test.mjs` cobra.
- **Simulador** (60 jogos por estilo, até o dia 625, com as cenas e respostas novas): abaixo de zero 0% cauteloso, 1,7% equilibrado, 65% gastador (antes 0, 3,3 e 60; 5 pontos são 3 jogos de 60). Fase 2 concluída em 95, 97 e 97% dos jogos.
- **Imagens por IA:** mais 2, US$ 0,294 no total da Fase 2 (42 imagens).
