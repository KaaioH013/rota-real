/**
 * Leitura de variáveis E2E sem logar valores sensíveis.
 */

export type E2ECredentials = {
  email: string;
  password: string;
};

export function hasLocalWriteEnv(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return (
    env.E2E_ALLOW_WRITES === "true" &&
    Boolean(env.E2E_BASE_URL?.trim()) &&
    Boolean(env.E2E_SUPABASE_URL?.trim()) &&
    Boolean(env.E2E_SUPABASE_PUBLISHABLE_KEY?.trim()) &&
    Boolean(env.E2E_USER_A_EMAIL?.trim()) &&
    Boolean(env.E2E_USER_A_PASSWORD?.trim()) &&
    Boolean(env.E2E_USER_B_EMAIL?.trim()) &&
    Boolean(env.E2E_USER_B_PASSWORD?.trim())
  );
}

export function getUserA(
  env: NodeJS.ProcessEnv = process.env,
): E2ECredentials | null {
  const email = env.E2E_USER_A_EMAIL?.trim() ?? "";
  const password = env.E2E_USER_A_PASSWORD ?? "";
  if (!email || !password) return null;
  return { email, password };
}

export function getUserB(
  env: NodeJS.ProcessEnv = process.env,
): E2ECredentials | null {
  const email = env.E2E_USER_B_EMAIL?.trim() ?? "";
  const password = env.E2E_USER_B_PASSWORD ?? "";
  if (!email || !password) return null;
  return { email, password };
}

export function getUserC(
  env: NodeJS.ProcessEnv = process.env,
): E2ECredentials | null {
  const email = env.E2E_USER_C_EMAIL?.trim() ?? "";
  const password = env.E2E_USER_C_PASSWORD ?? "";
  if (!email || !password) return null;
  return { email, password };
}

/** Motivo curto para test.skip — sem vazar secrets. */
export function writeSkipReason(
  env: NodeJS.ProcessEnv = process.env,
): string {
  if (env.E2E_ALLOW_WRITES !== "true") {
    return "Aguarda npm run e2e:local (Docker + E2E_ALLOW_WRITES).";
  }
  if (!hasLocalWriteEnv(env)) {
    return "Ambiente local incompleto (Supabase local + usuários A/B).";
  }
  return "";
}
