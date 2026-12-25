# Fase 2 · Pacote 6 · Os fãs respondem e o fechamento da Fase

O pacote 5 e as cinco correções foram aprovados pelo Kelvin em 25/12/2026, com um pedido: "poderia ter algumas cenas deles lendo e comentando, postando na internet ou algo assim, isso para outras cenas também". Só Preview; a publicação da Fase 2 no site oficial depende do ok dele.

## Os fãs respondem

Quando uma escolha chega aos fãs, a cena ganha um final do lado deles, antes do resultado:

1. **Onde eles receberam:** um cenário com os fãs (lendo a carta em casa, no ônibus, na padaria, no parque) e uma fala.
2. **O que eles postaram:** o post de um fã e três comentários. Tocar no coração faz o grupo curtir, e o fã responde na hora.

Só história: nada muda em fãs, dinheiro ou harmonia. Dá para pular. No diário, a cena revista mostra a mesma resposta. Depois do debut, o post também fica no mural dos fãs.

| Fase | Cenas com resposta dos fãs |
| --- | --- |
| 0 e 1 | `posterNight` (cartaz), `danceCover` (vídeo de dança), `videoDiary`, `summerFair`, `moonveil`, `sameFan` (as duas escolhas) |
| 1 para 2 | `batterCover` |
| 2 | `secretFriend` (as duas), `firstSunSeven` (promessa aos fãs), `balladNight`, `firstWin` (dividir com os fãs), `firstFan` (as duas), `tourTalk` (as duas), `yearHalf`, `yearHalfLate` |
| 2, encontro | as três cartas: agradecer, contar o caminho, prometer o próximo passo |

- Textos: `content/fan-echoes.ts` (chave `"<cena>:<escolha>"`, com `-` na cena sem escolha). Tela: `screens/scene/Echo.tsx`. No mural: assunto `echo` em `fanwall.ts`.
- Regras dos textos: falas e posts até 120 caracteres, comentários até 90, quando e onde até 60; cada um faz sentido sozinho; nenhuma frase se repete; nada sobre corpo, saúde, idade ou vida pessoal. As integrantes do BABYMONSTER nunca aparecem como personagens.
- Cenários: oito imagens em `public/games/monster-stage/fans/` (recraft-v4.1-flash, US$ 0,056). Fase 2 inteira: US$ 0,35 de cerca de US$ 0,50 aprovados.
- **Vale para as próximas Fases:** cena nova em que o grupo manda algo para os fãs ganha a resposta deles.

## Guia da Han Seol

Agora são 39 assuntos. Página nova "Os fãs respondem". A página da TV explica as duas ideias depois de cada notícia do BABYMONSTER. Os números das outras páginas vêm do código e continuam certos.

## Equilíbrio

Simulador, 625 dias, 60 jogos por estilo: caixa abaixo de zero em algum momento em 0% (cauteloso), 1,7% (equilibrado) e 65% (gastador); Fase 2 concluída em 95%, 97% e 97%.

O gastador parecia pior do que antes (60%). Comparado com a versão do pacote 5 nas mesmas sementes, em 150 jogos e 440 dias: 71,3% antes e 70,7% agora. A diferença era sorteio, e nenhum número mudou. O equilibrado ficou em 0% nos dois.

## Testes

- `tests/monster-stage-echoes.test.mjs`: todo final tem textos nas duas línguas, dentro dos limites e sem repetição, e o post chega ao mural uma vez só.
- Robô: `--f2p5-only` passa pela resposta dos fãs depois do encontro.
- Página de testes: grupo "Os fãs respondem", com 13 botões.
- Não testado: celular de verdade e Safari.
