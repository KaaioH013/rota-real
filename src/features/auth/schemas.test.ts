import { describe, expect, it } from "vitest";
import {
  fieldErrorsFromZod,
  loginSchema,
  recoverSchema,
  signupSchema,
  updatePasswordSchema,
} from "./schemas";

describe("loginSchema", () => {
  it("aceita e-mail e senha válidos", () => {
    expect(
      loginSchema.parse({
        email: "motorista@example.com",
        password: "senha1234",
      }),
    ).toEqual({
      email: "motorista@example.com",
      password: "senha1234",
    });
  });

  it("rejeita e-mail inválido e senha curta", () => {
    const result = loginSchema.safeParse({
      email: "nao-e-email",
      password: "123",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrorsFromZod(result.error);
      expect(errors.email).toBe("Informe um e-mail válido.");
      expect(errors.password).toBe("A senha deve ter pelo menos 8 caracteres.");
    }
  });
});

describe("signupSchema", () => {
  it("exige nome", () => {
    const result = signupSchema.safeParse({
      fullName: "A",
      email: "motorista@example.com",
      password: "senha1234",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsFromZod(result.error).fullName).toBe(
        "Informe seu nome.",
      );
    }
  });
});

describe("recoverSchema", () => {
  it("rejeita e-mail vazio", () => {
    const result = recoverSchema.safeParse({ email: "" });
    expect(result.success).toBe(false);
  });
});

describe("updatePasswordSchema", () => {
  it("rejeita senhas diferentes", () => {
    const result = updatePasswordSchema.safeParse({
      password: "senha1234",
      confirmPassword: "outra1234",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsFromZod(result.error).confirmPassword).toBe(
        "As senhas não coincidem.",
      );
    }
  });
});
