# Segurança do Monster Archive

## Etapa 1 (dezembro de 2026)

### Verificação em duas etapas no Admin
- O Admin exige senha + código de um app autenticador (TOTP).
- O banco reforça a regra: as permissões de admin só valem em sessões `aal2`
  (migração `20261212120000_admin_mfa.sql`). Uma sessão só com senha não lê
  `admin_users`, então todas as políticas de admin falham.
- A tela fica em `/admin/verify`. O `proxy` leva para lá o admin que ainda não
  confirmou o código.
- Perdeu o celular? Remova o fator do usuário no painel do Supabase
  (Authentication > Users > usuário > MFA) e cadastre de novo no próximo login.

### Cabeçalhos de segurança
Definidos em `next.config.ts`: CSP sem regras de script (frame-ancestors,
base-uri, object-src, form-action), X-Frame-Options, X-Content-Type-Options,
Referrer-Policy, Permissions-Policy e Cross-Origin-Opener-Policy.

## Etapa 2

### Backup diário do banco oficial
- O backup fica no repositório **privado** `KelvinF044/monster-archive-backups`
  (workflow `Database backup`), porque arquivos deste repositório público podem
  ser baixados por qualquer pessoa. Roda todo dia às ~03:23 (Brasília) e também
  sob demanda (Actions > Database backup > Run workflow), com os segredos
  `SUPABASE_DB_URL` e `BACKUP_PASSPHRASE` salvos lá.
- Quem dispara todo dia é a Vercel (`/api/cron/database-backup` no `vercel.json`),
  porque o agendamento do GitHub pulava dias. A rota usa o token
  `BACKUP_DISPATCH_TOKEN` (GitHub fine-grained, só "Actions: Read and write",
  com acesso ao repositório de backups). O agendamento do próprio GitHub continua como reserva.
- Se o token vencer, o backup para de ser disparado: crie outro token igual e
  troque o valor de `BACKUP_DISPATCH_TOKEN` na Vercel.
- O arquivo é criptografado (AES-256) com `BACKUP_PASSPHRASE` antes do upload e
  fica 90 dias nos artifacts da execução. Fotos do Storage não entram (só o banco).
- Para restaurar (num banco novo ou no de teste):
  1. Baixe o artifact e descompacte o `.zip`.
  2. `gpg --decrypt monster-archive-AAAA-MM-DD.dump.gpg > monster-archive.dump`
     (pede a senha).
  3. `pg_restore --no-owner --no-privileges --dbname "<connection string>" monster-archive.dump`
     (use PostgreSQL 17).

### Limite de pedidos (firewall da Vercel)
- Regras criadas no firewall do projeto (painel da Vercel > Firewall).
- Login/cadastro/senha: método POST e caminho `^/(login|signup|forgot-password|reset-password)`
  → Rate limit, 10 pedidos por 60 s, por IP.
- O plano Hobby permite só uma regra de limite; a regra das APIs públicas
  (`^/api/(search|reactions|history|preferences|member-images)`, 120/60 s) fica
  para quando o projeto estiver no Pro.

## Etapa 3

- Next.js 16.4.6 → 16.5.1 (e eslint-config-next) e `npm audit fix` sem mudanças
  que quebram.
- Restam 4 avisos "moderados" do `npm audit` na cadeia `cheerio → css-select →
  css-what`. Eles só afetam quem monta seletores CSS a partir de texto de
  terceiros; o site usa seletores fixos para ler páginas de notícias, então não
  se aplica. A única correção automática rebaixaria o cheerio para 0.22 (quebra).
  O Dependabot avisa quando sair uma versão compatível.
- Banco de teste: o aviso sobre `rls_auto_enable` é falso alarme. É a função do
  gatilho do Supabase que liga o RLS em tabelas novas; ela não pode ser chamada
  pela API.
