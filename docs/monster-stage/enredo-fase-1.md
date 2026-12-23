# Monster Stage · Fase 1 · Textos

Mapa dos textos da Fase 1: onde cada um mora, o que dispara, fatos checados e o que ainda está em aberto. Tudo existe em português e em
inglês. Teste: `node --test tests/monster-stage-content*.test.mjs`. O que mudou no pacote 5 está na seção 9.

## 1. Onde mora cada texto

Pasta: `src/app/games/monster-stage/`.

| Arquivo | O que tem | Quantidade | Como usar |
|---|---|---|---|
| `stage/stage-copy.ts` | Telas do Palco, tutorial, Han Seol, killing part, palco de rua, músicas | 12 músicas, 24 reações, 18 pedestres | `getStageCopy(locale)`, `songCard(locale, style, seed)` |
| `content/messages.ts` | Mensagens no celular | 136 (53 com duas respostas) | filtrar `PHONE_MESSAGES`, depois `getMessage(locale, id, vars)` |
| `content/phase1-scenes.ts` | Cenas com data | 19, a `noctyra` em 3 versões | `PHASE1_SCENES` (regra), `getPhase1Scenes(locale)` e `getNoctyra(locale, caso)` (texto), `sceneBackdrop(...)` (lugar) |
| `content/phase1-events.ts` | Eventos de convivência | 8, com 5 continuações por escolha | `PHASE1_EVENTS` e `getPhase1Event(locale, id, n, o)` |
| `content/bm-news.ts` | Notícias reais do BABYMONSTER | 21 | `getBmNews(locale, { n, o })` |
| `content/facilities-copy.ts` | Agenda, treino em grupo, harmonia, reformas e equipe | 5 níveis, 9 duplas, 4 obras, 8 candidatos | `getFacilitiesCopy(locale)`, `harmonyLevel()`, `chemistryOf()` |
| `content/staff-poach.ts` | A Vanta tenta levar alguém da equipe nova | 3 aberturas, 8 falas pessoais, 4 escolhas, 5 continuações por resultado | `getPoachCopy(locale)`, `fillPoach(texto, vars)` |
| `content/p2-copy.ts` | Avisos do dia e diário do pacote 2 | 11 chaves, encontro no café com 6 versões | `p2Text(locale, evento, money)`, `workName(locale, obra)` |
| `content/effects.ts` | Tipos do efeito de cada escolha | | o teste confere se o número do efeito está no texto do botão |

Variáveis: `{m}` gerente, `{n}` e `{o}` trainees, `{agency}`, `{teacher}`, `{date}`, `{reason}`, `{client}`, `{attr}`, `{room}`, `{day}`,
`{days}`, `{cost}`, `{salary}`, `{seats}`, `{level}`, `{name}`. O gerente nunca tem gênero em português.

## 2. Cenas com data (2023)

| Dia | Cena | Condição |
|---|---|---|
| 01/01 | `newYear` | Sempre. O `intro` de `phase1-copy.ts` só serve a save antigo parado em `phase1-intro` |
| 31/01 | `firstEvaluation` | Antes da primeira avaliação do mês |
| 15/02 | `investor` ou `investorSmall` | Showcase de dezembro com B ou melhor; senão, a versão menor |
| 20/03 | `teacherOffer` | Ter um professor. A Vanta quer o de maior nível |
| 02/04 | `blossoms` | Sempre |
| 08/05 | `videoDiary` | Sempre |
| 02/06 | `investorHappy` ou `investorUpset` | Só se aceitou o dinheiro. Depende da média de maio |
| 24/06 | `summerFair` | Sempre (cena extra) |
| 20/07 | `airConditioning` | Sempre |
| 19/08 | `moonveil` | Sempre (cena extra) |
| 12/09 | `noctyra` | Sempre. A versão depende da música: `none`, `recording` (também pronta, à espera do palco) ou `out` |
| 14/10 | `lineupFear` | Trainee de menor humor entre as que ficaram do 5º lugar para baixo |
| 26/11 | `finalEvaluation`, depois `finalPassed` | Metas cumpridas. Só vale nesta noite, por causa da notícia do debut |
| fim do mês | `finalPostponed` | Falta uma meta ou a média ficou abaixo de B. Volta todo mês, com 5 continuações |
| mês seguinte | `finalEvaluationLate`, depois `finalPassedLate` | Passou depois de adiar |

## 3. Eventos e mensagens

| Evento | Condição |
|---|---|
| `languageClass` | Duas trainees de países diferentes |
| `cafeCook` | Café reformado |
| `danceClub` | O vídeo de apresentação dela já saiu |
| `bathroomLine` | Cinco trainees ou mais, dormitório ainda sem reforma |
| `impression` | Lee Dongmin contratado |
| `pinkLaundry`, `missingHoodie` | Duas trainees |
| `bakeryCat` | Sempre |

