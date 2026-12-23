# Pacote 6 · Fechamento das Fases 0 e 1

Aprovado pelo Kelvin em 23/12/2026. Feito pelo Orquestrador, sem subagentes. Laboratório: `/games/monster-stage/lab/pacote-6` (404 na produção).

## O que o jogador ganha

1. **Guia da Han Seol.** 22 assuntos em 5 capítulos, três linhas cada, com o cenário do lugar e uma fala dela. Assunto fechado diz quando abre. "Me mostra" leva à janela ou à aba. Abre pelo botão ao lado do conselho dela, e um aviso único conta que ele existe (a partir do dia 5, também nos saves antigos).
2. **Cartão de opinião.** Diversão (rostos das próprias trainees), dificuldade, problemas, o que mais gostou e um texto livre. Vira uma carta para copiar ou enviar a quem mandou o link. Nada sai sozinho, e não leva nome de ninguém, nem da agência. Entradas: ⚙, aba Agência, fim da Fase 0 e fim da Fase 1.
3. **"Fase 0 concluída" com cenário:** todas na colina ao nascer do sol.
4. **Proposta de trabalho com cenário** (`modals/JobArt.tsx`): o lugar de cada trabalho e, nele, a trainee escolhida. O aviso de exaustão fica ao lado dos botões.

## Regras que mudaram

| Regra | Antes | Agora |
|---|---|---|
| Expectativa esfria depois de | 14 dias, 0,25 por dia | 10 dias, 0,4 por dia (o piso continua metade do recorde) |
| Trabalho grande (S, SS) | +0,4 e +0,8, e contava como novidade | +0,3 e +0,6, e não conta como novidade do grupo |
| Palco de rua na Fase 1 | não mexia na Expectativa | +0,1 (D) a +0,4 (SS), e conta como novidade |
| Lojinha do fã-clube | não existia | todo dia 1º, ₩600 por fã, depois que o fã-clube nasce |

Simulador, 40 partidas por estilo, semente 2, 440 dias:

| Estilo | Caixa abaixo de zero em algum momento | Expectativa no fim (mediana) | Aprovadas |
|---|---|---|---|
| Cauteloso | 0% | 56 | 88% |
| Equilibrado | 2,5% (era 7,5%) | 90 | 83% |
| Gastador | 70% (era 77,5%) | 100 | 75% |

O gastador fica no vermelho por causa das contas do mês (muita gente com salário), não por uma compra. O banco cobre e a partida segue. A Fase 0 dá exatamente os mesmos números de antes.

## Corrigido

- No laboratório do P5, "Resultado: aprovadas" mostrava "Ainda não": a amostra era de antes da régua de 37 pontos. O jogo sempre calculou certo.
- Em janela baixa: "Fase 1 concluída" cortada, resultados cobrindo as trainees, e o botão de fechar da proposta de trabalho embaixo da barra do topo. As janelas da agência agora começam abaixo da barra (`ui/ModalFrame.tsx`), que continua funcionando.

## Como manter

- **Números do guia** vêm das regras (`guideVars` em `guide.ts`). Mudou o equilíbrio, o guia muda junto. Sistema novo = um assunto novo em `GUIDE` e em `content/guide-copy.ts` (PT e EN). O teste reclama do que faltar.
- **Assunto lido** fica em `helpSeen` como `guide:<assunto>`.
- **`GAME_BUILD`** (`feedback.ts`) diz de qual versão é a opinião: subir a cada entrega.
- **Robô:** `--p6-only`, e `--only 1365` para a janela baixa do notebook (1365x633).

## Para publicar (só com o ok do Kelvin)

1. Preencher `DAILY_START` com a data do dia da publicação.
2. Tirar a PR #110 do rascunho e juntar à `main`.
3. Decidir: continua só no link escondido, ou entra na aba Jogos como "beta".
