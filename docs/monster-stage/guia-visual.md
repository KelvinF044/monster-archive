# Monster Stage · Guia de movimento e visual (Etapa R)

Referência curta para quem mexe na interface e nas cenas do jogo. Valores em código:
`src/app/games/monster-stage/motion-tokens.ts` (TS) e variáveis `--ms-*` em `game.css` (CSS).
Comparação visual: `/games/monster-stage/lab` (fora de produção).

## 1. Paleta usada hoje (lida do código)

| Papel | Cor | Onde |
| --- | --- | --- |
| Fundo do jogo | `#0b0814` + brilho radial violeta (`rgba(139,92,246,.22)`) e rosa (`rgba(255,46,136,.12)`) | `game.tsx` raiz |
| Painel / modal | `#100b1c` (90%), `#15101f`, `#160f26` (balões do tutorial) | painel, proposta, tutorial |
| Prédio | `#120c24` base, paredes `#4a3b63`, moldura `#6b5a86`, placa `#3b2d55 → #2b2140` | `building.tsx` |
| Ação principal | violet-600 `#7c3aed` (hover violet-500) | botões, aba ativa, velocidade |
| Títulos | violet-200 / violet-100 | `font-display` |
| Destaque / seleção | hot `#ff2e88`, hot-soft `#ff7ab8` | cartão escolhido, rótulos, ícones de recurso |
| Dinheiro, metas semanais, rank S | amber-200/300/400 | Trabalhos, Objetivos |
| Energia / concluído | emerald-400/500 | barras, check |
| Humor | sky-400 | barra |
| Alerta | red-300/400, orange-300/400 | caixa negativo, cansada, humor baixo |
| Degradês | atributos `violet-500 → #ff7ab8`; dia `amber-300 → #ff7ab8`; proposta `#ff2e88 → violet-600` | barras e cabeçalhos |
| Ranks | D zinc-700 · C sky-700 · B emerald-600 · A violet-600 · S amber-400 · SS `#ff2e88 → amber-300` | `RANK_STYLE` |

Proposta de cor por recurso (barra nova): caixa âmbar, fama violeta, fãs rosa, integrantes azul-céu.

## 2. Tipografia

- **Anton** (`font-display`, um peso só, nunca negrito falso): títulos, placa do prédio, nota do showcase.
- **Geist Sans** (`font-sans`): todo o resto. **Noto Sans KR** cobre Hangul.
- Números sempre com `tabular-nums` (não "pulam" quando contam).
- No PC a fonte raiz escala de 14 a 24 px com a janela (`useFitRootFont`); no celular fica 16 px.
- Problema atual: muito texto de 10 a 11 px (`text-[0.62rem]` a `text-[0.7rem]`). Regra nova no celular: **texto mínimo 12 px, números importantes 14 a 16 px**.

## 3. Durações e curvas

| Token | Valor | Uso |
| --- | --- | --- |
| `tap` | 120 ms | resposta ao toque (escala 0,97 já global) |
| `ui` | 200 ms | chips, pílula da aba, troca de estado |
| `panel` | 280 ms | cartão abrindo, troca de painel, modal entrando |
| `exit` | 180 ms | tudo que sai (sempre mais rápido que a entrada) |
| `count` | 600 ms | número contando na barra de recursos |
| cenas GSAP | 1,2 a 3,5 s no total | sempre com toque para pular |

Curvas: entrada `out` = `cubic-bezier(.22,1,.36,1)`; saída `in` = `cubic-bezier(.55,0,1,.45)`;
ida e volta `inOut` = `cubic-bezier(.65,0,.35,1)`; "pop" `back` = `cubic-bezier(.34,1.56,.64,1)`.
Molas Motion: `layout` (420/36, sem quique), `pop` (520/22), `modal` (360/32).
GSAP: `power3.out`, `expo.out` (revelações), `back.out(2)` (carimbos).

## 4. Quem faz o quê

**Motion (`motion/react`)**: interface ligada ao estado do React.
Números da barra de recursos, bolha de ganho, cartões entrando/saindo e abrindo (`AnimatePresence`,
`layout`), pílula da aba que desliza (`layoutId`), troca de painel, modais (proposta, evento, dica,
confirmação), toasts. Usar `LazyMotion` + `domAnimation` + `m.` para o pacote ficar leve, e
`<MotionConfig reducedMotion="user">` na raiz do jogo.

**GSAP (`gsap`, só o núcleo gratuito)**: cenas com sequência e tempo.
Revelação da audição, resultado da avaliação mensal, showcase. Uma `timeline` por cena, criada
dentro de `gsap.context()` num `useLayoutEffect` (ou `useGSAP` se `@gsap/react` for instalado) e
desfeita com `ctx.revert()` ao sair. Toque em qualquer lugar = `timeline.progress(1)` (pular).

**CSS (`game.css`)**: loops ambiente do prédio (pessoas, salas, estação), barra do dia,
faíscas. Continuam em CSS porque são baratos e não dependem de estado. Detalhes na seção 10.

**Canvas 2D (`stage/scene/`)**: só o Palco. Detalhes na seção 9.

Nunca animar o mesmo elemento com Motion e GSAP ao mesmo tempo.

## 5. Regras para celular

1. Animar só `transform` e `opacity`. Nada de `width`, `height`, `top/left`, `box-shadow` ou `filter` em animação (barras crescem com `scaleX` e `transform-origin: left`).
2. Sem `backdrop-blur` em camadas que se movem; preferir fundo sólido com opacidade (a barra de abas proposta não usa desfoque).
3. Partículas: no máximo 12 no celular e 24 no PC (`PARTICLES`).
4. Alvos de toque com 44 px ou mais (botões de atividade e abas propostos têm 44 e 64 px).
5. Barra de abas com `padding-bottom: env(safe-area-inset-bottom)`.
6. Loops só em quem está na tela; cenas pausam com a aba do navegador escondida (`document.hidden`).
7. Testar com CPU 4x mais lenta no DevTools: precisa ficar a 60 fps sem travadas visíveis.
8. `will-change` só durante a animação, nunca fixo.

