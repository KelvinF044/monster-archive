# Fase 2 · Pacote 3 · A noite do debut

O pacote 2 foi aprovado pelo Kelvin em 24/12/2026 ("Otimo, creio que pode seguir com a proxima etapa da fase 2"). GDD: https://claude.ai/artifact/4aexQFRrSNWb6voQ7HRpE3 (sistemas 6 e 10, e "O que muda para quem joga").
O combinado entre as três equipes. Só Preview; nada vai para produção sem o ok dele. As regras de `fase-2-pacote-1.md` e `fase-2-pacote-2.md` continuam valendo.

Começo do código (compila, com números, textos e telas provisórios): `launch.ts`, `popularity.ts`, `fanwall.ts`, `content/launch-copy.ts`, `content/fan-wall.ts`, `screens/debut/{DebutNightScreen,DebutStage,DebutResultScreen}.tsx`, `sheets/fans/FanWall.tsx`, passos `debut-night` e `debut-result`, janela `fans`, `JobOffer.solo`. Os tipos exportados são o contrato: podem ganhar campos; mudar ou tirar um campo, só avisando no relatório.

## O que o jogador ganha

1. **Meia-noite.** No dia do debut, com single e MV prontos, o relógio do jogo para. O prédio está aceso, as sete em volta do mesmo computador, a contagem dos últimos segundos. O jogador aperta "Lançar" quando o relógio vira. Não há jeito errado de apertar: cedo, tarde ou deixando o relógio virar sozinho, a música sai igual.
2. **A música saiu.** Visualizações subindo, comentários chegando, a posição na parada da semana (fictícia), a música do pré-debut como lado B (quando existe). A nota do lançamento vem do que foi preparado, parte por parte: música, MV, contagem, Expectativa e fãs.
3. **Um comentário para responder.** Só dá tempo de um: sobre a música, sobre uma delas (o jogador escolhe quem) ou sobre as sete. Cada resposta dá uma coisa e custa outra, e a tela diz as duas antes de confirmar.
4. **O primeiro palco.** Atrás da cortina, e então o Palco com as sete e a plateia cheia, com as luzes do conceito e os bastões na cor do fã-clube. Tocar ou automático.
5. **Como foi.** As duas notas, de onde vieram, fãs, fama, a renda do single por mês e uma imagem para compartilhar (nome do grupo, música, nota, visualizações; nunca o nome de quem joga).
6. **Mural dos fãs.** Recados sobre o que o jogador fez de verdade: quem canta o quê, a cena do MV, um teaser, o palco, a resposta. A maioria gosta; alguns pedem algo melhor, sempre sobre a música, o MV ou o palco. O mural continua ganhando recados depois.
7. **Popularidade.** Cada integrante passa a ter o próprio número de fãs (quem tem ela como favorita), e uma parte gosta das sete igual. A soma é sempre o total de fãs do grupo. Começa pelo que o jogador escolheu (partes, killing part, cenas, vídeo de apresentação, palco) e cresce com o que ela faz.
8. **Trabalho solo.** Empresas pedem uma integrante pelo nome: revista, comercial, variedades, trilha, apresentação. Paga bem e traz fãs para ela; em troca ela fica fora da casa e cansa, e chamar sempre a mesma mexe na harmonia. Recusar não custa nada.
9. **Depois do debut:** a Expectativa se chama **Embalo** (EN: Momentum) e esfria mais rápido sem novidade; o single rende todo dia 1º; a avaliação mensal passa a ser só das reservas, com automático, e não acontece se não houver nenhuma; a aba Metas mostra as quatro metas da Fase 2 (single com MV, 8 apresentações, 50 mil fãs, encontro com o fã-clube), dizendo com clareza que as semanas de promoção chegam em uma próxima atualização.

## Regras

