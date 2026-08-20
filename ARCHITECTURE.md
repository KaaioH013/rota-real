# Arquitetura

## Direção

Construir um SaaS web/PWA modular. O backend deve ser independente da interface para permitir futuramente um app Android completo e um Android Companion.

## Stack recomendada

- Next.js com App Router.
- React e TypeScript.
- Tailwind CSS e shadcn/ui.
- Supabase Auth.
- PostgreSQL via Supabase.
- Sem Prisma e sem Drizzle neste momento; persistência via Supabase Client, SQL migrations, RLS e tipos gerados.
- Zod para validação compartilhada.
- React Hook Form para formulários.
- Recharts para gráficos.
- Vitest para testes unitários.
- Playwright para fluxos críticos.
- PWA com `manifest.webmanifest` e service worker nativo mínimo (`public/sw.js`), sem `next-pwa`.
- Service worker: cache só de assets estáticos versionados e da página `/offline` genérica. Não cacheia `/app`, auth, APIs nem HTML com sessão/dados financeiros.
- Registro do SW apenas em produção; atualização detectável sem `skipWaiting` automático (não força reload no meio de formulário/jornada).
- Offline limitado: mensagem clara de indisponibilidade; sem lançamentos offline.
- Vercel para deploy inicial.
- `NEXT_PUBLIC_SITE_URL` é a URL pública explícita (e-mails de Auth). Não usar `VERCEL_URL`.

## Módulos

```text
src/
  app/                 rotas e páginas
  components/          componentes visuais reutilizáveis
  features/auth/       autenticação
  features/dashboard/  indicadores
  features/journeys/   jornadas com múltiplas plataformas
  features/finance/    cálculos de lucro
  features/revenues/   receitas
  features/expenses/   despesas
  features/vehicles/   veículos
  features/reports/    relatórios
  features/settings/   configurações
  lib/                 banco, auth, validações e utilitários
  server/              ações e serviços de domínio
  types/               tipos compartilhados
```

## Regras de arquitetura

- Componentes de UI não calculam regras financeiras diretamente.
- Cálculos ficam em funções puras testáveis.
- Toda entrada externa é validada com Zod.
- Toda query é filtrada pelo `user_id` no servidor e protegida por RLS.
- Valores monetários devem usar centavos inteiros ou `numeric`, nunca `float`.
- Datas devem ser armazenadas em UTC e exibidas no fuso do usuário.
- Exclusão física deve ser evitada para lançamentos financeiros; preferir arquivamento.
- Arquivamento financeiro usa RPCs `archive_revenue` / `archive_expense` (SECURITY DEFINER necessário por conflito SELECT×UPDATE no soft-delete).
- Leituras de período (dashboard, relatório, CSV) usam fetch paginado até esgotar o resultado; histórico pagina a lista de jornadas na UI.
- Nenhum segredo pode ir para o frontend.

## Evolução para Android

```text
PWA/SaaS atual
        ↓
API autenticada
        ↓
Android Companion futuro
        ├── GPS em segundo plano
        ├── sessões de jornada
        └── leitura de tela, se validada
```

O SaaS puro não deve prometer leitura de tela nem GPS confiável em segundo plano. Essas funções exigirão um componente Android separado.

