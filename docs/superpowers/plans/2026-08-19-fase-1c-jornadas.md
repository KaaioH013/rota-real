# Fase 1C Jornadas Implementation Plan

**Goal:** MVP operacional: jornada com múltiplas plataformas, lançamentos, dashboard, histórico e CSV.

**Architecture:** Tabelas `journeys`, `journey_platforms`, `revenues`, `expenses` + RLS. Cálculos em `src/features/finance/calc.ts` (centavos). UI em `/app/*`. Sem GPS/integrações.

**Conflicts:** `DATA_MODEL.md` ainda descreve `shifts` com uma plataforma. Não há tabela `shifts` no banco atual. Auth/onboarding permanecem. `is_primary` e catálogo de platforms reutilizados.

**Não alterar sem necessidade:** Auth, trigger de perfil, onboarding persistido, env/publishable key.