- Números das Fases 0, 1 e dos pacotes 1 e 2 iguais até o dia do debut. `LAUNCH_BUILT` vira `true`; `NOT_YET` e o aviso de "em breve" da noite saem.
- **Nada trava:** todas as sete estão na noite, também quem estava em um trabalho (o trabalho termina antes e é pago inteiro) ou sem energia. Proposta que passaria do dia do debut não aceita uma das sete, e a tela diz por quê.
- Recarregar volta ao começo da metade que falta (lançamento ou palco) e não custa nem dá nada duas vezes. Um evento, uma cena ou a avaliação do mesmo dia espera a noite acabar; a avaliação do mês não se perde.
- Save que já passou da data (pacotes 1 e 2) continua com a regra de `moveDebut`. Com tudo pronto no dia, a noite acontece.
- Treino pesa mais que reflexo; o automático nunca é castigado; um debut fraco também abre a promoção e tem cena boa. Ninguém perde fãs na noite do debut.
- Alvos do simulador (a mesma régua de antes): cauteloso 0% e equilibrado até 5% abaixo de zero; gastador não pior que hoje. Equilibrado: notas B ou A na maioria, SS raro; depois da noite, perto de 25 a 32 mil fãs, para os 50 mil dependerem da promoção. Trabalho solo de ₩5 a 20 mi, conforme a popularidade; no máximo uma proposta por semana.
- A popularidade nunca vira cobrança: a tela não chama ninguém de última, não usa seta para baixo e não pinta de vermelho.
- Comentários e recados falam da música, da voz, da dança, da roupa, da cena e do palco. Nunca de corpo, idade, saúde ou vida particular. Apelidos inventados; nenhuma pessoa, marca, parada ou rede social real.
- **Todo texto precisa fazer sentido sozinho** (pedido do Kelvin em 24/12): o que aconteceu, o que a pessoa sente ou pede, e a resposta combina com a pergunta. Nada de frase poética sem contexto.
- **Nunca raios em volta de um centro nem sol com raios** (lembra a bandeira do sol nascente). Feixes de palco que descem do teto podem.
- Toda tela nova tem cenário e movimento, e é conferida em 1365x633, 390x844 e 320x640, em PT e EN.
- Nenhuma imagem nova por IA sem o Orquestrador. Prontas em `/mnt/project-files/monster-stage/fase-2/pacote-3/cenarios/` (1344x768): `midnight` (o prédio aceso à meia-noite, visto da rua), `backstage` (atrás do palco, de frente), `backstage-inclinado` (a mesma ideia em ângulo) e `fanwall` (painel de cortiça vazio na recepção, em perspectiva).

## Quem mexe em quê

