import { describe, expect, it } from "vitest";
import {
  depreciationCentsPerKm,
  formatCentsPerKm,
  guidedMaintenanceCentsPerKm,
  hasCostSnapshot,
  insuranceEstimatedCentsPerKm,
  itemCentsPerKm,
  legacyMaintenanceToCentsPerKm,
  estimatedReserveCentsPerKm,
} from "./cost-rates";

describe("cost-rates", () => {
  it("converte manutenção legada para centavos/km", () => {
    expect(legacyMaintenanceToCentsPerKm(0.4)).toBe(40);
    expect(legacyMaintenanceToCentsPerKm(0)).toBe(0);
    expect(legacyMaintenanceToCentsPerKm(-1)).toBe(0);
  });

  it("calcula item e soma guiada", () => {
    expect(itemCentsPerKm(80_000, 40_000)).toBe(2);
    expect(
      guidedMaintenanceCentsPerKm([
        { totalCostCents: 80_000, lifeKm: 40_000, isActive: true },
        { totalCostCents: 30_000, lifeKm: 10_000, isActive: true },
        { totalCostCents: 99_999, lifeKm: 1_000, isActive: false },
      ]),
    ).toBe(5);
  });

  it("override manual é só o valor informado (domínio separado)", () => {
    expect(legacyMaintenanceToCentsPerKm(0.55)).toBe(55);
  });

  it("depreciação válida e inválida", () => {
    expect(
      depreciationCentsPerKm({
        currentValueCents: 4_500_000,
        residualValueCents: 2_500_000,
        remainingKm: 100_000,
      }),
    ).toEqual({ ok: true, centsPerKm: 20 });

    expect(
      depreciationCentsPerKm({
        currentValueCents: 100,
        residualValueCents: 200,
        remainingKm: 10,
      }).ok,
    ).toBe(false);

    expect(
      depreciationCentsPerKm({
        currentValueCents: 100,
        residualValueCents: 50,
        remainingKm: 0,
      }).ok,
    ).toBe(false);
  });

  it("seguro estimated / rejeita inválido", () => {
    expect(
      insuranceEstimatedCentsPerKm({
        monthlyCents: 30_000,
        estimatedMonthlyKm: 2_500,
      }),
    ).toEqual({ ok: true, centsPerKm: 12 });

    expect(
      insuranceEstimatedCentsPerKm({
        monthlyCents: 30_000,
        estimatedMonthlyKm: 0,
      }).ok,
    ).toBe(false);
  });

  it("reserva estimada ignora nulls e formata", () => {
    expect(
      estimatedReserveCentsPerKm({
        maintenanceCentsPerKm: 40,
        depreciationCentsPerKm: 18,
        insuranceCentsPerKm: null,
        maintenanceMode: "guided",
        insuranceMode: "manual",
        configVersion: 2,
      }),
    ).toBe(58);
    expect(formatCentsPerKm(40)).toBe("R$ 0,40/km");
    expect(formatCentsPerKm(null)).toBe("—");
    expect(hasCostSnapshot(null)).toBe(false);
    expect(hasCostSnapshot("2026-08-21T12:00:00Z")).toBe(true);
  });
});
