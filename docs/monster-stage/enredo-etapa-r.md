# Monster Stage · Etapa R · Pacotes R1 a R4 · Enredo

Ramo local: `etapa-r/enredo` (R1), `etapa-r2/enredo` (R2) e `etapa-r3/enredo` (R3). Escrito pelo responsável de Enredo para o Orquestrador e o Kelvin.

**Atualização do Pacote R2:** as decisões do Kelvin sobre o R1 estão no item 7, com o que já foi para o código.
Novos neste pacote: textos do empréstimo (item 8), revisão de `system-copy.ts` e `lab/strings.ts` (item 9) e decisões abertas (item 10).

**Atualização do Pacote R3:** multa da parcela não paga (item 8), decisões do R2 resolvidas (item 10), o que entrou no código
(item 11) e decisão aberta (item 12).

**Atualização do Pacote R4:** limite de 10 trainees, reservas, Nacional depois da notícia, faixa de 7 dias, aviso de exaustão e
trainee do mês (item 13). Ramo local `etapa-r4/enredo`.

Conteúdo:

1. Revisão dos textos (o que mudou)
2. Checagem de fatos (inclui a notícia do dia 90)
3. Ficha dos personagens fictícios e falas por traço de personalidade
4. Lista nova de nomes (`names.ts`)
5. Tutorial mais curto: 7 passos + dicas na hora certa
6. Falas curtas para as animações novas
7. Decisões do Kelvin sobre o R1 e o que já está no código
8. Empréstimo: aviso, parcela cobrada e parcela não paga (R2)
9. Revisão de `system-copy.ts` e `lab/strings.ts` (R2)
10. Decisões do R2 (resolvidas no R3)
11. Pacote R3: o que entrou no código
12. Decisões abertas para o Kelvin (R3)
13. Pacote R4: agência cheia, reservas e Nacional após a notícia

---

## 1. Revisão dos textos (o que mudou)

Arquivos alterados: `story.ts`, `copy.ts`, `events-copy.ts`, `phase1-copy.ts` (meus) e `events-extra.ts`, num commit separado
(veja a decisão 1). Nenhuma chave, variável (`{n}`, `${name}`...), estrutura, regra ou valor de economia mudou. Nenhuma fala
passa de 150 caracteres (conferido com um script que conta `${...}`/`{n}` como 8 letras).

| Arquivo | O que mudou | Por quê |
|---|---|---|
| story.ts · notícia | "Fim de expediente" virou "Três da tarde, intervalo do ensaio" | O pôster saiu às 15h KST |
| story.ts · notícia | Texto do pôster: "YG NEXT MOVEMENT", sete silhuetas, "1º de janeiro de 2023, meia-noite" | Igual ao pôster real |
| story.ts · notícia | "Próximo girl group depois do BLACKPINK" virou "primeiro girl group novo da YG em sete anos, desde o BLACKPINK" | É o que as fontes dizem |
| story.ts · notícia | Han Seol: "Aposto que tem anos de treino por trás dessa foto" | No dia 30/12 ninguém sabia nada sobre elas: virou palpite dela, não fato |
| story.ts · abertura | Han Seol foi "sua primeira chefe, antes da Halcyon" | A frase antiga brigava com os 6 anos na Halcyon |
| story.ts · abertura | "A chance que ninguém deu pra mim" virou "a segunda chance que quase ninguém dá" | Ela estreou no Moonveil, então "ninguém me deu chance" não fecha. O tema da história é a segunda chance |
| story.ts · EN | "neighbourhood" virou "neighborhood" | O resto do inglês é americano |
| copy.ts · tutorial | Os 9 passos com mais de 150 caracteres foram encurtados (PT e EN), com o mesmo sentido | Celular |
| copy.ts · ajudas | As ajudas de evento, proposta, dica e audição ficaram com até 150 caracteres | Celular |
| copy.ts · EN | "Fase goals" virou "Phase goals" | Erro |
| copy.ts | `buildingHint` encurtada | 163 caracteres |
| copy.ts | `loanHint`: "As parcelas ainda não são cobradas na Fase 0" | A dica antiga ("vencem depois da Fase 0") contradizia a história ("começam em 12 meses"). A nova é verdadeira nos dois casos. Veja a decisão 3 |
| copy.ts | `phaseDoneText` atualizado (dizia que a Fase 1 "ainda está sendo documentada") | Texto velho (hoje não aparece na tela) |
| copy.ts | Tímida: "Sente o palco" virou "Fica nervosa no palco" / "Gets nervous on stage" | Clareza |
| events-copy.ts | "Briga pelo solo" virou "Disputa pelo solo" / "Battle for the solo" | Tom: é rivalidade, não briga |
| events-copy.ts · frango | "Regras de dieta" viraram "regras da casa". Os efeitos são os mesmos e agora vêm explicados: "(dormiram tarde)" e "(cama cedo)" | Evitar falar de dieta com trainees adolescentes |
| events-copy.ts · frango | A caixa de frango vai "para a geladeira, para o almoço de amanhã", e não para o lixo | Mesmo motivo, e sem desperdício |
| events-copy.ts · EN | "pay for the recording", "and let her rest" | Gramática |
| phase1-copy.ts | Notícia de 1/1/2023: "apresentadas aos poucos" / "introduced in turn" | A fonte diz "em sequência". Algumas foram apresentadas juntas |
| phase1-copy.ts | Han Seol dizia "liberei a audição Nacional", mas ela nunca esteve trancada (só a Global tranca). Agora: "junte dinheiro para a audição Nacional" | Erro de regra no texto |
| phase1-copy.ts | Comentário do jurado "Evoluiu desde o mês passado" (sem sentido em janeiro) virou "Você está evoluindo, {n}..." | Primeira avaliação |
| events-extra.ts (commit separado) | Frango: tirei falas sobre peso, salada e ir dormir com fome. Agora a regra é para dormirem direito e a Han Seol deixa um lanche | Mesma razão da dieta |
| events-extra.ts | PT: "Você fica sentado" virou "Você se senta" | O jogador não tem gênero definido |
| events-extra.ts | EN: "rest room couch" virou "lounge couch" | "Rest room" quer dizer banheiro nos EUA |

**Textos fora dos meus arquivos (proposta, não editei):**

