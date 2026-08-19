"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signupAction } from "@/features/auth/actions";
import { idleAuthState } from "@/features/auth/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { StatusBanner } from "@/components/ui/status-banner";

export function SignupForm() {
  const [state, action, pending] = useActionState(signupAction, idleAuthState);

  return (
    <Card>
      <form action={action} className="space-y-4">
        {pending ? (
          <StatusBanner tone="info">Enviando cadastro…</StatusBanner>
        ) : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
        {state.status === "success" && state.message ? (
          <StatusBanner tone="success">{state.message}</StatusBanner>
        ) : null}
        <TextField
          name="fullName"
          autoComplete="name"
          label="Nome"
          required
          error={state.fieldErrors?.fullName}
        />
        <TextField
          name="email"
          type="email"
          autoComplete="email"
          label="E-mail"
          required
          error={state.fieldErrors?.email}
        />
        <TextField
          name="password"
          type="password"
          autoComplete="new-password"
          label="Senha"
          required
          error={state.fieldErrors?.password}
        />
        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          {pending ? "Enviando…" : "Criar conta"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-brand-muted">
        Já tem conta?{" "}
        <Link className="font-semibold text-brand hover:underline" href="/entrar">
          Entrar
        </Link>
      </p>
    </Card>
  );
}
