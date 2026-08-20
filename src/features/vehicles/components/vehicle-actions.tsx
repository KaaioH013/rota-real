"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import { idleFormState } from "@/features/onboarding/state";
import {
  archiveVehicleAction,
  setPrimaryVehicleAction,
} from "@/features/vehicles/actions";
import type { VehicleRow } from "@/types/database";

export function SetPrimaryButton({ vehicleId }: { vehicleId: string }) {
  const [state, formAction, pending] = useActionState(
    setPrimaryVehicleAction,
    idleFormState,
  );
  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={vehicleId} />
      {state.status === "error" && state.message ? (
        <StatusBanner tone="error">{state.message}</StatusBanner>
      ) : null}
      <Button
        type="submit"
        variant="secondary"
        disabled={pending}
        className="w-full min-h-12"
      >
        {pending ? "Definindo…" : "Tornar principal"}
      </Button>
    </form>
  );
}

export function ArchiveVehicleForm({
  vehicle,
  replacements,
}: {
  vehicle: VehicleRow;
  replacements: VehicleRow[];
}) {
  const [state, formAction, pending] = useActionState(
    archiveVehicleAction,
    idleFormState,
  );
  const needsReplacement = vehicle.is_primary;

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={vehicle.id} />
      {state.status === "error" && state.message ? (
        <StatusBanner tone="error">{state.message}</StatusBanner>
      ) : null}
      {needsReplacement ? (
        <SelectField
          name="newPrimaryId"
          label="Novo veículo principal"
          required
          defaultValue={replacements[0]?.id ?? ""}
        >
          {replacements.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </SelectField>
      ) : null}
      <p className="text-sm leading-6 text-text-secondary">
        Arquivar remove o veículo da lista de novas jornadas. O histórico
        antigo continua visível. Não há exclusão física.
      </p>
      <Button
        type="submit"
        variant="danger"
        disabled={pending || (needsReplacement && replacements.length === 0)}
        className="w-full min-h-12"
        onClick={(event) => {
          if (
            !window.confirm(
              `Arquivar “${vehicle.name}”? Ele não poderá iniciar novas jornadas.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        {pending ? "Arquivando…" : "Arquivar veículo"}
      </Button>
    </form>
  );
}
