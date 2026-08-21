import { NextResponse } from "next/server";
import { isSupabaseConfigured, readPublicSupabaseConfig } from "@/lib/env";
import { createErrorRef, logServerError } from "@/lib/safe-log";

export const dynamic = "force-dynamic";

/**
 * Saúde mínima sem PII: app responde e a URL pública do Supabase é alcançável.
 * Não autentica usuário e não consulta tabelas de negócio.
 */
export async function GET() {
  const ref = createErrorRef();
  const started = Date.now();

  try {
    const configured = isSupabaseConfigured();
    const config = readPublicSupabaseConfig();
    let supabaseReachable: boolean | null = null;

    if (config) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4_000);
        const response = await fetch(`${config.url}/auth/v1/health`, {
          method: "GET",
          headers: { apikey: config.publicKey },
          signal: controller.signal,
          cache: "no-store",
        });
        clearTimeout(timer);
        supabaseReachable = response.ok || response.status < 500;
      } catch {
        supabaseReachable = false;
      }
    }

    const ok = configured && supabaseReachable === true;
    return NextResponse.json(
      {
        ok,
        ref,
        app: "rota-real",
        supabaseConfigured: configured,
        supabaseReachable,
        ms: Date.now() - started,
      },
      { status: ok ? 200 : 503 },
    );
  } catch {
    logServerError({
      ref,
      scope: "api.health",
      message: "health_check_failed",
    });
    return NextResponse.json(
      { ok: false, ref, app: "rota-real" },
      { status: 500 },
    );
  }
}
