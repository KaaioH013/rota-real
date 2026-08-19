"use server";

import { redirect } from "next/navigation";
import {
  authEmailRedirectTo,
  PASSWORD_RECOVERY_PATH,
} from "@/features/auth/callback";
import {
  mapAuthError,
  RECOVERY_SESSION_REQUIRED,
  SITE_URL_NOT_CONFIGURED,
  SUPABASE_NOT_CONFIGURED,
} from "@/features/auth/messages";
import {
  clearPasswordRecoveryCookie,
  hasPasswordRecoveryAccess,
} from "@/features/auth/recovery-access";
import {
  fieldErrorsFromZod,
  loginSchema,
  recoverSchema,
  signupSchema,
  updatePasswordSchema,
} from "@/features/auth/schemas";
import { getSiteUrl, isSupabaseConfigured, SITE_URL_REQUIRED } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AuthActionState } from "@/features/auth/state";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function emailRedirectTo(next: string): string | { error: string } {
  try {
    return authEmailRedirectTo(getSiteUrl(), next);
  } catch (error) {
    if (error instanceof Error && error.message === SITE_URL_REQUIRED) {
      return { error: SITE_URL_NOT_CONFIGURED };
    }
    throw error;
  }
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SUPABASE_NOT_CONFIGURED };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { status: "error", message: mapAuthError(error.message) };
  }

  redirect("/app");
}

export async function signupAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    fullName: readString(formData, "fullName"),
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SUPABASE_NOT_CONFIGURED };
  }

  const redirectTo = emailRedirectTo("/app");
  if (typeof redirectTo !== "string") {
    return { status: "error", message: redirectTo.error };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    return { status: "error", message: mapAuthError(error.message) };
  }

  return {
    status: "success",
    message:
      "Cadastro enviado. Se o e-mail estiver liberado, você receberá um link para confirmar a conta.",
  };
}

export async function recoverAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = recoverSchema.safeParse({
    email: readString(formData, "email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SUPABASE_NOT_CONFIGURED };
  }

  const redirectTo = emailRedirectTo(PASSWORD_RECOVERY_PATH);
  if (typeof redirectTo !== "string") {
    return { status: "error", message: redirectTo.error };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo,
    },
  );

  if (error) {
    return { status: "error", message: mapAuthError(error.message) };
  }

  return {
    status: "success",
    message:
      "Se houver uma conta com este e-mail, enviaremos o link de recuperação.",
  };
}

export async function updatePasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = updatePasswordSchema.safeParse({
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise os dados informados.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SUPABASE_NOT_CONFIGURED };
  }

  if (!(await hasPasswordRecoveryAccess())) {
    return { status: "error", message: RECOVERY_SESSION_REQUIRED };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: mapAuthError(error.message) };
  }

  await clearPasswordRecoveryCookie();

  return {
    status: "success",
    message: "Senha atualizada. Você já pode usar a área autenticada.",
  };
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  redirect("/");
}
