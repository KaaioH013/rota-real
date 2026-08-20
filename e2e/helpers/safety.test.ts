import { describe, expect, it } from "vitest";
import {
  assertE2EEnvironment,
  BLOCKED_APP_HOSTS,
  requireSafeE2EEnvironment,
} from "./safety";

describe("e2e safety — bloqueio de produção", () => {
  it("recusa hosts de produção conhecidos", () => {
    for (const host of BLOCKED_APP_HOSTS) {
      const result = assertE2EEnvironment({
        baseURL: `https://${host}`,
        allowWrites: false,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe("blocked_production_host");
        expect(result.message).not.toMatch(/eyJ|service_role|password/i);
      }
    }
  });

  it("aceita localhost sem writes", () => {
    const result = assertE2EEnvironment({
      baseURL: "http://127.0.0.1:3000",
      allowWrites: false,
    });
    expect(result).toEqual({
      ok: true,
      baseURL: "http://127.0.0.1:3000",
      writesEnabled: false,
    });
  });

  it("exige E2E_ALLOW_WRITES=true e Supabase de staging para escrita", () => {
    const missing = assertE2EEnvironment({
      baseURL: "http://127.0.0.1:3000",
      allowWrites: "true",
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.code).toBe("writes_require_staging_supabase");
    }

    const prodSupabase = assertE2EEnvironment({
      baseURL: "http://127.0.0.1:3000",
      allowWrites: true,
      supabaseUrl: "https://wbiynisxnevcajrevjzu.supabase.co",
    });
    expect(prodSupabase.ok).toBe(false);
    if (!prodSupabase.ok) {
      expect(prodSupabase.code).toBe("blocked_production_supabase");
    }

    const staging = assertE2EEnvironment({
      baseURL: "https://rota-real-staging.example.com",
      allowWrites: "true",
      supabaseUrl: "https://abcdstaging.supabase.co",
    });
    expect(staging.ok).toBe(true);
  });

  it("requireSafeE2EEnvironment lança sem expor secrets", () => {
    expect(() =>
      requireSafeE2EEnvironment({
        baseURL: "https://rotareal.csaanalytics.com.br",
        allowWrites: "true",
        supabaseUrl: "https://secret-should-not-appear.example",
      }),
    ).toThrow(/blocked_production_host|produção/);
  });
});
