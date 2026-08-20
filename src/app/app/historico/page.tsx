import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import { parsePeriodSearch } from "@/features/dashboard/search";
import { formatCents, formatDuration, summarizeJourney } from "@/features/finance/calc";
import { loadPeriodData } from "@/features/journeys/queries";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { formatDateTime, periodBounds, resolveProfileTimeZone, ymdInTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HistoryPage({ searchParams }: PageProps) {
  const workspace = await requireOnboardingComplete();
  const params = await searchParams;
  const filters = parsePeriodSearch(params);
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const now = new Date();
  const today = ymdInTimeZone(now, timeZone);
  const bounds = periodBounds({
    period: filters.period,
    timeZone,
    now,
    from: filters.from,
    to: filters.to,
  });
  const period = await loadPeriodData(bounds.fromIso, bounds.toIso);
  const filtered = filterPeriodRows({
    journeys: period.journeys,
    revenues: period.revenues,
    expenses: period.expenses,
    journeyPlatforms: period.journeyPlatforms,
    filters: {
      platformId: filters.platformId,
      vehicleId: filters.vehicleId,
    },
  });
  const vehicleCost = new Map(
    period.vehicles.map((vehicle) => [
      vehicle.id,
      Number(vehicle.maintenance_cost_per_km),
    ]),
  );
  const platformName = new Map(
    period.platforms.map((platform) => [platform.id, platform.name]),
  );
  const vehicleName = new Map(
    period.vehicles.map((vehicle) => [vehicle.id, vehicle.name]),
  );

  return (
    <AppShell title="Histórico" description={`Período: ${bounds.label}`}>
      <PeriodFilters
        action="/app/historico"
        period={filters.period}
        from={filters.from || today}
        to={filters.to || today}
        platformId={filters.platformId}
        vehicleId={filters.vehicleId}
        platforms={workspace.platforms}
        vehicles={workspace.vehicles}
        warning={filters.message}
      />
      <Link
        href="/app/relatorio"
        className="text-sm font-semibold text-brand hover:underline"
      >
        Abrir relatório e CSV
      </Link>
      {filtered.journeys.length === 0 ? (
        <EmptyState
          title="Nenhuma jornada neste período"
          description="Quando você encerrar uma jornada, ela aparece aqui com as plataformas usadas."
        />
      ) : (
        filtered.journeys.map((journey) => {
          const totals = summarizeJourney({
            startedAt: journey.started_at,
            endedAt: journey.ended_at,
            nowIso: now.toISOString(),
            kilometers: Number(journey.kilometers),
            maintenanceCostPerKm: vehicleCost.get(journey.vehicle_id) ?? 0,
            revenues: filtered.revenues
              .filter((row) => row.journey_id === journey.id)
              .map((row) => ({
                platformId: row.platform_id,
                amountCents: row.amount_cents,
              })),
            expenses: filtered.expenses
              .filter((row) => row.journey_id === journey.id)
              .map((row) => ({
                platformId: row.platform_id,
                amountCents: row.amount_cents,
              })),
          });
          const names = filtered.journeyPlatforms
            .filter((link) => link.journey_id === journey.id)
            .map((link) => platformName.get(link.platform_id) ?? "App");

          return (
            <Card key={journey.id} className="space-y-1">
              <p className="font-semibold">
                {formatDateTime(journey.started_at, timeZone)}
              </p>
              <p className="text-sm text-slate-600">
                Plataformas: {names.join(" e ") || "—"}
              </p>
              <p className="text-sm text-slate-600">
                Veículo: {vehicleName.get(journey.vehicle_id) ?? "—"}
              </p>
              <p className="text-sm text-slate-600">
                Tempo: {formatDuration(totals.durationMinutes)} · Lucro:{" "}
                {formatCents(totals.netProfitCents)}
              </p>
              <Link
                href={`/app/historico/${journey.id}`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
              >
                Ver detalhe
              </Link>
            </Card>
          );
        })
      )}
    </AppShell>
  );
}
