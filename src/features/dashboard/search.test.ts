import { describe, expect, it } from "vitest";
import {
  dashboardHref,
  detailHref,
  parseDetailMetric,
  parseDetailSearch,
  parsePeriodSearch,
  queryString,
} from "./search";
import { estimatedMaintenanceCents, summarizePeriod } from "@/features/finance/calc";
import { filterPeriodRows } from "@/features/reports/csv";
import type { ExpenseRow, JourneyRow, RevenueRow } from "@/types/database";
import type { JourneyPlatformLink } from "@/features/journeys/queries";

describe("filtros de período", () => {
  it("aceita períodos válidos", () => {
    expect(parsePeriodSearch({ period: "7d" }).period).toBe("7d");
    expect(parsePeriodSearch({ period: "month" }).period).toBe("month");
    const custom = parsePeriodSearch({
      period: "custom",
      from: "2026-08-01",
      to: "2026-08-10",
    });
    expect(custom.period).toBe("custom");
    expect(custom.from).toBe("2026-08-01");
    expect(custom.invalid).toBe(false);
  });

  it("rejeita period desconhecido sem Invalid Date", () => {
    const parsed = parsePeriodSearch({ period: "ontem" });
    expect(parsed.period).toBe("today");
    expect(parsed.invalid).toBe(true);
    expect(parsed.message).toMatch(/Período inválido/);
  });

  it("rejeita custom sem datas válidas YYYY-MM-DD", () => {
    const parsed = parsePeriodSearch({
      period: "custom",
      from: "01/08/2026",
      to: "2026-08-10",
    });
    expect(parsed.period).toBe("today");
    expect(parsed.invalid).toBe(true);
    expect(parsed.from).toBe("");
  });

  it("rejeita from maior que to", () => {
    const parsed = parsePeriodSearch({
      period: "custom",
      from: "2026-08-10",
      to: "2026-08-01",
    });
    expect(parsed.period).toBe("today");
    expect(parsed.invalid).toBe(true);
    expect(parsed.message).toMatch(/inicial/);
  });

  it("ignora UUID inválido de plataforma ou veículo", () => {
    const parsed = parsePeriodSearch({
      period: "today",
      platform: "uber",
      vehicle: "123",
    });
    expect(parsed.platformId).toBe("");
    expect(parsed.vehicleId).toBe("");
    expect(parsed.invalid).toBe(true);
  });

  it("monta query só com datas quando o período é custom", () => {
    expect(queryString({ period: "today", from: "2026-08-01" })).toBe(
      "period=today",
    );
    expect(
      queryString({
        period: "custom",
        from: "2026-08-01",
        to: "2026-08-02",
      }),
    ).toBe("period=custom&from=2026-08-01&to=2026-08-02");
  });
});