## 6. `prefers-reduced-motion`

- CSS: todo loop infinito e "pop" vira `animation: none` (já vale para tudo dentro de `.ms-agency`, dança do showcase, pop, faíscas, anel do tutorial e bolha de ganho).
- Motion: `MotionConfig reducedMotion="user"` (tira movimento e escala, mantém opacidade).
- GSAP: `gsap.matchMedia()` com `REDUCED_MOTION_QUERY`; nesse caso a cena vira troca de opacidade de 150 ms e já mostra o resultado final. Sem tremer, sem zoom, sem confete, sem paralaxe.
- Números vão direto ao valor final. Nenhuma informação pode existir só no movimento.

## 7. Animações da Parte 2, por prioridade

| # | Animação | Ferramenta | Prioridade |
| --- | --- | --- | --- |
| 1 | Barra de recursos: número conta até o novo valor + bolha "+2 mi" | Motion | Alta |
| 2 | Barra de abas: pílula desliza entre abas, ícone dá um "pop" | Motion | Alta |
| 3 | Troca de painel entre abas (fade + 8 px) | Motion | Alta |
| 4 | Modais: entram com escala 0,96 → 1 e fundo escurecendo; saem mais rápido | Motion | Alta |
| 5 | Toasts entram de baixo e se reorganizam | Motion | Alta |
| 6 | Revelação da audição: cartões viram um a um, carimbo do rank, brilho em S/SS | GSAP | Alta |
| 7 | Resultado da avaliação: jurados, nota contando, carimbo da nota, ranking se reordena | GSAP | Alta |
| 8 | Showcase: luzes, entrada das integrantes, pontuação, confete conforme a nota | GSAP | Média |
| 9 | Cartão de trainee abre/fecha com altura suave; barra de atributo cresce quando sobe | Motion | Média |
| 10 | Botão de atividade: pílula ativa desliza, ícone pula | Motion | Média |
| 11 | Subida de rank (D → C…): selo brilha | Motion | Média |
| 12 | Troca de fundo nas cenas da história (fade cruzado + paralaxe leve) | CSS/Motion | Baixa |
| 13 | Prédio: sala destravando (cadeado cai), luzes à noite | CSS | Baixa |
| 14 | Hover no PC (cartões levantam 2 px) | CSS | Baixa |

## 8. Ícones

`icons.tsx`: 19 ícones próprios (grade 24, traço 1,75, `currentColor`, `duo` opcional).
Tabelas prontas: `TAB_ICONS`, `ATTR_ICONS`, `ACTIVITY_ICONS`, `RESOURCE_ICONS`.
Abaixo de 20 px usar `duo={false}`. Ícone sozinho num botão precisa de `title` ou `aria-label`.
Sem texto dentro dos desenhos (o ₩ da moeda é traço, não letra).

## 9. O Palco (`stage/scene/`)

Laboratório: `/games/monster-stage/lab/palco-visual` (fora de produção). Endereço para fotos:
`?venue=hall&style=dance&section=chorus&hype=1&cast=7,27,23&bare=1`.

| Arquivo | O que faz |
| --- | --- |
| `StageScene.tsx` | Componente React com as props e o `ref` do contrato. Não redesenha nada pelo React |
| `render.ts` | Laço de animação, câmera, ordem das camadas, luz, partículas, qualidade automática |
| `set.ts` | O cenário de cada lugar, desenhado uma vez: rua, showcase, arena |
| `led.ts` | Telão: lua e seda (balada), túnel de estrelas (dança), blocos e retícula (hip-hop); na killing part, close ao vivo |
| `crowd.ts` | Plateia em silhueta, bastões de luz próprios, celulares, mesas dos investidores |
| `performers.ts` | Integrantes: recorte, luz de contorno, microfone, brilho na roupa, pose por batida |
| `notes.ts` | Notas, anéis e explosão do acerto |
| `palette.ts` · `plan.ts` · `sprites.ts` · `marks.ts` | Cores por estilo · medidas da tela · brilhos prontos · posição do ouvido e da boca em cada retrato |

Ordem das camadas, do fundo para a frente: fundo → telão → treliça e refletores → fachos e fumaça →
integrantes com reflexo no chão → plateia → confete → sombra do terço de baixo (as notas ficam ali).

**Paletas.** Balada: azul noite, lilás, âmbar da lua. Dança: magenta, violeta, ciano. Hip-hop: vermelho,
laranja, verde-limão. A cor do bastão de luz acompanha a paleta, nunca uma cor única (não lembrar grupo real).

**Notas.** Cada faixa tem cor **e** desenho, para quem não distingue as cores: esquerda `#b394ff` ◀,
centro `#ff3d95` ◆, direita `#35d0ff` ▶. A forma diz o tipo: redonda = toque, quadrado arredondado com
cauda = segurar, estrela com chifres dourada = estrela. Contorno escuro sempre, para ler em qualquer fundo.

**Regras de desempenho.**
1. Tudo que não muda é desenhado uma vez (`buildSet`, sprites). Nada de `shadowBlur`, `filter` ou objeto novo por quadro.
2. Densidade de pixels: no máximo 2, e 1,5 em tela pequena. Fachos e fumaça ficam numa tela à parte com cerca de 1/3 do tamanho.
3. O telão é pintado em um quadro e a luz de uma integrante no outro, em rodízio.
4. Se os quadros demoram, a qualidade desce sozinha (4 níveis): só muda tamanho de tela e detalhes, nunca refaz o cenário no meio da música.

