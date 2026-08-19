import { z } from "zod";
import { parseOptionalDecimal } from "@/lib/money";

export const FUEL_TYPES = [
  "gasoline",
  "ethanol",
  "flex",
  "diesel",
  "gnv",
  "other",
] as const;

export const fuelTypeSchema = z.enum(FUEL_TYPES);

export const FUEL_TYPE_LABELS: Record<(typeof FUEL_TYPES)[number], string> = {
  gasoline: "Gasolina",
  ethanol: "Etanol",
  flex: "Flex",
  diesel: "Diesel",
  gnv: "GNV",
  other: "Outro",
};

const optionalYear = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : Number.parseInt(value, 10)))
  .refine(
    (value) =>
      value === null ||
      (Number.isInteger(value) && value >= 1980 && value <= 2100),
    "Informe um ano válido.",
  );

export const vehicleFormSchema = z.object({
  name: z.string().trim().min(2, "Informe o apelido do veículo.").max(80),
  model: z.string().trim().min(2, "Informe o modelo.").max(80),
  year: optionalYear,
  fuelType: fuelTypeSchema,
  averageConsumption: z.string(),
  fuelPrice: z.string(),
  maintenanceCostPerKm: z.string(),
});

export type VehicleFormInput = z.infer<typeof vehicleFormSchema>;

export type ParsedVehicle = {
  name: string;
  model: string;
  year: number | null;
  fuelType: (typeof FUEL_TYPES)[number];
  averageConsumption: number | null;
  fuelPrice: number | null;
  maintenanceCostPerKm: number;
};

export function parseVehicleForm(
  input: VehicleFormInput,
):
  | { ok: true; value: ParsedVehicle }
  | { ok: false; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  const consumption = parseOptionalDecimal(
    input.averageConsumption,
    "Informe um consumo válido em km/l.",
  );
  if (!consumption.ok) {
    fieldErrors.averageConsumption = consumption.message;
  } else if (consumption.value !== null && consumption.value <= 0) {
    fieldErrors.averageConsumption = "O consumo deve ser maior que zero.";
  }

  const fuelPrice = parseOptionalDecimal(
    input.fuelPrice,
    "Informe um preço de combustível válido.",
  );
  if (!fuelPrice.ok) {
    fieldErrors.fuelPrice = fuelPrice.message;
  }

  const maintenance = parseOptionalDecimal(
    input.maintenanceCostPerKm,
    "Informe um custo de manutenção válido.",
  );
  if (!maintenance.ok) {
    fieldErrors.maintenanceCostPerKm = maintenance.message;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    value: {
      name: input.name,
      model: input.model,
      year: input.year,
      fuelType: input.fuelType,
      averageConsumption: consumption.ok ? consumption.value : null,
      fuelPrice: fuelPrice.ok ? fuelPrice.value : null,
      maintenanceCostPerKm:
        maintenance.ok && maintenance.value !== null ? maintenance.value : 0,
    },
  };
}
