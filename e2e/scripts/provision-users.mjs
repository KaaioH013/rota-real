#!/usr/bin/env node
/**
 * Cria usuários E2E A/B (onboarded) e C (só auth) no Auth local.
 * Confirma e-mail via Admin API. Sem dump de credenciais.
 */
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { mergeProcessEnv } from "./load-dotenv.mjs";
import { writeUsersFile } from "./users-file.mjs";

mergeProcessEnv(".env.e2e.local");

const PLATFORM_UBER = "11111111-1111-4111-8111-111111111111";
const PLATFORM_99 = "22222222-2222-4222-8222-222222222222";

function fail(message) {
  console.error(`[e2e] ${message}`);
  process.exit(1);
}

function password() {
  return `${randomBytes(18).toString("base64url")}Aa1!`;
}

const url = process.env.E2E_SUPABASE_URL?.trim() ?? "";
const anon = process.env.E2E_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
const service = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

if (!url || !anon || !service) {
  fail("faltam E2E_SUPABASE_URL / chaves locais. Rode npm run e2e:local:up.");
}

let host;
try {
  host = new URL(url).hostname.toLowerCase();
} catch {
  fail("E2E_SUPABASE_URL inválida.");
}
if (host !== "127.0.0.1" && host !== "localhost") {
  fail("provisionamento recusado: Supabase não é local.");
}

const runId = `r${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
const users = {
  a: {
    email: `e2e.a.${runId}@local.test`,
    password: password(),
    fullName: "Motorista A",
    vehicleName: `Carro A ${runId}`,
  },
  b: {
    email: `e2e.b.${runId}@local.test`,
    password: password(),
    fullName: "Motorista B",
    vehicleName: `Carro B ${runId}`,
  },
  c: {
    email: `e2e.c.${runId}@local.test`,
    password: password(),
    fullName: "Motorista C",
  },
};

const admin = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function createConfirmed(spec) {
  const { data, error } = await admin.auth.admin.createUser({
    email: spec.email,
    password: spec.password,
    email_confirm: true,
    user_metadata: { full_name: spec.fullName },
  });
  if (error || !data.user) {
    fail("falha ao criar usuário local (detalhe omitido).");
  }
  return data.user.id;
}

async function onboard(spec) {
  const userClient = createClient(url, anon, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error: signError } = await userClient.auth.signInWithPassword({
    email: spec.email,
    password: spec.password,
  });
  if (signError) {
    fail("falha no login de provisionamento (detalhe omitido).");
  }
  const { error: rpcError } = await userClient.rpc("save_workspace", {
    p_full_name: spec.fullName,
    p_timezone: "America/Sao_Paulo",
    p_platform_ids: [PLATFORM_UBER, PLATFORM_99],
    p_vehicle_name: spec.vehicleName,
    p_vehicle_model: "Onix",
    p_vehicle_year: 2022,
    p_fuel_type: "flex",
    p_average_consumption: 12,
    p_fuel_price: 6.2,
    p_maintenance_cost_per_km: 0.4,
  });
  if (rpcError) {
    fail("falha no onboarding de provisionamento (detalhe omitido).");
  }
  const { data: vehicles, error: vehicleError } = await userClient
    .from("vehicles")
    .select("id")
    .eq("is_primary", true)
    .eq("is_active", true)
    .limit(1);
  if (vehicleError || !vehicles?.[0]?.id) {
    fail("veículo principal não encontrado após onboarding.");
  }
  await userClient.auth.signOut();
  return vehicles[0].id;
}

const idA = await createConfirmed(users.a);
const idB = await createConfirmed(users.b);
const idC = await createConfirmed(users.c);
const vehicleA = await onboard(users.a);
const vehicleB = await onboard(users.b);

const payload = {
  runId,
  a: { id: idA, email: users.a.email, password: users.a.password, vehicleId: vehicleA, vehicleName: users.a.vehicleName },
  b: { id: idB, email: users.b.email, password: users.b.password, vehicleId: vehicleB, vehicleName: users.b.vehicleName },
  c: { id: idC, email: users.c.email, password: users.c.password },
};

writeUsersFile(payload);

process.env.E2E_USER_A_EMAIL = payload.a.email;
process.env.E2E_USER_A_PASSWORD = payload.a.password;
process.env.E2E_USER_B_EMAIL = payload.b.email;
process.env.E2E_USER_B_PASSWORD = payload.b.password;
process.env.E2E_USER_C_EMAIL = payload.c.email;
process.env.E2E_USER_C_PASSWORD = payload.c.password;

console.log("[e2e] usuários A/B/C criados no Auth local (e-mails confirmados, credenciais omitidas).");
