"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fieldErrorsFromZod } from "@/features/auth/schemas";
import { requireAuthSession } from "@/features/auth/session";
import { onboardingSchema } from "@/features/onboarding/schemas";
import type { FormActionState } from "@/features/onboarding/state";
import { parseVehicleForm } from "@/features/vehicles/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function mapWorkspaceRpcError(message: string): string {
  if (message.includes("platforms_required") || message.includes("platform_invalid")) {
    return "Selecione pelo menos um aplicativo válido.";
  }
  if (message.includes("full_name_required")) {
    return "Informe seu nome.";
  }
  if (message.includes("timezone_required")) {
    return "Selecione um fuso horário.";
  }
  if (
    message.includes("vehicle_name_required") ||
    message.includes("vehicle_model_required") ||
    message.includes("maintenance_invalid")
  ) {
    return "Revise os dados do veículo.";
  }
  if (message.includes("not_authenticated")) {
    return "Sessão expirada. Entre de novo.";
  }
  return "Não foi possível salvar os dados.";
}

async function persistWorkspace(
  formData: FormData,
): Promise<FormActionState | null> {
  await requireAuthSession();
  const parsed = onboardingSchema.safeParse({
    fullName: readString(formData, "fullName"),
    timezone: readString(formData, "timezone"),
    platformIds: formData
      .getAll("platformIds")
      .filter((value): value is string => typeof value === "string"),
    name: readString(formData, "name"),
    model: readString(formData, "model"),
    year: readString(formData, "year"),
    fuelType: readString(formData, "fuelType"),
    averageConsumption: readString(formData, "averageConsumption"),
    fuelPrice: readString(formData, "fuelPrice"),
    maintenanceCostPerKm: readString(formData, "maintenanceCostPerKm"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const vehicle = parseVehicleForm(parsed.data);
  if (!vehicle.ok) {
    return {
      status: "error",
      message: "Revise os dados do veículo.",
      fieldErrors: vehicle.fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("save_workspace", {
    p_full_name: parsed.data.fullName,
    p_timezone: parsed.data.timezone,
    p_platform_ids: parsed.data.platformIds,
    p_vehicle_name: vehicle.value.name,
    p_vehicle_model: vehicle.value.model,
    p_vehicle_year: vehicle.value.year,
    p_fuel_type: vehicle.value.fuelType,
    p_average_consumption: vehicle.value.averageConsumption,
    p_fuel_price: vehicle.value.fuelPrice,
    p_maintenance_cost_per_km: vehicle.value.maintenanceCostPerKm,
  });

  if (error) {
    return {
      status: "error",
      message: mapWorkspaceRpcError(error.message),
    };
  }

  return null;
}

export async function completeOnboardingAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await persistWorkspace(formData);
  if (result) {
    return result;
  }

  revalidatePath("/app");
  revalidatePath("/conta");
  revalidatePath("/onboarding");
  redirect("/app");
}

export async function updateSettingsAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await persistWorkspace(formData);
  if (result) {
    return result;
  }

  revalidatePath("/conta");
  revalidatePath("/app");
  return {
    status: "success",
    message: "Dados atualizados.",
  };
}
