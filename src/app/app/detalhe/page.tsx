import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MoneyValue } from "@/components/ui/money-value";
import { StatusBanner } from "@/components/ui/status-banner";
import {
  dashboardHref,
  detailHref,
  parseDetailSearch,
  type DetailMetric,
} from "@/features/dashboard/search";
import {
  estimatedMaintenanceCents,
  formatCents,
  summarizePeriod,
} from "@/features/finance/calc";
import { formatCentsPerKm } from "@/features/finance/cost-rates";
import {
  estimatedUnavailableMessage,
  summarizeEstimatedOperating,
} from "@/features/finance/estimated-operating";
import { journeyToSnapshotInput } from "@/features/finance/journey-snapshot";
import { Badge } from "@/components/ui/badge";
import { loadPeriodData } from "@/features/journeys/queries";
import { groupPausesByJourney } from "@/features/journeys/pauses";
import { EXPENSE_CATEGORY_LABELS } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { cn } from "@/lib/cn";
import {
  formatDateTime,
  periodBounds,
  resolveProfileTimeZone,
} from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const METRIC_TITLE: Record<DetailMetric, string> = {
  faturamento: "Faturamento",
  despesas: "Despesas",
  manutencao: "Manutenção estimada",
  lucro: "Lucro líquido",
  "custo-estimado": "Custo operacional estimado",
};

const METRIC_INTRO: Record<DetailMetric, string> = {
  faturamento:
    "Receitas ativas que somam o faturamento do período com os filtros atuais.",
  despesas:
    "Despesas de caixa ativas que somam o total de despesas do período.",
  manutencao:
    "Estimativa por km × custo configurado no veículo. Não é despesa de caixa.",
  lucro: "Faturamento − despesas de caixa − manutenção estimada.",
  "custo-estimado":
    "Despesas lançadas + reservas estimadas (snapshot da jornada) ÷ km. Secundário ao lucro líquido.",
};

