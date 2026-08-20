import type { Page } from "@playwright/test";
import type { E2ECredentials } from "./env";

/**
 * Login pela UI pública — sem atalho de sessão nem bypass de Auth.
 * Só usar com staging + E2E_ALLOW_WRITES.
 */
export async function loginAs(page: Page, user: E2ECredentials): Promise<void> {
  await page.goto("/entrar");
  await page.getByLabel(/e-?mail/i).fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.getByRole("button", { name: /entrar/i }).click();
}

export async function logoutFromAccount(page: Page): Promise<void> {
  await page.goto("/conta");
  await page.getByRole("button", { name: /sair|encerrar/i }).click();
}

export async function expectProtectedRedirect(
  page: Page,
  path: string,
): Promise<void> {
  await page.goto(path);
  await page.waitForURL(/\/(entrar|onboarding|cadastro)/);
}

export async function waitForSaveBanner(page: Page): Promise<void> {
  await page
    .getByRole("status")
    .or(page.getByText(/salvando|salvo|sucesso/i))
    .first()
    .waitFor({ state: "visible", timeout: 15_000 })
    .catch(() => undefined);
}
