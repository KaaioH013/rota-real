"use client";

import { useActionState, useState } from "react";
import {
  deleteExpenseAction,
  deleteRevenueAction,
  saveExpenseAction,
  saveRevenueAction,
} from "@/features/journeys/actions";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
} from "@/features/journeys/schemas";
import { idleFormState } from "@/features/onboarding/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/status-banner";
import { TextField } from "@/components/ui/input";
import { toDatetimeLocalValue } from "@/lib/dates";
import { formatCents } from "@/features/finance/calc";
import type { PlatformRow, VehicleRow } from "@/types/database";

type SharedProps = {
  platforms: PlatformRow[];
  vehicles: VehicleRow[];
  journeys: Array<{ id: string; label: string }>;
  defaultJourneyId: string;
  defaultPlatformId: string;
  defaultVehicleId: string;
  timeZone: string;
};

export function RevenueForm(props: SharedProps) {
  const [state, formAction, pending] = useActionState(
    saveRevenueAction,
    idleFormState,
  );

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">Faturamento</h2>
        {pending ? <StatusBanner tone="info">Salvando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <TextField
          name="amount"
          label="Valor (R$)"
          inputMode="decimal"
          required
          error={state.fieldErrors?.amount}
        />
        <SelectField
          name="platformId"
          label="Aplicativo"
          defaultValue={props.defaultPlatformId}
          required
        >
          {props.platforms.map((platform) => (
            <option key={platform.id} value={platform.id}>
              {platform.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="journeyId"
          label="Jornada"
          defaultValue={props.defaultJourneyId}
        >
          <option value="">Sem jornada (lançamento avulso)</option>
          {props.journeys.map((journey) => (
            <option key={journey.id} value={journey.id}>
              {journey.label}
            </option>
          ))}
        </SelectField>
        <TextField
          name="occurredAt"
          label="Quando"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(
            new Date().toISOString(),
            props.timeZone,
          )}
          required
        />
        <TextField name="notes" label="Observações" />
        <Button type="submit" disabled={pending}>
          Salvar faturamento
        </Button>
      </form>
    </Card>
  );
}

export function ExpenseForm({
  defaultCategory = "combustivel",
  title = "Despesa",
  ...props
}: SharedProps & { defaultCategory?: string; title?: string }) {
  const [state, formAction, pending] = useActionState(
    saveExpenseAction,
    idleFormState,
  );

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">{title}</h2>
        {pending ? <StatusBanner tone="info">Salvando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <SelectField
          name="category"
          label="Categoria"
          defaultValue={defaultCategory}
        >
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {EXPENSE_CATEGORY_LABELS[category]}
            </option>
          ))}
        </SelectField>
        <TextField name="amount" label="Valor (R$)" inputMode="decimal" />
        {defaultCategory === "combustivel" ? (
          <>
            <TextField name="liters" label="Litros" inputMode="decimal" />
            <TextField
              name="pricePerLiter"
              label="Preço por litro"
              inputMode="decimal"
            />
          </>
        ) : null}
        <SelectField name="platformId" label="Aplicativo (opcional)">
          <option value="">Custo geral (não ratear)</option>
          {props.platforms.map((platform) => (
            <option key={platform.id} value={platform.id}>
              {platform.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="journeyId"
          label="Jornada"
          defaultValue={props.defaultJourneyId}
        >
          <option value="">Sem jornada</option>
          {props.journeys.map((journey) => (
            <option key={journey.id} value={journey.id}>
              {journey.label}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="vehicleId"
          label="Veículo"
          defaultValue={props.defaultVehicleId}
        >
          <option value="">Nenhum</option>
          {props.vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.name}
            </option>
          ))}
        </SelectField>
        <TextField
          name="occurredAt"
          label="Quando"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(
            new Date().toISOString(),
            props.timeZone,
          )}
          required
        />
        <TextField name="notes" label="Observações" />
        <Button type="submit" disabled={pending}>
          Salvar despesa
        </Button>
      </form>
    </Card>
  );
}

export function DeleteEntryButton({
  id,
  type,
}: {
  id: string;
  type: "revenue" | "expense";
}) {
  const action = type === "revenue" ? deleteRevenueAction : deleteExpenseAction;
  const [state, formAction, pending] = useActionState(action, idleFormState);
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 items-center text-sm font-medium text-danger"
        aria-label="Arquivar lançamento"
      >
        Arquivar
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col items-end gap-1.5">
      <input type="hidden" name="id" value={id} />
      <p className="max-w-[11rem] text-right text-xs leading-4 text-brand-muted">
        Arquivar este lançamento? Ele some dos totais.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-brand-muted"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-xl bg-danger-bg px-3 text-sm font-semibold text-danger disabled:opacity-60"
          aria-label="Confirmar arquivamento"
        >
          {pending ? "Arquivando…" : "Confirmar"}
        </button>
      </div>
      {state.status === "error" && state.message ? (
        <p className="max-w-[12rem] text-right text-xs text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function EntryAmount({ cents }: { cents: number }) {
  return <span className="tabular-nums">{formatCents(cents)}</span>;
}
