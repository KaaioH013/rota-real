# Memória do projeto

## Decisões confirmadas

- O produto será SaaS/PWA, não um APK isolado.
- O MVP terá lançamento manual de dados.
- O sistema separará Uber, 99, inDrive, particular e outros.
- O usuário poderá iniciar e encerrar jornadas.
- Uma jornada pode ter várias plataformas simultâneas (ex.: Uber e 99).
- O tempo inicial será tempo de jornada registrado, não tempo online real.
- Lucro principal é o lucro total da jornada; sem ganho por hora por aplicativo no MVP.
- O produto usará `csaanalytics.com.br`.
- Subdomínio recomendado: `rotareal.csaanalytics.com.br`.
- O produto deverá evoluir para app Android standalone e Android Companion.
- Leitura de tela e GPS em segundo plano ficam fora do MVP.

## Contexto de negócio

- Referência de mercado: Rydex.
- Rydex possui leitura de corridas, cálculo por km/hora, GPS, Street View, radar e comunidade.
- A estratégia inicial é validar um núcleo financeiro simples antes de tentar reproduzir esses recursos.

## Fundação (Fase 0)

- Stack inicial: Next.js 16 (App Router), React 19, TypeScript estrito, Tailwind CSS 4.
- Validação com Zod 4; clientes Supabase via `@supabase/ssr` sem chaves no repositório.
- Acesso a dados: Supabase Auth, Supabase Client, SQL migrations, RLS e tipos gerados. Sem Prisma e sem Drizzle neste momento.
- Regras de negócio ficam em funções e serviços próprios.
- Chave pública: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `NEXT_PUBLIC_SUPABASE_ANON_KEY` só como fallback legado.
- Secret e `service_role` nunca no navegador; não inventar chaves reais; não logar valores de chave.
- CI local/GitHub Actions: lint, testes e build.
- URL pública dos e-mails de Auth: `NEXT_PUBLIC_SITE_URL`. Produção: `https://rotareal.csaanalytics.com.br`. Alias Vercel (`https://rota-real.vercel.app`) é só fallback técnico. Não usar `VERCEL_URL` como destino de `redirectTo`.
- Receitas e despesas usam soft-delete (`deleted_at`); SELECT autenticado esconde arquivados. Arquivar é via RPC `archive_revenue` / `archive_expense` (SECURITY DEFINER, `search_path=""`, só `authenticated`, checagem de `auth.uid()`), porque o Postgres aplica a policy SELECT também à nova linha do UPDATE.
- Jornadas também usam soft-delete (`deleted_at`) via RPC `archive_journey` (cascata em receitas/despesas da jornada; jornada aberta recebe `ended_at` para liberar o índice único).
- Dashboard/relatório/CSV carregam períodos com paginação PostgREST (`fetchAllPages`, página 1000) para não truncar totais. Histórico pagina jornadas na UI (15 por página).
- Troca de senha exige AMR `recovery`. Onboarding/conta via `save_workspace`; `vehicle_id` validado por trigger.
- Limites de entrada: até R$ 100.000 por lançamento, 2.000 km/jornada, 500 L, R$ 100/L, 36 h de duração.
- PWA instalável: manifest + ícones em `public/brand`, SW nativo sem cache de dados/sessão; offline só com página genérica `/offline`.
- Veículos: múltiplos ativos por usuário; exatamente um `is_primary` ativo (índice parcial + RPCs `create_vehicle` / `update_vehicle` / `set_primary_vehicle` / `archive_vehicle`). Arquivar = `is_active=false` (sem DELETE). Trigger impede arquivar único ativo ou com jornada aberta. Gestão em `/app/veiculos` via Conta.
- Custos estimados (Fase 1M/1.5): tabelas `vehicle_cost_configs` + `vehicle_maintenance_items` (RLS). Snapshot em `journeys.snap_*` só em jornadas novas. UI opt-in em `/app/veiculos/[id]/custos`.
- Prompt 17: métricas secundárias **Custo estimado/km** e **Lucro estimado/km** no dashboard, relatório e drill-down (`?metric=custo-estimado`), sempre via snapshot. Lucro líquido MVP inalterado. CSV transacional sem mudança. Placeholder migration `20260821141210` removido do repo (nunca aplicado no remoto).
- Prompt 18: tema Sistema/Claro/Escuro com persistência local (`rota-real-theme`), tokens em `globals.css` via `data-theme`, controle em Conta → Aparência. Sem sync entre dispositivos; sem alteração de banco/cálculos/Auth.
- Prompt 19: manual/PDF + checklist do piloto atualizados.
- Prompt 20 (V1 fechamento): `/privacidade`, export JSON autenticado (`export_my_account_data`), solicitação de exclusão por e-mail (`suporte@csaanalytics.com.br`), `/api/health`, categoria estruturada `seguro` + alerta de duplicidade (sem heurística em notas). Sem exclusão automática nem analytics pagos.
- Pausas de jornada (opção A): tabela `journey_pauses`, RPCs `pause_journey` / `resume_journey`; tempo pausado **não** entra no tempo de turno nem no R$/hora; várias pausas por jornada; encerrar fecha pausa aberta.
- E2E autenticado: Docker + Supabase local (`npm run e2e:local`). Writes só em 127.0.0.1/localhost. Guard recusa produção. Sem `supabase link`. CI (`workflow_dispatch`) só o guard; suíte autenticada não roda no Actions.

## Decisões ainda abertas

- Nome final e identidade visual.
- Modelo de cobrança.
- Provedor de pagamentos.
- Necessidade de plano gratuito.
- Custo operacional estimado por km (manutenção guiada, depreciação, seguro): implementado (Prompts 16–17); alerta de duplicidade estruturado no Prompt 20.
- Uso de GPS e Android Companion.
- Exclusão automática de conta / self-service destrutivo.

## Não esquecer

- Não usar floats para dinheiro.
- Não chamar tempo de jornada de “tempo online real”.
- Não colocar leitura de tela no MVP.
- Não misturar regras de cálculo dentro dos componentes visuais.
- Isolar dados por usuário com RLS e validação no servidor.
- Perfil criado por trigger em `auth.users`; onboarding persiste nome, plataformas e veículo.

