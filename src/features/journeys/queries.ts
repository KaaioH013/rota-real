import { requireAuthSession } from "@/features/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ExpenseRow,
  JourneyRow,
  PlatformRow,
  RevenueRow,
  VehicleRow,
} from "@/types/database";

export type JourneyPlatformLink = {
  journey_id: string;
  platform_id: string;
};

export async function getOpenJourney() {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const { data: journey, error } = await supabase
    .from("journeys")
    .select("*")
    .eq("user_id", session.userId)
    .is("ended_at", null)
    .maybeSingle();

  if (error || !journey) {
    return {
      session,
      journey: null as JourneyRow | null,
      platformIds: [] as string[],
      revenues: [] as RevenueRow[],
      expenses: [] as ExpenseRow[],
    };
  }

  const [platforms, revenues, expenses] = await Promise.all([
    supabase
      .from("journey_platforms")
      .select("platform_id")
      .eq("journey_id", journey.id),
    supabase
      .from("revenues")
      .select("*")
      .eq("user_id", session.userId)
      .eq("journey_id", journey.id)
      .is("deleted_at", null)
      .order("occurred_at", { ascending: false }),
    supabase
      .from("expenses")
      .select("*")
      .eq("user_id", session.userId)
      .eq("journey_id", journey.id)
      .is("deleted_at", null)
      .order("occurred_at", { ascending: false }),
  ]);

  return {
    session,
    journey: journey as JourneyRow,
    platformIds: (platforms.data ?? []).map((row) => row.platform_id),
    revenues: (revenues.data ?? []) as RevenueRow[],
    expenses: (expenses.data ?? []) as ExpenseRow[],
  };
}

export async function loadJourneyById(journeyId: string) {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const { data: journey } = await supabase
    .from("journeys")
    .select("*")
    .eq("user_id", session.userId)
    .eq("id", journeyId)
    .maybeSingle();

  if (!journey) {
    return null;
  }

  const [links, revenues, expenses] = await Promise.all([
    supabase
      .from("journey_platforms")
      .select("platform_id")
      .eq("journey_id", journey.id),
    supabase
      .from("revenues")
      .select("*")
      .eq("user_id", session.userId)
      .eq("journey_id", journey.id)
      .is("deleted_at", null)
      .order("occurred_at", { ascending: false }),
    supabase
      .from("expenses")
      .select("*")
      .eq("user_id", session.userId)
      .eq("journey_id", journey.id)
      .is("deleted_at", null)
      .order("occurred_at", { ascending: false }),
  ]);

  return {
    journey: journey as JourneyRow,
    platformIds: (links.data ?? []).map((row) => row.platform_id),
    revenues: (revenues.data ?? []) as RevenueRow[],
    expenses: (expenses.data ?? []) as ExpenseRow[],
  };
}

export async function loadRecentJourneys(limit = 30) {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("journeys")
    .select("*")
    .eq("user_id", session.userId)
    .order("started_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as JourneyRow[];
}

export async function loadPeriodData(fromIso: string, toIso: string) {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();

  const [journeys, revenues, expenses, platforms, vehicles] = await Promise.all([
    supabase
      .from("journeys")
      .select("*")
      .eq("user_id", session.userId)
      .gte("started_at", fromIso)
      .lt("started_at", toIso)
      .order("started_at", { ascending: false }),
    supabase
      .from("revenues")
      .select("*")
      .eq("user_id", session.userId)
      .is("deleted_at", null)
      .gte("occurred_at", fromIso)
      .lt("occurred_at", toIso)
      .order("occurred_at", { ascending: false }),
    supabase
      .from("expenses")
      .select("*")
      .eq("user_id", session.userId)
      .is("deleted_at", null)
      .gte("occurred_at", fromIso)
      .lt("occurred_at", toIso)
      .order("occurred_at", { ascending: false }),
    supabase.from("platforms").select("*").eq("is_active", true),
    supabase.from("vehicles").select("*").eq("user_id", session.userId),
  ]);

  const journeyIds = (journeys.data ?? []).map((row) => row.id);
  const links =
    journeyIds.length === 0
      ? { data: [] as JourneyPlatformLink[] }
      : await supabase
          .from("journey_platforms")
          .select("journey_id, platform_id")
          .in("journey_id", journeyIds);

  return {
    session,
    journeys: (journeys.data ?? []) as JourneyRow[],
    revenues: (revenues.data ?? []) as RevenueRow[],
    expenses: (expenses.data ?? []) as ExpenseRow[],
    platforms: (platforms.data ?? []) as PlatformRow[],
    vehicles: (vehicles.data ?? []) as VehicleRow[],
    journeyPlatforms: (links.data ?? []) as JourneyPlatformLink[],
    errors: [
      journeys.error,
      revenues.error,
      expenses.error,
      platforms.error,
      vehicles.error,
    ]
      .map((item) => item?.message)
      .filter((message): message is string => Boolean(message)),
  };
}
