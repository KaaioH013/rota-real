import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBanner } from "@/components/ui/status-banner";
import { Metric } from "@/features/dashboard/components/metric";
import { EstimatedMetricsPanel } from "@/features/dashboard/components/estimated-metrics-panel";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import {
  detailHref,
  parsePeriodSearch,
  queryString,
} from "@/features/dashboard/search";
import {
  expensesByCategoryCents,
  formatCents,
  formatDuration,
  summarizePeriod,
} from "@/features/finance/calc";
import { summarizeEstimatedOperating } from "@/features/finance/estimated-operating";
import { journeyToSnapshotInput } from "@/features/finance/journey-snapshot";
import { Badge } from "@/components/ui/badge";
import { loadPeriodData } from "@/features/journeys/queries";
import { groupPausesByJourney } from "@/features/journeys/pauses";
import { EXPENSE_CATEGORY_LABELS } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { cn } from "@/lib/cn";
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
  const pausesByJourney = groupPausesByJourney(period.journeyPauses);
  const totals = summarizePeriod({
    nowIso: now.toISOString(),
    journeys: filtered.journeys.map((journey) => ({
      startedAt: journey.started_at,
      endedAt: journey.ended_at,
      kilometers: Number(journey.kilometers),
      maintenanceCostPerKm: vehicleCost.get(journey.vehicle_id) ?? 0,
      pauses: pausesByJourney.get(journey.id) ?? [],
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
  const estimated = summarizeEstimatedOperating({
    journeys: filtered.journeys.map(journeyToSnapshotInput),
    revenueCents: totals.revenueCents,
    expenses: filtered.expenses.map((row) => ({
      amountCents: row.amount_cents,
      notes: row.notes,
      category: row.category,
    })),
  });
  const byCategory = expensesByCategoryCents(
    filtered.expenses.map((row) => ({
      category: row.category,
      amountCents: row.amount_cents,
    })),
  );
  const csvHref = `/app/relatorio/csv?${queryString(filters)}`;
  const empty =
    filtered.journeys.length === 0 &&
    filtered.revenues.length === 0 &&
    filtered.expenses.length === 0;

  return (
    <AppShell
      title="Relatório"
      description={`Resumo do período: ${bounds.label}. Use o CSV para planilha ou contabilidade.`}
    >
      <PeriodFilters
        action="/app/relatorio"
        period={filters.period}
        from={filters.from || today}
        to={filters.to || today}
        platformId={filters.platformId}
        vehicleId={filters.vehicleId}
        platforms={workspace.platforms}
        vehicles={period.vehicles}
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

      {empty ? (
        <EmptyState
          title="Nada para mostrar neste período"
          description="Ajuste os filtros ou registre jornadas e lançamentos para montar o relatório."
        />
      ) : (
        <>
          <Metric
            emphasize
            label="Lucro líquido"
            cents={totals.netProfitCents}
            tone="auto"
            hint="Faturamento − (caixa + manutenção estimada)."
          />
          <EstimatedMetricsPanel
            estimated={estimated}
            detailHref={detailHref("custo-estimado", filters)}
            periodLabel={bounds.label}
          />
          {estimated.available ? (
            <Card className="space-y-3">
              <h2 className="font-semibold text-brand-ink">
                Composição operacional estimada
              </h2>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    Faturamento <Badge tone="neutral">Lançado</Badge>
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatCents(estimated.revenueCents)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    Despesas lançadas <Badge tone="neutral">Lançado</Badge>
                  </span>
                  <span className="tabular-nums font-medium">
                    − {formatCents(estimated.cashExpenseCents)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    Manutenção estimada <Badge tone="brand">Estimado</Badge>
                  </span>
                  <span className="tabular-nums font-medium">
                    − {formatCents(estimated.maintenanceReserveCents)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    Depreciação estimada <Badge tone="brand">Estimado</Badge>
                  </span>
                  <span className="tabular-nums font-medium">
                    {estimated.hasDepreciation
                      ? `− ${formatCents(estimated.depreciationReserveCents)}`
                      : "não configurado"}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    Seguro estimado <Badge tone="brand">Estimado</Badge>
                  </span>
                  <span className="tabular-nums font-medium">
                    {estimated.hasEstimatedInsurance
                      ? `− ${formatCents(estimated.insuranceReserveCents)}`
                      : "não configurado"}
                  </span>
                </li>
              </ul>
            </Card>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <Metric
              label="Tempo de jornada"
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
          </div>
          <Card className="space-y-3">
            <h2 className="font-semibold text-brand-ink">
              Faturamento por aplicativo
            </h2>
            {Object.keys(totals.revenueByPlatformCents).length === 0 ? (
              <p className="text-sm text-brand-muted">—</p>
            ) : (
              Object.entries(totals.revenueByPlatformCents).map(
                ([platformId, cents]) => (
                  <p
                    key={platformId}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span>
                      {workspace.platforms.find((item) => item.id === platformId)
                        ?.name ?? "App"}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatCents(cents)}
                    </span>
                  </p>
                ),
              )
            )}
          </Card>
          <Card className="space-y-3">
            <h2 className="font-semibold text-brand-ink">
              Despesas por categoria
            </h2>
            {Object.keys(byCategory).length === 0 ? (
              <p className="text-sm text-brand-muted">—</p>
            ) : (
              Object.entries(byCategory).map(([category, cents]) => (
                <p key={category} className="flex justify-between gap-3 text-sm">
                  <span>
                    {EXPENSE_CATEGORY_LABELS[
                      category as keyof typeof EXPENSE_CATEGORY_LABELS
                    ] ?? category}
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatCents(cents)}
                  </span>
                </p>
              ))
            )}
          </Card>
        </>
      )}

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-ink">Exportar</h2>
        <p className="text-sm leading-6 text-brand-muted">
          Baixa um CSV com o mesmo filtro acima — útil para planilha ou
          contador.
        </p>
        <Link href={csvHref} className={cn(buttonClassName("primary"), "w-full")}>
          Baixar CSV
        </Link>
      </Card>
    </AppShell>
  );
}
