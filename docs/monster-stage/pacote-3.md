# Pacote 3 · Trainees com vida

Aprovado pelo Kelvin em 22/12/2026. O combinado entre as três equipes.
Começo do código: `phone.ts`, `memories.ts`, `expressions.ts`, `daily/rules.ts`, `sheets/Sheets.tsx`, `screens/HubScreen.tsx` (já ligado).

## O que o jogador ganha

1. **Celular.** Um botão ao lado do prédio, com o número de mensagens novas. Dentro dele: Conversas, Memórias e Audição do dia.
   - Cada trainee escreve quando algo acontece com ela (folga, trabalho com pouca energia, Palco, aniversário, Vanta, obra). Até duas respostas, com efeito pequeno em humor ou energia.
   - O grupo tem uma sala só dele: o jogador vê as meninas conversando entre elas.
   - A mensagem chega sem parar o relógio. Ninguém é punido por não responder na hora.
2. **Expressões.** Normal, feliz, animada, cansada e triste, lidas do humor e da energia. O jogador percebe como ela está antes de olhar o número.
3. **Álbum de memórias.** 26 momentos que viram foto, montada com o cenário, as pessoas e uma legenda escrita à mão. Quadro vazio mostra uma dica.
4. **Audição do dia.** Um quebra-cabeça por dia, igual para todo mundo, em `/games/monster-stage/daily` (funciona sem jogo salvo) e dentro do celular. Imagem e texto para compartilhar.

## Regras do celular

- No máximo uma conversa nova por dia. Se dois gatilhos caem no mesmo dia, ganha o mais importante, e o outro espera até 3 dias ou some: evento da história > Palco e avaliação > obra > cansaço > bom dia e boa noite.
- Bom dia e boa noite só quando não houve nada por 4 dias.
- `once` não volta no mesmo jogo. `repeatable` não vem duas vezes seguidas.
- Primeiro as mensagens da personalidade dela, depois as gerais. A mensagem não pode revelar uma personalidade que o jogo ainda esconde (`traitsRevealed`): antes disso, só as gerais.
- `longSilence`: mensagem com resposta que ficou 7 dias sem ser respondida, uma vez por trainee a cada 30 dias.
- Quem saiu da agência não escreve mais. A conversa fica para ler.
- O celular tem sorteio próprio (`seed` + dia + trainee). O simulador com a mesma semente dá a mesma economia de antes.

## Quando cada memória acontece

| Memória | Momento | Na foto |
| --- | --- | --- |
| opening | a agência abre | Han Seol |
| firstThree | as três da primeira audição | as três |
| firstJob | primeiro trabalho terminado | ela (`client` ou tipo do trabalho) |
| firstStreet, streetTop | primeira apresentação de rua; primeira com nota S ou SS | quem cantou (`grade`) |
| firstClick | primeira dupla que combina | as duas |
| birthday | primeiro aniversário | ela |
| lateNight | evento do treino de madrugada | ela |
| vanta | oferta da Vanta respondida | ela (`choice`: `stayed` ou `left`) |
| fullHouse | sete trainees na casa | as sete |
| christmas | 25/12/2022, com 3 ou mais | todas, até 7 |
| showcase, showcaseTop | showcase; showcase com nota S ou SS | o trio (`grade`, `song`) |
| newsDay | a notícia da YG, fim da Fase 0 | todas, até 7 |
| newYear | 1/1/2023 | todas, até 7 |
| firstEval, evalTop | primeira avaliação; primeira nota S ou SS | as três primeiras; ela (`grade`) |
| traineeOfMonth | primeira trainee do mês | ela |
| firstStaff, staffStayed | primeira pessoa da equipe; alguém recusou a Vanta | a pessoa (`staff`) |
| cafeOpen, studioOpen, dormOpen | obra pronta | todas, até 7 |
| practiceOpen | as três salas de ensaio prontas | todas, até 7 |
| harmonyHigh | harmonia chega a 80 | todas, até 7 |
| fans3000 | 3000 fãs | todas, até 7 |

Jogos salvos de antes ganham as memórias que dá para provar pelo save (obras prontas, showcase, rua, avaliações, elenco), já marcadas como vistas.

## Audição do dia

- Dia de São Paulo, como no Daily Archive. Número 1 em 22/12/2026 (muda quando publicar).
- 6 candidatas (rosto, nome, idade, país e personalidade), 3 vagas, 5 tentativas. Verde, amarelo e cinza por vaga, com ícone e texto além da cor.
- Uma pista no começo e mais uma a cada erro. Toda pista é verdadeira e corta pelo menos uma possibilidade.
- Provado por teste, dia por dia: uma resposta só, e quem usa tudo o que sabe sempre acerta em até 5.
- Não dá nada para a agência, não tem ranking, não pede conta. O aparelho guarda sequência e acertos.

## Quem mexe em quê

- **Programação:** `phone.ts`, `memories.ts`, `daily/` inteira (regras, tela, imagem de compartilhar), `sheets/DailySheet.tsx`, todos os `.ts` de regra, `save.ts`, `scripts/monster-stage-{sim,playtest}.mjs`, `tests/`.
- **Visual:** `expressions.ts`, `portrait.tsx`, `sheets/Phone.tsx`, `sheets/Album.tsx`, `memories/MemoryPhoto.tsx`, `hud/PhoneDock.tsx`, `building.tsx`, `agency/`, `panels/`, `modals/`, `game.css`, `lab/pacote-3/`, `scripts/monster-stage-expressions.py`, imagens em `public/`, `docs/monster-stage/guia-visual.md`.
- **Enredo:** `content/`, `tutorial-copy.ts`.
- **Orquestrador:** `sheets/Sheets.tsx`, `screens/HubScreen.tsx`, este arquivo.
- Texto que faltou: Programação põe em `daily/extra-copy.ts` e Visual em `sheets/p3-extra-copy.ts` (sempre PT e EN), e avisa no relatório.

## Decisões da junção (23/12/2026)

- O grupo se chama "De novo, do começo" / "From the top". A primeira conversa conta o motivo.
- `vars` das memórias guarda dados crus (número do cliente, id da equipe); `memories/caption.ts` transforma em nomes.
- Escape na foto aberta volta para o álbum; no álbum, fecha a janela.
- Simulador, 100 partidas x 3 estilos, semente 1: mesma economia do commit 25dff93. Uma partida até o dia 273 traz perto de 105 mensagens e 21 a 22 das 26 fotos.
- Teste automático: `node scripts/monster-stage-playtest.mjs --p3-only`.
- `content/road-copy.ts` é rascunho do pacote 4. Antes de usar, pesquisar se os 12 títulos de música já existem.
