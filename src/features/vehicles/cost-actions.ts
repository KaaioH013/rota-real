"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthSession } from "@/features/auth/session";
import type { FormActionState } from "@/features/onboarding/state";
import {
  costConfigFormSchema,
  MAINTENANCE_CATEGORIES,
  parseCostConfigForm,
  type CostConfigFormInput,
} from "@/features/vehicles/cost-schemas";
import { loadVehicleById } from "@/features/vehicles/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function mapCostRpcError(message: string): string {
  if (message.includes("not_authenticated")) {
    return "Sessão expirada. Entre de novo.";
  }
  if (message.includes("vehicle_not_owned") || message.includes("vehicle_not_found")) {
    return "Veículo não encontrado.";
  }
  if (message.includes("vehicle_archived")) {
    return "Veículo arquivado não recebe nova configuração.";
  }
  if (message.includes("depreciation_residual_gt_current")) {
    return "O valor de revenda não pode ser maior que o valor atual.";
  }
  if (message.includes("depreciation")) {
    return "Revise os dados de depreciação estimada.";
  }
  if (message.includes("insurance")) {
    return "Revise os dados do seguro estimado.";
  }
  if (message.includes("maintenance")) {
    return "Revise a reserva estimada de manutenção.";
  }
  return "Não foi possível salvar os custos estimados.";
}

function readItemsFromForm(formData: FormData): CostConfigFormInput["items"] {
  const items: CostConfigFormInput["items"] = [];
  for (const category of MAINTENANCE_CATEGORIES) {
    const prefix = `item_${category}_`;
    const present = formData.has(`${prefix}label`);
    if (!present) continue;
    items.push({
      category,
      label: readString(formData, `${prefix}label`) || category,
      totalCostReais: readString(formData, `${prefix}total`),
      lifeKm: readString(formData, `${prefix}life`),
      isActive: formData.get(`${prefix}active`) === "on",
      sortOrder: MAINTENANCE_CATEGORIES.indexOf(category),
    });
  }
  return items;
}

export async function saveVehicleCostConfigAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const vehicleId = readString(formData, "vehicleId");
  const raw = {
    vehicleId,
    maintenanceMode: readString(formData, "maintenanceMode"),
    maintenanceManualReais: readString(formData, "maintenanceManualReais"),
    depreciationEnabled: formData.get("depreciationEnabled") === "on",
    depreciationCurrentReais: readString(formData, "depreciationCurrentReais"),
    depreciationResidualReais: readString(formData, "depreciationResidualReais"),
    depreciationRemainingKm: readString(formData, "depreciationRemainingKm"),
    insuranceMode: readString(formData, "insuranceMode"),
    insuranceMonthlyReais: readString(formData, "insuranceMonthlyReais"),
    insuranceEstimatedMonthlyKm: readString(
      formData,
      "insuranceEstimatedMonthlyKm",
    ),
    items: readItemsFromForm(formData),
  };

  const parsedShape = costConfigFormSchema.safeParse(raw);
  if (!parsedShape.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
    };
  }

  const vehicle = await loadVehicleById(vehicleId);
  if (!vehicle || !vehicle.is_active) {
    return { status: "error", message: "Veículo não encontrado ou arquivado." };
  }

  const parsed = parseCostConfigForm(
    parsedShape.data,
    Number(vehicle.maintenance_cost_per_km),
  );
  if (!parsed.ok) {
    return {
      status: "error",
      message: parsed.message,
      fieldErrors: parsed.fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("save_vehicle_cost_config", {
    p_vehicle_id: parsed.value.vehicleId,
    p_maintenance_mode: parsed.value.maintenanceMode,
    p_maintenance_manual_cents_per_km: parsed.value.maintenanceManualCentsPerKm,
    p_depreciation_enabled: parsed.value.depreciationEnabled,
    p_depreciation_current_value_cents:
      parsed.value.depreciationCurrentValueCents,
    p_depreciation_residual_value_cents:
      parsed.value.depreciationResidualValueCents,
    p_depreciation_remaining_km: parsed.value.depreciationRemainingKm,
    p_insurance_mode: parsed.value.insuranceMode,
    p_insurance_monthly_cents: parsed.value.insuranceMonthlyCents,
    p_insurance_estimated_monthly_km:
      parsed.value.insuranceEstimatedMonthlyKm,
    p_items: parsed.value.items,
  });

  if (error) {
    return { status: "error", message: mapCostRpcError(error.message) };
  }

  revalidatePath("/app/veiculos");
  revalidatePath(`/app/veiculos/${vehicleId}`);
  revalidatePath(`/app/veiculos/${vehicleId}/custos`);
  redirect(`/app/veiculos/${vehicleId}/custos?ok=1`);
}
