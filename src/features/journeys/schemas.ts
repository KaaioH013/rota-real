import { z } from "zod";
import { parseBrlToCents, parseDecimalInput } from "@/lib/money";

export const EXPENSE_CATEGORIES = [
  "combustivel",
  "alimentacao",
  "pedagio",
  "estacionamento",
  "lavagem",
  "manutencao",
  "aluguel",
  "seguro",
  "outras",
] as const;

export const EXPENSE_CATEGORY_LABELS: Record<
  (typeof EXPENSE_CATEGORIES)[number],
  string
> = {
  combustivel: "Combustível",
  alimentacao: "Alimentação",
  pedagio: "Pedágio",
  estacionamento: "Estacionamento",
  lavagem: "Lavagem",
  manutencao: "Manutenção",
  aluguel: "Aluguel",
  seguro: "Seguro",
  outras: "Outras",
};

export const requiredUuid = (message: string) => z.string().uuid(message);

export const optionalFormUuid = (message: string) =>
  z.preprocess(
    (value) => (value === undefined || value === null ? "" : value),
    z.union([z.literal(""), requiredUuid(message)]),
  );

export const startJourneySchema = z.object({
  vehicleId: requiredUuid("Selecione o veículo."),
  platformIds: z
    .array(requiredUuid("Selecione um aplicativo válido."))
    .min(1, "Selecione pelo menos um aplicativo.")
    .max(20, "Selecione no máximo 20 aplicativos."),
  startedAt: z.string().min(1, "Informe o início."),
});

export const endJourneySchema = z.object({
  journeyId: requiredUuid("Jornada inválida."),
  kilometers: z.string().min(1, "Informe os km."),
  notes: z.string().optional(),
  endedAt: z.string().min(1, "Informe o fim."),
});

export const editJourneySchema = z.object({
  journeyId: requiredUuid("Jornada inválida."),
  startedAt: z.string().min(1, "Informe o início."),
  endedAt: z.string().min(1, "Informe o fim."),
  kilometers: z.string().min(1, "Informe os km."),
  notes: z.string().optional(),
});

export const revenueSchema = z.object({
  amount: z.string().min(1, "Informe o valor."),
  platformId: requiredUuid("Selecione o aplicativo."),
  journeyId: optionalFormUuid("Jornada inválida."),
  occurredAt: z.string().min(1, "Informe a data."),
  notes: z.string().optional(),
});

export const expenseSchema = z.object({
  amount: z.string().optional(),
  category: z.enum(EXPENSE_CATEGORIES),
  platformId: optionalFormUuid("Aplicativo inválido."),
  journeyId: optionalFormUuid("Jornada inválida."),
  vehicleId: optionalFormUuid("Veículo inválido."),
  liters: z.string().optional(),
  pricePerLiter: z.string().optional(),
  occurredAt: z.string().min(1, "Informe a data."),
  notes: z.string().optional(),
});

export const entryIdSchema = requiredUuid("Lançamento inválido.");
export const journeyIdParamSchema = requiredUuid("Jornada inválida.");

export const MAX_AMOUNT_CENTS = 10_000_000; // R$ 100.000,00
export const MAX_KILOMETERS = 2000;
export const MAX_LITERS = 500;
export const MAX_PRICE_PER_LITER = 100;
export const MAX_JOURNEY_HOURS = 36;

export function parseKm(value: string): number | null {
  const parsed = parseDecimalInput(value);
  if (parsed === null || parsed < 0 || parsed > MAX_KILOMETERS) {
    return null;
  }
  return Math.round(parsed * 10) / 10;
}

export function parseRevenueCents(amount: string): number | null {
  const cents = parseBrlToCents(amount);
  if (cents === null || cents <= 0 || cents > MAX_AMOUNT_CENTS) {
    return null;
  }
  return cents;
}

export function parseExpensePayload(input: {
  amount?: string;
  category: (typeof EXPENSE_CATEGORIES)[number];
  liters?: string;
  pricePerLiter?: string;
}):
  | {
      ok: true;
      amountCents: number;
      liters: number | null;
      pricePerLiter: number | null;
    }
  | { ok: false; message: string } {
  const litersRaw = input.liters?.trim() ?? "";
  const priceRaw = input.pricePerLiter?.trim() ?? "";
  const hasFuel = litersRaw.length > 0 || priceRaw.length > 0;

  if (hasFuel) {
    const liters = parseDecimalInput(litersRaw);
    const pricePerLiter = parseDecimalInput(priceRaw);
    if (
      liters === null ||
      liters <= 0 ||
      liters > MAX_LITERS ||
      pricePerLiter === null ||
      pricePerLiter < 0 ||
      pricePerLiter > MAX_PRICE_PER_LITER
    ) {
      return {
        ok: false,
        message: "Informe litros e preço por litro válidos.",
      };
    }
    const calculated = fuelAmountCents(liters, pricePerLiter);
    const typed = input.amount?.trim()
      ? parseBrlToCents(input.amount)
      : calculated;
    if (typed === null || typed <= 0 || typed > MAX_AMOUNT_CENTS) {
      return { ok: false, message: "Informe um valor de despesa válido." };
    }
    if (Math.abs(typed - calculated) > 1) {
      return {
        ok: false,
        message: "O valor não confere com litros × preço por litro.",
      };
    }
    return {
      ok: true,
      amountCents: typed,
      liters,
      pricePerLiter,
    };
  }

  const amountCents = parseRevenueCents(input.amount ?? "");
  if (amountCents === null) {
    return {
      ok: false,
      message: "Informe um valor de despesa válido (até R$ 100.000,00).",
    };
  }
  return {
    ok: true,
    amountCents,
    liters: null,
    pricePerLiter: null,
  };
}

export function fuelAmountCents(
  liters: number,
  pricePerLiter: number,
): number {
  const literMilli = Math.round(liters * 1000);
  const priceCents = Math.round(pricePerLiter * 100);
  return Math.round((literMilli * priceCents) / 1000);
}
