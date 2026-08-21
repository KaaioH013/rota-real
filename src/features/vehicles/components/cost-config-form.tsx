"use client";

import { useActionState, useMemo, useState } from "react";
import { saveVehicleCostConfigAction } from "@/features/vehicles/cost-actions";
import {
  centsPerKmToReaisInput,
  centsToReaisInput,
  DEFAULT_GUIDED_ITEMS,
  MAINTENANCE_CATEGORIES,
  MAINTENANCE_CATEGORY_LABELS,
} from "@/features/vehicles/cost-schemas";
import {
  formatCentsPerKm,
  guidedMaintenanceCentsPerKm,
  itemCentsPerKm,
  legacyMaintenanceToCentsPerKm,
  depreciationCentsPerKm,
  insuranceEstimatedCentsPerKm,
} from "@/features/finance/cost-rates";
import { idleFormState } from "@/features/onboarding/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import { parseBrlToCents, parseDecimalInput } from "@/lib/money";
import type {
  VehicleCostConfigRow,
  VehicleMaintenanceItemRow,
  VehicleRow,
} from "@/types/database";

type GuidedItemState = {
  category: (typeof MAINTENANCE_CATEGORIES)[number];
  label: string;
  totalCostReais: string;
  lifeKm: string;
  isActive: boolean;
};

function buildInitialItems(
  items: VehicleMaintenanceItemRow[],
): GuidedItemState[] {
  if (items.length > 0) {
    return items.map((item) => ({
      category: item.category as GuidedItemState["category"],
      label: item.label,
      totalCostReais: centsToReaisInput(item.total_cost_cents),
      lifeKm: String(item.life_km).replace(".", ","),
      isActive: item.is_active,
    }));
  }
  return DEFAULT_GUIDED_ITEMS.map((item) => ({
    category: item.category,
    label: item.label,
    totalCostReais: centsToReaisInput(item.totalCostCents),
    lifeKm: String(item.lifeKm),
    isActive: item.isActive,
  }));
}

type CostConfigFormProps = {
  vehicle: VehicleRow;
  config: VehicleCostConfigRow | null;
  items: VehicleMaintenanceItemRow[];
  saved?: boolean;
};