**Regras de segurança.** Clarão: no máximo um a cada 0,9 s (o limite seguro é 3 por segundo).
Com `prefers-reduced-motion`: câmera parada, sem clarão, sem tremor, sem confete; só a luz muda, devagar.

**Recortes.** `scripts/monster-stage-cutouts.py` gera os 37 recortes a partir de `faces/`. Retrato novo:
colocar em `faces/`, rodar com `--only f34 --debug /tmp/x`, conferir, e só então `--write`. Depois somar o rosto em
`performers.ts` (`FACES`) e o ouvido e a boca em `marks.ts` (`MICS`).

## 10. O prédio vivo (`building.tsx` e `agency/`)

Laboratório: `/games/monster-stage/lab/palco-visual/agency` (mês, hora, subir rank, terminar trabalho, trocar de sala).

- **Luz do dia (`sky.ts`)**: camadas com `data-sky="sun | dusk | night"`, só opacidade. Uma volta acompanha a barra
  do dia; nas velocidades rápidas uma volta leva mais dias, para nunca girar em menos de 10 s. Pausou o jogo, a luz para onde está.
- **Salas à noite**: `rooms/*-night.webp`, feitas por `scripts/monster-stage-rooms.py` (a pintura original é
  iluminada de novo: luz fria geral mais as lâmpadas da sala). Arte nova de sala: descrever as lâmpadas em `ROOM` e rodar com `--write`.
- **Estação (`season.tsx`)**, pelo mês do jogo: neve de dezembro a fevereiro (luzinhas em dezembro), pétalas em março e
  abril, folhas novas em maio, vaga-lumes em junho e agosto, chuva em julho, folhas de setembro a novembro. Tudo em SVG feito por código.
- **Salas (`room-life.tsx`)**: posições em % da própria pintura, então continuam no lugar em qualquer tamanho. O refeitório
  já tem vapor, o estúdio luzes de mesa e o dormitório luz de teto: aparecem quando a sala abrir.
- **Pessoas**: classe `ms-live-*` por atividade. `--k` é o ritmo de cada uma (cansada = mais lenta) e `--d` o ponto de
  partida. Quem dança segue a mesma contagem. Rank novo ou trabalho concluído: dois pulos e um selo, uma vez.
- **Custo**: animar caixas HTML, nunca partes de um SVG (não saem da linha principal do navegador). Preferir um
  loop longo a muitos curtos: cada fim de volta acorda o navegador. Fora da tela ou com a aba escondida, `data-asleep` para tudo.

## 11. Janelas do Pacote 2 (`sheets/`)

Laboratório: `/games/monster-stage/lab/pacote-2` (só em desenvolvimento). Endereço direto para fotos:
`?s=fase0|fase1|obra|tudo&open=planner|group|harmony|works|staff|hub&lang=pt|en`, mais `&opening=<sala>` e `&moment=click|clash`.

- **Cada janela é um lugar, nunca um formulário.** Agenda = porta da geladeira (ímãs, papel, adesivos). Treino em grupo = a
  própria sala com as pessoas entrando. Harmonia = um fio de som por trainee, que se junta quando a nota sobe. Reformas = antes e
  depois da sala. Equipe = crachás e fichas de elenco.
- **`SheetFrame`** cuida de Esc, foco preso e entrada. Janela nova usa ele, `SheetHead` e `CloseButton`.
- **Cor do bloco da agenda** (`look.ts`, `BLOCK_LOOK`): a mesma na agenda, na faixa de 7 dias e no botão da aba Trainees.
- **Selo rosa** com duas pessoas = treino em grupo; quadro azul = aula. Vale no prédio e no cartão da trainee.
- **Retratos da equipe** (`StaffPortrait.tsx`): 8 pinturas em `public/games/monster-stage/staff/<id>.webp` e o recorte sem fundo em
  `<id>-cut.webp` (prédio e cena da Vanta). Pessoa nova: os dois arquivos e o id em `STAFF_ART`. Sem pintura, aparece o desenho em código.
- **Convite da Vanta** (`Poach.tsx`, laboratório `&poach=<id>`): duas luzes disputam o escritório, azul fria à esquerda e laranja à
  direita. A resposta decide qual vence, e a pessoa anda para um dos lados.
- **As janelas cobrem a barra de cima** (regra `:has(.ms-sheet)` no `game.css`). Quem gasta dinheiro mostra o caixa com `CashChip`.
- **Café**: `rooms/cafe.webp` é a sala depois da obra e `rooms/cafe-old.webp` o refeitório de antes (`beforeWorks`). A nova foi feita
  por código em cima da pintura antiga: cores refeitas, luminárias, lousa, plantas e mesa posta.
- **Textos** vêm de `content/facilities-copy.ts`; os poucos novos ficam em `sheets/sheet-copy.ts`, sempre PT e EN.

## 12. Pacote 3: expressões, celular e álbum

