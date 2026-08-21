/**
 * Captura screenshots Claro/Escuro em viewports-chave (evidência Prompt 18).
 * Uso: com app em http://127.0.0.1:3001 e E2E env — ou via e2e:local pós-build.
 * node e2e/scripts/capture-theme-screens.mjs
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = join(root, "docs/qa-dark-mode");
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001";

const viewports = [
  { name: "360", ...devices["iPhone SE"], viewport: { width: 360, height: 800 } },
  { name: "390", viewport: { width: 390, height: 844 } },
  { name: "430", viewport: { width: 430, height: 932 } },
  { name: "1440", viewport: { width: 1440, height: 900 } },
];

async function shot(page, theme, route, label, viewportName) {
  await page.addInitScript((key) => {
    localStorage.setItem(key, theme);
  }, "rota-real-theme");
  await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(200);
  const file = join(outDir, `${theme}-${label}-${viewportName}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log("[theme-shot]", file);
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: vp.viewport,
      colorScheme: "light",
    });
    const page = await context.newPage();
    for (const theme of ["light", "dark"]) {
      await shot(page, theme, "/", "landing", vp.name);
      await shot(page, theme, "/entrar", "entrar", vp.name);
      await shot(page, theme, "/offline", "offline", vp.name);
    }
    await context.close();
  }
  await browser.close();
  console.log("[theme-shot] ok", outDir);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
