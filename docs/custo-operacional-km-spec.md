# Spec — Custo Operacional Estimado por KM

Status: **fundação implementada (Prompt 16)** — configurador + snapshot; métricas de UI no Prompt 17.  
Escopo: decisão de produto + arquitetura.  
Valores: sempre em **centavos inteiros**.  
Fora desta fase: lucro por aplicativo / rateio de despesas gerais; CSV de custos; métricas no dashboard (Prompt 17).

---

## Decisões aprovadas no Prompt 16

- Lucro líquido atual permanece a métrica principal.
- Snapshots só em jornadas novas; **sem backfill** (`snap_cost_rates_at` null = legado).
- Seguro estimated vs manual: alerta de duplicidade, sem bloquear lançamento.
- Configurador opt-in: Conta → Veículos → veículo → “Custos estimados”.
- Linguagem: sempre “estimado”; nunca “custo real” para depreciação/seguro/manutenção futura.

### Fórmulas (centavos/km, `Math.round` / `round` no SQL)

- Item manutenção: `round(total_cost_cents / life_km)`; guiado = soma dos ativos.
- Depreciação: `round((valor_atual − residual) / km_restantes)` se residual ≤ atual e km > 0.
- Seguro estimated: `round(mensal_cents / km_mensais_estimados)`.
- Fallback sem config: `round(maintenance_cost_per_km * 100)`.

### Modelo

- `vehicle_cost_configs` (1:1 veículo), `vehicle_maintenance_items` (arquivar, sem DELETE na UI).
- Snapshot em `journeys`: `snap_maintenance_cents_per_km`, `snap_depreciation_cents_per_km`, `snap_insurance_cents_per_km`, modos, `snap_cost_config_version`, `snap_cost_rates_at`.
- Imutável após criação (trigger). Editar config não altera jornadas já iniciadas.

---

## 1. Resumo executivo

O Rota Real já calcula faturamento, despesas de caixa lançadas, manutenção estimada (`maintenance_cost_per_km`), lucro líquido, km, R$/km e R$/hora. Esta spec define como evoluir para um **custo operacional estimado por km** e um **lucro líquido estimado por km**, com linguagem honesta e histórico estável.

Princípios:

1. **Separar o que foi lançado do que é estimativa.** Nunca chamar estimativa de “custo real” sem qualificador.
2. **Não inventar número.** Métrica incompleta mostra “—” e explica o que falta.
3. **Configuração nova não reescreve o passado.** Taxas usadas em jornadas encerradas ficam congeladas (snapshot).
4. **Opt-in.** Quem não configurar depreciação/seguro continua vendo o MVP atual (manutenção + despesas lançadas).
5. **Sem lucro por app nesta fase.** Despesa geral não tem regra de rateio.

---

## 2. Definições de produto

### 2.1 Glossário (nomes na UI)

| Nome na UI | O que é | Entra | Não entra |
|------------|---------|-------|-----------|
| **Custo registrado por km** | Despesas de caixa lançadas ÷ km do recorte | Combustível, pedágio, alimentação, manutenção **lançada**, etc. | Manutenção reserva, depreciação, seguro estimado |
| **Reserva estimada de manutenção por km** | Provisão para desgaste futuro | Configuração do veículo (guiada ou manual) | Despesa já lançada na categoria manutenção |
| **Depreciação futura estimada por km** | Perda de valor do veículo ao rodar | Valor atual − residual ÷ km restantes | Preço original de compra (opcional, não obrigatório) |
| **Seguro/fixos estimados por km** | Custos fixos opt-in diluídos por km **planejado** | Seguro mensal ÷ km mensais estimados (apps) | Seguro lançado manualmente como despesa (evita duplicar) |
| **Custo operacional estimado por km** | Soma dos componentes disponíveis | Registrado + reservas/estimativas configuradas | Componentes não configurados (não zera; marca parcial) |
| **Lucro líquido estimado por km** | (Faturamento − custos do recorte) ÷ km | Mesma base do lucro, com custos operacionais estimados | Lucro por aplicativo |

### 2.2 Relação com o lucro atual do MVP

Hoje:

