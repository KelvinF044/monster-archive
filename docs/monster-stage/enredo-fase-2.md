# Monster Stage · Fase 2 · Textos

Mapa dos textos da Fase 2. Regras e divisão do trabalho: `fase-2-pacote-1.md` a `fase-2-pacote-5.md`. Fase 1: `enredo-fase-1.md`. Tudo existe em
português e em inglês, cada um escrito para si.

## 1. Onde mora cada texto

| Arquivo | O que tem | Como usar |
|---|---|---|
| `content/debut-copy.ts` | Sala, conceitos, compositores, partes, orçamento, ensaio | `getDebutCopy(locale)` |
| `content/debut-songs.ts` | 15 músicas (5 conceitos x 3 estilos) | `singleSheet(locale, conceito, estilo)` |
| `content/debut-news.ts` | Avisos do dia e diário de bordo, 22 chaves (7 do pacote 2, 8 do pacote 3); o que se repete tem 2 ou mais versões | `debutText(locale, linha, money)` |
| `content/mv-copy.ts` | MV: diretora, lugares, câmeras, momentos, orçamento, estreia, parede | `getMvCopy(locale)` |
| `content/teaser-copy.ts` | Contagem: sete teasers, Han Seol, curiosidade | `getTeaserCopy(locale)` e `teaserCaption(locale, teaser, conceito, semente)` |
| `content/launch-copy.ts` | Noite do debut, comentários, apelidos, trabalhos solo, metas da Fase 2, avaliação das reservas | `getLaunchCopy(locale)`, `launchComments(locale, jogo)`, `hypeName(locale, jogo)`, `debutBand(nota)` |
| `content/fan-wall.ts` | Mural dos fãs e por que gostam de cada uma | `getWallCopy(locale)`, `postText(locale, recado)`, `whyFans(locale, jogo, id)` |
| `content/messages.ts` | `concept` (11, sendo 1 por conceito), `killingPart`, `shortPart`, `starShare`, `singleReady`, `rehearsal` (6 cada); pacote 2: `mvShoot`, `mvScene`, `mvReady` (6 cada), `teaserOut` (7); pacote 3: `debutEve`, `released`, `firstStage`, `solo` (7 cada), `favourite` (6) | gatilho no `phone.ts` |
| `content/group-chats.ts` | `conceptGroup`, `singleReadyGroup`, `rehearsalGroup`; pacote 2: `mvShootGroup`, `mvReadyGroup`, `teaserGroup` (4 cada); pacote 3: `debutEveGroup`, `releasedGroup`, `firstStageGroup`, `wallGroup` (4 cada) | gatilho no `phone.ts` |
| `content/memories-copy.ts` | Fotos `concept`, `firstRehearsal`, `mvSet`, `countdown`, `midnight` e `firstStage` | `getMemoryText(locale, id, vars)` |
| `content/guide-copy.ts` | Assuntos `debutRoom`, `parts`, `rehearsal`, `mv`, `countdown`, `debutNight`, `fans`, `solo` e `momentum` | `getGuideCopy(locale)` |
| `tutorial-copy.ts` | Dicas `debut`, `debutNight`, `fans` e `phone` | `hints.debut` |

## 2. Compositores

Três adultos fictícios. A cara, a idade e a vida deles não entram no texto; o jeito de falar, sim.

| Nome | Estilo | Jeito | Hábito | Como fala |
|---|---|---|---|---|
| Ban Sunok | Balada | Escreve a lápis, na janela, e no dia seguinte apaga metade das notas | Apaga a luz antes de tocar a demo | Baixo e curto. Trata música como visita: ela acorda, espera, volta para o envelope |
| Ma Dori | Dance | Conta tudo até oito: degrau, gole de chá, fila de banco | Testa o refrão dançando na fila da padaria | Rápido, com maiúsculas, e a contagem no meio da frase |
| Bong Taeri | Hip-hop | Anda com um gravador e faz bateria com barulho de porta | Pergunta “ouviu isso?” e grava antes da resposta | Seco. Frase curta, cara séria, piada escondida |

