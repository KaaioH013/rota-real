#!/usr/bin/env node
/**
 * Sobe o fluxo E2E autenticado contra Next + Supabase locais.
 * Faz build com env local (NEXT_PUBLIC_*). Não imprime secrets.
 */
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { mergeProcessEnv, loadEnvFile } from "./load-dotenv.mjs";
import { USERS_FILE } from "./users-file.mjs";

function run(command, args, extraEnv) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...extraEnv },
  });
  return result.status ?? 1;
}

if (!mergeProcessEnv(".env.e2e.local")) {
  console.error("[e2e] .env.e2e.local ausente. Rode npm run e2e:local:up.");
  process.exit(1);
}

const fileEnv = loadEnvFile(".env.e2e.local") ?? {};
for (const [key, value] of Object.entries(fileEnv)) {
  process.env[key] = value;
}

process.env.E2E_ALLOW_WRITES = "true";
process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3001";

if (process.env.E2E_SKIP_BUILD === "true") {
  console.log("[e2e] build omitido (E2E_SKIP_BUILD).");
} else {
  console.log("[e2e] build com Supabase local (valores omitidos).");
  const buildStatus = run("npm", ["run", "build"]);
  if (buildStatus !== 0) process.exit(buildStatus);
}

console.log("[e2e] provisionando usuários locais.");
const provisionStatus = run("node", ["e2e/scripts/provision-users.mjs"]);
if (provisionStatus !== 0) process.exit(provisionStatus);

let users;
try {
  users = JSON.parse(readFileSync(USERS_FILE, "utf8"));
} catch {
  console.error("[e2e] arquivo de usuários ausente após provision.");
  process.exit(1);
}

const testEnv = {
  E2E_USER_A_EMAIL: users.a.email,
  E2E_USER_A_PASSWORD: users.a.password,
  E2E_USER_B_EMAIL: users.b.email,
  E2E_USER_B_PASSWORD: users.b.password,
  E2E_USER_C_EMAIL: users.c.email,
  E2E_USER_C_PASSWORD: users.c.password,
};

console.log("[e2e] Playwright (públicos + autenticados locais).");
const testStatus = run("npx", ["playwright", "test"], testEnv);

console.log("[e2e] limpando usuários locais.");
run("node", ["e2e/scripts/cleanup-users.mjs"], testEnv);

process.exit(testStatus);
