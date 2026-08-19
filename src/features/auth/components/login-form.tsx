"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/features/auth/actions";
import { idleAuthState } from "@/features/auth/state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/input";
import { StatusBanner } from "@/components/ui/status-banner";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, idleAuthState);

  return (
    <Card>
      <form action={action} className="space-y-4">
        {pending ? <StatusBanner tone="info">Entrando…</StatusBanner> : null}
        {state.status === "error" && state.message ? (
          <StatusBanner tone="error">{state.message}</StatusBanner>
        ) : null}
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
          autoComplete="current-password"
          label="Senha"
          required
          error={state.fieldErrors?.password}
        />
        <Button type="submit" disabled={pending} className="w-full sm:w-full">
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-brand-muted">
        <Link className="font-semibold text-brand hover:underline" href="/recuperar-senha">
          Esqueci a senha
        </Link>
      </p>
      <p className="mt-2 text-sm text-brand-muted">
        Ainda não tem conta?{" "}
        <Link className="font-semibold text-brand hover:underline" href="/cadastro">
          Criar cadastro
        </Link>
      </p>
    </Card>
  );
}