`composers[estilo].says` tem três falas para cada momento: `played` (a demo toca), `chosen` (foi a escolhida) e `passed` (foi outra).
Quem não é escolhido nunca fica triste nem cobra.

## 3. Conceitos

A roupa descrita é a da imagem. Os dois atributos citados em `fans` vêm de `CONCEPT_ATTRS`: se mudarem lá, muda o texto.

| Conceito | Frase | Atributos |
|---|---|---|
| Elegante | Queixo alto, passo firme e nenhuma pressa. | Visual e vocal |
| Rebelde | Ninguém pediu licença. Ninguém vai pedir desculpa. | Rap e carisma |
| Colorido | Três cores por pessoa e volume no máximo. | Variedades e dança |
| Retrô | Um globo de espelho e saudade emprestada. | Dança e vocal |
| Sonhador | Cabeça na nuvem, dois pés na marca do chão. | Vocal e carisma |

## 4. As quinze músicas

| Conceito | Balada | Dance | Hip-hop |
|---|---|---|---|
| Elegante | Silver Button | Curtsy | Politely |
| Rebelde | Scuff Marks | Past Eleven | Fuse Box |
| Colorido | Leftover Confetti | Odd Socks | Extra Sprinkles |
| Retrô | Kitchen Tape | Roller Rink Rules | Boombox Breakfast |
| Sonhador | Thirty-Two Stairs | Sleepwalk Parade | Cloud Rent |

| Título | Do que fala | Killing part (PT / EN) |
|---|---|---|
| Silver Button | A mão que treme no camarim e a amiga que fecha o botão | Eu tremo, mas em linha reta. / I'm shaking. Look how straight I stand. |
| Curtsy | Uma reverência de quem varreu o próprio palco | Eu me curvo. Não me dobro. / I bow. I don't bend. |
| Politely | Ouvir “não” com educação e entrar mesmo assim | Licença. Esse palco é meu. Obrigada. / Pardon me. That's my stage. Thank you. |
| Scuff Marks | As marcas de tênis no chão da sala | Pergunta pro chão quem eu sou. / Ask the floor who I am. |
| Past Eleven | Descer para ensaiar depois da hora de apagar a luz | Apaga a luz. Eu continuo acesa. / Lights out. I'm still on. |
| Fuse Box | O prédio velho que não aguenta o volume | Eu não uso tomada. Eu sou a tomada. / Don't plug me in. I'm the outlet. |
| Leftover Confetti | O brilho que sobra depois da festa | Acabou. Por que ainda tá brilhando? / It's over. So why is it still shining? |
| Odd Socks | Sete diferentes no mesmo passo | Combinar é pra cortina. / Matching is for curtains. |
| Extra Sprinkles | O pedido simples que não continua simples | Simples? Não temos. Acabou. / Plain? Sorry. We're all out. |
| Kitchen Tape | A fita com o barulho da cozinha de casa | Volta um pouco. Eu tô chegando. / Go back a little. I'm almost there. |
| Roller Rink Rules | Regras de quem não sabe frear | Freio? Que freio? / Brakes? What brakes? |
| Boombox Breakfast | O ensaio das seis da manhã | Primeiro o pão. Depois o mundo. / First the bread. Then the world. |
| Thirty-Two Stairs | A escada do prédio, a mesma desde a Fase 0 | Trinta e três. Eu tô voando. / Thirty-three. I'm flying. |
| Sleepwalk Parade | A rua inteira dançando de pijama | Shh. Eu danço melhor dormindo. / Shh. I dance better asleep. |
| Cloud Rent | Pagar o aluguel do sonho em ensaio | Eu não caí do céu. Eu moro lá. / I didn't fall from the sky. I live there. |

**Formato.** Linhas por parte: 1, 2, 4, 1, 3, 2, 1, até 42 letras cada. O rap rima em pares e o refrão em pelo menos duas linhas. No refrão
em português, o título fica em inglês, como no K-pop. A killing part tem de fazer sentido sozinha.