- **Expressões.** `Portrait` aceita `expression`. É uma camada transparente (448x608) por cima do mesmo retrato ou recorte, feita por `scripts/monster-stage-expressions.py` a partir do desenho original. Nada de IA. `expressionOf(trainee)` decide pela energia e pelo humor; uma cena com clima próprio pode forçar outra. Nunca em candidatas, mentora, professores, equipe e rival.
- **Marcas** (`mood-marks.tsx`): coração, brilho, nuvem, Zzz. Só em tamanho grande.
- **Celular.** No aparelho pequeno ocupa a janela toda; no computador fica de pé na mesa, à noite, com a pessoa da conversa ao lado. Balão branco dela, balão rosa do jogador. No grupo, cada uma tem a sua cor e o nome escrito.
- **Avisos** (`hud/PhoneDock.tsx`): um por vez, sem parar o relógio, e esperam qualquer janela fechar.
- **Fotos** (`memories/`): `scenes.ts` descreve as 26 como dados (lugar, objetos, pessoas, luz, filme) e `draw.ts` pinta em canvas. Largura sempre 1000. Confete recebe as pessoas e nunca cai em cima de um rosto.
- **Álbum** (`sheets/Album.tsx`): papel pontilhado `#f9eddb`, fita adesiva, letra à mão (`memories/hand.ts`). Computador: livro de duas páginas que vira. Celular: uma página por capítulo.
- **Audição do dia** (`daily/`): palco com três luzes. Verde, amarelo e cinza sempre com ícone e palavra. A imagem de compartilhar nunca mostra quem é a resposta.

## 13. Pacote 4: a estrada para o debut

Laboratório: `/games/monster-stage/lab/pacote-4` (só em desenvolvimento). Endereço direto para fotos: `?v=<vista>&lang=pt|en`. As vistas
estão em `VIEWS` (`pacote-lab.tsx`): `house-0..4`, `road-0..4`, `film-her`, `premiere-<atributo>`, `studio-*`, `name-*`, `result`, `eval-stage`, `album`, `covers`, `clips`, `sticks` e outras.

- **A estrada é uma rua à noite.** Cada parte do debut é uma fachada (`sheets/road/facades.tsx`) que muda com o jogo: letreiro aceso, telas com os vídeos, loja de discos,
  banca do fã-clube, salão da banca, arena no fim. A van anda até o degrau atual da expectativa. Computador: rua inteira. Celular: caminho que desce.
- **A rua da agência** (`agency/street.tsx` + `fans.tsx`): ninguém, 1, 5, 13 ou 24 pessoas conforme o degrau. Bastão e cartaz na cor do fã-clube (`FAN_TONES`); antes dele, três cores claras.
  O público é sempre silhueta: rosto só das trainees.
- **Filmagem** (`Film.tsx`): seis cenários em `sheets/road/IdeaSet.tsx`, um por ideia, com fundo do jogo, luz própria e objetos por código. O momento certo tem três sinais ao mesmo tempo:
  colchetes de foco que fecham, a marca que chega ao alvo e o botão verde. Nunca só a cor. Com movimento reduzido os colchetes ficam parados e trocam de estado.
- **Vídeo** (`Clip.tsx`): três planos de 2,4 s (`BEAT_MS`) no mesmo cenário, com as expressões das três tomadas. `VideoCover` é a capa parada: usar sempre ela para mostrar um vídeo.
- **Pessoa no cenário** (`road/person.tsx`): o pai precisa ser `[container-type:size]`. Posição e tamanho são do rosto, não da imagem; o corpo desce até a borda de baixo.
- **Capa** (`stage/SingleCover.tsx`): 3 gêneros × 4 temas. O gênero decide a composição e o tema a paleta e os objetos. `COVER_LOOK` e `COVER_SPOTS` também servem a imagem de compartilhar
  (`road/single-card.ts`): mudou um, olhar o outro. Título longo diminui, nunca sai do quadro.
- **Noite de lançamento** (`SongResultScreen.tsx`): a capa cai, a nota carimba, a linha da parada sobe, os números contam.
- **Avaliação** (`road/judges-hall.tsx`): salão com fachos de luz. Música apresentada na noite vira um cartão com palco pequeno. No celular o cartão aparece no começo e no fim, para dar lugar a quem é chamada.
- **Bastões no Palco**: `StageScene sticks={fanTones(game)}` troca só as luzes do público, não as do palco.
- **Álbum**: 31 fotos e três capítulos. As cinco novas usam objetos do fim de `memories/props.ts`. Mãos desenhadas pegam o tom de pele da ilustração (`SKIN` em `scenes.ts`): rosto novo, cor nova na lista.
- **Classes** novas do `game.css` começam em "Package P4: the road to the debut". Antes de criar uma, procurar o nome: `ms-ready`, `ms-neon` e `ms-vinyl` já existiam.
- **Textos** vêm de `content/p4-copy.ts` e `content/road-copy.ts`; os poucos que faltavam ficam em `sheets/p4-extra-copy.ts`, sempre PT e EN.

## 14. Pacote 5: a história da Fase 1, a final e o cartaz

Laboratório: `/games/monster-stage/lab/pacote-5` (só em desenvolvimento). Endereço direto: `?v=<vista>&lang=pt|en`. Vistas: `scene-<id>`, `one-*` (uma trainee), `long-*` (nomes longos),
`result-*`, `lineup-*`, `done`, `done-long`. O laboratório não tem a barra de cima: conferir também uma tela dentro do jogo.

### 14.1 Cenas (`screens/scene/`)

