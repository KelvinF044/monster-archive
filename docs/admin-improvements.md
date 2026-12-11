# Roadmap 3.0 — Melhorias do Admin (dezembro de 2026)

Fase pedida pelo responsável: melhorar a busca automática, a organização dos
botões, o visual das páginas e a rotina de quem administra o site. Cada etapa
foi testada no Preview (banco de teste) e publicada no site oficial só depois
da aprovação do responsável. Todas as telas têm português e inglês.

| Etapa | Entrega | PR | Migração | Publicação |
| --- | --- | --- | --- | --- |
| 1. Organização + Revisão | Menu agrupado (Visão geral, Acervo, Notícias e agenda, Comunidade), tela única **Revisão** (vídeos novos, notícias, agenda, alertas), novo Painel, busca rápida Ctrl/⌘K. Funções na Vercel movidas para São Paulo (`gru1`), perto do banco. | #30 | — | 11/12/2026 |
| 2. Busca automática mais esperta | Canal inteiro do YouTube como fonte (com filtro de título), pré-classificação pelo título, triagem de notícias, "Rodar busca agora" e histórico das buscas. | #31 | `20261211120000_channel_import_sources` | 11/12/2026 |
| Correção | Billboard Brasil: nova tentativa e RSS de reserva quando a busca do site falha. | #32 | — | 11/12/2026 |
| 3. Padrão visual | Cabeçalho único em todas as telas, espaçamento, contraste e contorno de foco por teclado. | #33 | — | 11/12/2026 |
| 4. Lacunas e ligações | Tela `/admin/gaps`: vídeos do mesmo programa para eventos de TV/rádio, notícias ↔ eventos, integrantes, eras sugeridas e eventos passados → Concluído. | #34 | `20261211180000_agenda_mark_completed` | 11/12/2026 |
| 5. Edição em massa de vídeos | Seleção na lista de vídeos: era, coleção, integrantes, publicar/voltar para rascunho; filtro por integrante ou "sem integrantes"; 20/50/100 por página. | #35 | — | 11/12/2026 |
| 6. Histórico de atividades | Tela `/admin/activity` com tudo o que mudou, por dia, agrupando mudanças feitas juntas; filtros por área, "só as minhas" e período. | #36 | `20261211200000_archive_activity_log` | 11/12/2026 |

## Regras que continuam valendo

- A busca automática só sugere. Nada é importado, criado ou publicado sem o
  clique do admin.
- A tela de lacunas só adiciona ligações e preenche eras vazias. Um evento
  publicado só passa de Confirmado para Concluído depois da data; qualquer
  outra mudança em conteúdo publicado continua exigindo voltar para rascunho.
- Na edição em massa, um vídeo nunca fica sem coleção e só rascunhos com
  coleção são publicados.
- O histórico de vídeos e eras começa em 11/12/2026, quando a migração foi
  aplicada. Notícias, agenda e fontes já tinham registro desde novembro.

## Pendências

- O Preview não tem a chave de serviço, então "Rodar busca agora" só funciona
  no site oficial.
- Opções sugeridas e ainda não feitas: filtros salvos nas listas do admin.
- Próxima fase sugerida: melhorias nas páginas públicas para o usuário.
