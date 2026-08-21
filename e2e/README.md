# Testes E2E (Playwright)

## Princípio

- **Nunca** apontar para produção (`rotareal.csaanalytics.com.br` / `rota-real.vercel.app`).
- Escrita só com `E2E_ALLOW_WRITES=true`, app em `127.0.0.1`/`localhost` e **Supabase local** (Docker).
- Sem `service_role` no browser; sem atalho de Auth; sem endpoint de teste no app.
- Staging remoto continua opcional e **fora** desta suíte autenticada.

## Stack local (Prompt 14)

Requisitos: Docker Desktop ligado, CLI `supabase` via npx.

```bash
# 1. Sobe Postgres/Auth/API locais e grava .env.e2e.local (gitignored)
npm run e2e:local:up

# 2. Build com env local + usuários A/B/C + Playwright + limpeza
npm run e2e:local
# Opcional: E2E_SKIP_BUILD=true npm run e2e:local  (reusa o último build)

# 3. Derruba o stack
npm run e2e:local:down
```

Reset total do banco local (apaga dados de teste):

```bash
npx supabase db reset
```

Não rode `supabase link`. Não aplique essas operações no projeto remoto.

## Scripts sem escrita

```bash
npm test
npm run test:e2e:guard
npm run build
npm run test:e2e:public
```

## Variáveis (nunca commitar valores)

| Variável | Uso |
|----------|-----|
| `E2E_BASE_URL` | `http://127.0.0.1:3001` (evita conflito com `next dev` na 3000) |
| `E2E_ALLOW_WRITES` | `true` só no stack local |
| `E2E_SUPABASE_URL` | API local (`127.0.0.1:54321`) |
| `E2E_SUPABASE_PUBLISHABLE_KEY` | Anon/publishable **local** |
| `E2E_SUPABASE_SERVICE_ROLE_KEY` | Só nos scripts Node de setup/cleanup (nunca no browser) |
| `E2E_USER_*` | Gerados por execução; não reutilizar contas humanas |
| `E2E_SKIP_WEBSERVER` | `1` se o `next start` já estiver no ar **com o mesmo env local** |

Arquivo gerado: `.env.e2e.local` (coberto por `.env*.local` no gitignore). Não sobrescreve `.env.local` de desenvolvimento.

## Cobertura autenticada (local)

- Login / logout
- Onboarding de usuário novo
- Rotas protegidas
- Jornada Uber + 99
- Receitas Uber e 99, despesa geral
- Soft-delete e CSV sem arquivados
- Dashboard, filtros, drill-down `/app/detalhe`
- CRUD de veículos
- Isolamento A/B
- Viewports 360×800, 390×844 e desktop (lucro no primeiro fold)

Não cobre reset de senha por e-mail (callback público já coberto).

## CI

Workflow manual: `.github/workflows/e2e.yml` (`workflow_dispatch`) — só o **guard** contra produção.  
A suíte autenticada **não** roda no GitHub Actions neste momento (precisa Docker local).

Ver também: `docs/e2e-staging.md`.
