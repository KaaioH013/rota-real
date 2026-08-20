"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fieldErrorsFromZod } from "@/features/auth/schemas";
import { requireAuthSession } from "@/features/auth/session";
import type { FormActionState } from "@/features/onboarding/state";
import {
  parseVehicleForm,
  vehicleFormSchema,
} from "@/features/vehicles/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function mapVehicleRpcError(message: string): string {
  if (message.includes("not_authenticated")) {
    return "Sessão expirada. Entre de novo.";
  }
  if (
    message.includes("vehicle_name_required") ||
    message.includes("vehicle_model_required") ||
    message.includes("maintenance_invalid")
  ) {
    return "Revise os dados do veículo.";
  }
  if (message.includes("vehicle_not_found")) {
    return "Veículo não encontrado ou indisponível.";
  }
  if (message.includes("last_active_vehicle")) {
    return "Não é possível arquivar o único veículo ativo.";
  }
  if (message.includes("vehicle_has_open_journey")) {
    return "Encerre a jornada aberta deste veículo antes de arquivar.";
  }
  if (
    message.includes("archive_primary_requires_replacement") ||
    message.includes("replacement_invalid")
  ) {
    return "Escolha outro veículo ativo como principal antes de arquivar.";
  }
  if (message.includes("primary_must_be_active")) {
    return "O veículo principal precisa estar ativo.";
  }
  return "Não foi possível concluir a operação do veículo.";
}

function revalidateVehiclePaths() {
  revalidatePath("/app");
  revalidatePath("/app/veiculos");
  revalidatePath("/app/jornada");
  revalidatePath("/app/lancar");
  revalidatePath("/conta");
  revalidatePath("/app/historico");
}

function parseVehiclePayload(formData: FormData) {
  const parsed = vehicleFormSchema.safeParse({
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
      ok: false as const,
      state: {
        status: "error" as const,
        message: "Revise os dados informados.",
        fieldErrors: fieldErrorsFromZod(parsed.error),
      },
    };
  }
  const vehicle = parseVehicleForm(parsed.data);
  if (!vehicle.ok) {
    return {
      ok: false as const,
      state: {
        status: "error" as const,
        message: "Revise os dados do veículo.",
        fieldErrors: vehicle.fieldErrors,
      },
    };
  }
  return { ok: true as const, value: vehicle.value };
}

export async function createVehicleAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const payload = parseVehiclePayload(formData);
  if (!payload.ok) {
    return payload.state;
  }
  const makePrimary = readString(formData, "makePrimary") === "on";
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("create_vehicle", {
    p_name: payload.value.name,
    p_model: payload.value.model,
    p_year: payload.value.year,
    p_fuel_type: payload.value.fuelType,
    p_average_consumption: payload.value.averageConsumption,
    p_fuel_price: payload.value.fuelPrice,
    p_maintenance_cost_per_km: payload.value.maintenanceCostPerKm,
    p_make_primary: makePrimary,
  });
  if (error) {
    return { status: "error", message: mapVehicleRpcError(error.message) };
  }
  revalidateVehiclePaths();
  redirect("/app/veiculos?ok=created");
}

export async function updateVehicleAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const idParsed = z.string().uuid().safeParse(readString(formData, "id"));
  if (!idParsed.success) {
    return { status: "error", message: "Veículo inválido." };
  }
  const payload = parseVehiclePayload(formData);
  if (!payload.ok) {
    return payload.state;
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("update_vehicle", {
    p_id: idParsed.data,
    p_name: payload.value.name,
    p_model: payload.value.model,
    p_year: payload.value.year,
    p_fuel_type: payload.value.fuelType,
    p_average_consumption: payload.value.averageConsumption,
    p_fuel_price: payload.value.fuelPrice,
    p_maintenance_cost_per_km: payload.value.maintenanceCostPerKm,
  });
  if (error) {
    return { status: "error", message: mapVehicleRpcError(error.message) };
  }
  revalidateVehiclePaths();
  redirect("/app/veiculos?ok=updated");
}

export async function setPrimaryVehicleAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const idParsed = z.string().uuid().safeParse(readString(formData, "id"));
  if (!idParsed.success) {
    return { status: "error", message: "Veículo inválido." };
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("set_primary_vehicle", {
    p_id: idParsed.data,
  });
  if (error) {
    return { status: "error", message: mapVehicleRpcError(error.message) };
  }
  revalidateVehiclePaths();
  redirect("/app/veiculos?ok=primary");
}

export async function archiveVehicleAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const idParsed = z.string().uuid().safeParse(readString(formData, "id"));
  if (!idParsed.success) {
    return { status: "error", message: "Veículo inválido." };
  }
  const rawNewPrimary = readString(formData, "newPrimaryId");
  const newPrimary =
    rawNewPrimary.length > 0
      ? z.string().uuid().safeParse(rawNewPrimary)
      : null;
  if (rawNewPrimary && !newPrimary?.success) {
    return {
      status: "error",
      message: "Selecione um veículo principal válido.",
    };
  }
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("archive_vehicle", {
    p_id: idParsed.data,
    p_new_primary_id: newPrimary?.success ? newPrimary.data : null,
  });
  if (error) {
    return { status: "error", message: mapVehicleRpcError(error.message) };
  }
  revalidateVehiclePaths();
  redirect("/app/veiculos?ok=archived");
}
