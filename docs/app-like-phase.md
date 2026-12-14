# Site com cara de app (PWA)

Objetivo: o site instalado na tela inicial deve parecer um app de verdade, sem publicar nas lojas e sem custo extra.

| Etapa | Conteúdo | Estado |
| --- | --- | --- |
| 1. Base de app | Service worker (`public/sw.js`), página `/offline`, aviso "Sem conexão", atalhos no ícone, splash do iPhone (`scripts/app-assets.mjs`), barra de status translúcida, acabamento de toque | Em Preview |
| 2. Convite para instalar | Aviso a partir da 2ª página (descansa 14 dias), botão de 1 toque no Android, guias ilustrados (iPhone, Android, navegador do Instagram/X), página `/app` e item no menu Mais | Em Preview |
| 3. Notificações | Web Push grátis por tema (vídeos, notícias, agenda 1h antes, aniversários 9h, Arquivo Diário 10h), seção em `/app#notificacoes`, cartão no app instalado, envio a cada 15 min pelo GitHub (`push-notifications.yml`). Migração `20261213120000_push_notifications` (só teste). Variáveis: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_DISPATCH_KEY` (o SHA-256 dela vai em `push_settings.dispatch_key_sha256`) | Em Preview |
| 4. Toques finais | Número no ícone (notificações não lidas, some ao abrir o app), barra do celular com um toque da cor da bias, transição suave entre páginas (`src/app/template.tsx`, header e menu fixos), Notificações em Conta → Configurações | Em Preview |

## Como o service worker funciona

- Páginas: sempre tenta a internet primeiro. Guarda uma cópia das páginas públicas visitadas (até 40) e só usa essa cópia sem conexão.
- Sem cópia salva e sem internet: abre `/offline`, que lista as páginas salvas.
- `/_next/static`: vem do cache (os arquivos nunca mudam depois de publicados).
- Imagens: mostra do cache e atualiza em segundo plano (até 150).
- Nunca guarda admin, conta, login nem API.
- Para forçar todos os celulares a descartarem o cache antigo, mude `VERSION` em `public/sw.js`.
- O registro só acontece no build de produção (Preview e site oficial), nunca no `next dev`.

## Horários dos avisos (pedido do Kelvin, 13/12)

- Aniversários: 00:00 na Coreia (12h em Brasília), quando o dia vira lá.
- Comebacks (eventos da Agenda com categoria "Lançamento" e horário definido): 1 dia antes, na virada do dia na Coreia (pulado se cair a menos de 2h de outro aviso), 1h antes, 10 min antes e na hora exata.
- Precisão de minuto: `push_precise_tick()` roda a cada minuto pelo pg_cron do Supabase (grátis) e só chama o site quando há aviso de comeback ou à meia-noite da Coreia. Usa os segredos do Vault `push_dispatch_url` e `push_dispatch_key`.
- O resto (vídeos, notícias, agenda 1h antes, Arquivo Diário 10h) segue pelo GitHub a cada 15 min.
- Vídeos e notícias só notificam se a data oficial for das últimas 48h (pedido do Kelvin, 13/12): postar com 1 dia de atraso ainda avisa, conteúdo antigo nunca avisa.

## Extras (2026-12-13)

- Pull to refresh and iPhone edge swipe back in the installed app (`src/components/app/AppGestures.tsx`).
- Back arrow in the header on inner pages of the installed app (`AppBackButton.tsx`, `src/lib/app/native.ts`).
- Notification inbox: the service worker keeps the last 40 notifications in IndexedDB `ma-inbox`; the bell in the header (`NotificationBell.tsx`) shows them. Nothing stored on the server.
- Search: rounded field, recently opened items (localStorage `ma-recent-search`), member and collection shortcuts.
- Android share target: `/share` opens a shared YouTube video in admin import (admins) or its archive page (fans).
- Light vibration on taps (Android only; iPhones don't allow it for websites).
