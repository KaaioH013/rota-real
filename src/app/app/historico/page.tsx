import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBanner } from "@/components/ui/status-banner";
import { Badge } from "@/components/ui/badge";
import { PeriodFilters } from "@/features/dashboard/components/period-filters";
import { parsePeriodSearch, queryString } from "@/features/dashboard/search";
import { formatCents, formatDuration, summarizeJourney } from "@/features/finance/calc";
import {
  groupByKey,
  HISTORY_PAGE_SIZE,
  loadPeriodData,
  paginateItems,
} from "@/features/journeys/queries";
import { groupPausesByJourney } from "@/features/journeys/pauses";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { filterPeriodRows } from "@/features/reports/csv";
import { formatDateTime, periodBounds, resolveProfileTimeZone, ymdInTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readPage(searchParams: Record<string, string | string[] | undefined>): number {
  const raw = searchParams.page;
  const value = typeof raw === "string" ? Number.parseInt(raw, 10) : 1;
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export default async function HistoryPage({ searchParams }: PageProps) {
  const workspace = await requireOnboardingComplete();
  const params = await searchParams;
  const filters = parsePeriodSearch(params);
  const page = readPage(params);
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
  const paged = paginateItems(filtered.journeys, page, HISTORY_PAGE_SIZE);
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
  const revenuesByJourney = groupByKey(
    filtered.revenues,
    (row) => row.journey_id,
  );
  const expensesByJourney = groupByKey(
    filtered.expenses,
    (row) => row.journey_id,
  );
  const platformsByJourney = groupByKey(
    filtered.journeyPlatforms,
    (link) => link.journey_id,
  );
  const pausesByJourney = groupPausesByJourney(period.journeyPauses);
  const baseQuery = queryString(filters);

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
        vehicles={period.vehicles}
        warning={filters.message}
      />
      {period.errors.length > 0 ? (
        <StatusBanner tone="error">
          Não foi possível carregar todo o histórico. Tente de novo.
        </StatusBanner>
      ) : null}
      {period.truncated ? (
        <StatusBanner tone="info">
          Muitos registros neste período. Exibindo o máximo suportado; refine o
          filtro de datas se faltar alguma jornada.
        </StatusBanner>
      ) : null}
      <Link
        href={`/app/relatorio?${baseQuery}`}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand"
      >
        Abrir relatório e CSV
      </Link>
      {paged.totalItems === 0 ? (
        <EmptyState
          title="Nenhuma jornada neste período"
          description="Quando você encerrar uma jornada, ela aparece aqui com as plataformas usadas."
        />
      ) : (
        <>
          <p className="text-sm text-brand-muted">
            Página {paged.page} de {paged.totalPages} · {paged.totalItems}{" "}
            {paged.totalItems === 1 ? "jornada" : "jornadas"}
          </p>
          {paged.items.map((journey) => {
            const totals = summarizeJourney({
              startedAt: journey.started_at,
              endedAt: journey.ended_at,
              nowIso: now.toISOString(),
              kilometers: Number(journey.kilometers),
              maintenanceCostPerKm: vehicleCost.get(journey.vehicle_id) ?? 0,
              revenues: (revenuesByJourney.get(journey.id) ?? []).map((row) => ({
                platformId: row.platform_id,
                amountCents: row.amount_cents,
              })),
              expenses: (expensesByJourney.get(journey.id) ?? []).map((row) => ({
                platformId: row.platform_id,
                amountCents: row.amount_cents,
              })),
              pauses: pausesByJourney.get(journey.id) ?? [],
            });
            const names = (platformsByJourney.get(journey.id) ?? []).map(
              (link) => platformName.get(link.platform_id) ?? "App",
            );
            const open = !journey.ended_at;
            const paused =
              open &&
              (pausesByJourney.get(journey.id) ?? []).some(
                (pause) => pause.endedAt == null,
              );

            return (
              <Card key={journey.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-brand-ink">
                      {formatDateTime(journey.started_at, timeZone)}
                    </p>
                    <p className="mt-1 text-sm text-brand-muted">
                      {vehicleName.get(journey.vehicle_id) ?? "—"} ·{" "}
                      {formatDuration(totals.durationMinutes)}
                    </p>
                  </div>
                  <Badge tone={open ? (paused ? "warning" : "brand") : "neutral"}>
                    {open ? (paused ? "Pausada" : "Em andamento") : "Encerrada"}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {names.length > 0 ? (
                    names.map((name) => (
                      <Badge key={`${journey.id}-${name}`} tone="brand">
                        {name}
                      </Badge>
                    ))
                  ) : (
                    <Badge>—</Badge>
                  )}
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-text-tertiary">Lucro líquido</p>
                    <p className="text-lg font-semibold tabular-nums text-brand-ink">
                      {formatCents(totals.netProfitCents)}
                    </p>
                  </div>
                  <Link
                    href={`/app/historico/${journey.id}`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-brand"
                  >
                    Ver detalhe
                  </Link>
                </div>
              </Card>
            );
          })}
          <nav
            className="flex items-center justify-between gap-3"
            aria-label="Paginação do histórico"
          >
            {paged.page > 1 ? (
              <Link
                href={`/app/historico?${baseQuery}&page=${paged.page - 1}`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-brand"
              >
                Anterior
              </Link>
            ) : (
              <span className="text-sm text-text-tertiary">Anterior</span>
            )}
            {paged.page < paged.totalPages ? (
              <Link
                href={`/app/historico?${baseQuery}&page=${paged.page + 1}`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-brand"
              >
                Próxima
              </Link>
            ) : (
              <span className="text-sm text-text-tertiary">Próxima</span>
            )}
          </nav>
        </>
      )}
    </AppShell>
  );
}
