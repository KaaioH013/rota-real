#!/usr/bin/env node
/**
 * Captura screenshots do manual (tema Claro + evidência Escura).
 * Usa usuários E2E locais; não imprime credenciais nem e-mails.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { loadEnvFile, mergeProcessEnv } from "./load-dotenv.mjs";
import { USERS_FILE } from "./users-file.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = join(root, "docs/manual-usuario/imagens");
const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:3001";
const THEME_KEY = "rota-real-theme";

mergeProcessEnv(".env.e2e.local");
const fileEnv = loadEnvFile(".env.e2e.local") ?? {};
for (const [k, v] of Object.entries(fileEnv)) process.env[k] = v;

const users = JSON.parse(readFileSync(USERS_FILE, "utf8"));
const email = users.a.email;
const password = users.a.password;
const emailC = users.c.email;
const passwordC = users.c.password;

mkdirSync(outDir, { recursive: true });

async function shot(page, name) {
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(outDir, name), fullPage: false });
  console.log("[manual-shot]", name);
}

async function forceTheme(page, theme) {
  await page.evaluate(
    ([key, value]) => {
      localStorage.setItem(key, value);
      document.documentElement.dataset.theme = value;
    },
    [THEME_KEY, theme],
  );
}

async function loginAs(page, creds) {
  await page.goto(`${baseURL}/entrar`);
  await forceTheme(page, "light");
  await page.getByLabel(/e-?mail/i).fill(creds.email);
  await page.locator('input[type="password"]').fill(creds.password);
  await page.getByRole("button", { name: /^entrar$/i }).click();
  await page.waitForURL(/\/(app|onboarding)/, { timeout: 25_000 });
}

async function login(page) {
  await loginAs(page, { email, password });
}

async function captureOnboarding(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
  });
  const page = await ctx.newPage();
  await loginAs(page, { email: emailC, password: passwordC });
  await page.waitForURL(/\/onboarding/, { timeout: 15_000 });
  await page.getByLabel(/^nome$/i).fill("Motorista Manual");
  await page.getByLabel(/^nome$/i).scrollIntoViewIfNeeded();
  await shot(page, "03-onboarding-dados.png");
  await page.getByRole("checkbox", { name: "Uber" }).check();
  await page.getByRole("checkbox", { name: "99" }).check();
  await page.getByRole("checkbox", { name: "Uber" }).scrollIntoViewIfNeeded();
  await shot(page, "05-onboarding-aplicativos.png");
  await page.getByLabel(/apelido do veículo/i).fill("Carro Manual");
  await page.getByLabel(/^modelo$/i).fill("Onix");
  await page.getByLabel(/manutenção estimada por km/i).fill("0,40");
  await page.getByLabel(/apelido do veículo/i).scrollIntoViewIfNeeded();
  await shot(page, "04-onboarding-veiculo.png");
  await ctx.close();
}

async function main() {
  const browser = await chromium.launch();

  // --- Mobile light ---
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
  });
  const page = await mobile.newPage();

  await page.goto(`${baseURL}/`);
  await forceTheme(page, "light");
  await page.reload();
  await shot(page, "00-landing.png");

  await page.goto(`${baseURL}/entrar`);
  await forceTheme(page, "light");
  await shot(page, "01-login.png");

  await page.goto(`${baseURL}/cadastro`);
  await forceTheme(page, "light");
  await shot(page, "02-cadastro.png");

  await page.goto(`${baseURL}/offline`);
  await forceTheme(page, "light");
  await shot(page, "19b-offline.png");

  await captureOnboarding(browser);
  await login(page);

  await page.goto(`${baseURL}/app`);
  await forceTheme(page, "light");
  await shot(page, "06-dashboard-vazio.png");

  await page.goto(`${baseURL}/app/jornada`);
  await shot(page, "07-iniciar-jornada.png");
  await page.getByRole("checkbox", { name: "Uber" }).check();
  await page.getByRole("checkbox", { name: "99" }).check();
  await shot(page, "08-selecao-plataformas.png");
  await page.getByRole("button", { name: /iniciar jornada/i }).click();
  await page.getByText("Jornada em andamento").waitFor({ timeout: 20_000 });
  await shot(page, "09-jornada-andamento.png");

  await page.goto(`${baseURL}/app/lancar`);
  const revenue = page.locator("form").filter({ hasText: "Faturamento" });
  await revenue.getByLabel("Aplicativo").selectOption({ label: "Uber" });
  await revenue.getByLabel("Valor (R$)").fill("150,00");
  await shot(page, "10-faturamento.png");
  await revenue.getByRole("button", { name: /salvar faturamento/i }).click();
  await page.getByText(/faturamento salvo/i).waitFor({ timeout: 15_000 });

  await revenue.getByLabel("Aplicativo").selectOption({ label: "99" });
  await revenue.getByLabel("Valor (R$)").fill("80,00");
  await revenue.getByRole("button", { name: /salvar faturamento/i }).click();
  await page.getByText(/faturamento salvo/i).waitFor({ timeout: 15_000 });

  const fuel = page.locator("form").filter({ hasText: "Combustível" });
  if (await fuel.count()) {
    await fuel.getByLabel(/^litros$/i).fill("20");
    await fuel.getByLabel(/preço\/litro/i).fill("5,50");
  }
  await shot(page, "11-combustivel.png");

  const expense = page.locator("form").filter({ hasText: "Outras despesas" });
  await expense.getByLabel("Valor (R$)").fill("25,00");
  await expense.getByLabel("Aplicativo (opcional)").selectOption({
    label: "Custo geral (não ratear)",
  });
  await expense.getByRole("button", { name: /salvar despesa/i }).click();
  await page.getByText(/despesa salva/i).waitFor({ timeout: 15_000 });

  await page.goto(`${baseURL}/app/jornada`);
  await page.getByLabel("Quilômetros rodados").first().fill("42");
  await shot(page, "12-encerrar-jornada.png");
  await page.getByRole("button", { name: /^encerrar$/i }).click();
  await page.waitForURL(/\/app\/historico\/[0-9a-f-]+/, { timeout: 20_000 });
  await shot(page, "15-detalhe-jornada.png");

  // Pode precisar rolar até os lançamentos
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const archive = page.getByRole("button", { name: /arquivar lançamento/i }).first();
  await archive.waitFor({ state: "visible", timeout: 10_000 });
  await archive.click();
  await page.getByText(/arquivar\?/i).waitFor({ timeout: 5_000 });
  await shot(page, "15b-arquivar-confirmacao.png");
  await page.getByRole("button", { name: /^cancelar$/i }).click();

  await page.goto(`${baseURL}/app`);
  await forceTheme(page, "light");
  await shot(page, "13-dashboard-resultado.png");

  await page.goto(`${baseURL}/app/historico`);
  await shot(page, "14-historico.png");

  await page.goto(`${baseURL}/app/relatorio`);
  await shot(page, "16-relatorio.png");
  await page.getByRole("link", { name: /baixar csv/i }).scrollIntoViewIfNeeded();
  await shot(page, "17-exportar-csv.png");

  await page.goto(`${baseURL}/app/veiculos`);
  await shot(page, "21-veiculos.png");
  const custosLink = page.getByRole("link", { name: /custos estimados/i }).first();
  if (await custosLink.count()) {
    await custosLink.click();
    await page.waitForURL(/\/custos/, { timeout: 15_000 });
    await shot(page, "22-custos-estimados.png");
  }

  await page.goto(`${baseURL}/conta`);
  await forceTheme(page, "light");
  await shot(page, "18-conta.png");
  await page.getByRole("heading", { name: "Aparência" }).scrollIntoViewIfNeeded();
  await shot(page, "18b-aparencia.png");
  await page.getByRole("button", { name: /sair da conta/i }).scrollIntoViewIfNeeded();
  await shot(page, "19-logout.png");

  await mobile.close();

  // --- Desktop light ---
  const desk = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
  });
  const dpage = await desk.newPage();
  await login(dpage);
  await dpage.goto(`${baseURL}/app`);
  await forceTheme(dpage, "light");
  await dpage.reload();
  await shot(dpage, "13b-dashboard-desktop.png");
  await desk.close();

  // --- Dark evidence ---
  const darkCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
  });
  const dark = await darkCtx.newPage();
  await dark.goto(`${baseURL}/`);
  await forceTheme(dark, "dark");
  await dark.reload();
  await shot(dark, "20-landing-escuro.png");
  await login(dark);
  await dark.goto(`${baseURL}/app`);
  await forceTheme(dark, "dark");
  await dark.reload();
  await shot(dark, "20b-dashboard-escuro.png");
  await darkCtx.close();

  await browser.close();
  console.log("[manual-shot] ok");
}

main().catch((err) => {
  console.error("[manual-shot] falhou");
  console.error(String(err?.message || err).slice(0, 500));
  process.exit(1);
});
