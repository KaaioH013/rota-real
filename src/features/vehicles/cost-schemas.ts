import { z } from "zod";
import {
  depreciationCentsPerKm,
  guidedMaintenanceCentsPerKm,
  insuranceEstimatedCentsPerKm,
  itemCentsPerKm,
  legacyMaintenanceToCentsPerKm,
} from "@/features/finance/cost-rates";
import { parseBrlToCents, parseDecimalInput } from "@/lib/money";

export const MAINTENANCE_MODES = [
  "legacy",
  "guided",
  "manual_override",
] as const;
export const INSURANCE_MODES = ["none", "estimated", "manual"] as const;
export const MAINTENANCE_CATEGORIES = [
  "pneus",
  "oleo_filtros",
  "revisoes",
  "freios",
  "outros",
] as const;

export const MAINTENANCE_CATEGORY_LABELS: Record<
  (typeof MAINTENANCE_CATEGORIES)[number],
  string
> = {
  pneus: "Pneus",
  oleo_filtros: "Óleo e filtros",
  revisoes: "Revisões",
  freios: "Freios",
  outros: "Outros",
};

export const DEFAULT_GUIDED_ITEMS: Array<{
  category: (typeof MAINTENANCE_CATEGORIES)[number];
  label: string;
  totalCostCents: number;
  lifeKm: number;
  isActive: boolean;
  sortOrder: number;
}> = [
  {
    category: "pneus",
    label: "Pneus",
    totalCostCents: 200_000,
    lifeKm: 40_000,
    isActive: true,
    sortOrder: 0,
  },
  {
    category: "oleo_filtros",
    label: "Óleo e filtros",
    totalCostCents: 45_000,
    lifeKm: 10_000,
    isActive: true,
    sortOrder: 1,
  },
  {
    category: "revisoes",
    label: "Revisões",
    totalCostCents: 80_000,
    lifeKm: 10_000,
    isActive: true,
    sortOrder: 2,
  },
  {
    category: "freios",
    label: "Freios",
    totalCostCents: 60_000,
    lifeKm: 30_000,
    isActive: true,
    sortOrder: 3,
  },
  {
    category: "outros",
    label: "Outros",
    totalCostCents: 40_000,
    lifeKm: 20_000,
    isActive: false,
    sortOrder: 4,
  },
];

const moneyString = z.string();
const kmString = z.string();

export const costConfigFormSchema = z.object({
  vehicleId: z.string().uuid(),
  maintenanceMode: z.enum(MAINTENANCE_MODES),
  maintenanceManualReais: moneyString,
  depreciationEnabled: z.boolean(),
  depreciationCurrentReais: moneyString,
  depreciationResidualReais: moneyString,
  depreciationRemainingKm: kmString,
  insuranceMode: z.enum(INSURANCE_MODES),
  insuranceMonthlyReais: moneyString,
  insuranceEstimatedMonthlyKm: kmString,
  items: z.array(
    z.object({
      category: z.enum(MAINTENANCE_CATEGORIES),
      label: z.string().trim().min(2).max(80),
      totalCostReais: moneyString,
      lifeKm: kmString,
      isActive: z.boolean(),
      sortOrder: z.number().int(),
    }),
  ),
});

export type CostConfigFormInput = z.infer<typeof costConfigFormSchema>;

export type ParsedCostConfig = {
  vehicleId: string;
  maintenanceMode: (typeof MAINTENANCE_MODES)[number];
  maintenanceManualCentsPerKm: number | null;
  depreciationEnabled: boolean;
  depreciationCurrentValueCents: number | null;
  depreciationResidualValueCents: number | null;
  depreciationRemainingKm: number | null;
  insuranceMode: (typeof INSURANCE_MODES)[number];
  insuranceMonthlyCents: number | null;
  insuranceEstimatedMonthlyKm: number | null;
  items: Array<{
    category: (typeof MAINTENANCE_CATEGORIES)[number];
    label: string;
    total_cost_cents: number;
    life_km: number;
    is_active: boolean;
    sort_order: number;
  }>;
  preview: {
    maintenanceCentsPerKm: number;
    depreciationCentsPerKm: number | null;
    insuranceCentsPerKm: number | null;
  };
};

