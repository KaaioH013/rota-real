import { describe, expect, it } from "vitest";
import { parseVehicleForm, vehicleFormSchema } from "./schemas";

describe("vehicleFormSchema", () => {
  it("aceita veículo válido", () => {
    const parsed = vehicleFormSchema.parse({
      name: "Carro do dia",
      model: "Onix",
      year: "2019",
      fuelType: "flex",
      averageConsumption: "12,5",
      fuelPrice: "6,49",
      maintenanceCostPerKm: "0,15",
    });

    const result = parseVehicleForm(parsed);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.year).toBe(2019);
      expect(result.value.averageConsumption).toBe(12.5);
      expect(result.value.maintenanceCostPerKm).toBe(0.15);
    }
  });

  it("rejeita ano inválido", () => {
    const result = vehicleFormSchema.safeParse({
      name: "Carro",
      model: "Onix",
      year: "1900",
      fuelType: "flex",
      averageConsumption: "",
      fuelPrice: "",
      maintenanceCostPerKm: "",
    });

    expect(result.success).toBe(false);
  });
});
