# Automação diária de conteúdo

## O que roda sozinho (Vercel Cron, horário UTC)

| Horário (Brasília) | Rota | O que faz |
| --- | --- | --- |
| 05:00 | `/api/cron/refresh-youtube-metadata` | Atualiza dados dos vídeos e verifica disponibilidade (sininho). |
| 07:00 | `/api/cron/discover-content` | Procura vídeos novos nas playlists cadastradas, notícias nas fontes editoriais e itens futuros de agenda. |

A busca diária **não importa, não cria rascunho e não publica nada**. Ela só
preenche o quadro "Precisa da sua revisão" no Painel do Admin:

- **Vídeos novos nas playlists**: vídeos que entraram nas playlists depois da
  primeira varredura e ainda não estão no arquivo. A primeira varredura de cada
  playlist só registra a linha de base, para não listar vídeos que já foram
  deixados de fora de propósito. Importe pela Central de importação (com
  Smart Import e confirmação humana) ou use "Marcar como revisados".
- **Notícias aguardando revisão**: candidatos na fila editorial (mesma busca do
  botão "Todas as fontes", sem o X).
- **Novos itens de agenda**: quantidade e exemplos encontrados nas fontes
  oficiais. Para salvar como rascunho, use Eventos › Buscar novos eventos ›
  Todas as fontes.

## Requisitos

- Variáveis: `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `YOUTUBE_API_KEY`.
- Migração `20261211000000_automation_discovery.sql` (permissões do service
  role, tabelas `watch_import_discoveries` e `automation_runs`).
- Cota do YouTube: 1 unidade por página de 50 itens de playlist (até 10 páginas
  por playlist).