**Busca dos títulos.** Em 23/12/2026 cada título foi buscado na web junto com “K-pop” e “song”. Nenhum resultado trazia uma música com o
mesmo título. A busca mostra só títulos e endereços e não garante a frase exata: ela diminui o risco, mas não prova que o título é livre.
`Curtsy` e `Politely` são palavras únicas, então são os dois menos certos (foram buscados duas vezes). Parecidos que apareceram, com outro
título: “Stairs” (Lee Jin Ah e Stella Jang), “Rolla Skates” (Jo Yuri), “Roller Rink”, “Confetti” (MISAMO), “Parade” (Red Velvet e Stray
Kids), “Kitchen”. “Rewind Me Home” foi trocado por `Kitchen Tape` porque há muitas músicas de K-pop chamadas “Rewind”. Os nomes dos três
compositores também foram buscados, sem achar ninguém da música com o mesmo nome.

## 5. Regras de tom da Fase 2

- As sete são “integrantes” (EN “members”). Quem ficou na reserva continua “trainee”. Em português o jogador não tem gênero.
- O medo agora é outro: não é mais “será que eu entro?”, é “será que a gente consegue?”. A graça vem de coisas pequenas: a louça, a meia, o
  micro-ondas, a parede.
- Ninguém reclama da divisão das vozes nem culpa outra integrante. Quem canta menos quer mais na próxima; quem canta mais divide.
- Nenhum texto diz o nome do grupo, do fã-clube, de uma integrante ou da música. Nada de amor romântico nas letras.
- Mensagem particular é sempre de uma das sete. No grupo qualquer uma fala, até da reserva: por isso ninguém diz “eu cantei”.
- Só as mensagens com `when: { concept }` dizem qual é o conceito. As gerais servem para qualquer um.
- `rehearsal` e `rehearsalGroup` valem com qualquer nota e em ensaio que conta ou não.
- Nenhum texto diz por que a data mudou: pode ser o single ou o palco.
- Números de harmonia, Expectativa e energia vêm de `debut.ts` (`SHARE_HARMONY`, `REHEARSAL`). Não escrever à mão.
- Voltam da Fase 0 e 1: os trinta e dois degraus, a luz às onze, a padaria, a caixa de som Dolores (sempre explicada) e a planta do escritório.

## 6. Pacote 2: o MV

**A diretora.** Tak Nari, adulta, fictícia. O sobrenome é o barulho da claquete. A idade, a cara e a vida dela não entram no texto.

| | |
|---|---|
| Jeito | Narra a própria vida como roteiro: lugar, hora, o que acontece, corta |
| Hábito | Olha tudo por um canudo de papelão. Se baixar, é porque gostou |
| Como fala | Frases curtas de roteiro (“Interior. Dia.”). Nunca dá bronca: tomada perdida é figurante |

São 4 falas para cada momento: `plan` (escolher as cenas), `rolling` (gravando), `perfect`, `good`, `miss` (a tomada), `edit` (montagem) e
`sent` (foi para a edição). Nas mensagens das integrantes ela é só “a diretora”.

**Busca do nome.** Em 23/12/2026, “Tak Nari” foi buscado duas vezes na web, em inglês e em coreano, junto com direção e clipe. Não apareceu
ninguém com esse nome. A busca diminui o risco, mas não prova que o nome é livre.

| Lugar | PT | EN | O que a frase mostra |
|---|---|---|---|
| `ballroom` | Salão ao luar | Moonlit ballroom | Lustre, janelas, chão de espelho |
| `warehouse` | Galpão vermelho | Red warehouse | Ventilador que fatia a luz, andaime |
| `laundry` | Lavanderia | Bubble laundromat | Máquinas coloridas, bolhas |
| `rink` | Pista de patins | Roller rink | Globo de espelhos, sol listrado na parede |
| `clouds` | Lua de papel | Paper moon | Estrelas no fio, nuvens, escadinha |
| `rooftop` | Terraço com neve | Snowy rooftop | Neve sem pegadas, luzinhas, cidade acesa |
| `platform` | Plataforma vazia | Empty platform | Trem de porta aberta e luz quente |
| `arcade` | Fliperama | Game arcade | Telas acesas, máquinas de garra |

