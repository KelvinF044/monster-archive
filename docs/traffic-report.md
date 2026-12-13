# Relatório diário de acessos (D-1)

- Contador próprio e gratuito: `src/components/PageViewTracker.tsx` envia cada página aberta para `/api/track`, que chama `record_pageview` no Supabase.
- Privacidade: sem IP, sem user agent, sem e-mail. Visitante = id aleatório no `localStorage` do navegador; visita = id no `sessionStorage` (30 min sem uso abre outra). Logados guardam só o id da conta, e o e-mail mostra apenas contagens. Páginas `/admin` e robôs não contam.
- País vem do cabeçalho `x-vercel-ip-country` da Vercel (só o código do país).
- O e-mail das 8h (`/api/cron/review-digest`) chama `site_traffic_report(ontem)`, que calcula o dia em horário de Brasília, salva o total em `site_traffic_daily` (para comparar com anteontem e a semana passada) e apaga as linhas brutas com mais de 60 dias.
- O e-mail agora sai todo dia que houver acesso, mesmo sem nada para revisar.
- Migração: `supabase/migrations/20261213210000_site_traffic.sql`.
