import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MoneyValue } from "@/components/ui/money-value";
import { StatusBanner } from "@/components/ui/status-banner";
import { Metric } from "@/features/dashboard/components/metric";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import { JourneyTimer } from "@/features/journeys/components/journey-timer";
import { parsePeriodSearch, queryString } from "@/features/dashboard/search";
import { cn } from "@/lib/cn";
import {
  formatCents,
  formatDuration,
  summarizePeriod,
} from "@/features/finance/calc";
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
        <Card accent className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand">Jornada em andamento</p>
              <p className="mt-1 text-sm text-brand-muted">
                Desde {formatTime(open.journey.started_at, timeZone)} ·{" "}
                {openPlatforms.join(" · ") || "—"}
              </p>
            </div>
          </div>
          <p className="text-3xl font-semibold tabular-nums tracking-tight text-brand-ink">
            <JourneyTimer startedAt={open.journey.started_at} />
          </p>
          <p className="text-xs text-text-tertiary">
            Tempo de jornada · Veículo: {openVehicle ?? "—"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/app/lancar"
              className={cn(buttonClassName("secondary"), "w-full")}
            >
              Lançar
            </Link>
            <Link
              href="/app/jornada"
              className={cn(buttonClassName("primary"), "w-full")}
            >
              Continuar
            </Link>
          </div>
        </Card>
      ) : (
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-brand-ink">Pronto para rodar?</p>
          <p className="text-sm text-brand-muted">
            Inicie a jornada para registrar tempo, apps e lançamentos do turno.
          </p>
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
          action={
            <Link
              href="/app/jornada"
              className={cn(buttonClassName("primary"), "w-full max-w-xs")}
            >
              Ir para jornada
            </Link>
          }
        />
      ) : (
        <>
          <Metric
            emphasize
            label="Lucro líquido"
            cents={totals.netProfitCents}
            tone="auto"
            hint="Faturamento − (despesas de caixa + manutenção estimada)."
          />

          <div className="grid grid-cols-2 gap-3">
            <Metric
              label="Faturamento"
              cents={totals.revenueCents}
              tone="neutral"
              hint="Soma das receitas no período."
            />
            <Metric
              label="Custos"
              cents={totals.cashExpenseCents + totals.maintenanceCents}
              tone="cost"
              hint="Caixa + manutenção estimada."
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
              label="R$/km"
              cents={
                totals.costPerKmCents === null ? null : totals.costPerKmCents
              }
              tone="cost"
              hint="Despesas totais ÷ km. Sem km suficiente mostra —."
            />
            <Metric
              label="R$/hora"
              cents={
                totals.netPerHourCents === null ? null : totals.netPerHourCents
              }
              tone="auto"
              hint="Lucro ÷ tempo de jornada. Sem ganho por app."
            />
            <Metric
              label="Jornadas"
              value={String(totals.journeyCount)}
              hint={`Tempo: ${formatDuration(totals.durationMinutes)}`}
            />
          </div>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-brand-ink">
              Faturamento por aplicativo
            </h2>
            {Object.keys(totals.revenueByPlatformCents).length === 0 ? (
              <p className="text-sm text-brand-muted">—</p>
            ) : (
              Object.entries(totals.revenueByPlatformCents).map(
                ([platformId, cents]) => (
                  <p
                    key={platformId}
                    className="flex justify-between gap-3 text-sm text-brand-ink"
                  >
                    <span>{platformName.get(platformId) ?? "App"}</span>
                    <span className="tabular-nums font-medium">
                      {formatCents(cents)}
                    </span>
                  </p>
                ),
              )
            )}
            {!totals.canShowPlatformNet ? (
              <p className="text-xs leading-5 text-text-tertiary">
                Há despesas gerais. Não mostramos lucro líquido por aplicativo
                para não ratear custos.
              </p>
            ) : null}
            {Object.keys(totals.directExpenseByPlatformCents).length > 0 ? (
              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-sm font-medium text-brand-ink">
                  Custos diretos por aplicativo
                </p>
                {Object.entries(totals.directExpenseByPlatformCents).map(
                  ([platformId, cents]) => (
                    <p
                      key={platformId}
                      className="flex justify-between gap-3 text-sm"
                    >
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

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-brand-ink">
          Últimos lançamentos
        </h2>
        {latest.length === 0 ? (
          <p className="text-sm text-brand-muted">Nenhum lançamento ainda.</p>
        ) : (
          <ul className="divide-y divide-border-strong">
            {latest.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
              >
                <span className="text-text-secondary">
                  {item.label}
                  <span className="sr-only">
                    {item.cents < 0 ? " despesa" : " faturamento"}
                  </span>
                </span>
                <MoneyValue
                  cents={item.cents}
                  tone={item.cents < 0 ? "cost" : "neutral"}
                  size="sm"
                />
              </li>
            ))}
          </ul>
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
