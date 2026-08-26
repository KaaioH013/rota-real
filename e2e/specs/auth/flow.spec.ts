import { expect, test } from "../../fixtures/base";
import {
  completeOnboarding,
  loginAs,
  logoutFromAccount,
} from "../../helpers/auth";
import { getUserA, getUserB, getUserC, writeSkipReason } from "../../helpers/env";
import { qaNote, qaVehicleName } from "../../helpers/data";

test.describe.configure({ mode: "serial" });

const skip = writeSkipReason();
const userA = getUserA();
const userB = getUserB();
const userC = getUserC();

let journeyIdA = "";
let vehiclePathA = "";
const revenueNote = qaNote();
const expenseNote = qaNote();
const extraVehicle = qaVehicleName();

test.describe("Auth: login, jornada, lançamentos, dashboard, CSV", () => {
  test.beforeEach(() => {
    test.skip(!userA || Boolean(skip), skip || "Usuário A ausente.");
  });

  test("login e logout pela UI", async ({ page }) => {
    await loginAs(page, userA!);
    await expect(page).toHaveURL(/\/app(\/|$|\?)/);
    await logoutFromAccount(page);
    await page.goto("/app");
    await page.waitForURL(/\/entrar/);
  });

  test("rotas protegidas exigem sessão", async ({ page }) => {
    await page.goto("/app");
    await page.waitForURL(/\/entrar/);
    await loginAs(page, userA!);
    await page.goto("/app");
    await expect(page).toHaveURL(/\/app(\/|$|\?)/);
  });

  test("jornada Uber+99, receitas, despesa geral e encerramento", async ({
    page,
  }) => {
    await loginAs(page, userA!);
    await page.goto("/app/jornada");
    await page.getByRole("checkbox", { name: "Uber" }).check();
    await page.getByRole("checkbox", { name: "99" }).check();
    await page.getByRole("button", { name: /iniciar jornada/i }).click();
    await expect(page.getByText("Jornada em andamento")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Uber")).toBeVisible();
    await expect(page.getByText("99")).toBeVisible();

    await page.goto("/app/lancar");
    const revenue = page.locator("form").filter({ hasText: "Faturamento" });
    await revenue.getByLabel("Aplicativo").selectOption({ label: "Uber" });
    await revenue.getByLabel("Valor (R$)").fill("150,00");
    await revenue.getByText("Quando e observações").click();
    await revenue.getByLabel("Observações").fill(revenueNote);
    await revenue.getByRole("button", { name: /salvar faturamento/i }).click();
    await expect(page.getByText(/faturamento salvo/i)).toBeVisible();

    await revenue.getByLabel("Aplicativo").selectOption({ label: "99" });
    await revenue.getByLabel("Valor (R$)").fill("80,00");
    await revenue.getByRole("button", { name: /salvar faturamento/i }).click();
    await expect(page.getByText(/faturamento salvo/i)).toBeVisible();

    const expense = page.locator("form").filter({ hasText: "Outras despesas" });
    await expense.getByLabel("Valor (R$)").fill("25,00");
    await expense.getByLabel("Aplicativo (opcional)").selectOption({
      label: "Custo geral (não ratear)",
    });
    await expense.getByText("Jornada, veículo e quando").click();
    await expense.getByLabel("Observações").fill(expenseNote);
    await expense.getByRole("button", { name: /salvar despesa/i }).click();
    await expect(page.getByText(/despesa salva/i)).toBeVisible();

    await page.goto("/app/jornada");
    await page.getByLabel("Quilômetros rodados").fill("42");
    await page.getByRole("button", { name: /^encerrar$/i }).click();
    await page.waitForURL(/\/app\/historico\/[0-9a-f-]+/, { timeout: 20_000 });
    journeyIdA = page.url().split("/historico/")[1]?.split("?")[0] ?? "";
    expect(journeyIdA).toMatch(/^[0-9a-f-]{36}$/i);
    await expect(page.getByText(/Uber · 99/)).toBeVisible();
  });

  test("dashboard, filtros, drill-down e CSV", async ({ page }) => {
    await loginAs(page, userA!);
    await page.goto("/app");
    const lucro = page.getByRole("link", {
      name: /lucro líquido.*abrir composição do lucro/i,
    });
    await expect(lucro).toBeVisible();
    const box = await lucro.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.y).toBeLessThan(800);

    await page.getByRole("link", { name: /^7 dias$/i }).click();
    await expect(page).toHaveURL(/period=7d/);
    await expect(
      page.getByRole("link", { name: /lucro líquido/i }).first(),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /lucro líquido.*abrir composição do lucro/i })
      .click();
    await expect(page).toHaveURL(/\/app\/detalhe/);
    await expect(
      page.getByText("Lucro = faturamento − despesas − manutenção"),
    ).toBeVisible();

    await page.goto("/app/relatorio");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: /baixar csv/i }).click(),
    ]);
    const csvPath = await download.path();
    expect(csvPath).toBeTruthy();
    const { readFileSync } = await import("node:fs");
    const csv = readFileSync(csvPath!, "utf8");
    expect(csv).toContain(revenueNote);
    expect(csv).toContain(expenseNote);
    expect(csv).toMatch(/receita/i);
    expect(csv).toMatch(/despesa/i);
  });

  test("soft-delete tira receita e despesa do CSV", async ({ page }) => {
    await loginAs(page, userA!);
    expect(journeyIdA).toBeTruthy();
    await page.goto(`/app/historico/${journeyIdA}`);
    const archiveLocator = page.getByRole("button", {
      name: /arquivar lançamento/i,
    });
    await expect(archiveLocator.first()).toBeVisible();
    while ((await archiveLocator.count()) > 0) {
      const remaining = await archiveLocator.count();
      await archiveLocator.first().click();
      await page.locator('button[aria-label="Confirmar arquivamento"]').first().click();
      await expect(archiveLocator).toHaveCount(remaining - 1, { timeout: 20_000 });
    }

    await page.goto("/app/relatorio");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: /baixar csv/i }).click(),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();
    const { readFileSync } = await import("node:fs");
    const csv = readFileSync(path!, "utf8");
    expect(csv).not.toContain(revenueNote);
    expect(csv).not.toContain(expenseNote);
  });

  test("arquivar jornada some do histórico", async ({ page }) => {
    await loginAs(page, userA!);
    expect(journeyIdA).toBeTruthy();
    await page.goto(`/app/historico/${journeyIdA}`);
    await page.getByRole("button", { name: /arquivar jornada/i }).click();
    await page
      .getByRole("button", { name: /confirmar arquivamento da jornada/i })
      .click();
    await page.waitForURL(/\/app\/historico\/?(\?|$)/, { timeout: 20_000 });
    await page.goto(`/app/historico/${journeyIdA}`);
    await expect(page.getByText(/404|not found|não encontrad/i)).toBeVisible();
  });

  test("CRUD de veículos", async ({ page }) => {
    await loginAs(page, userA!);
    await page.goto("/app/veiculos");
    const editHref = await page.getByRole("link", { name: /^editar$/i }).first().getAttribute("href");
    vehiclePathA = editHref ?? "";
    expect(vehiclePathA).toMatch(/\/app\/veiculos\//);

    await page.getByRole("link", { name: /adicionar veículo/i }).click();
    await page.getByLabel(/^apelido$/i).fill(extraVehicle);
    await page.getByLabel(/^modelo$/i).fill("Cronos");
    await page.getByLabel(/manutenção estimada/i).fill("0,30");
    await page.getByRole("button", { name: /salvar veículo/i }).click();
    await expect(page.getByText(/veículo adicionado/i)).toBeVisible({
      timeout: 20_000,
    });
    await expect(
      page.getByRole("paragraph").filter({ hasText: extraVehicle }),
    ).toBeVisible();
    await page.getByRole("button", { name: /tornar principal/i }).click();
    await expect(page.getByText(/veículo principal atualizado/i)).toBeVisible({
      timeout: 20_000,
    });

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: /arquivar veículo/i }).last().click();
    await expect(page.getByText(/veículo arquivado/i)).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("heading", { name: "Arquivados" })).toBeVisible();
    await expect(
      page.getByRole("paragraph").filter({ hasText: extraVehicle }),
    ).toBeVisible();
    await expect(page.getByText("Principal", { exact: true })).toBeVisible();
  });
});