- Aproximar acalma, acompanhar mantém e girar dá energia (`CAMERA_ENERGY`). Abertura pede cena viva; refrão e final, o máximo; ponte, calma
  (`MOMENT_ENERGY`). Se a regra mudar, mudam `cameras`, `moments`, `director.edit` e o guia.
- As falas da estreia são da Han Seol e valem para quaisquer quatro lugares. A nota baixa guarda carinho, nunca pena.
- O último cartão diz “Um MV de” e, depois, o nome do grupo. Não leva o nome de quem joga.

## 7. Pacote 2: a contagem

**A curva, em palavras simples.** Mostrar um pouco mais a cada vez faz a curiosidade subir. Mostrar tudo cedo gasta a surpresa. Lugar vazio
esfria, mas só depois do primeiro teaser colocado. Isso está na dica da tela, na Han Seol (`mentor`) e no guia. `flat` diz só “Curiosidade
parada”, porque vale para quem mostrou menos e para quem mostrou demais de uma vez.

| Teaser | A graça |
|---|---|
| Silhueta | Contar até sete, várias vezes |
| Recado | O papel, o rabisco, a geladeira |
| Bastidor | Cabo, tripé e pista que não é pista |
| Trecho | Acaba antes de a pessoa se sentar |
| Retratos | Molduras, costura, luz de sábado |
| Dança | A cozinha perde um copo |
| Capa | A parede e a estante |

- `caption` tem 3 versões que servem para qualquer conceito. `mood` tem mais uma por conceito: usa a roupa e o clima dele, sem dizer o nome.
- `comments` são de fãs sem nome e sem arroba. Falam de música, roupa, luz, cena e mistério. Nunca de corpo, rosto, idade ou vida particular.
  Cada teaser tem pelo menos uma voz mais velha, com maiúscula e ponto final.
- Nenhum texto diz qual teaser veio antes, quantos faltam ou se a pessoa acertou a teoria.
- O recado é descrito só como “escrito à mão”: nenhum texto fala de assinatura, cor da tinta ou do que está escrito.

## 8. Pacote 3: a noite do debut

**A regra que manda.** Todo texto faz sentido para quem só vê aquela tela: o que aconteceu, o que a pessoa sente ou pergunta, e respostas que
respondem de verdade. Sem enigma, sem frase poética solta, sem objeto que pensa. A graça vem depois da clareza.

**Celular.** Sai uma conversa por dia e uma mensagem pode esperar três dias. Por isso nenhuma fala de `debutEve`, `released` ou dos grupos
delas diz “hoje”, “amanhã” ou a hora. Cada mensagem diz na primeira ou na segunda fala de que assunto se trata (o debut, o single, o palco).
Só dá para responder a última mensagem: a dica `phone` e o guia agora dizem isso.

**Han Seol.** Ela debutou uma vez, com o Moonveil, e já esqueceu a letra ao vivo. Conta isso sem rodeio. Nota baixa ainda é uma primeira
noite linda.

**Comentários da noite (`launchComments`).** De 11 a 17, sempre os mesmos para o mesmo save. Cada um sai de um fato: conceito, título, killing
part, partes, uma cena do MV, um teaser que saiu, o lado B, a faixa da nota. São de antes do primeiro palco: ninguém fala dele como passado.
Só dizem que alguém está sozinha na cena quando o elenco da cena é de uma pessoa.

**Mural (`postText`).** `love` elogia e `note` pede. O pedido é sobre a música, o MV, os teasers ou o palco, nunca sobre a pessoa. Texto que
precisa de um dado que o recado não trouxe fica de fora; todo assunto tem textos que não precisam de nada. Quem assina são 38 apelidos
inventados por idioma.

**Uma resposta.** `gives(e)` e `costs(e)` recebem o resultado inteiro de `replyEffects()` e cada um escreve só o seu lado. Os números nunca
são escritos à mão.

**Expectativa e Embalo.** Antes do primeiro palco a barra se chama Expectativa (EN Hype); depois, Embalo (EN Momentum). Usar `hypeName`.