export function parseCostConfigForm(
  input: CostConfigFormInput,
  legacyMaintenancePerKm: number,
):
  | { ok: true; value: ParsedCostConfig }
  | { ok: false; message: string; fieldErrors?: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  let maintenanceManualCentsPerKm: number | null = null;
  let maintenanceCentsPerKm = legacyMaintenanceToCentsPerKm(
    legacyMaintenancePerKm,
  );

  const itemsPayload: ParsedCostConfig["items"] = [];

  if (input.maintenanceMode === "manual_override") {
    const cents = parseBrlToCents(input.maintenanceManualReais);
    if (cents === null) {
      fieldErrors.maintenanceManualReais =
        "Informe a reserva estimada de manutenção por km (R$).";
    } else {
      // Campo é R$/km → centavos/km
      maintenanceManualCentsPerKm = cents;
      maintenanceCentsPerKm = cents;
    }
  } else if (input.maintenanceMode === "guided") {
    for (const [index, item] of input.items.entries()) {
      const total = parseBrlToCents(item.totalCostReais);
      const life = parseDecimalInput(item.lifeKm);
      if (item.isActive) {
        if (total === null) {
          fieldErrors[`items.${index}.totalCostReais`] =
            "Informe o custo total estimado.";
        }
        if (life === null || life <= 0) {
          fieldErrors[`items.${index}.lifeKm`] =
            "Informe a vida útil em km (maior que zero).";
        }
      }
      const safeTotal = total ?? 0;
      const safeLife = life && life > 0 ? life : 1;
      const rate = itemCentsPerKm(safeTotal, safeLife) ?? 0;
      itemsPayload.push({
        category: item.category,
        label: item.label,
        total_cost_cents: safeTotal,
        life_km: life && life > 0 ? life : 1,
        is_active: item.isActive,
        sort_order: item.sortOrder,
      });
      void rate;
    }
    maintenanceCentsPerKm = guidedMaintenanceCentsPerKm(
      itemsPayload.map((item) => ({
        totalCostCents: item.total_cost_cents,
        lifeKm: item.life_km,
        isActive: item.is_active,
      })),
    );
  }

  const depreciationEnabled = input.depreciationEnabled;
  let depreciationCurrentValueCents: number | null = null;
  let depreciationResidualValueCents: number | null = null;
  let depreciationRemainingKm: number | null = null;
  let depreciationCents: number | null = null;

  if (depreciationEnabled) {
    depreciationCurrentValueCents = parseBrlToCents(
      input.depreciationCurrentReais,
    );
    depreciationResidualValueCents = parseBrlToCents(
      input.depreciationResidualReais,
    );
    depreciationRemainingKm = parseDecimalInput(input.depreciationRemainingKm);
    if (depreciationCurrentValueCents === null) {
      fieldErrors.depreciationCurrentReais = "Informe o valor atual estimado.";
    }
    if (depreciationResidualValueCents === null) {
      fieldErrors.depreciationResidualReais =
        "Informe o valor esperado na revenda.";
    }
    if (
      depreciationRemainingKm === null ||
      depreciationRemainingKm <= 0
    ) {
      fieldErrors.depreciationRemainingKm =
        "Informe os km restantes até a troca.";
    }
    if (
      depreciationCurrentValueCents != null &&
      depreciationResidualValueCents != null &&
      depreciationRemainingKm != null &&
      depreciationRemainingKm > 0
    ) {
      const result = depreciationCentsPerKm({
        currentValueCents: depreciationCurrentValueCents,
        residualValueCents: depreciationResidualValueCents,
        remainingKm: depreciationRemainingKm,
      });
      if (!result.ok) {
        if (result.code === "depreciation_residual_gt_current") {
          fieldErrors.depreciationResidualReais =
            "O residual não pode ser maior que o valor atual.";
        } else {
          fieldErrors.depreciationRemainingKm =
            "Revise os dados de depreciação.";
        }
      } else {
        depreciationCents = result.centsPerKm;
      }
    }
  }

  let insuranceMonthlyCents: number | null = null;
  let insuranceEstimatedMonthlyKm: number | null = null;
  let insuranceCents: number | null = null;

  if (input.insuranceMode === "estimated") {
    insuranceMonthlyCents = parseBrlToCents(input.insuranceMonthlyReais);
    insuranceEstimatedMonthlyKm = parseDecimalInput(
      input.insuranceEstimatedMonthlyKm,
    );
    if (insuranceMonthlyCents === null) {
      fieldErrors.insuranceMonthlyReais = "Informe o valor mensal do seguro.";
    }
    if (
      insuranceEstimatedMonthlyKm === null ||
      insuranceEstimatedMonthlyKm <= 0
    ) {
      fieldErrors.insuranceEstimatedMonthlyKm =
        "Informe os km mensais estimados (maior que zero).";
    }
    if (
      insuranceMonthlyCents != null &&
      insuranceEstimatedMonthlyKm != null &&
      insuranceEstimatedMonthlyKm > 0
    ) {
      const result = insuranceEstimatedCentsPerKm({
        monthlyCents: insuranceMonthlyCents,
        estimatedMonthlyKm: insuranceEstimatedMonthlyKm,
      });
      if (!result.ok) {
        fieldErrors.insuranceEstimatedMonthlyKm =
          "Revise o seguro estimado.";
      } else {
        insuranceCents = result.centsPerKm;
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      message: "Revise os campos destacados.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    value: {
      vehicleId: input.vehicleId,
      maintenanceMode: input.maintenanceMode,
      maintenanceManualCentsPerKm,
      depreciationEnabled,
      depreciationCurrentValueCents,
      depreciationResidualValueCents,
      depreciationRemainingKm,
      insuranceMode: input.insuranceMode,
      insuranceMonthlyCents,
      insuranceEstimatedMonthlyKm,
      items: itemsPayload,
      preview: {
        maintenanceCentsPerKm,
        depreciationCentsPerKm: depreciationCents,
        insuranceCentsPerKm: insuranceCents,
      },
    },
  };
}

export function centsPerKmToReaisInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function centsToReaisInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
