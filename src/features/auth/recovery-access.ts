import { cookies } from "next/headers";
import {
  canUpdatePasswordWithRecovery,
  claimsHaveRecoveryAmr,
  RECOVERY_SESSION_COOKIE,
} from "@/features/auth/callback";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function hasPasswordRecoveryAccess(): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false;
  }

  const cookieStore = await cookies();
  const recoveryCookie = cookieStore.get(RECOVERY_SESSION_COOKIE)?.value === "1";
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return false;
  }

  return canUpdatePasswordWithRecovery({
    hasRecoveryAmr: claimsHaveRecoveryAmr(data.claims),
    hasRecoveryCookie: recoveryCookie,
  });
}

export async function clearPasswordRecoveryCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(RECOVERY_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
}
