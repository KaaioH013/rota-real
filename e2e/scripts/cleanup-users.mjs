#!/usr/bin/env node
/**
 * Remove usuários E2E criados nesta execução no Auth local.
 */
import { createClient } from "@supabase/supabase-js";
import { mergeProcessEnv } from "./load-dotenv.mjs";
import { readUsersFile, removeUsersFile } from "./users-file.mjs";

mergeProcessEnv(".env.e2e.local");

const url = process.env.E2E_SUPABASE_URL?.trim() ?? "";
const service = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

if (!url || !service) {
  console.log("[e2e] cleanup: sem URL/chave local. Nada a fazer.");
  process.exit(0);
}

let host;
try {
  host = new URL(url).hostname.toLowerCase();
} catch {
  console.error("[e2e] cleanup recusado: URL inválida.");
  process.exit(1);
}
if (host !== "127.0.0.1" && host !== "localhost") {
  console.error("[e2e] cleanup recusado: Supabase não é local.");
  process.exit(1);
}

const admin = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ids = new Set();
const stored = readUsersFile();
for (const id of [stored?.a?.id, stored?.b?.id, stored?.c?.id].filter(Boolean)) {
  ids.add(id);
}

const listed = await admin.auth.admin.listUsers({ perPage: 1000 });
for (const user of listed.data?.users ?? []) {
  const email = user.email ?? "";
  if (email.startsWith("e2e.") && email.endsWith("@local.test")) {
    ids.add(user.id);
  }
}

let failed = 0;
for (const id of ids) {
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) failed += 1;
}

removeUsersFile();
if (failed > 0) {
  console.error("[e2e] cleanup: alguns usuários não foram removidos. Use npx supabase db reset no stack local.");
  process.exit(1);
}
console.log("[e2e] usuários E2E locais removidos.");
