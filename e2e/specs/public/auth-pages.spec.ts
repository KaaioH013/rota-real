import { expect, test } from "@playwright/test";

test.describe("Páginas de auth (sem escrita)", () => {
  test("login renderiza formulário", async ({ page }) => {
    await page.goto("/entrar");
    await expect(page.getByRole("heading", { name: /entrar/i })).toBeVisible();
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test("cadastro renderiza formulário", async ({ page }) => {
    await page.goto("/cadastro");
    await expect(
      page.getByRole("heading", { name: /criar conta|cadastro|cadastrar/i }),
    ).toBeVisible();
  });

  test("recuperar senha renderiza formulário", async ({ page }) => {
    await page.goto("/recuperar-senha");
    await expect(
      page.getByRole("heading", { name: /recuperar|senha/i }),
    ).toBeVisible();
  });
});
