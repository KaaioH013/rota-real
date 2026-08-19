import { createBrowserClient } from "@supabase/ssr";
import { readPublicSupabaseConfig } from "@/lib/env";
import type { Database } from "@/types/database";

export function createBrowserSupabaseClient() {
  const config = readPublicSupabaseConfig();

  if (!config) {
    throw new Error(
      "Supabase não está configurado. Preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local.",
    );
  }

  return createBrowserClient<Database>(config.url, config.publicKey);
}
