#!/usr/bin/env node
/**
 * Derruba o stack Supabase local. Sem backup.
 */
import { spawnSync } from "node:child_process";

const result = spawnSync("npx", ["supabase", "stop", "--no-backup"], {
  stdio: "inherit",
  shell: true,
  env: process.env,
});
process.exit(result.status ?? 1);
