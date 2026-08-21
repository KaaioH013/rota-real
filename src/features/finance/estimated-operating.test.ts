import { describe, expect, it } from "vitest";
import { summarizePeriod } from "@/features/finance/calc";
import {
  looksLikeManualInsuranceExpense,
  reserveCentsFromRate,
  summarizeEstimatedOperating,
} from "@/features/finance/estimated-operating";

const snapJourney = (
  overrides: Partial<{
    kilometers: number;
    snapCostRatesAt: string | null;
    snapMaintenanceCentsPerKm: number | null;
    snapDepreciationCentsPerKm: number | null;
    snapInsuranceCentsPerKm: number | null;
    snapInsuranceMode: string | null;
  }> = {},
) => ({
  kilometers: 100,
  snapCostRatesAt: "2026-08-21T12:00:00.000Z",
  snapMaintenanceCentsPerKm: 40,
  snapDepreciationCentsPerKm: 20,
  snapInsuranceCentsPerKm: 12,
  snapInsuranceMode: "estimated",
  ...overrides,
});

describe("estimated-operating", () => {
  it("calcula reservas e métricas por km com três componentes", () => {
    const result = summarizeEstimatedOperating({
      journeys: [snapJourney()],
      revenueCents: 50_000,
      expenses: [{ amountCents: 10_000, notes: null }],
    });
    // 100km × 40 = 4000; ×20 = 2000; ×12 = 1200 → reservas 7200
    expect(result.available).toBe(true);
    expect(result.maintenanceReserveCents).toBe(4_000);
    expect(result.depreciationReserveCents).toBe(2_000);
    expect(result.insuranceReserveCents).toBe(1_200);
    expect(result.estimatedReserveCents).toBe(7_200);
    expect(result.estimatedOperatingCostCents).toBe(17_200);
    expect(result.estimatedNetProfitCents).toBe(32_800);
    expect(result.estimatedOperatingCostPerKmCents).toBe(172);
    expect(result.estimatedNetProfitPerKmCents).toBe(328);
  });

  it("snapshot zero válido é diferente de ausente", () => {
    const zero = summarizeEstimatedOperating({
      journeys: [
        snapJourney({
          snapMaintenanceCentsPerKm: 0,
          snapDepreciationCentsPerKm: null,
          snapInsuranceCentsPerKm: null,
          snapInsuranceMode: "none",
        }),
      ],
      revenueCents: 10_000,
      expenses: [{ amountCents: 2_000, notes: null }],
    });
    expect(zero.available).toBe(true);
    expect(zero.maintenanceReserveCents).toBe(0);
    expect(zero.estimatedOperatingCostCents).toBe(2_000);

    const missing = summarizeEstimatedOperating({
      journeys: [snapJourney({ snapCostRatesAt: null })],
      revenueCents: 10_000,
      expenses: [{ amountCents: 2_000, notes: null }],
    });
    expect(missing.available).toBe(false);
    expect(missing.reason).toBe("missing_snapshot");
    expect(missing.estimatedOperatingCostPerKmCents).toBeNull();
  });

  it("km zero e seguro manual", () => {
    expect(reserveCentsFromRate(0, 40)).toBe(0);
    const zeroKm = summarizeEstimatedOperating({
      journeys: [snapJourney({ kilometers: 0 })],
      revenueCents: 5_000,
      expenses: [],
    });
    expect(zeroKm.available).toBe(false);
    expect(zeroKm.reason).toBe("zero_km");

    const manualIns = summarizeEstimatedOperating({
      journeys: [
        snapJourney({
          snapInsuranceMode: "manual",
          snapInsuranceCentsPerKm: null,
        }),
      ],
      revenueCents: 20_000,
      expenses: [{ amountCents: 5_000, notes: "seguro mensal", category: "outras" }],
    });
    expect(manualIns.insuranceReserveCents).toBe(0);
    expect(manualIns.hasEstimatedInsurance).toBe(false);
    expect(manualIns.possibleInsuranceDuplicate).toBe(false);
  });

  it("alerta de possível duplicidade só com categoria seguro", () => {
    expect(
      looksLikeManualInsuranceExpense({ notes: "Pagamento seguro" }),
    ).toBe(false);
    expect(
      looksLikeManualInsuranceExpense({
        category: "outras",
        notes: "seguro auto",
      }),
    ).toBe(false);
    expect(looksLikeManualInsuranceExpense({ category: "seguro" })).toBe(true);

    const noteOnly = summarizeEstimatedOperating({
      journeys: [snapJourney()],
      revenueCents: 20_000,
      expenses: [{ amountCents: 3_000, notes: "seguro auto", category: "outras" }],
    });
    expect(noteOnly.possibleInsuranceDuplicate).toBe(false);

    const dup = summarizeEstimatedOperating({
      journeys: [snapJourney()],
      revenueCents: 20_000,
      expenses: [{ amountCents: 3_000, category: "seguro" }],
    });
    expect(dup.possibleInsuranceDuplicate).toBe(true);
    expect(dup.insuranceReserveCents).toBe(1_200);
  });

  it("não altera lucro líquido do MVP (summarizePeriod)", () => {
    const mvp = summarizePeriod({
      nowIso: "2026-08-21T20:00:00.000Z",
      journeys: [
        {
          startedAt: "2026-08-21T10:00:00.000Z",
          endedAt: "2026-08-21T12:00:00.000Z",
          kilometers: 100,
          maintenanceCostPerKm: 0.4,
        },
      ],
      revenues: [{ platformId: "p1", amountCents: 50_000 }],
      expenses: [{ platformId: null, amountCents: 10_000 }],
    });
    // manutenção MVP: 100 × 0,40 = R$40 = 4000
    expect(mvp.maintenanceCents).toBe(4_000);
    expect(mvp.netProfitCents).toBe(36_000);

    const estimated = summarizeEstimatedOperating({
      journeys: [snapJourney()],
      revenueCents: 50_000,
      expenses: [{ amountCents: 10_000, notes: null }],
    });
    expect(mvp.netProfitCents).toBe(36_000);
    expect(estimated.estimatedNetProfitCents).not.toBe(mvp.netProfitCents);
  });

  it("agrega múltiplas jornadas / veículos via snapshots", () => {
    const result = summarizeEstimatedOperating({
      journeys: [
        snapJourney({ kilometers: 50 }),
        snapJourney({
          kilometers: 50,
          snapDepreciationCentsPerKm: null,
          snapInsuranceCentsPerKm: null,
          snapInsuranceMode: "none",
        }),
      ],
      revenueCents: 30_000,
      expenses: [{ amountCents: 5_000, notes: null }],
    });
    // j1: 50×40=2000, 50×20=1000, 50×12=600; j2: 50×40=2000
    expect(result.maintenanceReserveCents).toBe(4_000);
    expect(result.depreciationReserveCents).toBe(1_000);
    expect(result.insuranceReserveCents).toBe(600);
    expect(result.available).toBe(true);
  });
});
