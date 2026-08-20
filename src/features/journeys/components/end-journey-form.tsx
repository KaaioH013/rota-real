"use client";

import { useActionState } from "react";
import { editJourneyAction, endJourneyAction } from "@/features/journeys/actions";
import { idleFormState } from "@/features/onboarding/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBanner } from "@/components/ui/status-banner";
import { TextField } from "@/components/ui/input";
import { toDatetimeLocalValue } from "@/lib/dates";

type EndJourneyFormProps = {
  journeyId: string;
  startedAt: string;
  timeZone: string;
  /** Quando true, o submit fica na StickyActionBar via form=id. */
  remoteSubmit?: boolean;
  formId?: string;
};

export function EndJourneyForm({
  journeyId,
  startedAt,
  timeZone,
  remoteSubmit = false,
  formId = "end-journey-form",
}: EndJourneyFormProps) {
  const [state, formAction, pending] = useActionState(
    endJourneyAction,
    idleFormState,
  );

  return (
    <Card id="encerrar" className="scroll-mt-24">
      <form id={formId} action={formAction} className="space-y-4">
        <h2 className="text-base font-semibold text-brand-ink">Encerrar jornada</h2>
        <p className="text-sm leading-6 text-text-secondary">
          Informe km e o horário de fim. Depois use o botão vermelho embaixo —
          diferente de lançar faturamento.
        </p>
        {pending ? <StatusBanner tone="info">Encerrando jornada…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        <input type="hidden" name="journeyId" value={journeyId} />
        <TextField
          name="kilometers"
          label="Quilômetros rodados"
          inputMode="decimal"
          required
          error={state.fieldErrors?.kilometers}
          hint="Obrigatório para custo por km e manutenção estimada."
        />
        <TextField
          name="endedAt"
          label="Fim"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(new Date().toISOString(), timeZone)}
          required
          error={state.fieldErrors?.endedAt}
        />
        <TextField name="notes" label="Observações" />
        <p className="text-xs text-text-secondary">
          Início registrado:{" "}
          {toDatetimeLocalValue(startedAt, timeZone).replace("T", " ")}
        </p>
        {!remoteSubmit ? (
          <Button
            type="submit"
            variant="danger"
            disabled={pending}
            className="w-full sm:w-full"
          >
            {pending ? "Encerrando…" : "Encerrar jornada"}
          </Button>
        ) : null}
      </form>
    </Card>
  );
}

type EditJourneyFormProps = {
  journeyId: string;
  startedAt: string;
  endedAt: string;
  kilometers: number;
  notes: string | null;
  timeZone: string;
};

export function EditJourneyForm({
  journeyId,
  startedAt,
  endedAt,
  kilometers,
  notes,
  timeZone,
}: EditJourneyFormProps) {
  const [state, formAction, pending] = useActionState(
    editJourneyAction,
    idleFormState,
  );

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        {pending ? <StatusBanner tone="info">Salvando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <input type="hidden" name="journeyId" value={journeyId} />
        <TextField
          name="startedAt"
          label="Início"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(startedAt, timeZone)}
          required
          error={state.fieldErrors?.startedAt}
        />
        <TextField
          name="endedAt"
          label="Fim"
          type="datetime-local"
          defaultValue={toDatetimeLocalValue(endedAt, timeZone)}
          required
          error={state.fieldErrors?.endedAt}
        />
        <TextField
          name="kilometers"
          label="Quilômetros"
          inputMode="decimal"
          defaultValue={String(kilometers).replace(".", ",")}
          required
        />
        <TextField name="notes" label="Observações" defaultValue={notes ?? ""} />
        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          Salvar jornada
        </Button>
      </form>
    </Card>
  );
}
