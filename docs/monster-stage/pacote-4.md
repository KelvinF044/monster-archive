# Pacote 4 · Rumo ao debut

Aprovado pelo Kelvin em 22/12/2026. O combinado entre as três equipes.
Começo do código (já funciona, com janelas provisórias): `road.ts`, `road/filming.ts`, `content/p4-copy.ts`, `content/p4-news.ts`, `sheets/Sheets.tsx`, `screens/HubScreen.tsx`, `screens/ScreenRouter.tsx`.

## O que o jogador ganha

1. **Expectativa (0 a 100).** O quanto o público espera o debut. Sobe com vídeos, com a música, com trabalhos S e SS e com a música da avaliação. Esfria devagar depois de 14 dias sem novidade, nunca abaixo da metade do pico. Quanto maior, mais fãs em tudo (até +20%). Cinco paradas (0, 20, 40, 65, 90) mudam a rua na frente do prédio.
2. **Vídeos de apresentação.** Um por trainee. O jogador escolhe a ideia (6, uma por atributo) e filma: três tomadas, apertar quando o rosto estiver no ponto. Escolhe a capa. Três dias de edição e estreia, com visualizações e comentários. Existe o modo "Deixar com a equipe". Um vídeo na edição por vez.
3. **Música de pré-debut.** Com o Estúdio pronto: estilo, assunto, uma de três bases (de ouvido), quem canta cada parte, como é a killing part e quanto gastar. Fica pronta em 10 a 28 dias. O lançamento é no Palco, com a letra do refrão na tela. Depois: parada da semana (fictícia), capa e imagem para compartilhar, dinheiro todo dia 1º, e a música vira opção na rua e na avaliação.
4. **Nomes.** O jogador batiza o grupo (obrigatório antes do lançamento) e, na terceira parada da Expectativa, o fã-clube e a cor da luz. A cor acende na plateia do Palco e na rua.
5. **Avaliação no Palco.** Uma vez por mês, opcional: três delas cantam para a banca antes das notas. Para as três, a apresentação entra no lugar da sorte do dia. Modo automático = média da sorte.
6. **Cinco fotos novas** no álbum: primeiro vídeo, as sete apresentadas, gravação, lançamento, fã-clube.

## Regras

- Tudo abre na Fase 1. A Fase 0 tem de dar exatamente os mesmos números de antes.
- Treino vale mais que reflexo, sempre. Ninguém perde o vídeo nem a música por errar.
- Nada é cobrado antes do fim da filmagem ou do "Começar a gravar". Recarregar a página no meio não custa nada.
- Dado sorteado: só com `roadDice`. A semente do jogo não anda.
- Quem saiu da agência continua no vídeo e na capa. No palco, a vaga dela vai para a mais forte entre as outras.
- Nunca: integrante real, marca, plataforma real, parada real, saúde, escândalo.

## Quem mexe em quê

- **Programação:** `road.ts`, `road/filming.ts`, `phase1.ts`, `phase0.ts`, `phone.ts`, `memories.ts`, `save.ts`, `engine.ts`, `facilities.ts`, `stage/*.ts`, `stage/StageFlow.tsx`, `stage/RhythmStage.tsx`, `stage/music/`, `screens/SongStageScreen.tsx`, `screens/StreetStageScreen.tsx`, `screens/LineupScreen.tsx`, `evaluation.tsx` (só o caminho até o Palco: `EvalSetup` e um arquivo novo `screens/EvalStageScreen.tsx`), `panels/GoalsPanel.tsx`, `scripts/monster-stage-{sim,playtest}.mjs`, `tests/`.
- **Visual:** `sheets/{Road,Film,Premiere,StudioSession,Naming}.tsx` e `sheets/road/`, `hud/RoadDock.tsx`, `screens/SongResultScreen.tsx`, `stage/SingleCover.tsx` (novo), `road/single-card.ts` (novo, imagem para compartilhar), `sheets/Album.tsx`, `sheets/AgencyDoors.tsx`, `memories/`, `building.tsx`, `agency/`, `stage/scene/`, `EvalResult` em `evaluation.tsx`, `game.css`, `icons.tsx`, `lab/pacote-4/`, `guia-visual.md` seção 13.
- **Enredo:** `content/`, `tutorial-copy.ts`.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/HubScreen.tsx`, `screens/ScreenRouter.tsx`, este arquivo.
- Texto que faltou: Programação põe em `stage/p4-stage-copy.ts`, Visual em `sheets/p4-extra-copy.ts` (sempre PT e EN), e avisa no relatório.
- Peças combinadas entre equipes: `playDemo(style, seed, { muted, volume, onEnd })` em `stage/music/demo.ts` devolve `{ stop(), progress(): number }` e toca só o refrão (Programação faz, Visual usa). `SingleCover({ genre, theme, title, group, faces, className })` em `stage/SingleCover.tsx` (Visual faz, Programação usa na escolha de músicas).

## Como ficou (23/12/2026)

- **Conferir sem jogar:** `/games/monster-stage/lab/pacote-4` (404 em produção). Robô: `node scripts/monster-stage-playtest.mjs --url <url> --out <pasta>/ --p4-only`.
- **Economia:** 200 partidas por estilo até o dia 420, com e sem o pacote (`--no-p4`). Equilibrado: música lançada em 9 de 10 partidas, no meio do ano (dia 277), quebra em 1,5 a 3,5% (sem o pacote, 7 a 9,5%). Cauteloso: 95%, nunca quebra. Gastador: 71% quebram, como antes. Fase 0 idêntica à do commit 3621be7.
- **Nota do lançamento** tem 22 pontos a menos que a da rua (`SONG_BAR`): a parada compara com quem já debutou. A tela avisa.
- **Nome do grupo** pode mudar até o lançamento. Depois fica.
- **Falas:** quem passa na rua (`Said` em `sheets/road/`), as três na cabine, a linha da parada, Han Seol por 4 dias quando a Expectativa sobe um degrau (`freshClimb`).
- **Fica para o P5:** avaliação final e posições. O esfriamento da Expectativa quase não aparece, porque trabalhos S e SS contam como novidade: rever no P6.
