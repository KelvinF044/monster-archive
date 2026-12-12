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
