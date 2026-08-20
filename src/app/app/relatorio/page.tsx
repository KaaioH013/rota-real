import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBanner } from "@/components/ui/status-banner";
import { Metric } from "@/features/dashboard/components/metric";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import { parsePeriodSearch, queryString } from "@/features/dashboard/search";
import {
  expensesByCategoryCents,
  formatCents,
  formatDuration,
  summarizePeriod,
} from "@/features/finance/calc";
import { loadPeriodData } from "@/features/journeys/queries";
import { EXPENSE_CATEGORY_LABELS } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { periodBounds, resolveProfileTimeZone, ymdInTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReportPage({ searchParams }: PageProps) {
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
  const period = await loadPeriodData(bounds.fromIso, bounds.toIso, {
    platformId: filters.platformId,
    vehicleId: filters.vehicleId,
  });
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
  const totals = summarizePeriod({
    nowIso: now.toISOString(),
    journeys: filtered.journeys.map((journey) => ({
      startedAt: journey.started_at,
      endedAt: journey.ended_at,
      kilometers: Number(journey.kilometers),
      maintenanceCostPerKm: vehicleCost.get(journey.vehicle_id) ?? 0,
    })),
    revenues: filtered.revenues.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    expenses: filtered.expenses.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
  });
  const byCategory = expensesByCategoryCents(
    filtered.expenses.map((row) => ({
      category: row.category,
      amountCents: row.amount_cents,
    })),
  );
  const csvHref = `/app/relatorio/csv?${queryString(filters)}`;

  return (
    <AppShell title="Relatório" description={bounds.label}>
      <PeriodFilters
        action="/app/relatorio"
        period={filters.period}
        from={filters.from || today}
        to={filters.to || today}
        platformId={filters.platformId}
        vehicleId={filters.vehicleId}
        platforms={workspace.platforms}
        vehicles={workspace.vehicles}
        warning={filters.message}
      />
      {period.errors.length > 0 ? (
        <StatusBanner tone="error">
          Não foi possível carregar parte do relatório.
        </StatusBanner>
      ) : null}
      {period.truncated ? (
        <StatusBanner tone="info">
          Período muito grande para carregar por completo. Refine as datas.
        </StatusBanner>
      ) : null}
      <Metric
        label="Lucro líquido total"
        value={formatCents(totals.netProfitCents)}
        hint="Faturamento − (caixa + manutenção estimada)."
      />
      <Metric
        label="Horas de jornada"
        value={formatDuration(totals.durationMinutes)}
      />
      <Metric
        label="Km rodados"
        value={
          totals.totalKilometers > 0
            ? `${String(totals.totalKilometers).replace(".", ",")} km`
            : "—"
        }
      />
      <Card className="space-y-2">
        <h2 className="font-semibold">Faturamento por aplicativo</h2>
        {Object.entries(totals.revenueByPlatformCents).map(
          ([platformId, cents]) => (
            <p key={platformId} className="flex justify-between text-sm">
              <span>
                {workspace.platforms.find((item) => item.id === platformId)
                  ?.name ?? "App"}
              </span>
              <span>{formatCents(cents)}</span>
            </p>
          ),
        )}
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">Despesas por categoria</h2>
        {Object.entries(byCategory).map(([category, cents]) => (
          <p key={category} className="flex justify-between text-sm">
            <span>
              {EXPENSE_CATEGORY_LABELS[
                category as keyof typeof EXPENSE_CATEGORY_LABELS
              ] ?? category}
            </span>
            <span>{formatCents(cents)}</span>
          </p>
        ))}
      </Card>
      <Link
        href={csvHref}
        className={`${buttonClassName("primary")} w-full`}
      >
        Exportar CSV
      </Link>
    </AppShell>
  );
}
