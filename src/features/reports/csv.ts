import type { ExpenseRow, JourneyRow, RevenueRow } from "@/types/database";
import type { JourneyPlatformLink } from "@/features/journeys/queries";

export type DashboardFilters = {
  platformId: string;
  vehicleId: string;
};

export function filterPeriodRows(input: {
  journeys: JourneyRow[];
  revenues: RevenueRow[];
  expenses: ExpenseRow[];
  journeyPlatforms: JourneyPlatformLink[];
  filters: DashboardFilters;
}) {
  const journeyIdsForPlatform = new Set(
    input.journeyPlatforms
      .filter(
        (link) =>
          !input.filters.platformId ||
          link.platform_id === input.filters.platformId,
      )
      .map((link) => link.journey_id),
  );

  const journeys = input.journeys.filter((journey) => {
    if (
      input.filters.vehicleId &&
      journey.vehicle_id !== input.filters.vehicleId
    ) {
      return false;
    }
    if (input.filters.platformId && !journeyIdsForPlatform.has(journey.id)) {
      return false;
    }
    return true;
  });

  const journeyIds = new Set(journeys.map((journey) => journey.id));

  const revenues = input.revenues.filter((row) => {
    if (row.deleted_at) {
      return false;
    }
    if (
      input.filters.platformId &&
      row.platform_id !== input.filters.platformId
    ) {
      return false;
    }
    if (input.filters.vehicleId) {
      if (!row.journey_id || !journeyIds.has(row.journey_id)) {
        return false;
      }
    }
    return true;
  });

  const expenses = input.expenses.filter((row) => {
    if (row.deleted_at) {
      return false;
    }
    if (
      input.filters.platformId &&
      row.platform_id !== input.filters.platformId
    ) {
      return false;
    }
    if (input.filters.vehicleId) {
      const matchesVehicle = row.vehicle_id === input.filters.vehicleId;
      const matchesJourney = row.journey_id
        ? journeyIds.has(row.journey_id)
        : false;
      if (!matchesVehicle && !matchesJourney) {
        return false;
      }
    }
    return true;
  });

  const journeyPlatforms = input.journeyPlatforms.filter((link) =>
    journeyIds.has(link.journey_id),
  );

  return { journeys, revenues, expenses, journeyPlatforms };
}

export function csvEscape(value: string): string {
  const neutralized = neutralizeCsvFormula(value);
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }
  return neutralized;
}

export function neutralizeCsvFormula(value: string): string {
  const trimmedStart = value.replace(/^[\t\r ]+/, "");
  const first = trimmedStart.charAt(0);
  if (
    first === "=" ||
    first === "+" ||
    first === "-" ||
    first === "@" ||
    first === "\t" ||
    first === "\r"
  ) {
    return `'${value}`;
  }
  return value;
}

export function buildCsv(rows: string[][]): string {
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}
