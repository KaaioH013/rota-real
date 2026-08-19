import { describe, expect, it } from "vitest";
import { onboardingSchema } from "./schemas";

describe("onboardingSchema", () => {
  it("exige nome e ao menos um aplicativo", () => {
    const result = onboardingSchema.safeParse({
      fullName: "A",
      timezone: "America/Sao_Paulo",
      platformIds: [],
      name: "Carro",
      model: "Onix",
      year: "",
      fuelType: "flex",
      averageConsumption: "",
      fuelPrice: "",
      maintenanceCostPerKm: "",
    });

    expect(result.success).toBe(false);
  });

  it("aceita onboarding completo", () => {
    const result = onboardingSchema.safeParse({
      fullName: "Ana Motorista",
      timezone: "America/Sao_Paulo",
      platformIds: ["11111111-1111-4111-8111-111111111111"],
      name: "Carro do dia",
      model: "Onix",
      year: "2019",
      fuelType: "flex",
      averageConsumption: "12",
      fuelPrice: "6,50",
      maintenanceCostPerKm: "0,10",
    });

    expect(result.success).toBe(true);
  });
});
