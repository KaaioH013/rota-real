export const PASSWORD_RECOVERY_PATH = "/recuperar-senha/nova";
export const AUTH_CALLBACK_DEFAULT_NEXT = "/app";
export const RECOVERY_SESSION_COOKIE = "rr_pw_recovery";

const ALLOWED_EXACT = new Set([
  "/app",
  "/onboarding",
  "/conta",
  PASSWORD_RECOVERY_PATH,
]);

export function isAllowedAuthCallbackNext(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return false;
  }

  if (value.includes("://") || value.includes("..")) {
    return false;
  }

  if (ALLOWED_EXACT.has(value)) {
    return true;
  }

  return value.startsWith("/app/");
}

export function resolveAuthCallbackNext(value: string | null): string {
  if (!value || !isAllowedAuthCallbackNext(value)) {
    return AUTH_CALLBACK_DEFAULT_NEXT;
  }

  return value;
}

export function authEmailRedirectTo(
  siteUrl: string,
  next: string,
): string {
  return `${siteUrl.replace(/\/$/, "")}/auth/callback?next=${next}`;
}

export function claimsHaveRecoveryAmr(claims: unknown): boolean {
  if (!claims || typeof claims !== "object") {
    return false;
  }

  const amr = (claims as { amr?: unknown }).amr;
  if (!Array.isArray(amr)) {
    return false;
  }

  return amr.some((entry) => {
    if (typeof entry === "string") {
      return entry === "recovery";
    }

    if (entry && typeof entry === "object" && "method" in entry) {
      return (entry as { method: unknown }).method === "recovery";
    }

    return false;
  });
}

/** Autorização de troca de senha: AMR recovery é obrigatório; cookie é só UX. */
export function canUpdatePasswordWithRecovery(input: {
  hasRecoveryAmr: boolean;
  hasRecoveryCookie: boolean;
}): boolean {
  void input.hasRecoveryCookie;
  return input.hasRecoveryAmr;
}
