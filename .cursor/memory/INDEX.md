# Rota Real — Memory Index
> Atualizado: 2026-08-26 08:30

## Resumo executivo
- SaaS/PWA mobile-first para gestão financeira de motoristas (lançamento manual; sem Uber/99 auto, GPS, offline financeiro).
- Stack: Next.js 16 App Router, React 19, TS estrito, Tailwind 4, Zod 4, Supabase (Auth + SQL/RLS), Vitest, Playwright E2E local Docker.
- V1 piloto fechado (Prompt 20): `/privacidade`, export JSON, exclusão via `suporte@csaanalytics.com.br`, `/api/health`, categoria `seguro` estruturada.
- Produção: `https://rotareal.csaanalytics.com.br` · `main` @ `1d461b8` sync com `origin/main`.
- **Próximo pedido:** pausar jornada (almoço / paradas) — ainda não existe no schema/UI.

## Mapa do repositório
| Caminho | Papel | Notas |
|---------|-------|-------|
| `src/app/` | Rotas | auth, `/app/*`, `/conta`, `/privacidade`, `/api/health`, `/api/account/export` |
| `src/features/` | Domínio | auth, journeys, finance, vehicles, theme, account |
| `src/lib/` | Env, support, safe-log, supabase | Sem secrets no browser |
| `supabase/migrations/` | Schema + RLS + RPCs | Até `fase_1n` (seguro + export) |
| `docs/` | Manual, PDF, checklist piloto, observabilidade | |
| `e2e/` | Playwright local | `npm run e2e:local` |
| `MEMORY.md` / `MVP_SPEC.md` | Fonte canônica | |

## Domínio / produto
- Jornada multiplataforma; **tempo de turno** (não “online real”); lucro MVP = faturamento − (caixa + manutenção estimada).
- Estimado/km secundário via snapshot; soft-delete; veículos CRUD; tema local.
- Fora do V1: pagamentos, integrações, GPS, analytics pagos, exclusão automática.

## Stack e ferramentas
- Next 16.3 / React 19 / Zod 4 / `@supabase/ssr` / Tailwind 4 / Vitest / Playwright.
- Deploy Vercel; Auth via `NEXT_PUBLIC_SITE_URL`. Chave: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Decisões e convenções
- Domínio fora da UI; dinheiro em centavos; Zod em entradas; RLS + `user_id`.
- Archive via RPC; datas UTC; PWA sem cache financeiro.
- Canal suporte único: `suporte@csaanalytics.com.br`.

## Estado atual do trabalho
- V1 entregue e validado (lint/test/build/probe/e2e 70).
- **Demanda aberta:** botão Pausar / Retomar jornada (além de Iniciar/Encerrar).
- Schema atual de `journeys`: `started_at` / `ended_at` apenas — sem pausas.
- `durationMinutes` / R$/hora usam intervalo contínuo início→fim.

## Arquivos-chave
| Caminho | Uma linha |
|---------|-----------|
| `MEMORY.md` | Decisões estáveis |
| `src/features/journeys/` | Start/end UI + actions |
| `src/features/finance/calc.ts` | Duração e totais |
| `src/app/app/jornada/page.tsx` | Sticky Lançar / Encerrar |
| `supabase/migrations/*start_journey*` | RPC abertura |
| `docs/manual-usuario.md` | Manual motorista |

## Glossário local
- **Tempo de turno**: início→fim da jornada (hoje sem descontar pausas).
- **Snapshot de custos**: `journeys.snap_*` na abertura.
- **Export RPC**: `export_my_account_data` (inclui arquivados).

## Para o próximo agente
1. Ler `SESSION.md` + este INDEX + `MEMORY.md`.
2. Pausar jornada: decidir se tempo pausado **sai** do R$/hora antes de migrar.
3. Não inventar GPS/offline/pagamentos.
4. Fatia vertical + testes de cálculo + E2E local.
