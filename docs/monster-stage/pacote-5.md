# Pacote 5 · História da Fase 1 e avaliação final

Aprovado pelo Kelvin em 22 e 23/12/2026. O combinado entre as três equipes.
Começo do código (já funciona, com telas provisórias): `plot.ts`, `final.ts`, `content/{p5-copy,scene-text,event-text}.ts`, `screens/Phase1Scene.tsx`, `screens/final/`, `sheets/{News,Diary}.tsx`, `hud/NewsDock.tsx`.

## O que o jogador ganha

1. **Cenas com escolha.** 13 cenas datadas de janeiro a outubro de 2023 (`content/phase1-scenes.ts`), em tela cheia, com as trainees dele, professores, Han Seol, Baek Jinho e dois visitantes (Pyo Gwangsik e Dona Ryu). Duas respostas, cada uma dá e tira alguma coisa, e uma cena de desfecho.
2. **Notícias do BABYMONSTER.** 21 notícias reais, na data real, na TV ou no celular do escritório. O jogador abre quando quer e assiste com elas: +2 de humor para todas na primeira vez. Ficam guardadas.
3. **Oito eventos novos** de convivência, junto dos antigos, só na Fase 1.
4. **Avaliação final**, na noite de 26/11/2023. Pede as quatro metas da Fase (7 trainees, 6 avaliações, 7 vídeos no ar, música lançada). Cada uma se apresenta sozinha, depois o grupo canta a música dele no Palco. Média final = 70% das sete melhores + 30% da música. Precisa de B.
5. **Se faltar meta ou nota**, a Han Seol adia para o último dia de um mês seguinte (a partir de dezembro) e o jogador escolhe entre intensivo e descanso. A Fase nunca trava.
6. **As sete e as posições.** Líder, vocal, dança, rap, visual, center e maknae: uma para cada. A banca sugere, o jogador decide, e o encaixe vira nota. Contrariar a banca é permitido.
7. **Fim da Fase 1.** Data de debut (sábado, uns 60 dias depois), cartaz das sete para baixar, resumo do ano, e a agência continua aberta. A Audição Global abre.
8. **Diário da agência** com cada cena vivida e a escolha feita.

## Regras

- A Fase 0 tem de dar exatamente os mesmos números (`/tmp/p5/before-92.json`: 100 partidas, semente 1, 92 dias). A semente do jogo não anda por causa de cena ou notícia: quem aparece vem de `roadDice`.
- O que está escrito no botão é o que acontece. Mudou o número, mudam o efeito e a dica, em PT e EN.
- A escolha só é gravada no fim do desfecho (`finishScene`). Recarregar no meio pergunta de novo, sem custo.
- Save antigo: cena com data anterior à primeira visita não toca, notícia antiga entra no arquivo como vista. A avaliação final continua possível.
- Uma cena por dia. O evento de trainee do dia é respondido antes. Avaliação mensal e avaliação final não esperam.
- Treino vale mais que reflexo, sempre.
- Nunca: integrante real como personagem ou falando, quantas estrearam em novembro de 2023, idade, saúde, escândalo, estresse, marca, áudio ou logo oficial. Em PT, o jogador não tem gênero.
- "Fase" em PT, "Phase" em EN.

## Quem mexe em quê

