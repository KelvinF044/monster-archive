# Fase 2 · Pacote 4 · As semanas de promoção

O pacote 3 foi aprovado pelo Kelvin em 24/12/2026 ("Teste feito e validado, podemos seguir para a proxima etapa"). GDD: https://claude.ai/artifact/4aexQFRrSNWb6voQ7HRpE3 (sistemas 7, 8 e 9).
O combinado entre as três equipes. Só Preview; nada vai para produção sem o ok dele. As regras de `fase-2-pacote-1.md`, `-2.md` e `-3.md` continuam valendo.

Começo do código (compila, com números, textos e telas provisórios): `promo.ts`, `content/promo-copy.ts`, `screens/promo/{ShowScreen,ShowStage,ShowResultScreen,SigningScreen}.tsx`, `sheets/promo/Agenda.tsx`, passos `show`, `show-result`, `signing`, `signing-result`, janela `promo`, `closePromo` em `launch.ts`, dicas `promo`, `show`, `signing`. Os tipos exportados são o contrato: podem ganhar campos; mudar ou tirar um campo, só avisando no relatório.

## O que o jogador ganha

1. **Agenda da semana.** Da segunda-feira depois do debut em diante, cinco dias da semana têm um compromisso do grupo: quatro programas de música (terça, quinta, sexta e domingo) e a tarde de autógrafos (sábado). Para cada um: **ir**, **ensaiar** ou **descansar**. A agenda abre na segunda já preenchida com a sugestão da Han Seol; dá para mudar os dias que ainda não chegaram a qualquer hora. Fazer tudo cansa o grupo e baixa a nota; descansar demais esfria o Embalo.
2. **Quatro programas diferentes** (fictícios). Terça: votos dos fãs (grupo novo com fã-clube animado). Quinta: plays e visualizações (quem investiu na música e no MV). Sexta: apresentação ao vivo (quem treinou e vai bem no Palco). Domingo: um pouco de tudo, o mais difícil, e só convida quem já fez três apresentações. A agenda diz o que cada um olha e quem vai estar lá, com os pontos de cada concorrente.
3. **Nos bastidores.** Quem compete hoje e quantos pontos fazer; as reservas podem subir como dançarinas (dão pontos e cansam); depois o Palco com o single, tocado ou automático, no cenário de cada programa. Também dá para ir direto para a nota.
4. **A pose final.** A câmera para em uma delas. O jogador escolhe quem, a expressão e o momento do clique. Uma pose muito boa pode viralizar e traz fãs para ela. No automático a pose sai bem, nunca castigada.
5. **O placar.** Cada parte da nota aparece aberta, ao lado dos dois concorrentes. Primeiro lugar: troféu, confete e o bis; o troféu vai para a estante da recepção e fica lá. Segundo ou terceiro lugar também tem uma cena boa e traz fãs. **Primeiro lugar nunca é obrigatório.**
6. **Autógrafos.** Cinco fãs passam na mesa, cada um diante de uma integrante, com um pedido ou uma lembrança do que o jogador fez de verdade (a cena do MV, um teaser, o palco de rua, o dia do debut). O jogador escolhe a resposta que combina com a personalidade dela. Toda resposta agrada; a que combina traz mais fãs para ela.
7. **NOCTYRA.** O grupo da Vanta debuta em 15/02/2024 e passa a concorrer nos mesmos programas. Força fixa e à vista, tratadas sempre com respeito: são boas, e as sete sabem disso.
8. **Reservas:** treinam, fazem a avaliação do mês e agora ajudam como dançarinas.
9. **Metas:** "8 apresentações" passa a contar de verdade (o palco do debut vale 1). O encontro com o fã-clube continua como "Próxima atualização" (pacote 5). São seis semanas; quem não chegou às 8 apresentações ou aos 50 mil fãs ganha semanas extras, sem fim de jogo. Depois disso a agenda diz que a promoção terminou e a agência segue normal.

## Regras