```
manutenção_estimada = km × maintenance_cost_per_km
despesas_totais = despesas_de_caixa + manutenção_estimada
lucro_líquido = faturamento − despesas_totais
```

Depois (opt-in, por veículo/jornada):

```
custo_registrado = despesas_de_caixa
reserva_manutenção = km × taxa_manutenção_snapshot
depreciação = km × taxa_depreciação_snapshot   # se configurada
seguro_fixos = km × taxa_seguro_snapshot     # se opt-in e não marcado como “já lanço manual”
custo_operacional_estimado = custo_registrado + reserva_manutenção + depreciação + seguro_fixos
lucro_líquido_estimado = faturamento − custo_operacional_estimado
```

**Lucro líquido (MVP)** permanece: faturamento − (caixa + manutenção estimada).  
**Lucro líquido estimado** é o indicador novo, exibido com rótulo “estimado” quando inclui depreciação e/ou seguro.

### 2.3 Regra obrigatória de linguagem

- “Custo real” / “custo verdadeiro” → **proibido** para totais que misturem estimativa.
- Preferir: “lançado”, “registrado”, “reserva estimada”, “estimado”, “parcial”.
- No drill-down: cada linha com badge **Lançado** ou **Estimado**.

---

## 3. Modelo de depreciação (recomendado)

### 3.1 Problema

Muitos motoristas compraram usado e **não sabem** o preço original. Modelo baseado em preço de compra + vida útil total é frágil.

### 3.2 Modelo recomendado (MVP): valor atual → residual → km restantes

Campos no veículo (todos opcionais até o usuário optar):

| Campo | Tipo | Unidade | Descrição |
|-------|------|---------|-----------|
| `estimated_current_value_cents` | int | centavos | Quanto vale hoje (estimado pelo motorista) |
| `expected_residual_value_cents` | int | centavos | Quanto espera receber na troca/revenda |
| `odometer_current_km` | numeric | km | Hodômetro atual (opcional, ajuda UI) |
| `odometer_target_km` | numeric | km | Hodômetro planejado na troca **ou** |
| `remaining_km_to_trade` | numeric | km | Km restantes até a troca (alternativa direta) |

**Fórmula (centavos por km, inteiro):**

```
perda_total_cents = max(0, estimated_current_value_cents − expected_residual_value_cents)
km_restantes = remaining_km_to_trade
               OU max(0, odometer_target_km − odometer_current_km)

depreciation_cents_per_km = floor(perda_total_cents / km_restantes)
  se km_restantes > 0 e perda_total_cents > 0
senão: depreciação indisponível (não inventar 0 como se fosse “sem depreciação”)
```

Usar `floor` (ou regra documentada de arredondamento) de forma consistente; preferência: **arredondar para o inteiro mais próximo** (`Math.round`) alinhado ao padrão atual de `maintenanceCostPerKm * 100`, desde que testes travem a regra.

### 3.3 Comportamento com dados incompletos

| Situação | UI |
|----------|-----|
| Nenhum campo de depreciação | Componente omitido; custo operacional = parcial sem depreciação |
| Valor atual preenchido, residual ou km faltando | “Falta residual / km até a troca” |
| Residual ≥ valor atual | Aviso: “Com esses valores a depreciação fica zerada” + taxa 0 **só se o usuário confirmar** |
| km restantes = 0 | Indisponível |

### 3.4 Edição futura

- Editar valores no veículo **não** altera jornadas já encerradas (snapshot).
- Jornadas abertas: ver §6 (snapshot na abertura).
- Texto: “Essa mudança vale para as **próximas** jornadas.”

### 3.5 Transparência (exemplos de copy)

> Depreciação estimada: R$ 0,18/km  
> Base: valor atual R$ 45.000 − residual R$ 25.000 ÷ 110.000 km restantes.  
> Não é despesa de caixa; é perda de valor do veículo ao rodar.

---

## 4. Manutenção guiada

### 4.1 Objetivo

Chegar a uma **reserva estimada de manutenção por km** de forma compreensível, sem obrigar planilha.

### 4.2 Componentes sugeridos (MVP)

Cada item:

