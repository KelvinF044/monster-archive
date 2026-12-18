# Monster Stage · Etapa R · Pacote R1 · Enredo

Ramo local: `etapa-r/enredo`. Escrito pelo responsável de Enredo para o Orquestrador e o Kelvin.

Conteúdo:

1. Revisão dos textos (o que mudou)
2. Checagem de fatos (inclui a notícia do dia 90)
3. Ficha dos personagens fictícios e falas por traço de personalidade
4. Lista nova de nomes (`names.ts`)
5. Tutorial mais curto: 7 passos + dicas na hora certa
6. Falas curtas para as animações novas
7. Decisões para o Kelvin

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
(`familyFirst`) de cada origem é a mesma da lista atual. Ainda não está ligada: a Programação troca `NAMES` por `TRAINEE_NAMES`
em `engine.ts`.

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

## 5. Tutorial mais curto (proposta para a Programação)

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

## 7. Decisões para o Kelvin

1. **`events-extra.ts` sem dono.** Esse arquivo só tem texto (as 4 versões extras de cada desfecho), mas não estava na minha lista.
   Mexi nele num commit separado (falas de dieta e peso, gênero do jogador, "rest room"), para o Orquestrador poder aceitar ou descartar.
   Sugestão: passar o arquivo para o Enredo.
2. **Tema "dieta" no evento do frango.** Os efeitos continuam os mesmos (comer = −0,5 visual, regra = +0,5 visual), mas agora o texto
   explica pelo sono, não pela comida. Quer manter assim ou prefere trocar o efeito em visual por energia? Essa mudança seria de regra e cabe à Programação.
3. **Quando o empréstimo começa a ser cobrado?** A história diz "as parcelas começam em 12 meses" (outubro de 2023), mas o jogo ainda não cobra nada.
   Deixei a dica neutra ("ainda não são cobradas na Fase 0"). Quando a cobrança for feita, as duas datas precisam bater.
4. **Notícia do dia 90.** A data está certa (30/12/2022) e não precisa mudar. Só confirmar que o horário "três da tarde" está aprovado.
5. **Tutorial de 7 passos (item 5).** Aprova o corte de 15 para 7 passos e as dicas na hora certa? Depende da Programação.
6. **Comentários extras do jurado (6.4).** Posso colocar os comentários no código no próximo pacote (é só acrescentar linhas e mudar `COMMENT_VERSIONS`) ou deixar com a Programação?
7. **Nomes (item 4).** Aprova trocar `NAMES` por `TRAINEE_NAMES`? A lista atual pode gerar "Lee Dain", nome de nascimento da Rora, e nomes reais de idols conhecidas.
8. **Fatos das próximas fases.** Os fatos 6 a 10 da tabela ainda dependem do kpop.fandom. Antes de escrever as cenas das Fases 1 a 4, vou abrir as páginas da Soompi citadas lá.
   Isso inclui confirmar "SHEESH" como faixa-título de *BABYMONS7ER*.