- Nada muda até a primeira segunda-feira depois do debut. Save que já debutou (pacote 3) começa a promoção na próxima segunda, contando de hoje.
- A **primeira semana** é leve de entender: a agenda abre sozinha uma vez (dica `promo`). Depois disso, na segunda, ela só chama pelo botão, com selo; quem não abrir segue a sugestão da Han Seol. A sugestão deve ser razoável de verdade: olha a energia e a harmonia, não enche a semana.
- Os cinco dias valem para as sete e passam por cima do que cada uma faria no dia; nos outros dias a rotina segue igual. `practice` conta como ensaio (o mesmo ganho e o mesmo limite de `rehearse`) sem abrir a tela. `rest` recupera energia, humor e um pouco de harmonia.
- **O relógio para** nos passos `show` e `signing`; a cena, o evento ou a avaliação do mesmo dia esperam (`closePromo`). Recarregar volta à metade que falta; nada é ganho nem perdido duas vezes. Nada trava: sem energia elas também sobem no palco, só com nota menor, e a tela avisa antes. Dá para desistir de ir hoje, dos bastidores, antes do palco (vira descanso, sem multa).
- Trabalho que cruzaria um dia marcado como "ir" não aceita uma das sete, e a tela diz por quê e a saída (mudar a agenda). Trabalho solo durante a promoção dura 1 ou 2 dias. Nunca ficar sem saída.
- Treino pesa mais que reflexo; o automático nunca é castigado. O mesmo dia dá sempre os mesmos concorrentes e os mesmos pontos (`roadDice`); a semente do save não anda. Não existe sorte escondida na nota.
- Repetir a mesma expressão ou a mesma integrante na pose vale menos na segunda vez seguida, e a tela diz.
- Economia: ₩1 mi por apresentação. Alvos do simulador: abaixo de zero 0% cauteloso e até 5% equilibrado, gastador não pior que hoje; o equilibrado ganha ao menos um primeiro lugar em cerca de metade dos jogos (nunca em quase todos, nem quase nunca); as metas "8 apresentações" e "50 mil fãs" cumpridas até 31/03 em cerca de 80% dos jogos equilibrados. Ir a tudo toda semana tem de render menos que uma semana bem dosada.
- O placar nunca humilha: nada de "último lugar" ou "perdeu". Terceiro lugar é "3º lugar". Concorrentes sempre elogiados.
- Comentários falam da música, da voz, da dança, da roupa e do palco. Nunca de corpo, idade, saúde, romance ou vida particular. Os fãs da mesa são adultos ou crianças acompanhadas, sempre gentis; ninguém pede contato, presente caro ou segredo.
- Programas, concorrentes, empresas e nomes fictícios, conferidos na internet para não repetir os reais (The Show, Show Champion, M Countdown, Music Bank, Show! Music Core, Inkigayo e grupos existentes). Nada do BABYMONSTER vira personagem.
- **Todo texto precisa fazer sentido sozinho:** o que aconteceu, o que a pessoa sente ou pede, e a resposta combina com a pergunta. Nada de frase poética sem contexto. Só a última mensagem de uma conversa pode ser respondida.
- **Nunca raios em volta de um centro nem sol com raios**, também no troféu, no confete e na vitória. Feixes que descem do teto podem. Nada de hashi em pé na comida.
- Toda tela nova tem cenário e movimento, e é conferida em 1365x633 (`short:`), 390x844 e 320x640, em PT e EN. Texto de 12 px ou mais no celular. Nada cortado.
- Nenhuma imagem nova por IA sem o Orquestrador. Prontas em `/mnt/project-files/monster-stage/fase-2/pacote-4/cenarios/` (1344x768): `show-tue` (lanternas e corações), `show-thu` (painéis de luz), `show-fri` (galpão de tijolos com lâmpadas; `show-fri-torto` é a versão inclinada), `show-sun` (escadaria e lustres), `signing` (mesa de autógrafos em uma livraria), `backstage-tv` (camarim) e `noctyra` (as cinco, com a lua atrás; é a única imagem delas e vale para todas as telas).

## Quem mexe em quê

