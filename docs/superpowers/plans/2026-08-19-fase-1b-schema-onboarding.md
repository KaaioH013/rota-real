# Fase 1B Schema Onboarding Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. Sem subagentes.

**Goal:** Schema inicial (profiles, platforms, user_platforms, vehicles), RLS, trigger de perfil, onboarding persistido e edição em `/conta`. Sem turnos, receitas, despesas ou dashboard.

**Architecture:** SQL versionado em `supabase/migrations`. Acesso só via Supabase Client autenticado; `user_id` vem da sessão. Onboarding completo = nome + veículo ativo + ao menos uma plataforma ativa. `is_primary` no veículo para o principal.

**Tech Stack:** PostgreSQL/Supabase, Zod, Server Actions, Vitest.

## Global Constraints

- Sem Prisma e sem Drizzle.
- Sem `service_role` no browser; sem chaves em código/logs.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` preferida.
- `.env.local` permanece no `.gitignore`.
- Sem turnos/receitas/despesas/dashboard.

## Arquivos

**Criar:** migration SQL, `src/features/onboarding/*`, `src/features/vehicles/*`, `src/features/platforms/*`, `src/features/settings/*`, `/onboarding`, tipos, testes.

**Modificar:** rotas auth, `/app`, `/conta`, `database.ts`, docs, `package.json` (`probe`).
