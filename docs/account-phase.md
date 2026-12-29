# Fase Account — perfil do fã

Plano em 5 etapas (Preview + Supabase de teste; produção só com aprovação do Kelvin).

| Etapa | Escopo | Estado |
| --- | --- | --- |
| 1. Avatar por Era | PR #19 trazido para a main atual. Seletor visual: fotos das integrantes + grade de Eras com foto. Sugestões da Fandom no admin. Seleção em listas (sem grade de fotos) e sem importação em lote, a pedido do Kelvin | Aprovada |
| 2. Novo perfil | Cabeçalho tipo app (avatar redondo com a Era, bias e Era favorita com cor, contadores, Editar/Compartilhar). Formulário abre em "Editar perfil". O perfil público usa o mesmo cartão | Aprovada |
| 3. Tudo num lugar | Abas fixas Perfil / Favoritos / Histórico / Listas (com contadores) na Account e na Biblioteca; mini cabeçalho do fã na Biblioteca | Aprovada |
| 4. Visão geral pessoal | Na aba Seu perfil: Continuar assistindo, "Da sua bias" (vídeos recentes + próximos eventos), favoritos e listas. Maratona fica para Configurações (é uma opção liga/desliga) | Aprovada |
| 5. Configurações e resumo de fã | Aba Configurações (/account/settings): idioma, horário local/KST, modo maratona, privacidade, e-mail, trocar senha, sair. "Seu resumo de fã" na visão geral (vídeos, minutos, integrante e Era mais vistas, só com o histórico do fã) | Em homologação |

## Primeiro acesso

Conta sem perfil vê só o campo de nome de usuário (`FirstProfileForm`), já com uma sugestão feita do nome do cadastro.
O perfil nasce privado e o resto fica para "Editar perfil". `tidyHandle` arruma o que a pessoa digita (espaços, @, acentos,
maiúsculas) nos dois formulários, e `createProfile` não toca em um perfil que já existe.

## Etapa 1 — Fotos por Era

- `/admin/visual/era-photos` lê, no navegador do admin (a CDN de imagens da Fandom bloqueia servidores como a Vercel), a seção "Promotional" das galerias das integrantes na wiki
  K-pop Fandom pela API MediaWiki (`kpop.fandom.com/api.php`), baixa uma versão de até 640 px
  de largura e guarda uma cópia no bucket `archive-images` (`avatars/catalog/<hash>`).
- As fotos são promocionais oficiais da YG. Não usamos link direto da Fandom (hotlink).
  O crédito salvo é "© YG Entertainment · via Kpop Wiki (Fandom)" com o link da página do arquivo.
- As sugestões ficam em `community_era_avatar_candidates` (só admins). Nada aparece para os fãs
  até o admin tocar em **Usar**, que grava em `community_era_avatars` por `save_manual_era_avatar`.
- A legenda da galeria é associada à Era pelo slug (ex.: "Drip" → `drip`; "BABYMONS7ER" → `sheesh`; "BABYMONSTER" → `pre-debut`).
  Seções sem Era correspondente (turnês, pacotes de aniversário, fotos de perfil) são ignoradas.

### Migrações

Aplicadas só no Supabase de teste. Na publicação, aplicar em produção, nesta ordem:
`20261130191909_community_era_avatars`, `20261130215900_manage_community_era_avatars`,
`20261130233500_reuse_archived_era_portraits`, `20261130235500_deduplicate_era_avatar_copies`,
`20261130235900_edit_manual_era_avatar`, `20261212000000_era_avatar_candidates`.
