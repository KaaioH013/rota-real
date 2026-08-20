"use client";

import { useActionState } from "react";
import {
  completeOnboardingAction,
  updateSettingsAction,
} from "@/features/onboarding/actions";
import { TIMEZONES } from "@/features/onboarding/schemas";
import { idleFormState } from "@/features/onboarding/state";
import { FUEL_TYPE_LABELS, FUEL_TYPES } from "@/features/vehicles/schemas";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import type { PlatformRow, VehicleRow } from "@/types/database";

type WorkspaceFormProps = {
  mode: "onboarding" | "settings";
  fullName: string;
  timezone: string;
  platforms: PlatformRow[];
  selectedPlatformIds: string[];
  vehicle: VehicleRow | null;
};

function formatDecimal(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).replace(".", ",");
}

function SectionTitle({
  step,
  title,
  showStep,
}: {
  step: number;
  title: string;
  showStep: boolean;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border pb-2">
      {showStep ? (
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand-mint text-xs font-bold text-brand">
          {step}
        </span>
      ) : null}
      <h2 className="text-sm font-semibold text-brand-ink">{title}</h2>
    </div>
  );
}

export function WorkspaceForm({
  mode,
  fullName,
  timezone,
  platforms,
  selectedPlatformIds,
  vehicle,
}: WorkspaceFormProps) {
  const action =
    mode === "onboarding" ? completeOnboardingAction : updateSettingsAction;
  const [state, formAction, pending] = useActionState(action, idleFormState);
  const selected = new Set(selectedPlatformIds);
  const showStep = mode === "onboarding";

  return (
    <Card>
      <form action={formAction} className="space-y-5">
        {pending ? <StatusBanner tone="info">Salvando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}

        <section className="space-y-3">
          <SectionTitle step={1} title="Seus dados" showStep={showStep} />
          <TextField
            name="fullName"
            label="Nome"
            defaultValue={fullName}
            required
            autoComplete="name"
            error={state.fieldErrors?.fullName}
          />
          <SelectField
            name="timezone"
            label="Fuso horário"
            defaultValue={timezone}
            error={state.fieldErrors?.timezone}
          >
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </SelectField>
        </section>

        <section className="space-y-3">
          <SectionTitle
            step={2}
            title="Aplicativos que você usa"
            showStep={showStep}
          />
          <fieldset className="space-y-2">
            <legend className="sr-only">Aplicativos utilizados</legend>
            {state.fieldErrors?.platformIds ? (
              <p className="text-sm text-danger" role="alert">
                {state.fieldErrors.platformIds}
              </p>
            ) : null}
            <div className="space-y-2">
              {platforms.map((platform) => (
                <label
                  key={platform.id}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand-ink transition-colors has-[:checked]:border-brand/40 has-[:checked]:bg-brand-mint/40"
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
            </div>
          </fieldset>
        </section>

        <section className="space-y-3">
          <SectionTitle
            step={3}
            title="Veículo principal"
            showStep={showStep}
          />
          <TextField
            name="name"
            label="Apelido do veículo"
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
            label="Ano"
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
            label="Consumo médio (km/l)"
            inputMode="decimal"
            defaultValue={formatDecimal(vehicle?.average_consumption)}
            error={state.fieldErrors?.averageConsumption}
          />
          <TextField
            name="fuelPrice"
            label="Preço médio do combustível (R$)"
            inputMode="decimal"
            defaultValue={formatDecimal(vehicle?.fuel_price)}
            error={state.fieldErrors?.fuelPrice}
          />
          <TextField
            name="maintenanceCostPerKm"
            label="Manutenção estimada por km (R$)"
            inputMode="decimal"
            defaultValue={formatDecimal(vehicle?.maintenance_cost_per_km ?? 0)}
            error={state.fieldErrors?.maintenanceCostPerKm}
            hint="Usado no cálculo do lucro líquido."
          />
        </section>

        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          {pending
            ? "Salvando…"
            : mode === "onboarding"
              ? "Concluir e ir ao painel"
              : "Salvar alterações"}
        </Button>
      </form>
    </Card>
  );
}
