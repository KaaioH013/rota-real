/* Service worker mínimo do Rota Real.
 * Não cacheia HTML autenticado, APIs, auth nem dados financeiros.
 * Espelha a política em src/lib/pwa-cache-policy.ts.
 */
const CACHE_NAME = "rota-real-static-v1";
const OFFLINE_URL = "/offline";

const PRECACHE = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/brand/icon-192.png",
  "/brand/icon-512.png",
  "/favicon.png",
];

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
];

function shouldBypass(pathname) {
  const path = pathname.split("?")[0] || pathname;
  if (path.includes("/callback") || path.includes("/confirm")) {
    return true;
  }
  return BYPASS_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );
}

function isCacheableStatic(pathname) {
  const path = pathname.split("?")[0] || pathname;
  if (path.startsWith("/_next/static/")) return true;
  if (path.startsWith("/brand/") && /\.(png|svg|webp|ico)$/i.test(path)) {
    return true;
  }
  if (path === "/favicon.png" || path === "/favicon.ico") return true;
  if (path === "/manifest.webmanifest") return true;
  return false;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)),
  );
  // Não chama skipWaiting: evita trocar o worker no meio de formulário/jornada.
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  const path = url.pathname;

  // Navegação: sempre rede. Sem cache de documento. Offline = página genérica.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cached = await caches.match(OFFLINE_URL);
          return (
            cached ||
            new Response(
              "Você está offline. Reconecte para carregar dados atualizados.",
              {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              },
            )
          );
        }
      })(),
    );
    return;
  }

  // Subrecursos sensíveis: não interceptar (rede direta do browser).
  if (shouldBypass(path)) {
    return;
  }

  if (!isCacheableStatic(path)) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    }),
  );
});
