# Testes E2E (Playwright)

## Princípio

- **Nunca** apontar para produção (`rotareal.csaanalytics.com.br` / `rota-real.vercel.app`).
- Escrita só com `E2E_ALLOW_WRITES=true` **e** Supabase de **staging**.
- Sem `service_role` no browser; sem atalho de Auth; sem endpoint de teste no app.

## Scripts

```bash
# Unitários do guard (Vitest)
npm test

# Prova que produção é recusada antes do browser
npm run test:e2e:guard

# Specs públicas (local, sem escrita) — exige build prévio
npm run build
npm run test:e2e:public
```

Variáveis locais (nunca commitar valores):

| Variável | Uso |
|----------|-----|
| `E2E_BASE_URL` | Default `http://127.0.0.1:3000` |
| `E2E_ALLOW_WRITES` | Só `true` em staging |
| `E2E_SUPABASE_URL` | Projeto `rota-real-staging` |
| `E2E_SUPABASE_PUBLISHABLE_KEY` | Publishable de staging |
| `E2E_USER_A_EMAIL` / `E2E_USER_A_PASSWORD` | Conta E2E A |
| `E2E_USER_B_EMAIL` / `E2E_USER_B_PASSWORD` | Conta E2E B |
| `E2E_SKIP_WEBSERVER` | `1` se o server já estiver no ar |

## O que já roda (públicos)

- Landing
- Entrar / Cadastro / Recuperar senha (UI)
- Rotas protegidas sem sessão → redirect
- Manifest + `/offline`
- Callback/rotas de recuperação (sem e-mail)

## O que aguarda staging (Prompt 14)

Specs em `e2e/specs/planned/` com skip até secrets + `E2E_ALLOW_WRITES=true`.

## CI

Workflow manual: `.github/workflows/e2e.yml` (`workflow_dispatch`).  
Não roda em todo push. Falha de forma segura se secrets de staging faltarem.

Ver também: `docs/e2e-staging.md`.
