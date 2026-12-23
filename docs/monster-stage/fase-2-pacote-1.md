# Fase 2 · Pacote 1 · Single de debut

GDD validado pelo Kelvin em 23/12/2026 ("tudo a"): https://claude.ai/artifact/4aexQFRrSNWb6voQ7HRpE3
O combinado entre as três equipes. Só Preview; nada vai para produção sem o ok dele.

Começo do código (compila, com textos e tela provisórios): `debut.ts`, `content/debut-copy.ts`, `content/debut-songs.ts`, `sheets/debut/DebutRoom.tsx`, tipos novos em `stage/contract.ts` (`SongForm`, `Fronts`, `rap`, `bridge`, `concept`).

## O que o jogador ganha

1. **Sala do debut** (janela `debut`): uma parede com quatro peças, conceito, single, MV ("em breve") e data. Cada peça se acende quando fica pronta. Abre pelo mesmo botão da estrada depois que as sete são escolhidas, e pela aba Metas. De dentro dela dá para ver a estrada antiga.
2. **Conceito:** Elegante, Rebelde, Colorido, Retrô, Sonhador. Mostra o encaixe com as sete. Contrariar a sugestão é permitido. Pode mudar até começar a gravação.
3. **Single:** três compositores, uma demo cada (balada, dance, hip-hop), ouvidas e escolhidas. Depois quem canta o quê (sete partes, uma por integrante, e três vozes extras) e o orçamento.
4. **Divisão:** encaixe das partes vira nota. Tempo de voz dividido dá harmonia; concentrado numa só vira "destaque" (`share`, fica no save para a popularidade do pacote 3).
5. **Ensaio geral:** com o single gravado, as sete no Palco. Três faixas; as três da frente trocam a cada parte e quem canta a parte fica no meio. Conta para o grupo a cada 5 dias; repetir por diversão é livre.
6. **Data do debut:** se o single não estiver pronto na noite, muda para um sábado umas duas semanas depois. Até o pacote 3 existir (`LAUNCH_BUILT`), sempre muda. Save antigo que já passou da data ganha uns 60 dias.

## Regras

- Fases 0 e 1 com exatamente os mesmos números. Comparar com a `main` (`git worktree` de `origin/main` em `/home/user/wt-base`, já criado) no simulador.
- A semente do jogo não anda: dados novos vêm de `roadDice`.
- Nada é cobrado antes de confirmar; recarregar não custa nada; o automático nunca é castigado; treino vale mais que reflexo.
- O que está escrito na tela é o que acontece. Mudou o número, mudam os textos PT e EN.
- Da Fase 2 em diante, as sete são "integrantes" (EN: "members"). Reservas continuam "trainees". Em PT o jogador não tem gênero.
- "Fase" em PT, "Phase" em EN. Nunca: integrante real como personagem, idade, saúde, corpo, escândalo, marca, áudio ou logo oficial, romance.
- Nenhuma imagem nova por IA sem o Orquestrador. As cinco roupas já existem em `/mnt/project-files/monster-stage/fase-2/figurinos/` (896x1152, fundo liso) e o cenário da sala em `/mnt/project-files/monster-stage/fase-2/testes-ia/3-sala-do-debut.webp`.
- Toda tela nova tem cenário e movimento, e é conferida em 1365x633, 390x844 e 320x640, em PT e EN.

## Quem mexe em quê

