import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBanner } from "@/components/ui/status-banner";
import { Metric } from "@/features/dashboard/components/metric";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import { parsePeriodSearch, queryString } from "@/features/dashboard/search";
import { cn } from "@/lib/cn";
import {
  formatCents,
  formatDuration,
  summarizePeriod,
} from "@/features/finance/calc";
import { JourneyTimer } from "@/features/journeys/components/journey-timer";
import { getOpenJourney, loadPeriodData } from "@/features/journeys/queries";
import { EXPENSE_CATEGORY_LABELS } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { formatTime, periodBounds, resolveProfileTimeZone, ymdInTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AppHomePage({ searchParams }: PageProps) {
  const workspace = await requireOnboardingComplete();
  const params = await searchParams;
  const filters = parsePeriodSearch(params);
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const now = new Date();
  const bounds = periodBounds({
    period: filters.period,
    timeZone,
    now,
    from: filters.from,
    to: filters.to,
  });
  const today = ymdInTimeZone(now, timeZone);
  const [open, period] = await Promise.all([
    getOpenJourney(),
    loadPeriodData(bounds.fromIso, bounds.toIso, {
      platformId: filters.platformId,
      vehicleId: filters.vehicleId,
    }),
  ]);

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

  const platformName = new Map(
    period.platforms.map((platform) => [platform.id, platform.name]),
  );
  const vehicleName = new Map(
    period.vehicles.map((vehicle) => [vehicle.id, vehicle.name]),
  );
  const firstName =
    workspace.profile?.full_name?.split(" ")[0] ?? "motorista";
  const openPlatforms = open.platformIds
    .map((id) => platformName.get(id) ?? period.platforms.find((p) => p.id === id)?.name)
    .filter(Boolean);
  const openVehicle = open.journey
    ? vehicleName.get(open.journey.vehicle_id) ??
      workspace.vehicles.find((item) => item.id === open.journey?.vehicle_id)
        ?.name
    : null;

  const latest = [
    ...filtered.revenues.map((row) => ({
      id: row.id,
      at: row.occurred_at,
      label: `Faturamento · ${platformName.get(row.platform_id) ?? "App"}`,
      cents: row.amount_cents,
    })),
    ...filtered.expenses.map((row) => ({
      id: row.id,
      at: row.occurred_at,
      label: `Despesa · ${EXPENSE_CATEGORY_LABELS[row.category as keyof typeof EXPENSE_CATEGORY_LABELS] ?? row.category}`,
      cents: -row.amount_cents,
    })),
  ]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 8);

  const csvHref = `/app/relatorio/csv?${queryString(filters)}`;

  return (
    <AppShell
      title={`Olá, ${firstName}`}
      description={`Período: ${bounds.label}. Lucro líquido = faturamento − (despesas de caixa + manutenção estimada).`}
    >
      {period.errors.length > 0 ? (
        <StatusBanner tone="error">
          Não foi possível carregar parte dos dados.
        </StatusBanner>
      ) : null}
      {period.truncated ? (
        <StatusBanner tone="info">
          Período muito grande para carregar por completo. Refine as datas.
        </StatusBanner>
      ) : null}

      {open.journey ? (
        <Card className="space-y-2">
          <p className="text-sm font-semibold">Jornada em andamento</p>
          <p className="text-sm text-slate-600">
            Iniciada às {formatTime(open.journey.started_at, timeZone)}
          </p>
          <p className="text-sm text-slate-600">
            Plataformas: {openPlatforms.join(" e ") || "—"}
          </p>
          <p className="text-sm text-slate-600">
            Veículo: {openVehicle ?? "—"}
          </p>
          <p className="text-sm text-slate-600">
            Tempo de jornada: <JourneyTimer startedAt={open.journey.started_at} />
          </p>
          <Link
            href="/app/jornada"
            className={cn(buttonClassName("primary"), "w-full")}
          >
            Continuar jornada
          </Link>
        </Card>
      ) : (
        <Card className="space-y-3">
          <p className="text-sm text-slate-600">Nenhuma jornada aberta.</p>
          <Link
            href="/app/jornada"
            className={cn(buttonClassName("primary"), "w-full")}
          >
            Iniciar jornada
          </Link>
        </Card>
      )}

      <PeriodFilters
        action="/app"
        period={filters.period}
        from={filters.from || today}
        to={filters.to || today}
        platformId={filters.platformId}
        vehicleId={filters.vehicleId}
        platforms={workspace.platforms}
        vehicles={workspace.vehicles}
        warning={filters.message}
      />

      {filtered.journeys.length === 0 &&
      filtered.revenues.length === 0 &&
      filtered.expenses.length === 0 ? (
        <EmptyState
          title="Sem lançamentos neste período"
          description="Inicie uma jornada e registre faturamento e despesas para ver o lucro real."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Metric
              label="Faturamento"
              value={formatCents(totals.revenueCents)}
              hint="Soma das receitas no período."
            />
            <Metric
              label="Despesas de caixa"
              value={formatCents(totals.cashExpenseCents)}
              hint="Combustível e outros gastos pagos."
            />
            <Metric
              label="Manutenção estimada"
              value={formatCents(totals.maintenanceCents)}
              hint="Km da jornada × custo de manutenção por km do veículo."
            />
            <Metric
              label="Lucro líquido total"
              value={formatCents(totals.netProfitCents)}
              hint="Faturamento − despesas totais."
            />
            <Metric
              label="Km rodados"
              value={
                totals.totalKilometers > 0
                  ? `${String(totals.totalKilometers).replace(".", ",")} km`
                  : "—"
              }
            />
            <Metric
              label="Custo por km"
              value={formatCents(totals.costPerKmCents)}
              hint="Despesas totais ÷ km. Sem km suficiente mostra —."
            />
            <Metric
              label="Ganho líquido por hora"
              value={formatCents(totals.netPerHourCents)}
              hint="Lucro da jornada total ÷ tempo de jornada. Sem ganho por app."
            />
            <Metric
              label="Jornadas"
              value={String(totals.journeyCount)}
              hint={`Tempo de jornada: ${formatDuration(totals.durationMinutes)}`}
            />
          </div>

          <Card className="space-y-2">
            <h2 className="text-base font-semibold">Faturamento por aplicativo</h2>
            {Object.keys(totals.revenueByPlatformCents).length === 0 ? (
              <p className="text-sm text-slate-600">—</p>
            ) : (
              Object.entries(totals.revenueByPlatformCents).map(
                ([platformId, cents]) => (
                  <p key={platformId} className="flex justify-between text-sm">
                    <span>{platformName.get(platformId) ?? "App"}</span>
                    <span className="tabular-nums">{formatCents(cents)}</span>
                  </p>
                ),
              )
            )}
            {!totals.canShowPlatformNet ? (
              <p className="text-xs text-slate-500">
                Há despesas gerais. Não mostramos lucro líquido por aplicativo
                para não ratear custos.
              </p>
            ) : null}
            {Object.keys(totals.directExpenseByPlatformCents).length > 0 ? (
              <div className="space-y-1 pt-2">
                <p className="text-sm font-medium">Custos diretos por aplicativo</p>
                {Object.entries(totals.directExpenseByPlatformCents).map(
                  ([platformId, cents]) => (
                    <p key={platformId} className="flex justify-between text-sm">
                      <span>{platformName.get(platformId) ?? "App"}</span>
                      <span className="tabular-nums">{formatCents(cents)}</span>
                    </p>
                  ),
                )}
              </div>
            ) : null}
          </Card>
        </>
      )}

      <Card className="space-y-2">
        <h2 className="text-base font-semibold">Últimos lançamentos</h2>
        {latest.length === 0 ? (
          <p className="text-sm text-slate-600">Nenhum lançamento ainda.</p>
        ) : (
          latest.map((item) => (
            <p key={item.id} className="flex justify-between gap-2 text-sm">
              <span>{item.label}</span>
              <span className="tabular-nums">{formatCents(item.cents)}</span>
            </p>
          ))
        )}
      </Card>

      <Link
        href={csvHref}
        className={cn(buttonClassName("secondary"), "w-full")}
      >
        Exportar CSV do período
      </Link>
    </AppShell>
  );
}
