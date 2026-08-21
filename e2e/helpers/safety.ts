/**
 * Validação central de ambiente E2E.
 * Falha cedo se a base URL ou o Supabase apontarem para produção.
 * Não loga valores de secrets — só nomes de variáveis e hosts bloqueados.
 */

export const BLOCKED_APP_HOSTS = [
  "rotareal.csaanalytics.com.br",
  "rota-real.vercel.app",
] as const;

/** Host do projeto Supabase de produção (ref pública; não é secret). */
export const BLOCKED_SUPABASE_HOSTS = [
  "wbiynisxnevcajrevjzu.supabase.co",
] as const;

export type E2ESafetyInput = {
  baseURL: string;
  allowWrites?: string | boolean | null;
  supabaseUrl?: string | null;
};

export type E2ESafetyResult =
  | { ok: true; baseURL: string; writesEnabled: boolean }
  | { ok: false; code: string; message: string };

function normalizeHost(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/\.$/, "");
}

function hostMatches(hostname: string, blocked: readonly string[]): boolean {
  const host = normalizeHost(hostname);
  return blocked.some(
    (entry) => host === entry || host.endsWith(`.${entry}`),
  );
}

function parseAllowWrites(value: string | boolean | null | undefined): boolean {
  if (value === true) return true;
  if (typeof value === "string") {
    return value.trim().toLowerCase() === "true";
  }
  return false;
}

export function isLocalHostname(hostname: string): boolean {
  const host = normalizeHost(hostname);
  return host === "127.0.0.1" || host === "localhost" || host === "::1";
}

export function assertE2EEnvironment(input: E2ESafetyInput): E2ESafetyResult {
  const rawBase = input.baseURL?.trim() ?? "";
  if (!rawBase) {
    return {
      ok: false,
      code: "missing_base_url",
      message:
        "E2E_BASE_URL ausente. Use http://127.0.0.1:3000 (local) ou a URL de staging — nunca produção.",
    };
  }

  let url: URL;
  try {
    url = new URL(rawBase);
  } catch {
    return {
      ok: false,
      code: "invalid_base_url",
      message: "E2E_BASE_URL inválida. Informe uma URL absoluta (ex.: http://127.0.0.1:3000).",
    };
  }

  if (hostMatches(url.hostname, BLOCKED_APP_HOSTS)) {
    return {
      ok: false,
      code: "blocked_production_host",
      message:
        "E2E recusado: a base URL aponta para produção (rotareal.csaanalytics.com.br ou rota-real.vercel.app). Use staging ou local.",
    };
  }

  const writesEnabled = parseAllowWrites(input.allowWrites);

  if (writesEnabled) {
    if (!isLocalHostname(url.hostname)) {
      return {
        ok: false,
        code: "writes_require_local_app",
        message:
          "E2E com escrita só é permitido em http://127.0.0.1 ou localhost. Staging remoto continua opcional e fora desta suíte.",
      };
    }

    const supabaseRaw = input.supabaseUrl?.trim() ?? "";
    if (!supabaseRaw) {
      return {
        ok: false,
        code: "writes_require_local_supabase",
        message:
          "E2E_ALLOW_WRITES=true exige E2E_SUPABASE_URL do Supabase local (127.0.0.1). Defina a variável ou desative writes.",
      };
    }

    let supabaseUrl: URL;
    try {
      supabaseUrl = new URL(supabaseRaw);
    } catch {
      return {
        ok: false,
        code: "invalid_supabase_url",
        message: "E2E_SUPABASE_URL inválida. Use a URL do Supabase local (127.0.0.1:54321).",
      };
    }

    if (hostMatches(supabaseUrl.hostname, BLOCKED_SUPABASE_HOSTS)) {
      return {
        ok: false,
        code: "blocked_production_supabase",
        message:
          "E2E recusado: E2E_SUPABASE_URL aponta para o Supabase de produção. Use o stack local.",
      };
    }

    if (!isLocalHostname(supabaseUrl.hostname)) {
      return {
        ok: false,
        code: "writes_require_local_supabase",
        message:
          "E2E com escrita só aceita Supabase local (127.0.0.1/localhost). Não use produção nem staging remoto nesta suíte.",
      };
    }
  }

  return {
    ok: true,
    baseURL: url.origin,
    writesEnabled,
  };
}

/** Lança Error com mensagem segura (sem secrets). */
export function requireSafeE2EEnvironment(input: E2ESafetyInput): {
  baseURL: string;
  writesEnabled: boolean;
} {
  const result = assertE2EEnvironment(input);
  if (!result.ok) {
    throw new Error(`[e2e-safety] ${result.message} (code=${result.code})`);
  }
  return { baseURL: result.baseURL, writesEnabled: result.writesEnabled };
}

export function readE2EEnvFromProcess(
  env: NodeJS.ProcessEnv = process.env,
): E2ESafetyInput {
  return {
    baseURL: env.E2E_BASE_URL ?? env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000",
    allowWrites: env.E2E_ALLOW_WRITES,
    supabaseUrl: env.E2E_SUPABASE_URL,
  };
}
