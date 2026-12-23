# Monster Stage · Fase 2 · Textos

Mapa dos textos da Fase 2. Regras e divisão do trabalho do pacote 1: `fase-2-pacote-1.md`. Fase 1: `enredo-fase-1.md`. Tudo existe em
português e em inglês, cada um escrito para si.

## 1. Onde mora cada texto

| Arquivo | O que tem | Como usar |
|---|---|---|
| `content/debut-copy.ts` | Sala, conceitos, compositores, partes, orçamento, ensaio | `getDebutCopy(locale)` |
| `content/debut-songs.ts` | 15 músicas (5 conceitos x 3 estilos) | `singleSheet(locale, conceito, estilo)` |
| `content/debut-news.ts` | Avisos do dia e diário de bordo, 7 chaves; ensaio e data têm 3 versões | `debutText(locale, linha, money)` |
| `content/messages.ts` | `concept` (11, sendo 1 por conceito), `killingPart`, `shortPart`, `starShare`, `singleReady`, `rehearsal` (6 cada) | gatilho no `phone.ts` |
| `content/group-chats.ts` | `conceptGroup`, `singleReadyGroup`, `rehearsalGroup` (4 cada) | gatilho no `phone.ts` |
| `content/memories-copy.ts` | Fotos `concept` e `firstRehearsal` | `getMemoryText(locale, id, vars)` |
| `content/guide-copy.ts` | Assuntos `debutRoom`, `parts`, `rehearsal` | `getGuideCopy(locale)` |
| `tutorial-copy.ts` | Dica `debut` | `hints.debut` |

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
- Nenhum texto diz por que a data mudou: pode ser o single ou o palco. O guia avisa que o MV ainda está a caminho.
- Números de harmonia, Expectativa e energia vêm de `debut.ts` (`SHARE_HARMONY`, `REHEARSAL`). Não escrever à mão.
- Voltam da Fase 0 e 1: os trinta e dois degraus, a luz às onze, a padaria, a caixa de som Dolores (sempre explicada) e a planta do escritório.

## 6. Para os próximos pacotes

- **MV:** a peça `video` diz “A câmera está a caminho” e o guia também. Trocar os dois quando ela abrir. Cada conceito já tem um lugar natural para o
  clipe: salão com vassoura, sala à meia-noite, padaria, pista de patins, escada.
- **Noite do debut:** avisos e guia falam só em “outra noite”. Quando `LAUNCH_BUILT` virar verdadeiro, rever `eventDebutMoved`, `room.moved` e
  o guia, e escrever a versão para o dia zero (`debutIn(0)` já diz “É hoje”).
- **Popularidade:** `star` já é contado como destaque. Falta dizer na tela o que ele muda, quando mudar alguma coisa.
- **Compositores:** têm voz para voltar em comeback. Faltam retratos.
- **Reserva:** ninguém da reserva fala do single em mensagem particular. Vale um gatilho próprio.