- **Programação:** `debut.ts`, `engine.ts`, `road.ts`, `final.ts`, `plot.ts`, `phase0.ts`, `phase1.ts`, `routine.ts`, `save.ts`, `phone.ts`, `memories.ts`, `guide.ts`, `stage/` (menos `stage/scene/` e `stage/SingleCover.tsx`), `sheets/debut/Rehearsal.tsx` (novo: preparo e palco do ensaio), `hud/`, `panels/`, `screens/HubScreen.tsx`, `scripts/`, `tests/`.
- **Visual:** `sheets/debut/` (menos `Rehearsal.tsx`), `sheets/Road.tsx`, `sheets/road/`, `stage/scene/`, `stage/SingleCover.tsx`, `portrait.tsx`, `memories/`, `building.tsx`, `agency/`, `game.css`, `icons.tsx`, `lab/fase-2-1/` (novo), `public/games/monster-stage/`, `scripts/monster-stage-outfits.py` (novo), `guia-visual.md`.
- **Enredo:** `content/`, `tutorial-copy.ts`, `guide-copy` incluído, `docs/monster-stage/enredo-fase-2.md` (novo).
- **Orquestrador:** `sheets/Sheets.tsx`, este arquivo, imagens de IA, commits e envios.
- Precisa de algo no arquivo de outro: diga no relatório, não edite. Ninguém faz commit, stash, checkout ou push. A árvore é a mesma para os três: um erro de tipo no arquivo de outro é do outro.

## Peças combinadas

- `buildSong(style, seed, form?: SongForm, concept?: Concept)`: sem os dois últimos, idêntica à de hoje. `single` tem todas as seções na ordem abertura (`intro`, cantada), `verse`, `rap`, `pre`, `chorus`, `bridge`, `killing`, `chorus` final, `outro`; de 60 a 75 segundos. O conceito muda timbres e andamento. `playDemo` aceita os mesmos dois.
- Linhas na tela por parte (`SingleSheet.lines`): 1, 2, 4, 1, 3, 2, 1. O refrão final repete as três do refrão.
- `singlePerformers(game)` e `frontsOf(voices)` em `stage/seven.ts` (novo, Programação): `performers` na ordem de `PARTS`, então `performers[i]` canta `PARTS[i]`; ao lado de quem canta ficam quem cantou antes e quem canta depois. `Fronts` diz os três índices por seção.
- `StageScene` recebe até 7 `performers` com `fronts` e `concept`. O Visual põe quatro atrás, menores e mais escuras, e troca de lugar sem corte quando `setSection` chega. `hit(lane)` vale para quem está naquela faixa agora.
- `Portrait` ganha `outfit?: Concept`: mesmo rosto, roupa de palco, em `public/games/monster-stage/outfits/<conceito>/fNN.webp` (recorte transparente 448x608, mesmo enquadramento do `cutouts/`; as expressões continuam encaixando). `portraitSrc(look, cutout, outfit)`.
- `SingleCover` ganha capa por conceito: `<DebutCover concept title group faces />`, exportada do mesmo arquivo.
- Eventos do dia: `eventSingleReady`, `eventDebutMoved`. Diário de bordo: `logConcept` (`concept`), `logSingleStart` (`cost`), `logSingleReady`, `logRehearsal` (`grade`, `score`), `logDebutMoved` (`day`). Texto em `content/debut-news.ts`, `debutText(locale, line, money)`, como `p4Text` (Enredo cria; Programação liga).
- Celular: gatilhos `concept`, `killingPart` (quem ganhou), `shortPart` (quem tem menos segundos), `starShare` (quem é o destaque), `singleReady`, `rehearsal`; grupo: `conceptGroup`, `singleReadyGroup`, `rehearsalGroup`. Álbum: `concept` e `firstRehearsal`.
- Guia: assuntos `debutRoom`, `parts`, `rehearsal` (abrem com `isPhase2`).
- Marcas para o robô: `road-button` abre a sala; `debut-piece-<concept|single|video|date>`, `debut-concept-<id>`, `debut-concept-choose`, `debut-demo-<style>`, `debut-listen-<style>`, `debut-part-<part>` e `debut-extra-<extra>` (`data-trainee-id`), `debut-singer-<id>`, `debut-suggest`, `debut-budget-<id>`, `debut-next`, `debut-back`, `debut-record`, `debut-rehearse`, `rehearsal-go`, `rehearsal-result`, `rehearsal-done`, `debut-road`.
- `Rehearsal` (Programação) recebe `{ game, setGame, copy, locale, onClose }` e é mostrado pelo `DebutRoom` quando o lugar é `rehearsal`.
