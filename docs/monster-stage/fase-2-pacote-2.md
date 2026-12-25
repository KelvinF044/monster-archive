# Fase 2 · Pacote 2 · MV e contagem para o debut

O pacote 1 foi testado e aprovado pelo Kelvin em 23/12/2026. GDD: https://claude.ai/artifact/4aexQFRrSNWb6voQ7HRpE3 (sistemas 4 e 5).
O combinado entre as três equipes. Só Preview; nada vai para produção sem o ok dele. As regras de `fase-2-pacote-1.md` continuam valendo.

Começo do código (compila, com números, textos e telas provisórios): `mv.ts`, `teasers.ts`, `mv/contract.ts`, `content/mv-copy.ts`, `content/teaser-copy.ts`, `sheets/debut/{MvStudio,MvPremiere,CountdownWall}.tsx`, campos `video` e `countdown` em `debutRoom`.

## O que o jogador ganha

1. **Gravação do MV** (peça MV da parede). Abre quando a gravação do single começa: a filmagem usa a guia, então ninguém espera duas vezes. O MV nunca fica pronto antes da música.
   - **Cenas:** quatro. Para cada uma: o lugar (oito, três têm a cara de cada conceito), quem aparece (uma, duas, três ou as sete) e o movimento da câmera (aproximar, acompanhar, girar).
   - **Filmagem:** uma tomada por cena, com o gesto dos vídeos de apresentação: apertar no momento certo da expressão. A equipe pode filmar sozinha, sem castigo. Dá para refazer antes de finalizar.
   - **Montagem:** as quatro cenas viram uma tira de filme. Cada momento da música (abertura, refrão, ponte, final) pede uma energia; lugar e câmera dizem a energia de cada cena. Arrastar ou tocar para trocar.
   - **Finalização:** orçamento (roupas e cenários inclusos). Só aqui se paga. Depois, os dias na ilha de edição.
2. **Estreia do MV:** o jogador assiste ao próprio MV em tela cheia. Uns 30 segundos, com a música dele, os lugares, as integrantes com a roupa do conceito e a expressão que ele filmou, a câmera se movendo, cortes na batida, letra na tela, título e créditos. Depois, a nota aberta, parte por parte.
   - **Salvar o vídeo:** grava o MV em arquivo no próprio aparelho, onde o navegador permite. **Compartilhar imagem:** pôster do MV, em todos. É a peça para compartilhar da Fase 2.
3. **Contagem regressiva** (peça Data da parede). Sete lugares, de dois em dois dias, de 14 a 2 dias antes do debut. Sete teasers: silhueta, recado, bastidor, trecho, retratos, dança e capa. Cada um mostra pouco ou muito: mostrar um pouco mais a cada vez faz a curiosidade subir; mostrar tudo cedo gasta a surpresa; lugar vazio esfria. Planejar é livre até o dia; o que já saiu, saiu.
   - Trecho e capa precisam do single gravado; bastidor, do MV filmado; dança, de um ensaio geral.
   - No dia, o teaser aparece no telão da cidade e no celular, com comentários de fãs.
4. **Agência viva:** o prédio mostra o que foi feito (claquete e luz de filmagem na sala de dança durante a edição, telão ou faixa do último teaser).

## Regras

- Números das Fases 0, 1 e do pacote 1 iguais. O MV e os teasers só mexem no jogo de quem os faz, com uma exceção escrita na tela: lugar vazio na contagem.
- Quem nunca abriu o calendário não é punido em silêncio: a contagem só esfria depois que o jogador colocou o primeiro teaser.
- A data só vale com single **e** MV prontos (`moveDebut`). `LAUNCH_BUILT` continua `false`: a data anda, os lugares que faltam andam com ela, e nada que saiu sai de novo nem rende duas vezes.
- Alvos do simulador: cauteloso 0% e equilibrado até 5% abaixo de zero; gastador não pior que hoje. Single e MV simples cabem no bolso do equilibrado antes de 27/01.
- Nota do MV: treino é o que mais pesa. A tomada perdida custa pouco. Nota e contagem ficam no save para a noite do debut (pacote 3).
- Nada é cobrado antes de confirmar; recarregar não custa nada; o automático nunca é castigado.
- Comentários de fãs falam da música, da roupa e da cena. Nunca de corpo, idade, saúde ou vida particular. Nenhuma pessoa, marca ou rede social real.
- O vídeo salvo não leva o nome de quem joga, só o do grupo e o endereço do jogo. Nada é enviado para fora do aparelho.
- Nenhuma imagem nova por IA sem o Orquestrador. Prontas em `/mnt/project-files/monster-stage/fase-2/mv-cenarios/` (1344x768): os oito lugares, `soundstage` (estúdio de gravação) e `billboard` (rua com telão vazio). O monitor do `soundstage` tem rabiscos na tela: cobrir.
- Toda tela nova tem cenário e movimento, e é conferida em 1365x633, 390x844 e 320x640, em PT e EN.