| Trabalho solo | PT | EN |
|---|---|---|
| `magazine` | Revista Nabiran | Nabiran Magazine |
| `commercial` | Chá Sollami | Sollami Tea |
| `variety` | Quarto Andar, Sem Elevador | Fourth Floor, No Elevator |
| `ost` | Último Ônibus para Mapo | Last Bus to Mapo |
| `host` | Sábado às Seis e Dez | Saturday at Ten Past Six |

**Busca dos nomes.** Em 24/12/2026, “Nabiran” e “Sollami” foram buscados em inglês e em coreano; os três programas, em inglês (o último só como
“Ten Past Six”). Nenhum resultado tinha o mesmo nome. Os nomes em português e os apelidos não foram buscados. A busca diminui o risco, mas não
prova que o nome é livre. “The Borrowed Umbrella” foi descartado por lembrar uma série que existe.

## 9. Pacote 4: as semanas de promoção

**Onde mora.** Tudo o que é da agenda, dos programas, da pose, do placar e dos autógrafos está em `content/promo-copy.ts`
(`getPromoCopy(locale)`). O resto entrou nos arquivos de sempre:

| O que | Onde |
|---|---|
| 8 avisos e linhas do diário (`eventPromoWeek` a `logPromoWeek`) | `content/debut-news.ts` (`show` sai como nome, `place` como “2º” ou “2nd”) |
| Mural: `show`, `trophy`, `pose`, `signing` (7 de carinho e 3 ou 4 pedidos cada), mais uma frase por programa, por expressão e para 8 cartas | `content/fan-wall.ts` |
| `firstShow`, `trophy`, `pose`, `signing`, `backup` (6 cada) | `content/messages.ts` |
| `showGroup`, `trophyGroup`, `noctyraDebutGroup`, `weekGroup` (4 cada) | `content/group-chats.ts` |
| Fotos `firstShow`, `trophy`, `signing` | `content/memories-copy.ts` |
| Assuntos `promo`, `shows`, `finalPose`, `signing`, `rivals` | `content/guide-copy.ts` (números de `guideVars`) |
| Dicas `promo`, `show`, `signing` | `tutorial-copy.ts` |
| Faixa de 7 dias e botão da estrada | `hud/hud-copy.ts` (`days`, `agenda`, `agendaNew`) |

**Funções.** `agendaMentor(locale, jogo)` escolhe a fala da Han Seol pela semana (`weekMood`: primeira, cansadas, convite de domingo, Embalo
baixo, perto das 8, extra, depois de uma vitória, normal, terminou). `showMentor` faz o mesmo nos bastidores. `signingText(locale, jogo,
carta, quem)` devolve a carta com o fato já escrito. `herWords(locale, jogo, vez, combinou)` é o que ela conta depois de responder.

**Programas** (o mesmo nome nos dois idiomas).

| Dia | Nome | O que olha |
|---|---|---|
| Terça | Lantern Vote | Fãs e Embalo |
| Quinta | Replay Box | Single e MV |
| Sexta | Red Brick Live | Treino e palco |
| Domingo | Sunday Stairs | Um pouco de tudo |

**Quem mais canta.** Sempre bons no que fazem e gentis nos bastidores. Nenhum texto diz “último lugar” nem que alguém perdeu.

| Id | Nome | O que é | Por que é bom |
|---|---|---|---|
| `noctyra` | NOCTYRA | Grupo da Vanta, cinco integrantes | Dançam como se fossem uma só |
| `act1` | SIXLANE | Seis rapazes | Saltam alto e caem juntos |
| `act2` | Noh Dallae | Cantora solo | Baladas que calam a plateia |
| `act3` | Slow Elevator | Banda de quatro | Tocam tudo ao vivo |
| `act4` | Paper Comet | Quatro meninas | Música alegre que todo mundo canta |
| `act5` | Pyo Sanho | Cantor de trot | Conversa com cada fileira |

**Busca dos nomes.** Em 24/12/2026 cada nome foi buscado na web entre aspas, junto com “K-pop” e o que ele é (programa, grupo, banda, cantor).
Nenhum resultado trouxe um programa, grupo ou artista com o mesmo nome. `NOCTYRA` foi conferido de novo: nada. A busca mostra títulos e endereços:
diminui o risco, mas não prova que o nome é livre. Descartados:

