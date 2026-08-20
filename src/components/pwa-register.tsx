"use client";

import { useEffect } from "react";
import { shouldRegisterServiceWorker } from "@/lib/pwa-register";

/**
 * Registra o service worker só em produção.
 * Detecta versão nova sem forçar reload no meio de um formulário.
 */
export function PwaRegister() {
  useEffect(() => {
    if (!shouldRegisterServiceWorker(process.env.NODE_ENV)) {
      return;
    }
    if (!("serviceWorker" in navigator)) {
      return;
    }

    let cancelled = false;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (cancelled) {
          return;
        }

        const checkUpdate = () => {
          void registration.update().catch(() => undefined);
        };

        checkUpdate();
        const onVisible = () => {
          if (document.visibilityState === "visible") {
            checkUpdate();
          }
        };
        document.addEventListener("visibilitychange", onVisible);

        return () => {
          document.removeEventListener("visibilitychange", onVisible);
        };
      } catch {
        // Instalabilidade não deve quebrar o app se o SW falhar.
      }
    };

    let cleanup: (() => void) | undefined;
    void register().then((fn) => {
      cleanup = fn;
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
