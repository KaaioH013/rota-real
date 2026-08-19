import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { readPublicSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

export async function createServerSupabaseClient() {
  const config = readPublicSupabaseConfig();

  if (!config) {
    throw new Error(
      "Supabase não está configurado. Preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local.",
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(config.url, config.publicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components não podem gravar cookies; o proxy cuida do refresh.
        }
      },
    },
  });
}
