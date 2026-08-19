# Fase 1A Autenticação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Entregar login, cadastro, recuperação de senha, confirmação de sessão e logout com proteção básica de rotas, sem onboarding, schema de negócio ou dashboard.

**Architecture:** Server Actions + Supabase Auth (`@supabase/ssr`). Validação Zod no domínio. Sem Prisma/Drizzle. Sem `service_role`. Sem chaves inventadas: se `NEXT_PUBLIC_SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY` faltarem, os formulários validam e exibem erro de configuração, sem chamar a API.

**Tech Stack:** Next.js App Router, Zod, Supabase Auth, Vitest.

## Global Constraints

- Não usar Prisma nem Drizzle.
- Usar Supabase Auth, Client, SQL migrations futuras, RLS e tipos gerados.
- Regras de negócio em funções/serviços próprios.
- Não usar `service_role` no navegador.
- Nunca criar ou inventar chaves reais.
- Não implementar onboarding, banco de dados de negócio ou dashboard.
- Layout mobile-first em português.
- Isolar dados por usuário (sessão via JWT/`getClaims`; RLS na fatia de dados).

## Env inspecionado

- `.env.local` ausente.
- `.env.example` tem URL e publishable vazias; `ANON_KEY` estava comentada.
- Conclusão: autenticação real não será executada nesta fatia.

## Arquivos

**Criar**

- `src/features/auth/schemas.ts` — Zod login, cadastro, recuperação, nova senha
- `src/features/auth/schemas.test.ts`
- `src/features/auth/messages.ts` — erros de Auth em PT-BR
- `src/features/auth/messages.test.ts`
- `src/features/auth/routes.ts` — prefixes protegidos vs públicos
- `src/features/auth/routes.test.ts`
- `src/features/auth/actions.ts` — server actions
- `src/features/auth/session.ts` — ler sessão / exigir login
- `src/features/auth/components/auth-shell.tsx`
- `src/features/auth/components/login-form.tsx`
- `src/features/auth/components/signup-form.tsx`
- `src/features/auth/components/recover-form.tsx`
- `src/features/auth/components/update-password-form.tsx`
- `src/features/auth/components/logout-button.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/status-banner.tsx`
- `src/app/(auth)/layout.tsx`
- `src/app/(auth)/entrar/page.tsx`
- `src/app/(auth)/cadastro/page.tsx`
- `src/app/(auth)/recuperar-senha/page.tsx`
- `src/app/(auth)/recuperar-senha/nova/page.tsx`
- `src/app/auth/callback/route.ts`
- `src/app/conta/page.tsx`
- `src/app/app/page.tsx` — área autenticada placeholder
- `src/types/database.ts` — stub até `supabase gen types`

**Modificar**

- `src/lib/env.ts` / `src/lib/env.test.ts` — `ANON_KEY` canônica
- `src/lib/supabase/client.ts`, `server.ts`, `middleware.ts`
- `src/proxy.ts` — redirecionar rotas protegidas
- `src/app/page.tsx`, `src/app/layout.tsx`
- `.env.example`, `MEMORY.md`, `README.md`, `INDEX.md`

---

### Task 1: Decisão + env + schemas

- [ ] Registrar decisão na memória
- [ ] Testes Zod e rotas
- [ ] Implementar schemas, mensagens, env ANON_KEY

### Task 2: Actions, sessão, proxy, telas

- [ ] Actions sem chamar Auth se env ausente
- [ ] Callback PKCE
- [ ] Telas mobile-first + estados loading/erro/sucesso
- [ ] Lint, testes, build
