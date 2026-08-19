import { describe, expect, it } from "vitest";
import { buildSecurityHeaders, contentSecurityPolicy } from "./security-headers";

describe("security headers", () => {
  it("restringe CSP ao app e ao origin do Supabase", () => {
    const csp = contentSecurityPolicy({
      supabaseUrl: "https://wbiynisxnevcajrevjzu.supabase.co",
    });

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("https://wbiynisxnevcajrevjzu.supabase.co");
    expect(csp).toContain("wss://wbiynisxnevcajrevjzu.supabase.co");
    expect(csp).not.toContain("*");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("só envia HSTS em produção HTTPS", () => {
    const local = buildSecurityHeaders({ productionHttps: false });
    const prod = buildSecurityHeaders({ productionHttps: true });

    expect(local.some((header) => header.key === "Strict-Transport-Security")).toBe(
      false,
    );
    expect(
      prod.find((header) => header.key === "Strict-Transport-Security")?.value,
    ).toBe("max-age=31536000");
    expect(prod.some((header) => header.value.includes("includeSubDomains"))).toBe(
      false,
    );
  });
});
