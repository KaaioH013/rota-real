import { describe, expect, it } from "vitest";
import {
  expenseSchema,
  fuelAmountCents,
  parseExpensePayload,
  parseKm,
  parseRevenueCents,
  revenueSchema,
  startJourneySchema,
} from "./schemas";

const UBER = "11111111-1111-4111-8111-111111111111";
const N99 = "22222222-2222-4222-8222-222222222222";
const VEHICLE = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("validação de jornada e lançamentos", () => {
  it("exige ao menos uma plataforma", () => {
    const result = startJourneySchema.safeParse({
      vehicleId: VEHICLE,
      platformIds: [],
      startedAt: "2026-08-19T08:00",
    });
    expect(result.success).toBe(false);
  });

  it("recusa lista de plataformas acima do limite", () => {
    const start = (total: number) =>
      startJourneySchema.safeParse({
        vehicleId: VEHICLE,
        platformIds: Array.from({ length: total }, () => UBER),
        startedAt: "2026-08-19T08:00",
      }).success;
    expect(start(20)).toBe(true);
    expect(start(21)).toBe(false);
  });

  it("aceita Uber e 99 na mesma jornada", () => {
    const result = startJourneySchema.safeParse({
      vehicleId: VEHICLE,
      platformIds: [UBER, N99],
      startedAt: "2026-08-19T08:00",
    });
    expect(result.success).toBe(true);
  });

  it("converte valores em centavos inteiros", () => {
    expect(parseRevenueCents("150,50")).toBe(15050);
    expect(parseRevenueCents("0")).toBeNull();
    expect(parseKm("12,5")).toBe(12.5);
  });

  it("rejeita valores absurdos de dinheiro, km e combustível", () => {
    expect(parseRevenueCents("100000,01")).toBeNull();
    expect(parseKm("2000,1")).toBeNull();
    expect(
      parseExpensePayload({
        category: "combustivel",
        liters: "501",
        pricePerLiter: "5",
      }).ok,
    ).toBe(false);
    expect(
      parseExpensePayload({
        category: "pedagio",
        amount: "100000,01",
      }).ok,
    ).toBe(false);
  });

  it("rejeita UUID inválido e aceita vazio só quando opcional", () => {
    expect(
      revenueSchema.safeParse({
        amount: "10",
        platformId: "uber",
        journeyId: "",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(false);
    expect(
      revenueSchema.safeParse({
        amount: "10",
        platformId: UBER,
        journeyId: "",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(true);
    expect(
      expenseSchema.safeParse({
        category: "pedagio",
        platformId: "abc",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(false);
    expect(
      expenseSchema.safeParse({
        category: "pedagio",
        platformId: "",
        journeyId: "",
        vehicleId: "",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(true);
    expect(
      revenueSchema.safeParse({
        amount: "10",
        platformId: "",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(false);
  });

  it("calcula combustível e valida valor conferido", () => {
    expect(fuelAmountCents(10, 6.5)).toBe(6500);
    const ok = parseExpensePayload({
      category: "combustivel",
      liters: "10",
      pricePerLiter: "6,50",
    });
    expect(ok).toEqual({
      ok: true,
      amountCents: 6500,
      liters: 10,
      pricePerLiter: 6.5,
    });
    const mismatch = parseExpensePayload({
      category: "combustivel",
      amount: "10,00",
      liters: "10",
      pricePerLiter: "6,50",
    });
    expect(mismatch.ok).toBe(false);
  });

  it("exige valor quando não há litros", () => {
    expect(
      expenseSchema.safeParse({
        category: "pedagio",
        occurredAt: "2026-08-19T10:00",
      }).success,
    ).toBe(true);
    expect(parseExpensePayload({ category: "pedagio" }).ok).toBe(false);
  });
});
