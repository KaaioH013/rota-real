import { z } from "zod";
import { vehicleFormSchema } from "@/features/vehicles/schemas";

export const TIMEZONES = [
  "America/Sao_Paulo",
  "America/Fortaleza",
  "America/Recife",
  "America/Bahia",
  "America/Manaus",
  "America/Cuiaba",
  "America/Porto_Velho",
  "America/Rio_Branco",
] as const;

export const onboardingSchema = vehicleFormSchema.extend({
  fullName: z.string().trim().min(2, "Informe seu nome.").max(80),
  timezone: z.enum(TIMEZONES),
  platformIds: z
    .array(z.string().uuid("Selecione um aplicativo válido."))
    .min(1, "Selecione pelo menos um aplicativo.")
    .max(20, "Selecione no máximo 20 aplicativos."),
});

export const settingsSchema = onboardingSchema;

export type OnboardingInput = z.infer<typeof onboardingSchema>;
