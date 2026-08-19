import { redirect } from "next/navigation";
import { isOnboardingComplete } from "@/features/onboarding/status";
import { requireAuthSession } from "@/features/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PlatformRow, ProfileRow, VehicleRow } from "@/types/database";

export type Workspace = {
  profile: ProfileRow | null;
  platforms: PlatformRow[];
  selectedPlatformIds: string[];
  vehicles: VehicleRow[];
  primaryVehicle: VehicleRow | null;
  complete: boolean;
};

export async function loadWorkspace(): Promise<Workspace> {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();

  const [profileResult, platformsResult, userPlatformsResult, vehiclesResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("id", session.userId)
        .maybeSingle(),
      supabase
        .from("platforms")
        .select("*")
        .eq("is_active", true)
        .order("name"),
      supabase
        .from("user_platforms")
        .select("platform_id, is_active")
        .eq("user_id", session.userId),
      supabase
        .from("vehicles")
        .select("*")
        .eq("user_id", session.userId)
        .eq("is_active", true)
        .order("created_at", { ascending: true }),
    ]);

  const profile = profileResult.data;
  const platforms = platformsResult.data ?? [];
  const selectedPlatformIds = (userPlatformsResult.data ?? [])
    .filter((row) => row.is_active)
    .map((row) => row.platform_id);
  const vehicles = vehiclesResult.data ?? [];
  const primaryVehicle =
    vehicles.find((vehicle) => vehicle.is_primary) ?? vehicles[0] ?? null;

  const complete = isOnboardingComplete({
    fullName: profile?.full_name ?? session.fullName ?? "",
    hasActiveVehicle: vehicles.length > 0,
    hasActivePlatform: selectedPlatformIds.length > 0,
  });

  return {
    profile,
    platforms,
    selectedPlatformIds,
    vehicles,
    primaryVehicle,
    complete,
  };
}

export async function requireOnboardingComplete(): Promise<Workspace> {
  const workspace = await loadWorkspace();
  if (!workspace.complete) {
    redirect("/onboarding");
  }
  return workspace;
}

export async function requireOnboardingPending(): Promise<Workspace> {
  const workspace = await loadWorkspace();
  if (workspace.complete) {
    redirect("/app");
  }
  return workspace;
}
