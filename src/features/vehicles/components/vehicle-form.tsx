"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import { idleFormState } from "@/features/onboarding/state";
import {
  createVehicleAction,
  updateVehicleAction,
} from "@/features/vehicles/actions";
import { FUEL_TYPE_LABELS, FUEL_TYPES } from "@/features/vehicles/schemas";
import type { VehicleRow } from "@/types/database";

function formatDecimal(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).replace(".", ",");
}

type VehicleFormProps = {
  mode: "create" | "edit";
  vehicle?: VehicleRow | null;
};

export function VehicleForm({ mode, vehicle }: VehicleFormProps) {
  const action = mode === "create" ? createVehicleAction : updateVehicleAction;
  const [state, formAction, pending] = useActionState(action, idleFormState);

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        {mode === "edit" && vehicle ? (
          <input type="hidden" name="id" value={vehicle.id} />
        ) : null}
        {pending ? <StatusBanner tone="info">Salvando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}

        <TextField
          name="name"
          label="Apelido"
          defaultValue={vehicle?.name ?? ""}
          required
          error={state.fieldErrors?.name}
        />
        <TextField
          name="model"
          label="Modelo"
          defaultValue={vehicle?.model ?? ""}
          required
          error={state.fieldErrors?.model}
        />
        <TextField
          name="year"
          label="Ano (opcional)"
          inputMode="numeric"
          defaultValue={vehicle?.year ? String(vehicle.year) : ""}
          error={state.fieldErrors?.year}
        />
        <SelectField
          name="fuelType"
          label="Combustível"
          defaultValue={vehicle?.fuel_type ?? "flex"}
          error={state.fieldErrors?.fuelType}
        >
          {FUEL_TYPES.map((type) => (
            <option key={type} value={type}>
              {FUEL_TYPE_LABELS[type]}
            </option>
          ))}
        </SelectField>
        <TextField
          name="averageConsumption"
          label="Consumo médio km/l (opcional)"
          inputMode="decimal"
          defaultValue={formatDecimal(vehicle?.average_consumption)}
          error={state.fieldErrors?.averageConsumption}
        />
        <TextField
          name="fuelPrice"
          label="Preço do combustível (opcional)"
          inputMode="decimal"
          defaultValue={formatDecimal(vehicle?.fuel_price)}
          error={state.fieldErrors?.fuelPrice}
        />
        <TextField
          name="maintenanceCostPerKm"
          label="Manutenção estimada R$/km"
          inputMode="decimal"
          defaultValue={formatDecimal(vehicle?.maintenance_cost_per_km ?? 0)}
          required
          error={state.fieldErrors?.maintenanceCostPerKm}
        />

        {mode === "create" ? (
          <label className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-border-strong px-3.5 text-sm font-medium text-brand-ink">
            <input
              type="checkbox"
              name="makePrimary"
              className="size-4 accent-brand"
            />
            Tornar principal ao salvar
          </label>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full min-h-12">
          {pending ? "Salvando…" : "Salvar veículo"}
        </Button>
      </form>
    </Card>
  );
}
