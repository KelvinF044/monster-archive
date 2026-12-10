# Roadmap 3.0 — Monster Stage Alpha

O jogo está em homologação no preview da branch `feat/monster-stage-alpha`. A publicação no site oficial depende da aprovação do Alpha.

## Disponível no Alpha

- Escritório interativo em Phaser com criação do Manager e escolha da primeira dupla.
- Ensaios individuais com XP e evolução de Vocal, Dança e Rap.
- Níveis do Manager e das idols, agenda de até três ensaios com progresso pelo tempo decorrido e relatório com resgate.
- Salvamento no navegador com suporte aos dados das versões anteriores do Alpha.
- Fichas permanentes do Manager e da dupla com retratos, níveis, XP e estado de ensaio. Os detalhes e a agenda abrem fora do cenário. O escritório inclui sombras suaves e animações que respeitam a preferência de movimento reduzido.
- Estúdio de gravação com cabine, microfone e mesa de produção. A dupla grava demos de Vocal ou Rap. A nota usa os atributos do início da gravação e a demo ativa só é substituída quando a nova é concluída.

## Validação da evolução visual

- Layout conferido em 1366 × 768 no desktop e 360 × 780 no celular emulado. As três fichas permaneceram legíveis com um nome de 40 caracteres. Os painéis funcionaram com teclado e toque.
- Durante a troca automática de Nari para Sena, o cronômetro, a fila e o aviso de resgate ficaram visíveis com os painéis fechados. O resgate atualizou as barras e mostrou a subida de nível na ficha do Manager e na da Nari.
- Ao reabrir, o escritório restaurou o nível, o XP, os atributos e o ensaio em andamento. O modo de movimento reduzido pausou as animações e manteve visível quem estava ensaiando.

## Validação do estúdio

- Escritório e Estúdio mantiveram o tamanho da cena ao abrir e fechar os painéis no desktop de 1366 × 768 e no celular vertical emulado de 360 × 780. As fichas e o cronômetro acompanharam a troca de sala.
- A agenda bloqueou a gravação até o último ensaio. Durante a gravação, o treino individual e o início de uma nova agenda ficaram indisponíveis. O resgate de ensaios concluídos continuou disponível.
- Com os mesmos atributos, trocar a parte principal de Sena para Nari mudou a nota de 19 para 17 em Vocal. Treinar Nari de 5 para 6 durante uma gravação preservou a nota daquela sessão. A gravação seguinte da mesma dupla obteve 19. Também foi conferida a gravação em Rap.
- Fechar e reabrir durante a gravação restaurou o tempo restante e manteve a demo anterior. Reabrir em duas abas após o prazo produziu um único registro da demo concluída e preservou a formação, o XP e a agenda.

## Rodada visual da agência

- Escritório e Estúdio usam a mesma composição, com fichas à esquerda, atalhos junto ao cronômetro e controles à direita no desktop ou abaixo do cenário no celular.
- A mesa abre a Agenda, a área de ensaio abre o treino e o microfone abre a produção e a demo ativa. O aviso de XP abre o relatório na sala atual, com acesso direto de volta à gravação no Estúdio.
- A trainee do ensaio é destacada no piso e na formação. A cabine exibe REC durante a gravação.
- Nas capturas de 1366 × 768, o cenário visível passou de 824 × 464 para 908 × 622. Em 360 × 780, passou de 336 × 190 para 336 × 252. A abertura dos controles manteve a posição e a escala da cena nas duas salas.
- O roteiro em português e inglês cobre teclado e toque, troca de sala durante a gravação, resgate de XP com retorno à mesma gravação, troca automática de trainee na agenda e recuperação do progresso ao reabrir.

## Cenário contínuo e interface sobreposta

- No desktop, o cenário ocupa a janela abaixo da barra superior de ponta a ponta. Fichas, atalhos e painel de ações ficam sobre a cena. No celular, as ações abrem em um painel inferior recolhível.
- O Escritório ganhou arte original em pixel art. Mesa, passagem e área de ensaio orientam os pontos de interação e o movimento das trainees. O Estúdio usa a mesma estrutura de interface.
- Em 1366 × 768, Escritório e Estúdio renderizam em uma área visível de 1366 × 707 com o painel aberto ou fechado. O fluxo de homologação cobre os atalhos, as fichas, a agenda, o treino, a gravação, o resgate e o progresso ao reabrir.

## Próximas entregas

1. **Primeira audição** — próxima entrega jogável. Avaliar e recrutar a terceira trainee.
2. **Showcase** — preparar a primeira apresentação da agência e mostrar seu resultado.
3. **Missões com recompensas colecionáveis** — adicionar objetivos e recompensas que possam ser resgatados e guardados em uma coleção.
