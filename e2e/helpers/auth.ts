import { expect, type Page } from "@playwright/test";
import type { E2ECredentials } from "./env";

/**
 * Login pela UI — sem atalho de sessão nem bypass de Auth.
 * Só usar com stack local + E2E_ALLOW_WRITES.
 */
export async function loginAs(page: Page, user: E2ECredentials): Promise<void> {
  await page.goto("/entrar");
  await page.getByLabel(/e-?mail/i).fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.getByRole("button", { name: /^entrar$/i }).click();
  await page.waitForURL(/\/(app|onboarding)(\/|$)/, { timeout: 20_000 });
}

export async function logoutFromAccount(page: Page): Promise<void> {
  await page.goto("/conta");
  await page.getByRole("button", { name: /sair da conta/i }).click();
  await page.waitForURL((url) => {
    const path = url.pathname;
    return path === "/" || path === "/entrar" || path === "/cadastro";
  }, { timeout: 20_000 });
}

export async function expectProtectedRedirect(
  page: Page,
  path: string,
): Promise<void> {
  await page.goto(path);
  await page.waitForURL(/\/(entrar|onboarding|cadastro)/);
}

export async function completeOnboarding(
  page: Page,
  input: { fullName: string; vehicleName: string },
): Promise<void> {
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/^nome$/i).fill(input.fullName);
  await page.getByRole("checkbox", { name: "Uber" }).check();
  await page.getByRole("checkbox", { name: "99" }).check();
  await page.getByLabel(/apelido do veículo/i).fill(input.vehicleName);
  await page.getByLabel(/^modelo$/i).fill("Onix");
  await page.getByLabel(/manutenção estimada por km/i).fill("0,40");
  await page.getByRole("button", { name: /concluir e ir ao painel/i }).click();
  await page.waitForURL(/\/app(\/|$|\?)/, { timeout: 25_000 });
}

export async function waitForSaveBanner(page: Page): Promise<void> {
  await page
    .getByRole("status")
    .or(page.getByText(/salvo|sucesso|já entra|já reduz|arquivado/i))
    .first()
    .waitFor({ state: "visible", timeout: 15_000 });
}