- “Byeolha”: existe uma cantora com esse nome.
- “Nam Dori”: existe um cantor chamado dori.
- “Geum Sanho”: sobrenome raro, igual ao de uma cantora de trot conhecida (Geum Jandi).
- “Two Umbrellas”: lembra uma dupla real que cantou “Umbrella”.
- “Rooftop Laundry”: perto de Rooftop Moonlight, uma dupla real.
- “Tangerine Parade”: existe uma banda Tangerine.
- “Replay Thursday”: difícil de falar em português, e “Replay” sozinho é nome de um programa real. `Replay Box` é o menos distante dos quatro.

A livraria dos autógrafos não tem nome.

**Autógrafos.** São 22 cartas. Cada uma diz quem é o fã, o que pede, uma resposta para cada tom e um agradecimento para a resposta que
combina e outro para a que não combina. O agradecimento serve para qualquer uma das quatro respostas: quem mudar uma resposta confere os dois.
`CARD_NEEDS` diz quais lembram um fato do save: `set`, `concept`, `teaser`, `part`, `street` e `show`. Sem o fato, a carta não sai
(`cardFits` em `promo.ts`; o teste confere que os dois concordam). Ninguém pede contato, presente ou segredo.

**O celular.** Toda conversa que se pode responder termina com uma pergunta (o teste confere). `firstShow` vale na véspera ou no dia. Só
`trophy` diz que o grupo ganhou. `backup` é a única mensagem escrita por uma trainee da reserva sobre o palco das sete.

## 10. Pacote 5: a história e o encontro com o fã-clube

**Onde mora.**

| O que | Onde |
|---|---|
| 15 cenas com data | `content/phase2-scenes.ts` (`getPhase2Scenes`; efeitos em `PHASE2_SCENES`) |
| 11 notícias do BABYMONSTER, de 27/11/2023 a 01/04/2024 | `content/bm-news.ts` |
| 10 eventos do dia a dia, 5 continuações por escolha | `content/phase2-events.ts`, ligado em `content/event-text.ts` |
| Planejar o encontro, a tarde, o resultado e o fim da Fase | `content/meeting-copy.ts` (`getMeetingCopy`) |
| Perguntas dos fãs e carta | `quizText(locale, jogo, pergunta)` e `letterText(locale, jogo)`, no mesmo arquivo |
| `meetingEve`, `meetingAfter`, `snowShoot`, `reservePromise`, `phase2Done` (6 cada) | `content/messages.ts` |
| `christmasGroup`, `seollalGroup`, `meetingGroup`, `phase2Group` (4 cada) | `content/group-chats.ts` |
| Mural: `meeting` e `letter` (7 de carinho e 3 pedidos cada) | `content/fan-wall.ts` |
| 7 avisos e linhas do diário (`eventMeetingOpen` a `logPhase2Done`) | `content/debut-news.ts` (`people` sai com ponto ou vírgula) |
| 8 fotos (`secretFriend` a `officialPhoto`) | `content/memories-copy.ts` |
| Assuntos `meeting` e `story2` | `content/guide-copy.ts` (números de `guideVars`) |
| Linhas do cartão de metas e do relógio | `hud/meeting-text.ts` (Programação); `phase2.soon` e `phase2.later` dizem a mesma regra |

**Decisões das cenas.**

- **O contrato.** A distribuidora fica com metade das vendas nos 6 primeiros meses de vendas, contados do lançamento. A representante diz o que
  acontece se vender pouco (nada a devolver), e a Han Seol diz que recusar rende mais se o single vender bem. Nenhuma resposta é a errada.
- **Natal.** Presentes feitos à mão. O cachecol de três pontas aparece nas duas escolhas, por isso a foto e a conversa do grupo podem falar dele.
- **1º de janeiro.** A cena só lembra a frase da Han Seol do ano anterior, porque subir a colina em 2023 era uma escolha. O céu clareia, sem sol com raios.
- **Seollal** (10/02/2024): tteokguk, chamada de vídeo e yut, conferidos em v.daum.net, na VisitKorea e no Smithsonian Folklife. Ficou de fora a ideia de
  ficar um ano mais velha a cada tigela: o jogo não fala de idade.
