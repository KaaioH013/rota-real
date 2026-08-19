import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AuthSession = {
  userId: string;
  email: string | null;
  fullName: string | null;
};

function readClaim(
  claims: Record<string, unknown>,
  key: string,
): string | null {
  const value = claims[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

export async function getAuthSession(): Promise<AuthSession | null> {
  await cookies();

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  const claims = data.claims as Record<string, unknown>;
  const userId = readClaim(claims, "sub");

  if (!userId) {
    return null;
  }

  const userMetadata = claims.user_metadata;
  let fullName: string | null = null;
  if (userMetadata && typeof userMetadata === "object") {
    const name = (userMetadata as Record<string, unknown>).full_name;
    fullName = typeof name === "string" ? name : null;
  }

  return {
    userId,
    email: readClaim(claims, "email"),
    fullName,
  };
}

export async function requireAuthSession(): Promise<AuthSession> {
  const session = await getAuthSession();

  if (!session) {
    redirect("/entrar");
  }

  return session;
}
