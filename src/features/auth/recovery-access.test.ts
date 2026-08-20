import { describe, expect, it } from "vitest";
import { canUpdatePasswordWithRecovery } from "./callback";

describe("canUpdatePasswordWithRecovery", () => {
  it("nega troca quando há só cookie auxiliar, sem AMR recovery", () => {
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: false,
        hasRecoveryCookie: true,
      }),
    ).toBe(false);
  });

  it("nega sessão autenticada comum sem recovery", () => {
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: false,
        hasRecoveryCookie: false,
      }),
    ).toBe(false);
  });

  it("permite com AMR recovery válido mesmo sem cookie", () => {
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: true,
        hasRecoveryCookie: false,
      }),
    ).toBe(true);
  });

  it("permite com AMR recovery e cookie complementar", () => {
    expect(
      canUpdatePasswordWithRecovery({
        hasRecoveryAmr: true,
        hasRecoveryCookie: true,
      }),
    ).toBe(true);
  });
});
