# Roadmap

## Fase 0 — Fundação

- Repositório.
- Configuração Next.js/TypeScript.
- Supabase/Auth.
- Design system básico.
- Variáveis de ambiente.
- CI e lint.

## Fase 1 — MVP financeiro

- Onboarding.
- Veículos.
- Aplicativos.
- Jornadas (várias plataformas simultâneas).
- Receitas.
- Despesas.
- Dashboard.
- Histórico.
- Relatórios básicos.
- Exportação CSV.

## Fase 1.5 — Custo operacional estimado por km

- Spec: `docs/custo-operacional-km-spec.md`.
- **Prompt 16 (feito):** config por veículo, guia de manutenção, seguro/depreciação opt-in, snapshot em `start_journey`.
- **Prompt 17 (feito):** custo/lucro estimado por km no dashboard, relatório e drill-down (badges Lançado/Estimado).
- Opt-in; sem lucro por aplicativo; sem backfill; CSV transacional intacto.

## Fase 1.6 — Aparência (dark mode)

- **Prompt 18 (feito):** tema Sistema / Claro / Escuro, persistência local por dispositivo, tokens acessíveis, Conta → Aparência.
- Sem sync entre aparelhos; sem mudança de domínio/banco.

## Fase 1.7 — Fechamento V1 (piloto público)

- **Prompt 20 (feito):** privacidade pública, export JSON, solicitação de exclusão via suporte, saúde `/api/health`, seguro estruturado (categoria) e alerta de duplicidade.
- Canal oficial: `suporte@csaanalytics.com.br`.
- Fora do V1: pagamentos, Uber/99 auto, GPS, offline financeiro, analytics pagos, exclusão automática.

## Fase 2 — Retenção

- Metas.
- Despesas recorrentes.
- Manutenção preventiva.
- Notificações.
- PWA/offline básico.
- Anexos de comprovantes.

## Fase 3 — Inteligência operacional

- GPS no navegador.
- Cálculo de distância.
- Sugestões de horários e plataformas.
- Análise de rentabilidade.
- Assistente com IA.

## Fase 4 — Android Companion

- GPS em segundo plano.
- Sincronização segura.
- Sessões automáticas.
- Leitura de tela somente após validação técnica, jurídica e de políticas das plataformas.

## Fase 5 — Produto completo

- App Android standalone.
- Comunidade.
- Radar de eventos.
- Gestão de frotas.
- Painel para locadoras e parceiros.

