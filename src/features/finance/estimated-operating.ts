import { cashExpenseCents, centsPerKm, type MoneyCents } from "@/features/finance/calc";
import { hasCostSnapshot } from "@/features/finance/cost-rates";

/** Reserva em centavos a partir de taxa já em centavos/km (mesma regra de km décimos do MVP). */
export function reserveCentsFromRate(
  kilometers: number,
  centsPerKmRate: number,
): MoneyCents {
  if (
    !Number.isFinite(kilometers) ||
    !Number.isFinite(centsPerKmRate) ||
    kilometers <= 0 ||
    centsPerKmRate < 0
  ) {
    return 0;
  }
  if (centsPerKmRate === 0) {
    return 0;
  }
  const kmTenths = Math.round(kilometers * 10);
  return Math.round((kmTenths * centsPerKmRate) / 10);
}

export type JourneySnapshotInput = {
  kilometers: number;
  snapCostRatesAt: string | null;
  snapMaintenanceCentsPerKm: number | null;
  snapDepreciationCentsPerKm: number | null;
  snapInsuranceCentsPerKm: number | null;
  snapInsuranceMode: string | null;
};

export type ExpenseForInsuranceHint = {
  category?: string | null;
  /** @deprecated Não usar notas para classificar seguro; preferir category === "seguro". */
  notes?: string | null;
};

export type EstimatedOperatingReason =
  | "ok"
  | "no_journeys"
  | "missing_snapshot"
  | "zero_km";

export type EstimatedOperatingTotals = {
  available: boolean;
  reason: EstimatedOperatingReason;
  journeyCount: number;
  journeysMissingSnapshot: number;
  totalKilometers: number;
  revenueCents: MoneyCents;
  cashExpenseCents: MoneyCents;
  maintenanceReserveCents: MoneyCents;
  depreciationReserveCents: MoneyCents;
  insuranceReserveCents: MoneyCents;
  estimatedReserveCents: MoneyCents;
  estimatedOperatingCostCents: MoneyCents;
  estimatedNetProfitCents: MoneyCents;
  estimatedOperatingCostPerKmCents: MoneyCents | null;
  estimatedNetProfitPerKmCents: MoneyCents | null;
  possibleInsuranceDuplicate: boolean;
  hasEstimatedInsurance: boolean;
  hasDepreciation: boolean;
};

/** Despesa marcada estruturalmente como seguro (categoria), não por texto em notas. */
export function isStructuredInsuranceExpense(
  expense: ExpenseForInsuranceHint,
): boolean {
  return expense.category === "seguro";
}

/** @deprecated Use isStructuredInsuranceExpense. Mantido para compatibilidade de testes. */
export function looksLikeManualInsuranceExpense(
  expense: ExpenseForInsuranceHint,
): boolean {
  return isStructuredInsuranceExpense(expense);
}

/**
 * Métricas operacionais estimadas do período.
 * Usa apenas snapshots das jornadas (nunca a config atual do veículo).
 * Lucro líquido do MVP continua em summarizePeriod / summarizeJourney.
 */
