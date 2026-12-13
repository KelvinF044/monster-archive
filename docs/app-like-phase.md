# Site com cara de app (PWA)

Objetivo: o site instalado na tela inicial deve parecer um app de verdade, sem publicar nas lojas e sem custo extra.

| Etapa | Conteúdo | Estado |
| --- | --- | --- |
| 1. Base de app | Service worker (`public/sw.js`), página `/offline`, aviso "Sem conexão", atalhos no ícone, splash do iPhone (`scripts/app-assets.mjs`), barra de status translúcida, acabamento de toque | Em Preview |
| 2. Convite para instalar | Botão "Instalar app" no Android, guia ilustrado no iPhone | Pendente |
| 3. Notificações | Push por tema (vídeos, notícias, agenda, aniversários, Arquivo Diário) | Pendente |
| 4. Toques finais | Bolinha no ícone, cor da bias na barra, transições, tela de notificações na conta | Pendente |

## Como o service worker funciona

- Páginas: sempre tenta a internet primeiro. Guarda uma cópia das páginas públicas visitadas (até 40) e só usa essa cópia sem conexão.
- Sem cópia salva e sem internet: abre `/offline`, que lista as páginas salvas.
- `/_next/static`: vem do cache (os arquivos nunca mudam depois de publicados).
- Imagens: mostra do cache e atualiza em segundo plano (até 150).
- Nunca guarda admin, conta, login nem API.
- Para forçar todos os celulares a descartarem o cache antigo, mude `VERSION` em `public/sw.js`.
- O registro só acontece no build de produção (Preview e site oficial), nunca no `next dev`.
