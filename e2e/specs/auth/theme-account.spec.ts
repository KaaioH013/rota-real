import { expect, test } from "../../fixtures/base";
import { loginAs } from "../../helpers/auth";
import { getUserA, writeSkipReason } from "../../helpers/env";
import { THEME_STORAGE_KEY } from "../../../src/features/theme/theme";

const skip = writeSkipReason();
const userA = getUserA();

test.describe("Auth: aparência na Conta", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("troca tema Escuro/Claro e persiste no storage", async ({ page }) => {
    await loginAs(page, userA!);
    await page.goto("/conta");
    await expect(page.getByRole("heading", { name: "Aparência" })).toBeVisible();

    await page.getByRole("radio", { name: /^Escuro/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect
      .poll(async () => page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY))
      .toBe("dark");

    await page.getByRole("radio", { name: /^Claro/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect
      .poll(async () => page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY))
      .toBe("light");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("radio", { name: /^Claro/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});