- `weekly.ts` (Programação): o PT de `none` diz "chega na próxima segunda-feira (a cada 7 dias)", mas o EN diz só "after 7 days".
  Sugestão para os dois: "Seu primeiro relatório chega em 7 dias." / "Your first report arrives in 7 days."
- `engine.ts` · `NAMES` (Programação): a lista atual pode gerar **"Lee Dain"**, nome de nascimento da Rora (fonte: kpop.fandom.com/wiki/Rora_(BABYMONSTER)).
  Também gera nomes reais de idols conhecidas: Kim Minji, Kim Chaewon, Kang Seulgi, Shin Yuna, Choi Yujin e Kim Jiwoo.
  Trocar por `TRAINEE_NAMES` (item 4) resolve isso.
- `copy.prototype` precisa continuar terminando em "0", porque `game.tsx` troca o último caractere pelo número da fase.

---

## 2. Checagem de fatos

Abri cada página citada abaixo. Hoje o jogo usa só os fatos 1 a 5. Os demais são para as próximas fases.

| # | Fato | Onde aparece | Fonte aberta | Situação |
|---|---|---|---|---|
| 1 | Em 30/12/2022, às 15h KST, a YG divulgou o pôster "YG NEXT MOVEMENT" com sete silhuetas. A YG confirmou que são integrantes do novo girl group | story.ts · notícia (dia 90) | Soompi, "YG Entertainment Teases Debut Of New Girl Group With Surprise Poster", publicado em 2022-12-30 06:16 UTC: soompi.com/article/1560786wpp | Confirmado |
| 2 | O pôster diz "COMING SOON 2023.01.01 0AM (KST)" | story.ts · notícia | Imagem do pôster no kpop.fandom.com (arquivo "YGNGG 'Next Movement' debut teaser poster", enviado em 2022-12-30). Vi a imagem | Confirmado |
| 3 | É o primeiro girl group novo da YG em sete anos, desde a estreia do BLACKPINK (agosto de 2016) | story.ts · notícia | Star News, 01/01/2023 08:09 KST: "YG에서 7년만에 발표하는 신인 걸그룹" (starnewskorea.com/stview.php?no=2023010108011575038). uDiscover Music, 06/02/2023: "the agency's first new girl group in seven years, since BLACKPINK made their debut in August 2016" | Confirmado |
| 4 | Em 1/1/2023, à meia-noite KST, saiu o trailer "YG NEXT MOVEMENT", que revela o nome BABYMONSTER e sete integrantes | phase1-copy.ts · abertura | Soompi: soompi.com/article/1561056wpp. Star News (mesmo link do fato 3): "멤버 일곱 명을 처음으로 공개" | Confirmado |
| 5 | A YG planejava apresentar as habilidades e informações das integrantes em sequência | phase1-copy.ts · abertura | Star News (mesmo link): "순차적으로 소개할 계획" | Confirmado |
| 6 | Integrantes apresentadas entre 12/01 e 06/02/2023 (a primeira foi a Rami, então chamada Haram, em 12/01 à meia-noite KST) | Fase 1 (ideia) | Soompi: soompi.com/article/1562494wpp (12/01). As outras datas vêm do kpop.fandom.com/wiki/BABYMONSTER | Data do dia 12/01 confirmada. Abrir as outras páginas da Soompi antes de usar |
| 7 | Estreia da série *Last Evaluation* em 10/03/2023, no canal do grupo. Escalação final (as sete) em 12/05/2023. Pré-debut "Dream" em 14/05/2023 | Fase 1 (ideia) | kpop.fandom.com/wiki/BABYMONSTER, que cita a Soompi | Fonte secundária. Abrir a Soompi antes de usar |
| 8 | Estreia com "BATTER UP" em 27/11/2023 (como seis integrantes) | Fase 2 | kpop.fandom.com/wiki/BABYMONSTER | Fonte secundária. Não usar o motivo (saúde) |
| 9 | Mini álbum *BABYMONS7ER* em 01/04/2024, estreia oficial com as sete | Fase 3 | kpop.fandom.com/wiki/BABYMONSTER | Fonte secundária. Confirmar que "SHEESH" é a faixa-título antes de usar |
| 10 | Fandom MONSTIEZ anunciado em 27/07/2024. Primeiro álbum completo *DRIP* em 01/11/2024 | Fase 4 | kpop.fandom.com/wiki/BABYMONSTER | Fonte secundária |

Ficam de fora de propósito: a saída temporária da Ahyeon antes da estreia e a pausa da Rami em 2025. São motivos de saúde ou
pessoais, e a regra proíbe usar.

### Dia 90 (30/12/2022): conclusão

- No jogo, o dia 0 é 01/10/2022 (`START_DATE = Date.UTC(2022, 9, 1)`). Então o dia 90 cai em **30/12/2022** e o dia 92 em 01/01/2023 (`PHASE1_START_DAY`).
- O pôster real saiu em **30/12/2022 às 15h KST** (06h UTC, 03h de Brasília). Fonte: Soompi 1560786wpp, com o horário no texto e nos metadados.
- **O dia 90 não precisa mudar.** A data está certa. A única correção era de texto ("fim de expediente" virou "três da tarde"), e já está feita.

---

## 3. Personagens fictícios

Todos são inventados. Nenhum é inspirado numa pessoa real específica.

### Han Seol (mentora)
Foi vocalista do Moonveil (anos 2000). Hoje é dona do velho estúdio em Mapo e foi a primeira chefe do jogador.
**Jeito de falar:** calorosa e direta, frases curtas, fala "pra" e "a gente". Usa imagens de música e palco.
Protege as meninas, mas não passa a mão na cabeça. Nunca grita.

| PT | EN |
|---|---|
| "Voz cansada não mente. Hoje ela descansa." | "A tired voice doesn't lie. She rests today." |
| "Palco grande começa em sala pequena. Igual a esta." | "Big stages start in small rooms. Like this one." |
| "Eu também errei na frente de todo mundo uma vez. Sobrevivi. Ela também vai." | "I messed up in front of everyone once too. I survived. So will she." |

### Lee Dongmin (professor de dança · jurado da avaliação de dança)
Ex-dançarino de apoio, exigente e técnico. Conta tempos ("cinco, seis, sete, oito").
**Jeito de falar:** seco, objetivo, elogia pouco, e por isso o elogio vale muito. Fala do corpo como ferramenta, nunca da aparência.