Mensagens por gatilho: folga depois do cansaço, trabalho sem energia, trainee do mês, último lugar e sala reformada (5 cada); primeira rua,
showcase bom, showcase ruim, aniversário, chegada, saída de amiga, Vanta recusada, Vanta aceita, bom dia e boa noite (4 cada); muito tempo
sem conversar (3). Escolher pela personalidade quando houver, senão a versão geral. `once` não repete no mesmo save.

## 4. Agenda, prédio e equipe

- **Agenda**: cinco blocos (treino, treino em grupo, aula, trabalho, descanso) e três semanas prontas. As semanas prontas são ideia nova.
  A agenda abre na Fase 0, então nenhum texto dela supõe a Fase 1. A semana pronta `evaluation` agora se chama “Semana puxada”.
- **Harmonia**: níveis em 0, 20, 40, 60 e 80. Cinco duplas combinam e quatro se estranham. A proposta trazia só duas; as outras sete são novas.
- **Reformas**: cada obra tem começo, três recados durante e abertura. Custo e prazo vêm do código. Hoje o jogo chama o café de “Refeitório”
  (`copy.ts`, `rooms.cafe`): trocar para “Café” quando a obra abrir.
- **Equipe**: um nome iniciante (nível C) e um experiente (nível A) por área. `look` é o pedido para o retrato e não aparece no jogo.
  A Vanta tentar levar alguém da equipe nova tem cena própria em `content/staff-poach.ts` (pacote 2). Quem sai pode fechar a cena com a
  própria despedida (`staff.people[id].bye`).

| Área | Iniciante | Experiente |
|---|---|---|
| Coreografia | Tak Eunbyul | Kwak Junseong |
| Produção musical | Noh Haejin | Gil Dongpil |
| Estilo | Heo Miran | Ham Jiwook |
| Redes sociais | Do Yeram | Wi Danbi |

## 5. Fatos do BABYMONSTER

Conferidos em 22/12/2026 abrindo as páginas. Datas no horário da Coreia. O endereço completo está no campo `source` de cada notícia.

| Data | Notícia | Fonte |
|---|---|---|
| 01/01 | Primeiro vídeo, nome e sete integrantes | Soompi 1561056, Star News |
| 12/01 | Haram (hoje Rami), “Let Me Love You” | Soompi 1562494 |
| 16/01 | Ahyeon canta e faz rap | Soompi 1562977, Asia Business Daily |
| 19/01 | Vídeo de dança com cinco integrantes, coreografia de Leejung Lee | Soompi 1563511 |
| 23/01 | Chiquita, “Bedroom” | Asia Business Daily, Soompi 1563900 |
| 26/01 | Asa, rap | Soompi 1564225 |
| 30/01 | Rora, “Forfeit” | Soompi 1564663 |
| 02/02 | Pharita, “What Other People Say” | Soompi 1565028 |
| 06/02 | Ruka, rap, a sétima | Soompi 1565412, YG 181348 |
| 08/02 | Contas oficiais em seis redes | Soompi 1565864 |
| 06/03 | Teaser de “Last Evaluation”: nem todas estreariam | Soompi 1570522, YG 181756 |
| 10/03 | Estreia de “Last Evaluation”, toda sexta | Soompi 1570522, YG 181799 |
| 12/05 | Cinco nomes, depois as sete | Soompi 1586616, YG 183557 |
| 14/05 | “DREAM” | Soompi 1587065, YG 183695 |
| 25/05 | “DREAM” em 1º no Hot Trending Songs, da Billboard | YG 183872 |
| 11/07 | Estreia prevista para setembro | Soompi 1599794, YG 184643 |
| 17/07 | 3 milhões de inscritos no YouTube | YG 184708 |
| 22/08 | Clipe de “DREAM” passa de 50 milhões | YG 185282 |
| 10/10 | Estreia fica para novembro | Soompi 1618694, Korea Times |
| 10/11 | Data anunciada: 27/11, à meia-noite | Soompi 1625417, Korea Herald (Daum) |
| 20/11 | Nome do single: “BATTER UP” | Soompi 1625879, allkpop |

**Corrigido em relação à proposta**

- O anúncio da data foi em 10/11, não em 09/11. A Soompi marca 09/11 por causa do fuso.
- O anúncio da data não trazia o nome “BATTER UP”. O nome saiu em 20/11.

**Fontes que não batem**

- Vídeo da Ahyeon: a Soompi chama a música de “Sway”; a Asia Business Daily, de “Sway With Me” (Saweetie e GALXARA). O jogo não cita o título.
- Vídeo da Chiquita: o Korea Herald fala em 24/01; Soompi e Asia Business Daily, em 23/01 à meia-noite. Ficou 23/01.

