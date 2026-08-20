import { describe, expect, it } from "vitest";
import {
  authEmailRedirectTo,
  canUpdatePasswordWithRecovery,
  claimsHaveRecoveryAmr,
  isAllowedAuthCallbackNext,
  PASSWORD_RECOVERY_PATH,
  resolveAuthCallbackNext,
} from "./callback";

describe("callback de autenticação", () => {
  it("só aceita destinos internos permitidos", () => {
    expect(isAllowedAuthCallbackNext("/app")).toBe(true);
    expect(isAllowedAuthCallbackNext("/app/historico")).toBe(true);
    expect(isAllowedAuthCallbackNext(PASSWORD_RECOVERY_PATH)).toBe(true);
    expect(isAllowedAuthCallbackNext("/onboarding")).toBe(true);
    expect(isAllowedAuthCallbackNext("/conta")).toBe(true);
    expect(isAllowedAuthCallbackNext("//evil.example")).toBe(false);
    expect(isAllowedAuthCallbackNext("/entrar")).toBe(false);
    expect(isAllowedAuthCallbackNext("https://evil.example")).toBe(false);
    expect(isAllowedAuthCallbackNext("/app/../entrar")).toBe(false);
  });

  it("cai em /app quando next é inválido", () => {
    expect(resolveAuthCallbackNext(null)).toBe("/app");
    expect(resolveAuthCallbackNext("/entrar")).toBe("/app");
    expect(resolveAuthCallbackNext(PASSWORD_RECOVERY_PATH)).toBe(
      PASSWORD_RECOVERY_PATH,
    );
  });

  it("monta redirectTo de recuperação sem usar a raiz do site", () => {
    expect(
      authEmailRedirectTo(
        "https://rotareal.csaanalytics.com.br",
        PASSWORD_RECOVERY_PATH,
      ),
    ).toBe(
      "https://rotareal.csaanalytics.com.br/auth/callback?next=/recuperar-senha/nova",
    );
  });

  it("reconhece AMR de recovery", () => {
    expect(claimsHaveRecoveryAmr({ amr: ["recovery"] })).toBe(true);
    expect(
      claimsHaveRecoveryAmr({
        amr: [{ method: "recovery", timestamp: 1 }],
      }),
    ).toBe(true);
    expect(claimsHaveRecoveryAmr({ amr: ["password"] })).toBe(false);
    expect(claimsHaveRecoveryAmr(null)).toBe(false);
  });

  it("exige AMR recovery para autorizar troca de senha", () => {
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: false,
        hasRecoveryCookie: true,
      }),
    ).toBe(false);
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: true,
        hasRecoveryCookie: false,
      }),
    ).toBe(true);
  });
});
