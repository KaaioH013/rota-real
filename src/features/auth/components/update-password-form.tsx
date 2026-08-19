"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updatePasswordAction } from "@/features/auth/actions";
import { idleAuthState } from "@/features/auth/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { StatusBanner } from "@/components/ui/status-banner";

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(
    updatePasswordAction,
    idleAuthState,
  );

  return (
    <Card>
      <form action={action} className="space-y-4">
        {pending ? (
          <StatusBanner tone="info">Atualizando senha…</StatusBanner>
        ) : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <TextField
          name="password"
          type="password"
          autoComplete="new-password"
          label="Nova senha"
          required
          error={state.fieldErrors?.password}
        />
        <TextField
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          label="Confirmar senha"
          required
          error={state.fieldErrors?.confirmPassword}
        />
        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          {pending ? "Salvando…" : "Salvar senha"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        <Link className="font-medium text-emerald-800" href="/conta">
          Ir para a sessão
        </Link>
      </p>
    </Card>
  );
}