export default async function DetailPage({ searchParams }: PageProps) {
  const workspace = await requireOnboardingComplete();
  const params = await searchParams;
  const filters = parseDetailSearch(params);
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const now = new Date();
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
  const vehicleName = new Map(
    period.vehicles.map((vehicle) => [vehicle.id, vehicle.name]),
  );
  const platformName = new Map(
    period.platforms.map((platform) => [platform.id, platform.name]),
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

  const backHref = dashboardHref(filters);
  const filterSummary = [
    bounds.label,
    filters.platformId
      ? platformName.get(filters.platformId) ?? "App"
      : null,
    filters.vehicleId
      ? vehicleName.get(filters.vehicleId) ?? "Veículo"
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const revenues = [...filtered.revenues].sort(
    (a, b) => Date.parse(b.occurred_at) - Date.parse(a.occurred_at),
  );
  const expenses = [...filtered.expenses].sort(
    (a, b) => Date.parse(b.occurred_at) - Date.parse(a.occurred_at),
  );
  const maintenanceRows = filtered.journeys
    .map((journey) => {
      const km = Number(journey.kilometers);
      const costPerKm = vehicleCost.get(journey.vehicle_id) ?? 0;
      const cents = estimatedMaintenanceCents(km, costPerKm);
      return {
        journey,
        km,
        costPerKm,
        cents,
        vehicle: vehicleName.get(journey.vehicle_id) ?? "Veículo",
      };
    })
    .sort((a, b) => Date.parse(b.journey.started_at) - Date.parse(a.journey.started_at));

  const metricTotal =
    filters.metric === "faturamento"
      ? totals.revenueCents
      : filters.metric === "despesas"
        ? totals.cashExpenseCents
        : filters.metric === "manutencao"
          ? totals.maintenanceCents
          : filters.metric === "custo-estimado"
            ? estimated.available
              ? estimated.estimatedOperatingCostCents
              : null
            : totals.netProfitCents;

  return (
    <AppShell
      title={METRIC_TITLE[filters.metric]}
      description={`${METRIC_INTRO[filters.metric]} Período: ${filterSummary}.`}
    >
      <Link
        href={backHref}
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Voltar ao dashboard
      </Link>

      {filters.message ? (
        <StatusBanner tone="info">{filters.message}</StatusBanner>
      ) : null}
      {filters.metricMessage ? (
        <StatusBanner tone="info">{filters.metricMessage}</StatusBanner>
      ) : null}
      {period.errors.length > 0 ? (
        <StatusBanner tone="error">
          Não foi possível carregar parte dos dados.
        </StatusBanner>
      ) : null}

      <Card className="space-y-2 border-2 border-border-strong">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-text-secondary">Total</p>
          {filters.metric === "custo-estimado" ? (
            <Badge tone="brand">Estimado</Badge>
          ) : null}
        </div>
        {metricTotal === null ? (
          <p className="text-3xl font-semibold tabular-nums text-brand-ink">—</p>
        ) : (
          <MoneyValue
            cents={metricTotal}
            tone={
              filters.metric === "lucro"
                ? "auto"
                : filters.metric === "faturamento"
                  ? "neutral"
                  : "cost"
            }
            showLabel={filters.metric === "lucro"}
            size="xl"
          />
        )}
        <p className="text-xs text-text-tertiary">{filterSummary}</p>
      </Card>

      {filters.metric === "lucro" ? (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-brand-ink">Fórmula</h2>
          <p className="text-sm leading-6 text-text-secondary">
            Lucro = faturamento − despesas − manutenção
          </p>
          <ul className="divide-y divide-border-strong text-sm">
            <li>
              <Link
                href={detailHref("faturamento", filters)}
                className="flex min-h-12 items-center justify-between gap-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>Faturamento</span>
                <span className="tabular-nums font-medium">
                  {formatCents(totals.revenueCents)}
                </span>
              </Link>
            </li>
            <li>
              <Link
                href={detailHref("despesas", filters)}
                className="flex min-h-12 items-center justify-between gap-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>Despesas de caixa</span>
                <span className="tabular-nums font-medium">
                  − {formatCents(totals.cashExpenseCents)}
                </span>
              </Link>
            </li>
            <li>
              <Link
                href={detailHref("manutencao", filters)}
                className="flex min-h-12 items-center justify-between gap-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>Manutenção estimada</span>
                <span className="tabular-nums font-medium">
                  − {formatCents(totals.maintenanceCents)}
                </span>
              </Link>
            </li>
            <li className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold">
              <span>Lucro líquido</span>
              <MoneyValue cents={totals.netProfitCents} tone="auto" size="sm" />
            </li>
          </ul>
          {!totals.canShowPlatformNet ? (
            <p className="text-xs leading-5 text-text-tertiary">
              Há despesas gerais. Não mostramos lucro por aplicativo para não
              ratear custos.
            </p>
          ) : null}
          {totals.revenueCents === 0 &&
          totals.cashExpenseCents === 0 &&
          totals.maintenanceCents === 0 ? (
            <p className="text-sm text-brand-muted">
              Total zerado: não há receitas, despesas nem km com custo de
              manutenção neste filtro.
            </p>
          ) : null}
        </Card>
      ) : null}

      {filters.metric === "faturamento" ? (
        revenues.length === 0 ? (
          <EmptyState
            title="Nenhuma receita neste filtro"
            description="O faturamento está zerado porque não há lançamentos de receita ativos no período, veículo e aplicativo selecionados."
          />
        ) : (
          <Card className="space-y-1">
            <h2 className="mb-2 text-base font-semibold text-brand-ink">
              Receitas ({revenues.length})
            </h2>
            <ul className="divide-y divide-border-strong">
              {revenues.map((row) => (
                <li key={row.id}>
                  {row.journey_id ? (
                    <Link
                      href={`/app/historico/${row.journey_id}`}
                      className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium text-brand-ink">
                          {platformName.get(row.platform_id) ?? "App"}
                        </span>
                        <span className="block text-xs text-text-tertiary">
                          {formatDateTime(row.occurred_at, timeZone)}
                        </span>
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatCents(row.amount_cents)}
                      </span>
                    </Link>
                  ) : (
                    <div className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="min-w-0">
                        <span className="block font-medium text-brand-ink">
                          {platformName.get(row.platform_id) ?? "App"}
                        </span>
                        <span className="block text-xs text-text-tertiary">
                          {formatDateTime(row.occurred_at, timeZone)} · sem
                          jornada
                        </span>
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatCents(row.amount_cents)}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )
      ) : null}

      {filters.metric === "despesas" ? (
        expenses.length === 0 ? (
          <EmptyState
            title="Nenhuma despesa neste filtro"
            description="O total de despesas está zerado porque não há lançamentos de despesa ativos no período, veículo e aplicativo selecionados."
          />
        ) : (
          <Card className="space-y-1">
            <h2 className="mb-2 text-base font-semibold text-brand-ink">
              Despesas ({expenses.length})
            </h2>
            <ul className="divide-y divide-border-strong">
              {expenses.map((row) => {
                const category =
                  EXPENSE_CATEGORY_LABELS[
                    row.category as keyof typeof EXPENSE_CATEGORY_LABELS
                  ] ?? row.category;
                const content = (
                  <>
                    <span className="min-w-0">
                      <span className="block font-medium text-brand-ink">
                        {category}
                        {!row.platform_id ? " · geral" : ""}
                      </span>
                      <span className="block text-xs text-text-tertiary">
                        {formatDateTime(row.occurred_at, timeZone)}
                        {row.platform_id
                          ? ` · ${platformName.get(row.platform_id) ?? "App"}`
                          : ""}
                      </span>
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatCents(row.amount_cents)}
                    </span>
                  </>
                );
                return (
                  <li key={row.id}>
                    {row.journey_id ? (
                      <Link
                        href={`/app/historico/${row.journey_id}`}
                        className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        )
      ) : null}

      {filters.metric === "manutencao" ? (
        <>
          <Card className="space-y-2">
            <h2 className="text-base font-semibold text-brand-ink">Como calcula</h2>
            <p className="text-sm leading-6 text-text-secondary">
              Para cada jornada: km × custo de manutenção/km do veículo
              (configurado na conta). Soma = manutenção estimada do período.
            </p>
            <p className="text-sm tabular-nums text-brand-ink">
              Total: {formatCents(totals.maintenanceCents)} · Km:{" "}
              {totals.totalKilometers > 0
                ? `${String(totals.totalKilometers).replace(".", ",")} km`
                : "—"}
            </p>
          </Card>
          {maintenanceRows.length === 0 ? (
            <EmptyState
              title="Nenhuma jornada neste filtro"
              description="A manutenção está zerada porque não há jornadas (ou km) no período, veículo e aplicativo selecionados."
            />
          ) : (
            <Card className="space-y-1">
              <h2 className="mb-2 text-base font-semibold text-brand-ink">
                Jornadas ({maintenanceRows.length})
              </h2>
              <ul className="divide-y divide-border-strong">
                {maintenanceRows.map((row) => (
                  <li key={row.journey.id}>
                    <Link
                      href={`/app/historico/${row.journey.id}`}
                      className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium text-brand-ink">
                          {row.vehicle}
                        </span>
                        <span className="block text-xs text-text-tertiary">
                          {formatDateTime(row.journey.started_at, timeZone)} ·{" "}
                          {String(row.km).replace(".", ",")} km · R${" "}
                          {row.costPerKm.toFixed(2).replace(".", ",")}/km
                        </span>
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatCents(row.cents)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      ) : null}

      {filters.metric === "custo-estimado" ? (
        <>
          {!estimated.available ? (
            <StatusBanner tone="info">
              {estimatedUnavailableMessage(estimated.reason)}
            </StatusBanner>
          ) : null}
          {estimated.possibleInsuranceDuplicate ? (
            <StatusBanner tone="info">
              Há seguro estimado no veículo e despesa com categoria Seguro.
              Confira se não está contando duas vezes — você decide se o
              lançamento substitui ou complementa a estimativa.
            </StatusBanner>
          ) : null}
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-brand-ink">Fórmula</h2>
            <p className="text-sm leading-6 text-text-secondary">
              Custo operacional estimado = despesas lançadas + manutenção
              estimada + depreciação estimada + seguro estimado. Dividido pelos
              km das jornadas com snapshot. Lucro estimado/km = (faturamento −
              esse custo) ÷ km.
            </p>
            <p className="text-sm text-brand-ink">
              Período: {filterSummary} · Km:{" "}
              {estimated.totalKilometers > 0
                ? `${String(estimated.totalKilometers).replace(".", ",")} km`
                : "—"}{" "}
              · Jornadas: {estimated.journeyCount}
              {estimated.journeysMissingSnapshot > 0
                ? ` (${estimated.journeysMissingSnapshot} sem snapshot)`
                : ""}
            </p>
            <ul className="divide-y divide-border-strong text-sm">
              <li className="flex min-h-12 items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2">
                  Faturamento <Badge tone="neutral">Lançado</Badge>
                </span>
                <span className="tabular-nums font-medium">
                  {formatCents(estimated.revenueCents)}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2">
                  Despesas lançadas <Badge tone="neutral">Lançado</Badge>
                </span>
                <span className="tabular-nums font-medium">
                  − {formatCents(estimated.cashExpenseCents)}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2">
                  Manutenção estimada <Badge tone="brand">Estimado</Badge>
                </span>
                <span className="tabular-nums font-medium">
                  − {formatCents(estimated.maintenanceReserveCents)}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2">
                  Depreciação estimada <Badge tone="brand">Estimado</Badge>
                </span>
                <span className="tabular-nums font-medium">
                  {estimated.hasDepreciation
                    ? `− ${formatCents(estimated.depreciationReserveCents)}`
                    : "não configurado"}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2">
                  Seguro estimado <Badge tone="brand">Estimado</Badge>
                </span>
                <span className="tabular-nums font-medium">
                  {estimated.hasEstimatedInsurance
                    ? `− ${formatCents(estimated.insuranceReserveCents)}`
                    : "não configurado"}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold">
                <span>Custo estimado/km</span>
                <span className="tabular-nums">
                  {formatCentsPerKm(estimated.estimatedOperatingCostPerKmCents)}
                </span>
              </li>
              <li className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold">
                <span>Lucro estimado/km</span>
                <span className="tabular-nums">
                  {formatCentsPerKm(estimated.estimatedNetProfitPerKmCents)}
                </span>
              </li>
            </ul>
            <p className="text-xs leading-5 text-text-tertiary">
              O lucro líquido do MVP (faturamento − caixa − manutenção do
              veículo) permanece separado e não usa depreciação nem seguro
              estimado.
            </p>
            <Link
              href="/app/veiculos"
              className={cn(buttonClassName("secondary"), "w-full min-h-12")}
            >
              Ir aos custos estimados do veículo
            </Link>
          </Card>
          {filtered.journeys.length > 0 ? (
            <Card className="space-y-1">
              <h2 className="mb-2 text-base font-semibold text-brand-ink">
                Jornadas do cálculo ({filtered.journeys.length})
              </h2>
              <ul className="divide-y divide-border-strong">
                {filtered.journeys.map((journey) => {
                  const hasSnap = Boolean(journey.snap_cost_rates_at);
                  return (
                    <li key={journey.id}>
                      <Link
                        href={`/app/historico/${journey.id}`}
                        className="flex min-h-12 items-center justify-between gap-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        <span className="min-w-0">
                          <span className="block font-medium text-brand-ink">
                            {vehicleName.get(journey.vehicle_id) ?? "Veículo"}
                          </span>
                          <span className="block text-xs text-text-tertiary">
                            {formatDateTime(journey.started_at, timeZone)} ·{" "}
                            {String(journey.kilometers).replace(".", ",")} km ·{" "}
                            {hasSnap ? "com snapshot" : "legado / sem snapshot"}
                          </span>
                        </span>
                        <Badge tone={hasSnap ? "brand" : "warning"}>
                          {hasSnap ? "Estimado" : "Legado"}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : (
            <EmptyState
              title="Nenhuma jornada neste filtro"
              description="Sem jornadas não há km nem snapshot para o custo operacional estimado."
            />
          )}
        </>
      ) : null}
    </AppShell>
  );
}
