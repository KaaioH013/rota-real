# Índice do projeto

## Produto

- `PRODUCT.md`: visão, público, posicionamento e princípios.
- `MVP_SPEC.md`: escopo funcional e critérios de aceite.
- `ROADMAP.md`: evolução por fases.
- `docs/custo-operacional-km-spec.md`: custo operacional estimado por km (config + snapshot + métricas UI).
- `src/features/finance/estimated-operating.ts`: totais estimados do período a partir dos snapshots.
- `src/features/theme/`: preferência de aparência (Sistema/Claro/Escuro) e controle na Conta.

## Engenharia

- `ARCHITECTURE.md`: stack, módulos, segurança e evolução.
- `DATA_MODEL.md`: entidades e regras de dados.
- `AGENTS.md`: instruções gerais para o Cursor.
- `.cursor/rules/`: regras persistentes de implementação.

## Código

- `src/app/`: rotas Next.js (App Router).
- `src/lib/`: env, utilitários e clientes Supabase.
- `src/features/auth/`: login, cadastro, recuperação e sessão.
- `src/features/onboarding/`: onboarding e persistência de perfil/veículo/plataformas.
- `supabase/migrations/`: schema SQL versionado.
- `src/components/`: componentes visuais básicos.
- `.env.example`: URL do Supabase + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` + `NEXT_PUBLIC_SITE_URL`; anon só como fallback.

## Execução

- `CURSOR_PROMPT.md`: prompt inicial consolidado.
- `MEMORY.md`: decisões e contexto que não devem ser esquecidos.

