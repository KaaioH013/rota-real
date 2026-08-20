import { expect, test } from "@playwright/test";

/**
 * Recuperação de senha: só rotas/callback nesta fase.
 * Sem caixa de e-mail / SMTP.
 */
test.describe("Recuperação de senha (rotas)", () => {
  test("página nova senha existe", async ({ page }) => {
    await page.goto("/recuperar-senha/nova");
    // Sem token de recovery: formulário ou mensagem de sessão inválida — não 500
    await expect(page.locator("body")).toBeVisible();
    const status = page.url();
    expect(status).toMatch(/recuperar-senha/);
  });

  test("callback de auth responde", async ({ request }) => {
    const response = await request.get("/auth/callback");
    // Sem code: redirect/erro controlado, não 500 de infra
    expect(response.status()).toBeLessThan(500);
  });
});
