"use client";

import { useActionState } from "react";
import Link from "next/link";
import { recoverAction } from "@/features/auth/actions";
import { idleAuthState } from "@/features/auth/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { StatusBanner } from "@/components/ui/status-banner";

export function RecoverForm() {
  const [state, action, pending] = useActionState(recoverAction, idleAuthState);

  return (
    <Card>
      <form action={action} className="space-y-4">
        {pending ? (
          <StatusBanner tone="info">Enviando link…</StatusBanner>
        ) : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <TextField
          name="email"
          type="email"
          autoComplete="email"
          label="E-mail"
          required
          error={state.fieldErrors?.email}
        />
        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          {pending ? "Enviando…" : "Enviar link"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-brand-muted">
        <Link className="font-semibold text-brand hover:underline" href="/entrar">
          Voltar ao login
        </Link>
      </p>
    </Card>
  );
}
