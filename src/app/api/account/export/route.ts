import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createErrorRef, logServerError } from "@/lib/safe-log";

export const dynamic = "force-dynamic";

/**
 * Download JSON da própria conta (RPC SECURITY DEFINER + auth.uid()).
 * Inclui registros arquivados com status. Sem e-mail de envio.
 */
export async function GET() {
  const ref = createErrorRef();

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { ok: false, ref, message: "Faça login para exportar seus dados." },
        { status: 401 },
      );
    }

    const { data, error } = await supabase.rpc("export_my_account_data");
    if (error || data == null) {
      logServerError({
        ref,
        scope: "api.account.export",
        message: "export_rpc_failed",
        code: error?.code,
      });
      return NextResponse.json(
        {
          ok: false,
          ref,
          message: "Não foi possível gerar a exportação. Tente de novo.",
        },
        { status: 500 },
      );
    }

    const payload = typeof data === "string" ? data : JSON.stringify(data, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="rota-real-dados-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    logServerError({
      ref,
      scope: "api.account.export",
      message: "export_unexpected",
    });
    return NextResponse.json(
      {
        ok: false,
        ref,
        message: "Erro inesperado ao exportar. Use o código de referência se pedir ajuda.",
      },
      { status: 500 },
    );
  }
}
