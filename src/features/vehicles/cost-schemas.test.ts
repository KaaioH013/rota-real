import { describe, expect, it } from "vitest";
import {
  parseCostConfigForm,
  type CostConfigFormInput,
} from "./cost-schemas";

const base = (
  overrides: Partial<CostConfigFormInput> = {},
): CostConfigFormInput => ({
  vehicleId: "11111111-1111-4111-8111-111111111111",
  maintenanceMode: "legacy",
  maintenanceManualReais: "0,40",
  depreciationEnabled: false,
  depreciationCurrentReais: "",
  depreciationResidualReais: "",
  depreciationRemainingKm: "",
  insuranceMode: "none",
  insuranceMonthlyReais: "",
  insuranceEstimatedMonthlyKm: "",
  items: [],
  ...overrides,
});

describe("parseCostConfigForm", () => {
  it("usa manutenção legada do veículo", () => {
    const result = parseCostConfigForm(base(), 0.4);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.preview.maintenanceCentsPerKm).toBe(40);
      expect(result.value.maintenanceMode).toBe("legacy");
    }
  });

  it("aceita override manual", () => {
    const result = parseCostConfigForm(
      base({
        maintenanceMode: "manual_override",
        maintenanceManualReais: "0,55",
      }),
      0.4,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.maintenanceManualCentsPerKm).toBe(55);
      expect(result.value.preview.maintenanceCentsPerKm).toBe(55);
    }
  });

  it("rejeita depreciação com residual maior", () => {
    const result = parseCostConfigForm(
      base({
        depreciationEnabled: true,
        depreciationCurrentReais: "10000,00",
        depreciationResidualReais: "20000,00",
        depreciationRemainingKm: "50000",
      }),
      0.4,
    );
    expect(result.ok).toBe(false);
  });

  it("calcula seguro estimated", () => {
    const result = parseCostConfigForm(
      base({
        insuranceMode: "estimated",
        insuranceMonthlyReais: "300,00",
        insuranceEstimatedMonthlyKm: "2500",
      }),
      0.4,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.preview.insuranceCentsPerKm).toBe(12);
    }
  });
});