- **Programação:** `promo.ts`, `launch.ts`, `popularity.ts`, `fanwall.ts`, `solo.ts`, `debut.ts`, `engine.ts`, `phase0.ts`, `phase1.ts`, `evaluation.tsx`, `plot.ts`, `final.ts`, `road.ts`, `routine.ts`, `facilities.ts`, `save.ts`, `phone.ts`, `memories.ts`, `guide.ts`, `stage/` (menos `stage/scene/`), `screens/promo/ShowStage.tsx`, `hud/`, `panels/`, `proposal.tsx`, `screens/HubScreen.tsx`, `scripts/` (menos os de imagem), `tests/` (menos os de texto).
- **Visual:** `screens/promo/` (menos `ShowStage.tsx`), `sheets/promo/`, `sheets/fans/`, `sheets/debut/`, `sheets/Road.tsx`, `sheets/road/`, `screens/debut/`, `stage/scene/`, `building.tsx`, `agency/`, `memories/`, `modals/JobArt.tsx`, `portrait.tsx`, `game.css`, `icons.tsx`, `lab/fase-2-4/` (novo), `public/games/monster-stage/`, `guia-visual.md` (seção 19).
- **Enredo:** `content/`, `copy.ts` (só chaves novas), `tutorial-copy.ts`, `hud/hud-copy.ts` (só chaves novas), `docs/monster-stage/enredo-fase-2.md`, `tests/monster-stage-content-f2p4.test.mjs`. `SIGNING_CARDS` em `promo.ts` é lista do Enredo: ele cresce a lista e os textos juntos.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/ScreenRouter.tsx`, `next.config.ts`, este arquivo, imagens de IA, commits e envios.
- Precisa de algo no arquivo de outro: diga no relatório, não edite. Ninguém faz commit, stash, checkout ou push. A árvore é a mesma para os três: um erro de tipo no arquivo de outro é do outro.

## Peças combinadas

- `ShowScreen` lê o save: sem `promo.now.stage` = bastidores; com ele = a pose final. O palco é `ShowStage` (Programação), aberto por estado da tela, com `onBack` antes da música. `playShow` guarda a primeira metade, `finishShow` fecha e leva a `show-result`, `closePromo` à agência. `skipToday(s)` (Programação, `promo.ts`): desistir de hoje, dos bastidores ou da mesa antes de começar.
- `Venue` ganha `"votes" | "plays" | "live" | "grand"` em `stage/contract.ts` (Programação põe o tipo e passa `show`; Visual desenha cada um em `stage/scene/`). Os cenários do palco são desenhados pelo código em cima dos fundos prontos, com as sete legíveis na frente.
- `showForecast(s, show, backup)` dá as partes no automático, para a agenda e os bastidores dizerem "perto de N pontos". `SHOW_PIECES` pode crescer (por exemplo, cansaço); toda parte tem texto em `PromoCopy.result.pieces`.
- `posePoints(s, who, expression, timing?)`: pontos antes de confirmar, sem o clique. `timing` 0..1; sem ele, automático. `poseNote(s, who, expression)` (Programação): `"fits" | "again" | null`, para a tela dizer se combina ou se é repetida.
- Autógrafos: `signingLine(s)` dá os cinco (carta, integrante, respostas oferecidas); `finishSigning(s, tones?)` fecha. A tela mostra a personalidade dela (`traits`) para a escolha não ser adivinhação. Textos em `PromoCopy.signing.cards[card]`, com `signingText(locale, game, card, who)` (Enredo) para as cartas que lembram fatos do save (`{set}`, `{concept}`, `{teaser}`, `{part}`); carta cujo fato não existe não é sorteada: `cardFits(s, card)` em `promo.ts` (Programação).
- NOCTYRA: `noctyraOut(s)` (promo.ts), concorre a partir de 15/02 em todo programa em que for sorteada, e no primeiro depois do debut delas está sempre lá.
- Eventos do dia: `eventPromoWeek` (`week`), `eventNoctyraDebut`, `eventPractice` , `eventPromoRest`. Diário de bordo: `logShow` (`show`, `place`, `score`), `logTrophy` (`show`), `logSigning` (`fans`), `logPromoWeek`. Textos em `content/debut-news.ts`, função `debutText`; `show` sai como nome.
- Mural: temas novos `show`, `trophy`, `pose`, `signing` (`vars`: `show`, `place`, `expression`, `card`, `grade`).
- Celular: `firstShow` (véspera da primeira ida a um programa), `trophy` (a primeira vitória), `pose` (a pose dela viralizou), `signing` (depois da mesa), `backup` (reserva que subiu como dançarina); grupo: `showGroup`, `trophyGroup`, `noctyraDebutGroup`, `weekGroup` (uma semana cheia terminou). Álbum: `firstShow`, `trophy`, `signing`.
- Guia: assuntos `promo`, `shows`, `finalPose`, `signing`, `rivals`. Dicas de primeira vez: `promo`, `show`, `signing`.
- O botão da estrada abre `promo` durante a promoção (o mural continua com selo dentro da agenda), com portas para o mural, a sala do debut e a estrada. A faixa de 7 dias marca programas (`show`), autógrafos (`signing`) e o debut da NOCTYRA. Na agência: van na porta em dia de programa, e a estante de troféus na recepção (`trophies(s)`), que cresce até um limite e aceita clique para abrir a agenda.
- Marcas para o robô: `sheet-promo`, `promo-<slot>-<go|practice|rest>`, `promo-slot-<slot>`, `promo-fans`, `promo-room`, `promo-road`, `promo-suggest`; `show` (`data-part="backstage|pose"`, `data-show`), `show-rival`, `show-backup`, `show-go`, `show-auto`, `show-skip`, `show-pose-who-<id>`, `show-pose-<expression>`, `show-pose-press`, `show-pose-auto`, `show-stage`; `show-result` (`data-place`), `show-piece-<piece>`, `show-encore`, `show-result-done`; `signing` (`data-turn`), `signing-reply-<tone>`, `signing-next`, `signing-auto`, `signing-skip`, `signing-result`, `signing-done`.

## Como ficou

- **Duas regras a mais:** ensaio recente vale +3 pontos no programa (até 4 dias depois de um ensaio que contou), e cada compromisso a mais na mesma semana traz menos fãs novos (`WEEK_SHARE`: 100%, 100%, 80%, 20%, 5%). A agenda avisa quando a semana está cheia.
- **Nomes:** Lantern Vote (terça), Replay Box (quinta), Red Brick Live (sexta), Sunday Stairs (domingo); SIXLANE, Noh Dallae, Slow Elevator, Paper Comet, Pyo Sanho e NOCTYRA. Pesquisados na internet: nenhum programa ou artista encontrado com o mesmo nome.
- **Nome da janela:** "Agenda da promoção", para não confundir com a "Agenda da semana" da rotina (pacote P2).
- **Simulador** (60 jogos por estilo, até 31/03/2024): abaixo de zero 0% cauteloso, 3,3% equilibrado, 60% gastador (igual a antes). Equilibrado: um primeiro lugar ou mais em 54,5% dos jogos, 8 apresentações em 100%, 50 mil fãs em 80%.
- **Limite conhecido:** o simulador não tem reservas, então quem usa as dançarinas ganha um pouco mais. Um grupo com treino no máximo vence quase todos os programas.