| Campo | Descrição |
|-------|-----------|
| `enabled` | Inclusão opcional |
| `label` | Ex.: Pneus, Óleo/filtros, Revisões, Freios, Outros |
| `total_cost_cents` | Custo total estimado do ciclo |
| `life_km` | Vida útil em km |
| `cents_per_km` | `round(total_cost_cents / life_km)` se `life_km > 0` |

Componentes iniciais:

1. Pneus  
2. Óleo e filtros  
3. Revisões / serviços periódicos  
4. Freios  
5. Gerais / outros  

### 4.3 Totais

```
suggested_maintenance_cents_per_km = soma(cents_per_km dos enabled com life_km > 0)
```

O usuário pode:

- aceitar o sugerido → grava em `maintenance_cost_per_km` (compatível com hoje) **e** guarda breakdown em JSON/tabela;
- **sobrescrever manualmente** um valor único (`maintenance_cost_per_km` manual) → breakdown fica como “referência”, com flag `maintenance_rate_source = 'manual' | 'guided'`.

### 4.4 Compatibilidade com `maintenance_cost_per_km`

| Usuário | Migração |
|---------|----------|
| Já tem valor > 0 | Continua igual. No configurador: “Você já usa R$ X/km. Pode manter ou montar um guia.” Sem obrigatoriedade. |
| Valor = 0 | Pode ficar 0 (sem reserva) ou abrir o guia. |
| Completa o guia | Atualiza `maintenance_cost_per_km` = sugerido (ou manual). Histórico antigo **não** recalcula. |

Histórico: jornadas antigas seguem usando a taxa que estava no veículo **na época do snapshot** (após feature) ou, no backfill legado, apenas o `maintenance_cost_per_km` atual do veículo **não** deve reescrever lucro passado — ver §6.3.

### 4.5 Duplicidade com despesa “manutenção” lançada

- **Lançamento** = gasto que já saiu do bolso (entra no custo registrado).  
- **Reserva** = provisão por km (estimada).  
- Copy no guia: “Se você já lança toda manutenção como despesa, pode zerar a reserva para não contar duas vezes.”  
- Não bloquear por regra automática (motorista decide).

---

## 5. Seguro e custos fixos

### 5.1 Problema do rateio pelo km real do mês

`seguro_mensal / km_rodados_no_mês` **distorce** meses fracos (R$/km explode) e meses fortes (R$/km some). Isso treina o motorista no sentido errado.

### 5.2 Modelo recomendado (opt-in)

| Campo | Unidade | Descrição |
|-------|---------|-----------|
| `insurance_enabled` | bool | Opt-in |
| `insurance_monthly_cents` | centavos | Prêmio mensal estimado |
| `estimated_monthly_app_km` | km | Km mensais **esperados** rodando app |
| `insurance_cents_per_km` | derivado | `round(insurance_monthly_cents / estimated_monthly_app_km)` |

```
se insurance_enabled e estimated_monthly_app_km > 0:
  insurance_cents_per_km = round(insurance_monthly_cents / estimated_monthly_app_km)
senão:
  componente ausente
```

A taxa é **estável** mês a mês até o motorista mudar a configuração; não depende do km real do período.

### 5.3 Outros fixos (futuro, não implementar agora)

Mesma mecânica: mensal ÷ km mensais estimados. Exemplos: rastreamento, aluguel de plataforma, IPVA/12. Fica só como extensão documentada.

### 5.4 Evitar duplicidade com lançamento manual

- Flag no veículo: `insurance_also_logged_as_expense` (default false).  
- Se true: **não** soma `insurance_cents_per_km` no custo operacional estimado; mostra aviso “Você marca que já lança o seguro como despesa.”  
- Se false e ainda assim lançar despesa “seguro”: o sistema **não** detecta automaticamente no MVP da feature; o drill-down alerta em texto estático no configurador.

---

## 6. Histórico e consistência temporal (decisão central)

### 6.1 Comparativo

