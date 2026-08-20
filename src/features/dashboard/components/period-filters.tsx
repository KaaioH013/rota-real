import type { PlatformRow, VehicleRow } from "@/types/database";
import { Button } from "@/components/ui/button";
import type { PeriodKey } from "@/lib/dates";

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
  return (
    <form
      method="get"
      action={action}
      className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-sm"
    >
      <p className="text-sm font-semibold text-brand-ink">Filtros</p>
      {warning ? (
        <p className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger" role="alert">
          {warning}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-brand-ink">
          Período
          <select name="period" defaultValue={period} className={fieldClass}>
            <option value="today">Hoje</option>
            <option value="7d">Últimos 7 dias</option>
            <option value="month">Mês atual</option>
            <option value="custom">Personalizado</option>
          </select>
        </label>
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
      </div>
      <label className="block text-sm font-medium text-brand-ink">
        Veículo
        <select name="vehicle" defaultValue={vehicleId} className={fieldClass}>
          <option value="">Todos</option>
          {vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-brand-ink">
          De
          <input
            type="date"
            name="from"
            defaultValue={from}
            className={fieldClass}
          />
        </label>
        <label className="text-sm font-medium text-brand-ink">
          Até
          <input
            type="date"
            name="to"
            defaultValue={to}
            className={fieldClass}
          />
        </label>
      </div>
      <Button type="submit" variant="secondary" className="w-full sm:w-full">
        Aplicar filtros
      </Button>
    </form>
  );
}
