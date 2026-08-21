import { expect, test } from "../../fixtures/base";
import { loginAs } from "../../helpers/auth";
import { getUserA, writeSkipReason } from "../../helpers/env";

const skip = writeSkipReason();
const userA = getUserA();

test.describe("Auth: lucro visível no primeiro fold", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("lucro líquido aparece sem scroll no viewport", async ({ page }) => {
    await loginAs(page, userA!);
    await page.goto("/app");
    const lucro = page.getByRole("link", {
      name: /lucro líquido.*abrir composição do lucro/i,
    });
    await expect(lucro).toBeVisible();
    const box = await lucro.boundingBox();
    const viewport = page.viewportSize();
    expect(box).toBeTruthy();
    expect(viewport).toBeTruthy();
    expect(box!.y + Math.min(box!.height, 40)).toBeLessThan(viewport!.height);
  });
});
