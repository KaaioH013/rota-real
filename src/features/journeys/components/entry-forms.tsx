"use client";

import { useActionState, useState } from "react";
import {
  archiveJourneyAction,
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

function StickySubmit({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <div className="sticky bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+0.5rem)] z-20 -mx-1 border-t-2 border-border-strong bg-surface px-1 pt-3 pb-1 shadow-[0_-6px_12px_rgba(11,28,23,0.06)]">
      <Button type="submit" disabled={pending} className="w-full sm:w-full">
        {pending ? pendingLabel : label}
      </Button>
    </div>
  );
}

export function RevenueForm(props: SharedProps) {
  const [state, formAction, pending] = useActionState(
    saveRevenueAction,
    idleFormState,
  );

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">Faturamento</h2>
        {pending ? <StatusBanner tone="info">Salvando faturamento…</StatusBanner> : null}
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
          autoComplete="off"
          error={state.fieldErrors?.amount}
          hint="Campo principal — o que entrou neste app."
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

        <details className="rounded-xl border border-border-strong bg-surface-subtle/60 px-3 py-2">
          <summary className="min-h-11 cursor-pointer list-none py-2 text-sm font-semibold text-brand-ink">
            Quando e observações
          </summary>
          <div className="space-y-4 pb-2 pt-1">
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
          </div>
        </details>

        <StickySubmit
          pending={pending}
          label="Salvar faturamento"
          pendingLabel="Salvando…"
        />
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
        {pending ? <StatusBanner tone="info">Salvando despesa…</StatusBanner> : null}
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
          autoComplete="off"
          error={state.fieldErrors?.amount}
          hint="Campo principal — o que saiu do caixa."
        />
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
        {defaultCategory === "combustivel" ? (
          <div className="grid grid-cols-2 gap-3">
            <TextField name="liters" label="Litros" inputMode="decimal" />
            <TextField
              name="pricePerLiter"
              label="Preço/litro"
              inputMode="decimal"
            />
          </div>
        ) : null}
        <SelectField name="platformId" label="Aplicativo (opcional)">
          <option value="">Custo geral (não ratear)</option>
          {props.platforms.map((platform) => (
            <option key={platform.id} value={platform.id}>
              {platform.name}
            </option>
          ))}
        </SelectField>

        <details className="rounded-xl border border-border-strong bg-surface-subtle/60 px-3 py-2">
          <summary className="min-h-11 cursor-pointer list-none py-2 text-sm font-semibold text-brand-ink">
            Jornada, veículo e quando
          </summary>
          <div className="space-y-4 pb-2 pt-1">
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
          </div>
        </details>

        <StickySubmit
          pending={pending}
          label="Salvar despesa"
          pendingLabel="Salvando…"
        />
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
        className="inline-flex min-h-12 items-center rounded-xl border-2 border-danger-border bg-danger-bg px-3 text-sm font-semibold text-danger"
        aria-label="Arquivar lançamento"
      >
        Arquivar
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="flex w-full max-w-[16rem] flex-col items-stretch gap-2 rounded-xl border-2 border-danger bg-danger-bg p-3"
    >
      <input type="hidden" name="id" value={id} />
      <p className="text-sm font-medium leading-5 text-danger" role="status">
        Arquivar? Some dos totais e do CSV.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-border-strong bg-surface text-sm font-semibold text-brand-ink"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-danger bg-danger text-sm font-semibold text-white disabled:opacity-70"
          aria-label="Confirmar arquivamento"
        >
          {pending ? "Arquivando…" : "Confirmar"}
        </button>
      </div>
      {state.status === "error" && state.message ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p className="text-sm font-medium text-success" role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function ArchiveJourneyButton({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(
    archiveJourneyAction,
    idleFormState,
  );
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-danger-border bg-danger-bg px-3 text-sm font-semibold text-danger"
        aria-label="Arquivar jornada"
      >
        Arquivar jornada
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="flex w-full flex-col items-stretch gap-2 rounded-xl border-2 border-danger bg-danger-bg p-3"
    >
      <input type="hidden" name="id" value={id} />
      <p className="text-sm font-medium leading-5 text-danger" role="status">
        Arquivar esta jornada? Ela some do histórico e os lançamentos saem dos
        totais e do CSV.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-border-strong bg-surface text-sm font-semibold text-brand-ink"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-danger bg-danger text-sm font-semibold text-white disabled:opacity-70"
          aria-label="Confirmar arquivamento da jornada"
        >
          {pending ? "Arquivando…" : "Confirmar"}
        </button>
      </div>
      {state.status === "error" && state.message ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function EntryAmount({ cents }: { cents: number }) {
  return <span className="tabular-nums">{formatCents(cents)}</span>;
}