- **Ordem na tela:** lugar pintado com câmera lenta (`Place`), pessoas (`Company`), público, clima na frente (`Weather`), televisão ou data, caixa da fala. `stage.ts` decide lugar, clima e o que passa na TV em cada fala.
- **Luzes do lugar** usam as coordenadas da pintura (1344x768) e ficam em `LIFE`. Lugar novo: foco da câmera em `LOOK` e as luzes em `LIFE`.
- **Pessoa é medida pela cabeça** (`body.tsx`): `FACE_BOX` das trainees e `ART_BOX` dos adultos. `--h` é meio rosto e a origem é o meio do rosto. Pessoa nova: uma linha em `ART_BOX`, nunca ajuste por cena.
- **Quem fala** cresce, clareia e vem para a frente. Nome citado pelo narrador também ganha luz.
- **As sete em linha** (`Company line`): uma fila no computador, duas no celular, com névoa escura entre as filas para nenhum recorte mostrar onde acaba. Han Seol fica menor e mais baixa para não cobrir ninguém.
- **Escolhas:** cada cartão mostra o lugar para onde a resposta leva e o que ela dá ou tira (`gains.tsx`). Verde e vermelho sempre com ícone e sinal. Depois, "O que mudou" mostra humor e energia de cada uma.
- **Toque:** o primeiro termina a digitação, o segundo passa. Enter e espaço fazem o mesmo.

### 14.2 Avaliação final (`FinalResultScreen.tsx`, `night.tsx`)

- Da última para a primeira: a banca chama, silêncio, as quatro placas viram, a nota carimba, a barra do grupo sobe até a linha do B. Depois a música, o caderno que fecha e a decisão.
- Modo rápido e botão de pular sempre à vista. O botão de seguir só aparece na decisão.

### 14.3 Escalação (`FinalLineupScreen.tsx`, `seven.ts`)

- `POSITION_LOOK` tem o ícone e a cor de cada posição, os mesmos na escalação, na última tela e no cartaz. `FORMATION` tem os lugares: 2-3-2 no celular, quatro atrás e três na frente no computador.
- Com uma trainee escolhida, os lugares mostram o encaixe dela; com um lugar escolhido, as trainees mostram o delas. O melhor número fica dourado.
- Falta alguém: o botão diz quantas posições faltam e não funciona. Completa: abre uma pergunta com as sete antes de confirmar.

### 14.4 Fase 1 concluída e o cartaz (`Phase1DoneScreen.tsx`, `final-card.ts`)

- O cartaz da tela é a própria imagem que se baixa (1080x1350), pintada uma vez no navegador. Mudou o desenho, muda nos dois.
- A cor do disco, das faixas inclinadas e da faixa da data vem do fã-clube (`fanTones`). Nome do grupo diminui até caber; nome de pessoa quebra em duas linhas antes de diminuir.
- A fita de filme escolhe até nove fotos do álbum (`BEST`) e mostra na ordem em que aconteceram.

### 14.5 Regras que valem para tudo

- Repetições param com a aba escondida (`useSleep`, `data-asleep`) e com movimento reduzido. O que cai some, porque ficaria parado no ar.
- Textos que faltavam ficam em `sheets/p5-extra-copy.ts`, sempre PT e EN.

### 14.6 Notícias, diário e eventos

- **Notícias** (`sheets/News.tsx`): a TV da agência com as duas que reagem no sofá. O desenho de cada notícia não tem palavra, rosto real nem logotipo. A fonte é um link, e a linha "Notícia real, com a data de verdade" fica sempre na tela.
- **Diário** (`sheets/Diary.tsx`): caderno aberto, uma polaroid pintada por cena, um botão redondo por mês.
- **Atalhos** (`NewsDock`): TV e caderno presos ao letreiro do prédio. O selo "novo" some quando a notícia é assistida.
- **Eventos** (`modals/EventModal.tsx`): usam `Company`, corpos e ganhos de `screens/scene`. Lugar, rostos e objetos de cada um são dados em `modals/event/stage.ts` (`DIRECTION`). O painel é papel creme: gaveta de baixo no celular, cartão solto no PC. Objetos sem texto.
- **Parada final** (`sheets/road/FinalStop.tsx`): um holofote por meta cumprida.
- **CSS novo:** `.ms-event-stage`, `.ms-news-dock`, `.ms-paused`.

## 15. Pacote 6: janela baixa, guia e cartão

- **Janela baixa (`short:`)**: computador com menos de 50rem de altura (o notebook do Kelvin abre em 1365x633). A variante fica em `src/app/globals.css` e ganha de `lg:`. Toda tela cheia nova se confere em 1440x900, 1365x608 e 390x844. Nada importante fica cortado ou coberto.
- **Guia** (`sheets/Guide.tsx`): o cenário do assunto enche o fundo e se repete nítido na página. Cada capítulo tem cor e ícone (`LOOK`). A página entra pelo lado de onde se vem.
- **Cartão de opinião** (`sheets/Feedback.tsx`): as respostas de diversão são rostos das trainees do jogador, com a expressão de cada nota.
- **Fim da Fase 0** (`PhaseDoneScreen.tsx`): no celular as trainees ficam bem juntas, em duas profundidades.

## 16. Fase 2, pacote 1: a sala do debut

Um conceito é uma luz. `CONCEPT_LOOK` (`stage/scene/concept-art.tsx`) guarda as cores que a sala, a capa, o prédio e as fotos dividem; a luz do palco fica em `stage/scene/palette.ts` (`CONCEPT_PALETTES`). Conceito novo: preencher os dois, a cena de 400x400 (`ConceptArt`), a capa (`FRAMES` em `SingleCover.tsx`), as coisas da sala (`Things` em `sheets/debut/place.tsx`), as roupas do cabide (`CLOTH` em `agency/debut-touches.tsx`) e os figurinos.

### 16.1 Figurinos
- `scripts/monster-stage-outfits.py` veste os 33 rostos com 5 roupas: `public/games/monster-stage/outfits/<conceito>/fNN.webp`, 448x608, no mesmo enquadramento do recorte. As expressões continuam caindo por cima. Os ajustes por rosto ficam em tabelas no próprio script.
- `<Portrait outfit="retro">`, `portraitSrc(look, true, "retro")` e `<Person outfit>` usam o arquivo. Sem `outfit`, tudo fica como antes. Antes de trocar a roupa de um grupo, `dressReady(faces, conceito)` espera as imagens.

