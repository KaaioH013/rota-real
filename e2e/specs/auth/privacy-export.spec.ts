import { expect, test } from "../../fixtures/base";
import { loginAs, logoutFromAccount } from "../../helpers/auth";
import { getUserA, getUserB, writeSkipReason } from "../../helpers/env";

test.describe.configure({ mode: "serial" });

const skip = writeSkipReason();
const userA = getUserA();
const userB = getUserB();

test.describe("Auth: privacidade, export e seguro estruturado", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("Conta: export JSON próprio e solicitação de exclusão sem apagar", async ({
    page,
  }) => {
    await loginAs(page, userA!);
    await page.goto("/conta");
    await expect(
      page.getByRole("heading", { name: /seus dados e privacidade/i }),
    ).toBeVisible();

    const deleteLink = page.getByRole("link", {
      name: /solicitar exclusão da conta/i,
    });
    await expect(deleteLink).toBeVisible();
    const href = await deleteLink.getAttribute("href");
    expect(href).toMatch(/^mailto:suporte@csaanalytics\.com\.br/i);
    expect(href).toMatch(/exclus/i);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: /baixar meus dados/i }).click(),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();
    const { readFileSync } = await import("node:fs");
    const raw = readFileSync(path!, "utf8");
    const data = JSON.parse(raw) as {
      account?: { user_id?: string; email?: string };
      revenues?: Array<{ status?: string }>;
      expenses?: Array<{ status?: string; category?: string }>;
      vehicles?: unknown[];
    };
    expect(data.account?.user_id).toBeTruthy();
    expect(data.account?.email).toMatch(/@/);
    expect(Array.isArray(data.vehicles)).toBe(true);
    expect(Array.isArray(data.revenues)).toBe(true);
    expect(Array.isArray(data.expenses)).toBe(true);

    for (const row of [...(data.revenues ?? []), ...(data.expenses ?? [])]) {
      expect(["active", "archived"]).toContain(row.status);
    }
  });

  test("export de B não inclui dados de A", async ({ page }) => {
    test.skip(!userB, "Usuário B ausente.");
    await loginAs(page, userA!);
    await page.goto("/app/veiculos");
    const nameA = await page
      .locator("p.font-semibold")
      .first()
      .innerText()
      .catch(() => "");

    await logoutFromAccount(page);
    await loginAs(page, userB!);
    await page.goto("/conta");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: /baixar meus dados/i }).click(),
    ]);
    const path = await download.path();
    const { readFileSync } = await import("node:fs");
    const raw = readFileSync(path!, "utf8");
    const data = JSON.parse(raw) as {
      account?: { email?: string };
      vehicles?: Array<{ name?: string }>;
    };
    expect(data.account?.email).not.toBe(userA!.email);
    if (nameA) {
      expect(JSON.stringify(data.vehicles ?? [])).not.toContain(nameA);
    }
  });

  test("despesa categoria Seguro gera alerta; texto em notas não", async ({
    page,
  }) => {
    await loginAs(page, userA!);
    await page.goto("/app/veiculos");
    await page.getByRole("link", { name: /custos estimados/i }).first().click();
    await page.getByLabel(/como tratar o seguro/i).selectOption("estimated");
    await page.getByLabel(/valor mensal estimado/i).fill("300,00");
    await page.getByLabel(/km mensais estimados no app/i).fill("2500");
    await page.getByRole("button", { name: /salvar custos estimados/i }).click();
    await expect(page.getByText(/custos estimados salvos/i)).toBeVisible({
      timeout: 20_000,
    });

    await page.goto("/app/jornada");
    if (await page.getByText(/jornada pausada/i).first().isVisible().catch(() => false)) {
      await page.getByRole("button", { name: /^retomar$/i }).click();
      await expect(
        page.getByRole("heading", { name: /jornada em andamento/i }),
      ).toBeVisible({ timeout: 15_000 });
    }
    if (await page.getByText(/jornada em andamento/i).first().isVisible().catch(() => false)) {
      await page.getByLabel(/quilômetros/i).first().fill("5");
      await page.getByRole("button", { name: /^encerrar$/i }).click();
      await page.waitForURL(/\/app\/historico\//, { timeout: 20_000 });
      await page.goto("/app/jornada");
    }

    await page.getByRole("checkbox", { name: "Uber" }).check();
    await page.getByRole("button", { name: /iniciar jornada/i }).click();
    await expect(page.getByText(/jornada em andamento/i)).toBeVisible({
      timeout: 20_000,
    });

    await page.goto("/app/lancar");
    const expense = page.locator("form").filter({ hasText: "Outras despesas" });
    await expense.getByLabel("Categoria").selectOption({ label: "Seguro" });
    await expense.getByLabel("Valor (R$)").fill("50,00");
    await expense.getByText("Jornada, veículo e quando").click();
    await expense.getByLabel("Observações").fill("texto com seguro não classifica");
    await expense.getByRole("button", { name: /salvar despesa/i }).click();
    await expect(page.getByText(/despesa salva/i)).toBeVisible({
      timeout: 15_000,
    });

    await page.goto("/app/jornada");
    await page.getByLabel(/quilômetros/i).first().fill("40");
    await page.getByRole("button", { name: /^encerrar$/i }).click();
    await page.waitForURL(/\/app\/historico\//, { timeout: 20_000 });

    await page.goto("/app");
    await expect(
      page.getByText(/categoria Seguro|contando duas vezes/i),
    ).toBeVisible({ timeout: 15_000 });
  });
});