**Deixado de fora**: idade das integrantes, notícias de saúde e quantas estrearam em 27/11. O jogo diz que o grupo estreia, sem número,
porque “sete estreiam em 27/11” seria falso. O nome do fundador da YG também não aparece: o texto diz só “a YG”.

**Nomes inventados**: as 12 músicas, NOCTYRA, Pyo Gwangsik e os oito candidatos foram buscados na web. Nenhuma busca achou o mesmo nome em
alguém conhecido do K-pop, mas busca não é garantia. A checagem das músicas também não cobriu catálogos como iTunes e MusicBrainz, que
estavam bloqueados no ambiente.

## 6. Para a programação

O que valia antes de as cenas entrarem no jogo. As pendências do pacote 5 estão na seção 9.

- Falas novas usam `t`, `o`, `vocal`, `dance`, `rap`, `teacher` e `guest` além dos personagens fixos. A tela de diálogo precisa aceitar.
- Todos os valores de efeito são propostas. Ao mudar um, mudar também o texto do botão: o teste avisa.
- Notícia com `inScene` já aparece dentro da cena. Não mostrar de novo.
- Choi Hana, Lee Dongmin e Oh Taeyang são sempre a banca, mesmo que não trabalhem na agência ou tenham ido para a Vanta.
- `finalPassed`: a segunda fala vale com ou sem reservas. Não é preciso pular nada.

## 7. Perguntas para o Kelvin

**Fechadas**

- As duas cenas extras ficam: festa de verão (24/06) e a fita da Moonveil (19/08). Entraram no pacote 5.
- Pyo Gwangsik e Dona Ryu ficam. Têm retrato próprio desde o pacote 5.
- A Vanta tentando levar alguém da equipe nova está em `content/staff-poach.ts` desde o pacote 2.

**Em aberto, sem travar nada**

- Os 12 títulos de música do Palco e os 8 nomes da equipe já estão no jogo desde os pacotes 1 e 2. Se algum não agradar, é só trocar.
- Na notícia de 12/01 o jogo diz “Haram”, o nome da época, com a nota “hoje ela usa o nome artístico Rami”. Fica assim até segunda ordem.

## 8. Pacote 4 · Rumo ao debut

Regras e números: `pacote-4.md`. Teste: `node --test tests/monster-stage-content-p4.test.mjs`.

| Arquivo | O que tem | Como usar |
|---|---|---|
| `content/p4-copy.ts` | Botões, títulos e dicas das janelas; 12 ideias de nome para o grupo e 12 para o fã-clube | `getP4Copy(locale)` |
| `content/p4-news.ts` | Avisos do dia e diário, 9 chaves. O que se repete (vídeo, direitos da música) tem 3 versões, sorteadas pela linha e pelo dia | `p4Text(locale, linha, money)` |
| `content/road-copy.ts` | 6 ideias de vídeo, 12 músicas com refrão e killing part | `getRoadCopy(locale)`, `songSheet(...)` |
| `content/road-copy.ts` | 6 comentários por estreia, mais 3 por ideia para o vídeo no atributo mais fraco | `premiereComments(locale, atributo, fraco)` |
| `content/road-copy.ts` | Rua por parada (5 x 4), sala de gravação (3 killing parts x 3 vozes x 2), parada da semana (3 faixas x 4), Han Seol a cada parada (4 x 2) | `getRoadWindows(locale)`, `chartBand(lugar)` |
| `content/messages.ts` | `videoOut` e `songOut`: 11 mensagens cada (3 gerais, 8 de personalidade; cada personalidade tem 2) | gatilho no `phone.ts` |
| `content/group-chats.ts` | `videoOut` (5), `songReady` (3), `songOut` (3), `fandomBorn` (3) | gatilho no `phone.ts` |
| `content/memories-copy.ts` | As 5 fotos novas | `getMemoryText(locale, id, vars)` |

**O que cada texto supõe**

- Nenhuma fala da rua cita o nome do grupo, do fã-clube ou da música: em qualquer parada eles podem ainda não existir. Por isso a quarta
  parada se chama “Fila na calçada”, e não “A rua sabe o nome”.
- `videoOut` serve para qualquer ideia, capa e qualidade. Na mensagem, quem escreve é quem filmou. No grupo, `{o}` é quem filmou e não fala.
- `songOut` serve para qualquer nota. Na mensagem, quem escreve cantou no palco. No grupo, qualquer uma pode falar, então nenhuma diz “eu cantei”.
- O “+2” do vídeo desafiador vem de `VIDEO.weakGain`: o teste avisa se mudar. As três produções não citam números.
- Coisas que voltam: os trinta e dois degraus da escada, a moça da padaria, a senhora do cachorrinho e o carteiro (primeira e última parada).

**Nomes**

