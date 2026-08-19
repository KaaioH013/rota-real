import { NextResponse } from "next/server";
import {
  PASSWORD_RECOVERY_PATH,
  RECOVERY_SESSION_COOKIE,
  resolveAuthCallbackNext,
} from "@/features/auth/callback";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const next = resolveAuthCallbackNext(requestUrl.searchParams.get("next"));

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/entrar", requestUrl.origin));
  }

  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/entrar", requestUrl.origin));
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/entrar", requestUrl.origin));
  }

  const response = NextResponse.redirect(new URL(next, requestUrl.origin));

  if (next === PASSWORD_RECOVERY_PATH) {
    response.cookies.set(RECOVERY_SESSION_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: requestUrl.protocol === "https:",
      maxAge: 15 * 60,
      path: "/",
    });
  } else {
    response.cookies.set(RECOVERY_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: requestUrl.protocol === "https:",
      maxAge: 0,
      path: "/",
    });
  }

  return response;
}