| Estratégia | Prós | Contras | Veredito |
|------------|------|---------|----------|
| Snapshot na **abertura** da jornada | Trava taxas no início do turno; mudança mid-shift não afeta | Precisa gravar taxas antes do km existir | **Recomendado** |
| Snapshot no **encerramento** | Só grava quando km existe | Mudança de config durante a jornada aberta altera o resultado do turno | Aceitável só se jornada for curta; inferior |
| Perfis com vigência (tabela de rates por data) | Auditoria rica | Complexidade alta para MVP | Fase posterior |
| Aplicação retroativa simplificada (“aplicar a tudo”) | Fácil de codar | Destrói confiança | **Rejeitado** como padrão |

### 6.2 Recomendação: snapshot na abertura da jornada

No `start_journey` (ou imediatamente após sucesso da RPC), persistir na jornada (colunas ou JSONB versionado):

| Campo snapshot | Conteúdo |
|----------------|----------|
| `snap_maintenance_cents_per_km` | Taxa efetiva de manutenção |
| `snap_depreciation_cents_per_km` | null se não configurada |
| `snap_insurance_cents_per_km` | null se off / duplicidade |
| `snap_cost_rates_at` | timestamptz UTC da captura |
| `snap_cost_config_version` | inteiro monotônico por veículo (incrementa a cada save do configurador) |

No **encerramento**:

```
reserva = km × snap_maintenance_cents_per_km
deprec = km × coalesce(snap_depreciation_cents_per_km, 0)  # só se não-null; se null, componente N/A
seguro = km × coalesce(snap_insurance_cents_per_km, 0)     # idem
```

Dashboard ao vivo (jornada aberta): usa o snapshot da própria jornada (não a config atual).

### 6.3 Jornadas legadas (antes da feature)

- Sem colunas de snapshot: comportamento = MVP atual (só `maintenance_cost_per_km` **do veículo no momento do cálculo** é o gap histórico conhecido).  
- **Backfill:** não recalcular lucro antigo com taxas novas. Opções:
  1. **Preferida:** deixar legado sem snapshot; UI marca “Cálculo legado (só manutenção do veículo atual)” **ou** melhor: no deploy, backfill one-shot gravando snapshot = taxa de manutenção **então** lida do veículo **sem** depreciação/seguro (ainda imperfeito se o usuário mudou manutenção no passado, mas honesto quanto ao limite).
  2. **Melhor esforço:** backfill `snap_maintenance` = `vehicles.maintenance_cost_per_km` atual + `snap_*` null; documentar que manutenção legada pode não refletir o valor da época.

Critério de aceite: **salvar configurador hoje não muda números de jornadas encerradas que já tenham snapshot.**

### 6.4 Configuração alterada no meio do mês

- Jornadas já abertas: mantêm snapshot da abertura.  
- Novas jornadas: novo snapshot.  
- Relatório do mês: mistura taxas por jornada — correto e explicável no drill-down (“esta jornada usou R$ 0,40/km de manutenção; aquela R$ 0,55”).

### 6.5 Veículo arquivado / múltiplos veículos

- Snapshot já gravado na jornada: permanece (histórico legível).  
- Veículo arquivado: configurador somente leitura ou bloqueado; jornadas futuras não usam esse veículo.  
- Filtro por veículo: agrega usando snapshots de cada jornada do filtro.

---

## 7. Fórmulas (centavos) e exemplos

### 7.1 Símbolos

- `R` = soma receitas ativas (centavos)  
- `C` = soma despesas de caixa ativas (centavos)  
- `km` = quilômetros da jornada/período  
- `m`, `d`, `s` = taxas snapshot (centavos/km); null = componente ausente  

```
custo_registrado_por_km = km > 0 ? floor(C / km) : N/A     # ou round; travar em testes
# Preferência de produto: round half up / Math.round, documentado.

reserva_manutenção = km * m
depreciação_est = (d != null) ? km * d : N/A
seguro_est = (s != null) ? km * s : N/A

custo_op_estimado = C + reserva_manutenção
  + (d != null ? depreciação_est : 0)
  + (s != null ? seguro_est : 0)
# Se d ou s null: flag "estimativa_parcial" = true

lucro_liq_estimado = R − custo_op_estimado
lucro_liq_estimado_por_km = km > 0 ? round(lucro_liq_estimado / km) : N/A
custo_op_estimado_por_km = km > 0 ? round(custo_op_estimado / km) : N/A
```