## Quem mexe em quê

- **Programação:** `mv.ts`, `teasers.ts`, `debut.ts`, `engine.ts`, `road.ts`, `save.ts`, `phone.ts`, `memories.ts`, `guide.ts`, `mv/` (menos `mv/scene/`), `stage/` (menos `stage/scene/` e `stage/SingleCover.tsx`), `sheets/debut/Rehearsal.tsx`, `hud/`, `panels/`, `screens/HubScreen.tsx`, `scripts/` (menos os de imagem), `tests/`.
- **Visual:** `mv/scene/` (novo), `sheets/debut/` (menos `Rehearsal.tsx`), `stage/scene/`, `stage/SingleCover.tsx`, `share*` do pôster, `building.tsx`, `agency/`, `memories/`, `portrait.tsx`, `game.css`, `icons.tsx`, `lab/fase-2-2/` (novo), `public/games/monster-stage/`, `guia-visual.md`. Apaga `sheets/debut/Provisional.tsx`.
- **Enredo:** `content/`, `tutorial-copy.ts`, `docs/monster-stage/enredo-fase-2.md`.
- **Orquestrador:** `next.config.ts`, `lab/pacote-*`, este arquivo, imagens de IA, commits e envios.
- Precisa de algo no arquivo de outro: diga no relatório, não edite. Ninguém faz commit, stash, checkout ou push.

## Peças combinadas

- `mv/contract.ts`: `Film`, `Shot`, `MvPainter`, `MvPlayback`. Programação faz `mv/film.ts` com `buildFilm(game, locale): Film | null` e `filmOf(plan)` para a prévia da montagem (uma cena sozinha, antes de pagar), e `mv/useMv.ts` com `useMv(film, canvasRef, createPainter): MvPlayback`. Visual faz `mv/scene/index.ts` com `createMvPainter: CreateMvPainter`.
- A música do MV é a do single cortada para 28 a 34 segundos, sem emenda que se ouça, com as linhas da letra.
- Tamanho do vídeo salvo: 1280x720 deitado ou 720x1280 em pé, como o aparelho está.
- Pintor: `draw(t)` desenha o instante inteiro sem memória, para pausar, voltar e gravar. Meta de tempo de CPU: até o do Palco de sete.
- Tomadas: `planTakes`, `judgeTake` e `autoTakes` de `road/filming.ts`. A pessoa da tomada é a primeira do elenco da cena. O atributo é o do lugar.
- Eventos do dia: `eventMvReady`, `eventTeaser` (`teaser`), `eventCountdownOpen` (15 dias antes). Diário de bordo: `logMvShoot` (`cost`), `logMvReady` (`grade`), `logTeaser` (`teaser`, `hype`), `logCountdownDone`. Textos em `content/debut-news.ts`, mesma função `debutText` (`teaser` sai como nome).
- Celular: `mvShoot`, `mvScene` (quem fez uma cena sozinha), `mvReady`, `teaserOut`; grupo: `mvShootGroup`, `mvReadyGroup`, `teaserGroup`. Álbum: `mvSet` e `countdown`.
- Guia: assuntos `mv` e `countdown`.
- Marcas para o robô: peças `debut-piece-video` e `debut-piece-date` abrem as telas. `mv-scene-<1..4>`, `mv-set-<id>`, `mv-member-<id>`, `mv-camera-<id>`, `mv-suggest`, `mv-next`, `mv-back`, `mv-shoot`, `mv-press`, `mv-auto`, `mv-again`, `mv-slot-<momento>` (`data-scene`), `mv-budget-<id>`, `mv-send`, `mv-editing`, `mv-premiere`, `mv-play`, `mv-pause`, `mv-canvas`, `mv-save`, `mv-share`, `mv-score`, `mv-done`; `teaser-place-<0..6>` (`data-teaser`, `data-state`), `teaser-<id>`, `teaser-suggest`, `teaser-clear`, `teaser-post-<id>`, `teaser-back`.
