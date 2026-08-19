import { describe, expect, it } from "vitest";
import {
  isGuestOnlyPath,
  isProtectedPath,
  resolveAuthRedirect,
} from "./routes";

describe("rotas de autenticação", () => {
  it("protege a área logada e a conta", () => {
    expect(isProtectedPath("/app")).toBe(true);
    expect(isProtectedPath("/conta")).toBe(true);
    expect(isProtectedPath("/onboarding")).toBe(true);
    expect(isProtectedPath("/entrar")).toBe(false);
  });

  it("trata telas de entrada como exclusivas de visitante", () => {
    expect(isGuestOnlyPath("/entrar")).toBe(true);
    expect(isGuestOnlyPath("/cadastro")).toBe(true);
    expect(isGuestOnlyPath("/recuperar-senha")).toBe(true);
    expect(isGuestOnlyPath("/recuperar-senha/nova")).toBe(false);
  });

  it("redireciona visitante longe das rotas protegidas", () => {
    expect(resolveAuthRedirect("/app", false)).toBe("/entrar");
    expect(resolveAuthRedirect("/conta", false)).toBe("/entrar");
  });

  it("redireciona usuário autenticado para fora do login", () => {
    expect(resolveAuthRedirect("/entrar", true)).toBe("/app");
    expect(resolveAuthRedirect("/recuperar-senha/nova", true)).toBeNull();
    expect(resolveAuthRedirect("/auth/callback", false)).toBeNull();
  });
});
