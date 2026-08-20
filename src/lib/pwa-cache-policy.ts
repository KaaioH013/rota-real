/**
 * Política de cache do service worker (espelhada em public/sw.js).
 * Prioridade: nunca servir HTML/API/auth/financeiro desatualizado.
 */

const BYPASS_PREFIXES = [
  "/app",
  "/api",
  "/auth",
  "/conta",
  "/entrar",
  "/cadastro",
  "/recuperar-senha",
  "/redefinir-senha",
  "/onboarding",
] as const;

export function shouldBypassServiceWorkerCache(pathname: string): boolean {
  const path = pathname.split("?")[0] ?? pathname;

  if (path.includes("/callback") || path.includes("/confirm")) {
    return true;
  }

  return BYPASS_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function isCacheableStaticAsset(pathname: string): boolean {
  const path = pathname.split("?")[0] ?? pathname;

  if (path.startsWith("/_next/static/")) {
    return true;
  }

  if (path.startsWith("/brand/") && /\.(png|svg|webp|ico)$/i.test(path)) {
    return true;
  }

  if (path === "/favicon.png" || path === "/favicon.ico") {
    return true;
  }

  if (path === "/manifest.webmanifest") {
    return true;
  }

  return false;
}

export const PWA_OFFLINE_PATH = "/offline";
export const PWA_CACHE_NAME = "rota-real-static-v1";