| PT | EN |
|---|---|
| "De novo. Do oito. O pé chegou antes da música." | "Again. From eight. Your foot landed before the music." |
| "Limpo. Não perfeito, mas limpo. Já é alguma coisa." | "Clean. Not perfect, but clean. That's something." |
| "Coreografia não é decorar passo. É contar uma história com o corpo." | "Choreography isn't memorizing steps. It's telling a story with your body." |

### Choi Hana (professora de vocal · jurada da avaliação de vocal)
Paciente e afetuosa, cuida da saúde da voz. Gosta de metáforas de respiração.
**Jeito de falar:** suave, encorajadora, faz perguntas em vez de dar ordens.

| PT | EN |
|---|---|
| "Respira antes de pensar. A nota vem depois." | "Breathe before you think. The note comes after." |
| "Ouviu isso? Essa é a sua voz de verdade. Guarda ela." | "Did you hear that? That's your real voice. Keep it." |
| "Hoje a gente só aquece. Garganta não é máquina." | "Today we only warm up. A throat isn't a machine." |

### Oh Taeyang (professor de rap · jurado da avaliação de rap)
Jovem e brincalhão, veio da cena underground. Usa gíria leve e chama todo mundo de "time".
**Jeito de falar:** animado, ritmado, frases com rima interna, provoca para tirar o melhor.

| PT | EN |
|---|---|
| "Flow é atitude. Se você duvidar, o beat percebe." | "Flow is attitude. If you doubt it, the beat knows." |
| "Escreve três linhas sobre o seu dia. Sem medo. Isso é rap." | "Write three lines about your day. No fear. That's rap." |
| "Boa, time! Mais uma vez, agora sorrindo." | "Nice, team! One more time, smiling now." |

### Vanta Entertainment (rival) · Baek Jinho, diretor de talentos
Agência média e agressiva, que compra trainees de agências pequenas.
**Jeito de falar:** educado na superfície e frio por baixo. Fala de pessoas como ativos ("contrato", "investimento"),
nunca levanta a voz e sempre termina com uma ameaça elegante. Não pode ofender as trainees nem fazer bullying: o alvo é sempre o jogador.

| PT | EN |
|---|---|
| "Talento sem estrutura é desperdício. E eu odeio desperdício." | "Talent without structure is waste. And I hate waste." |
| "Meus parabéns pelo showcase. Vou acompanhar de perto." | "Congratulations on the showcase. I'll be watching closely." |
| "Toda agência pequena tem um preço. A sua só ainda não sabe qual é." | "Every small agency has a price. Yours just doesn't know it yet." |

### Halcyon Entertainment (ex-empresa do jogador)
Uma das maiores agências do país, eficiente e impessoal. Corta trainees numa única avaliação. Aparece por notícia, e-mail ou ex-colegas.
**Jeito de falar:** corporativo, frases passivas, números e prazos. Nunca é vilã de novela: é um sistema frio.

| PT | EN |
|---|---|
| "A Halcyon informa que 40 trainees concluíram o ciclo de avaliação." | "Halcyon announces that 40 trainees have completed the evaluation cycle." |
| "Ex-colega: 'Aqui nada mudou. Ainda cortam na primeira nota ruim.'" | "Former coworker: 'Nothing changed here. They still cut at the first bad score.'" |
| "Seu crachá foi desativado. Agradecemos os seis anos de serviço." | "Your badge has been deactivated. Thank you for six years of service." |

### O jogador (gerente)
Ex-coordenador(a) de trainees, com gênero e nome escolhidos pelo jogador.
**Regra de texto:** em PT, nunca usar adjetivo com gênero para o jogador ("você se senta", não "você fica sentado").
**Jeito de falar** (só nas escolhas): curto, decidido, gentil. Fala com as trainees na 2ª pessoa e nunca humilha.

| PT | EN |
|---|---|
| "Aqui ninguém é cortada por um dia ruim." | "Nobody here gets cut for one bad day." |
| "Vamos de novo, juntas. Eu fico até o fim." | "Let's go again, together. I'll stay till the end." |
| "Pode dizer não. A decisão também é sua." | "You can say no. It's your decision too." |

### Uma fala curta por traço de personalidade das trainees

| Traço | PT | EN |
|---|---|---|
| Esforçada | "Só mais uma vez. Eu sinto que tá quase!" | "Just one more time. I can feel it's close!" |
| Preguiçosa | "Cinco minutinhos de sofá e eu volto. Juro." | "Five minutes on the couch and I'm back. Promise." |
| Tímida | "Eu... posso cantar de costas pra plateia?" | "Can I... sing facing away from the audience?" |
| Competitiva | "Quem chegar por último no ensaio paga o lanche!" | "Last one to practice buys the snacks!" |
| Alegre (Alto-astral) | "Dia ruim? Então vamos fazer ele virar bom!" | "Bad day? Then let's turn it into a good one!" |
| Perfeccionista | "Não ficou ruim. Só não ficou perfeito ainda." | "It wasn't bad. It just isn't perfect yet." |
| Natural (Estrela nata) | "Câmera ligada? Ah, eu nem tinha percebido." | "Is the camera on? Oh, I didn't even notice." |
| Sensível | "Posso ouvir o que eu errei com calma, sem plateia?" | "Can you tell me what I got wrong quietly, without everyone?" |

---

## 4. Lista nova de nomes

Arquivo `src/app/games/monster-stage/names.ts`, que exporta `TRAINEE_NAMES`. O formato é idêntico ao de `NAMES`
(`Record<Origin, { family; given; familyFirst }>`, com `import type { Origin } from "./engine"`), e a ordem
(`familyFirst`) de cada origem é a mesma da lista atual. **Já está ligada no jogo:** `engine.ts` usa `TRAINEE_NAMES` (commit c302953, R1).

| Origem | Sobrenomes | Nomes | Combinações |
|---|---|---|---|
| kr | 16 | 20 | 320 |
| jp | 16 | 16 | 256 |
| th | 10 | 15 | 150 |
| br | 13 | 15 | 195 |
| us | 12 | 16 | 192 |
| cn | 14 | 14 | 196 |
| ph | 11 | 15 | 165 |
| id | 11 | 16 | 176 |
| au | 11 | 16 | 176 |

Critérios usados:

