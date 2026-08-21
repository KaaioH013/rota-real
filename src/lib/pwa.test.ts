import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  isCacheableStaticAsset,
  PWA_CACHE_NAME,
  PWA_OFFLINE_PATH,
  shouldBypassServiceWorkerCache,
} from "@/lib/pwa-cache-policy";
import { shouldRegisterServiceWorker } from "@/lib/pwa-register";

const root = join(process.cwd());

describe("PWA manifest", () => {
  const manifest = JSON.parse(
    readFileSync(join(root, "public/manifest.webmanifest"), "utf8"),
  ) as Record<string, unknown>;

  it("tem campos e ícones esperados", () => {
    expect(manifest.name).toBe("Rota Real");
    expect(manifest.short_name).toBe("Rota Real");
    expect(manifest.start_url).toBe("/app");
    expect(manifest.scope).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.lang).toBe("pt-BR");
    expect(manifest.theme_color).toBe("#00875A");
    expect(manifest.background_color).toBe("#F7FBF9");
    expect(manifest.orientation).toBe("portrait-primary");

    const icons = manifest.icons as Array<{
      src: string;
      sizes: string;
      purpose?: string;
    }>;
    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: "/brand/icon-192.png",
          sizes: "192x192",
        }),
        expect.objectContaining({
          src: "/brand/icon-512.png",
          sizes: "512x512",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "/brand/icon-512-maskable.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ]),
    );
  });

  it("arquivos de ícone existem", () => {
    const files = [
      "public/brand/icon-192.png",
      "public/brand/icon-512.png",
      "public/brand/icon-512-maskable.png",
      "public/brand/apple-touch-icon.png",
      "public/favicon.png",
    ];
    for (const file of files) {
      expect(() => readFileSync(join(root, file))).not.toThrow();
    }
  });
});

describe("política de cache do service worker", () => {
  it("bloqueia rotas autenticadas, auth e callbacks", () => {
    expect(shouldBypassServiceWorkerCache("/app")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/app/jornada")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/api/anything")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/auth/callback")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/conta")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/entrar")).toBe(true);
    expect(shouldBypassServiceWorkerCache("/onboarding")).toBe(true);
  });

  it("permite cache só de assets estáticos versionados e marca", () => {
    expect(isCacheableStaticAsset("/_next/static/chunks/app.js")).toBe(true);
    expect(isCacheableStaticAsset("/brand/icon-192.png")).toBe(true);
    expect(isCacheableStaticAsset("/manifest.webmanifest")).toBe(true);
    expect(isCacheableStaticAsset("/app")).toBe(false);
    expect(isCacheableStaticAsset("/app/relatorio/csv")).toBe(false);
  });

  it("fallback offline não usa conteúdo de sessão", () => {
    expect(PWA_OFFLINE_PATH).toBe("/offline");
    const offlinePage = readFileSync(
      join(root, "src/app/offline/page.tsx"),
      "utf8",
    );
    expect(offlinePage).toContain("Sem conexão");
    expect(offlinePage).toContain("não são salvos offline");
    expect(offlinePage).not.toMatch(/faturamento|lucro|R\$/i);
  });
});

describe("metadata do App Router", () => {
  it("configura manifest, theme e ícones apple", () => {
    const layout = readFileSync(join(root, "src/app/layout.tsx"), "utf8");
    expect(layout).toContain('manifest: "/manifest.webmanifest"');
    expect(layout).toContain("themeColor:");
    expect(layout).toContain('color: "#007a52"');
    expect(layout).toContain('color: "#0f1916"');
    expect(layout).toContain('colorScheme: "light dark"');
    expect(layout).toContain("appleWebApp:");
    expect(layout).toContain("/brand/apple-touch-icon.png");
    expect(layout).toContain('viewportFit: "cover"');
    expect(layout).toContain("PwaRegister");
    expect(layout).toContain("ThemeProvider");
    expect(layout).toContain("rota-real-theme-bootstrap");
  });
});

describe("registro do service worker", () => {
  it("só registra em produção", () => {
    expect(shouldRegisterServiceWorker("production")).toBe(true);
    expect(shouldRegisterServiceWorker("development")).toBe(false);
    expect(shouldRegisterServiceWorker("test")).toBe(false);
  });
});

describe("service worker fonte", () => {
  const sw = readFileSync(join(root, "public/sw.js"), "utf8");

  it("não chama skipWaiting no install e não cacheia /app", () => {
    expect(sw).toContain(PWA_CACHE_NAME);
    expect(sw).toContain('"/app"');
    expect(sw).toContain("navigate");
    expect(sw).toContain(PWA_OFFLINE_PATH);
    expect(sw).not.toMatch(/skipWaiting\(\)\s*;\s*\n\s*\}\);?\s*$/m);
    expect(sw).toMatch(/Não chama skipWaiting/);
  });
});
