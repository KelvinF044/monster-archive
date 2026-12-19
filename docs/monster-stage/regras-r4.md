# Monster Stage · regras do pacote R4 (programação)

Valores no código (engine.ts, phase0.ts, phase1.ts). Textos em r4-copy.ts (Enredo) e r4-extra-copy.ts (Programação).

## 1. Eventos e dicas de treino em dias diferentes
- Um evento de trainee nunca cai no mesmo dia de uma dica de professor. Se a dica veio hoje (`lastSuggestionDay === day`), o evento (e a proposta da Vanta) espera o próximo dia (`tipToday`, `storyTick`).
- A dica não sai no dia de um evento nem com um evento aberto; espera o próximo dia livre (`advanceDay`).
- A dica nunca indica quem está num trabalho, quem tem energia abaixo de `SUGGEST_MIN_ENERGY = 50` (3 dias de treino focado gastam cerca de 36 a 45) ou quem esteve no último evento (`lastEventTrainees`). Função: `canBeSuggested`.

## 2. Audição Nacional depois da notícia da YG
- `nationalOpen(state)`: Fase 1, `phaseDone` ou `day >= NEWS_DAY` (90). Antes disso `auditionLocked("national")` devolve `"phase"`; o cartão mostra `nationalLocked`.
- Quando abre, a Han Seol mostra `nationalUnlockedMentor` uma vez (dica `nationalOpen`, guardada em `helpSeen`).
- Saves antigos que já passaram da notícia continuam com a Nacional aberta (sem migração).

## 3. Limite de 10 trainees e reservas
- `ROSTER_MAX = 10`, `DEBUT_SIZE = 7`. Com a agência cheia as audições abrem, mas `hireCandidates` recusa quando não há vaga (`rosterRoom`). A tela da audição mostra `rosterFull`; quem escolhe mais do que cabe recebe um aviso (`rosterRoom` do r4-extra-copy).
- "Encerrar contrato" no detalhe da trainee (`releaseTrainee`): confirmação `releaseConfirm`, a trainee sai, registro `logRelease` no diário e aviso `releaseFarewell`. Não vale durante um trabalho.
- Reservas (`reserveIds`): com `lineup` salvo, quem não está nele; sem `lineup` e com mais de 7, as que ficam abaixo das 7 melhores pela média (provisório). Só o rótulo por enquanto.
- `GameState.lineup?: string[]`: as 7 que debutam. Será preenchido pela tela de escalação da Fase 1 (em breve). Sem mudança de versão do save (campo opcional).

## 4. Faixa "Próximos 7 dias"
- `upcomingDays(state, 7)` em phase1.ts (pura): hoje e os 6 dias seguintes com marcadores `eval` (último dia do mês na Fase 1), `installment` (dia 1º com parcela), `story` (Vanta 30, convite 60, notícia 90), `showcase` (dia 80) e `audition` (fim da espera, só tipos não bloqueados pela história).
- Componente `hud/WeekStrip.tsx`, logo abaixo da barra da Han Seol; no celular rola na horizontal.

## 5. Aviso de exaustão
- `jobWouldExhaust(trainee, job)`: energia − `JOB_ENERGY_PER_DAY` (18) × dias < `EXHAUST_ENERGY` (20). Mostra `exhaustWarn` na proposta e a energia prevista em cada trainee.

## 6. Trainee do mês
- A 1ª colocada da avaliação mensal ganha `TRAINEE_OF_MONTH_MOOD = 5` de humor além dos +10 da vitória. O registro guarda `traineeOfMonthId`; diário com `logTraineeOfMonth`.

## 7. Economia (simulador, 1000 jogos por estilo, dias 0–273)
Com a Nacional bloqueada a Fase 0 ficou mais barata e o equilibrado quase não falia (0,5%) e cumpria a meta da Fase 0 só 60% das vezes. Ajustes mínimos:
- aluguel ₩23 mi → ₩26,5 mi; salário de professor ₩2,5 mi → ₩2 mi (7 trainees + 2 professores pagam ₩48 mi no dia 1º);
- meta de fãs da Fase 0: 1600 → 1350.

| estilo | falência | meta Fase 0 | metas semanais |
|---|---|---|---|
| cauteloso | 0,0% | 99,9% | 41,7% |
| equilibrado | 3,7% | 79,5% | 50,2% |
| gastador | 30,1% | 56,8% | 61,7% |