- **Programação:** `launch.ts`, `popularity.ts`, `fanwall.ts`, `debut.ts`, `teasers.ts`, `mv.ts`, `engine.ts`, `phase0.ts`, `phase1.ts`, `evaluation.tsx`, `plot.ts`, `final.ts`, `road.ts`, `routine.ts`, `facilities.ts`, `save.ts`, `phone.ts`, `memories.ts`, `guide.ts`, `stage/` (menos `stage/scene/` e as capas), `screens/debut/DebutStage.tsx`, `sheets/debut/Rehearsal.tsx`, `hud/`, `panels/`, `proposal.tsx`, `screens/HubScreen.tsx`, `scripts/` (menos os de imagem), `tests/`.
- **Visual:** `screens/debut/` (menos `DebutStage.tsx`), `sheets/fans/`, `sheets/debut/` (menos `Rehearsal.tsx`), `sheets/Road.tsx`, `sheets/road/`, `stage/scene/`, capas, `share*` da imagem do debut, `building.tsx`, `agency/`, `memories/`, `modals/JobArt.tsx`, `portrait.tsx`, `game.css`, `icons.tsx`, `lab/fase-2-3/` (novo), `public/games/monster-stage/`, `guia-visual.md`.
- **Enredo:** `content/`, `copy.ts` (só chaves novas), `tutorial-copy.ts`, `docs/monster-stage/enredo-fase-2.md`.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/ScreenRouter.tsx`, `next.config.ts`, este arquivo, imagens de IA, commits e envios.
- Precisa de algo no arquivo de outro: diga no relatório, não edite. Ninguém faz commit, stash, checkout ou push. A árvore é a mesma para os três: um erro de tipo no arquivo de outro é do outro.

## Peças combinadas

- `DebutNightScreen` lê o save: sem `launch` = meia-noite; com `launch` e sem `reply` = a música saiu e o comentário; com `reply` e sem `stage` = atrás da cortina; o palco é `DebutStage` (Programação), aberto por estado da tela, com `onBack` antes da música começar. `firstStage` leva a `debut-result`, `closeDebut` à agência.
- `replyEffects(s, topic, who?)` (Programação, `launch.ts`): o que dá e o que custa, em números, para a tela escrever antes de confirmar. Textos em `LaunchCopy.reply.list[...]`, com os números entrando pela função.
- Comentários da noite: `launchComments(locale, game)` em `content/launch-copy.ts` (Enredo): 12 ou mais, escolhidos pelos fatos do save (conceito, melhor cena, killing part, contagem), na ordem em que chegam.
- `postText(locale, post)` em `content/fan-wall.ts` (Enredo) escreve cada `WallPost`; `pinPost` em `fanwall.ts` (Programação) cria os posts. Temas em `POST_TOPICS`. `vars`: `part`, `set`, `camera`, `teaser`, `grade`, `reply`, `solo`, `concept`. `quiet` = faz tempo que não há novidade.
- `isDebuted(s)` (launch.ts) decide "Embalo" no lugar de "Expectativa" em todas as telas e avisos: `hypeName(locale, game)` em `content/launch-copy.ts` (Enredo cria; todos usam).
- Eventos do dia: `eventDebutToday`, `eventSingleSales` (`pay`), `eventSolo` (`name`, `solo`), `eventSoloDone` (`name`, `pay`, `fans`, `solo`). Diário de bordo: `logRelease` (`grade`, `chart`), `logFirstStage` (`grade`, `score`), `logSingleSales`, `logSoloDone`. Textos em `content/debut-news.ts`, mesma função `debutText` (`solo` sai como nome).
- Celular: `debutEve` (véspera), `released` (madrugada do lançamento), `firstStage` (depois do palco), `favourite` (a popularidade dela cresceu), `solo` (voltou do trabalho solo); grupo: `debutEveGroup`, `releasedGroup`, `firstStageGroup`, `wallGroup` (leram o mural). Álbum: `midnight` e `firstStage`.
- Guia: assuntos `debutNight`, `fans` (mural e popularidade), `solo`, `momentum`. Dicas de primeira vez: `fans` e `debutNight`.
- O botão da estrada abre `fans` depois do debut; do mural há portas para a sala do debut e a estrada.
- Marcas para o robô: `debut-night` (`data-part="midnight|out|reply|door"`), `launch-press`, `launch-skip`, `launch-next`, `launch-views`, `launch-reply-<song|member|group>`, `launch-reply-who-<id>`, `launch-reply-send`, `launch-stage`, `debut-stage`, `debut-result` (`data-grade`), `debut-result-share`, `debut-result-wall`, `debut-result-done`; `sheet-fans`, `fans-member-<id>` (`data-fans`), `fans-shared`, `fans-post` (`data-topic`), `fans-room`, `fans-road`; `job-offer` com `data-solo`.

## Junto com este pacote: eventos das trainees na Fase 1

Os eventos surpresa (e os 8 escritos para a Fase 1 no pacote 5) paravam quando a Fase 0 terminava, porque `storyTick` sai quando `phaseDone` é verdadeiro. Agora `phase1Tick` sorteia um a cada 10 dias (`PHASE1_EVENT_GAP`), até três dias antes do debut. Não cai em dia de dica, cena ou avaliação, não repete os 6 últimos e usa dados próprios: a semente do save não anda. A Fase 0 continua igual. Simulador (60 jogos): abaixo de zero 0% cauteloso, 3,3% equilibrado, 60% gastador; fãs depois da noite do debut, 31,9 mil no equilibrado. As integrantes ganham eventos próprios no pacote 5 da Fase 2.
