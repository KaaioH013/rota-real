import { describe, expect, it } from "vitest";
import {
  SUPPORT_EMAIL,
  accountDeletionMailto,
  supportMailto,
} from "@/lib/support";
import { createErrorRef } from "@/lib/safe-log";

describe("support helpers", () => {
  it("usa o canal oficial único", () => {
    expect(SUPPORT_EMAIL).toBe("suporte@csaanalytics.com.br");
    expect(supportMailto()).toBe(`mailto:${SUPPORT_EMAIL}`);
  });

  it("pré-preenche solicitação de exclusão sem apagar nada", () => {
    const href = accountDeletionMailto();
    expect(href.startsWith(`mailto:${SUPPORT_EMAIL}?`)).toBe(true);
    expect(href).toContain("exclus");
    expect(href).toContain("cadastrado");
  });
});

describe("safe-log", () => {
  it("gera referência opaca sem PII", () => {
    const ref = createErrorRef();
    expect(ref.startsWith("rr-")).toBe(true);
    expect(ref).not.toMatch(/@/);
  });
});
