import { requireAuthSession } from "@/features/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  VehicleCostConfigRow,
  VehicleMaintenanceItemRow,
} from "@/types/database";

export async function loadVehicleCostConfig(vehicleId: string): Promise<{
  config: VehicleCostConfigRow | null;
  items: VehicleMaintenanceItemRow[];
}> {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const [{ data: config }, { data: items }] = await Promise.all([
    supabase
      .from("vehicle_cost_configs")
      .select("*")
      .eq("user_id", session.userId)
      .eq("vehicle_id", vehicleId)
      .maybeSingle(),
    supabase
      .from("vehicle_maintenance_items")
      .select("*")
      .eq("user_id", session.userId)
      .eq("vehicle_id", vehicleId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  return {
    config: (config as VehicleCostConfigRow | null) ?? null,
    items: (items ?? []) as VehicleMaintenanceItemRow[],
  };
}
