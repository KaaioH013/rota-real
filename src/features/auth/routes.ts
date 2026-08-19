const PROTECTED_PREFIXES = ["/app", "/conta", "/onboarding"] as const;
const GUEST_ONLY_EXACT = ["/entrar", "/cadastro", "/recuperar-senha"] as const;

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isGuestOnlyPath(pathname: string): boolean {
  if (pathname === "/recuperar-senha/nova") {
    return false;
  }

  return GUEST_ONLY_EXACT.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function resolveAuthRedirect(
  pathname: string,
  hasSession: boolean,
): string | null {
  if (pathname.startsWith("/auth/callback")) {
    return null;
  }

  if (isProtectedPath(pathname) && !hasSession) {
    return "/entrar";
  }

  if (isGuestOnlyPath(pathname) && hasSession) {
    return "/app";
  }

  return null;
}
