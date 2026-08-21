/** Cálculos puros de taxas estimadas (centavos / km). */

export type MaintenanceItemInput = {
  totalCostCents: number;
  lifeKm: number;
  isActive?: boolean;
};

export type DepreciationInput = {
  currentValueCents: number;
  residualValueCents: number;
  remainingKm: number;
};

export type InsuranceEstimatedInput = {
  monthlyCents: number;
  estimatedMonthlyKm: number;
};

/** Converte R$/km legado (numeric) para centavos/km inteiros. */
export function legacyMaintenanceToCentsPerKm(
  maintenanceCostPerKm: number,
): number {
  if (!Number.isFinite(maintenanceCostPerKm) || maintenanceCostPerKm < 0) {
    return 0;
  }
  return Math.max(0, Math.round(maintenanceCostPerKm * 100));
}

/** Centavos/km de um item: round(total / lifeKm). */
export function itemCentsPerKm(
  totalCostCents: number,
  lifeKm: number,
): number | null {
  if (
    !Number.isFinite(totalCostCents) ||
    !Number.isFinite(lifeKm) ||
    totalCostCents < 0 ||
    lifeKm <= 0
  ) {
    return null;
  }
  return Math.max(0, Math.round(totalCostCents / lifeKm));
}

export function guidedMaintenanceCentsPerKm(
  items: MaintenanceItemInput[],
): number {
  let sum = 0;
  for (const item of items) {
    if (item.isActive === false) continue;
    const rate = itemCentsPerKm(item.totalCostCents, item.lifeKm);
    if (rate === null) continue;
    sum += rate;
  }
  return Math.max(0, sum);
}

export type DepreciationResult =
  | { ok: true; centsPerKm: number }
  | { ok: false; code: string };

export function depreciationCentsPerKm(
  input: DepreciationInput,
): DepreciationResult {
  const { currentValueCents, residualValueCents, remainingKm } = input;
  if (
    !Number.isFinite(currentValueCents) ||
    !Number.isFinite(residualValueCents) ||
    !Number.isFinite(remainingKm)
  ) {
    return { ok: false, code: "depreciation_incomplete" };
  }
  if (currentValueCents < 0 || residualValueCents < 0) {
    return { ok: false, code: "depreciation_negative" };
  }
  if (residualValueCents > currentValueCents) {
    return { ok: false, code: "depreciation_residual_gt_current" };
  }
  if (remainingKm <= 0) {
    return { ok: false, code: "depreciation_remaining_km_invalid" };
  }
  const loss = currentValueCents - residualValueCents;
  return {
    ok: true,
    centsPerKm: Math.max(0, Math.round(loss / remainingKm)),
  };
}

export type InsuranceResult =
  | { ok: true; centsPerKm: number }
  | { ok: false; code: string };

export function insuranceEstimatedCentsPerKm(
  input: InsuranceEstimatedInput,
): InsuranceResult {
  const { monthlyCents, estimatedMonthlyKm } = input;
  if (
    !Number.isFinite(monthlyCents) ||
    !Number.isFinite(estimatedMonthlyKm) ||
    monthlyCents < 0 ||
    estimatedMonthlyKm <= 0
  ) {
    return { ok: false, code: "insurance_estimated_invalid" };
  }
  return {
    ok: true,
    centsPerKm: Math.max(0, Math.round(monthlyCents / estimatedMonthlyKm)),
  };
}

export type CostSnapshotRates = {
  maintenanceCentsPerKm: number;
  depreciationCentsPerKm: number | null;
  insuranceCentsPerKm: number | null;
  maintenanceMode: "legacy" | "guided" | "manual_override";
  insuranceMode: "none" | "estimated" | "manual";
  configVersion: number | null;
};

/** Reserva estimada total (apenas componentes presentes). */
export function estimatedReserveCentsPerKm(rates: CostSnapshotRates): number {
  let total = rates.maintenanceCentsPerKm;
  if (rates.depreciationCentsPerKm != null) {
    total += rates.depreciationCentsPerKm;
  }
  if (rates.insuranceCentsPerKm != null) {
    total += rates.insuranceCentsPerKm;
  }
  return total;
}

export function hasCostSnapshot(snapCostRatesAt: string | null | undefined): boolean {
  return Boolean(snapCostRatesAt);
}

/** Formata centavos/km como R$ X,XX/km (sem chamar de custo real). */
export function formatCentsPerKm(centsPerKm: number | null | undefined): string {
  if (centsPerKm == null || !Number.isFinite(centsPerKm)) {
    return "—";
  }
  const reais = centsPerKm / 100;
  return `R$ ${reais.toFixed(2).replace(".", ",")}/km`;
}
