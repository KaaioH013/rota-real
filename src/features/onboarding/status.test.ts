import { describe, expect, it } from "vitest";
import { isOnboardingComplete } from "./status";

describe("isOnboardingComplete", () => {
  it("marca incompleto sem nome, veículo ou plataforma", () => {
    expect(
      isOnboardingComplete({
        fullName: "",
        hasActiveVehicle: false,
        hasActivePlatform: false,
      }),
    ).toBe(false);
    expect(
      isOnboardingComplete({
        fullName: "Ana",
        hasActiveVehicle: true,
        hasActivePlatform: false,
      }),
    ).toBe(false);
  });

  it("marca concluído com nome, veículo ativo e plataforma ativa", () => {
    expect(
      isOnboardingComplete({
        fullName: "Ana Motorista",
        hasActiveVehicle: true,
        hasActivePlatform: true,
      }),
    ).toBe(true);
  });
});
