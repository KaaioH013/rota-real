import { describe, expect, it } from "vitest";
import { GENERIC_AUTH_ERROR, mapAuthError, RECOVERY_SESSION_REQUIRED } from "./messages";

describe("mapAuthError", () => {
  it("traduz credenciais inválidas", () => {
    expect(mapAuthError("Invalid login credentials")).toBe(
      "E-mail ou senha inválidos.",
    );
  });

  it("traduz e-mail não confirmado", () => {
    expect(mapAuthError("Email not confirmed")).toBe(
      "Confirme seu e-mail antes de entrar.",
    );
  });

  it("usa mensagem genérica quando o erro é desconhecido", () => {
    expect(mapAuthError("something exploded")).toBe(GENERIC_AUTH_ERROR);
    expect(mapAuthError(undefined)).toBe(GENERIC_AUTH_ERROR);
  });

  it("expõe texto estável para sessão de recovery ausente", () => {
    expect(RECOVERY_SESSION_REQUIRED).toContain("link de recuperação");
  });
});
