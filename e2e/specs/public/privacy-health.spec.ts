import { expect, test } from "../../fixtures/base";

test.describe("Público: privacidade e saúde", () => {
  test("página /privacidade acessível sem login", async ({ page }) => {
    await page.goto("/privacidade");
    await expect(
      page.getByRole("heading", { name: /^privacidade$/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("link", { name: "suporte@csaanalytics.com.br" }),
    ).toBeVisible();
    await expect(
      page.getByText(/não.*integra automaticamente.*uber/i),
    ).toBeVisible();
  });

  test("landing e auth expõem Privacidade e Suporte", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /^privacidade$/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /^suporte$/i })).toBeVisible();

    await page.goto("/entrar");
    await expect(page.getByRole("link", { name: /^privacidade$/i })).toBeVisible();
  });

  test("GET /api/health responde JSON sem PII", async ({ request }) => {
    const response = await request.get("/api/health");
    expect([200, 503]).toContain(response.status());
    const body = await response.json();
    expect(body).toHaveProperty("ok");
    expect(body).toHaveProperty("app", "rota-real");
    expect(body).toHaveProperty("ref");
    expect(JSON.stringify(body)).not.toMatch(/@/);
    expect(JSON.stringify(body)).not.toMatch(/password|token|service_role/i);
  });
});