### 16.2 As sete no palco (`stage/scene/formation.ts`)
- Com `fronts`, três ficam na frente e quatro atrás: menores, mais altas na tela e um pouco mais escuras. A troca acontece no começo de cada seção, com percurso suave, e a pose final junta as sete. Sem `fronts`, o palco é o de três, com as mesmas contas de antes.
- `empty` troca a plateia por cadeiras vazias e a mesa com a luminária.

### 16.3 A sala (`sheets/debut/`)
- `Place` é o cenário de todas as telas: foto com três cortes (celular, notebook, tela larga), duas luminárias, janelas da cidade, poeira e a luz do conceito. `dim` escurece onde há texto; `red` é a luz da gravação.
- `Seven` põe as sete na sala. Posições em porcentagem, medidas pelo rosto.
- Na parede, o desenho balança no alfinete, e o botão por cima fica parado.
- Cada parte da música tem uma cor só (`PART_TONE` em `parts.ts`), igual na faixa, no cartão da integrante e na fita.
- Quem canta o quê: tocar na parte e depois na integrante, arrastar, ou teclado. O cartão da integrante usa `touch-action: none`; o resto da tela rola normalmente. O retrato que segue o dedo é movido por `ref`, sem renderizar.
- `useSong` toca o single inteiro e só renderiza quando a voz muda; as agulhas andam por `ref`.

### 16.4 O prédio (`agency/debut-touches.tsx`)
Duas faixas longas na fachada, com três e quatro integrantes; cabide com as roupas na sala de dança; luz vermelha no estúdio durante a gravação.

### 16.5 Laboratório
`/games/monster-stage/lab/fase-2-1` (404 em produção). Pelo endereço: `?v=<vista>&lang=pt|en&bare=1`.

## 17. Fase 2, pacote 2: o MV e a contagem

### 17.1 O MV (`mv/scene/`)
- É desenhado em um canvas, sempre a partir do tempo: `draw(t)` com o mesmo `t` dá o mesmo quadro. Por isso pausa, régua e gravação usam o mesmo pintor. O trabalho pesado (luz nas pessoas, planos do cenário) acontece uma vez, antes de `ready`.
- Arquivos: `look.ts` (cores, grão e corte de cada conceito), `places.ts` (os oito cenários em camadas), `people.ts` e `dancer.ts` (rostos, boca, corpo), `shots.ts` (enquadramentos), `front.ts` (o que passa na frente), `words.ts` (título, letra e créditos), `cards.ts`, `poster.ts` e `back.ts` (as sete de costas no cinema).
- `mvPainterOf(locale)` é o vídeo. `mvPreviewOf(locale)` é o mesmo, mas mostra o título enquanto está parado em zero. O objeto `film` e o pintor precisam ser estáveis entre renderizações.
- `quality`: 2 é o normal; 0 é a miniatura da parede (metade do tamanho, 12 quadros por segundo).
- Conceito novo: uma entrada em `look.ts`, uma cartela em `cards.ts` e uma fonte de título em `words.ts`. Cenário novo: foto em `public/games/monster-stage/mv/`, miniatura em `mv/s/`, e as camadas em `places.ts`.
- O vídeo e o cartaz levam o nome do grupo e o endereço do jogo. Nunca o nome da pessoa que joga nem o da agência.

### 17.2 As telas do MV (`sheets/debut/Mv*.tsx`)
- Estúdio: a imagem responde a cada escolha. No celular a imagem fica em cima e as escolhas rolam embaixo; no notebook ficam lado a lado.
- Estreia: cinema, filme em janela inteira, nota e gravação. Na nota, cada peça mostra o que ajudou.
- Botão que o jogador precisa tocar não tem animação sem fim no próprio elemento. A animação vai no ícone de dentro.

### 17.3 A contagem (`CountdownWall.tsx`, `Street.tsx`, `Teaser.tsx`)
- O telão usa `matrix3d` calculado dos quatro cantos da foto (`layOn`). Trocar a foto pede medir os cantos de novo.
- Os sete desenhos ficam em `TeaserArt`, e servem ao telão, ao calendário, às cartas e à fachada do prédio.
- Carta: arrastar, ou tocar na carta e depois no lugar. As postadas não mudam.

### 17.4 Parede, prédio e álbum
- A peça do MV mostra a tesoura e a barra na edição, e o próprio vídeo quando está pronto. A peça da data mostra os dias; as sete luzes aparecem da largura `lg` para cima.
- Prédio: refletor e claquete na sala de descanso durante a edição; o último teaser num telão na calçada.
- Fotos `mvSet` (no lugar da segunda cena) e `countdown` (o telão com a cor do conceito).

### 17.5 Laboratório
`/games/monster-stage/lab/fase-2-2` (404 em produção). `?v=<vista>&concept=<conceito>&lang=pt|en&bare=1`, e também `budget=`, `long=1`, `tall=1` e `t=` para o vídeo.

## 18. Fase 2, pacote 3: a noite do debut e o mural

### 18.1 A noite (`screens/debut/`)
- `DebutNightScreen` só escolhe a parte pelo save. Cada parte é um arquivo: `Midnight`, `Released`, `ReplyDesk`, `Curtain`. As peças comuns (moldura, pintura, neve, papel, cartão de nota, botões) ficam em `night-parts.tsx`.
- `Painting` põe a pintura como fundo e aceita camadas presas a ela (`Glow` e janelas usam os pontos da própria imagem). Trocar a imagem pede medir esses pontos de novo.
- Fundos em `public/games/monster-stage/bg/`: `midnight`, `backstage` e `backstage-tall`, `offstage`, `fanwall-wide`, `fanwall-mid` e `fanwall-tall`.
- Nunca raios em volta de um centro nem sol com raios. Festa é papel picado, brilho ou anel. Feixe que desce do teto do palco pode.
- O relógio nunca trava a noite: apertar antes, depois ou não apertar dá no mesmo. Com movimento reduzido, tudo aparece já no lugar.

