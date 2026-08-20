import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveProfileTimeZone } from "@/lib/dates";
import type { Database, JourneyRow } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function requireOwnedJourney(
  supabase: Client,
  userId: string,
  journeyId: string,
): Promise<JourneyRow | null> {
  const { data } = await supabase
    .from("journeys")
    .select("*")
    .eq("id", journeyId)
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}

export async function requireOwnedVehicle(
  supabase: Client,
  userId: string,
  vehicleId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", vehicleId)
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();
  return Boolean(data);
}

export async function requireActivePlatform(
  supabase: Client,
  platformId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("platforms")
    .select("id")
    .eq("id", platformId)
    .eq("is_active", true)
    .maybeSingle();
  return Boolean(data);
}

export async function requireJourneyPlatform(
  supabase: Client,
  journeyId: string,
  platformId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("journey_platforms")
    .select("id")
    .eq("journey_id", journeyId)
    .eq("platform_id", platformId)
    .maybeSingle();
  return Boolean(data);
}

export async function loadProfileTimeZone(
  supabase: Client,
  userId: string,
): Promise<string> {
  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", userId)
    .maybeSingle();
  return resolveProfileTimeZone(data?.timezone);
}

export function mapStartJourneyRpcError(message: string): {
  message: string;
  fieldErrors?: Record<string, string>;
} {
  if (message.includes("platforms_required")) {
    return {
      message: "Selecione pelo menos um aplicativo.",
      fieldErrors: { platformIds: "Selecione pelo menos um aplicativo." },
    };
  }
  if (message.includes("platform_invalid")) {
    return {
      message: "Um dos aplicativos selecionados é inválido.",
      fieldErrors: { platformIds: "Selecione apenas aplicativos válidos." },
    };
  }
  if (message.includes("vehicle_not_owned")) {
    return {
      message: "Selecione um veículo da sua conta.",
      fieldErrors: { vehicleId: "Este veículo não pertence à sua conta." },
    };
  }
  if (message.includes("open_journey_exists") || message.includes("23505")) {
    return { message: "Encerre a jornada atual antes de iniciar outra." };
  }
  if (message.includes("not_authenticated")) {
    return { message: "Entre novamente para iniciar a jornada." };
  }
  return { message: "Não foi possível iniciar a jornada. Tente de novo." };
}
