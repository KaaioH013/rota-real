import { describe, expect, it } from "vitest";
import { loginAction, signupAction } from "./actions";
import { SUPABASE_NOT_CONFIGURED } from "./messages";
import { idleAuthState } from "./state";

describe("loginAction", () => {
  it("devolve erros de validação", async () => {
    const formData = new FormData();
    formData.set("email", "invalido");
    formData.set("password", "123");

    const result = await loginAction(idleAuthState, formData);

    expect(result.status).toBe("error");
    expect(result.fieldErrors?.email).toBe("Informe um e-mail válido.");
    expect(result.fieldErrors?.password).toBe(
      "A senha deve ter pelo menos 8 caracteres.",
    );
  });

  it("não tenta autenticar sem variáveis de ambiente", async () => {
    const formData = new FormData();
    formData.set("email", "motorista@example.com");
    formData.set("password", "senha1234");

    const result = await loginAction(idleAuthState, formData);

    expect(result.status).toBe("error");
    expect(result.message).toBe(SUPABASE_NOT_CONFIGURED);
  });
});

describe("signupAction", () => {
  it("não tenta cadastrar sem variáveis de ambiente", async () => {
    const formData = new FormData();
    formData.set("fullName", "Ana Motorista");
    formData.set("email", "ana@example.com");
    formData.set("password", "senha1234");

    const result = await signupAction(idleAuthState, formData);

    expect(result.status).toBe("error");
    expect(result.message).toBe(SUPABASE_NOT_CONFIGURED);
  });
});