export function CostConfigForm({
  vehicle,
  config,
  items,
  saved = false,
}: CostConfigFormProps) {
  const [state, formAction, pending] = useActionState(
    saveVehicleCostConfigAction,
    idleFormState,
  );
  const [maintenanceMode, setMaintenanceMode] = useState(
    config?.maintenance_mode ?? "legacy",
  );
  const [insuranceMode, setInsuranceMode] = useState(
    config?.insurance_mode ?? "none",
  );
  const [depreciationEnabled, setDepreciationEnabled] = useState(
    config?.depreciation_enabled ?? false,
  );
  const [guidedItems, setGuidedItems] = useState(() =>
    buildInitialItems(items),
  );
  const [manualReais, setManualReais] = useState(
    centsPerKmToReaisInput(
      config?.maintenance_manual_cents_per_km ??
        legacyMaintenanceToCentsPerKm(Number(vehicle.maintenance_cost_per_km)),
    ),
  );
  const [depCurrent, setDepCurrent] = useState(
    config?.depreciation_current_value_cents != null
      ? centsToReaisInput(config.depreciation_current_value_cents)
      : "",
  );
  const [depResidual, setDepResidual] = useState(
    config?.depreciation_residual_value_cents != null
      ? centsToReaisInput(config.depreciation_residual_value_cents)
      : "",
  );
  const [depKm, setDepKm] = useState(
    config?.depreciation_remaining_km != null
      ? String(config.depreciation_remaining_km).replace(".", ",")
      : "",
  );
  const [insMonthly, setInsMonthly] = useState(
    config?.insurance_monthly_cents != null
      ? centsToReaisInput(config.insurance_monthly_cents)
      : "",
  );
  const [insKm, setInsKm] = useState(
    config?.insurance_estimated_monthly_km != null
      ? String(config.insurance_estimated_monthly_km).replace(".", ",")
      : "",
  );

  const legacyCents = legacyMaintenanceToCentsPerKm(
    Number(vehicle.maintenance_cost_per_km),
  );

  const preview = useMemo(() => {
    let maintenance = legacyCents;
    if (maintenanceMode === "manual_override") {
      maintenance = parseBrlToCents(manualReais) ?? 0;
    } else if (maintenanceMode === "guided") {
      maintenance = guidedMaintenanceCentsPerKm(
        guidedItems.map((item) => ({
          totalCostCents: parseBrlToCents(item.totalCostReais) ?? 0,
          lifeKm: parseDecimalInput(item.lifeKm) ?? 0,
          isActive: item.isActive,
        })),
      );
    }

    let depreciation: number | null = null;
    if (depreciationEnabled) {
      const current = parseBrlToCents(depCurrent);
      const residual = parseBrlToCents(depResidual);
      const remaining = parseDecimalInput(depKm);
      if (current != null && residual != null && remaining != null) {
        const result = depreciationCentsPerKm({
          currentValueCents: current,
          residualValueCents: residual,
          remainingKm: remaining,
        });
        if (result.ok) depreciation = result.centsPerKm;
      }
    }

    let insurance: number | null = null;
    if (insuranceMode === "estimated") {
      const monthly = parseBrlToCents(insMonthly);
      const monthlyKm = parseDecimalInput(insKm);
      if (monthly != null && monthlyKm != null) {
        const result = insuranceEstimatedCentsPerKm({
          monthlyCents: monthly,
          estimatedMonthlyKm: monthlyKm,
        });
        if (result.ok) insurance = result.centsPerKm;
      }
    }

    const reserve =
      maintenance + (depreciation ?? 0) + (insuranceMode === "estimated" ? (insurance ?? 0) : 0);

    return { maintenance, depreciation, insurance, reserve };
  }, [
    legacyCents,
    maintenanceMode,
    manualReais,
    guidedItems,
    depreciationEnabled,
    depCurrent,
    depResidual,
    depKm,
    insuranceMode,
    insMonthly,
    insKm,
  ]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="vehicleId" value={vehicle.id} />

      {pending ? (
        <StatusBanner tone="info">Salvando custos estimados…</StatusBanner>
      ) : null}
      {saved ? (
        <StatusBanner tone="success">
          Custos estimados salvos. Valem para as próximas jornadas.
        </StatusBanner>
      ) : null}
      {state.status === "error" && state.message ? (
        <StatusBanner tone="error">{state.message}</StatusBanner>
      ) : null}

      <Card className="space-y-3 border-2 border-border-strong">
        <h2 className="text-base font-semibold text-brand-ink">
          Melhore a precisão do seu custo por km
        </h2>
        <p className="text-sm leading-6 text-text-secondary">
          Gastos lançados (combustível, pedágio, etc.) são reais. Manutenção
          futura, depreciação e seguro aqui são{" "}
          <strong className="font-semibold text-brand-ink">estimativas</strong>{" "}
          — reservas para planejar, não despesa de caixa automática.
        </p>
        <p className="text-sm leading-6 text-text-secondary">
          Alterar esta configuração não muda jornadas já iniciadas.
        </p>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">
          1. Reserva estimada de manutenção
        </h2>
        <p className="text-sm text-text-secondary">
          Valor atual no veículo: {formatCentsPerKm(legacyCents)} (legado).
        </p>
        <SelectField
          name="maintenanceMode"
          label="Como calcular"
          value={maintenanceMode}
          onChange={(event) => setMaintenanceMode(event.target.value)}
        >
          <option value="legacy">Manter valor manual do veículo</option>
          <option value="guided">Montar cálculo guiado</option>
          <option value="manual_override">Definir valor manual (R$/km)</option>
        </SelectField>

        {maintenanceMode === "manual_override" ? (
          <TextField
            name="maintenanceManualReais"
            label="Reserva estimada (R$/km)"
            inputMode="decimal"
            value={manualReais}
            onChange={(event) => setManualReais(event.target.value)}
            hint="Substitui o valor do veículo. Não é custo lançado."
            error={state.fieldErrors?.maintenanceManualReais}
          />
        ) : (
          <input type="hidden" name="maintenanceManualReais" value={manualReais} />
        )}

        {maintenanceMode === "guided" ? (
          <div className="space-y-3">
            <p className="text-sm text-text-secondary">
              Marque os itens e informe custo total estimado e vida útil em km.
            </p>
            {guidedItems.map((item, index) => {
              const rate = item.isActive
                ? itemCentsPerKm(
                    parseBrlToCents(item.totalCostReais) ?? 0,
                    parseDecimalInput(item.lifeKm) ?? 0,
                  )
                : null;
              return (
                <div
                  key={item.category}
                  className="space-y-2 rounded-xl border-2 border-border-strong p-3"
                >
                  <label className="flex min-h-12 items-center gap-3 text-sm font-medium text-brand-ink">
                    <input
                      type="checkbox"
                      name={`item_${item.category}_active`}
                      checked={item.isActive}
                      onChange={(event) => {
                        const next = [...guidedItems];
                        next[index] = {
                          ...item,
                          isActive: event.target.checked,
                        };
                        setGuidedItems(next);
                      }}
                      className="size-4 accent-brand"
                    />
                    {MAINTENANCE_CATEGORY_LABELS[item.category]}
                  </label>
                  <input
                    type="hidden"
                    name={`item_${item.category}_label`}
                    value={item.label}
                  />
                  <TextField
                    name={`item_${item.category}_total`}
                    label="Custo total estimado (R$)"
                    inputMode="decimal"
                    value={item.totalCostReais}
                    onChange={(event) => {
                      const next = [...guidedItems];
                      next[index] = {
                        ...item,
                        totalCostReais: event.target.value,
                      };
                      setGuidedItems(next);
                    }}
                    disabled={!item.isActive}
                  />
                  <TextField
                    name={`item_${item.category}_life`}
                    label="Vida útil (km)"
                    inputMode="decimal"
                    value={item.lifeKm}
                    onChange={(event) => {
                      const next = [...guidedItems];
                      next[index] = { ...item, lifeKm: event.target.value };
                      setGuidedItems(next);
                    }}
                    disabled={!item.isActive}
                  />
                  <p className="text-xs text-text-secondary">
                    Por km: {formatCentsPerKm(rate)}
                  </p>
                </div>
              );
            })}
            <p className="text-sm font-medium text-brand-ink">
              Total sugerido: {formatCentsPerKm(preview.maintenance)}
            </p>
          </div>
        ) : null}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">
          2. Depreciação futura estimada (opcional)
        </h2>
        <label className="flex min-h-12 items-center gap-3 text-sm font-medium text-brand-ink">
          <input
            type="checkbox"
            name="depreciationEnabled"
            checked={depreciationEnabled}
            onChange={(event) => setDepreciationEnabled(event.target.checked)}
            className="size-4 accent-brand"
          />
          Incluir depreciação estimada
        </label>
        {depreciationEnabled ? (
          <>
            <TextField
              name="depreciationCurrentReais"
              label="Valor atual estimado (R$)"
              inputMode="decimal"
              value={depCurrent}
              onChange={(event) => setDepCurrent(event.target.value)}
              error={state.fieldErrors?.depreciationCurrentReais}
            />
            <TextField
              name="depreciationResidualReais"
              label="Valor esperado na revenda (R$)"
              inputMode="decimal"
              value={depResidual}
              onChange={(event) => setDepResidual(event.target.value)}
              error={state.fieldErrors?.depreciationResidualReais}
            />
            <TextField
              name="depreciationRemainingKm"
              label="Km restantes até a troca"
              inputMode="decimal"
              value={depKm}
              onChange={(event) => setDepKm(event.target.value)}
              error={state.fieldErrors?.depreciationRemainingKm}
              hint="Fórmula: (valor atual − residual) ÷ km restantes."
            />
            <p className="text-sm text-brand-ink">
              Taxa estimada: {formatCentsPerKm(preview.depreciation)}
            </p>
          </>
        ) : (
          <>
            <input type="hidden" name="depreciationCurrentReais" value={depCurrent} />
            <input type="hidden" name="depreciationResidualReais" value={depResidual} />
            <input type="hidden" name="depreciationRemainingKm" value={depKm} />
            <p className="text-sm text-text-secondary">Não configurado</p>
          </>
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">
          3. Seguro (opt-in)
        </h2>
        <SelectField
          name="insuranceMode"
          label="Como tratar o seguro"
          value={insuranceMode}
          onChange={(event) => setInsuranceMode(event.target.value)}
        >
          <option value="none">Não considerar</option>
          <option value="estimated">Estimar por km (mensal ÷ km planejados)</option>
          <option value="manual">Lanço o seguro manualmente como despesa</option>
        </SelectField>

        {insuranceMode === "estimated" ? (
          <>
            <TextField
              name="insuranceMonthlyReais"
              label="Valor mensal estimado (R$)"
              inputMode="decimal"
              value={insMonthly}
              onChange={(event) => setInsMonthly(event.target.value)}
              error={state.fieldErrors?.insuranceMonthlyReais}
            />
            <TextField
              name="insuranceEstimatedMonthlyKm"
              label="Km mensais estimados no app"
              inputMode="decimal"
              value={insKm}
              onChange={(event) => setInsKm(event.target.value)}
              error={state.fieldErrors?.insuranceEstimatedMonthlyKm}
              hint="Usamos km planejados, não o km real do mês, para não distorcer meses fracos."
            />
            <p className="text-sm text-brand-ink">
              Taxa estimada: {formatCentsPerKm(preview.insurance)}
            </p>
            <StatusBanner tone="info">
              Se também lançar despesa com categoria Seguro, o total pode
              parecer duplicado — o app só alerta; o lucro MVP não muda. Prefira uma das fontes.
            </StatusBanner>
          </>
        ) : (
          <>
            <input type="hidden" name="insuranceMonthlyReais" value={insMonthly} />
            <input
              type="hidden"
              name="insuranceEstimatedMonthlyKm"
              value={insKm}
            />
            {insuranceMode === "manual" ? (
              <StatusBanner tone="info">
                O seguro não será somado automaticamente nas reservas
                estimadas. Lance-o nas despesas quando pagar.
              </StatusBanner>
            ) : (
              <p className="text-sm text-text-secondary">Não configurado</p>
            )}
          </>
        )}
      </Card>

      <Card className="space-y-3 border-2 border-brand">
        <h2 className="text-base font-semibold text-brand-ink">4. Resumo</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Manutenção (estimada)</dt>
            <dd className="font-semibold tabular-nums">
              {formatCentsPerKm(preview.maintenance)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Depreciação (estimada)</dt>
            <dd className="font-semibold tabular-nums">
              {depreciationEnabled
                ? formatCentsPerKm(preview.depreciation)
                : "não configurado"}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Seguro (estimado)</dt>
            <dd className="font-semibold tabular-nums">
              {insuranceMode === "estimated"
                ? formatCentsPerKm(preview.insurance)
                : insuranceMode === "manual"
                  ? "manual (não soma)"
                  : "não configurado"}
            </dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-border-strong pt-2">
            <dt className="font-medium text-brand-ink">
              Total de reservas estimadas
            </dt>
            <dd className="font-semibold tabular-nums text-brand-ink">
              {formatCentsPerKm(preview.reserve)}
            </dd>
          </div>
        </dl>
        <p className="text-xs leading-5 text-text-secondary">
          Valores em centavos/km no sistema. O lucro líquido atual do app
          continua usando só despesas lançadas + manutenção do veículo.
        </p>
      </Card>

      <Button type="submit" disabled={pending} className="w-full min-h-12">
        {pending ? "Salvando…" : "Salvar custos estimados"}
      </Button>
    </form>
  );
}