**km zero:** todas as métricas “por km” = “—”; totais absolutos ainda podem existir (receita/despesa avulsa sem jornada — fora do “por km da jornada”).

### 7.2 Exemplo A — completo

Veículo:

- manutenção (guiada) = 40 centavos/km (R$ 0,40)  
- depreciação = 18 centavos/km  
- seguro = R$ 300,00/mês ÷ 2.500 km = 12 centavos/km  
- jornada: 100 km, faturamento R$ 350,00 (35000), despesas caixa R$ 80,00 (8000)

```
reserva = 100 × 40 = 4000
deprec  = 100 × 18 = 1800
seguro  = 100 × 12 = 1200
custo_op = 8000 + 4000 + 1800 + 1200 = 15000  → R$ 150,00
lucro_est = 35000 − 15000 = 20000 → R$ 200,00
custo_op/km = 150 centavos → R$ 1,50/km
lucro_est/km = 200 centavos → R$ 2,00/km
```

Lucro MVP (só caixa + manutenção): `35000 − (8000+4000) = 23000` (R$ 230,00) — mostrar lado a lado com rótulos claros.

### 7.3 Exemplo B — incompleto

- manutenção = 25 centavos/km  
- depreciação não configurada  
- seguro off  
- 50 km, R$ 100,00 receita, R$ 30,00 despesas  

```
custo_op_parcial = 3000 + 50×25 = 4250
estimativa_parcial = true (falta depreciação; seguro não optado ≠ “falta”)
lucro_est_parcial = 10000 − 4250 = 5750
por km: mostrar números + chip “Parcial — falta depreciação”
```

Não preencher depreciação com 0 silenciosamente.

### 7.4 Casos-limite

| Caso | Comportamento |
|------|----------------|
| km zero | “—” em /km; banner “Informe km ao encerrar” |
| Jornada sem receita | Lucro estimado negativo ou zero conforme custos; ainda mostra custo/km se km > 0 |
| Despesa geral | Entra 100% no custo registrado da jornada; **sem** rateio por app |
| Veículo arquivado | Snapshot antigo permanece; sem novas jornadas |
| Múltiplos veículos | Cada jornada carrega snapshot do veículo usado |
| Filtro de período | Soma jornadas do filtro; /km do período = totais ÷ km do período (não média das taxas) |
| Config mid-mês | Ver §6.4 |
| Seguro config + lançado | Se flag “já lanço”: só entra no registrado; se não: risco de dupla contagem — educar no configurador |

---

## 8. UX e rastreabilidade (mobile)

### 8.1 Entrada

1. **Conta → Veículos → [veículo] → “Custo por km (estimado)”**  
2. Atalho opcional no onboarding avançado (não bloquear primeiro uso).

### 8.2 Configurador (passos)

1. **Manutenção** — guia (componentes) ou valor manual; preview R$/km.  
2. **Depreciação** — valor atual, residual, km restantes; preview ou “faltam dados”.  
3. **Seguro** — opt-in; mensal + km estimados; checkbox “já lanço como despesa”.  
4. **Resumo** — taxa total estimada + o que é parcial + aviso “vale para próximas jornadas”.

### 8.3 Dashboard

- Manter **Lucro líquido** (MVP) como número principal se não houver depreciação/seguro.  
- Quando houver componentes extras: card secundário **“Lucro líquido estimado”** com hint.  
- **Custo operacional estimado / km** e **Lucro estimado / km** com link para drill-down.  
- Sem dados: “—” + “Configure custo por km”.

### 8.4 Relatório / CSV (futuro)

- Colunas novas opcionais: taxas snapshot e totais estimados.  
- CSV não deve parecer “fato contábil” sem legenda.

### 8.5 Drill-down

Lista:

- Faturamento (lançado)  
- Despesas de caixa (lançado) → subpor categoria  
- Reserva de manutenção (estimado) × km  
- Depreciação (estimado) ou “não configurada”  
- Seguro/fixos (estimado) ou “desligado / já lançado”  
- = Lucro líquido estimado  

Uma frase: “Alterar a configuração do veículo não muda jornadas já iniciadas.”

### 8.6 Estados