- Nenhum nome artístico ou de nascimento do BABYMONSTER e nenhum sobrenome delas: Kawai, Enami, Jung, Shin, Lee, Boonpakdeethaveeyod e Phondechaphiphat. Também ficaram de fora "Haram" e "Dain".
- Nenhum nome artístico de idol conhecida (Minji, Nayeon, Seulgi, Chaewon, Yujin, Sakura, Momo, Lisa, Minnie, Danielle, Hanni e outros).
- Nenhuma combinação igual ao nome de alguém famoso que eu tenha identificado. Exemplos removidos: Isabela Souza, Beatriz Souza, Rafaela Silva, Gabriela Rocha, Chloe Kim, Willow Smith, Matilda Brown, Dewi Lestari, Andrea Torres e Ella Cruz.
- Nenhum sobrenome dos personagens fixos (Han, Baek, Choi, Lee, Oh), para nenhuma trainee parecer parente deles.

---

## 5. Tutorial mais curto

> **Aprovado pelo Kelvin.** A Programação implementa no R2 usando estes textos. Quando ela escolher as chaves, eu confiro o texto em `copy.ts`.

Hoje são 15 passos (`TUT_STEPS` em tutorial.tsx). A proposta tem **7 passos**, e o resto vira dica que aparece na primeira vez
que o jogador usa cada coisa, com o mesmo componente de "Primeira vez" que já existe para evento, proposta, dica e audição.

### Os 7 passos

| # | id sugerido | Alvo | Espera ação? | PT | EN |
|---|---|---|---|---|---|
| 1 | welcome | nenhum | não | "Este é o nosso escritório! Vou te mostrar o básico em um minuto. O tempo fica parado." | "This is our office! I'll show you the basics in a minute. Time stays paused." |
| 2 | resources | resources | não | "Aqui ficam dinheiro (₩), fama (★) e fãs (♥). Todo dia 1º saem aluguel, salários e ajuda de custo." | "Here are money (₩), fame (★) and fans (♥). Rent, salaries and allowances go out on the 1st." |
| 3 | pick | trainee-list | sim: escolher trainee | "Estas são as nossas trainees. Clique numa delas para abrir a ficha." | "These are our trainees. Click one to open her card." |
| 4 | activities | activities | não | "Escolha o que ela faz a cada dia: descansar (💤) ou treinar. Treino gasta energia, descanso recupera." | "Choose what she does each day: rest (💤) or train. Training costs energy, rest restores it." |
| 5 | staff | staff (abre Agência) | sim: contratar professor | "Sem professor, o treino rende pouco. Contrate um de vocal, dança ou rap." | "Without a teacher, training is slow. Hire a vocal, dance or rap teacher." |
| 6 | jobs | panel (abre Trabalhos) | não | "Trabalhos pagam as contas até o debut. Clique numa proposta para escolher quem vai." | "Jobs pay the bills until debut. Click an offer to pick who goes." |
| 7 | speed | speed | sim: dar play | "Pronto! Aperte ▶ para o tempo andar. Eu aviso na barra de baixo quando algo precisar de você." | "Ready! Press ▶ to start time. I'll tell you in the bar below when something needs you." |

Os passos 5 e 6 abrem a aba sozinhos (`tab: "agency"` / `tab: "jobs"`), como já acontece hoje.
Isso elimina os passos "abra a aba X" (agencyTab, jobsTab, auditionsTab, goalsTab).

### O que vira dica "na hora" (aparece uma vez, na primeira vez)

| Quando aparece | id sugerido | PT | EN |
|---|---|---|---|
| Primeiro clique no prédio | building | "Cada trainee aparece na sala do que está fazendo. Clique nela para abrir a ficha." | "Each trainee shows up in the room of what she's doing. Click her to open her card." |
| Primeira vez que a barra da Han Seol avisa algo | mentor | "Esta barra sou eu. Quando algo precisar de você, eu aviso aqui." | "This bar is me. When something needs you, I'll tell you here." |
| Primeira vez na aba Trabalhos | jobsRank | "Propostas vão de D a SS. Quanto maior, mais paga e mais exige. S e SS são urgentes e somem rápido." | "Offers go from D to SS. Higher pays more and asks more. S and SS are urgent and go fast." |
| Primeira vez na aba Audições | auditionsTab | "Abra uma audição quando tiver dinheiro. Cada uma traz 5 candidatas. A meta é ter 7 para o debut." | "Hold an audition when you have money. Each brings 5 candidates. The goal is 7 for the debut." |
| Primeira vez na aba Objetivos | goalsTab | "Aqui ficam os objetivos e a história. Cumprir objetivos libera novas cenas." | "Here are your goals and the story. Completing goals unlocks new scenes." |
| Primeira vez com dinheiro abaixo de ₩20 mi | money | "O caixa está baixo. Trabalhos e aulas abertas ajudam, e o banco empresta na aba Agência." | "Cash is low. Jobs and open classes help, and the bank lends in the Agency tab." |
| Primeira trainee exausta | tired | "Energia zerada: ela vai descansar sozinha. Cansada ou triste, ela rende menos." | "Out of energy: she'll rest on her own. Tired or sad, she improves less." |
| Primeira vez que acelera (▶▶) | speedKeys | "Atalhos: espaço pausa, 1, 2 e 3 mudam a velocidade. O 🔔 liga ou desliga os avisos." | "Shortcuts: space pauses, 1, 2 and 3 change speed. The 🔔 turns popups on or off." |
| Primeira avaliação mensal (Fase 1) | evaluation | "Escolha o que cada uma apresenta. A nota usa 2 atributos, mais energia e humor de hoje." | "Choose what each one performs. The score uses 2 stats, plus today's energy and mood." |

As dicas que já existem (`tut.help.event`, `proposal`, `tip`, `audition`) continuam como estão: já foram encurtadas neste pacote.
Quando a Programação fizer a troca, eu passo esses textos para `copy.ts` com as chaves que ela escolher.

---

## 6. Falas curtas para as animações novas

> R3: a versão em uso é a de `fx-copy.ts`, encurtada para 390 px (veja o item 11). As tabelas abaixo são a proposta original do R1.

> **No código desde o R2:** tudo deste item está em `src/app/games/monster-stage/fx-copy.ts` (`getFxCopy(locale)`), pronto para o R3.
> Mudanças em relação aos blocos abaixo: os carimbos (6.2) viraram par `[escolha 1, escolha 2]` em vez de `{ a, b }`; o SS
> ficou "...Fiquei arrepiada" (PT) e "Maybe one in ten thousand" (EN). Os 12 comentários extras (6.4) já aparecem na avaliação:
> `phase1-copy.ts` acrescenta `judgeExtra` a cada faixa e `COMMENT_VERSIONS` passou de 3 para 7. As assinaturas por jurado
> estão em `judgeSignature` (chaves `vocal`, `dance`, `rap`, `free`), ainda sem uso na tela. Teste: `tests/monster-stage-fx-copy.test.mjs`.

