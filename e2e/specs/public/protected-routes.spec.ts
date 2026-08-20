import { expect, test } from "@playwright/test";

test.describe("Rotas protegidas (sem sessão)", () => {
  for (const path of ["/app", "/app/jornada", "/conta", "/app/veiculos"] as const) {
    test(`redireciona ${path} para auth`, async ({ page }) => {
      await page.goto(path);
      await page.waitForURL(/\/(entrar|cadastro|onboarding)/);
      expect(page.url()).toMatch(/\/(entrar|cadastro|onboarding)/);
    });
  }
});
