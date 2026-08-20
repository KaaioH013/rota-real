import Link from "next/link";
import type { PlatformRow, VehicleRow } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdvancedFiltersPanel } from "@/features/dashboard/components/advanced-filters-panel";
import { queryString } from "@/features/dashboard/search";
import type { PeriodKey } from "@/lib/dates";
import { cn } from "@/lib/cn";

type PeriodFiltersProps = {
  action: string;
  period: PeriodKey;
  from: string;
  to: string;
  platformId: string;
  vehicleId: string;
  platforms: PlatformRow[];
  vehicles: VehicleRow[];
  warning?: string | null;
};

const fieldClass =
  "mt-1.5 min-h-12 w-full rounded-xl border-2 border-border-strong bg-surface px-3 text-base text-brand-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/35";

const PERIOD_OPTIONS: Array<{ value: PeriodKey; label: string }> = [
  { value: "today", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "month", label: "Mês" },
  { value: "custom", label: "Datas" },
];

function hrefForPeriod(
  action: string,
  next: PeriodKey,
  current: {
    from: string;
    to: string;
    platformId: string;
    vehicleId: string;
  },
): string {
  const qs = queryString({
    period: next,
    from: next === "custom" ? current.from : undefined,
    to: next === "custom" ? current.to : undefined,
    platformId: current.platformId || undefined,
    vehicleId: current.vehicleId || undefined,
  });
  return `${action}?${qs}`;
}

function clearHref(
  action: string,
  period: PeriodKey,
  from: string,
  to: string,
): string {
  const qs = queryString({
    period,
    from: period === "custom" ? from : undefined,
    to: period === "custom" ? to : undefined,
  });
  return qs ? `${action}?${qs}` : action;
}

export function PeriodFilters({
  action,
  period,
  from,
  to,
  platformId,
  vehicleId,
  platforms,
  vehicles,
  warning,
}: PeriodFiltersProps) {
  const platformName = platforms.find((item) => item.id === platformId)?.name;
  const vehicleName = vehicles.find((item) => item.id === vehicleId)?.name;
  const hasAdvanced = Boolean(platformId || vehicleId || period === "custom");
  const clearAdvanced = clearHref(action, period, from, to);

  return (
    <section
      className="space-y-3 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4"
      aria-label="Filtros do período"
    >
      {warning ? (
        <p
          className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger"
          role="alert"
        >
          {warning}
        </p>
      ) : null}

      <div
        className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Período"
      >
        {PERIOD_OPTIONS.map((option) => {
          const active = period === option.value;
          return (
            <Link
              key={option.value}
              href={hrefForPeriod(action, option.value, {
                from,
                to,
                platformId,
                vehicleId,
              })}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border-2 px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                active
                  ? "border-brand bg-brand-mint text-brand"
                  : "border-border-strong bg-surface text-brand-ink hover:bg-surface-subtle",
              )}
            >
              {option.label}
            </Link>
          );
        })}
      </div>

      {(platformName || vehicleName) && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
          {platformName ? (
            <Badge tone="brand">App: {platformName}</Badge>
          ) : null}
          {vehicleName ? (
            <Badge tone="brand">Veículo: {vehicleName}</Badge>
          ) : null}
          <Link
            href={clearAdvanced}
            className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Limpar filtros
          </Link>
        </div>
      )}

      <AdvancedFiltersPanel initiallyOpen={hasAdvanced}>
        <form method="get" action={action} className="space-y-3 border-t border-border px-3 py-3">
          <input type="hidden" name="period" value={period} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-brand-ink">
              Aplicativo
              <select
                name="platform"
                defaultValue={platformId}
                className={fieldClass}
              >
                <option value="">Todos</option>
                {platforms.map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-brand-ink">
              Veículo
              <select
                name="vehicle"
                defaultValue={vehicleId}
                className={fieldClass}
              >
                <option value="">Todos</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.name}
                    {vehicle.is_primary ? " (principal)" : ""}
                    {!vehicle.is_active ? " (arquivado)" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {period === "custom" ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium text-brand-ink">
                De
                <input
                  type="date"
                  name="from"
                  defaultValue={from}
                  className={fieldClass}
                  required
                />
              </label>
              <label className="text-sm font-medium text-brand-ink">
                Até
                <input
                  type="date"
                  name="to"
                  defaultValue={to}
                  className={fieldClass}
                  required
                />
              </label>
            </div>
          ) : null}
          <Button type="submit" variant="secondary" className="w-full">
            Aplicar filtros
          </Button>
        </form>
      </AdvancedFiltersPanel>
    </section>
  );
}