As frases de ranking, os carimbos e os veredictos têm até 60 caracteres. Os comentários do jurado têm até 80. Assim, todos cabem num carimbo ou num balão. Estão no formato de objeto para copiar direto para o código.

### 6.1 Revelação do ranking na audição (D até SS)
Uma frase aparece junto com a letra. Há 2 versões por ranking para variar. Quem fala é a Han Seol (cochichando) ou o narrador.

```ts
rankReveal: {
  "pt-BR": {
    D:  ["Ainda crua. Mas todo mundo começa em algum lugar.", "Precisa de muito treino. Muito mesmo."],
    C:  ["Tem base. Falta brilho.", "Dá pra trabalhar com isso."],
    B:  ["Boa! Já dá pra ver o palco nos olhos dela.", "Sólida. Uma aposta segura."],
    A:  ["Isso sim é talento!", "A sala inteira parou pra olhar."],
    S:  ["Uau. Agências grandes brigariam por ela.", "Essa menina nasceu pra isso."],
    SS: ["...Eu fiquei arrepiada. Contrata. Agora.", "Uma em mil. Talvez uma em dez mil."],
  },
  en: {
    D:  ["Still raw. But everyone starts somewhere.", "She needs a lot of training. A lot."],
    C:  ["She has the basics. No sparkle yet.", "We can work with this."],
    B:  ["Nice! You can see the stage in her eyes.", "Solid. A safe bet."],
    A:  ["Now that's talent!", "The whole room stopped to watch."],
    S:  ["Wow. Big agencies would fight over her.", "This girl was born for this."],
    SS: ["...I got chills. Sign her. Now.", "One in a thousand. Maybe ten thousand."],
  },
},
```

### 6.2 Carimbo de desfecho dos eventos
Uma palavra ou expressão por escolha (a = primeiro botão, b = segundo), que aparece carimbada quando a cena de desfecho começa.
Os 5 desfechos de cada escolha usam o mesmo carimbo.

```ts
eventStamp: {
  "pt-BR": {
    homesick:  { a: "Coração em casa", b: "Firme no treino" },
    solo:      { a: "Solo decidido", b: "Teste justo" },
    cover:     { a: "No ar!", b: "Fica pra próxima" },
    cold:      { a: "Repouso", b: "Na raça" },
    birthday:  { a: "Festa!", b: "Com carinho" },
    scout:     { a: "Flash!", b: "Foco total" },
    lateNight: { a: "Esforço visto", b: "Boa noite" },
    chicken:   { a: "Noite especial", b: "Regra é regra" },
    fanLetter: { a: "Na parede", b: "Respondida" },
    vanta:     { a: "Vendida", b: "Ela fica" },
  },
  en: {
    homesick:  { a: "Heart at home", b: "Holding on" },
    solo:      { a: "Solo decided", b: "Fair test" },
    cover:     { a: "Live!", b: "Next time" },
    cold:      { a: "Rest", b: "Pushing through" },
    birthday:  { a: "Party!", b: "With love" },
    scout:     { a: "Flash!", b: "Full focus" },
    lateNight: { a: "Effort seen", b: "Good night" },
    chicken:   { a: "Special night", b: "Rules are rules" },
    fanLetter: { a: "On the wall", b: "Answered" },
    vanta:     { a: "Sold", b: "She stays" },
  },
},
```

### 6.3 Resultado da avaliação mensal (nota média do grupo)
Uma frase da Han Seol aparece junto com a letra (SS até D) da média do grupo.

```ts
evalVerdict: {
  "pt-BR": {
    SS: "Mês histórico. Guardem esse vídeo.",
    S:  "Isso já parece um grupo de verdade.",
    A:  "Mês forte. Ninguém ficou pra trás.",
    B:  "Bom mês. Dá pra ser ótimo.",
    C:  "Mês difícil. A gente ajusta a rotina.",
    D:  "Hoje doeu. Amanhã a gente recomeça.",
  },
  en: {
    SS: "A historic month. Save this video.",
    S:  "This already looks like a real group.",
    A:  "A strong month. Nobody fell behind.",
    B:  "A good month. It can be great.",
    C:  "A hard month. We'll adjust the routine.",
    D:  "Today hurt. Tomorrow we start again.",
  },
},
```

### 6.4 Comentários extras do jurado (mais variedade)
Hoje são 3 por faixa (`comments.high/mid/low` em phase1-copy.ts, `COMMENT_VERSIONS = 3`). Abaixo estão mais **4 por faixa**,
no mesmo formato (`{n}` = nome). Para usar, a Programação (ou eu, no próximo pacote) acrescenta essas linhas aos arrays
e muda `COMMENT_VERSIONS` para 7. Nenhuma regra muda.

```ts
// high (nota 54+)
pt: [
  "{n}, eu esqueci que estava avaliando. Isso é raro.",
  "Hoje você não treinou a música. Você foi a música, {n}.",
  "Nada a corrigir. Só uma coisa: faça de novo no mês que vem, {n}.",
  "{n}, isso foi palco de verdade. Pode se orgulhar.",
],
en: [
  "{n}, I forgot I was judging. That's rare.",
  "Today you didn't rehearse the song. You were the song, {n}.",
  "Nothing to fix. Just one thing: do it again next month, {n}.",
  "{n}, that was a real stage. Be proud.",
],
// mid (42 a 53)
pt: [
  "{n}, a primeira metade foi ótima. A segunda pediu fôlego.",
  "Técnica boa, olhar perdido. Olhe pra plateia, {n}.",
  "Você está quase lá, {n}. Quase é a parte mais difícil.",
  "Gostei da escolha, {n}. Agora falta coragem pra ir até o fim.",
],
en: [
  "{n}, the first half was great. The second needed more breath.",
  "Good technique, lost eyes. Look at the audience, {n}.",
  "You're almost there, {n}. Almost is the hardest part.",
  "I liked the choice, {n}. Now find the courage to go all the way.",
],
// low (abaixo de 42)
pt: [
  "{n}, respira. Um mês ruim não define ninguém.",
  "Hoje faltou energia, {n}. Vamos cuidar do descanso antes do treino.",
  "Eu vi o nervosismo, {n}. A gente treina isso também.",
  "Começa pelo básico, {n}. Base forte, palco forte.",
],
en: [
  "{n}, breathe. One bad month doesn't define anyone.",
  "Low energy today, {n}. Let's fix rest before training.",
  "I saw the nerves, {n}. We train that too.",
  "Start with the basics, {n}. Strong base, strong stage.",
],
```

