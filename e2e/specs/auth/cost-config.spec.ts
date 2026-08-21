import { expect, test } from "../../fixtures/base";
import { loginAs } from "../../helpers/auth";
import { getUserA, writeSkipReason } from "../../helpers/env";

const skip = writeSkipReason();
const userA = getUserA();

test.describe("Auth: custos estimados do veículo", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("abre configurador, salva e inicia jornada com snapshot", async ({
    page,
  }) => {
    await loginAs(page, userA!);
    await page.goto("/app/veiculos");
    await page.getByRole("link", { name: /custos estimados/i }).first().click();
    await expect(page.getByText(/melhore a precisão/i)).toBeVisible();
    await expect(page.getByText(/estimativas/i)).toBeVisible();

    await page.getByLabel(/como calcular/i).selectOption("manual_override");
    await page.getByLabel(/reserva estimada \(r\$\/km\)/i).fill("0,45");

    await page.getByLabel(/incluir depreciação estimada/i).check();
    await page.getByLabel(/valor atual estimado/i).fill("45000,00");
    await page.getByLabel(/valor esperado na revenda/i).fill("25000,00");
    await page.getByLabel(/km restantes até a troca/i).fill("100000");

    await page.getByLabel(/como tratar o seguro/i).selectOption("estimated");
    await page.getByLabel(/valor mensal estimado/i).fill("300,00");
    await page.getByLabel(/km mensais estimados no app/i).fill("2500");

    await page.getByRole("button", { name: /salvar custos estimados/i }).click();
    await expect(page.getByText(/custos estimados salvos/i)).toBeVisible({
      timeout: 20_000,
    });

    await page.goto("/app/jornada");
    await page.getByRole("checkbox", { name: "Uber" }).check();
    await page.getByRole("button", { name: /iniciar jornada/i }).click();
    await expect(page.getByText("Jornada em andamento")).toBeVisible({
      timeout: 20_000,
    });
    await page.getByLabel("Quilômetros rodados").fill("10");
    await page.getByRole("button", { name: /^encerrar$/i }).click();
    await page.waitForURL(/\/app\/historico\/[0-9a-f-]+/, { timeout: 20_000 });
    await expect(page.getByText(/operacional estimado/i)).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText(/custo estimado\/km/i)).toBeVisible();
    await expect(page.getByText(/^Estimado$/).first()).toBeVisible();
  });
});
