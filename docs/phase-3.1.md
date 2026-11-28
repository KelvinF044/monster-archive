# Fase 3.1 — Campanhas e acervo das integrantes

As Eras representam campanhas promocionais. Um lançamento pode agregar várias campanhas. O filtro principal reúne todos os vídeos das campanhas do lançamento na coleção aberta. O submenu permite selecionar uma campanha específica. Campanhas independentes continuam disponíveis diretamente no filtro.

- **BABYMONS7ER** reúne BATTER UP (27/11/2023), Stuck In The Middle (01/02/2024) e SHEESH (01/04/2024). Os vídeos originais e as versões com sete integrantes são registros distintos.
- **DRIP** reúne FOREVER, CLIK CLAK, DRIP, Love In My Heart, Really Like You e a retomada promocional de Really Like You em 2026. Os vínculos existentes só mudam para os vídeos identificados na migração.
- Em cada vídeo, a participação de uma integrante e a exibição em seu perfil são escolhas separadas. O Smart Import continua criando rascunhos e o editor permite confirmar a exibição antes da publicação. A seleção manual permanece opcional.
- O perfil mostra o vídeo publicado mais recente por categoria como capa. A seção Apresentações inclui performances antes do debut. Os cards abrem o acervo da integrante e os vídeos mantêm seus endereços no Watch.

## Validação e publicação

Cada etapa validada da Fase 3 é publicada no domínio oficial. O Preview e o Supabase de homologação servem para validar código, correções e melhorias. A curadoria dos lotes, da criação do rascunho à aprovação, acontece no acervo oficial.


Aplicar a migração primeiro no Supabase de homologação. Conferir um filtro com mais de uma campanha no mesmo álbum, uma campanha independente e os controles por mouse, teclado e toque. Validar em português e inglês pelo seletor. A listagem de integrantes, os perfis e as categorias atualizam o texto assim que a preferência muda, enquanto a atualização do servidor ocorre em segundo plano.

Validar a performance de HARAM em Apresentações no perfil da RAMI. Conferir uma dupla nos dois perfis, um vínculo com exibição desativada, um rascunho fora do acervo público e a capa mais recente. Testar o vídeo pelo endereço original no Watch.

Após aprovação do responsável, aplicar a mesma migração no Supabase de produção antes de publicar o código. Conferir a Vercel e testar o domínio oficial. Preparar os lotes editoriais na ordem das campanhas, começando por BATTER UP, Stuck In The Middle e SHEESH, com rascunho, revisão e aprovação no Smart Import.

Fontes: [Discografia da YG Entertainment](https://ygfamily.com/en/artists/babymonster/discography), [BABYMONS7ER](https://ygfamily.com/en/artists/babymonster/discography/1594) e [DRIP](https://ygfamily.com/en/artists/babymonster/discography/1615).

## Alertas de reprodução e troca de idioma

O painel de administração mostra verificações do YouTube para vídeos publicados. O botão Verificar agora consulta os mesmos dados da rotina diária. Os alertas indicam bloqueios no Brasil, outras restrições regionais, incorporação desativada ou indisponibilidade. Cada alerta leva ao editor do vídeo. Depois da troca do link, a verificação anterior deixa de aparecer e a nova origem é avaliada na próxima consulta. A troca do link preserva o endereço do catálogo e o vínculo com as coleções, os perfis e os favoritos. A coleção MV exige confirmação editorial para o novo link.

A lista e os detalhes do Watch, de Notícias e de Agenda, junto com as páginas de conta e biblioteca, usam o contexto de idioma para atualizar seus textos sem esperar a nova consulta ao servidor. Títulos, descrições originais do YouTube e a interface dentro do iframe dependem do conteúdo e do idioma do próprio YouTube.
