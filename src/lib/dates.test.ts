import { describe, expect, it } from "vitest";
import { periodBounds } from "./dates";

describe("período", () => {
  it("calcula o dia no fuso de São Paulo", () => {
    const bounds = periodBounds({
      period: "today",
      timeZone: "America/Sao_Paulo",
      now: new Date("2026-08-19T15:00:00.000Z"),
    });
    expect(bounds.fromIso).toBe("2026-08-19T03:00:00.000Z");
    expect(bounds.toIso).toBe("2026-08-20T03:00:00.000Z");
  });

  it("respeita período personalizado", () => {
    const bounds = periodBounds({
      period: "custom",
      timeZone: "America/Sao_Paulo",
      now: new Date("2026-08-19T15:00:00.000Z"),
      from: "2026-08-01",
      to: "2026-08-10",
    });
    expect(bounds.fromIso).toBe("2026-08-01T03:00:00.000Z");
    expect(bounds.toIso).toBe("2026-08-11T03:00:00.000Z");
  });
});