- **Programação:** `plot.ts`, `final.ts`, `phase0.ts`, `phase1.ts`, `engine.ts`, `road.ts`, `routine.ts`, `facilities.ts`, `phone.ts`, `memories.ts`, `save.ts`, `stage/` (menos `stage/scene/`), `screens/final/FinalSetupScreen.tsx`, `content/{scene-text,event-text}.ts`, `panels/GoalsPanel.tsx`, `panels/{AuditionsPanel,AgencyPanel}.tsx`, `hud/WeekStrip.tsx`, `scripts/`, `tests/`.
- **Visual:** `screens/Phase1Scene.tsx`, `screens/scene/` (novo), `screens/final/{FinalResultScreen,FinalLineupScreen,Phase1DoneScreen}.tsx`, `final-card.ts` (novo, cartaz para baixar), `sheets/{News,Diary}.tsx` e `sheets/{news,diary}/`, `hud/NewsDock.tsx`, `modals/EventModal.tsx`, `sheets/Road.tsx` (parada da avaliação final), `sheets/Album.tsx`, `memories/`, `panels/TraineePanel.tsx` (selo da posição), `backdrops.tsx`, `building.tsx`, `agency/`, `stage/scene/`, `game.css`, `icons.tsx`, `lab/pacote-5/`, `guia-visual.md` (seção 14).
- **Enredo:** `content/` (menos `scene-text` e `event-text`), `tutorial-copy.ts`, `phase1-copy.ts`, `docs/monster-stage/enredo-fase-1.md`.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/HubScreen.tsx`, `screens/ScreenRouter.tsx`, este arquivo, imagens em `public/`.
- Texto que faltou: Programação põe em `stage/p5-stage-copy.ts`, Visual em `sheets/p5-extra-copy.ts` (sempre PT e EN), e avisa no relatório. Ninguém edita arquivo de outro.

## Peças combinadas

- `SceneSpeaker` no palco: `t`/`o` = trainees da cena (`plot.now.t/o`, rosto copiado); `vocal`/`dance`/`rap` = professores fixos (recortes `t-vocal`, `t-dance`, `t-rap`); `teacher` = quem está em `plot.now.teacher`, com o rosto da matéria; `guest` = `SceneText.guest`; `mentor`, `rival`, `news`, `narrator`.
- Visitantes: `public/games/monster-stage/guests/{pyo,ryu}.webp` e `-cut.webp` (transparente). Fundos novos: `sunrise`, `river`, `fair`, `radio`, `stairs`, `garage` em `BackdropId`. O Enredo troca os `bg` das cenas para usar esses fundos (também na cena de desfecho: `bgAfter`, um por escolha).
- `noctyra` tem três versões conforme a música (`plot.now.song`): `none`, `recording`, `out`. Efeito e texto precisam existir na vida real do save. Os números estão em `NOCTYRA_BY_SONG` e o texto vem de `getNoctyra(locale, caso)`, em `phase1-scenes.ts` (o Enredo escreve as três); a Programação liga em `sceneText` e `sceneEffects` e aplica `songDays`, `songDiscount` e `songPoints`. Combinado dos efeitos:
  - `none`: pagar ₩15 mi: +3 fama e a gravação fica pronta 5 dias antes. Ceder: a gravação custa 20% menos e leva 14 dias a mais.
  - `recording`: pagar ₩15 mi: +3 fama, data mantida. Ceder: atrasa 14 dias e a música ganha 4 pontos na nota de lançamento.
  - `out`: o horário era de uma sessão ao vivo. Pagar ₩15 mi: +3 fama, +10 expectativa. Ceder: −5 expectativa, +5 harmonia.
- Fotos novas do álbum: `blossoms`, `fair`, `radio`, `finalNight`, `ourSeven` (os nomes, as legendas e uma arte provisória já existem). Mensagens no celular: gatilhos `finalSoon` (7 dias antes), `finalPassed`, `finalPostponed`, `reserve` (para quem ficou na reserva).
- Marcas para o robô (não mudar): `p1-scene` (`data-scene`), `p1-next`, `p1-choice-0/1`, `final-setup`, `final-go`, `final-result` (`data-passed`), `final-result-next`, `final-lineup`, `lineup-trainee` (`data-trainee-id`), `position-<id>` (`data-trainee-id`), `lineup-suggest`, `lineup-confirm`, `phase1-done`, `phase1-done-keep`, `phase1-done-share`, `open-news` (`data-new`), `news-item`, `open-diary`, `diary-scene`, `goal-final`.

## Primeiras medidas (base, 60 partidas por estilo, semente 1, até o dia 460)

Do jeito que está, a avaliação final passa sempre: média mediana 87 no estilo equilibrado (p10 78) contra a linha B, que é 42. Falta uma régua própria, como o `SONG_BAR` do Pacote 4 (a banca compara com quem já debutou). Alvo: na primeira noite passam uns 85 a 90% no equilibrado e no cauteloso, 65 a 75% no gastador, e B continua sendo a linha escrita na tela. Comparação antes do pacote: `/tmp/p5/before-420.json` (100 partidas, semente 1, 420 dias).

## Como ficou (23/12/2026)

- **Conferir sem jogar:** `/games/monster-stage/lab/pacote-5` (404 em produção). Robô: `node scripts/monster-stage-playtest.mjs --url <url> --out <pasta>/ --p5-only`. Saves prontos no meio da Fase 1: `scripts/monster-stage-story-save.mjs`.
- **Avaliação final:** 70% são as sete melhores notas sozinhas e 30% a música. Cada nota tem 37 pontos a menos que a do mês (`FINAL_BAR`), porque a banca compara com quem já debutou. Precisa de B (42).
- **Regra acrescentada:** cada noite abaixo de B baixa a régua em 3 pontos (`FINAL_BAR_STEP`), para ninguém ficar preso.
- **Economia** (100 partidas por estilo, semente 1, até o dia 460). Fase 0 idêntica à de antes. Aprovadas em 26/11 e sete escolhidas até o dia 460: cauteloso 85% e 94%, equilibrado 84% e 88%, gastador 71% e 85%. Caixa abaixo de zero em algum momento: 0%, 5% e 78%.
- **Folga da história:** `trainingBlock` diz por que ninguém treina, na ficha e no treino em grupo. Quem vai debutar não tem o contrato encerrado (`isDebuting`).
- **Dicas de primeira vez:** `news`, `diary`, `finalSetup` e `finalLineup`. A das cenas com escolha (`scene`) existe e não aparece: o botão já diz o que muda.
- **Fica para o P6:** gastador no vermelho demais, esfriamento da Expectativa, tutorial das novidades.
