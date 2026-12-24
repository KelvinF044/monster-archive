# Monster Stage · Fase 2 · Textos

Mapa dos textos da Fase 2. Regras e divisão do trabalho: `fase-2-pacote-1.md`, `fase-2-pacote-2.md` e `fase-2-pacote-3.md`. Fase 1: `enredo-fase-1.md`. Tudo existe em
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

## 9. Para o pacote 4 e depois

- **Promoção e encontro com o fã-clube:** `result.next` e `phase2.soon` dizem que chegam em outra atualização. Rever quando chegarem.
- **Compositores e diretora:** têm voz para voltar em comeback. Faltam retratos.
- **Reserva:** ninguém da reserva fala do single ou do MV em mensagem particular. Vale um gatilho próprio.