- **NOCTYRA no corredor.** A líder não tem nome, só “Líder da NOCTYRA”. São nervosas, gentis e fãs da nossa música.
- **A primeira fã.** Ouvia da calçada, porque o palco de rua pode não ter acontecido neste save. O cartaz diz “VOCÊS VÃO LONGE.”.
- **Um ano e meio.** Ninguém falta na foto. A escolha do mini álbum abre a Fase 3 sem prometer data.

**A carta.** Cinco ou seis parágrafos curtos, na voz de quem o jogador escolheu. Mudam com a personalidade: o começo (as três cartas), as lembranças
(`road`) e o sonho (`next`). Fatos usados: nome do fã-clube, nome do single e data do debut, mês em que ela chegou, país, palco de rua,
troféu (nenhum, um ou mais), a frase da killing part e quem canta. Um fato que não existe tem uma frase própria no lugar.

**As perguntas.** Uma frase para cada tipo de fato, sem nome de integrante. A de personalidade usa a mesma palavra da ficha e um exemplo de casa.

**O resultado.** `low` diz o que foi bom naquela tarde. Nenhuma linha diz que foi ruim.

**Notícias** (abertas e lidas uma por uma em 25/12/2026; algumas em cópia guardada pelo buscador).

| Data | O que | Fonte | Segunda fonte |
|---|---|---|---|
| 27/11/2023 | “BATTER UP” sai | Soompi 1628534 | |
| 28/11/2023 | 22,59 milhões em um dia | YG 186031 | |
| 06/12/2023 | Entra na Billboard Global 200, em 101º | YG 186254 | |
| 15/12/2023 | 100 milhões de visualizações | YG 186398 | Soompi 1631905 |
| 01/01/2024 | Planos de 2024 | YG 186582 | Soompi 1634498 |
| 20/01/2024 | 200 milhões (atingidos no dia 19, às 23h23 na Coreia) | Soompi 1638224 | Asia Business Daily |
| 25/01/2024 | As sete vão gravar versões novas | Soompi 1639057 | Inquirer 538642 |
| 01/02/2024 | “Stuck In The Middle” | Soompi 1640281 | |
| 28/02/2024 | Nome e data do mini álbum | Soompi 1645340 | |
| 18/03/2024 | Turnê de encontros com fãs em cinco cidades | YG 187477 | YG 187505 |
| 01/04/2024 | “BABYMONS7ER” sai, com “SHEESH” | YG 187834 | Soompi 1652218 |

Ficaram de fora: quantas estrearam em novembro, o motivo, qualquer coisa de saúde, e a lista de faixas (18/03), porque é do mesmo dia da turnê.
O título da matéria de 25/01 na fonte fala do assunto que o jogo não comenta; o texto do jogo não.

**Nomes novos.** `Moraebi` (distribuidora) e `Eom Sora` (representante) foram buscados na web em 25/12/2026, em inglês, e Moraebi também em coreano: nada igual
apareceu. A busca mostra títulos: diminui o risco, mas não prova que o nome é livre. “Yeoul” para a líder da NOCTYRA foi descartado: existe uma artista de
nome parecido.

**O celular.** Tudo acontece uma vez por save e pode chegar alguns dias depois: nenhum texto diz hoje, ontem ou amanhã. `christmasGroup` e `seollalGroup` valem
para as duas escolhas da cena. O teste `monster-stage-content-f2p5.test.mjs` confere tamanhos, números dos botões, perguntas no fim e as cartas de
todas as personalidades, países e músicas.

## 11. Para a Fase 3 e depois

- **Mini álbum:** o convite já foi feito em `yearHalf`. `phase2Done` e `phase2Group` brincam com o nome dele, mas nenhum foi escolhido.
- **Compositores e diretora:** têm voz para voltar em comeback.
- **Os outros artistas:** têm um cumprimento (`hello`) e um elogio (`cheers`). Só a NOCTYRA apareceu em uma cena até agora.
- **A primeira fã** só aparece para quem não ganhou troféu. Pode voltar para todo mundo.
