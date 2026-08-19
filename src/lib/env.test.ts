import { describe, expect, it } from "vitest";
import {
  getSiteUrl,
  isDisallowedBrowserKey,
  isSupabaseConfigured,
  readPublicSupabaseConfig,
  SITE_URL_REQUIRED,
} from "./env";

function serviceRoleJwt(): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ role: "service_role" }),
  ).toString("base64url");
  return `${header}.${payload}.sig`;
}

describe("readPublicSupabaseConfig", () => {
  it("retorna null quando as variáveis públicas estão vazias", () => {
    expect(
      readPublicSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      }),
    ).toBeNull();
  });

  it("prefere a chave publishable", () => {
    expect(
      readPublicSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-legacy-key",
      }),
    ).toEqual({
      url: "https://example.supabase.co",
      publicKey: "sb_publishable_test",
    });
  });

  it("aceita a chave anon apenas como fallback", () => {
    expect(
      readPublicSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-legacy-key",
      }),
    ).toEqual({
      url: "https://example.supabase.co",
      publicKey: "anon-legacy-key",
    });
  });

  it("rejeita URL inválida", () => {
    expect(
      readPublicSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
      }),
    ).toBeNull();
  });

  it("recusa secret e service_role no browser", () => {
    expect(isDisallowedBrowserKey("sb_secret_abc")).toBe(true);
    expect(isDisallowedBrowserKey(serviceRoleJwt())).toBe(true);
    expect(
      readPublicSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_abc",
      }),
    ).toBeNull();
  });

  it("isSupabaseConfigured reflete a presença da configuração", () => {
    expect(isSupabaseConfigured({})).toBe(false);
  });
});

describe("getSiteUrl", () => {
  it("usa localhost quando não há site url em desenvolvimento", () => {
    expect(getSiteUrl({})).toBe("http://localhost:3000");
  });

  it("usa NEXT_PUBLIC_SITE_URL e ignora VERCEL_URL", () => {
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://rotareal.csaanalytics.com.br/",
        VERCEL_URL: "rota-real-abc-kaaioh013s-projects.vercel.app",
        VERCEL_ENV: "production",
      }),
    ).toBe("https://rotareal.csaanalytics.com.br");
  });

  it("recusa fallback silencioso em produção/preview sem URL explícita", () => {
    expect(() =>
      getSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_URL: "rota-real-abc-kaaioh013s-projects.vercel.app",
      }),
    ).toThrow(SITE_URL_REQUIRED);

    expect(() =>
      getSiteUrl({
        VERCEL_ENV: "preview",
        VERCEL_URL: "rota-real-abc-kaaioh013s-projects.vercel.app",
      }),
    ).toThrow(SITE_URL_REQUIRED);
  });
});
