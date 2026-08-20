import { expect, test } from "@playwright/test";

test.describe("Landing pública", () => {
  test("exibe marca e CTAs sem exigir login", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: /rota real/i }).or(page.getByText(/rota real/i).first())).toBeVisible();
    await expect(
      page.getByRole("link", { name: /entrar|começar|criar conta|cadastro/i }).first(),
    ).toBeVisible();
  });
});
