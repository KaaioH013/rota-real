# Fase 0 Fundação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold Next.js App Router with TypeScript estrito, Tailwind, lint/formatter, pastas do domínio, env sem segredos e cliente Supabase inerte, mais uma página inicial temporária.

**Architecture:** App web/PWA-ready em `src/` conforme `ARCHITECTURE.md`. Sem Auth UI, sem schema, sem ORM. Cliente Supabase só é criado quando URL e chave pública existem; caso contrário a home mostra estado de configuração.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind, ESLint, Prettier, Vitest, Zod, `@supabase/supabase-js`, `@supabase/ssr`.

## Global Constraints

- Não implementar GPS, leitura de tela, integração Uber/99/inDrive, app nativo ou pagamentos.
- TypeScript estrito; dinheiro em centavos inteiros; Zod para validação.
- Isolar dados por usuário (preparação; RLS na Fase 1).
- Não expor `service_role` nem chaves reais no repositório.
- Não escolher Prisma e Drizzle juntos; ORM fica pendente até Fase 1.
- Mobile-first; home temporária sem copiar Rydex nem prometer integrações.

---

### Task 1: Scaffold Next.js e qualidade

**Files:**
- Create: `package.json`, `tsconfig.json`, `eslint.config.mjs`, `prettier.config.mjs`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `src/app/*`
- Preserve: `INDEX.md`, `README.md`, `AGENTS.md`, `MEMORY.md`, `PRODUCT.md`, `MVP_SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `ROADMAP.md`, `CURSOR_PROMPT.md`, `.cursor/rules/*`

- [x] Scaffold App Router + `src/` + Tailwind
- [x] Strict TypeScript, Prettier, Vitest smoke test
- [x] Estrutura de pastas, env, Supabase, home, docs

Execução inline (sem subagentes), conforme pedido do engenheiro principal.