Os comentários são neutros de propósito, porque o jurado muda conforme o tipo de apresentação (`JUDGE` em evaluation.tsx:
vocal = Choi Hana, dança = Lee Dongmin, rap = Oh Taeyang, livre = Han Seol). Se a Programação quiser uma assinatura por jurado,
basta somar estas frases curtas, uma por faixa:

| Jurado | Alta | Média | Baixa |
|---|---|---|---|
| Choi Hana | "Que respiração linda." / "What beautiful breathing." | "A voz está lá. Solta mais." / "The voice is there. Let it out." | "Primeiro o ar, depois a nota." / "Air first, then the note." |
| Lee Dongmin | "Limpo. Muito limpo." / "Clean. Very clean." | "Do oito, mais firme." / "From eight, firmer." | "Contagem. Volta pra contagem." / "Counts. Back to the counts." |
| Oh Taeyang | "Isso é flow, time!" / "That's flow, team!" | "Cadê a atitude?" / "Where's the attitude?" | "O beat não espera ninguém." / "The beat waits for no one." |
| Han Seol | "Isso é palco." / "That's a stage." | "Quase. Eu acredito." / "Almost. I believe it." | "Amanhã a gente recomeça." / "Tomorrow we start again." |

---

## 7. Decisões do Kelvin sobre o R1 e o que já está no código

| # | Assunto | Decisão do Kelvin | Situação |
|---|---|---|---|
| 1 | `events-extra.ts` | Passa a ser do Enredo | Feito. O commit separado do R1 foi aceito |
| 2 | Evento do frango (dieta) | Texto pelo sono, efeitos iguais | No código desde o R1 |
| 3 | Cobrança do empréstimo | 24 parcelas a partir de 01/10/2023, aviso em 01/09/2023; multa de 10% e perda de fama se não pagar (R3) | Cobrança e aviso no código desde o R2. Multa: a Programação implementa no R3 com os textos do item 8 |
| 4 | Notícia do dia 90 | Fica "três da tarde" | No código desde o R1 |
| 5 | Tutorial de 7 passos | Aprovado | A Programação implementa no R2 com os textos do item 5 |
| 6 | Comentários extras do jurado e falas das animações | O Enredo coloca no código | Feito no R2: `fx-copy.ts` e `phase1-copy.ts` (item 6) |
| 7 | Nomes (`TRAINEE_NAMES`) | Aprovado | No código desde o R1 (commit c302953) |
| 8 | Fatos das próximas fases | Abrir as fontes primárias antes de usar | Pendente: só quando as cenas das Fases 1 a 4 forem escritas |

---

## 8. Empréstimo: aviso, parcela cobrada e parcela não paga

**Decisões do Kelvin (R3):** tudo o que foi emprestado (₩120 mi do início + cada ₩50 mi da aba Agência) é cobrado em
**24 parcelas, todo dia 1º, a partir de 01/10/2023** (dia 365), com **aviso em 01/09/2023** (dia 335). Parcela não paga gera
**multa de 10% somada à dívida** e **perda de fama**. A Programação implementa e copia os textos abaixo para `finance-copy.ts`.

Já no código (Programação, R2): `finance.stage.*`, `finance.events.eventLoanSoon` e `finance.events.eventLoanPaid`.
Falta só a parcela não paga. As variáveis seguem o padrão de `finance-copy.ts`: `pay` = parcela, `fine` = multa, `debt` = dívida
depois da multa, todas já formatadas com `formatWon`. **O texto não cita a quantidade de fama perdida**, porque a Programação
ainda pode mudar o número; se o jogo mostrar o número, ele vai no toast de recurso (★), não na frase.

```ts
// finance.events (toast do dia 1º e linha do registro)
eventLoanMissed: (pay: string, fine: string, debt: string) => string;
// finance.missed (aviso grande com a Han Seol, uma vez por parcela não paga)
missed: { title: string; text: (pay: string, fine: string) => string; mentor: string };
```

| Chave | PT | EN |
|---|---|---|
| `events.eventLoanMissed` | `` `Parcela não paga (${pay}). O banco somou ${fine} de multa (10%). Agora devemos ${debt}.` `` | `` `Installment missed (${pay}). The bank added a ${fine} fine (10%). We now owe ${debt}.` `` |
| `missed.title` | "Parcela atrasada" | "Missed installment" |
| `missed.text` | `` `Faltou caixa para a parcela de ${pay}. Multa de ${fine} na dívida, e a notícia do atraso custou fama à agência.` `` | `` `There wasn't enough cash for the ${pay} installment. A ${fine} fine went onto the debt, and word of it cost the agency fame.` `` |
| `missed.mentor` (Han Seol) | "No bairro todo mundo sabe quando um estúdio atrasa o banco. Vamos pegar trabalhos e guardar caixa antes do dia 1º." | "Everyone in the neighborhood knows when a studio is late with the bank. Let's take jobs and save cash before the 1st." |

Se a Programação preferir uma só frase (sem o aviso grande), use `events.eventLoanMissed` e acrescente a fala da Han Seol
na barra da mentora. Todas as frases têm até 150 caracteres (contando `${...}` como 8 letras).

Os textos antigos deste item (`warn`, `paidLog`, `unpaid`...) foram substituídos pelos de `finance-copy.ts`, que a Programação
escreveu no R2 com o mesmo sentido; `unpaid` ("o banco registrou o atraso") fica obsoleto com a multa.

---

## 9. Revisão de `system-copy.ts` e `lab/strings.ts`

### `system-copy.ts` (editado, commit 3ad6155)
Nenhuma chave nem variável mudou.

