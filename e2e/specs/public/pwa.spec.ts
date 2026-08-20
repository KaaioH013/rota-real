import { expect, test } from "@playwright/test";

test.describe("PWA / manifest", () => {
  test("manifest.webmanifest responde e é JSON válido", async ({ request }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.name || body.short_name).toBeTruthy();
    expect(Array.isArray(body.icons)).toBeTruthy();
  });

  test("página offline existe", async ({ page }) => {
    await page.goto("/offline");
    await expect(page.getByText(/offline|sem conexão|indisponível/i).first()).toBeVisible();
  });
});
