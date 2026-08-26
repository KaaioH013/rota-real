import { describe, expect, it } from "vitest";
import {
  canShowPlatformNet,
  centsPerKm,
  durationMinutes,
  estimatedMaintenanceCents,
  formatCents,
  netCentsPerHour,
  netProfitCents,
  revenueByPlatformCents,
  summarizeJourney,
  summarizePeriod,
  totalRevenueCents,
} from "./calc";

const UBER = "uber";
const N99 = "99";

describe("duração da jornada", () => {
  it("calcula minutos pelos timestamps", () => {
    expect(
      durationMinutes(
        "2026-08-19T11:00:00.000Z",
        "2026-08-19T13:15:00.000Z",
        "2026-08-19T20:00:00.000Z",
      ),
    ).toBe(135);
  });

  it("usa agora quando a jornada está aberta", () => {
    expect(
      durationMinutes(
        "2026-08-19T11:00:00.000Z",
        null,
        "2026-08-19T12:00:00.000Z",
      ),
    ).toBe(60);
  });

  it("desconta pausas do tempo de turno e do R$/hora", () => {
    const totals = summarizeJourney({
      startedAt: "2026-08-19T11:00:00.000Z",
      endedAt: "2026-08-19T14:00:00.000Z",
      nowIso: "2026-08-19T14:00:00.000Z",
      kilometers: 60,
      maintenanceCostPerKm: 0,
      revenues: [{ platformId: UBER, amountCents: 12_000 }],
      expenses: [],
      pauses: [
        {
          startedAt: "2026-08-19T12:00:00.000Z",
          endedAt: "2026-08-19T13:00:00.000Z",
        },
      ],
    });
    // 3h brutos − 1h pausa = 2h → R$ 120 / 2h = R$ 60/h
    expect(totals.durationMinutes).toBe(120);
    expect(totals.pausedMinutes).toBe(60);
    expect(totals.netPerHourCents).toBe(6_000);
  });

  it("pausa aberta conta até agora e congela o tempo ativo", () => {
    const totals = summarizeJourney({
      startedAt: "2026-08-19T11:00:00.000Z",
      endedAt: null,
      nowIso: "2026-08-19T13:00:00.000Z",
      kilometers: 0,
      maintenanceCostPerKm: 0,
      revenues: [],
      expenses: [],
      pauses: [{ startedAt: "2026-08-19T12:00:00.000Z", endedAt: null }],
    });
    expect(totals.durationMinutes).toBe(60);
    expect(totals.pausedMinutes).toBe(60);
  });
});

describe("totais financeiros", () => {
  const revenues = [
    { platformId: UBER, amountCents: 10_000 },
    { platformId: N99, amountCents: 5_000 },
  ];
  const expenses = [
    { platformId: null, amountCents: 4_000 },
    { platformId: UBER, amountCents: 500 },
  ];

  it("soma faturamento total e por plataforma", () => {
    expect(totalRevenueCents(revenues)).toBe(15_000);
    expect(revenueByPlatformCents(revenues)).toEqual({
      [UBER]: 10_000,
      [N99]: 5_000,
    });
  });

  it("calcula manutenção, lucro, custo/km e ganho/hora em centavos", () => {
    const maintenance = estimatedMaintenanceCents(100, 0.15);
    expect(maintenance).toBe(1500);
    const totals = summarizeJourney({
      startedAt: "2026-08-19T11:00:00.000Z",
      endedAt: "2026-08-19T13:00:00.000Z",
      nowIso: "2026-08-19T13:00:00.000Z",
      kilometers: 100,
      maintenanceCostPerKm: 0.15,
      revenues,
      expenses,
    });
    expect(totals.cashExpenseCents).toBe(4_500);
    expect(totals.maintenanceCents).toBe(1_500);
    expect(totals.totalExpenseCents).toBe(6_000);
    expect(totals.netProfitCents).toBe(9_000);
    expect(totals.costPerKmCents).toBe(60);
    expect(totals.netPerHourCents).toBe(4_500);
    expect(totals.canShowPlatformNet).toBe(false);
  });

  it("não mostra lucro por plataforma com despesa geral", () => {
    expect(canShowPlatformNet(expenses)).toBe(false);
    expect(canShowPlatformNet([{ platformId: UBER, amountCents: 100 }])).toBe(
      true,
    );
  });

  it("retorna null em divisão por zero", () => {
    expect(centsPerKm(1000, 0)).toBeNull();
    expect(netCentsPerHour(1000, 0)).toBeNull();
    expect(netCentsPerHour(1000, null)).toBeNull();
  });

  it("formata centavos sem NaN", () => {
    expect(formatCents(150)).toBe("R$ 1,50");
    expect(formatCents(null)).toBe("—");
    expect(netProfitCents(100, 250)).toBe(-150);
  });

  it("trata Uber e 99 como a mesma jornada, sem ganho por hora por app", () => {
    const totals = summarizePeriod({
      nowIso: "2026-08-19T14:00:00.000Z",
      journeys: [
        {
          startedAt: "2026-08-19T11:00:00.000Z",
          endedAt: "2026-08-19T14:00:00.000Z",
          kilometers: 50,
          maintenanceCostPerKm: 0.2,
        },
      ],
      revenues: [
        { platformId: UBER, amountCents: 8000 },
        { platformId: N99, amountCents: 4000 },
      ],
      expenses: [{ platformId: null, amountCents: 2000 }],
    });
    expect(totals.revenueCents).toBe(12_000);
    expect(totals.revenueByPlatformCents[UBER]).toBe(8000);
    expect(totals.revenueByPlatformCents[N99]).toBe(4000);
    expect(totals.journeyCount).toBe(1);
    expect(totals.durationMinutes).toBe(180);
    expect(totals.canShowPlatformNet).toBe(false);
  });
});
