import { describe, expect, it } from "vitest";
import { NULL_COST_SNAPSHOT } from "@/features/journeys/cost-snapshot";
import { buildCsv, csvEscape, filterPeriodRows, neutralizeCsvFormula } from "./csv";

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
      deleted_at: null,
      ...NULL_COST_SNAPSHOT,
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
      deleted_at: null,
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
      deleted_at: null,
    },
    {
      id: "r3",
      user_id: userA,
      journey_id: "j1",
      platform_id: uber,
      amount_cents: 9999,
      occurred_at: "2026-08-19T12:30:00.000Z",
      notes: "arquivada",
      created_at: "",
      updated_at: "",
      deleted_at: "2026-08-19T15:00:00.000Z",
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
      deleted_at: null,
    },
    {
      id: "e2",
      user_id: userA,
      journey_id: "j1",
      vehicle_id: "v1",
      platform_id: null,
      category: "alimentacao",
      amount_cents: 2000,
      liters: null,
      price_per_liter: null,
      occurred_at: "2026-08-19T13:30:00.000Z",
      notes: null,
      created_at: "",
      updated_at: "",
      deleted_at: "2026-08-19T16:00:00.000Z",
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

  it("ignora receitas e despesas com deleted_at", () => {
    const filtered = filterPeriodRows({
      journeys,
      revenues,
      expenses,
      journeyPlatforms: links,
      filters: { platformId: "", vehicleId: "" },
    });
    expect(filtered.revenues.map((row) => row.id)).toEqual(["r1", "r2"]);
    expect(filtered.expenses.map((row) => row.id)).toEqual(["e1"]);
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
    expect(csv).not.toContain("9999");
  });

  it("neutraliza CSV injection em texto do usuário", () => {
    expect(neutralizeCsvFormula("=CMD()")).toBe("'=CMD()");
    expect(neutralizeCsvFormula("+1+1")).toBe("'+1+1");
    expect(neutralizeCsvFormula("-2+3")).toBe("'-2+3");
    expect(neutralizeCsvFormula("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(neutralizeCsvFormula("\t=HACK")).toBe("'\t=HACK");
    expect(neutralizeCsvFormula("\r=HACK")).toBe("'\r=HACK");
    expect(neutralizeCsvFormula("  =CMD()")).toBe("'  =CMD()");
    expect(neutralizeCsvFormula("nota normal")).toBe("nota normal");
    expect(csvEscape("=1+1")).toBe("'=1+1");
    expect(csvEscape('=CMD(),"x"')).toBe(`"'=CMD(),""x"""`);
  });
});