export function summarizeEstimatedOperating(input: {
  journeys: JourneySnapshotInput[];
  revenueCents: MoneyCents;
  expenses: Array<{ amountCents: MoneyCents } & ExpenseForInsuranceHint>;
}): EstimatedOperatingTotals {
  const cashCents = cashExpenseCents(
    input.expenses.map((row) => ({
      platformId: null,
      amountCents: row.amountCents,
    })),
  );
  const baseEmpty = (
    reason: EstimatedOperatingReason,
    extras?: Partial<EstimatedOperatingTotals>,
  ): EstimatedOperatingTotals => ({
    available: false,
    reason,
    journeyCount: input.journeys.length,
    journeysMissingSnapshot: 0,
    totalKilometers: 0,
    revenueCents: input.revenueCents,
    cashExpenseCents: cashCents,
    maintenanceReserveCents: 0,
    depreciationReserveCents: 0,
    insuranceReserveCents: 0,
    estimatedReserveCents: 0,
    estimatedOperatingCostCents: cashCents,
    estimatedNetProfitCents: input.revenueCents - cashCents,
    estimatedOperatingCostPerKmCents: null,
    estimatedNetProfitPerKmCents: null,
    possibleInsuranceDuplicate: false,
    hasEstimatedInsurance: false,
    hasDepreciation: false,
    ...extras,
  });

  if (input.journeys.length === 0) {
    return baseEmpty("no_journeys");
  }

  let missing = 0;
  for (const journey of input.journeys) {
    if (!hasCostSnapshot(journey.snapCostRatesAt)) {
      missing += 1;
    }
  }

  if (missing > 0) {
    return baseEmpty("missing_snapshot", {
      journeysMissingSnapshot: missing,
      totalKilometers: input.journeys.reduce(
        (sum, journey) => sum + journey.kilometers,
        0,
      ),
    });
  }

  const totalKilometers = input.journeys.reduce(
    (sum, journey) => sum + journey.kilometers,
    0,
  );

  let maintenanceReserveCents = 0;
  let depreciationReserveCents = 0;
  let insuranceReserveCents = 0;
  let hasEstimatedInsurance = false;
  let hasDepreciation = false;

  for (const journey of input.journeys) {
    const maint = journey.snapMaintenanceCentsPerKm ?? 0;
    maintenanceReserveCents += reserveCentsFromRate(journey.kilometers, maint);

    if (journey.snapDepreciationCentsPerKm != null) {
      hasDepreciation = true;
      depreciationReserveCents += reserveCentsFromRate(
        journey.kilometers,
        journey.snapDepreciationCentsPerKm,
      );
    }

    // Seguro manual / none: taxa null → não soma reserva
    if (
      journey.snapInsuranceMode === "estimated" &&
      journey.snapInsuranceCentsPerKm != null
    ) {
      hasEstimatedInsurance = true;
      insuranceReserveCents += reserveCentsFromRate(
        journey.kilometers,
        journey.snapInsuranceCentsPerKm,
      );
    }
  }

  const estimatedReserveCents =
    maintenanceReserveCents +
    depreciationReserveCents +
    insuranceReserveCents;
  const estimatedOperatingCostCents = cashCents + estimatedReserveCents;
  const estimatedNetProfitCents =
    input.revenueCents - estimatedOperatingCostCents;

  const possibleInsuranceDuplicate =
    hasEstimatedInsurance &&
    input.expenses.some((expense) => isStructuredInsuranceExpense(expense));

  if (totalKilometers <= 0) {
    return {
      available: false,
      reason: "zero_km",
      journeyCount: input.journeys.length,
      journeysMissingSnapshot: 0,
      totalKilometers,
      revenueCents: input.revenueCents,
      cashExpenseCents: cashCents,
      maintenanceReserveCents,
      depreciationReserveCents,
      insuranceReserveCents,
      estimatedReserveCents,
      estimatedOperatingCostCents,
      estimatedNetProfitCents,
      estimatedOperatingCostPerKmCents: null,
      estimatedNetProfitPerKmCents: null,
      possibleInsuranceDuplicate,
      hasEstimatedInsurance,
      hasDepreciation,
    };
  }

  return {
    available: true,
    reason: "ok",
    journeyCount: input.journeys.length,
    journeysMissingSnapshot: 0,
    totalKilometers,
    revenueCents: input.revenueCents,
    cashExpenseCents: cashCents,
    maintenanceReserveCents,
    depreciationReserveCents,
    insuranceReserveCents,
    estimatedReserveCents,
    estimatedOperatingCostCents,
    estimatedNetProfitCents,
    estimatedOperatingCostPerKmCents: centsPerKm(
      estimatedOperatingCostCents,
      totalKilometers,
    ),
    estimatedNetProfitPerKmCents: centsPerKm(
      estimatedNetProfitCents,
      totalKilometers,
    ),
    possibleInsuranceDuplicate,
    hasEstimatedInsurance,
    hasDepreciation,
  };
}

export function estimatedUnavailableMessage(
  reason: EstimatedOperatingReason,
): string {
  switch (reason) {
    case "missing_snapshot":
      return "Faltam dados históricos: há jornada no período sem snapshot de custos. As métricas estimadas ficam indisponíveis.";
    case "zero_km":
      return "Sem quilômetros no período. Custo e lucro estimados por km ficam indisponíveis.";
    case "no_journeys":
      return "Sem jornadas no período. Configure custos no veículo e registre jornadas para ver o estimado.";
    default:
      return "";
  }
}