### 18.2 O resultado e a imagem (`DebutResultScreen.tsx`, `debut-card.ts`)
- Notebook: as sete à esquerda e as notas à direita. Celular: as notas rolam, e os botões ficam sempre à vista.
- Barra roxa listrada é peça que tira pontos. Não usar vermelho.
- A imagem tem 1080 x 1350: grupo, música, nota, visualizações, parada, data e endereço. Nunca o nome da pessoa que joga nem o da agência.

### 18.3 O mural (`sheets/fans/FanWall.tsx`)
- A pintura e a cortiça usam as mesmas medidas (`--w` e `--h` em `.ms-fanwall`). Os recados rolam só dentro da cortiça.
- Recado de papel, foto instantânea ou pedido, conforme o assunto. Ao tocar em uma integrante, a foto grande dela abre a lista.
- As sete aparecem na ordem do grupo. Não há última, seta para baixo nem vermelho.

### 18.4 Depois do debut
- Prédio: pôster das sete ao lado do nome do estúdio, a capa no telão da calçada, flores na porta e uma segunda fila de pessoas (`agency/debut-touches.tsx`, `agency/street.tsx`).
- Sala do debut: a peça da data vira a nota da noite, e o botão principal abre o mural.
- Fotos `midnight` e `firstStage` no álbum. Os cinco trabalhos solo têm cena própria em `modals/JobArt.tsx` (`solo`).

### 18.5 Laboratório
`/games/monster-stage/lab/fase-2-3` (404 em produção). `?v=<vista>&concept=<conceito>&lang=pt|en&bare=1`, e também `grade=D..SS`, `long=1`, `reply=song|member|group`, `days=` e `read=`.

## 19. Fase 2, pacote 4: a promoção

### 19.1 A agenda (`sheets/promo/Agenda.tsx`)
- A semana é o quadro branco da agência: cinco cartões com moldura de madeira. A cena de cada dia muda na hora com o plano: palco do programa, sala de ensaio ou folga à noite.
- A bateria do dia mostra a energia das sete no fim dele. As contas são só para o desenho: quem manda é `promo.ts`.
- Dia que passou fica escuro com carimbo ou medalha. Com a promoção terminada, o quadro vira um painel de fotos.
- Na semana em que a NOCTYRA debuta, a foto do grupo aparece ao lado da Han Seol.

### 19.2 Os cenários dos programas (`stage/scene/shows.ts`)
- Pinturas em `bg/`: `show-votes`, `show-plays`, `show-live`, `show-grand`, `signing`, `dressing` e `noctyra`. As versões pequenas de `bg/s/` servem para cartões e fotos.
- No Palco, a pintura é o fundo (`venue`), com os brilhos de `SHOW_LAMPS` presos a ela. O escuro (`shade`) fica atrás das sete, e as três colunas de notas continuam as mesmas.
- As reservas (`backup`) dançam nas pontas, menores e mais escuras, sempre atrás das sete.
- Feixe só desce do teto. Nunca raios em volta de um centro, também em troféu, emblema e papel picado.

### 19.3 O dia de programa (`screens/promo/`)
- `ShowScreen` só escolhe a parte: `Backstage`, `ShowStage` (da Programação) e `FinalPose`. As peças comuns ficam em `promo-parts.tsx`: cores de cada dia (`SLOT_LOOK`), ícones, emblemas, medalha, troféu e `PosePerson`.
- As expressões da pose são feitas com as que cada retrato já tem. A piscadinha é um olho de "feliz" sobre o rosto "animado". O coração são duas mãos desenhadas.
- O anel da câmera nunca trava a tela: fecha de novo a cada volta, e o botão "Deixar com a equipe" fica ao lado. Com movimento reduzido, a luz da câmera avisa.
- O placar sobe peça por peça, e cada peça tem uma cor. "Pular" leva ao fim. Primeiro, segundo e terceiro lugar têm as sete felizes e a plateia. Nunca "última" nem vermelho.
- O bis (`Encore.tsx`) usa o mesmo Palco, só com o refrão e sem pontos.

### 19.4 Os outros grupos
- NOCTYRA: sempre a mesma foto (`bg/noctyra`), inteira ou recortada nos rostos, nunca com cara de vilã.
- Os outros têm só emblema (`ActEmblem`), sem rosto.

### 19.5 A tarde de autógrafos (`SigningScreen.tsx`, `signing-parts.tsx`)
- As pessoas da fila são figuras que o jogo já tinha, com outro cabelo e outra roupa (`scripts/monster-stage-fans.py`). Criança vem sempre com um adulto. `castLine` evita repetir rosto na mesma fila.
- `WHO` diz quem pode levar cada pedido, e `THING` é o objeto que vai para a mesa. Pedido novo precisa dos dois.
- Cada integrante tem uma assinatura só dela, sempre igual (`Autograph`).

### 19.6 Prédio, mural e fotos
- Van na porta desde a véspera de um compromisso e estante de troféus na recepção (`agency/promo-touches.tsx`). As duas abrem a agenda. A estante guarda os seis últimos e uma placa com o total.
- Mural: recados de programa, troféu, pose e autógrafos têm sempre uma foto (`Moment` em `FanWall.tsx`).
- O desenho dos troféus vive em `trophy-art.ts`, usado nas telas, na estante e no álbum (`firstShow`, `trophy`, `signing`).

