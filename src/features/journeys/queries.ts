import { requireAuthSession } from "@/features/auth/session";
import { fetchAllPages } from "@/lib/supabase/fetch-all";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ExpenseRow,
  JourneyPauseRow,
  JourneyRow,
  PlatformRow,
  RevenueRow,
  VehicleRow,
} from "@/types/database";

export type JourneyPlatformLink = {
  journey_id: string;
  platform_id: string;
};

export type PeriodQueryFilters = {
  platformId?: string;
  vehicleId?: string;
};

export { HISTORY_PAGE_SIZE, groupByKey, paginateItems } from "./pagination";

async function loadOpenJourneyEntries(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  journeyId: string,
) {
  const [platforms, revenues, expenses, pauses] = await Promise.all([
    supabase
      .from("journey_platforms")
      .select("platform_id")
      .eq("journey_id", journeyId),
    fetchAllPages<RevenueRow>((from, to) =>
      supabase
        .from("revenues")
        .select("*")
        .eq("user_id", userId)
        .eq("journey_id", journeyId)
        .is("deleted_at", null)
        .order("occurred_at", { ascending: false })
        .range(from, to),
    ),
    fetchAllPages<ExpenseRow>((from, to) =>
      supabase
        .from("expenses")
        .select("*")
        .eq("user_id", userId)
        .eq("journey_id", journeyId)
        .is("deleted_at", null)
        .order("occurred_at", { ascending: false })
        .range(from, to),
    ),
    supabase
      .from("journey_pauses")
      .select("*")
      .eq("user_id", userId)
      .eq("journey_id", journeyId)
      .order("started_at", { ascending: true }),
  ]);

  return {
    platformIds: (platforms.data ?? []).map((row) => row.platform_id),
    revenues: revenues.data,
    expenses: expenses.data,
    pauses: (pauses.data ?? []) as JourneyPauseRow[],
    errors: [
      platforms.error?.message,
      revenues.error,
      expenses.error,
      pauses.error?.message,
    ].filter((message): message is string => Boolean(message)),
  };
}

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
      pauses: [] as JourneyPauseRow[],
    };
  }

  const entries = await loadOpenJourneyEntries(
    supabase,
    session.userId,
    journey.id,
  );

  return {
    session,
    journey: journey as JourneyRow,
    platformIds: entries.platformIds,
    revenues: entries.revenues,
    expenses: entries.expenses,
    pauses: entries.pauses,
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

  const entries = await loadOpenJourneyEntries(
    supabase,
    session.userId,
    journey.id,
  );

  return {
    journey: journey as JourneyRow,
    platformIds: entries.platformIds,
    revenues: entries.revenues,
    expenses: entries.expenses,
    pauses: entries.pauses,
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

async function loadJourneyPlatformLinks(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  journeyIds: string[],
) {
  if (journeyIds.length === 0) {
    return { data: [] as JourneyPlatformLink[], error: null as string | null };
  }

  const chunkSize = 200;
  const links: JourneyPlatformLink[] = [];
  for (let index = 0; index < journeyIds.length; index += chunkSize) {
    const chunk = journeyIds.slice(index, index + chunkSize);
    const page = await fetchAllPages<JourneyPlatformLink>((from, to) =>
      supabase
        .from("journey_platforms")
        .select("journey_id, platform_id")
        .in("journey_id", chunk)
        .range(from, to),
    );
    if (page.error) {
      return { data: links, error: page.error };
    }
    links.push(...page.data);
  }

  return { data: links, error: null };
}

async function loadJourneyPauses(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  journeyIds: string[],
) {
  if (journeyIds.length === 0) {
    return { data: [] as JourneyPauseRow[], error: null as string | null };
  }

  const chunkSize = 200;
  const rows: JourneyPauseRow[] = [];
  for (let index = 0; index < journeyIds.length; index += chunkSize) {
    const chunk = journeyIds.slice(index, index + chunkSize);
    const page = await fetchAllPages<JourneyPauseRow>((from, to) =>
      supabase
        .from("journey_pauses")
        .select("*")
        .eq("user_id", userId)
        .in("journey_id", chunk)
        .order("started_at", { ascending: true })
        .range(from, to),
    );
    if (page.error) {
      return { data: rows, error: page.error };
    }
    rows.push(...page.data);
  }

  return { data: rows, error: null };
}

export async function loadPeriodData(
  fromIso: string,
  toIso: string,
  filters: PeriodQueryFilters = {},
) {
  const session = await requireAuthSession();
  const supabase = await createServerSupabaseClient();
  const platformId = filters.platformId?.trim() || "";
  const vehicleId = filters.vehicleId?.trim() || "";

  const journeysPage = await fetchAllPages<JourneyRow>((from, to) => {
    let query = supabase
      .from("journeys")
      .select("*")
      .eq("user_id", session.userId)
      .gte("started_at", fromIso)
      .lt("started_at", toIso)
      .order("started_at", { ascending: false });
    if (vehicleId) {
      query = query.eq("vehicle_id", vehicleId);
    }
    return query.range(from, to);
  });

  const revenuesPage = await fetchAllPages<RevenueRow>((from, to) => {
    let query = supabase
      .from("revenues")
      .select("*")
      .eq("user_id", session.userId)
      .is("deleted_at", null)
      .gte("occurred_at", fromIso)
      .lt("occurred_at", toIso)
      .order("occurred_at", { ascending: false });
    if (platformId) {
      query = query.eq("platform_id", platformId);
    }
    return query.range(from, to);
  });

  const expensesPage = await fetchAllPages<ExpenseRow>((from, to) => {
    let query = supabase
      .from("expenses")
      .select("*")
      .eq("user_id", session.userId)
      .is("deleted_at", null)
      .gte("occurred_at", fromIso)
      .lt("occurred_at", toIso)
      .order("occurred_at", { ascending: false });
    if (platformId) {
      query = query.eq("platform_id", platformId);
    }
    return query.range(from, to);
  });

  const [platforms, vehicles] = await Promise.all([
    supabase.from("platforms").select("*").eq("is_active", true),
    supabase.from("vehicles").select("*").eq("user_id", session.userId),
  ]);

  const journeyIds = journeysPage.data.map((row) => row.id);
  const [links, pauses] = await Promise.all([
    loadJourneyPlatformLinks(supabase, journeyIds),
    loadJourneyPauses(supabase, session.userId, journeyIds),
  ]);

  const truncated =
    journeysPage.truncated || revenuesPage.truncated || expensesPage.truncated;

  return {
    session,
    journeys: journeysPage.data,
    revenues: revenuesPage.data,
    expenses: expensesPage.data,
    platforms: (platforms.data ?? []) as PlatformRow[],
    vehicles: (vehicles.data ?? []) as VehicleRow[],
    journeyPlatforms: links.data,
    journeyPauses: pauses.data,
    truncated,
    errors: [
      journeysPage.error,
      revenuesPage.error,
      expensesPage.error,
      platforms.error?.message,
      vehicles.error?.message,
      links.error,
      pauses.error,
    ].filter((message): message is string => Boolean(message)),
  };
}