| Chave | Antes | Depois | Por quê |
|---|---|---|---|
| `save.exportTitle` (PT) | "Exportar o jogo" | "Exportar seu jogo" | Igual ao EN ("Export your game") |
| `save.exportHint` (EN) | "in another browser or device" | "on another browser or device" | Preposição |
| `save.copyFailed` (EN) | "Could not copy." | "Couldn't copy." | Tom do resto do jogo (contrações) |
| `save.confirmText` (EN) | "replaced by ${agency}" | "replaced by the one from ${agency}" | Lia como "substituído pela agência"; o PT diz "pelo [jogo] da agência" |
| `save.errors.format` (EN) | "This does not look like" | "This doesn't look like" | Tom |
| `save.errors.newer` | "Atualize a página e tente de novo" / "Reload the page and try again" | "Recarregue a página para pegar a versão atual e tente de novo" / "Reload the page to get the latest version and try again" | Explica por que recarregar ajuda |
| `save.errors.invalid` (EN) | "cannot be loaded" | "can't be loaded" | Tom |

Os textos de som estavam certos.

### `lab/strings.ts` (do Visual: só proposta, não editei)

| Chave | Hoje | Proposta | Por quê |
|---|---|---|---|
| `hide` | "Fechar detalhes" / "Hide details" | "Esconder detalhes" / "Hide details" | O PT dizia "fechar" e o EN "esconder" |
| `best` | "Melhor" / "Best" | "Ponto forte" / "Strongest" | Sozinho, "Melhor" não diz melhor em quê. Par natural de `weakest` ("Precisa treinar" / "Needs work") |
| `members` | "Integrantes" / "Members" | "Trainees" / "Trainees" | Antes do debut elas são trainees. Manter "Integrantes" só para depois da escalação |
| `soundOn` / `soundOff` | "Som ligado" / "Sound on" | Usar `getSystemCopy(locale).sound.on/off` | Já existem iguais em `system-copy.ts`. Evita duas cópias |
| `training`, `resting`, `tired`, `details` | (sem mudança) | Manter | Corretos em PT e EN |

Quando o Visual aprovar os componentes, eu passo as palavras que sobrarem para `copy.ts`, como diz o comentário do arquivo.

---

## 10. Decisões do R2 (resolvidas no R3)

1. **Data da primeira parcela:** Kelvin escolheu **01/10/2023**, com aviso em 01/09/2023. No código desde o R2.
2. **Parcela não paga:** Kelvin escolheu **multa de 10% somada à dívida + perda de fama**. Textos no item 8.

---

## 11. Pacote R3: o que entrou no código

Ramo local `etapa-r3/enredo`. Nenhuma chave, variável ou estrutura mudou, exceto a remoção pedida no passo 4.

1. **Empréstimo e custos** (commit fe8e7e6)
   - `copy.loanHint`: "Tudo o que você pega emprestado é pago em 24 parcelas, todo dia 1º, a partir de 01/10/2023. Parcela não paga
     vira multa de 10% e custa fama." / "Everything you borrow is repaid in 24 installments, on every 1st, starting October 1, 2023.
     A missed one adds a 10% fine and costs fame."
   - `copy.bankrupt`: o empréstimo deixou de ser saída sem custo: "Aceite trabalhos. Um empréstimo salva o mês, mas aumenta as parcelas." /
     "Take jobs. A loan saves the month, but raises the installments."
   - `story.intro` (narrador): "As parcelas começam em 12 meses" virou "O banco cobra em 24 parcelas, a partir de outubro de 2023." /
     "The bank collects it in 24 installments, starting October 2023."
   - Os textos de custos (aluguel, salários, ajuda de custo todo dia 1º) não citam valores e continuam certos com o reequilíbrio.
     A dica `loanSoon` de `tutorial-copy.ts` (da Programação) já bate com a decisão; não editei.
