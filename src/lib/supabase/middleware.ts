import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveAuthRedirect } from "@/features/auth/routes";
import { readPublicSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

export async function updateSession(request: NextRequest) {
  const config = readPublicSupabaseConfig();
  let supabaseResponse = NextResponse.next({ request });
  let hasSession = false;

  if (config) {
    const supabase = createServerClient<Database>(
      config.url,
      config.publicKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => {
              supabaseResponse.cookies.set(name, value, options);
            });
          },
        },
      },
    );

    const { data } = await supabase.auth.getClaims();
    hasSession = Boolean(data?.claims);
  }

  const redirectPath = resolveAuthRedirect(
    request.nextUrl.pathname,
    hasSession,
  );

  if (!redirectPath) {
    return supabaseResponse;
  }

  const url = request.nextUrl.clone();
  url.pathname = redirectPath;
  url.search = "";
  const redirectResponse = NextResponse.redirect(url);
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}
