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

async function persistWorkspace(
  formData: FormData,
): Promise<FormActionState | null> {
  const session = await requireAuthSession();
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

  const existingProfile = await supabase
    .from("profiles")
    .select("id")
    .eq("id", session.userId)
    .maybeSingle();

  if (existingProfile.error) {
    return { status: "error", message: "Não foi possível salvar o perfil." };
  }

  const profilePayload = {
    full_name: parsed.data.fullName,
    timezone: parsed.data.timezone,
  };

  if (existingProfile.data) {
    const profileUpdate = await supabase
      .from("profiles")
      .update(profilePayload)
      .eq("id", session.userId);

    if (profileUpdate.error) {
      return {
        status: "error",
        message: "Não foi possível salvar o perfil.",
      };
    }
  } else {
    const profileInsert = await supabase.from("profiles").insert({
      id: session.userId,
      ...profilePayload,
    });

    if (profileInsert.error) {
      return {
        status: "error",
        message: "Não foi possível salvar o perfil.",
      };
    }
  }

  const existingPlatforms = await supabase
    .from("user_platforms")
    .select("platform_id")
    .eq("user_id", session.userId);

  if (existingPlatforms.error) {
    return {
      status: "error",
      message: "Não foi possível salvar os aplicativos.",
    };
  }

  const selected = new Set(parsed.data.platformIds);
  const known = new Set(
    (existingPlatforms.data ?? []).map((row) => row.platform_id),
  );

  for (const platformId of selected) {
    if (known.has(platformId)) {
      const updated = await supabase
        .from("user_platforms")
        .update({ is_active: true })
        .eq("user_id", session.userId)
        .eq("platform_id", platformId);
      if (updated.error) {
        return {
          status: "error",
          message: "Não foi possível salvar os aplicativos.",
        };
      }
    } else {
      const inserted = await supabase.from("user_platforms").insert({
        user_id: session.userId,
        platform_id: platformId,
        is_active: true,
      });
      if (inserted.error) {
        return {
          status: "error",
          message: "Não foi possível salvar os aplicativos.",
        };
      }
    }
  }

  for (const platformId of known) {
    if (!selected.has(platformId)) {
      const updated = await supabase
        .from("user_platforms")
        .update({ is_active: false })
        .eq("user_id", session.userId)
        .eq("platform_id", platformId);
      if (updated.error) {
        return {
          status: "error",
          message: "Não foi possível salvar os aplicativos.",
        };
      }
    }
  }

  const currentVehicle = await supabase
    .from("vehicles")
    .select("id")
    .eq("user_id", session.userId)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (currentVehicle.error) {
    return {
      status: "error",
      message: "Não foi possível salvar o veículo.",
    };
  }

  const payload = {
    user_id: session.userId,
    name: vehicle.value.name,
    model: vehicle.value.model,
    year: vehicle.value.year,
    fuel_type: vehicle.value.fuelType,
    average_consumption: vehicle.value.averageConsumption,
    fuel_price: vehicle.value.fuelPrice,
    maintenance_cost_per_km: vehicle.value.maintenanceCostPerKm,
    is_active: true,
    is_primary: true,
  };

  if (currentVehicle.data?.id) {
    const cleared = await supabase
      .from("vehicles")
      .update({ is_primary: false })
      .eq("user_id", session.userId)
      .neq("id", currentVehicle.data.id);
    if (cleared.error) {
      return { status: "error", message: "Não foi possível salvar o veículo." };
    }

    const updated = await supabase
      .from("vehicles")
      .update(payload)
      .eq("id", currentVehicle.data.id)
      .eq("user_id", session.userId);
    if (updated.error) {
      return { status: "error", message: "Não foi possível salvar o veículo." };
    }
  } else {
    const cleared = await supabase
      .from("vehicles")
      .update({ is_primary: false })
      .eq("user_id", session.userId);
    if (cleared.error) {
      return { status: "error", message: "Não foi possível salvar o veículo." };
    }

    const inserted = await supabase.from("vehicles").insert(payload);
    if (inserted.error) {
      return { status: "error", message: "Não foi possível salvar o veículo." };
    }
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