2. **Multa:** item 8.
3. **`fx-copy.ts` para as animações em 390 px** (commit d95c600). Novos limites, testados em `tests/monster-stage-fx-copy.test.mjs`:
   linha da revelação e veredicto até 40 caracteres (uma linha sob a carta), carimbo até 16 (uma ou duas palavras), assinatura do
   jurado até 30, comentário extra até 70 com o nome valendo 8 letras. Ajustei 14 frases em cada idioma, com o mesmo sentido em PT e EN
   (ex.: "Uma em mil. Talvez uma em dez mil." → "Uma em mil. Talvez em dez mil."; "Nada a corrigir. Só uma coisa: faça de novo no
   mês que vem, {n}." → "Nada a corrigir, {n}. Só repita no mês que vem."). "Do oito, mais firme" virou "Mais firme no oito" /
   "Firmer on the eight", que lê melhor. Carimbos e veredictos já cabiam e ficaram iguais.
4. **`copy.tut.steps` removido** (commit 4041bb1). Grep em `src/app/games/monster-stage`, `scripts` e `tests`: nada lia
   `copy.tut.steps`; o tutorial lê `getTutorialCopy(locale).steps` em `tutorial-copy.ts`. `copy.tut.help` e os botões continuam.

---

## 12. Decisões abertas para o Kelvin

1. **Base da multa.** "10% somada à dívida" pode ser 10% da parcela não paga ou 10% da dívida inteira. Os textos servem às duas
   leituras (mostram o valor `fine` já calculado). Recomendo **10% da parcela**: com 10% da dívida, uma parcela atrasada no começo
   custaria mais que duas parcelas.

---

## 13. Pacote R4: agência cheia, reservas e Nacional após a notícia

### 13.1 Frases de `r4-copy.ts` (reescritas)

Chaves e argumentos não mudaram. Limites testados em `tests/monster-stage-fx-copy.test.mjs`: interface até 70 caracteres (nome com
10 letras); `nationalUnlockedMentor`, `releaseFarewell` e `reserveHint` até 150. O teste também confere que PT e EN têm as mesmas chaves
e que as frases com nome mostram o nome.

| Chave | PT | EN |
|---|---|---|
| `nationalLocked` | Abre depois da notícia da YG, no fim da Fase 0. | Opens after the YG news, at the end of Phase 0. |
| `nationalUnlockedMentor` | A notícia da YG mexeu com a gente. Hora de buscar talento no país inteiro: a audição Nacional está aberta. | The YG news shook us up. Time to look for talent across the country: the National audition is open. |
| `rosterFull` | Agência cheia (10/10). Para contratar, encerre um contrato. | Agency full (10/10). To sign someone, end a contract. |
| `reserveHint` | Quem fica fora das 7 do grupo segue treinando como reserva: a base do próximo grupo. | Whoever misses the group's 7 keeps training as a reserve: the core of the next group. |
| `releaseConfirm` | Encerrar o contrato de {nome}? Ela sai da agência e não volta. | End {name}'s contract? She leaves the agency for good. |
| `releaseFarewell` | {nome} se despediu de todas com um abraço e saiu de cabeça erguida. Boa sorte no próximo palco. | {name} hugged everyone goodbye and left with her head held high. Good luck on the next stage. |
| `exhaustWarn` | Com este trabalho, {nome} termina exausta. | {name} will finish this job exhausted. |
| `traineeOfMonthBonus` | {nome} ficou em 1º lugar e começa o próximo mês com ânimo extra. | {name} took 1st place and starts next month with extra spirit. |

Mudanças de tom: a despedida do rascunho ("A porta do estúdio ficou mais pesada") trazia peso e culpa; agora é uma saída digna, com
votos de sorte. O EN do `nationalLocked` dizia "Fase 0"; o resto do jogo em inglês usa "Phase 0". `rosterCount`, `reserveLabel`,
`releaseButton`, `weekStrip*` e `traineeOfMonthTitle` ficaram iguais.

### 13.2 Cena: a agência chega a 8 trainees (primeira vez)

Para mostrar uma vez, quando a 8ª trainee é contratada. Fala da Han Seol, até 150 caracteres por linha.

| # | Quem | PT | EN |
|---|---|---|---|
| 1 | narrador | O dormitório ganhou mais uma cama. Na hora do jantar, já falta cadeira. | The dorm got one more bed. At dinner, there aren't enough chairs. |
| 2 | Han Seol | Oito. Gosto de casa cheia, mas preciso ser honesta: aqui cabem dez, no máximo. Mais que isso, a gente não cuida direito. | Eight. I love a full house, but let me be honest: ten fits here, tops. Any more and we can't look after them properly. |
| 3 | Han Seol | Na escalação, sete vão debutar. Quem ficar de fora não vai embora: segue treinando como reserva, a base do próximo grupo. | At the line-up, seven will debut. The rest don't leave: they keep training as reserves, the core of the next group. |
| 4 | Han Seol | Se a casa encher e aparecer alguém especial, você vai ter que encerrar um contrato. Quem sai, sai de vez. Pense com calma. | If the house is full and someone special shows up, you'll have to end a contract. Whoever leaves, leaves for good. Take your time. |

Sugestão de chave para a Programação: cena `rosterEight` em `story.ts` (fundo `agency`). Não criei a cena no código porque o gatilho é
da Programação; se o Kelvin aprovar, eu escrevo a entrada em `story.ts` no próximo pacote.

### 13.3 Variações para sortear

`releaseFarewell` (o nome entra em {nome}/{name}):

| # | PT | EN |
|---|---|---|
| 1 | {nome} se despediu de todas com um abraço e saiu de cabeça erguida. Boa sorte no próximo palco. | {name} hugged everyone goodbye and left with her head held high. Good luck on the next stage. |
| 2 | {nome} agradeceu pelos treinos e deixou um bilhete no espelho da sala: "Até a gente se ver num palco." | {name} thanked everyone for the practice and left a note on the studio mirror: "See you on a stage someday." |
| 3 | Han Seol acompanhou {nome} até a porta. "Tudo o que você aprendeu aqui vai com você. Boa sorte." | Han Seol walked {name} to the door. "Everything you learned here goes with you. Good luck." |

`traineeOfMonthBonus`:

| # | PT | EN |
|---|---|---|
| 1 | {nome} ficou em 1º lugar e começa o próximo mês com ânimo extra. | {name} took 1st place and starts next month with extra spirit. |
| 2 | {nome} levou o 1º lugar e entra no novo mês sorrindo. | {name} won 1st place and starts the new month smiling. |
| 3 | O nome de {nome} foi pro quadro do mês. Ela treina mais animada. | {name}'s name went up on the month's board. She trains happier. |

Todas cabem nos limites da chave original: despedida até 150 caracteres; trainee do mês até 70, com nome de 10 letras.

### 13.4 Por que a Nacional só abre depois da notícia

- **Fato real usado:** em 30/12/2022, às 15h KST, a YG divulgou o pôster "YG NEXT MOVEMENT" com sete silhuetas (item 2, fato verificado
  no R1, Soompi 1560786wpp). No jogo, é o dia 90, fim da Fase 0.
- **Leitura dentro da ficção (não é afirmação sobre o mundo real):** até a notícia, a agência é um estúdio pequeno que mal paga as
  contas e só consegue atrair candidatas da cidade. A notícia é o empurrão que faz Han Seol decidir que "a gente também vai ter as
  nossas sete" (fala que já existe na cena `news`). A partir daí, buscar no país inteiro passa a fazer sentido para a agência, e a
  abertura de ano da Fase 1 já pede "junte dinheiro para a audição Nacional".
- **O que não dizemos:** não afirmamos que a notícia real aumentou inscrições em audições, nem números de candidatas. A justificativa é
  só a decisão da agência fictícia.

### 13.5 Textos antigos conferidos

- `copy.auditionsIntro` dizia "Abra uma audição quando quiser", o que já não valia (a Global só abre depois da Fase 1, e agora a
  Nacional espera a notícia). Novo: "Abra uma audição se houver dinheiro. Cada tipo espera 30 dias, e a agência comporta até 10
  trainees." / "Hold an audition if you can afford it. Each type has a 30-day wait, and the agency holds up to 10 trainees."
  O número 10 está escrito no texto; se a Programação mudar o limite, este texto muda junto.
- `story.ts` (`afterAudition`/`tutorialDone`: "faça uma nova audição") não cita tipo: continua certo, a Local está aberta na Fase 0.
- `phase1-copy.ts` (`intro`: "junte dinheiro para a audição Nacional") já é da Fase 1: certo.
- `events-copy.ts`, `events-extra.ts`, `system-copy.ts`: nada sobre tipo de audição ou limite.
- **De outros (não editei):** `tutorial-copy.ts` · `hints.auditionsTab` ("Cada uma traz 5 candidatas. A meta é ter 7 para o debut.")
  não está errado, mas não fala do limite. Sugestão para a Programação: "Abra uma audição quando tiver dinheiro. A meta é 7 para o
  debut; cabem até 10." / "Hold an audition when you have money. The goal is 7 for the debut; up to 10 fit."
