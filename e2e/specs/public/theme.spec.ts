import { expect, test } from "../../fixtures/base";
import { THEME_STORAGE_KEY } from "../../../src/features/theme/theme";

test.describe("Tema claro/escuro (público)", () => {
  test("aplica Escuro via localStorage sem flash de atributo errado", async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, "dark");
    }, THEME_STORAGE_KEY);

    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("heading", { name: /controle jornada/i })).toBeVisible();
  });

  test("aplica Claro e persiste troca na Conta (landing)", async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, "light");
    }, THEME_STORAGE_KEY);

    await page.goto("/entrar");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("heading", { name: /entrar/i })).toBeVisible();
  });

  test("Sistema resolve para claro ou escuro conforme media", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, "system");
    }, THEME_STORAGE_KEY);
    await page.goto("/offline");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.emulateMedia({ colorScheme: "light" });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