Cada nome foi buscado duas vezes em 23/12/2026: sozinho e com palavras como “kpop”, “group” ou “fandom”. A busca mostra títulos e endereços
e não garante a frase exata, então ela diminui o risco, mas não prova que o nome é livre.

- Grupo: Papercomet, Octavelle, Moonthread, Tigerlace, Plum Thunder, Ninth Window, Loud Lantern, Hushbloom, Novarelle, Kitebloom,
  Peach Meridian, Starknock. Reserva: Mapo Comets.
- Fã-clube: Echolings, Stairmates, Glowmates, Encorians, Moonposts, Curbstars, Cheerbells, Rowmates, Lanternies, Windowlights, Third Steppers,
  Sidewalkies. Reserva: Hummates.
- Fora por já existir ou parecer demais com algo real: Sunday Riot, Porchlights, Chorusmates, Tiptoers, Kerblings, Doorlights, Lampmates,
  Kindlings, Sparkadee, Lumaroo, Velvetbell, Matchlights, Everlits, Keylings, Glasskite, Umbrellas, Halo Picnic, Seventh Stair, Lumivee.
- Os 12 títulos de música do pré-debut também foram buscados, uma vez cada. Nenhum título igual apareceu nos resultados.

## 9. Pacote 5 · A história e a avaliação final

Regras e divisão do trabalho: `pacote-5.md`. Teste: `node --test tests/monster-stage-content-p5.test.mjs`.

**As cenas valem em qualquer save.** O grupo pode ter nome ou não, a música pode estar em qualquer ponto, os quartos podem estar novos e
pode não haver professor. Então:

- Professor só fala nas noites de avaliação e depois de um adiamento, como banca fixa. Fora disso, quem fala é trainee, Han Seol ou visita.
  A exceção é `teacherOffer`, com o nome de quem foi contratado. O mesmo vale para os eventos (menos `impression`) e para as notícias.
- Ninguém diz o nome do grupo, nem que ele não existe. “Nossa música” só aparece em `noctyra`.
- Nenhuma fala conta quantas trainees há. O texto cita o mês e evita “hoje é dia tal”, porque uma cena pode esperar um ou dois dias.
- `lineupFear`: o medo é de não ser boa o bastante para ser uma das sete. Assim serve também para uma casa com menos de sete.

**`noctyra`**

| Música | O que a Vanta leva | Cobrir o valor | Ceder |
|---|---|---|---|
| `none` | A vaga guardada na mixagem | +3 fama, gravação 5 dias mais curta, −₩15 mi | 20% mais barata, 14 dias a mais |
| `recording` | O horário da mixagem | +3 fama, data mantida, −₩15 mi | +4 pontos no lançamento, 14 dias de atraso |
| `out` | A sessão ao vivo | +3 fama, +10 expectativa, −₩15 mi | +5 harmonia, −5 expectativa |

Os números vêm de `NOCTYRA_BY_SONG` e os lugares de `NOCTYRA_BG`. O teste compara cada número com o botão.

**Lugares.** `bg` tem um lugar por fala e `bgAfter` um por escolha. `sceneBackdrop(id, fala, escolha, música)` resolve os dois. `office` é o
prédio da Vanta: o nosso escritório é `agency`.

**Avaliação final** (`content/p5-copy.ts`)

| O quê | Quantidade | Como usar |
|---|---|---|
| Comentário da banca | 6 por faixa, por tipo de apresentação, na voz de quem julga | `finalComment(locale, entrada, nome)`; `FINAL_COMMENTS` = 6 |
| Han Seol sobre a escalação | 3 por caso | `lineupLine(locale, caso, n)` |
| Posição contra a sugestão | 1 por posição | `lineup.against[posição]`, com `{n}` |
| Dicas da última semana | 7, uma por dia | `finalTip(locale, dias)`, só com as quatro metas cumpridas |
| Meta que falta | 1 por meta | `goals.missing[meta](quantas)` |
| Cartaz | quem apresenta, título e legenda | `done.poster` |

A faixa do comentário sai da nota em letra (`finalBand`): A ou mais, B, e C para baixo. Assim o texto nunca discorda da letra.

**Celular e álbum**

- `finalSoon` (8 mensagens), `finalPassed` (6), `finalPostponed` (5) e `reserve` (6). Três conversas de grupo para cada um dos três primeiros.
- `finalPassed` é escrita por uma das sete. `reserve`, por quem não está entre elas. `finalPostponed` não diz o motivo.
- `reserve` é calorosa: ela continua treinando, tem lugar na mesa e já pensa no próximo grupo. Nada de culpa.
- Conversa de todo dia: 8 textos que voltam. Os dois de calor usam o gatilho `rain`, que só acontece em julho.
- As fotos `blossoms`, `fair` e `radio` são do primeiro botão da cena (sair, subir no palco, cantar no rádio). `finalNight` vale com qualquer nota.
