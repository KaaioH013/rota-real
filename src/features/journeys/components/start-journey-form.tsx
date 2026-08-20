"use client";

import { useActionState } from "react";
import { startJourneyAction } from "@/features/journeys/actions";
import { idleFormState } from "@/features/onboarding/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import { TextField } from "@/components/ui/input";
import { toDatetimeLocalValue } from "@/lib/dates";
import type { PlatformRow, VehicleRow } from "@/types/database";

type StartJourneyFormProps = {
  vehicles: VehicleRow[];
  platforms: PlatformRow[];
  selectedPlatformIds: string[];
  defaultVehicleId: string;
  timeZone: string;
};

export function StartJourneyForm({
  vehicles,
  platforms,
  selectedPlatformIds,
  defaultVehicleId,
  timeZone,
}: StartJourneyFormProps) {
  const [state, formAction, pending] = useActionState(
    startJourneyAction,
    idleFormState,
  );
  const selected = new Set(selectedPlatformIds);

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        {pending ? <StatusBanner tone="info">Iniciando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}

        <SelectField
          name="vehicleId"
          label="Veículo"
          defaultValue={defaultVehicleId}
          error={state.fieldErrors?.vehicleId}
          required
        >
          {vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.name}
            </option>
          ))}
        </SelectField>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-brand-ink">
            Aplicativos desta jornada
          </legend>
          {platforms.map((platform) => (
            <label
              key={platform.id}
              className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-border-strong px-3.5 text-sm font-medium text-brand-ink transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-mint"
            >
              <input
                type="checkbox"
                name="platformIds"
                value={platform.id}
                defaultChecked={selected.has(platform.id)}
                className="size-4 accent-brand"
              />
              {platform.name}
            </label>
          ))}
          {state.fieldErrors?.platformIds ? (
            <p className="text-sm text-danger" role="alert">
              {state.fieldErrors.platformIds}
            </p>
          ) : null}
        </fieldset>

        <TextField
          name="startedAt"
          label="Início"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(new Date().toISOString(), timeZone)}
          required
          error={state.fieldErrors?.startedAt}
        />

        <Button type="submit" disabled={pending} className="sticky bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+0.5rem)] z-20 w-full min-h-12 sm:w-full">
          {pending ? "Iniciando…" : "Iniciar jornada"}
        </Button>
      </form>
    </Card>
  );
}
