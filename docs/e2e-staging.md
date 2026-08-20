# Staging para E2E (Prompt 14)

Checklist manual — **não** reutilizar produção.

1. Criar projeto Supabase **`rota-real-staging`** (separado do de produção).
2. Aplicar as migrations de `supabase/migrations/` nesse projeto.
3. Auth → Redirect URLs apenas da URL de staging/preview (nunca `rotareal.csaanalytics.com.br`).
4. Criar e confirmar e-mail de **duas** contas E2E (A e B).
5. No GitHub Actions → Secrets (somente staging):

   - `E2E_BASE_URL`
   - `E2E_SUPABASE_URL`
   - `E2E_SUPABASE_PUBLISHABLE_KEY`
   - `E2E_USER_A_EMAIL` / `E2E_USER_A_PASSWORD`
   - `E2E_USER_B_EMAIL` / `E2E_USER_B_PASSWORD`
   - opcional: secret server-only de staging para provisionar usuários (se necessário)

6. Usar URL de staging/preview exclusiva (não `rota-real.vercel.app` de produção).
7. Definir `E2E_ALLOW_WRITES=true` só nesse workflow de staging.
8. Nunca reutilizar domínio, SMTP ou projeto Supabase de produção para testes destrutivos.

O guard em `e2e/helpers/safety.ts` bloqueia hosts de produção conhecidos e o Supabase de produção.
