#!/usr/bin/env node
/**
 * Gera .env.e2e.local a partir de `supabase status` (stack local).
 * Não imprime chaves, senhas ou URLs completas.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseEnvText } from "./load-dotenv.mjs";

const TARGET = ".env.e2e.local";

function fail(message) {
  console.error(`[e2e] ${message}`);
  process.exit(1);
}

const status = spawnSync("npx", ["supabase", "status", "-o", "env"], {
  encoding: "utf8",
  shell: true,
});

if (status.status !== 0) {
  fail("supabase status falhou. Suba o stack com npm run e2e:local:up.");
}

const parsed = parseEnvText(status.stdout ?? "");
const apiUrl = parsed.API_URL?.trim() ?? "";
const anon = (parsed.ANON_KEY || parsed.PUBLISHABLE_KEY || "").trim();
const service = (parsed.SERVICE_ROLE_KEY || parsed.SECRET_KEY || "").trim();

if (!apiUrl || !anon || !service) {
  fail("status local incompleto (faltam URL ou chaves). Sem dump.");
}

let parsedApi;
try {
  parsedApi = new URL(apiUrl);
} catch {
  fail("API_URL local inválida.");
}

const host = parsedApi.hostname.toLowerCase();
if (host !== "127.0.0.1" && host !== "localhost") {
  fail("API_URL não é local (127.0.0.1/localhost). Abortado.");
}

if (service.length < 20 || service === anon) {
  fail("chave de serviço local ausente ou inesperada. Sem dump.");
}

const lines = [
  "E2E_BASE_URL=http://127.0.0.1:3001",
  "E2E_ALLOW_WRITES=true",
  `E2E_SUPABASE_URL=${apiUrl}`,
  `E2E_SUPABASE_PUBLISHABLE_KEY=${anon}`,
  `E2E_SUPABASE_SERVICE_ROLE_KEY=${service}`,
  `NEXT_PUBLIC_SUPABASE_URL=${apiUrl}`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${anon}`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY=${anon}`,
  "NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3001",
];

writeFileSync(TARGET, `${lines.join("\n")}\n`, { encoding: "utf8" });
console.log("[e2e] .env.e2e.local gravado a partir do stack local (valores omitidos).");
