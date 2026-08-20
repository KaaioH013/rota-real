import { describe, expect, it } from "vitest";
import {
  addCalendarDays,
  isoFromLocalInput,
  isValidYmd,
  journeyRangeError,
  periodBounds,
  resolveProfileTimeZone,
  toDatetimeLocalValue,
  ymdInTimeZone,
  zonedDateTime,
} from "./dates";

describe("período e timezone", () => {
  it("calcula o início e o fim do dia em America/Sao_Paulo sem offset fixo", () => {
    const bounds = periodBounds({
      period: "today",
      timeZone: "America/Sao_Paulo",
      now: new Date("2026-08-19T15:00:00.000Z"),
    });
    expect(ymdInTimeZone(new Date("2026-08-19T15:00:00.000Z"), "America/Sao_Paulo")).toBe(
      "2026-08-19",
    );
    expect(bounds.fromIso).toBe("2026-08-19T03:00:00.000Z");
    expect(bounds.toIso).toBe("2026-08-20T03:00:00.000Z");
    expect(zonedDateTime("2026-08-19", "America/Sao_Paulo")?.toISOString()).toBe(
      "2026-08-19T03:00:00.000Z",
    );
  });

  it("usa o offset real de America/Manaus", () => {
    expect(zonedDateTime("2026-08-19", "America/Manaus")?.toISOString()).toBe(
      "2026-08-19T04:00:00.000Z",
    );
  });

  it("interpreta datetime-local no fuso do perfil", () => {
    expect(isoFromLocalInput("2026-08-19T00:00", "America/Sao_Paulo")).toBe(
      "2026-08-19T03:00:00.000Z",
    );
    expect(isoFromLocalInput("19/08/2026 00:00", "America/Sao_Paulo")).toBeNull();
  });

  it("converte ISO para datetime-local no fuso do perfil, não do servidor", () => {
    expect(
      toDatetimeLocalValue("2026-08-19T03:00:00.000Z", "America/Sao_Paulo"),
    ).toBe("2026-08-19T00:00");
    expect(
      toDatetimeLocalValue("2026-08-19T04:00:00.000Z", "America/Manaus"),
    ).toBe("2026-08-19T00:00");
  });

  it("valida timezone IANA e cai para America/Sao_Paulo", () => {
    expect(resolveProfileTimeZone("America/Manaus")).toBe("America/Manaus");
    expect(resolveProfileTimeZone("Invalid/Zone")).toBe("America/Sao_Paulo");
    expect(resolveProfileTimeZone(null)).toBe("America/Sao_Paulo");
  });

  it("respeita período personalizado e 7 dias", () => {
    const custom = periodBounds({
      period: "custom",
      timeZone: "America/Sao_Paulo",
      now: new Date("2026-08-19T15:00:00.000Z"),
      from: "2026-08-01",
      to: "2026-08-10",
    });
    expect(custom.fromIso).toBe("2026-08-01T03:00:00.000Z");
    expect(custom.toIso).toBe("2026-08-11T03:00:00.000Z");

    const week = periodBounds({
      period: "7d",
      timeZone: "America/Sao_Paulo",
      now: new Date("2026-08-19T15:00:00.000Z"),
    });
    expect(week.fromIso).toBe("2026-08-13T03:00:00.000Z");
    expect(week.toIso).toBe("2026-08-20T03:00:00.000Z");
    expect(addCalendarDays("2026-08-19", 1)).toBe("2026-08-20");
  });

  it("rejeita YMD inválido sem Invalid Date", () => {
    expect(isValidYmd("2026-02-31")).toBe(false);
    expect(isValidYmd("19/08/2026")).toBe(false);
    expect(zonedDateTime("2026-02-31", "America/Sao_Paulo")).toBeNull();
  });

  it("valida intervalo de jornada", () => {
    expect(
      journeyRangeError("2026-08-19T12:00:00.000Z", "2026-08-19T11:00:00.000Z"),
    ).toBe("O fim não pode ser anterior ao início.");
    expect(
      journeyRangeError("2026-08-19T12:00:00.000Z", "2026-08-19T12:00:00.000Z"),
    ).toBeNull();
    expect(
      journeyRangeError("2026-08-19T12:00:00.000Z", "2026-08-19T13:00:00.000Z"),
    ).toBeNull();
    expect(
      journeyRangeError("2026-08-19T12:00:00.000Z", "2026-08-21T00:00:01.000Z"),
    ).toBe("A jornada não pode passar de 36 horas.");
  });
});

