# Rota Real — Memory Index
> Atualizado: 2026-08-20 15:25

## Resumo executivo
- SaaS/PWA mobile-first para gestão financeira de motoristas de app (lançamento manual no MVP).
- Stack: Next.js 16 App Router, React 19, TypeScript estrito, Tailwind 4, Zod 4, Supabase (Auth + Client + SQL/RLS), Vitest.
- Fase 1 (MVP financeiro) implementada: auth, onboarding, jornadas, receitas/despesas, dashboard, histórico, relatório/CSV, PWA.
- Dinheiro em centavos inteiros; soft-delete via RPC `archive_*`; períodos grandes com paginação PostgREST (`fetchAllPages`).
- Produção: `https://rotareal.csaanalytics.com.br` (Vercel); secrets só em `.env*` (nunca no git).
- Working tree limpa em `main` @ `643480b` (sync com `origin/main`).

## Mapa do repositório
| Caminho | Papel | Notas |
|---------|-------|-------|
| `src/app/` | Rotas App Router | `(auth)`, `/app/*`, onboarding, conta, offline, callback |
| `src/features/` | Domínio por módulo | auth, onboarding, journeys/shifts, revenues, expenses, finance, dashboard, reports, vehicles, settings |
| `src/lib/` | Env, utils, clientes Supabase | Sem secrets no browser |
| `src/components/` | UI reutilizável | Mobile-first |
| `supabase/migrations/` | Schema + RLS + RPCs | Até fase 1k (scale/archive harden) |
| `docs/` | Manual + planos Superpowers | Manual usuário inclui PWA |
| `MEMORY.md` / `MVP_SPEC.md` / `ARCHITECTURE.md` | Fonte canônica de produto | Preservar decisões |
| `.cursor/rules/` | Regras Cursor | core, product, architecture |
| `public/` | Brand, SW, offline assets | PWA sem cache de dados/sessão |

## Domínio / produto
- Público: motoristas (Uber, 99, inDrive, particular, outros).
- Núcleo: jornada com várias plataformas; tempo de turno (não “online real”); lucro total da jornada.
- Fora do MVP: leitura de tela, GPS background, app nativo, integração automática com apps.
- Soft-delete de lançamentos; preferir arquivar a apagar.

## Stack e ferramentas
- Next 16.3 / React 19 / Zod 4 / `@supabase/ssr` + `supabase-js` / Tailwind 4 / Vitest / Prettier+ESLint.
- Deploy Vercel; Auth redirects via `NEXT_PUBLIC_SITE_URL` (não `VERCEL_URL`).
- Chave pública: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (anon só fallback). Sem Prisma/Drizzle.

## Decisões e convenções
- Regras de domínio fora da UI; cálculos financeiros puros e testáveis.
- Toda entrada externa validada com Zod; operações de DB respeitam `user_id` + RLS.
- Datas UTC no banco; exibição no fuso do usuário.
- Archive: RPC `archive_revenue` / `archive_expense` (SECURITY DEFINER) — UPDATE sozinho falha por RLS SELECT.
- Dashboard/relatório/CSV: paginação 1000; histórico UI 15/página.
- Troca de senha exige AMR `recovery`; onboarding/conta via `save_workspace`.
- Limites: R$100k/lançamento, 2000 km, 500 L, R$100/L, 36 h.
- PWA: manifest + ícones `public/brand`; SW nativo; offline só `/offline`.

## Estado atual do trabalho
- MVP Fase 1 entregue e endurecido (soft-delete, ownership veículo, recovery, PostgREST scale).
- PWA instalável + manual do usuário atualizado.
- Próximo natural (Roadmap Fase 2): metas, recorrentes, manutenção, notificações, anexos — **não iniciar sem pedido**.
- Abertos de produto: nome/identidade final, cobrança, plano gratuito, GPS/Companion.

## Arquivos-chave
| Caminho | Uma linha |
|---------|-----------|
| `MEMORY.md` | Decisões que não podem ser esquecidas |
| `MVP_SPEC.md` | Escopo e aceite do MVP |
| `ARCHITECTURE.md` | Stack, PWA, segurança |
| `DATA_MODEL.md` | Entidades e regras de dados |
| `src/features/finance/` | Cálculos de lucro (centavos) |
| `src/features/journeys/` + `shifts/` | Jornadas / tempo de turno |
| `supabase/migrations/*fase_1*` | Schema, RLS, archive RPCs |
| `.env.example` | Vars públicas necessárias |
| `docs/manual-usuario.md` | Manual + instalação PWA |
| `docs/manual-usuario.pdf` | PDF do manual (gerar com `python scripts/generate-manual-pdf.py`) |
| `docs/checklist-piloto.md` | Checklist de aceite do piloto (7 dias) |
| `docs/observabilidade.md` | Saúde `/api/health` e logs sem PII |
| `src/app/privacidade/page.tsx` | Política objetiva + suporte |
| `AGENTS.md` | Instruções para agentes |

## Glossário local
- **Jornada / turno**: período iniciado/encerrado pelo usuário (não tempo online real).
- **Archive RPC**: soft-delete seguro que contorna RLS do SELECT no UPDATE.
- **fetchAllPages**: leitura completa PostgREST sem truncar totais.
- **Publishable key**: chave pública Supabase atual; anon = legado.

## Para o próximo agente
1. Ler `MEMORY.md` + este INDEX + `SESSION.md` antes de codar.
2. Não expandir para Fase 2 sem confirmação explícita.
3. Qualquer alteração financeira: testes em funções puras + centavos.
4. Soft-delete só via RPCs de archive; nunca “delete físico” de lançamentos.
5. Não commitar `.env.local`; validar RLS/`user_id` em mudanças de schema.
6. Seguir `.cursor/rules/` e fatia vertical por vez (`AGENTS.md`).