describe("drill-down financeiro", () => {
  const platformId = "11111111-1111-4111-8111-111111111111";
  const vehicleId = "22222222-2222-4222-8222-222222222222";

  it("aceita métricas válidas e faz fallback seguro", () => {
    expect(parseDetailMetric("faturamento").metric).toBe("faturamento");
    expect(parseDetailMetric("despesas").invalid).toBe(false);
    expect(parseDetailMetric("manutencao").metric).toBe("manutencao");
    expect(parseDetailMetric("lucro").metric).toBe("lucro");
    expect(parseDetailMetric("custo-estimado").metric).toBe("custo-estimado");
    const bad = parseDetailMetric("ganho-por-app");
    expect(bad.metric).toBe("lucro");
    expect(bad.invalid).toBe(true);
    expect(parseDetailMetric("").metric).toBe("lucro");
  });

  it("preserva período, veículo e plataforma no href do detalhe", () => {
    const href = detailHref("despesas", {
      period: "7d",
      platformId,
      vehicleId,
    });
    expect(href).toContain("/app/detalhe?");
    expect(href).toContain("metric=despesas");
    expect(href).toContain("period=7d");
    expect(href).toContain(`platform=${platformId}`);
    expect(href).toContain(`vehicle=${vehicleId}`);

    const back = dashboardHref({
      period: "7d",
      platformId,
      vehicleId,
    });
    expect(back).toBe(
      `/app?period=7d&platform=${platformId}&vehicle=${vehicleId}`,
    );
  });

  it("parseDetailSearch combina filtros e métrica com fallback", () => {
    const parsed = parseDetailSearch({
      metric: "xyz",
      period: "month",
      platform: platformId,
      vehicle: "nao-uuid",
    });
    expect(parsed.metric).toBe("lucro");
    expect(parsed.metricInvalid).toBe(true);
    expect(parsed.period).toBe("month");
    expect(parsed.platformId).toBe(platformId);
    expect(parsed.vehicleId).toBe("");
    expect(parsed.invalid).toBe(true);
  });

  it("filtros continuam produzindo os mesmos totais via summarizePeriod", () => {
    const journeyId = "33333333-3333-4333-8333-333333333333";
    const journeys = [
      {
        id: journeyId,
        vehicle_id: vehicleId,
        started_at: "2026-08-01T10:00:00.000Z",
        ended_at: "2026-08-01T12:00:00.000Z",
        kilometers: 40,
      },
    ] as JourneyRow[];
    const revenues = [
      {
        id: "r1",
        journey_id: journeyId,
        platform_id: platformId,
        amount_cents: 15_000,
        deleted_at: null,
      },
      {
        id: "r2",
        journey_id: journeyId,
        platform_id: platformId,
        amount_cents: 5_000,
        deleted_at: "2026-08-02T00:00:00.000Z",
      },
    ] as RevenueRow[];
    const expenses = [
      {
        id: "e1",
        journey_id: journeyId,
        vehicle_id: vehicleId,
        platform_id: platformId,
        amount_cents: 2_000,
        deleted_at: null,
      },
      {
        id: "e2",
        journey_id: journeyId,
        vehicle_id: vehicleId,
        platform_id: platformId,
        amount_cents: 900,
        deleted_at: "2026-08-02T00:00:00.000Z",
      },
      {
        id: "e3",
        journey_id: journeyId,
        vehicle_id: vehicleId,
        platform_id: null,
        amount_cents: 1_500,
        deleted_at: null,
      },
    ] as ExpenseRow[];
    const journeyPlatforms = [
      { journey_id: journeyId, platform_id: platformId },
    ] as JourneyPlatformLink[];

    const filteredByApp = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms,
      filters: { platformId, vehicleId },
    });

    // Arquivados fora; despesa geral fora do filtro por app.
    expect(filteredByApp.revenues).toHaveLength(1);
    expect(filteredByApp.expenses).toHaveLength(1);
    expect(filteredByApp.revenues[0]?.deleted_at).toBeNull();
    expect(filteredByApp.expenses[0]?.id).toBe("e1");

    const maintenance = estimatedMaintenanceCents(40, 0.5);
    const totalsByApp = summarizePeriod({
      nowIso: "2026-08-01T18:00:00.000Z",
      journeys: filteredByApp.journeys.map((journey) => ({
        startedAt: journey.started_at,
        endedAt: journey.ended_at,
        kilometers: Number(journey.kilometers),
        maintenanceCostPerKm: 0.5,
      })),
      revenues: filteredByApp.revenues.map((row) => ({
        platformId: row.platform_id,
        amountCents: row.amount_cents,
      })),
      expenses: filteredByApp.expenses.map((row) => ({
        platformId: row.platform_id,
        amountCents: row.amount_cents,
      })),
    });

    expect(totalsByApp.revenueCents).toBe(15_000);
    expect(totalsByApp.cashExpenseCents).toBe(2_000);
    expect(totalsByApp.maintenanceCents).toBe(maintenance);
    expect(totalsByApp.netProfitCents).toBe(15_000 - 2_000 - maintenance);

    const filteredAll = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms,
      filters: { platformId: "", vehicleId: "" },
    });
    const totalsAll = summarizePeriod({
      nowIso: "2026-08-01T18:00:00.000Z",
      journeys: filteredAll.journeys.map((journey) => ({
        startedAt: journey.started_at,
        endedAt: journey.ended_at,
        kilometers: Number(journey.kilometers),
        maintenanceCostPerKm: 0.5,
      })),
      revenues: filteredAll.revenues.map((row) => ({
        platformId: row.platform_id,
        amountCents: row.amount_cents,
      })),
      expenses: filteredAll.expenses.map((row) => ({
        platformId: row.platform_id,
        amountCents: row.amount_cents,
      })),
    });
    expect(totalsAll.cashExpenseCents).toBe(3_500);
    expect(totalsAll.canShowPlatformNet).toBe(false);
    expect(totalsAll.netProfitCents).toBe(15_000 - 3_500 - maintenance);
  });

  it("manutenção por jornada usa a mesma fórmula estimada", () => {
    expect(estimatedMaintenanceCents(10, 1)).toBe(1_000);
    expect(estimatedMaintenanceCents(0, 1)).toBe(0);
    expect(estimatedMaintenanceCents(5, 0)).toBe(0);
  });
});
