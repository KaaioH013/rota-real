import type { PlatformRow, VehicleRow } from "@/types/database";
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
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
    >
      {warning ? (
        <p className="text-sm text-red-700" role="alert">
          {warning}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm font-medium text-slate-800">
          Período
          <select
            name="period"
            defaultValue={period}
            className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2"
          >
            <option value="today">Hoje</option>
            <option value="7d">Últimos 7 dias</option>
            <option value="month">Mês atual</option>
            <option value="custom">Personalizado</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-800">
          Aplicativo
          <select
            name="platform"
            defaultValue={platformId}
            className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2"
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
      <label className="block text-sm font-medium text-slate-800">
        Veículo
        <select
          name="vehicle"
          defaultValue={vehicleId}
          className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2"
        >
          <option value="">Todos</option>
          {vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm font-medium text-slate-800">
          De
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-800">
          Até
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-2"
          />
        </label>
      </div>
      <button
        type="submit"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white"
      >
        Aplicar filtros
      </button>
    </form>
  );
}