| Estado | UI |
|--------|-----|
| Só MVP | Igual hoje |
| Parcial | Chip âmbar “Estimativa parcial” |
| Completo (m+d+s) | Chip “Estimativa completa (ainda não é caixa)” |
| Faltam dados | CTA “Completar depreciação” |

Em poucos segundos o motorista deve ver: lucro (MVP), custo/km estimado, o que foi lançado vs reserva, o que falta.

---

## 9. Plano de implementação futuro (sem codar agora)

### Fase A — Schema e compatibilidade

- Migration: campos de depreciação/seguro no `vehicles`; breakdown manutenção (JSONB ou tabela filha); colunas snapshot em `journeys`.  
- `cost_config_version` no veículo.  
- RLS: mesmas regras `user_id`.  
- Backfill: snapshots legados conforme §6.3.  
- **Não** alterar produção nesta spec.

### Fase B — Domínio puro

- Funções em `features/finance` (centavos, testáveis).  
- Estender `summarizeJourney` / `summarizePeriod` com inputs de snapshot (não ler veículo “ao vivo” para histórico).

### Fase C — RPCs / actions

- RPC ou action `save_vehicle_cost_config` (Zod).  
- Estender `start_journey` para gravar snapshot.  
- Sem `service_role` no browser.

### Fase D — UI

- Configurador mobile; dashboard; detalhe; relatório.  
- Manual do usuário.

### Fase E — Testes

- Unitários: fórmulas, km 0, nulls, parcial.  
- Autorização/isolamento.  
- E2E local: configurar → jornada → mudar config → jornada antiga inalterada.

### Rollout

1. Feature flag / campos null = comportamento MVP.  
2. Opt-in por veículo.  
3. Sem forçar preenchimento no onboarding inicial.

### Riscos e irreversíveis

| Risco | Mitigação |
|-------|-----------|
| Recalcular histórico | Proibido por padrão; snapshot |
| Dupla contagem seguro/manutenção | Flags + copy |
| Complexidade de perfis por vigência | Adiar |
| Arredondamento | Uma regra + testes |
| `maintenance_cost_per_km` numeric hoje vs centavos | Converter na borda; snapshot em **centavos/km inteiros** |

### Critérios de aceite (futuros)

1. Nomes honestos na UI.  
2. Mudar config não altera jornadas com snapshot.  
3. Parcial não inventa zero.  
4. km 0 → “—”.  
5. Múltiplos veículos isolados.  
6. Testes de cálculo e isolamento verdes.  
7. Manual atualizado.

---

## 10. Decisões assumidas nesta spec

1. Depreciação por **valor atual − residual ÷ km restantes**.  
2. Seguro por **mensal ÷ km mensais estimados** (não ÷ km real do mês).  
3. Snapshot de taxas na **abertura** da jornada.  
4. Manutenção guiada alimenta / convive com `maintenance_cost_per_km`.  
5. Sem lucro por aplicativo.  
6. Opt-in; MVP atual permanece o padrão.  
7. Dinheiro em centavos inteiros; taxas snapshot em centavos/km inteiros.

---

## 11. Até 5 decisões que precisam validação de produto antes de codar

1. **Lucro principal no dashboard:** manter o lucro MVP como herói e o “estimado” como secundário, ou inverter quando depreciação/seguro estiverem ativos?  
2. **Backfill legado:** aceitar imperfeição (snapshot = manutenção atual no deploy) ou deixar jornadas antigas sem snapshot e só marcar “legado”?  
3. **Seguro:** a flag “já lanço como despesa” é suficiente, ou bloquear categoria “seguro” nas despesas quando o estimado estiver ligado?  
4. **Onboarding:** expor o configurador no primeiro veículo ou só depois, em Conta/Veículos?  
5. **CSV:** incluir colunas estimadas no MVP da feature ou só na UI/drill-down primeiro?

---

## 12. Referências internas

- Lucro MVP atual: `MVP_SPEC.md`, `src/features/finance/calc.ts`.  
- Veículo / `maintenance_cost_per_km`: `DATA_MODEL.md`.  
- Roadmap: item ligado em `ROADMAP.md` (pós-MVP / retenção).
