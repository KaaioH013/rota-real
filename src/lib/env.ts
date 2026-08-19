import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
});

export type PublicSupabaseConfig = {
  url: string;
  publicKey: string;
};

function isFilled(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");

  if (typeof Buffer !== "undefined") {
    return Buffer.from(normalized, "base64").toString("utf8");
  }

  return atob(normalized);
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  const payload = parts[1];
  if (parts.length !== 3 || !payload) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(decodeBase64Url(payload));
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }

  return null;
}

export function isDisallowedBrowserKey(key: string): boolean {
  const trimmed = key.trim();
  const lower = trimmed.toLowerCase();

  if (lower.startsWith("sb_secret_")) {
    return true;
  }

  if (lower.includes("service_role")) {
    return true;
  }

  const payload = decodeJwtPayload(trimmed);
  if (payload?.role === "service_role") {
    return true;
  }

  return false;
}

export function readPublicSupabaseConfig(
  env: Record<string, string | undefined> = process.env,
): PublicSupabaseConfig | null {
  const parsed = publicEnvSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  const url = parsed.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publicKey =
    parsed.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!isFilled(url) || !isFilled(publicKey)) {
    return null;
  }

  if (isDisallowedBrowserKey(publicKey)) {
    return null;
  }

  const urlResult = z.string().url().safeParse(url);
  if (!urlResult.success) {
    return null;
  }

  return {
    url: urlResult.data,
    publicKey,
  };
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return readPublicSupabaseConfig(env) !== null;
}

export function getSiteUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/$/, "");
  }

  const vercel = env.VERCEL_URL?.trim();
  if (vercel) {
    return `https://${vercel.replace(/\/$/, "")}`;
  }

  return "http://localhost:3000";
}
