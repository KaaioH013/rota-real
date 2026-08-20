#!/usr/bin/env node
/**
 * Comprova que o Playwright recusa base URL de produção
 * antes de abrir o navegador. Não escreve dados.
 */
import { spawnSync } from "node:child_process";

function expectBlocked(baseURL) {
  const result = spawnSync(
    "npx",
    ["playwright", "test", "--list"],
    {
      env: {
        ...process.env,
        E2E_BASE_URL: baseURL,
        E2E_ALLOW_WRITES: "true",
        E2E_SKIP_WEBSERVER: "1",
        E2E_SUPABASE_URL: "",
      },
      encoding: "utf8",
      shell: true,
    },
  );

  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  if (result.status === 0) {
    console.error(`[e2e-guard] FALHOU: Playwright listou testes com URL bloqueada: ${baseURL}`);
    process.exit(1);
  }
  if (!/e2e-safety|produção|blocked_production|recusado/i.test(output)) {
    console.error("[e2e-guard] FALHOU: saída sem mensagem de segurança esperada.");
    console.error(output.slice(0, 2000));
    process.exit(1);
  }
  console.log(`[e2e-guard] OK: bloqueou ${baseURL}`);
}

expectBlocked("https://rotareal.csaanalytics.com.br");
expectBlocked("https://rota-real.vercel.app");
console.log("[e2e-guard] Proteção contra produção confirmada (sem navegador, sem escrita).");
