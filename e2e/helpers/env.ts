/**
 * Leitura de variáveis E2E sem logar valores sensíveis.
 */

export type E2ECredentials = {
  email: string;
  password: string;
};

export function hasStagingWriteEnv(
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

/** Motivo curto para test.skip — sem vazar secrets. */
export function stagingSkipReason(
  env: NodeJS.ProcessEnv = process.env,
): string {
  if (env.E2E_ALLOW_WRITES !== "true") {
    return "Aguarda E2E_ALLOW_WRITES=true + staging (Prompt 14).";
  }
  if (!hasStagingWriteEnv(env)) {
    return "Secrets de staging incompletos (E2E_BASE_URL, Supabase, usuários A/B).";
  }
  return "";
}
