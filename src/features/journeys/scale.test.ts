import { describe, expect, it } from "vitest";
import {
  groupByKey,
  HISTORY_PAGE_SIZE,
  paginateItems,
} from "./pagination";
import { filterPeriodRows } from "@/features/reports/csv";
import { NULL_COST_SNAPSHOT } from "@/features/journeys/cost-snapshot";
import type { ExpenseRow, JourneyRow, RevenueRow } from "@/types/database";

describe("paginação e agrupamento do histórico", () => {
  it("pagina jornadas com indicação de total", () => {
    const items = Array.from({ length: 37 }, (_, index) => ({ id: `j${index}` }));
    const page1 = paginateItems(items, 1, HISTORY_PAGE_SIZE);
    const page3 = paginateItems(items, 3, HISTORY_PAGE_SIZE);

    expect(page1.totalPages).toBe(3);
    expect(page1.items).toHaveLength(HISTORY_PAGE_SIZE);
    expect(page3.items).toHaveLength(7);
    expect(page3.page).toBe(3);
  });

  it("agrupa lançamentos por jornada em O(n)", () => {
    const revenues = [
      { journey_id: "j1", amount_cents: 100 },
      { journey_id: "j2", amount_cents: 200 },
      { journey_id: "j1", amount_cents: 50 },
    ];
    const grouped = groupByKey(revenues, (row) => row.journey_id);
    expect(grouped.get("j1")).toHaveLength(2);
    expect(grouped.get("j2")).toHaveLength(1);
  });
});

describe("completude acima de 1000 lançamentos", () => {
  it("totais e CSV usam todos os registros ativos filtrados", () => {
    const journeys: JourneyRow[] = [
      {
        id: "j1",
        user_id: "u",
        vehicle_id: "v1",
        started_at: "2026-08-20T10:00:00.000Z",
        ended_at: "2026-08-20T12:00:00.000Z",
        kilometers: 10,
        notes: null,
        created_at: "",
        updated_at: "",
        deleted_at: null,
        ...NULL_COST_SNAPSHOT,
      },
    ];
    const revenues: RevenueRow[] = Array.from({ length: 1005 }, (_, index) => ({
      id: `r${index}`,
      user_id: "u",
      journey_id: "j1",
      platform_id: "uber",
      amount_cents: 100,
      occurred_at: "2026-08-20T11:00:00.000Z",
      notes: null,
      created_at: "",
      updated_at: "",
      deleted_at: index === 0 ? "2026-08-20T12:00:00.000Z" : null,
    }));
    const expenses: ExpenseRow[] = [];

    const filtered = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms: [{ journey_id: "j1", platform_id: "uber" }],
      filters: { platformId: "", vehicleId: "" },
    });

    expect(filtered.revenues).toHaveLength(1004);
    expect(
      filtered.revenues.reduce((sum, row) => sum + row.amount_cents, 0),
    ).toBe(1004 * 100);
    expect(filtered.revenues.some((row) => row.deleted_at)).toBe(false);
  });
});