### 19.7 Laboratório
`/games/monster-stage/lab/fase-2-4` (404 em produção). `?v=<vista>&concept=<conceito>&lang=pt|en&bare=1`, e também `week=`, `on=` (dia da semana), `energy=`, `place=1..3`, `face=`, `viral=1`, `noctyra=1`, `backup=0..4` e `long=1`.

## 20. Fase 2, pacote 5: a história, o encontro com o fã-clube e a foto oficial

### 20.1 As quinze cenas (`screens/scene/`)
- Sete lugares novos em `Place.tsx`: `christmas`, `sunrise`, `snowset`, `sewing`, `seollal`, `corridor` e `offstage`. `LOOK` diz para onde a câmera olha, e `LIFE` acende o que já está na pintura (lâmpadas, vapor, neve).
- O nascer do sol é um céu que clareia. Nunca um sol com raios.
- `stage.ts` guarda o ar e o enquadramento de cada cena, `faces.ts` a expressão de quem aparece e `body.tsx` os convidados (`rep`, `first`, `nari` e `noctyra`).
- As sete juntas aparecem em fila (`inLine`): na escolha final e na foto oficial. O clarão da foto (`ms-shutter`) acontece uma vez só, na última fala.
- NOCTYRA: só a arte que o jogo já tinha, recortada em `guests/noctyra-cut` e `guests/noctyra-lead`. Sempre gentil, nunca com cara de vilã.
- BABYMONSTER nunca aparece em desenho. O telão mostra só o texto da notícia.
- Comida do Seollal: tigela com colher apoiada na mesa. Nada fica espetado na comida.

### 20.2 O programa do encontro (`sheets/meeting/MeetingPlanner.tsx`)
- A cena do teatro muda na hora com a escolha: lugares cheios, convidada da carta, cartaz da música, da brincadeira e da carta no telão.
- Notebook: teatro e previsão à esquerda, folheto com as escolhas à direita. Celular: teatro no alto, folheto rolando e o botão de reservar sempre à vista.
- Ganho em etiqueta verde ou amarela, custo em lilás. Não usar vermelho.

### 20.3 A tarde (`screens/meeting/`)
- `hall.tsx` desenha o teatro: pintura, telão, plateia em SVG (`Audience`), luz (`wait`, `party`, `warm`, `spot`) e cortina. As cores da plateia vêm do fã-clube.
- `room.tsx` tem o que todas as partes usam: cabeçalho com os três passos, caixa de baixo (`Dock`), porta com "Automático" e "Jogar" (`Door`) e o grupo no palco.
- Uma parte por arquivo: `Arrive`, `Quiz`, `Steps`, `LetterPart` e `Result`. `art.tsx` guarda os desenhos pequenos.
- Errar nunca é punido no desenho: a sequência certa aparece, a que saiu diferente ganha um contorno lilás, e as sete riem.
- Teclado: Enter avança, 1, 2 e 3 respondem as perguntas, setas ou 1 a 4 fazem os passos. O texto da sequência também vai para leitor de tela.
- No Palco, o lugar é `meeting` (`stage/scene/shows.ts`). `clearSeats` tira da pintura as cadeiras da frente, porque ali a câmera fica por cima da plateia.

### 20.4 O fim da Fase (`Phase2DoneScreen.tsx`, `official-card.ts`)
- A foto oficial fica pendurada na parede da sala do debut, embaixo das duas lâmpadas. De um lado, os números em plaquinhas. Do outro, a estante de troféus, o filme com as fotos e a porta da Fase 3, ainda fechada.
- A imagem da parede é a mesma que se salva: 1080 x 1350, com nome do grupo, assinatura das sete, data e agência. Nunca o nome da pessoa que joga.
- Cada conceito tem um cenário de estúdio (`BACKDROP` em `memories/props-f2.ts`). A fileira de trás fica em um degrau, para ninguém cobrir o rosto de ninguém.

### 20.5 As oito fotos do álbum (`memories/scenes.ts`)
- `secretFriend`, `firstSun`, `snowShoot`, `sewingNight`, `seollal`, `corridor`, `fanMeeting` e `officialPhoto`. Os objetos novos ficam em `props-f2.ts`.
- `kind: "guest"` põe a líder da NOCTYRA em uma foto. Só a do corredor usa.
- Em SVG de foto, um atributo repetido na mesma peça faz o desenho inteiro sumir sem avisar. Conferir sempre a foto pronta.

### 20.6 Prédio e agenda
- Coluna de cartazes na calçada enquanto o encontro está marcado (`MeetingPoster` em `agency/promo-touches.tsx`): data, aviso rosa até reservar e sinal verde depois. Ela abre o programa.
- Na agenda, o sábado do encontro mostra o teatro no lugar dos autógrafos, com o botão que leva ao programa.

### 20.7 Laboratório
`/games/monster-stage/lab/fase-2-5` (404 em produção). `?v=<vista>&concept=<conceito>&lang=pt|en&bare=1`, e também `hall=`, `song=`, `game=`, `letter=`, `writer=0..6`, `fans=`, `money=`, `hits=`, `accuracy=`, `harmony=`, `alone=1` e `long=1`. Vistas: `scene-<id>`, `event-<id>`, `plan`, `arrive`, `quiz`, `steps`, `letter`, `result`, `done`, `hub`, `agenda-week`, `diary`, `stage` e `photos`.
- A imagem do teatro, as versões pequenas e os recortes saem de `scripts/monster-stage-story-art.py --write`.
