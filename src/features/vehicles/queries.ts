import { requireAuthSession } from "@/features/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { VehicleRow } from "@/types/database";

export async function loadUserVehicles(options?: {
  activeOnly?: boolean;
}): Promise<VehicleRow[]> {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("vehicles")
    .select("*")
    .eq("user_id", session.userId)
    .order("is_primary", { ascending: false })
    .order("created_at", { ascending: true });
  if (options?.activeOnly) {
    query = query.eq("is_active", true);
  }
  const { data } = await query;
  return (data ?? []) as VehicleRow[];
}

export async function loadVehicleById(
  vehicleId: string,
): Promise<VehicleRow | null> {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("vehicles")
    .select("*")
    .eq("user_id", session.userId)
    .eq("id", vehicleId)
    .maybeSingle();
  return (data as VehicleRow | null) ?? null;
}
