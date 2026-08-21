import type { JourneyRow } from "@/types/database";
import type { JourneySnapshotInput } from "@/features/finance/estimated-operating";

export function journeyToSnapshotInput(
  journey: JourneyRow,
): JourneySnapshotInput {
  return {
    kilometers: Number(journey.kilometers),
    snapCostRatesAt: journey.snap_cost_rates_at,
    snapMaintenanceCentsPerKm: journey.snap_maintenance_cents_per_km,
    snapDepreciationCentsPerKm: journey.snap_depreciation_cents_per_km,
    snapInsuranceCentsPerKm: journey.snap_insurance_cents_per_km,
    snapInsuranceMode: journey.snap_insurance_mode,
  };
}
