#!/usr/bin/env node
/**
 * Sobe o stack Supabase local (Docker) e grava .env.e2e.local.
 */
import { spawnSync } from "node:child_process";

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    env: process.env,
  });
  return result.status ?? 1;
}

console.log("[e2e] supabase start (local, sem link remoto).");
const start = run("npx", [
  "supabase",
  "start",
  "--ignore-health-check",
  "-x",
  "studio,imgproxy,logflare,vector,storage-api",
]);
if (start !== 0) process.exit(start);

process.exit(run("node", ["e2e/scripts/write-e2e-env.mjs"]));
