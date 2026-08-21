import { defineConfig } from "@playwright/test";
import {
  readE2EEnvFromProcess,
  requireSafeE2EEnvironment,
} from "./e2e/helpers/safety";

/**
 * Falha ANTES de abrir o navegador se a URL/ambiente for inseguro.
 * Nunca aponta para produção.
 */
const safety = requireSafeE2EEnvironment(readE2EEnvFromProcess());
const isCI = Boolean(process.env.CI);
const writes = safety.writesEnabled;
const port = new URL(safety.baseURL).port || "3000";

export default defineConfig({
  testDir: "./e2e/specs",
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 12_000 },
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: safety.baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: "mobile-360",
      testMatch: /(?:public\/|auth\/responsive)/,
      use: {
        browserName: "chromium",
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
      },
    },
    {
      name: "mobile-390",
      testMatch: /(?:public\/|auth\/responsive)/,
      use: {
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
      },
    },
    {
      name: "desktop-1440",
      testMatch: /(?:public\/|auth\/)/,
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: process.env.E2E_SKIP_WEBSERVER
    ? undefined
    : {
        command: `npx next start -H 127.0.0.1 -p ${port}`,
        url: safety.baseURL,
        reuseExistingServer: writes ? false : !isCI,
        timeout: 120_000,
        env: writes
          ? {
              ...Object.fromEntries(
                Object.entries(process.env).filter(
                  ([key, value]) =>
                    Boolean(value) &&
                    key !== "E2E_SUPABASE_SERVICE_ROLE_KEY" &&
                    !key.toLowerCase().includes("service_role"),
                ),
              ),
              NEXT_PUBLIC_SUPABASE_URL: process.env.E2E_SUPABASE_URL,
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
                process.env.E2E_SUPABASE_PUBLISHABLE_KEY,
              NEXT_PUBLIC_SUPABASE_ANON_KEY:
                process.env.E2E_SUPABASE_PUBLISHABLE_KEY,
              NEXT_PUBLIC_SITE_URL: safety.baseURL,
            }
          : undefined,
      },
});
