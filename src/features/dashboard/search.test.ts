import { describe, expect, it } from "vitest";
import { parsePeriodSearch, queryString } from "./search";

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
