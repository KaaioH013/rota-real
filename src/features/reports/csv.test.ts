import { describe, expect, it } from "vitest";
import { buildCsv, filterPeriodRows } from "./csv";

const userA = "user-a";
const uber = "uber";
const n99 = "99";

describe("filtros e CSV", () => {
  const journeys = [
    {
      id: "j1",
      user_id: userA,
      vehicle_id: "v1",
      started_at: "2026-08-19T11:00:00.000Z",
      ended_at: "2026-08-19T14:00:00.000Z",
      kilometers: 80,
      notes: null,
      created_at: "",
      updated_at: "",
    },
  ];
  const revenues = [
    {
      id: "r1",
      user_id: userA,
      journey_id: "j1",
      platform_id: uber,
      amount_cents: 10000,
      occurred_at: "2026-08-19T12:00:00.000Z",
      notes: null,
      created_at: "",
      updated_at: "",
    },
    {
      id: "r2",
      user_id: userA,
      journey_id: "j1",
      platform_id: n99,
      amount_cents: 4000,
      occurred_at: "2026-08-18T12:00:00.000Z",
      notes: null,
      created_at: "",
      updated_at: "",
    },
  ];
  const expenses = [
    {
      id: "e1",
      user_id: userA,
      journey_id: "j1",
      vehicle_id: "v1",
      platform_id: null,
      category: "combustivel",
      amount_cents: 5000,
      liters: 10,
      price_per_liter: 5,
      occurred_at: "2026-08-19T13:00:00.000Z",
      notes: null,
      created_at: "",
      updated_at: "",
    },
  ];
  const links = [
    { journey_id: "j1", platform_id: uber },
    { journey_id: "j1", platform_id: n99 },
  ];

  it("filtra faturamento por aplicativo sem separar a jornada", () => {
    const filtered = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms: links,
      filters: { platformId: uber, vehicleId: "" },
    });
    expect(filtered.journeys).toHaveLength(1);
    expect(filtered.revenues.map((row) => row.platform_id)).toEqual([uber]);
    expect(filtered.expenses).toHaveLength(0);
  });

  it("exporta CSV só com as linhas filtradas", () => {
    const filtered = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms: links,
      filters: { platformId: "", vehicleId: "v1" },
    });
    const csv = buildCsv([
      ["tipo", "valor_centavos"],
      ...filtered.revenues.map((row) => ["receita", String(row.amount_cents)]),
    ]);
    expect(csv).toContain("10000");
    expect(csv).toContain("4000");
  });
});