test.describe("Auth: isolamento A/B", () => {
  test.beforeEach(() => {
    test.skip(!userA || !userB || Boolean(skip), skip || "Usuários A/B ausentes.");
  });

  test("B não vê jornada nem veículo de A", async ({ page }) => {
    expect(journeyIdA).toBeTruthy();
    expect(vehiclePathA).toBeTruthy();
    await loginAs(page, userB!);
    await page.goto("/app");
    await expect(page.getByText(/olá/i)).toBeVisible();
    await expect(page.getByText(revenueNote)).toHaveCount(0);

    await page.goto(`/app/historico/${journeyIdA}`);
    await expect(page.getByText(/404|not found|não encontrad/i)).toBeVisible();

    await page.goto(vehiclePathA);
    await expect(page.getByText(/404|not found|não encontrad/i)).toBeVisible();

    await page.goto("/app/veiculos");
    await expect(page.getByText(extraVehicle)).toHaveCount(0);
  });
});

test.describe("Auth: onboarding de usuário novo", () => {
  test.beforeEach(() => {
    test.skip(!userC || Boolean(skip), skip || "Usuário C ausente.");
  });

  test("completa onboarding e chega no painel", async ({ page }) => {
    await loginAs(page, userC!);
    await completeOnboarding(page, {
      fullName: "Motorista C E2E",
      vehicleName: qaVehicleName(),
    });
    await expect(
      page.getByRole("link", { name: /lucro líquido/i }).first(),
    ).toBeVisible();
  });
});
