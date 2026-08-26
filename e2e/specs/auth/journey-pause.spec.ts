import { expect, test } from "../../fixtures/base";
import { loginAs } from "../../helpers/auth";
import { getUserA, writeSkipReason } from "../../helpers/env";

const skip = writeSkipReason();
const userA = getUserA();

test.describe("Auth: pausar e retomar jornada", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("pausar congela status e retomar volta ao andamento", async ({
    page,
  }) => {
    await loginAs(page, userA!);
    await page.goto("/app/jornada");

    if (await page.getByText(/jornada em andamento|jornada pausada/i).isVisible().catch(() => false)) {
      // já aberta
    } else {
      await page.getByRole("checkbox", { name: "Uber" }).check();
      await page.getByRole("button", { name: /iniciar jornada/i }).click();
      await expect(page.getByText(/jornada em andamento/i)).toBeVisible({
        timeout: 20_000,
      });
    }

    await page.getByRole("button", { name: /^pausar$/i }).click();
    await expect(
      page.getByRole("heading", { name: /jornada pausada/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/^pausada$/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^retomar$/i })).toBeVisible();

    await page.getByRole("button", { name: /^retomar$/i }).click();
    await expect(
      page.getByRole("heading", { name: /jornada em andamento/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: /^pausar$/i })).toBeVisible();

    // deixa jornada encerrada para não travar outros specs serial
    await page.getByLabel(/quilômetros/i).first().fill("1");
    await page.getByRole("button", { name: /^encerrar$/i }).click();
    await page.waitForURL(/\/app\/historico\//, { timeout: 20_000 });
  });
});
